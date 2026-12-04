import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  Headphones,
  KeyRound,
  Loader2,
  Play,
  RefreshCw,
  Square,
  Volume2,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  EXAM_VARIANT_CATALOG,
  loadExamPackageManifest,
  loadFullExamPackage,
} from '../data/examPackageLoader';
import { loadListeningDataset } from '../data/listening';
import { arListeningLoader, enListeningLoader, koListeningLoader } from '../data/langPackLoader';
import { fetchAiAccountStatus } from '../lib/aiTutor';
import type { AiAccountStatus } from '../types/curriculum';
import type { ExamPackageManifestItem } from '../types/examPackage';
import type { MultiLangDialogueCue } from '../utils/audio';
import { computeDialogueCacheKey, formatBytesShort } from '../utils/dialogueAudioCache';
import { buildExamDialogueCues } from '../utils/examAudioProfile';
import {
  checkDriveAudioStatuses,
  playHybridDialogue,
  stopHybridDialogue,
  synthesizeDialogueForStudio,
  type DriveKeyStatus,
  type HybridDialoguePlaybackHandle,
} from '../utils/hybridDialoguePlayer';

interface PreSynthClip {
  id: string;
  cacheKey: string;
  title: string;
  subtitle: string;
  defaultLang: string;
  rate: number;
  speakerCount: number;
  cues: MultiLangDialogueCue[];
}

type ClipRunState =
  | { status: 'idle' }
  | { status: 'running' }
  | {
      status: 'done';
      engine: 'neural-free' | 'gemini-ai';
      savedToDrive: boolean;
      driveError?: string;
      totalBytes: number;
      usedKeyLabel?: string;
      switchedFrom?: string;
    }
  | { status: 'skipped'; reason: string }
  | { status: 'error'; message: string };

const APPS_SCRIPT_BRIDGE_CODE = `// Leksika — Google Drive Audio Cache Bridge (Google Apps Script Web App)
var FOLDER_ID = 'GANTI_DENGAN_FOLDER_ID_GOOGLE_DRIVE_ANDA';
var BRIDGE_SECRET = 'GANTI_DENGAN_KATA_SANDI_RAHASIA_ACAK';

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function getCacheFolder() {
  if (!FOLDER_ID || FOLDER_ID.indexOf('GANTI_') === 0) throw new Error('FOLDER_ID belum diatur.');
  return DriveApp.getFolderById(FOLDER_ID);
}
function sanitizeKey(raw) {
  return String(raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 96);
}
function verifySecret(provided) {
  if (!BRIDGE_SECRET || BRIDGE_SECRET.indexOf('GANTI_') === 0) return true;
  return String(provided || '') === BRIDGE_SECRET;
}
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || 'get').toLowerCase();
    if (action === 'ping') {
      var folder = getCacheFolder();
      return jsonOut({ ok: true, folderName: folder.getName() });
    }
    var key = sanitizeKey(params.key);
    if (!key) return jsonOut({ found: false, error: 'Missing key' });
    var files = getCacheFolder().getFilesByName(key + '.json');
    if (!files.hasNext()) return jsonOut({ found: false, key: key });
    var payload = JSON.parse(files.next().getBlob().getDataAsString('UTF-8'));
    return jsonOut({ found: true, key: key, engine: payload.engine || 'neural-free', payload: payload });
  } catch (err) {
    return jsonOut({ found: false, error: err && err.message ? err.message : String(err) });
  }
}
function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!verifySecret(body.secret)) return jsonOut({ ok: false, error: 'Unauthorized bridge secret' });
    var folder = getCacheFolder();
    var action = String(body.action || '').toLowerCase();
    if (action === 'check') {
      var wanted = {};
      (body.keys || []).forEach(function(k) { var s = sanitizeKey(k); if (s) wanted[s] = true; });
      var statuses = {}, iter = folder.getFiles();
      while (iter.hasNext()) {
        var f = iter.next(), name = f.getName();
        if (name.slice(-5) !== '.json') continue;
        var base = name.slice(0, -5);
        if (!wanted[base]) continue;
        var desc = String(f.getDescription() || '');
        statuses[base] = {
          exists: true,
          engine: desc.indexOf('engine:gemini-ai') >= 0 ? 'gemini-ai' : 'neural-free',
          size: f.getSize()
        };
      }
      return jsonOut({ ok: true, statuses: statuses });
    }
    if (action === 'put') {
      var putKey = sanitizeKey(body.key);
      if (!putKey || !body.payload) return jsonOut({ ok: false, error: 'Missing key or payload' });
      var fileName = putKey + '.json';
      var tag = body.payload.engine === 'gemini-ai' ? 'engine:gemini-ai' : 'engine:neural-free';
      var content = JSON.stringify(body.payload);
      var existing = folder.getFilesByName(fileName);
      if (existing.hasNext()) {
        var ef = existing.next();
        if (!body.overwrite) return jsonOut({ ok: true, skipped: true, key: putKey });
        ef.setContent(content);
        ef.setDescription(tag);
        return jsonOut({ ok: true, updated: true, key: putKey });
      }
      var created = folder.createFile(fileName, content, MimeType.PLAIN_TEXT);
      created.setDescription(tag);
      return jsonOut({ ok: true, created: true, key: putKey });
    }
    return jsonOut({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonOut({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}`;

