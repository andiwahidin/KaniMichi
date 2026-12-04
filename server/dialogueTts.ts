import crypto from 'crypto';
import WebSocket from 'ws';
import type { GoogleGenAI } from '@google/genai';
import {
  EDGE_SEC_MS_GEC_VERSION,
  EDGE_TRUSTED_CLIENT_TOKEN,
  EDGE_USER_AGENT,
  generateRandomMuid,
  generateSecMsGecV2,
} from './edgeTtsDrm';

export type ServerSpeakerRole = 'female' | 'male' | 'female2' | 'male2' | 'narrator';
export type ServerAudioEngine = 'neural-free' | 'gemini-ai';

export interface ServerDialogueCueInput {
  id: string;
  role: ServerSpeakerRole;
  text: string;
  lang?: string;
  rate?: number;
  pauseAfterMs?: number;
}

export interface ServerCueTimelineEntry {
  cueId: string;
  role: ServerSpeakerRole;
  weight: number;
}

export interface ServerDialogueSegmentOutput {
  cueId: string;
  role: ServerSpeakerRole;
  audioBase64: string;
  mimeType: string;
  pauseAfterMs: number;
  /** Optional proportional speaker timeline when a single dual-speaker WAV covers multiple turns */
  cueTimeline?: ServerCueTimelineEntry[];
}

export interface ServerDialogueBundleOutput {
  engine: ServerAudioEngine;
  mimeType: string;
  segments: ServerDialogueSegmentOutput[];
  totalBytes: number;
  cacheKey?: string;
  cacheSource?: 'gdrive' | 'synthesized';
  savedToDrive?: boolean;
  usedKeyLabel?: string;
  failoverCount?: number;
}

export interface DriveKeyStatusEntry {
  exists: boolean;
  engine: ServerAudioEngine;
  size?: number;
  updatedAt?: string;
}

const EDGE_OUTPUT_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';

