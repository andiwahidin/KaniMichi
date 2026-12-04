import { supabase } from '../lib/supabase';
import type { ListeningVoiceEngine } from '../types/curriculum';
import type { SpeakerRole } from '../types/listening';
import {
  isSpeechSupported,
  playMultiLangDialogue,
  setExternalAudioPlaying,
  stopSpeech,
  type MultiLangDialogueCue,
} from './audio';
import {
  computeDialogueCacheKey,
  getCachedDialogue,
  putCachedDialogue,
  type CachedDialogueBundle,
  type CachedDialogueSegment,
} from './dialogueAudioCache';

export type DialogueAudioSource =
  | 'device-cache'
  | 'gdrive-gemini'
  | 'gdrive-neural'
  | 'neural-free'
  | 'gemini-ai'
  | 'browser-fallback'
  | 'browser-only'
  | 'neural-error';

export interface HybridDialoguePlaybackHandle {
  cancel: () => void;
  pause: () => void;
  resume: () => void;
}

export interface HybridDialogueOptions {
  defaultLang?: string;
  rate?: number;
  engine?: ListeningVoiceEngine;
  onLoadingChange?: (loading: boolean) => void;
  onSourceResolved?: (source: DialogueAudioSource, errorMessage?: string | null) => void;
  onCueStart?: (cueId: string, index: number, role: SpeakerRole) => void;
  onComplete?: () => void;
  onError?: () => void;
}

export interface DriveKeyStatus {
  exists: boolean;
  engine?: string;
  size?: number;
}

export interface StudioSynthesisResult {
  cacheKey: string;
  engine: 'neural-free' | 'gemini-ai';
  savedToDrive: boolean;
  driveError?: string;
  totalBytes: number;
  usedKeyLabel?: string;
  switchedFrom?: string;
}

interface RemoteDialogueBundle extends CachedDialogueBundle {
  storageSource?: 'gdrive' | 'synthesized';
  savedToDrive?: boolean;
  driveError?: string;
  usedKeyLabel?: string;
  switchedFrom?: string;
  error?: string;
}

interface ResolvedBundleResult {
  bundle: CachedDialogueBundle;
  source: DialogueAudioSource;
  playbackRateRatio: number;
}

let defaultListeningEngine: ListeningVoiceEngine = 'neural-free';
let defaultPrefetchEnabled = true;

export function setHybridListeningPreferences(prefs: {
  engine?: ListeningVoiceEngine;
  prefetchNext?: boolean;
}): void {
  if (prefs.engine) {
    defaultListeningEngine = prefs.engine;
  }
  if (typeof prefs.prefetchNext === 'boolean') {
    defaultPrefetchEnabled = prefs.prefetchNext;
  }
}

// Fast RAM prefetch buffer (max 3 dialogues in memory for instant zero-latency next question)
const MAX_RAM_PREFETCH_ENTRIES = 3;
const ramCacheMap = new Map<string, ResolvedBundleResult>();
const inFlightRequests = new Map<string, Promise<ResolvedBundleResult>>();
let activePrefetchCount = 0;

function storeRamCache(key: string, entry: ResolvedBundleResult): void {
  if (ramCacheMap.has(key)) {
    ramCacheMap.delete(key);
  }
  ramCacheMap.set(key, entry);
  while (ramCacheMap.size > MAX_RAM_PREFETCH_ENTRIES) {
    const oldest = ramCacheMap.keys().next().value;
    if (oldest !== undefined) {
      ramCacheMap.delete(oldest);
    } else {
      break;
    }
  }
}

function getEndpointConfig(): {
  useEdgeGateway: boolean;
  edgeUrl: string;
  edgePublishableKey: string;
  staticCdnBaseUrl: string;
} {
  const env =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
      : {};
  const supabaseUrl = (env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const edgePublishableKey = (
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const explicitUrl = (env.VITE_AI_GATEWAY_URL || '').trim();
  const explicitMode = (env.VITE_AI_GATEWAY_MODE || '').trim().toLowerCase();
  const staticCdnBaseUrl = (env.VITE_AUDIO_CDN_BASE_URL || '').trim().replace(/\/+$/, '');
  const isStaticHost =
    typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('.github.io') ||
      window.location.protocol === 'capacitor:' ||
      window.location.protocol === 'file:');

  const edgeUrl = explicitUrl || (supabaseUrl ? `${supabaseUrl}/functions/v1/ai-gateway` : '');
  const useEdgeGateway =
    Boolean(edgeUrl) && (explicitMode === 'edge' || Boolean(explicitUrl) || isStaticHost);

  return { useEdgeGateway, edgeUrl, edgePublishableKey, staticCdnBaseUrl };
}

async function buildRequestHeaders(
  cfg: ReturnType<typeof getEndpointConfig>,
  includeUserAuth: boolean
): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (cfg.useEdgeGateway && cfg.edgePublishableKey) {
    headers.apikey = cfg.edgePublishableKey;
  }

  let userToken = '';
  if (includeUserAuth && supabase) {
    try {
      const { data } = await supabase.auth.getSession();
      userToken = data.session?.access_token || '';
    } catch {
      userToken = '';
    }
  }

  if (userToken) {
    headers.Authorization = `Bearer ${userToken}`;
  } else if (cfg.useEdgeGateway && cfg.edgePublishableKey) {
    headers.Authorization = `Bearer ${cfg.edgePublishableKey}`;
  }
  return headers;
}

