import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Headphones,
  KeyRound,
  Layers,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { loadFullExamPackage } from '../data/examPackageLoader';
import {
  AiApiError,
  fetchAiAccountStatus,
  generateExamQuestionsWithUserAi,
} from '../lib/aiTutor';
import type { AiAccountStatus } from '../types/curriculum';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type { SpeakerRole } from '../types/listening';
import type {
  AdaptivePlacementRecord,
  AdaptivePlacementTraceStep,
  AiGeneratedQuestionItem,
} from '../types/proficiency';
import { formatArabicDisplay } from '../utils/arabic';
import { stopSpeech, type MultiLangDialogueCue } from '../utils/audio';
import {
  type DialogueAudioSource,
  type HybridDialoguePlaybackHandle,
  playHybridDialogue,
  stopHybridDialogue,
} from '../utils/hybridDialoguePlayer';
import {
  computeLiveProficiencyReport,
  difficultyRankToIndexCenter,
  difficultyRankToTierCode,
  mapIndexToExamEstimates,
  resolveTierFromIndex,
} from '../utils/proficiencyEngine';
import { ActiveSpeakerStage } from './ActiveSpeakerStage';

interface AdaptivePlacementRunnerProps {
  language: SupportedLanguageId;
  onFinishedViewTrend: () => void;
  onGoToDrilling: (variantId: ExamVariantId) => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'];
const TOTAL_ADAPTIVE_QUESTIONS = 10;

function mapSectionToSkillBucket(
  sectionId: string,
  isListening: boolean
): 'vocab' | 'grammar' | 'reading' | 'listening' {
  if (isListening || /choukai|listening|istima/i.test(sectionId)) return 'listening';
  if (/dokkai|reading|qiraah/i.test(sectionId)) return 'reading';
  if (/bunpou|grammar|structure|tarakib/i.test(sectionId)) return 'grammar';
  return 'vocab';
}

/**
 * Build a multi-tier offline + archived-AI question pool (ranks 1..5) with 0 API calls.
 */
async function buildOfflineAdaptivePool(
  language: SupportedLanguageId,
  existingAiBank: AiGeneratedQuestionItem[]
): Promise<AiGeneratedQuestionItem[]> {
  const pool: AiGeneratedQuestionItem[] = existingAiBank
    .filter((q) => q.language === language)
    .slice(0, 30);

  const packageIds: { id: string; rank: 1 | 2 | 3 | 4 | 5 }[] =
    language === 'ja'
      ? [
          { id: 'jlpt-n5-01', rank: 1 },
          { id: 'jlpt-n4-01', rank: 2 },
          { id: 'jlpt-n3-01', rank: 3 },
          { id: 'jlpt-n2-01', rank: 4 },
          { id: 'jlpt-n1-01', rank: 5 },
        ]
      : language === 'en'
        ? [
            { id: 'toeic-01', rank: 2 },
            { id: 'toefl-itp-01', rank: 3 },
            { id: 'ielts-01', rank: 4 },
            { id: 'toefl-ibt-01', rank: 5 },
          ]
        : language === 'ko'
          ? [
              { id: 'topik-1-01', rank: 2 },
              { id: 'topik-2-01', rank: 4 },
            ]
          : [{ id: 'toafl-01', rank: 3 }];

  const loaded = await Promise.all(
    packageIds.map(async ({ id, rank }) => {
      try {
        const pkg = await loadFullExamPackage(id);
        return { pkg, rank };
      } catch {
        return null;
      }
    })
  );

  for (const entry of loaded) {
    if (!entry) continue;
    const { pkg, rank } = entry;
    for (const sec of pkg.sections) {
      if (sec.sectionKind === 'writing' || sec.sectionKind === 'speaking') continue;
      const stimMap = new Map((sec.stimuli ?? []).map((s) => [s.id, s]));
      const mcqQs = sec.questions.filter(
        (q) =>
          q.format === 'mcq' &&
          Array.isArray(q.choices) &&
          q.choices.length === 4 &&
          typeof q.answerIndex === 'number'
      );
      // Sample up to 3 questions per section across difficulties
      const step = Math.max(1, Math.floor(mcqQs.length / 3));
      for (let i = 0; i < mcqQs.length && i < step * 3; i += step) {
        const q = mcqQs[i];
        const stim = q.stimulusId ? stimMap.get(q.stimulusId) : undefined;
        // Spread rank smoothly for single-package languages (AR)
        const adjustedRank: 1 | 2 | 3 | 4 | 5 =
          language === 'ar'
            ? (Math.max(1, Math.min(5, Math.ceil(((i + 1) / Math.max(1, mcqQs.length)) * 5))) as
                | 1
                | 2
                | 3
                | 4
                | 5)
            : language === 'ko'
              ? rank <= 2
                ? ((i === 0 ? 1 : 2) as 1 | 2)
                : (Math.max(3, Math.min(5, 3 + Math.floor((i / Math.max(1, mcqQs.length)) * 3))) as 3 | 4 | 5)
              : language === 'en' && rank === 2 && i === 0
                ? 1
                : rank;

        const dialogueLines =
          sec.isListening && stim?.audioLines && stim.audioLines.length > 0
            ? stim.audioLines.slice(0, 6).map((ln) => ({
                speaker: ln.speaker,
                role: (ln.role === 'female' || ln.role === 'male' || ln.role === 'narrator'
                  ? ln.role
                  : ln.role === 'female2'
                    ? 'female'
                    : 'male') as 'female' | 'male' | 'narrator',
                text: ln.text,
              }))
            : undefined;

        const passageText =
          !sec.isListening && stim?.paragraphs && stim.paragraphs.length > 0
            ? stim.paragraphs.join('\n\n')
            : undefined;

        pool.push({
          id: `off-${pkg.id}-${q.id}`,
          language,
          variantId: pkg.variantId,
          difficultyRank: adjustedRank,
          difficultyTier: difficultyRankToTierCode(language, adjustedRank),
          sectionId: sec.id,
          sectionTitle: sec.title,
          subTypeId: q.subTypeId,
          subTypeLabel: q.subTypeLabel,
          isListening: Boolean(sec.isListening && dialogueLines && dialogueLines.length > 0),
          passageTitle: !sec.isListening ? stim?.title : undefined,
          passageText,
          situationId: sec.isListening ? stim?.sceneDescription || stim?.title : undefined,
          dialogueLines,
          prompt: q.prompt,
          promptSub: q.promptSub,
          choices: q.choices,
          answerIndex: q.answerIndex,
          explanationId: q.explanationId || 'Pelajari kembali konteks kalimat dan pilihan jawaban.',
          createdAt: Date.now(),
          origin: 'adaptive-placement',
          timesPracticed: 0,
          timesCorrect: 0,
        });
      }
    }
  }

  return pool;
}

export const AdaptivePlacementRunner: React.FC<AdaptivePlacementRunnerProps> = ({
  language,
  onFinishedViewTrend,
  onGoToDrilling,
}) => {
  const {
    state,
    dataset,
    now,
    cloudUser,
    openAuthModal,
    setSettingsOpen,
    recordAdaptivePlacement,
  } = useApp();

  const liveReport = useMemo(
    () =>
      computeLiveProficiencyReport({
        state,
        dataset,
        language,
        nowTs: now,
      }),
    [state, dataset, language, now]
  );

  // Account AI key readiness (strictly user's own key)
  const [aiStatus, setAiStatus] = useState<AiAccountStatus | null>(null);
  const [checkingAi, setCheckingAi] = useState(false);

  // Setup & Runner state
  const [phase, setPhase] = useState<'setup' | 'loading' | 'active' | 'result'>('setup');
  const [loadingStageText, setLoadingStageText] = useState('');
  const [setupError, setSetupError] = useState<string | null>(null);
  const [activeSource, setActiveSource] = useState<'ai-fresh' | 'offline-bank'>('ai-fresh');
  const [includeListening, setIncludeListening] = useState(true);

  // Adaptive pool & progression
  const [pool, setPool] = useState<AiGeneratedQuestionItem[]>([]);
  const [freshAiBatch, setFreshAiBatch] = useState<AiGeneratedQuestionItem[]>([]);
  const [usedIds, setUsedIds] = useState<Set<string>>(new Set());
  const [currentQuestion, setCurrentQuestion] = useState<AiGeneratedQuestionItem | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [theta, setTheta] = useState(2.2);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(Date.now());
  const [trace, setTrace] = useState<AdaptivePlacementTraceStep[]>([]);
  const [completedRecord, setCompletedRecord] = useState<AdaptivePlacementRecord | null>(null);
  const [usedKeyLabel, setUsedKeyLabel] = useState<string | null>(null);

  // Neural Multilingual Audio playback state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [activeSpeakerRole, setActiveSpeakerRole] = useState<SpeakerRole | null>(null);
  const [audioSource, setAudioSource] = useState<DialogueAudioSource | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const playbackHandleRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  const isArabic = language === 'ar';
  const showHarakat = state.settings.arabicShowHarakat ?? true;
  const englishAccent = state.settings.englishAccent ?? 'en-US';

  // Fetch user's own linked AI key status (read-only)
  useEffect(() => {
    let active = true;
    if (!cloudUser) {
      setAiStatus(null);
      return;
    }
    setCheckingAi(true);
    fetchAiAccountStatus()
      .then((status) => {
        if (active) setAiStatus(status);
      })
      .catch(() => {
        if (active) setAiStatus(null);
      })
      .finally(() => {
        if (active) setCheckingAi(false);
      });
    return () => {
      active = false;
    };
  }, [cloudUser]);

  const stopAudio = useCallback(() => {
    if (playbackHandleRef.current) {
      playbackHandleRef.current.cancel();
      playbackHandleRef.current = null;
    }
    stopHybridDialogue();
    stopSpeech();
    setIsPlayingAudio(false);
    setIsLoadingAudio(false);
    setActiveSpeakerRole(null);
  }, []);

  // Reset when language changes
  useEffect(() => {
    stopAudio();
    setPhase('setup');
    setSetupError(null);
    setCompletedRecord(null);
    setCurrentQuestion(null);
    setTrace([]);
  }, [language, stopAudio]);

  useEffect(() => () => stopAudio(), [stopAudio]);

  const pickNextAdaptiveQuestion = useCallback(
    (
      candidates: AiGeneratedQuestionItem[],
      alreadyUsed: Set<string>,
      currentTheta: number,
      stepIdx: number
    ): AiGeneratedQuestionItem | null => {
      const remaining = candidates.filter((q) => !alreadyUsed.has(q.id));
      if (remaining.length === 0) return null;

      const targetRank = Math.max(1, Math.min(5, Math.round(currentTheta)));
      // Encourage listening mix around Q3 and Q7 if available
      const preferListening = includeListening && (stepIdx === 2 || stepIdx === 6);

      const sorted = remaining.slice().sort((a, b) => {
        const distA = Math.abs(a.difficultyRank - targetRank);
        const distB = Math.abs(b.difficultyRank - targetRank);
        if (distA !== distB) return distA - distB;
        if (preferListening) {
          if (a.isListening !== b.isListening) return a.isListening ? -1 : 1;
        }
        return 0;
      });
      return sorted[0] ?? null;
    },
    [includeListening]
  );

  const startSession = async (source: 'ai-fresh' | 'offline-bank') => {
    stopAudio();
    setSetupError(null);
    setActiveSource(source);
    setPhase('loading');

    const initialRank =
      liveReport.currentIndex < 220
        ? 1.6
        : liveReport.currentIndex < 420
          ? 2.2
          : liveReport.currentIndex < 620
            ? 3.0
            : liveReport.currentIndex < 800
              ? 3.8
              : 4.4;

    try {
      let loadedPool: AiGeneratedQuestionItem[] = [];
      let generatedAi: AiGeneratedQuestionItem[] = [];

      if (source === 'ai-fresh') {
        setLoadingStageText(
          'Memverifikasi kunci Gemini akun Anda & menyusun 15 soal segar lintas jenjang (1 panggilan API)...'
        );
        const avoidPrompts = (state.aiQuestionBank ?? [])
          .filter((q) => q.language === language)
          .slice(0, 10)
          .map((q) => q.prompt);

        const res = await generateExamQuestionsWithUserAi({
          mode: 'adaptive-pack',
          language,
          variantId: liveReport.primaryExam.variantId,
          includeListening,
          count: 15,
          avoidPrompts,
        });

        generatedAi = res.questions ?? [];
        setUsedKeyLabel(res.usedKeyLabel ?? null);

        // Top up with offline pool only if AI returned fewer than 10 valid items
        if (generatedAi.length < TOTAL_ADAPTIVE_QUESTIONS) {
          setLoadingStageText('Melengkapi cadangan jenjang soal dari bank arsip...');
          const fallback = await buildOfflineAdaptivePool(language, state.aiQuestionBank ?? []);
          loadedPool = [...generatedAi, ...fallback];
        } else {
          loadedPool = generatedAi;
        }
      } else {
        setLoadingStageText('Menyiapkan paket soal adaptif dari Bank Soal AI & bank resmi luring...');
        loadedPool = await buildOfflineAdaptivePool(language, state.aiQuestionBank ?? []);
      }

      const filteredPool = includeListening
        ? loadedPool
        : loadedPool.filter((q) => !q.isListening);
      const effectivePool = filteredPool.length >= 6 ? filteredPool : loadedPool;

      const firstQ = pickNextAdaptiveQuestion(effectivePool, new Set(), initialRank, 0);
      if (!firstQ) {
        throw new Error('Bank soal belum cukup untuk memulai tes adaptif.');
      }

      setPool(effectivePool);
      setFreshAiBatch(generatedAi);
      setTheta(initialRank);
      setUsedIds(new Set([firstQ.id]));
      setCurrentQuestion(firstQ);
      setQuestionIndex(0);
      setSelectedChoice(null);
      setPlayCount(0);
      setTrace([]);
      setQuestionStartedAt(Date.now());
      setPhase('active');
    } catch (err) {
      const msg =
        err instanceof AiApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Gagal memulai Kalibrasi Adaptif.';
      setSetupError(msg);
      setPhase('setup');
    }
  };

  const handlePlayListeningAudio = () => {
    if (!currentQuestion?.isListening || !currentQuestion.dialogueLines?.length) return;
    if (isPlayingAudio) {
      stopAudio();
      return;
    }

    const defaultLang =
      language === 'ja'
        ? 'ja-JP'
        : language === 'ar'
        ? 'ar-SA'
        : language === 'ko'
        ? 'ko-KR'
        : englishAccent;

    const cues: MultiLangDialogueCue[] = currentQuestion.dialogueLines.map((ln, idx) => ({
      id: `${currentQuestion.id}-line-${idx}`,
      text: ln.text,
      lang: defaultLang,
      role: ln.role,
      pauseAfterMs: 320,
    }));

    setIsPlayingAudio(true);
    setPlayCount((c) => c + 1);

    // Strictly use zero-token Neural multilingual engine ('neural-free')
    playbackHandleRef.current = playHybridDialogue(cues, {
      defaultLang,
      engine: 'neural-free',
      onLoadingChange: (loading) => setIsLoadingAudio(loading),
      onSourceResolved: (source, reason) => {
        setAudioSource(source);
        setFallbackReason(reason ?? null);
      },
      onCueStart: (_cueId, _idx, role) => setActiveSpeakerRole(role),
      onComplete: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        setActiveSpeakerRole(null);
        playbackHandleRef.current = null;
      },
      onError: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        setActiveSpeakerRole(null);
        playbackHandleRef.current = null;
      },
    });
  };

  const handleSelectChoice = (idx: number) => {
    if (selectedChoice !== null || !currentQuestion) return;
    stopAudio();
    const elapsedSec = Math.max(1, Math.round((Date.now() - questionStartedAt) / 1000));
    const isCorrect = idx === currentQuestion.answerIndex;
    setSelectedChoice(idx);

    const stepRecord: AdaptivePlacementTraceStep = {
      questionIndex: questionIndex + 1,
      difficultyRank: currentQuestion.difficultyRank,
      difficultyTier: currentQuestion.difficultyTier,
      sectionId: currentQuestion.sectionId,
      isListening: currentQuestion.isListening,
      isCorrect,
      elapsedSec,
    };
    setTrace((prev) => [...prev, stepRecord]);
  };

  const handleNextOrFinish = () => {
    if (!currentQuestion || selectedChoice === null) return;
    stopAudio();

    const isCorrect = selectedChoice === currentQuestion.answerIndex;
    // Taper step size as we approach question 10 so estimation converges accurately
    const stepDelta = questionIndex < 4 ? 0.65 : questionIndex < 7 ? 0.42 : 0.25;
    const nextTheta = Math.max(
      1.0,
      Math.min(5.0, theta + (isCorrect ? stepDelta : -stepDelta))
    );

    const nextIdx = questionIndex + 1;
    const canContinue = nextIdx < TOTAL_ADAPTIVE_QUESTIONS;
    const nextQ = canContinue
      ? pickNextAdaptiveQuestion(pool, usedIds, nextTheta, nextIdx)
      : null;

    if (nextQ) {
      setTheta(nextTheta);
      setQuestionIndex(nextIdx);
      setUsedIds((prev) => new Set([...prev, nextQ.id]));
      setCurrentQuestion(nextQ);
      setSelectedChoice(null);
      setPlayCount(0);
      setQuestionStartedAt(Date.now());
      return;
    }

    // Finalize calibration estimation
    const finalTrace = trace;
    const totalCount = Math.max(1, finalTrace.length);
    const correctCount = finalTrace.filter((t) => t.isCorrect).length;
    const accuracyPct = Math.round((correctCount / totalCount) * 100);

    // Combine final converged theta + difficulty-weighted performance
    const rankLow = Math.max(1, Math.min(5, Math.floor(nextTheta))) as 1 | 2 | 3 | 4 | 5;
    const rankHigh = Math.max(1, Math.min(5, Math.ceil(nextTheta))) as 1 | 2 | 3 | 4 | 5;
    const frac = nextTheta - Math.floor(nextTheta);
    const thetaIndex = Math.round(
      difficultyRankToIndexCenter(language, rankLow) * (1 - frac) +
        difficultyRankToIndexCenter(language, rankHigh) * frac
    );

    // Adjust slightly if all wrong at rank 1 or all right at rank 5
    const edgeAdjustment =
      accuracyPct === 0
        ? -130
        : accuracyPct <= 20
          ? -75
          : accuracyPct === 100 && nextTheta >= 4.5
            ? 45
            : Math.round((accuracyPct - 55) * 0.9);

    const estimatedIndex = Math.max(35, Math.min(975, thetaIndex + edgeAdjustment));
    const resolvedTier = resolveTierFromIndex(language, estimatedIndex).current;
    const { primary } = mapIndexToExamEstimates(language, estimatedIndex);

    // Per-skill accuracy breakdown
    const bucketStats: Record<'vocab' | 'grammar' | 'reading' | 'listening', { c: number; t: number }> = {
      vocab: { c: 0, t: 0 },
      grammar: { c: 0, t: 0 },
      reading: { c: 0, t: 0 },
      listening: { c: 0, t: 0 },
    };
    for (const step of finalTrace) {
      const b = mapSectionToSkillBucket(step.sectionId, step.isListening);
      bucketStats[b].t += 1;
      if (step.isCorrect) bucketStats[b].c += 1;
    }
    const pctOrFallback = (b: { c: number; t: number }) =>
      b.t > 0 ? Math.round((b.c / b.t) * 100) : accuracyPct;

    const record: AdaptivePlacementRecord = {
      id: `ap-${language}-${Date.now()}`,
      language,
      completedAt: Date.now(),
      questionSource: activeSource,
      questionCount: totalCount,
      correctCount,
      accuracyPct,
      estimatedIndex,
      estimatedTierCode: resolvedTier.code,
      estimatedScoreLabel: `${primary.examLabel}: ${primary.scoreLabel}`,
      confidencePct: Math.min(95, 62 + totalCount * 3),
      beforeIndex: liveReport.currentIndex,
      beforeTierCode: liveReport.tierCode,
      savedToBankCount: freshAiBatch.length,
      skillBreakdown: {
        vocabPct: pctOrFallback(bucketStats.vocab),
        grammarPct: pctOrFallback(bucketStats.grammar),
        readingPct: pctOrFallback(bucketStats.reading),
        listeningPct: pctOrFallback(bucketStats.listening),
      },
      difficultyTrace: finalTrace,
    };

    recordAdaptivePlacement(record, freshAiBatch);
    setCompletedRecord(record);
    setPhase('result');
  };

  const userHasOwnAiKey = Boolean(cloudUser && aiStatus?.isLinked);
  const langLabel =
    language === 'ja'
      ? 'Bahasa Jepang (JLPT N5–N1)'
      : language === 'en'
        ? 'Bahasa Inggris (CEFR · TOEFL · IELTS · TOEIC)'
        : 'Bahasa Arab (CEFR · TOAFL)';

  // =========================================================================
  // PHASE 1: SETUP SCREEN
  // =========================================================================
  if (phase === 'setup') {
    return (
      <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
        <div className="space-y-1.5 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span>Kalibrasi Tingkatan &amp; Skor Real-Time</span>
            <span aria-hidden="true">·</span>
            <span>{langLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num tabular-nums">10 Soal Adaptif (~4 Menit)</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Tes Penempatan Adaptif Cepat
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
            Tingkat kesulitan soal otomatis naik saat Anda menjawab benar dan turun saat keliru,
            menemukan tingkatan aktual Anda hari ini (termasuk koreksi turun bila materi lama mulai
            terlupa).
          </p>
        </div>

        {/* Listening toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <Headphones className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <div className="text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Sertakan Soal Listening (Audio Neural Multibahasa)
              </span>
              <span className="text-slate-500 dark:text-slate-400 ml-1.5">
                — Suara multi-pembicara otomatis, 0 token Gemini TTS.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIncludeListening((v) => !v)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              includeListening
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {includeListening ? 'Aktif' : 'Nonaktif'}
          </button>
        </div>

        {setupError && (
          <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <div className="space-y-1">
              <div className="font-semibold">{setupError}</div>
              <p className="text-rose-700/90 dark:text-rose-300/90">
                Anda tetap dapat langsung menjalankan kalibrasi menggunakan Mode Bank Luring &amp;
                Arsip AI (0 kuota API) di sebelah kanan.
              </p>
            </div>
          </div>
        )}

        {/* Two Source Options Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Option 1: Strict User-Key Fresh AI Questions */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-sky-700 dark:text-sky-400 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Soal Segar AI · Kunci Akun Anda
                </span>
                <span className="font-mono-num tabular-nums text-slate-500 dark:text-slate-400">
                  1 panggilan API teks
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Buat 15 Soal Ujian Baru &amp; Simpan ke Bank Drilling
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Menghasilkan soal baru bergaya ujian resmi (termasuk dialog Listening Neural)
                memakai <strong>Gemini API key milik akun Anda sendiri</strong> (nol beban ke API
                pengembang). Seluruh 15 soal otomatis disimpan ke Bank Soal Drilling Anda.
              </p>

              {/* Strict User-Key Status */}
              <div className="pt-2 text-xs">
                {!cloudUser ? (
                  <div className="flex flex-wrap items-center gap-2 text-amber-700 dark:text-amber-400">
                    <KeyRound className="w-3.5 h-3.5 shrink-0" />
                    <span>Masuk akun &amp; tautkan kunci Gemini Anda untuk mode AI.</span>
                    <button
                      type="button"
                      onClick={openAuthModal}
                      className="font-bold underline cursor-pointer"
                    >
                      Masuk Akun
                    </button>
                  </div>
                ) : checkingAi ? (
                  <span className="text-slate-500 inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Memeriksa status kunci akun Anda...
                  </span>
                ) : userHasOwnAiKey ? (
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Kunci akun Anda tertaut ({aiStatus?.keyLabel || 'Aktif'}) · Siap dipakai.
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-amber-700 dark:text-amber-400">
                    <KeyRound className="w-3.5 h-3.5 shrink-0" />
                    <span>Belum ada Gemini API key tertaut di akun Anda.</span>
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(true)}
                      className="font-bold underline cursor-pointer"
                    >
                      Tautkan di Pengaturan
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!userHasOwnAiKey}
              onClick={() => startSession('ai-fresh')}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-45 disabled:cursor-not-allowed text-white dark:text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Mulai Kalibrasi dengan Soal Segar AI
            </button>
          </div>

          {/* Option 2: Zero-Quota Offline & Archive Bank */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Bank Luring &amp; Arsip AI
                </span>
                <span className="font-mono-num tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                  0 kuota API · Instan
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Kalibrasi Instan dari Bank Soal Resmi &amp; Arsip
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Menarik soal terkalibrasi lintas jenjang langsung dari paket ujian resmi serta{' '}
                <strong className="font-mono-num tabular-nums text-slate-900 dark:text-white">
                  {liveReport.aiBankCount}
                </strong>{' '}
                soal AI yang sudah tersimpan di Bank Soal Anda—100% luring dan tanpa limit.
              </p>
            </div>

            <button
              type="button"
              onClick={() => startSession('offline-bank')}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Mulai Kalibrasi Luring &amp; Arsip
            </button>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // PHASE 2: LOADING SCREEN
  // =========================================================================
  if (phase === 'loading') {
    return (
      <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 p-10 flex flex-col items-center justify-center text-center space-y-4">
        <Loader2 className="w-8 h-8 text-sky-600 dark:text-sky-400 animate-spin" />
        <div className="space-y-1 max-w-md">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Menyiapkan Sesi Kalibrasi Adaptif
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {loadingStageText}
          </p>
        </div>
      </section>
    );
  }

  // =========================================================================
  // PHASE 4: CALIBRATION RESULT SCREEN
  // =========================================================================
  if (phase === 'result' && completedRecord) {
    const deltaIdx = completedRecord.estimatedIndex - completedRecord.beforeIndex;
    const targetDrillVariant: ExamVariantId =
      language === 'ja'
        ? (`jlpt-${completedRecord.estimatedTierCode === 'Pra-N5' ? 'n5' : completedRecord.estimatedTierCode.toLowerCase()}` as ExamVariantId)
        : language === 'ar'
          ? 'toafl'
          : language === 'ko'
            ? completedRecord.estimatedTierCode === 'Pra-1급' ||
              completedRecord.estimatedTierCode === '1급' ||
              completedRecord.estimatedTierCode === '2급'
              ? 'topik-1'
              : 'topik-2'
            : 'toefl-itp';

    return (
      <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
              Kalibrasi Selesai · Jangkar Skor Live Diperbarui
            </div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              Hasil Kalibrasi: {completedRecord.estimatedTierCode} ·{' '}
              <span className="font-mono-num tabular-nums">
                {completedRecord.estimatedScoreLabel}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Akurasi {completedRecord.accuracyPct}% ({completedRecord.correctCount}/
              {completedRecord.questionCount} benar) · Keyakinan estimasi{' '}
              {completedRecord.confidencePct}%
              {usedKeyLabel ? ` · Kunci AI: ${usedKeyLabel}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onFinishedViewTrend}
              className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              Lihat Grafik &amp; Proyeksi
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onGoToDrilling(targetDrillVariant)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Latih di Drilling
            </button>
          </div>
        </div>

        {/* Before vs After Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Sebelum Kalibrasi</div>
            <div className="font-display text-lg font-bold text-slate-800 dark:text-slate-200">
              {completedRecord.beforeTierCode}
            </div>
            <div className="text-xs font-mono-num tabular-nums text-slate-500">
              Indeks {completedRecord.beforeIndex} / 1000
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Sesudah Kalibrasi</div>
            <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              {completedRecord.estimatedTierCode}
            </div>
            <div className="text-xs font-mono-num tabular-nums font-semibold">
              <span
                className={
                  deltaIdx > 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : deltaIdx < 0
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-slate-600 dark:text-slate-400'
                }
              >
                Indeks {completedRecord.estimatedIndex} / 1000 ({deltaIdx >= 0 ? `+${deltaIdx}` : deltaIdx})
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Penambahan Bank Soal</div>
            <div className="font-display text-lg font-bold text-slate-900 dark:text-white font-mono-num tabular-nums">
              {completedRecord.savedToBankCount > 0
                ? `+${completedRecord.savedToBankCount} Soal AI`
                : 'Mode Luring (0 API)'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {completedRecord.savedToBankCount > 0
                ? 'Otomatis tersimpan ke Bank Soal Drilling Anda'
                : 'Menggunakan bank soal resmi & arsip'}
            </div>
          </div>
        </div>

        {/* Difficulty Convergence Step Trace */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Jejak Penyesuaian Kesulitan Adaptif (Soal 1–{completedRecord.difficultyTrace.length})
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {completedRecord.difficultyTrace.map((step) => (
              <div
                key={step.questionIndex}
                className={`p-2 rounded-lg border text-center space-y-0.5 ${
                  step.isCorrect
                    ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30'
                    : 'border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30'
                }`}
              >
                <div className="text-[10px] font-mono-num tabular-nums text-slate-500 dark:text-slate-400">
                  #{step.questionIndex}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {step.difficultyTier}
                </div>
                <div className="text-[10px] font-semibold">
                  {step.isCorrect ? (
                    <span className="text-emerald-700 dark:text-emerald-400">Benar</span>
                  ) : (
                    <span className="text-rose-700 dark:text-rose-400">Salah</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulangi Kalibrasi Baru
          </button>
        </div>
      </section>
    );
  }

  // =========================================================================
  // PHASE 3: ACTIVE ADAPTIVE QUESTION STAGE
  // =========================================================================
  if (!currentQuestion) return null;
  const isAnswered = selectedChoice !== null;
  const isCorrectAnswer = isAnswered && selectedChoice === currentQuestion.answerIndex;

  return (
    <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
      {/* Progress & Adaptive Tier Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono-num tabular-nums font-bold text-slate-900 dark:text-white">
            Soal {questionIndex + 1} / {TOTAL_ADAPTIVE_QUESTIONS}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Tingkat Aktif: {currentQuestion.difficultyTier}
          </span>
          <span aria-hidden="true">·</span>
          <span>{currentQuestion.subTypeLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{activeSource === 'ai-fresh' ? 'Soal Segar AI' : 'Bank Luring/Arsip'}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            stopAudio();
            setPhase('setup');
          }}
          className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          Batalkan Sesi
        </button>
      </div>

      {/* Linear Progress */}
      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-sky-600 transition-all duration-300"
          style={{
            width: `${Math.round(((questionIndex + (isAnswered ? 1 : 0)) / TOTAL_ADAPTIVE_QUESTIONS) * 100)}%`,
          }}
        />
      </div>

      {/* Listening Neural Multilingual Audio Stage */}
      {currentQuestion.isListening && currentQuestion.dialogueLines && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Headphones className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span className="font-semibold">
                {currentQuestion.situationId || 'Audio Dialog Listening (Neural Multibahasa)'}
              </span>
              <span className="font-mono-num tabular-nums text-slate-400">
                · Diputar {playCount}/2
              </span>
            </div>

            <button
              type="button"
              disabled={isLoadingAudio || (!isPlayingAudio && !isAnswered && playCount >= 2)}
              onClick={handlePlayListeningAudio}
              className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              {isLoadingAudio ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Menyiapkan Suara Neural...
                </>
              ) : isPlayingAudio ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Hentikan Audio
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  {playCount === 0 ? 'Putar Dialog Neural' : 'Putar Ulang'}
                </>
              )}
            </button>
          </div>

          {(isPlayingAudio || isLoadingAudio || playCount > 0) && (
            <ActiveSpeakerStage
              roles={currentQuestion.dialogueLines.map((ln) => ln.role)}
              activeRole={activeSpeakerRole}
              isPlaying={isPlayingAudio}
              isLoading={isLoadingAudio}
              audioSource={audioSource}
              fallbackReason={fallbackReason}
              metaDetail="Suara Neural Multibahasa · 0 Token Audio"
            />
          )}

          {/* Show full dialogue transcript after answering */}
          {isAnswered && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Transkrip Dialog:
              </div>
              {currentQuestion.dialogueLines.map((ln, idx) => (
                <div
                  key={idx}
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed"
                >
                  <strong className="text-slate-600 dark:text-slate-400">{ln.speaker}:</strong>{' '}
                  {isArabic ? formatArabicDisplay(ln.text, showHarakat) : ln.text}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Short Reading Passage if present */}
      {!currentQuestion.isListening && currentQuestion.passageText && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
          {currentQuestion.passageTitle && (
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {currentQuestion.passageTitle}
            </div>
          )}
          <p
            dir={isArabic ? 'rtl' : 'ltr'}
            className={`text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line ${
              isArabic ? 'font-arabic text-lg' : ''
            }`}
          >
            {isArabic
              ? formatArabicDisplay(currentQuestion.passageText, showHarakat)
              : currentQuestion.passageText}
          </p>
        </div>
      )}

      {/* Question Prompt */}
      <div className="space-y-1.5">
        <p
          dir={isArabic ? 'rtl' : 'ltr'}
          className={`font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line ${
            isArabic ? 'font-arabic text-xl' : ''
          }`}
        >
          {isArabic
            ? formatArabicDisplay(currentQuestion.prompt, showHarakat)
            : currentQuestion.prompt}
        </p>
        {currentQuestion.promptSub && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {currentQuestion.promptSub}
          </p>
        )}
      </div>

      {/* 4 MCQ Choices */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {currentQuestion.choices.map((choice, idx) => {
          const isPicked = selectedChoice === idx;
          const isRightChoice = idx === currentQuestion.answerIndex;
          let stateClasses =
            'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 text-slate-900 dark:text-slate-100';
          if (isAnswered) {
            if (isRightChoice) {
              stateClasses =
                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
            } else if (isPicked) {
              stateClasses =
                'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
            } else {
              stateClasses =
                'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectChoice(idx)}
              className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 cursor-pointer disabled:cursor-default ${stateClasses}`}
            >
              <span className="shrink-0 w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-mono-num text-xs font-bold text-slate-700 dark:text-slate-200">
                {CHOICE_LETTERS[idx]}
              </span>
              <span
                dir={isArabic ? 'rtl' : 'ltr'}
                className={`text-sm font-medium leading-snug flex-1 ${
                  isArabic ? 'font-arabic text-base text-right' : ''
                }`}
              >
                {isArabic ? formatArabicDisplay(choice, showHarakat) : choice}
              </span>
            </button>
          );
        })}
      </div>

      {/* Feedback & Next Action */}
      {isAnswered && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-1.5 text-sm font-bold">
              {isCorrectAnswer ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Tepat! Kesulitan soal berikutnya disesuaikan naik.
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span className="text-rose-700 dark:text-rose-400">
                    Kurang tepat. Kesulitan soal berikutnya disesuaikan untuk kalibrasi.
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {currentQuestion.explanationId}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextOrFinish}
            className="shrink-0 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {questionIndex + 1 >= TOTAL_ADAPTIVE_QUESTIONS ? (
              <>
                <Compass className="w-4 h-4" />
                Lihat Hasil Kalibrasi
              </>
            ) : (
              <>
                Soal Berikutnya
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
};