let edgeClockSkewSec = 0;

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripFurigana(text: string): string {
  return text
    .replace(/\{([^|{}]+)\|[^|{}]+\}/g, '$1')
    .replace(/([一-龯々ヶ〇]+)《[^》]+》/g, '$1')
    .replace(/[（(]\s*[　\s]+\s*[）)]/g, '、')
    .replace(/_{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCueSpeechText(text: string, locale: string): string {
  const lower = locale.toLowerCase();
  if (lower.startsWith('ja')) {
    return stripFurigana(text);
  }
  if (lower.startsWith('ar')) {
    return text.replace(/_{2,}/g, '، ').replace(/\s+/g, ' ').trim();
  }
  if (lower.startsWith('ko')) {
    return text.replace(/_{2,}/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return text
    .replace(/_{2,}/g, ' blank ')
    .replace(/\b([A-D]):\s+/g, '$1. ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface EdgeVoiceChoice {
  voice: string;
  xmlLang: string;
  pitchHz: string;
}

export function resolveEdgeNeuralVoice(
  locale: string,
  role: ServerSpeakerRole
): EdgeVoiceChoice {
  const norm = locale.toLowerCase();

  if (norm.startsWith('ja')) {
    switch (role) {
      case 'female':
        return { voice: 'ja-JP-NanamiNeural', xmlLang: 'ja-JP', pitchHz: '+0Hz' };
      case 'female2':
        return { voice: 'ja-JP-NanamiNeural', xmlLang: 'ja-JP', pitchHz: '+14Hz' };
      case 'male':
        return { voice: 'ja-JP-KeitaNeural', xmlLang: 'ja-JP', pitchHz: '+0Hz' };
      case 'male2':
        return { voice: 'ja-JP-KeitaNeural', xmlLang: 'ja-JP', pitchHz: '-12Hz' };
      case 'narrator':
      default:
        return { voice: 'ja-JP-KeitaNeural', xmlLang: 'ja-JP', pitchHz: '-4Hz' };
    }
  }

  if (norm.startsWith('ar')) {
    switch (role) {
      case 'female':
        return { voice: 'ar-SA-ZariyahNeural', xmlLang: 'ar-SA', pitchHz: '+0Hz' };
      case 'female2':
        return { voice: 'ar-AE-FatimaNeural', xmlLang: 'ar-AE', pitchHz: '+0Hz' };
      case 'male':
        return { voice: 'ar-SA-HamedNeural', xmlLang: 'ar-SA', pitchHz: '+0Hz' };
      case 'male2':
        return { voice: 'ar-AE-HamdanNeural', xmlLang: 'ar-AE', pitchHz: '+0Hz' };
      case 'narrator':
      default:
        return { voice: 'ar-SA-HamedNeural', xmlLang: 'ar-SA', pitchHz: '-2Hz' };
    }
  }

  if (norm.startsWith('ko')) {
    switch (role) {
      case 'female':
        return { voice: 'ko-KR-SunHiNeural', xmlLang: 'ko-KR', pitchHz: '+0Hz' };
      case 'female2':
        return { voice: 'ko-KR-SunHiNeural', xmlLang: 'ko-KR', pitchHz: '+12Hz' };
      case 'male':
        return { voice: 'ko-KR-InJoonNeural', xmlLang: 'ko-KR', pitchHz: '+0Hz' };
      case 'male2':
        return { voice: 'ko-KR-InJoonNeural', xmlLang: 'ko-KR', pitchHz: '-10Hz' };
      case 'narrator':
      default:
        return { voice: 'ko-KR-InJoonNeural', xmlLang: 'ko-KR', pitchHz: '-3Hz' };
    }
  }

  if (norm.startsWith('en-gb')) {
    switch (role) {
      case 'female':
        return { voice: 'en-GB-SoniaNeural', xmlLang: 'en-GB', pitchHz: '+0Hz' };
      case 'female2':
        return { voice: 'en-GB-LibbyNeural', xmlLang: 'en-GB', pitchHz: '+0Hz' };
      case 'male':
        return { voice: 'en-GB-RyanNeural', xmlLang: 'en-GB', pitchHz: '+0Hz' };
      case 'male2':
        return { voice: 'en-GB-ThomasNeural', xmlLang: 'en-GB', pitchHz: '+0Hz' };
      case 'narrator':
      default:
        return { voice: 'en-GB-RyanNeural', xmlLang: 'en-GB', pitchHz: '-2Hz' };
    }
  }

  if (norm.startsWith('en-au')) {
    switch (role) {
      case 'female':
        return { voice: 'en-AU-NatashaNeural', xmlLang: 'en-AU', pitchHz: '+0Hz' };
      case 'female2':
        return { voice: 'en-AU-NatashaNeural', xmlLang: 'en-AU', pitchHz: '+10Hz' };
      case 'male':
        return { voice: 'en-AU-WilliamNeural', xmlLang: 'en-AU', pitchHz: '+0Hz' };
      case 'male2':
        return { voice: 'en-AU-WilliamNeural', xmlLang: 'en-AU', pitchHz: '-10Hz' };
      case 'narrator':
      default:
        return { voice: 'en-AU-WilliamNeural', xmlLang: 'en-AU', pitchHz: '+0Hz' };
    }
  }

  if (norm.startsWith('en-ca')) {
    switch (role) {
      case 'female':
        return { voice: 'en-CA-ClaraNeural', xmlLang: 'en-CA', pitchHz: '+0Hz' };
      case 'female2':
        return { voice: 'en-CA-ClaraNeural', xmlLang: 'en-CA', pitchHz: '+10Hz' };
      case 'male':
        return { voice: 'en-CA-LiamNeural', xmlLang: 'en-CA', pitchHz: '+0Hz' };
      case 'male2':
        return { voice: 'en-CA-LiamNeural', xmlLang: 'en-CA', pitchHz: '-10Hz' };
      case 'narrator':
      default:
        return { voice: 'en-CA-LiamNeural', xmlLang: 'en-CA', pitchHz: '+0Hz' };
    }
  }

  // Default North American English (en-US)
  switch (role) {
    case 'female':
      return { voice: 'en-US-AriaNeural', xmlLang: 'en-US', pitchHz: '+0Hz' };
    case 'female2':
      return { voice: 'en-US-JennyNeural', xmlLang: 'en-US', pitchHz: '+0Hz' };
    case 'male':
      return { voice: 'en-US-GuyNeural', xmlLang: 'en-US', pitchHz: '+0Hz' };
    case 'male2':
      return { voice: 'en-US-ChristopherNeural', xmlLang: 'en-US', pitchHz: '+0Hz' };
    case 'narrator':
    default:
      return { voice: 'en-US-AndrewNeural', xmlLang: 'en-US', pitchHz: '+0Hz' };
  }
}

function rateToSsmlPercent(rate: number): string {
  const clamped = Math.max(0.6, Math.min(1.4, rate));
  const pct = Math.round((clamped - 1) * 100);
  return pct >= 0 ? `+${pct}%` : `${pct}%`;
}

async function synthesizeEdgeNeuralSingle(
  text: string,
  locale: string,
  role: ServerSpeakerRole,
  rate: number,
  attempt = 0
): Promise<Buffer> {
  const clean = normalizeCueSpeechText(text, locale);
  if (!clean) return Buffer.alloc(0);

  const choice = resolveEdgeNeuralVoice(locale, role);
  const ssmlRate = rateToSsmlPercent(rate);
  const reqId = crypto.randomBytes(16).toString('hex');
  const secMsGec = generateSecMsGecV2(edgeClockSkewSec);
  const wssUrl =
    `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1` +
    `?TrustedClientToken=${EDGE_TRUSTED_CLIENT_TOKEN}` +
    `&Sec-MS-GEC=${secMsGec}` +
    `&Sec-MS-GEC-Version=${EDGE_SEC_MS_GEC_VERSION}` +
    `&ConnectionId=${reqId}`;

  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let settled = false;
    let serverDateHeader = '';

    const ws = new WebSocket(wssUrl, {
      headers: {
        Pragma: 'no-cache',
        'Cache-Control': 'no-cache',
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'User-Agent': EDGE_USER_AGENT,
        'Accept-Encoding': 'gzip, deflate, br, zstd',
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: `muid=${generateRandomMuid()};`,
      },
      handshakeTimeout: 12000,
    });

    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      try {
        ws.terminate();
      } catch {
        // Ignore
      }
      reject(new Error('Edge Neural TTS timeout.'));
    }, 18000);

    const finishOk = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      try {
        ws.close();
      } catch {
        // Ignore
      }
      resolve(Buffer.concat(chunks));
    };

    const finishErr = (err: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      try {
        ws.terminate();
      } catch {
        // Ignore
      }
      reject(err);
    };

    ws.on('unexpected-response', (_req, res) => {
      const dateStr = typeof res.headers?.date === 'string' ? res.headers.date : '';
      serverDateHeader = dateStr;
      if (res.statusCode === 403 && dateStr && attempt === 0) {
        const parsedMs = Date.parse(dateStr);
        if (Number.isFinite(parsedMs)) {
          edgeClockSkewSec = (parsedMs - Date.now()) / 1000;
        }
        finishErr(new Error('EDGE_TTS_CLOCK_SKEW_RETRY'));
        return;
      }
      finishErr(new Error(`Edge Neural TTS HTTP ${res.statusCode || 403}`));
    });

    ws.on('open', () => {
      const timestamp = new Date().toUTCString();
      const configMsg =
        `X-Timestamp:${timestamp}\r\n` +
        `Content-Type:application/json; charset=utf-8\r\n` +
        `Path:speech.config\r\n\r\n` +
        JSON.stringify({
          context: {
            synthesis: {
              audio: {
                metadataoptions: {
                  sentenceBoundaryEnabled: 'false',
                  wordBoundaryEnabled: 'false',
                },
                outputFormat: EDGE_OUTPUT_FORMAT,
              },
            },
          },
        }) +
        '\r\n';
      ws.send(configMsg);

      const ssml =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${choice.xmlLang}'>` +
        `<voice name='${choice.voice}'>` +
        `<prosody pitch='${choice.pitchHz}' rate='${ssmlRate}' volume='+0%'>` +
        `${escapeXml(clean)}` +
        `</prosody></voice></speak>`;

      const ssmlMsg =
        `X-RequestId:${reqId}\r\n` +
        `Content-Type:application/ssml+xml\r\n` +
        `X-Timestamp:${timestamp}\r\n` +
        `Path:ssml\r\n\r\n` +
        ssml;
      ws.send(ssmlMsg);
    });

    ws.on('message', (rawData, isBinary) => {
      if (!isBinary) {
        const textMsg = rawData.toString('utf8');
        if (textMsg.includes('Path:turn.end')) {
          finishOk();
        }
        return;
      }

      const buf = Buffer.isBuffer(rawData) ? rawData : Buffer.from(rawData as ArrayBuffer);
      if (buf.length < 2) return;
      const headerLen = buf.readUInt16BE(0);
      if (buf.length <= headerLen + 2) return;
      const headerText = buf.subarray(2, 2 + headerLen).toString('utf8');
      if (headerText.includes('Path:audio')) {
        chunks.push(buf.subarray(2 + headerLen));
      }
    });

    ws.on('error', (err) => {
      if (serverDateHeader && attempt === 0) return;
      finishErr(err instanceof Error ? err : new Error(String(err)));
    });

    ws.on('close', () => {
      if (!settled) {
        if (chunks.length > 0) finishOk();
        else finishErr(new Error('Edge Neural TTS connection closed without audio.'));
      }
    });
  }).catch((err: Error) => {
    if (err.message === 'EDGE_TTS_CLOCK_SKEW_RETRY' && attempt === 0) {
      return synthesizeEdgeNeuralSingle(text, locale, role, rate, 1);
    }
    throw err;
  });
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIdx = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIdx < items.length) {
      const idx = nextIdx;
      nextIdx += 1;
      results[idx] = await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
  return results;
}

export async function synthesizeDialogueEdgeNeural(params: {
  cues: ServerDialogueCueInput[];
  defaultLang: string;
  baseRate: number;
}): Promise<ServerDialogueBundleOutput> {
  const segments = await runWithConcurrency(params.cues, 3, async (cue) => {
    const cueLang = cue.lang || params.defaultLang;
    const cueRate = cue.rate ?? params.baseRate;
    const mp3Buf = await synthesizeEdgeNeuralSingle(cue.text, cueLang, cue.role, cueRate);
    return {
      cueId: cue.id,
      role: cue.role,
      audioBase64: mp3Buf.toString('base64'),
      mimeType: 'audio/mpeg',
      pauseAfterMs: cue.pauseAfterMs ?? 420,
    };
  });

  const nonEmpty = segments.filter((s) => s.audioBase64.length > 0);
  if (nonEmpty.length === 0) {
    throw new Error('Tidak ada segmen audio yang berhasil disintesis.');
  }

  const totalBytes = nonEmpty.reduce(
    (sum, s) => sum + Math.floor((s.audioBase64.length * 3) / 4),
    0
  );

  return {
    engine: 'neural-free',
    mimeType: 'audio/mpeg',
    segments: nonEmpty,
    totalBytes,
  };
}

// =============================================================================
// Gemini Neural Multi-Speaker TTS (gemini-3.8-flash-tts / gemini-3.8-flash-lite-tts)
// =============================================================================

const GEMINI_VOICE_MAP: Record<ServerSpeakerRole, string> = {
  female: 'Kore',
  male: 'Puck',
  female2: 'Zephyr',
  male2: 'Charon',
  narrator: 'Fenrir',
};

const GEMINI_SPEAKER_LABEL: Record<ServerSpeakerRole, string> = {
  female: 'Woman',
  male: 'Man',
  female2: 'WomanTwo',
  male2: 'ManTwo',
  narrator: 'Narrator',
};

function buildGeminiAccentStyle(locale: string, role: ServerSpeakerRole, rate: number): string {
  const norm = locale.toLowerCase();
  const speedCue =
    rate <= 0.84
      ? 'deliberate, slow, crystal-clear exam pacing'
      : rate <= 0.94
      ? 'clear, measured studio exam pacing'
      : rate >= 1.06
      ? 'natural brisk native exam speed'
      : 'natural conversational exam pacing';

  let langAccent = 'North American English';
  if (norm.startsWith('ja')) langAccent = 'Standard Tokyo Japanese';
  else if (norm.startsWith('ar')) langAccent = 'Formal Modern Standard Arabic (Fusha) with accurate articulation';
  else if (norm.startsWith('ko')) langAccent = 'Standard Seoul Korean with clear TOPIK broadcast pronunciation';
  else if (norm.startsWith('en-gb')) langAccent = 'British RP English';
  else if (norm.startsWith('en-au')) langAccent = 'Australian English';
  else if (norm.startsWith('en-ca')) langAccent = 'Canadian English';

  const roleTone =
    role === 'narrator'
      ? 'calm, authoritative official exam announcer'
      : role === 'female' || role === 'female2'
      ? 'clear natural female speaker'
      : 'clear natural male speaker';

  return `${langAccent}, ${roleTone}, ${speedCue}`;
}

async function synthesizeGeminiSingleBlock(
  ai: GoogleGenAI,
  cues: ServerDialogueCueInput[],
  defaultLang: string,
  baseRate: number
): Promise<ServerDialogueSegmentOutput> {
  const first = cues[0];
  const locale = first.lang || defaultLang;
  const rate = first.rate ?? baseRate;
  const combinedText = cues
    .map((c) => normalizeCueSpeechText(c.text, c.lang || locale))
    .filter(Boolean)
    .join(' ');

  const voiceName = GEMINI_VOICE_MAP[first.role] ?? 'Fenrir';
  const style = buildGeminiAccentStyle(locale, first.role, rate);

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: combinedText,
            speechMetadata: { style },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const inline = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  const base64Audio = inline?.data || '';
  if (!base64Audio) {
    throw new Error('Gemini TTS tidak mengembalikan data audio.');
  }

  return {
    cueId: first.id,
    role: first.role,
    audioBase64: base64Audio,
    mimeType: inline?.mimeType || 'audio/wav',
    pauseAfterMs: cues[cues.length - 1].pauseAfterMs ?? 420,
    cueTimeline:
      cues.length > 1
        ? cues.map((c) => ({
            cueId: c.id,
            role: c.role,
            weight: Math.max(6, normalizeCueSpeechText(c.text, c.lang || locale).length),
          }))
        : undefined,
  };
}

async function synthesizeGeminiDualSpeakerBlock(
  ai: GoogleGenAI,
  cues: ServerDialogueCueInput[],
  roleA: ServerSpeakerRole,
  roleB: ServerSpeakerRole,
  defaultLang: string,
  baseRate: number
): Promise<ServerDialogueSegmentOutput> {
  const speakerA = GEMINI_SPEAKER_LABEL[roleA];
  const speakerB = GEMINI_SPEAKER_LABEL[roleB];

  const parts = cues
    .map((c) => {
      const loc = c.lang || defaultLang;
      const clean = normalizeCueSpeechText(c.text, loc);
      if (!clean) return null;
      const spk = c.role === roleA ? speakerA : speakerB;
      return {
        text: `${spk}: ${clean}`,
        speechMetadata: {
          speaker: spk,
          style: buildGeminiAccentStyle(loc, c.role, c.rate ?? baseRate),
        },
      };
    })
    .filter((p): p is NonNullable<typeof p> => p !== null);

  if (parts.length === 0) {
    throw new Error('Teks dialog dua pembicara kosong.');
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash-tts',
    contents: [{ role: 'user', parts }],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: [
            {
              speaker: speakerA,
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: GEMINI_VOICE_MAP[roleA] },
              },
            },
            {
              speaker: speakerB,
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: GEMINI_VOICE_MAP[roleB] },
              },
            },
          ],
        },
      },
    },
  });

  const inline = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  const base64Audio = inline?.data || '';
  if (!base64Audio) {
    throw new Error('Gemini Multi-Speaker TTS tidak mengembalikan data audio.');
  }

  return {
    cueId: cues[0].id,
    role: cues[0].role,
    audioBase64: base64Audio,
    mimeType: inline?.mimeType || 'audio/wav',
    pauseAfterMs: cues[cues.length - 1].pauseAfterMs ?? 420,
    cueTimeline: cues.map((c) => ({
      cueId: c.id,
      role: c.role,
      weight: Math.max(8, normalizeCueSpeechText(c.text, c.lang || defaultLang).length),
    })),
  };
}