interface ParsedJsonResponse<T> {
  isJson: boolean;
  contentType: string;
  rawSnippet: string;
  data: T;
}

async function parseJsonResponseSafe<T extends Record<string, unknown>>(
  res: Response
): Promise<ParsedJsonResponse<T>> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const rawText = await res.text().catch(() => '');
  const trimmed = rawText.trim();
  if (trimmed) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object') {
        return {
          isJson: true,
          contentType,
          rawSnippet: '',
          data: parsed as T,
        };
      }
    } catch {
      // Non-JSON payload (e.g. HTML SPA fallback)
    }
  }
  return {
    isJson: false,
    contentType,
    rawSnippet: trimmed.slice(0, 120),
    data: {} as T,
  };
}

function shouldFallbackLocalApiToEdge(
  res: Response,
  parsed: ParsedJsonResponse<{ code?: string }>
): boolean {
  if (!parsed.isJson) return true;
  if (res.status === 404 || res.status === 405) return true;
  if (
    res.status === 503 &&
    (parsed.data.code === 'SERVER_SUPABASE_NOT_READY' ||
      parsed.data.code === 'SUPABASE_NOT_CONFIGURED')
  ) {
    return true;
  }
  return false;
}

async function tryFetchStaticCdn(
  cdnBaseUrl: string,
  cacheKey: string
): Promise<CachedDialogueBundle | null> {
  if (!cdnBaseUrl || !cacheKey) return null;
  try {
    const res = await fetch(`${cdnBaseUrl}/${encodeURIComponent(cacheKey)}.json`, {
      method: 'GET',
      cache: 'force-cache',
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as Partial<CachedDialogueBundle> | null;
    if (!data || !Array.isArray(data.segments) || data.segments.length === 0) return null;
    return {
      engine: data.engine === 'gemini-ai' ? 'gemini-ai' : 'neural-free',
      mimeType: data.mimeType || 'audio/mpeg',
      segments: data.segments as CachedDialogueSegment[],
      totalBytes: Number(data.totalBytes) || 0,
      baseRate: typeof data.baseRate === 'number' ? data.baseRate : undefined,
    };
  } catch {
    return null;
  }
}

async function resolveOnlineDialogueBundle(params: {
  cues: MultiLangDialogueCue[];
  defaultLang: string;
  rate: number;
  engine: 'neural-free' | 'gemini-ai';
}): Promise<ResolvedBundleResult> {
  const exactKey = await computeDialogueCacheKey({
    cues: params.cues,
    defaultLang: params.defaultLang,
    rate: params.rate,
  });

  // Also compute standard-rate key (0.95) so cached audio can be smoothly speed-adjusted
  const canonicalRate = 0.95;
  const canonicalKey =
    Math.abs(params.rate - canonicalRate) > 0.03
      ? await computeDialogueCacheKey({
          cues: params.cues,
          defaultLang: params.defaultLang,
          rate: canonicalRate,
        })
      : exactKey;

  const flightKey = `${exactKey}:${params.engine}`;
  const ramHit = ramCacheMap.get(flightKey) ?? ramCacheMap.get(`${exactKey}:any`);
  if (ramHit) {
    return ramHit;
  }

  const existingFlight = inFlightRequests.get(flightKey);
  if (existingFlight) {
    return existingFlight;
  }

  const promise = (async (): Promise<ResolvedBundleResult> => {
    // Layer 0A: Persistent browser IndexedDB cache (0 network, 0 token, works offline!)
    const idbExact = await getCachedDialogue(exactKey);
    if (idbExact && idbExact.segments.length > 0) {
      const res: ResolvedBundleResult = {
        bundle: idbExact,
        source: 'device-cache',
        playbackRateRatio: 1,
      };
      storeRamCache(`${exactKey}:any`, res);
      return res;
    }

    if (canonicalKey !== exactKey) {
      const idbCanonical = await getCachedDialogue(canonicalKey);
      if (idbCanonical && idbCanonical.segments.length > 0) {
        const storedRate = idbCanonical.baseRate || canonicalRate;
        const ratio = Math.max(0.7, Math.min(1.35, params.rate / storedRate));
        const res: ResolvedBundleResult = {
          bundle: idbCanonical,
          source: 'device-cache',
          playbackRateRatio: ratio,
        };
        storeRamCache(`${exactKey}:any`, res);
        return res;
      }
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error('Perangkat sedang offline dan audio belum tersimpan di cache lokal.');
    }

    const cfg = getEndpointConfig();

    // Layer 0B-1: Optional static CDN archive (e.g. Cloudflare R2 / GitHub Release)
    if (cfg.staticCdnBaseUrl) {
      const cdnBundle = await tryFetchStaticCdn(cfg.staticCdnBaseUrl, exactKey);
      if (cdnBundle) {
        void putCachedDialogue(exactKey, { ...cdnBundle, baseRate: params.rate });
        const source: DialogueAudioSource =
          cdnBundle.engine === 'gemini-ai' ? 'gdrive-gemini' : 'gdrive-neural';
        const res: ResolvedBundleResult = {
          bundle: cdnBundle,
          source,
          playbackRateRatio: 1,
        };
        storeRamCache(`${exactKey}:any`, res);
        return res;
      }
    }

    // Layer 0B-2 / Layer 1 / Layer 2: Express Server or Supabase Edge proxy
    // Checks developer Google Drive archive first (0 tokens), then synthesizes via Edge Neural or Gemini TTS
    const headers = await buildRequestHeaders(cfg, params.engine === 'gemini-ai');
    const payloadBody = {
      defaultLang: params.defaultLang,
      rate: params.rate,
      cacheKey: exactKey,
      engine: params.engine,
      cues: params.cues.map((c) => ({
        id: c.id,
        role: c.role,
        text: c.text,
        lang: c.lang,
        rate: c.rate,
        pauseAfterMs: c.pauseAfterMs,
      })),
    };

    let response = cfg.useEdgeGateway
      ? await fetch(cfg.edgeUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({ action: 'dialogue-tts', ...payloadBody }),
        })
      : await fetch('/api/tts/dialogue', {
          method: 'POST',
          headers,
          body: JSON.stringify(payloadBody),
        });

    let parsed = await parseJsonResponseSafe<
      Partial<RemoteDialogueBundle> & { code?: string; message?: string }
    >(response);
    let data = parsed.data;

    if (!cfg.useEdgeGateway && cfg.edgeUrl && shouldFallbackLocalApiToEdge(response, parsed)) {
      const edgeHeaders = await buildRequestHeaders(
        { ...cfg, useEdgeGateway: true },
        params.engine === 'gemini-ai'
      );
      response = await fetch(cfg.edgeUrl, {
        method: 'POST',
        headers: edgeHeaders,
        body: JSON.stringify({ action: 'dialogue-tts', ...payloadBody }),
      });
      parsed = await parseJsonResponseSafe<
        Partial<RemoteDialogueBundle> & { code?: string; message?: string }
      >(response);
      data = parsed.data;
    }

    if (!response.ok || !parsed.isJson || !Array.isArray(data.segments) || data.segments.length === 0) {
      const detail = !parsed.isJson
        ? `Respons server bukan JSON (${parsed.contentType || 'kosong'}, HTTP ${response.status}).`
        : data.error || data.message || `Gagal memuat suara (HTTP ${response.status}).`;
      throw new Error(detail);
    }

    const bundleEngine: 'neural-free' | 'gemini-ai' =
      data.engine === 'gemini-ai' ? 'gemini-ai' : 'neural-free';
    const bundle: CachedDialogueBundle = {
      engine: bundleEngine,
      mimeType: data.mimeType || (bundleEngine === 'gemini-ai' ? 'audio/wav' : 'audio/mpeg'),
      segments: data.segments as CachedDialogueSegment[],
      totalBytes: Number(data.totalBytes) || 0,
      baseRate: params.rate,
    };

    // Persist in local IndexedDB so replays never hit network or quota again
    void putCachedDialogue(exactKey, bundle);

    const source: DialogueAudioSource =
      data.storageSource === 'gdrive'
        ? bundleEngine === 'gemini-ai'
          ? 'gdrive-gemini'
          : 'gdrive-neural'
        : bundleEngine === 'gemini-ai'
        ? 'gemini-ai'
        : 'neural-free';

    const resolved: ResolvedBundleResult = {
      bundle,
      source,
      playbackRateRatio: 1,
    };
    storeRamCache(flightKey, resolved);
    return resolved;
  })();

  inFlightRequests.set(flightKey, promise);
  promise.finally(() => {
    inFlightRequests.delete(flightKey);
  });

  return promise;
}

function wrapRawPcmInWavHeader(pcmBytes: Uint8Array, sampleRate = 24000): Uint8Array<ArrayBuffer> {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const wav = new Uint8Array(new ArrayBuffer(44 + pcmBytes.length));
  const view = new DataView(wav.buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      wav[offset + i] = str.charCodeAt(i);
    }
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmBytes.length, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, pcmBytes.length, true);
  wav.set(pcmBytes, 44);
  return wav;
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  let bytes: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  let resolvedMime = mimeType || 'audio/mpeg';
  const lowerMime = resolvedMime.toLowerCase();
  const isRiff =
    bytes.length >= 4 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46;
  if (!isRiff && (lowerMime.includes('pcm') || lowerMime.includes('l16'))) {
    const rateMatch = lowerMime.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
    bytes = wrapRawPcmInWavHeader(bytes, sampleRate);
    resolvedMime = 'audio/wav';
  }
  const blob = new Blob([bytes], { type: resolvedMime });
  return URL.createObjectURL(blob);
}