function sleepWithAbort(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export const AdminAudioPreSynthStudio: React.FC = () => {
  const { state, setSettingsOpen } = useApp();

  const [aiStatus, setAiStatus] = useState<AiAccountStatus | null>(null);
  const [manifestPackages, setManifestPackages] = useState<ExamPackageManifestItem[]>([]);
  const [selectedTarget, setSelectedTarget] = useState<string>('');
  const [loadingClips, setLoadingClips] = useState(false);
  const [checkingDrive, setCheckingDrive] = useState(false);
  const [driveConfigured, setDriveConfigured] = useState<boolean>(false);
  const [driveDiagnosticError, setDriveDiagnosticError] = useState<string | null>(null);
  const [clips, setClips] = useState<PreSynthClip[]>([]);
  const [driveStatuses, setDriveStatuses] = useState<Record<string, DriveKeyStatus>>({});
  const [runStates, setRunStates] = useState<Record<string, ClipRunState>>({});

  // Studio controls
  const [engine, setEngine] = useState<'gemini-ai' | 'neural-free'>('gemini-ai');
  const [batchLimit, setBatchLimit] = useState<number>(10); // 0 = all
  const [overwriteDrive, setOverwriteDrive] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState(false);
  const [runProgress, setRunProgress] = useState<{
    processed: number;
    totalTarget: number;
    synthesized: number;
    skipped: number;
    failed: number;
    lastKeyLabel?: string;
    lastFailoverNote?: string;
    pausedReason?: string;
    cooldownSeconds?: number;
  }>({
    processed: 0,
    totalTarget: 0,
    synthesized: 0,
    skipped: 0,
    failed: 0,
  });

  // Setup guide & audio preview
  const [showDriveGuide, setShowDriveGuide] = useState(false);
  const [copiedBridge, setCopiedBridge] = useState(false);
  const [previewClipId, setPreviewClipId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewHandleRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  const defaultEnLocale = state.settings.englishAccent ?? 'en-US';

  const refreshAccountAndManifest = useCallback(async () => {
    try {
      const [status, manifest] = await Promise.all([
        fetchAiAccountStatus().catch(() => null),
        loadExamPackageManifest().catch(() => null),
      ]);
      if (status) {
        setAiStatus(status);
        setDriveConfigured(Boolean(status.driveCacheConfigured));
      }
      if (manifest && manifest.packages.length > 0) {
        setManifestPackages(manifest.packages);
        setSelectedTarget((prev) => prev || `pkg:${manifest.packages[0].id}`);
      } else {
        setSelectedTarget((prev) => prev || 'practice:ja');
      }
    } catch {
      // Ignore initial error
    }
  }, []);

  useEffect(() => {
    void refreshAccountAndManifest();
    return () => {
      abortRef.current?.abort();
      previewHandleRef.current?.cancel();
      stopHybridDialogue();
    };
  }, [refreshAccountAndManifest]);

  const checkDriveForClips = useCallback(async (list: PreSynthClip[]) => {
    if (list.length === 0) {
      setDriveStatuses({});
      return;
    }
    setCheckingDrive(true);
    try {
      const keys = list.map((c) => c.cacheKey);
      const res = await checkDriveAudioStatuses(keys);
      setDriveConfigured(res.configured);
      setDriveStatuses(res.statuses ?? {});
      setDriveDiagnosticError(res.error ?? null);
    } catch {
      // Keep previous statuses
    } finally {
      setCheckingDrive(false);
    }
  }, []);

  const loadClipsForTarget = useCallback(
    async (target: string) => {
      if (!target) return;
      setLoadingClips(true);
      setRunStates({});
      setRunProgress({
        processed: 0,
        totalTarget: 0,
        synthesized: 0,
        skipped: 0,
        failed: 0,
      });

      try {
        const extracted: PreSynthClip[] = [];
        const seenKeys = new Set<string>();

        if (target.startsWith('pkg:')) {
          const pkgId = target.slice(4);
          const meta = manifestPackages.find((p) => p.id === pkgId);
          if (meta) {
            const pkg = await loadFullExamPackage(meta);
            const fallbackLocale =
              pkg.language === 'ja'
                ? 'ja-JP'
                : pkg.language === 'ar'
                ? 'ar-SA'
                : pkg.language === 'ko'
                ? 'ko-KR'
                : defaultEnLocale;

            for (const sec of pkg.sections) {
              const stimMap = new Map(sec.stimuli.map((s) => [s.id, s]));
              const seenStimIds = new Set<string>();

              for (const q of sec.questions) {
                if (!q.stimulusId || seenStimIds.has(q.stimulusId)) continue;
                const stim = stimMap.get(q.stimulusId);
                if (!stim || !Array.isArray(stim.audioLines) || stim.audioLines.length === 0) {
                  continue;
                }
                seenStimIds.add(q.stimulusId);

                const { cues, resolvedLocale, effectiveRate } = buildExamDialogueCues(
                  stim,
                  pkg.variantId,
                  q.subTypeId,
                  fallbackLocale
                );
                if (cues.length === 0) continue;

                const cacheKey = await computeDialogueCacheKey({
                  cues,
                  defaultLang: resolvedLocale,
                  rate: effectiveRate,
                });
                if (seenKeys.has(cacheKey)) continue;
                seenKeys.add(cacheKey);

                const uniqueRoles = new Set(cues.map((c) => c.role));
                extracted.push({
                  id: `${pkg.id}::${stim.id}`,
                  cacheKey,
                  title: stim.title || q.subTypeLabel || `Soal ${q.number}`,
                  subtitle: `${sec.title} · ${q.subTypeLabel} · ${resolvedLocale} (${effectiveRate.toFixed(2)}×)`,
                  defaultLang: resolvedLocale,
                  rate: effectiveRate,
                  speakerCount: uniqueRoles.size,
                  cues,
                });
              }
            }
          }
        } else if (target === 'practice:ja') {
          const ds = await loadListeningDataset();
          for (const track of ds.tracks) {
            const cues: MultiLangDialogueCue[] = [
              { id: 'intro', role: 'narrator', text: track.introJp, pauseAfterMs: 550 },
              ...track.lines.map((line, idx) => ({
                id: `line-${idx}`,
                role: line.role,
                text: line.jp,
                pauseAfterMs: idx === track.lines.length - 1 ? 650 : 380,
              })),
            ];
            if (track.taskType === 'sokuji') {
              track.choices.forEach((choice, idx) => {
                const spokenNum = idx === 0 ? 'いち。' : idx === 1 ? 'に。' : 'さん。';
                cues.push({
                  id: `choice-${idx}`,
                  role: track.lines[0]?.role === 'female' ? 'male' : 'female',
                  text: `${spokenNum}${choice}`,
                  pauseAfterMs: 550,
                });
              });
            } else {
              cues.push({
                id: 'question',
                role: 'narrator',
                text: track.questionJp,
                pauseAfterMs: 300,
              });
            }

            const rate = 0.9;
            const cacheKey = await computeDialogueCacheKey({
              cues,
              defaultLang: 'ja-JP',
              rate,
            });
            if (seenKeys.has(cacheKey)) continue;
            seenKeys.add(cacheKey);

            extracted.push({
              id: track.id,
              cacheKey,
              title: track.titleJp || track.titleEn,
              subtitle: `JLPT N${track.jlpt} · ${track.taskType.toUpperCase()} · ja-JP (0.90×)`,
              defaultLang: 'ja-JP',
              rate,
              speakerCount: new Set(cues.map((c) => c.role)).size,
              cues,
            });
          }
        } else if (target === 'practice:en' || target === 'practice:ar' || target === 'practice:ko') {
          const isAr = target === 'practice:ar';
          const isKo = target === 'practice:ko';
          const defaultTtsLocale = isAr ? 'ar-SA' : isKo ? 'ko-KR' : defaultEnLocale;
          const tracks = isAr
            ? await arListeningLoader.loadAll()
            : isKo
            ? await koListeningLoader.loadAll()
            : await enListeningLoader.loadAll();

          for (const track of tracks) {
            const cues: MultiLangDialogueCue[] = track.lines.map((line, idx) => ({
              id: `${track.id}_${idx}`,
              role: line.role,
              text: line.text,
              lang: line.localeOverride || defaultTtsLocale,
              pauseAfterMs: 420,
            }));
            if (cues.length === 0) continue;

            const rate = 0.95;
            const cacheKey = await computeDialogueCacheKey({
              cues,
              defaultLang: defaultTtsLocale,
              rate,
            });
            if (seenKeys.has(cacheKey)) continue;
            seenKeys.add(cacheKey);

            extracted.push({
              id: track.id,
              cacheKey,
              title: track.title,
              subtitle: `${track.tracks.join(' / ').toUpperCase()} · ${defaultTtsLocale} (0.95×)`,
              defaultLang: defaultTtsLocale,
              rate,
              speakerCount: new Set(cues.map((c) => c.role)).size,
              cues,
            });
          }
        }

        setClips(extracted);
        await checkDriveForClips(extracted);
      } finally {
        setLoadingClips(false);
      }
    },
    [manifestPackages, defaultEnLocale, checkDriveForClips]
  );

  useEffect(() => {
    if (selectedTarget) {
      void loadClipsForTarget(selectedTarget);
    }
  }, [selectedTarget, loadClipsForTarget]);

  const clipSummary = useMemo(() => {
    let geminiCount = 0;
    let neuralCount = 0;
    let missingCount = 0;
    for (const c of clips) {
      const st = driveStatuses[c.cacheKey];
      if (!st?.exists) {
        missingCount += 1;
      } else if (st.engine === 'gemini-ai') {
        geminiCount += 1;
      } else {
        neuralCount += 1;
      }
    }
    return { total: clips.length, geminiCount, neuralCount, missingCount };
  }, [clips, driveStatuses]);

  const groupedPackages = useMemo(() => {
    const groups: { label: string; items: ExamPackageManifestItem[] }[] = [];
    for (const variant of EXAM_VARIANT_CATALOG) {
      const items = manifestPackages
        .filter((p) => p.variantId === variant.id)
        .sort((a, b) => a.packageNumber - b.packageNumber);
      if (items.length > 0) {
        groups.push({ label: variant.label, items });
      }
    }
    return groups;
  }, [manifestPackages]);

  const handlePreviewClip = (clip: PreSynthClip) => {
    if (previewClipId === clip.id) {
      previewHandleRef.current?.cancel();
      previewHandleRef.current = null;
      stopHybridDialogue();
      setPreviewClipId(null);
      return;
    }

    previewHandleRef.current?.cancel();
    setPreviewClipId(clip.id);
    previewHandleRef.current = playHybridDialogue(clip.cues, {
      defaultLang: clip.defaultLang,
      rate: clip.rate,
      engine: 'neural-free', // Will automatically play archived Gemini Studio audio from Drive/IndexedDB if present!
      onComplete: () => {
        previewHandleRef.current = null;
        setPreviewClipId(null);
      },
      onError: () => {
        previewHandleRef.current = null;
        setPreviewClipId(null);
      },
    });
  };

  const handleStopBatch = () => {
    abortRef.current?.abort();
  };

  const handleStartBatch = async () => {
    if (isRunning || clips.length === 0) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setIsRunning(true);

    // Determine candidate clips to process
    const pendingClips = clips.filter((clip) => {
      const st = driveStatuses[clip.cacheKey];
      if (!st?.exists) return true;
      if (overwriteDrive && engine === 'gemini-ai' && st.engine !== 'gemini-ai') return true;
      return false;
    });

    const effectiveCap = batchLimit > 0 ? Math.min(batchLimit, pendingClips.length) : pendingClips.length;
    const queue = pendingClips.slice(0, effectiveCap);

    let processed = 0;
    let synthesized = 0;
    let skipped = clips.length - pendingClips.length;
    let failed = 0;
    let lastKeyLabel: string | undefined;
    let lastFailoverNote: string | undefined;
    let pausedReason: string | undefined;

    // Mark already-archived clips as skipped immediately
    setRunStates(() => {
      const init: Record<string, ClipRunState> = {};
      for (const clip of clips) {
        const st = driveStatuses[clip.cacheKey];
        if (st?.exists && !(overwriteDrive && engine === 'gemini-ai' && st.engine !== 'gemini-ai')) {
          init[clip.id] = {
            status: 'skipped',
            reason: st.engine === 'gemini-ai' ? 'Sudah ada di Drive (Gemini)' : 'Sudah ada di Drive (Neural)',
          };
        }
      }
      return init;
    });

    setRunProgress({
      processed: 0,
      totalTarget: queue.length,
      synthesized: 0,
      skipped,
      failed: 0,
    });

    try {
      let consecutiveRpmWaits = 0;

      for (let i = 0; i < queue.length; i += 1) {
        if (controller.signal.aborted) break;
        const clip = queue[i];
        setRunStates((prev) => ({ ...prev, [clip.id]: { status: 'running' } }));

        try {
          const result = await synthesizeDialogueForStudio({
            cues: clip.cues,
            defaultLang: clip.defaultLang,
            rate: clip.rate,
            engine,
            overwriteDrive: overwriteDrive && engine === 'gemini-ai',
            signal: controller.signal,
          });

          consecutiveRpmWaits = 0;
          synthesized += 1;
          processed += 1;
          if (result.usedKeyLabel) lastKeyLabel = result.usedKeyLabel;
          if (result.switchedFrom) {
            lastFailoverNote = `Failover otomatis dari "${result.switchedFrom}" ke "${result.usedKeyLabel || 'kunci cadangan'}"`;
          }

          setRunStates((prev) => ({
            ...prev,
            [clip.id]: {
              status: 'done',
              engine: result.engine,
              savedToDrive: result.savedToDrive,
              driveError: result.driveError,
              totalBytes: result.totalBytes,
              usedKeyLabel: result.usedKeyLabel,
              switchedFrom: result.switchedFrom,
            },
          }));
          if (!result.savedToDrive && result.driveError) {
            setDriveDiagnosticError(result.driveError);
          } else if (result.savedToDrive) {
            setDriveDiagnosticError(null);
          }

          if (result.savedToDrive) {
            setDriveStatuses((prev) => ({
              ...prev,
              [clip.cacheKey]: {
                exists: true,
                engine: result.engine,
                size: result.totalBytes,
              },
            }));
          }

          setRunProgress({
            processed,
            totalTarget: queue.length,
            synthesized,
            skipped,
            failed,
            lastKeyLabel,
            lastFailoverNote,
            cooldownSeconds: undefined,
          });

          // Safe pacing between requests to prevent rate spikes
          if (i < queue.length - 1 && !controller.signal.aborted) {
            await sleepWithAbort(engine === 'gemini-ai' ? 2200 : 350, controller.signal);
          }
        } catch (err) {
          if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
            setRunStates((prev) => ({ ...prev, [clip.id]: { status: 'idle' } }));
            pausedReason = 'Dihentikan oleh Admin. Progres yang sudah tersimpan di Drive tetap aman.';
            break;
          }

          const statusErr = err as Error & { status?: number; code?: string };
          const rawMsg = statusErr.message || 'Gagal menyintesis audio.';
          const isOldGatewaySpeakerErr = rawMsg.includes('speech_metadata.speaker');
          const msg = isOldGatewaySpeakerErr
            ? `${rawMsg} — Edge Function "ai-gateway" di Supabase Anda masih memakai versi lama. Salin ulang supabase/functions/ai-gateway/index.ts lalu klik Deploy di Supabase Dashboard.`
            : rawMsg;

          if (isOldGatewaySpeakerErr) {
            failed += 1;
            processed += 1;
            setRunStates((prev) => ({
              ...prev,
              [clip.id]: { status: 'error', message: msg },
            }));
            pausedReason = msg;
            setRunProgress({
              processed,
              totalTarget: queue.length,
              synthesized,
              skipped,
              failed,
              lastKeyLabel,
              lastFailoverNote,
              pausedReason,
              cooldownSeconds: undefined,
            });
            break;
          }

          const isRateLimit =
            statusErr.status === 429 ||
            statusErr.code === 'GEMINI_QUOTA_EXHAUSTED' ||
            /429|resource_exhausted|rate-limit|per minute|kuota/i.test(rawMsg);
          const isDailyLimit = /per[_\s-]?day|daily|rpd/i.test(rawMsg);
          const retryMatch = rawMsg.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
          const isPerMinuteRpm =
            isRateLimit && !isDailyLimit && (Boolean(retryMatch) || /per minute|rpm/i.test(rawMsg));

          // Auto-wait & resume for Free Tier per-minute RPM cooldown (e.g. 3 RPM on gemini-3.8-flash-tts)
          if (isPerMinuteRpm && consecutiveRpmWaits < 3) {
            consecutiveRpmWaits += 1;
            const waitSec = Math.min(72, Math.max(15, Math.ceil(retryMatch ? Number(retryMatch[1]) : 60) + 2));
            try {
              for (let rem = waitSec; rem > 0; rem -= 1) {
                if (controller.signal.aborted) break;
                setRunProgress({
                  processed,
                  totalTarget: queue.length,
                  synthesized,
                  skipped,
                  failed,
                  lastKeyLabel,
                  lastFailoverNote,
                  cooldownSeconds: rem,
                });
                await sleepWithAbort(1000, controller.signal);
              }
              setRunProgress({
                processed,
                totalTarget: queue.length,
                synthesized,
                skipped,
                failed,
                lastKeyLabel,
                lastFailoverNote,
                cooldownSeconds: undefined,
              });
              i -= 1; // Retry the exact same clip after cooldown finishes
              continue;
            } catch (waitErr) {
              if (controller.signal.aborted || (waitErr instanceof DOMException && waitErr.name === 'AbortError')) {
                setRunStates((prev) => ({ ...prev, [clip.id]: { status: 'idle' } }));
                pausedReason = 'Dihentikan oleh Admin saat menunggu reset kuota per-menit. Progres yang sudah tersimpan di Drive tetap aman.';
                break;
              }
            }
          }

          failed += 1;
          processed += 1;

          setRunStates((prev) => ({
            ...prev,
            [clip.id]: { status: 'error', message: msg },
          }));

          // Auto-pause cleanly when daily quota is exhausted or no key is linked
          if (
            isRateLimit ||
            statusErr.code === 'AI_ACCOUNT_NOT_LINKED' ||
            /limit|kuota|habis/i.test(rawMsg)
          ) {
            pausedReason = `Jeda otomatis: ${msg} Tambahkan API key cadangan di Pengaturan atau lanjutkan nanti — klip yang sudah berhasil tidak akan diulang.`;
            setRunProgress({
              processed,
              totalTarget: queue.length,
              synthesized,
              skipped,
              failed,
              lastKeyLabel,
              lastFailoverNote,
              pausedReason,
              cooldownSeconds: undefined,
            });
            break;
          }

          setRunProgress({
            processed,
            totalTarget: queue.length,
            synthesized,
            skipped,
            failed,
            lastKeyLabel,
            lastFailoverNote,
            cooldownSeconds: undefined,
          });
        }
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
      if (pausedReason) {
        setRunProgress((prev) => ({ ...prev, pausedReason }));
      }
      void refreshAccountAndManifest();
    }
  };

  const handleCopyBridgeCode = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_BRIDGE_CODE);
      setCopiedBridge(true);
      window.setTimeout(() => setCopiedBridge(false), 2200);
    } catch {
      // Ignore clipboard error
    }
  };

  const activeKeyCount = aiStatus?.activeKeyCount ?? 0;
  const progressPct =
    runProgress.totalTarget > 0
      ? Math.round((runProgress.processed / runProgress.totalTarget) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Top 3-Card Status Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#161A22] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Arsip Google Drive (15 GB Gratis)
            </span>
            <Cloud
              className={`w-4 h-4 ${
                driveConfigured ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'
              }`}
            />
          </div>
          <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {driveConfigured ? 'Terhubung · 0 MB Supabase' : 'Belum Dikonfigurasi'}
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {driveConfigured
                ? 'Audio disimpan otomatis ke Drive Anda'
                : 'Pasang Apps Script Bridge 1 kali'}
            </span>
            <button
              type="button"
              onClick={() => setShowDriveGuide((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer shrink-0"
            >
              Panduan
              {showDriveGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
          {driveDiagnosticError && (
            <div className="mt-1.5 px-2.5 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-[11px] text-rose-700 dark:text-rose-300 leading-snug">
              <strong>Kendala Drive Bridge:</strong> {driveDiagnosticError}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#161A22] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pool Multi-API-Key Admin
            </span>
            <KeyRound className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <div className="font-mono-num tabular-nums text-lg font-bold text-slate-900 dark:text-white">
            {activeKeyCount} kunci aktif · Failover 429
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {activeKeyCount > 1
                ? 'Otomatis pindah kunci saat limit'
                : activeKeyCount === 1
                ? 'Tambahkan kunci cadangan di Pengaturan'
                : 'Belum ada kunci Gemini tertaut'}
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer shrink-0"
            >
              Kelola Kunci
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161A22] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Cakupan Target Terpilih
            </span>
            <Headphones className="w-4 h-4 text-[#0284C7]" />
          </div>
          <div className="font-mono-num tabular-nums text-lg font-bold text-slate-900 dark:text-white">
            {clipSummary.total} klip dialog
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num tabular-nums pt-1">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {clipSummary.geminiCount} Gemini
            </span>{' '}
            · {clipSummary.neuralCount} Neural ·{' '}
            <span className="text-amber-600 dark:text-amber-400 font-semibold">
              {clipSummary.missingCount} Belum ada
            </span>
          </div>
        </div>
      </section>

      {/* Collapsible Google Drive Apps Script Bridge Setup Guide */}
      {showDriveGuide && (
        <section className="bg-white dark:bg-[#161A22] rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Panduan Hubungkan Google Drive 15 GB sebagai Penyimpanan Audio
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Cukup atur 1 kali (sekitar 2 menit). Seluruh hasil Pra-Sintesis tersimpan di folder Google Drive Anda sehingga Supabase Storage tetap 0 MB.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyBridgeCode()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 cursor-pointer"
            >
              {copiedBridge ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedBridge ? 'Kode Disalin' : 'Salin Kode Apps Script'}
            </button>
          </div>

          <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <li>
              Buat 1 folder kosong di Google Drive Anda (mis. <strong>LeksikaAudioCache</strong>) lalu salin <strong>Folder ID</strong> dari URL-nya (<code className="font-mono-num">drive.google.com/drive/folders/FOLDER_ID</code>).
            </li>
            <li>
              Buka <code className="font-mono-num">script.google.com</code> → Proyek Baru → tempel kode Apps Script di bawah, lalu isi <code className="font-mono-num">FOLDER_ID</code> dan <code className="font-mono-num">BRIDGE_SECRET</code> (buat sandi acak sendiri).
            </li>
            <li>
              Klik <strong>Deploy → New deployment → Web app</strong>, pilih <em>Execute as: Me</em> dan <em>Who has access: Anyone</em>, lalu salin <strong>Web App URL</strong> (<code className="font-mono-num">.../exec</code>).
            </li>
            <li>
              Pasang <code className="font-mono-num">GDRIVE_AUDIO_BRIDGE_URL</code> dan <code className="font-mono-num">GDRIVE_AUDIO_BRIDGE_SECRET</code> di environment server / Secrets Supabase Edge Function <code className="font-mono-num">ai-gateway</code>.
            </li>
          </ol>

          <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-200 text-[11px] font-mono-num overflow-x-auto max-h-56 leading-relaxed">
            {APPS_SCRIPT_BRIDGE_CODE}
          </pre>
        </section>
      )}

      {/* Main Studio Control Panel */}
      <section className="bg-white dark:bg-[#161A22] rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex-1 min-w-0 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Pilih Paket Ujian atau Bank Latihan Listening
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedTarget}
                disabled={isRunning}
                onChange={(e) => setSelectedTarget(e.target.value)}
                className="flex-1 min-w-[260px] px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F1115] text-slate-900 dark:text-white disabled:opacity-60"
              >
                <optgroup label="Bank Latihan Listening (Hub)">
                  <option value="practice:ja">Latihan Listening JLPT Chōkai (N5–N1)</option>
                  <option value="practice:en">Latihan Listening Bahasa Inggris (TOEFL / IELTS / TOEIC)</option>
                  <option value="practice:ar">Latihan Istima&apos; Bahasa Arab (TOAFL)</option>
                  <option value="practice:ko">Latihan 듣기 Bahasa Korea (TOPIK I &amp; II)</option>
                </optgroup>
                {groupedPackages.map((group) => (
                  <optgroup key={group.label} label={`Paket Ujian Penuh · ${group.label}`}>
                    {group.items.map((pkg) => (
                      <option key={pkg.id} value={`pkg:${pkg.id}`}>
                        {pkg.title} ({pkg.totalQuestions} soal)
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <button
                type="button"
                disabled={loadingClips || checkingDrive || isRunning}
                onClick={() => void checkDriveForClips(clips)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checkingDrive ? 'animate-spin' : ''}`} />
                Cek Status Drive
              </button>
            </div>
          </div>
        </div>

        {/* Engine, Batch Cap, Overwrite Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="md:col-span-5 space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mesin Sintesis Audio
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setEngine('gemini-ai')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  engine === 'gemini-ai'
                    ? 'bg-[#7C3AED] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Gemini 3.8 Studio TTS
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setEngine('neural-free')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  engine === 'neural-free'
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Edge Neural (0 Token)
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Batas Klip per Sesi
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
              {[
                { val: 5, label: '5' },
                { val: 10, label: '10' },
                { val: 25, label: '25' },
                { val: 0, label: 'Semua' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setBatchLimit(opt.val)}
                  className={`min-h-[38px] px-1.5 py-1.5 text-xs font-semibold font-mono-num rounded-md cursor-pointer ${
                    batchLimit === opt.val
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col justify-end gap-2">
            {engine === 'gemini-ai' && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  disabled={isRunning}
                  checked={overwriteDrive}
                  onChange={(e) => setOverwriteDrive(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700"
                />
                Tingkatkan arsip Neural lama ke Gemini Studio
              </label>
            )}

            <div className="flex items-center gap-2">
              {!isRunning ? (
                <button
                  type="button"
                  disabled={loadingClips || clips.length === 0 || (engine === 'gemini-ai' && activeKeyCount === 0)}
                  onClick={() => void handleStartBatch()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  Mulai Pra-Sintesis (Tanpa Tes)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopBatch}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <Square className="w-4 h-4" />
                  Hentikan Proses
                </button>
              )}
            </div>
          </div>
        </div>

        {engine === 'gemini-ai' && activeKeyCount === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-300">
            <span className="inline-flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Tambahkan minimal 1 Gemini API key di Pengaturan untuk menjalankan Pra-Sintesis Gemini Studio TTS, atau pilih mesin Edge Neural (0 Token).
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="font-semibold underline cursor-pointer shrink-0"
            >
              Buka Pengaturan Kunci
            </button>
          </div>
        )}

        {/* Live Batch Progress Bar */}
        {(isRunning || runProgress.processed > 0 || runProgress.pausedReason) && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                {isRunning && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7C3AED]" />}
                <span>
                  {isRunning
                    ? runProgress.cooldownSeconds
                      ? `Menunggu reset kuota per-menit (${runProgress.cooldownSeconds} dtk)...`
                      : 'Menyintesis Audio di Latar Belakang...'
                    : 'Ringkasan Sesi Pra-Sintesis'}
                </span>
              </div>
              <div className="font-mono-num tabular-nums text-slate-600 dark:text-slate-300">
                {runProgress.processed}/{runProgress.totalTarget} diproses ·{' '}
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {runProgress.synthesized} baru
                </span>{' '}
                · {runProgress.skipped} dilewati ·{' '}
                <span className={runProgress.failed > 0 ? 'text-rose-600 dark:text-rose-400 font-semibold' : ''}>
                  {runProgress.failed} gagal
                </span>
              </div>
            </div>

            {runProgress.totalTarget > 0 && (
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#7C3AED] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            )}

            {(runProgress.lastKeyLabel || runProgress.lastFailoverNote) && (
              <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                {runProgress.lastKeyLabel && (
                  <span>
                    Kunci aktif terakhir: <strong className="text-slate-800 dark:text-slate-200">{runProgress.lastKeyLabel}</strong>
                  </span>
                )}
                {runProgress.lastFailoverNote && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#0284C7] dark:text-sky-400 font-medium">
                      {runProgress.lastFailoverNote}
                    </span>
                  </>
                )}
              </div>
            )}

            {runProgress.pausedReason && (
              <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                {runProgress.pausedReason}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Extracted Clips List */}
      <section className="bg-white dark:bg-[#161A22] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Daftar Klip Audio Listening ({clips.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Setiap klip diidentifikasi dengan hash konten yang sama persis dengan halaman Ujian &amp; Latihan agar langsung dipakai semua pelajar dengan 0 token.
            </p>
          </div>
          {loadingClips && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Memuat dialog...
            </span>
          )}
        </div>

        {clips.length === 0 && !loadingClips ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Tidak ada stimulus audio Listening pada target ini.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[520px] overflow-y-auto">
            {clips.map((clip, idx) => {
              const drive = driveStatuses[clip.cacheKey];
              const rs = runStates[clip.id] ?? { status: 'idle' };
              const isPreviewing = previewClipId === clip.id;

              return (
                <div
                  key={clip.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                      <span className="font-mono-num tabular-nums text-xs text-slate-400 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate">{clip.title}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{clip.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{clip.speakerCount} pembicara</span>
                      <span aria-hidden="true">·</span>
                      <span>{clip.cues.length} baris</span>
                    </div>
                    {rs.status === 'error' && (
                      <div className="text-[11px] text-rose-600 dark:text-rose-400 pt-0.5">
                        {rs.message}
                      </div>
                    )}
                    {rs.status === 'done' && (
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 pt-0.5 font-mono-num">
                        Tersintesis ({rs.engine === 'gemini-ai' ? 'Gemini Studio' : 'Edge Neural'}) ·{' '}
                        {formatBytesShort(rs.totalBytes)}
                        {rs.savedToDrive ? ' · Tersimpan ke Drive' : ' · Tersimpan Lokal'}
                        {rs.usedKeyLabel ? ` · Kunci: ${rs.usedKeyLabel}` : ''}
                        {!rs.savedToDrive && rs.driveError && (
                          <span className="block text-rose-600 dark:text-rose-400 font-sans mt-0.5">
                            Drive gagal: {rs.driveError}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {/* Drive / Run status indicator */}
                    <div className="text-xs font-medium flex items-center gap-1.5">
                      {rs.status === 'running' ? (
                        <span className="inline-flex items-center gap-1 text-[#7C3AED] font-semibold">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Sintesis...
                        </span>
                      ) : drive?.exists ? (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            drive.engine === 'gemini-ai'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-[#0284C7] dark:text-sky-400'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {drive.engine === 'gemini-ai' ? 'Arsip Gemini' : 'Arsip Neural'}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">Belum di Drive</span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePreviewClip(clip)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                        isPreviewing
                          ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isPreviewing ? (
                        <>
                          <Square className="w-3 h-3" /> Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" /> Uji
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