/**
 * Synthesizes multi-speaker exam dialogue using Gemini 3.8 TTS while minimizing API requests:
 * - Groups consecutive runs containing at most 2 distinct roles into a SINGLE `gemini-3.8-flash-tts`
 *   dual-speaker call (1 API call for an entire 2-person conversation!).
 * - Runs single-speaker / narrator / 3rd-speaker blocks through `gemini-3.8-flash-lite-tts`.
 */
export async function synthesizeDialogueGeminiTts(params: {
  ai: GoogleGenAI;
  cues: ServerDialogueCueInput[];
  defaultLang: string;
  baseRate: number;
}): Promise<ServerDialogueBundleOutput> {
  const { ai, cues, defaultLang, baseRate } = params;

  // Keep narrator cues in dedicated single-speaker blocks (gemini-3.8-flash-lite-tts)
  // so 2-speaker conversations stay intact as a SINGLE gemini-3.8-flash-tts call.
  const blocks: { roles: ServerSpeakerRole[]; items: ServerDialogueCueInput[] }[] = [];
  for (const cue of cues) {
    const last = blocks[blocks.length - 1];
    if (!last) {
      blocks.push({ roles: [cue.role], items: [cue] });
      continue;
    }
    const isNarrator = cue.role === 'narrator';
    const lastIsNarrator = last.roles.length === 1 && last.roles[0] === 'narrator';
    if (isNarrator !== lastIsNarrator) {
      blocks.push({ roles: [cue.role], items: [cue] });
      continue;
    }
    if (last.roles.includes(cue.role)) {
      last.items.push(cue);
      continue;
    }
    if (last.roles.length < 2 && last.items.length < 18) {
      last.roles.push(cue.role);
      last.items.push(cue);
      continue;
    }
    blocks.push({ roles: [cue.role], items: [cue] });
  }

  const segments: ServerDialogueSegmentOutput[] = [];
  for (const block of blocks) {
    if (block.roles.length === 2) {
      const seg = await synthesizeGeminiDualSpeakerBlock(
        ai,
        block.items,
        block.roles[0],
        block.roles[1],
        defaultLang,
        baseRate
      );
      segments.push(seg);
    } else {
      const seg = await synthesizeGeminiSingleBlock(ai, block.items, defaultLang, baseRate);
      segments.push(seg);
    }
  }

  const totalBytes = segments.reduce(
    (sum, s) => sum + Math.floor((s.audioBase64.length * 3) / 4),
    0
  );

  return {
    engine: 'gemini-ai',
    mimeType: segments[0]?.mimeType || 'audio/wav',
    segments,
    totalBytes,
  };
}