/**
 * Prefetch the next Listening dialogue into IndexedDB + RAM (max 1 concurrent).
 * Automatically checks IndexedDB and Google Drive first (0 Gemini tokens).
 */
export function prefetchHybridDialogue(
  cues: MultiLangDialogueCue[],
  options: {
    defaultLang?: string;
    rate?: number;
    engine?: ListeningVoiceEngine;
    enabled?: boolean;
  } = {}
): void {
  const effectiveEnabled = options.enabled ?? defaultPrefetchEnabled;
  const effectiveEngine = options.engine ?? defaultListeningEngine;
  if (!effectiveEnabled || effectiveEngine === 'browser') return;
  if (cues.length === 0) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  if (activePrefetchCount >= 1) return;

  activePrefetchCount += 1;
  void resolveOnlineDialogueBundle({
    cues,
    defaultLang: options.defaultLang ?? 'en-US',
    rate: Math.max(0.6, Math.min(1.4, options.rate ?? 0.95)),
    engine: effectiveEngine === 'gemini-ai' ? 'gemini-ai' : 'neural-free',
  })
    .catch(() => {
      // Prefetch failures are silently ignored; Play handles fallback cleanly
    })
    .finally(() => {
      activePrefetchCount = Math.max(0, activePrefetchCount - 1);
    });
}

let activeHybridToken = 0;
let activeHybridAudio: HTMLAudioElement | null = null;
let activeBrowserCancel: (() => void) | null = null;

export function stopHybridDialogue(): void {
  activeHybridToken += 1;
  if (activeHybridAudio) {
    try {
      activeHybridAudio.pause();
      activeHybridAudio.src = '';
    } catch {
      // Ignore
    }
    activeHybridAudio = null;
  }
  if (activeBrowserCancel) {
    try {
      activeBrowserCancel();
    } catch {
      // Ignore
    }
    activeBrowserCancel = null;
  }
  setExternalAudioPlaying('dialogue', false);
  stopSpeech();
}

/**
 * 4-Layer Zero-Token-First Multi-Speaker Dialogue Player:
 *  Layer 0A: Browser IndexedDB persistent cache (0 network, 0 token, offline-ready)
 *  Layer 0B: Developer Google Drive archive / static CDN (0 Gemini token for all students)
 *  Layer 1:  Edge Neural Multi-Speaker TTS (default online, 0 Gemini token)
 *  Layer 2:  Gemini 3.8 Multi-Speaker TTS (optional studio quality, multi-key failover)
 *  Layer 3:  Upgraded Browser Web Speech API with manual voice overrides (offline fallback)
 */
export function playHybridDialogue(
  cues: MultiLangDialogueCue[],
  options: HybridDialogueOptions = {}
): HybridDialoguePlaybackHandle {
  const defaultLang = options.defaultLang ?? 'en-US';
  const rate = Math.max(0.6, Math.min(1.4, options.rate ?? 0.95));
  const engine: ListeningVoiceEngine = options.engine ?? defaultListeningEngine;

  if (cues.length === 0) {
    options.onComplete?.();
    return { cancel: () => {}, pause: () => {}, resume: () => {} };
  }

  stopHybridDialogue();
  const myToken = activeHybridToken;
  let cancelled = false;
  let paused = false;
  let pauseTimer: number | null = null;
  let currentAudioEl: HTMLAudioElement | null = null;
  let resumeCallback: (() => void) | null = null;
  const allocatedUrls: string[] = [];

  const cleanupUrls = () => {
    while (allocatedUrls.length > 0) {
      const url = allocatedUrls.pop();
      if (url) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore
        }
      }
    }
  };

  const cancel = () => {
    cancelled = true;
    paused = false;
    resumeCallback = null;
    if (pauseTimer !== null) {
      window.clearTimeout(pauseTimer);
      pauseTimer = null;
    }
    if (currentAudioEl) {
      try {
        currentAudioEl.pause();
        currentAudioEl.src = '';
      } catch {
        // Ignore
      }
      if (activeHybridAudio === currentAudioEl) {
        activeHybridAudio = null;
      }
      currentAudioEl = null;
    }
    if (activeBrowserCancel) {
      try {
        activeBrowserCancel();
      } catch {
        // Ignore
      }
      activeBrowserCancel = null;
    }
    cleanupUrls();
    setExternalAudioPlaying('dialogue', false);
    options.onLoadingChange?.(false);
  };

  const pause = () => {
    if (cancelled || paused) return;
    paused = true;
    if (pauseTimer !== null) {
      window.clearTimeout(pauseTimer);
      pauseTimer = null;
    }
    if (currentAudioEl && !currentAudioEl.paused) {
      try {
        currentAudioEl.pause();
      } catch {
        // Ignore
      }
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignore
      }
    }
  };

  const resume = () => {
    if (cancelled || !paused) return;
    paused = false;
    if (currentAudioEl && currentAudioEl.paused && currentAudioEl.src) {
      void currentAudioEl.play().catch(() => {});
      return;
    }
    if (resumeCallback) {
      const fn = resumeCallback;
      resumeCallback = null;
      fn();
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore
      }
    }
  };

  const startBrowserPlayback = (source: 'browser-only' | 'browser-fallback', reason?: string | null) => {
    if (cancelled || myToken !== activeHybridToken) return;
    options.onLoadingChange?.(false);
    if (!isSpeechSupported()) {
      setExternalAudioPlaying('dialogue', false);
      options.onSourceResolved?.(
        'neural-error',
        reason || 'Browser ini tidak mendukung sintesis suara offline.'
      );
      options.onError?.();
      return;
    }
    options.onSourceResolved?.(source, reason ?? null);
    activeBrowserCancel = playMultiLangDialogue(cues, {
      defaultLang,
      rate,
      onCueStart: (cueId, index) => {
        if (cancelled || myToken !== activeHybridToken) return;
        const matched = cues[index] ?? cues.find((c) => c.id === cueId);
        options.onCueStart?.(cueId, index, matched?.role ?? 'narrator');
      },
      onComplete: () => {
        activeBrowserCancel = null;
        if (cancelled || myToken !== activeHybridToken) return;
        options.onComplete?.();
      },
      onError: () => {
        activeBrowserCancel = null;
        if (cancelled || myToken !== activeHybridToken) return;
        options.onError?.();
      },
    });
  };

  // Explicit offline browser mode
  if (engine === 'browser') {
    startBrowserPlayback('browser-only', null);
    return { cancel, pause, resume };
  }

  options.onLoadingChange?.(true);
  setExternalAudioPlaying('dialogue', true);

  void resolveOnlineDialogueBundle({
    cues,
    defaultLang,
    rate,
    engine: engine === 'gemini-ai' ? 'gemini-ai' : 'neural-free',
  })
    .then(({ bundle, source, playbackRateRatio }) => {
      if (cancelled || myToken !== activeHybridToken) return;
      options.onLoadingChange?.(false);
      options.onSourceResolved?.(source, null);

      const segs = bundle.segments;
      const playSegmentAt = (idx: number) => {
        if (cancelled || myToken !== activeHybridToken) return;
        if (idx >= segs.length) {
          cleanupUrls();
          activeHybridAudio = null;
          currentAudioEl = null;
          setExternalAudioPlaying('dialogue', false);
          options.onComplete?.();
          return;
        }

        if (paused) {
          resumeCallback = () => playSegmentAt(idx);
          return;
        }

        const seg = segs[idx];
        const cueIndex = cues.findIndex((c) => c.id === seg.cueId);
        const resolvedIdx = cueIndex >= 0 ? cueIndex : idx;
        options.onCueStart?.(seg.cueId, resolvedIdx, seg.role);

        const url = base64ToBlobUrl(seg.audioBase64, seg.mimeType || bundle.mimeType);
        allocatedUrls.push(url);

        const audio = new Audio(url);
        const pitchAudio = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        if ('preservesPitch' in pitchAudio) pitchAudio.preservesPitch = true;
        if ('webkitPreservesPitch' in pitchAudio) pitchAudio.webkitPreservesPitch = true;
        if (Math.abs(playbackRateRatio - 1) > 0.02) {
          audio.playbackRate = playbackRateRatio;
        }

        // Dynamic multi-speaker cue highlighting for grouped dual-speaker Gemini WAV clips
        if (Array.isArray(seg.cueTimeline) && seg.cueTimeline.length > 1) {
          let lastEmittedId = seg.cueTimeline[0].cueId;
          const totalWeight = seg.cueTimeline.reduce(
            (sum, item) =>
              sum +
              (typeof item.weight === 'number' && item.weight > 0
                ? item.weight
                : typeof item.endRatio === 'number' && typeof item.startRatio === 'number'
                ? Math.max(0.01, item.endRatio - item.startRatio)
                : 1),
            0
          );
          const cumulative: { cueId: string; role: SpeakerRole; endFrac: number }[] = [];
          let acc = 0;
          for (const item of seg.cueTimeline) {
            const w =
              typeof item.weight === 'number' && item.weight > 0
                ? item.weight
                : typeof item.endRatio === 'number' && typeof item.startRatio === 'number'
                ? Math.max(0.01, item.endRatio - item.startRatio)
                : 1;
            acc += w / (totalWeight || 1);
            cumulative.push({ cueId: item.cueId, role: item.role, endFrac: acc });
          }
          audio.ontimeupdate = () => {
            if (cancelled || myToken !== activeHybridToken) return;
            if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
            const frac = audio.currentTime / audio.duration;
            const activeEntry =
              cumulative.find((entry) => frac <= entry.endFrac) ??
              cumulative[cumulative.length - 1];
            if (activeEntry && activeEntry.cueId !== lastEmittedId) {
              lastEmittedId = activeEntry.cueId;
              const matchedIdx = cues.findIndex((c) => c.id === activeEntry.cueId);
              options.onCueStart?.(
                activeEntry.cueId,
                matchedIdx >= 0 ? matchedIdx : resolvedIdx,
                activeEntry.role
              );
            }
          };
        }

        currentAudioEl = audio;
        activeHybridAudio = audio;

        const scheduleNext = () => {
          if (cancelled || myToken !== activeHybridToken) return;
          currentAudioEl = null;
          if (idx >= segs.length - 1) {
            playSegmentAt(idx + 1);
            return;
          }
          const delay = Math.max(120, Math.min(2000, seg.pauseAfterMs || 380));
          if (paused) {
            resumeCallback = () => playSegmentAt(idx + 1);
            return;
          }
          pauseTimer = window.setTimeout(() => {
            pauseTimer = null;
            playSegmentAt(idx + 1);
          }, delay);
        };

        audio.onended = scheduleNext;
        audio.onerror = () => {
          if (cancelled || myToken !== activeHybridToken) return;
          if (idx === 0) {
            cleanupUrls();
            activeHybridAudio = null;
            currentAudioEl = null;
            startBrowserPlayback(
              'browser-fallback',
              'Audio online tidak dapat diputar di browser ini, beralih ke suara perangkat.'
            );
          } else {
            scheduleNext();
          }
        };

        void audio.play().catch(() => {
          if (cancelled || myToken !== activeHybridToken) return;
          cleanupUrls();
          activeHybridAudio = null;
          currentAudioEl = null;
          setExternalAudioPlaying('dialogue', false);
          options.onSourceResolved?.(
            'neural-error',
            'Pemutaran audio diblokir oleh browser. Silakan klik tombol Putar sekali lagi.'
          );
          options.onError?.();
        });
      };

      playSegmentAt(0);
    })
    .catch((err) => {
      if (cancelled || myToken !== activeHybridToken) return;
      cleanupUrls();
      activeHybridAudio = null;
      currentAudioEl = null;
      const reason =
        err instanceof Error && err.message
          ? err.message
          : 'Koneksi audio online sedang tidak tersedia.';
      // Seamless Layer 3 fallback to upgraded Browser Web Speech API
      startBrowserPlayback(
        'browser-fallback',
        `${reason} Menggunakan suara perangkat sebagai cadangan.`
      );
    });

  return { cancel, pause, resume };
}