// =============================================================================
// Google Drive Audio Cache Bridge (Developer 15 GB Free Drive — 0 MB Supabase)
// =============================================================================

export function getDriveBridgeConfig(): {
  configured: boolean;
  url: string;
  secret: string;
} {
  const url = (process.env.GDRIVE_AUDIO_BRIDGE_URL || '').trim();
  const secret = (process.env.GDRIVE_AUDIO_BRIDGE_SECRET || '').trim();
  return {
    configured: Boolean(url && /^https?:\/\//i.test(url)),
    url,
    secret,
  };
}

export async function driveGetAudioBundle(
  cacheKey: string
): Promise<ServerDialogueBundleOutput | null> {
  const cfg = getDriveBridgeConfig();
  if (!cfg.configured || !cacheKey) return null;

  try {
    const u = new URL(cfg.url);
    u.searchParams.set('action', 'get');
    u.searchParams.set('key', cacheKey);
    if (cfg.secret) u.searchParams.set('secret', cfg.secret);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(u.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = (await res.json().catch(() => null)) as {
      found?: boolean;
      payload?: ServerDialogueBundleOutput;
    } | null;
    if (!data?.found || !data.payload || !Array.isArray(data.payload.segments)) {
      return null;
    }
    return {
      ...data.payload,
      engine: data.payload.engine === 'gemini-ai' ? 'gemini-ai' : 'neural-free',
      cacheKey,
      cacheSource: 'gdrive',
    };
  } catch {
    return null;
  }
}

export async function driveCheckAudioKeys(
  keys: string[]
): Promise<{ configured: boolean; statuses: Record<string, DriveKeyStatusEntry>; error?: string }> {
  const cfg = getDriveBridgeConfig();
  if (!cfg.configured) {
    return { configured: false, statuses: {} };
  }
  if (keys.length === 0) {
    return { configured: true, statuses: {} };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(cfg.url, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'check',
        secret: cfg.secret,
        keys,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      statuses?: Record<string, DriveKeyStatusEntry>;
      error?: string;
    } | null;

    if (!res.ok || !data?.ok) {
      return {
        configured: true,
        statuses: {},
        error: data?.error || `Google Drive Bridge HTTP ${res.status}`,
      };
    }

    return { configured: true, statuses: data.statuses ?? {} };
  } catch (err) {
    return {
      configured: true,
      statuses: {},
      error: err instanceof Error ? err.message : 'Gagal menghubungi Google Drive Bridge.',
    };
  }
}

export async function drivePutAudioBundle(
  cacheKey: string,
  bundle: ServerDialogueBundleOutput,
  overwrite = false
): Promise<boolean> {
  const cfg = getDriveBridgeConfig();
  if (!cfg.configured || !cacheKey) return false;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(cfg.url, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'put',
        secret: cfg.secret,
        key: cacheKey,
        overwrite,
        payload: {
          engine: bundle.engine,
          mimeType: bundle.mimeType,
          segments: bundle.segments,
          totalBytes: bundle.totalBytes,
        },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    return Boolean(data?.ok);
  } catch {
    return false;
  }
}