/**
 * Admin Studio helper: check which dialogue cache keys already exist on developer Google Drive.
 */
export async function checkDriveAudioStatuses(
  keys: string[]
): Promise<{ configured: boolean; statuses: Record<string, DriveKeyStatus>; error?: string }> {
  const cfg = getEndpointConfig();
  const headers = await buildRequestHeaders(cfg, false);
  const res = cfg.useEdgeGateway
    ? await fetch(cfg.edgeUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ action: 'drive-check', keys }),
      })
    : await fetch('/api/tts/drive-check', {
        method: 'POST',
        headers,
        body: JSON.stringify({ keys }),
      });

  let data = (await res.json().catch(() => ({}))) as {
    configured?: boolean;
    statuses?: Record<string, DriveKeyStatus>;
    error?: string;
  };

  if (!cfg.useEdgeGateway && cfg.edgeUrl && !data.configured) {
    try {
      const edgeHeaders = await buildRequestHeaders({ ...cfg, useEdgeGateway: true }, false);
      const edgeRes = await fetch(cfg.edgeUrl, {
        method: 'POST',
        headers: edgeHeaders,
        body: JSON.stringify({ action: 'drive-check', keys }),
      });
      if (edgeRes.ok) {
        const edgeData = (await edgeRes.json().catch(() => ({}))) as {
          configured?: boolean;
          statuses?: Record<string, DriveKeyStatus>;
          error?: string;
        };
        if (edgeData.configured) data = edgeData;
      }
    } catch {
      // Ignore if Edge Function not deployed yet
    }
  }

  return {
    configured: Boolean(data.configured),
    statuses: data.statuses ?? {},
    error: data.error,
  };
}

/**
 * Admin Studio helper: pre-synthesize a dialogue without playing it, saving to Drive & IndexedDB.
 */
export async function synthesizeDialogueForStudio(params: {
  cues: MultiLangDialogueCue[];
  defaultLang: string;
  rate: number;
  engine: 'neural-free' | 'gemini-ai';
  overwriteDrive?: boolean;
  signal?: AbortSignal;
}): Promise<StudioSynthesisResult> {
  const cacheKey = await computeDialogueCacheKey({
    cues: params.cues,
    defaultLang: params.defaultLang,
    rate: params.rate,
  });

  const cfg = getEndpointConfig();
  const headers = await buildRequestHeaders(cfg, params.engine === 'gemini-ai');
  const payloadBody = {
    defaultLang: params.defaultLang,
    rate: params.rate,
    cacheKey,
    engine: params.engine,
    forceRegenerate: true,
    overwriteDrive: params.overwriteDrive === true,
    cues: params.cues.map((c) => ({
      id: c.id,
      role: c.role,
      text: c.text,
      lang: c.lang,
      rate: c.rate,
      pauseAfterMs: c.pauseAfterMs,
    })),
  };

  let response = cfg.useEdgeGateway
    ? await fetch(cfg.edgeUrl, {
        method: 'POST',
        headers,
        signal: params.signal,
        body: JSON.stringify({ action: 'dialogue-tts', ...payloadBody }),
      })
    : await fetch('/api/tts/dialogue', {
        method: 'POST',
        headers,
        signal: params.signal,
        body: JSON.stringify(payloadBody),
      });

  let parsed = await parseJsonResponseSafe<
    Partial<RemoteDialogueBundle> & { code?: string; message?: string }
  >(response);
  let data = parsed.data;
  let usedEdge = cfg.useEdgeGateway;

  if (!cfg.useEdgeGateway && cfg.edgeUrl && shouldFallbackLocalApiToEdge(response, parsed)) {
    const edgeHeaders = await buildRequestHeaders(
      { ...cfg, useEdgeGateway: true },
      params.engine === 'gemini-ai'
    );
    response = await fetch(cfg.edgeUrl, {
      method: 'POST',
      headers: edgeHeaders,
      signal: params.signal,
      body: JSON.stringify({ action: 'dialogue-tts', ...payloadBody }),
    });
    parsed = await parseJsonResponseSafe<
      Partial<RemoteDialogueBundle> & { code?: string; message?: string }
    >(response);
    data = parsed.data;
    usedEdge = true;
  }

  if (!response.ok || !parsed.isJson || !Array.isArray(data.segments) || data.segments.length === 0) {
    const fallbackDetail = !parsed.isJson
      ? `Endpoint audio mengembalikan respons non-JSON (${parsed.contentType || 'HTML/kosong'}, HTTP ${response.status}). Pastikan Supabase Edge Function "ai-gateway" versi terbaru sudah di-deploy.`
      : data.error ||
        data.message ||
        `Gagal menyintesis audio (HTTP ${response.status}, segmen audio kosong).`;
    const err = new Error(fallbackDetail) as Error & {
      status?: number;
      code?: string;
    };
    err.status = response.status;
    err.code = data.code;
    throw err;
  }

  const resolvedEngine: 'neural-free' | 'gemini-ai' =
    data.engine === 'gemini-ai' ? 'gemini-ai' : 'neural-free';
  const resolvedMime =
    data.mimeType || (resolvedEngine === 'gemini-ai' ? 'audio/wav' : 'audio/mpeg');
  const resolvedTotalBytes = Number(data.totalBytes) || 0;

  let savedToDrive = Boolean(data.savedToDrive);
  let driveError: string | undefined = data.driveError;

  // If synthesis ran via local Express (e.g. neural-free) while Drive secrets live only in Supabase Edge Function,
  // upload the synthesized bundle to Google Drive via authenticated Admin `drive-put` action.
  if (!savedToDrive && !usedEdge && cfg.edgeUrl) {
    try {
      const edgeHeaders = await buildRequestHeaders({ ...cfg, useEdgeGateway: true }, true);
      const putRes = await fetch(cfg.edgeUrl, {
        method: 'POST',
        headers: edgeHeaders,
        signal: params.signal,
        body: JSON.stringify({
          action: 'drive-put',
          cacheKey,
          overwrite: params.overwriteDrive === true,
          bundle: {
            engine: resolvedEngine,
            mimeType: resolvedMime,
            segments: data.segments,
            totalBytes: resolvedTotalBytes,
          },
        }),
      });
      const putData = (await putRes.json().catch(() => ({}))) as {
        savedToDrive?: boolean;
        driveError?: string;
        error?: string;
      };
      if (putRes.ok && putData.savedToDrive) {
        savedToDrive = true;
        driveError = undefined;
      } else {
        driveError =
          putData.driveError ||
          putData.error ||
          `Gagal mengunggah ke Drive via ai-gateway (HTTP ${putRes.status}).`;
      }
    } catch (e) {
      driveError = e instanceof Error ? e.message : 'Gagal menghubungi ai-gateway untuk menyimpan ke Drive.';
    }
  }

  // Also cache locally in Admin's browser IndexedDB for instant preview
  void putCachedDialogue(cacheKey, {
    engine: resolvedEngine,
    mimeType: resolvedMime,
    segments: data.segments as CachedDialogueSegment[],
    totalBytes: resolvedTotalBytes,
    baseRate: params.rate,
  });

  return {
    cacheKey,
    engine: resolvedEngine,
    savedToDrive,
    driveError,
    totalBytes: resolvedTotalBytes,
    usedKeyLabel: data.usedKeyLabel,
    switchedFrom: data.switchedFrom,
  };
}

export function formatAudioSourceLabel(source: DialogueAudioSource | null): string {
  switch (source) {
    case 'device-cache':
      return 'Cache Lokal Perangkat (0 Token)';
    case 'gdrive-gemini':
      return 'Arsip Studio Gemini · Google Drive (0 Token)';
    case 'gdrive-neural':
      return 'Arsip Neural · Google Drive (0 Token)';
    case 'gemini-ai':
      return 'Gemini Multi-Speaker Studio';
    case 'neural-free':
      return 'Suara Neural Multi-Pembicara (0 Token)';
    case 'browser-only':
      return 'Suara Perangkat Offline (0 Token)';
    case 'browser-fallback':
      return 'Cadangan Suara Perangkat';
    case 'neural-error':
      return 'Audio sedang gagal dimuat';
    default:
      return 'Suara Multi-Pembicara Siap';
  }
}

export function buildTwoSpeakerSampleCues(
  lang: 'ja' | 'en' | 'ar' | 'ko',
  enAccent: 'en-US' | 'en-GB' = 'en-US'
): { cues: MultiLangDialogueCue[]; defaultLang: string } {
  if (lang === 'ja') {
    return {
      defaultLang: 'ja-JP',
      cues: [
        {
          id: 'sample-1',
          role: 'female',
          text: 'すみません、次の電車は何時に出発しますか。',
          lang: 'ja-JP',
          pauseAfterMs: 420,
        },
        {
          id: 'sample-2',
          role: 'male',
          text: 'あと五分で三番ホームから出発しますよ。急ぎましょう。',
          lang: 'ja-JP',
          pauseAfterMs: 300,
        },
      ],
    };
  }
  if (lang === 'ar') {
    return {
      defaultLang: 'ar-SA',
      cues: [
        {
          id: 'sample-1',
          role: 'female',
          text: 'السَّلَامُ عَلَيْكُمْ، هَلْ بَدَأَتِ الْمُحَاضَرَةُ فِي الْقَاعَةِ الثَّانِيَةِ؟',
          lang: 'ar-SA',
          pauseAfterMs: 440,
        },
        {
          id: 'sample-2',
          role: 'male',
          text: 'وَعَلَيْكُمُ السَّلَامُ، لَا، سَتَبْدَأُ بَعْدَ عَشْرِ دَقَائِقَ إِنْ شَاءَ اللَّهُ.',
          lang: 'ar-SA',
          pauseAfterMs: 300,
        },
      ],
    };
  }
  if (lang === 'ko') {
    return {
      defaultLang: 'ko-KR',
      cues: [
        {
          id: 'sample-1',
          role: 'female',
          text: '실례합니다, 도서관이 오늘 몇 시까지 열어요?',
          lang: 'ko-KR',
          pauseAfterMs: 420,
        },
        {
          id: 'sample-2',
          role: 'male',
          text: '오늘은 저녁 아홉 시까지 운영합니다. 열람실은 이층에 있습니다.',
          lang: 'ko-KR',
          pauseAfterMs: 300,
        },
      ],
    };
  }
  return {
    defaultLang: enAccent,
    cues: [
      {
        id: 'sample-1',
        role: 'female',
        text: 'Excuse me, did the professor move our seminar to the science building?',
        lang: enAccent,
        pauseAfterMs: 400,
      },
      {
        id: 'sample-2',
        role: 'male',
        text: 'Yes, it starts in Room 204 at two o’clock sharp. Let’s head over together.',
        lang: enAccent,
        pauseAfterMs: 300,
      },
    ],
  };
}
