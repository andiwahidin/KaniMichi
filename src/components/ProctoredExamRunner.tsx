import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Headphones,
  Loader2,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Square,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  clearExamDraft,
  formatExamClock,
  isProductiveQuestion,
  isQuestionAnswerCorrect,
  saveExamDraft,
  scoreFullExamPackage,
} from '../data/examPackageLoader';
import { buildLearnerContext } from '../lib/aiTutor';
import type {
  ActiveExamSessionDraft,
  AiProductiveTaskGrade,
  ExamPackageQuestion,
  ExamSectionSpec,
  ExamStimulus,
  FullExamAttemptRecord,
  FullExamPackage,
} from '../types/examPackage';
import type { SpeakerRole } from '../types/listening';
import { formatArabicDisplay } from '../utils/arabic';
import { stopSpeech } from '../utils/audio';
import {
  buildExamDialogueCues,
  formatAccentBadge,
  getExamListeningAudioProfile,
} from '../utils/examAudioProfile';
import {
  type DialogueAudioSource,
  type HybridDialoguePlaybackHandle,
  playHybridDialogue,
  prefetchHybridDialogue,
  stopHybridDialogue,
} from '../utils/hybridDialoguePlayer';
import { ActiveSpeakerStage } from './ActiveSpeakerStage';
import { AiExplainButton } from './AiExplainButton';
import {
  AiRubricGradeCard,
  ExamProductiveTaskStage,
  gradeProductiveTaskWithAi,
  type SpeakingAudioCapture,
} from './ExamProductiveTaskStage';

interface ProctoredExamRunnerProps {
  examPackage: FullExamPackage;
  existingDraft?: ActiveExamSessionDraft | null;
  reviewAttempt?: FullExamAttemptRecord | null;
  onExit: () => void;
  onLaunchWeaknessDrill?: (sectionId: string, subTypeId: string) => void;
}

type RunnerPhase = 'briefing' | 'active' | 'intermission' | 'result';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const ProctoredExamRunner: React.FC<ProctoredExamRunnerProps> = ({
  examPackage,
  existingDraft,
  reviewAttempt,
  onExit,
  onLaunchWeaknessDrill,
}) => {
  const { state, dataset, userProfile, recordFullExamAttempt, updateFullExamAttempt } = useApp();
  const isArabic = examPackage.language === 'ar';
  const defaultEnLocale = state.settings.englishAccent ?? 'en-US';

  // Phase & session state
  const [phase, setPhase] = useState<RunnerPhase>(() => {
    if (reviewAttempt) return 'result';
    if (existingDraft) return existingDraft.awaitingNextSection ? 'intermission' : 'active';
    return 'briefing';
  });

  const [sectionIdx, setSectionIdx] = useState<number>(() => existingDraft?.currentSectionIndex ?? 0);
  const [questionIdx, setQuestionIdx] = useState<number>(() => existingDraft?.currentQuestionIndex ?? 0);
  const [sectionRemainingSec, setSectionRemainingSec] = useState<number>(
    () => existingDraft?.sectionRemainingSec ?? examPackage.sections[0]?.timeLimitSec ?? 1800
  );
  const [totalElapsedSec, setTotalElapsedSec] = useState<number>(() => existingDraft?.totalElapsedSec ?? 0);
  const [startedAt, setStartedAt] = useState<number>(() => existingDraft?.startedAt ?? Date.now());
  const [isPaused, setIsPaused] = useState<boolean>(() => Boolean(existingDraft));
  const [pausedAt, setPausedAt] = useState<number | null>(() => (existingDraft ? Date.now() : null));
  const [pauseCount, setPauseCount] = useState<number>(() => existingDraft?.pauseCount ?? 0);

  const [answers, setAnswers] = useState<Record<string, number | string>>(
    () => reviewAttempt?.answers ?? existingDraft?.answers ?? {}
  );
  const [flaggedIds, setFlaggedIds] = useState<string[]>(
    () => reviewAttempt?.flaggedIds ?? existingDraft?.flaggedIds ?? []
  );
  const [audioPlayCounts, setAudioPlayCounts] = useState<Record<string, number>>(
    () => existingDraft?.audioPlayCounts ?? {}
  );
  const [lockedSectionIds, setLockedSectionIds] = useState<string[]>(
    () => existingDraft?.lockedSectionIds ?? []
  );
  const [completedAttempt, setCompletedAttempt] = useState<FullExamAttemptRecord | null>(
    () => reviewAttempt ?? null
  );

  // Speaking audio recordings (kept in memory during session & grading) + AI rubric evaluations
  const [speakingAudioMap, setSpeakingAudioMap] = useState<Record<string, SpeakingAudioCapture>>({});
  const [aiEvaluations, setAiEvaluations] = useState<Record<string, AiProductiveTaskGrade>>(
    () => reviewAttempt?.aiEvaluations ?? existingDraft?.aiEvaluations ?? {}
  );
  const [aiBatchProgress, setAiBatchProgress] = useState<{
    active: boolean;
    current: number;
    total: number;
    currentLabel: string;
  }>({ active: false, current: 0, total: 0, currentLabel: '' });
  const [aiTaskErrors, setAiTaskErrors] = useState<Record<string, string>>({});
  const [gradingTaskIds, setGradingTaskIds] = useState<Record<string, boolean>>({});

  // UI toggles
  const [showNavDrawer, setShowNavDrawer] = useState(false);
  const [confirmEndSection, setConfirmEndSection] = useState(false);
  const [showHarakat, setShowHarakat] = useState<boolean>(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'flagged'>(() => {
    const hasProd = examPackage.sections.some(
      (s) => s.sectionKind === 'writing' || s.sectionKind === 'speaking'
    );
    return hasProd ? 'all' : 'wrong';
  });
  const [reviewSectionFilter, setReviewSectionFilter] = useState<string>('all');
  const [expandedReviewIds, setExpandedReviewIds] = useState<Record<string, boolean>>({});

  // Audio playback state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [activeAudioCueIdx, setActiveAudioCueIdx] = useState<number>(-1);
  const [activeSpeakerRole, setActiveSpeakerRole] = useState<SpeakerRole | null>(null);
  const [audioSource, setAudioSource] = useState<DialogueAudioSource | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const playbackHandleRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  const voiceEngine = state.settings.listeningVoiceEngine ?? 'neural-free';
  const prefetchEnabled = state.settings.listeningPrefetchNext !== false;

  const currentSection: ExamSectionSpec | undefined = examPackage.sections[sectionIdx];
  const currentQuestion: ExamPackageQuestion | undefined = currentSection?.questions[questionIdx];

  const stimulusMap = useMemo(() => {
    const map = new Map<string, ExamStimulus>();
    for (const sec of examPackage.sections) {
      for (const s of sec.stimuli) map.set(s.id, s);
    }
    return map;
  }, [examPackage]);

  const currentStimulus: ExamStimulus | undefined = currentQuestion?.stimulusId
    ? stimulusMap.get(currentQuestion.stimulusId)
    : undefined;

  const stopActiveAudio = useCallback(() => {
    if (playbackHandleRef.current) {
      playbackHandleRef.current.cancel();
      playbackHandleRef.current = null;
    }
    stopHybridDialogue();
    stopSpeech();
    setIsPlayingAudio(false);
    setIsLoadingAudio(false);
    setActiveAudioCueIdx(-1);
    setActiveSpeakerRole(null);
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      stopActiveAudio();
    };
  }, [stopActiveAudio]);

  // Reset source badge when stimulus changes & prefetch next distinct listening stimulus
  useEffect(() => {
    setAudioSource(null);
    setFallbackReason(null);
    if (phase !== 'active' || isPaused || !currentSection || !prefetchEnabled || voiceEngine === 'browser') {
      return;
    }
    const currentStimId = currentQuestion?.stimulusId;
    const fallbackLocale =
      examPackage.language === 'ja'
        ? 'ja-JP'
        : examPackage.language === 'ar'
        ? 'ar-SA'
        : examPackage.language === 'ko'
        ? 'ko-KR'
        : defaultEnLocale;

    for (let i = questionIdx + 1; i < currentSection.questions.length; i++) {
      const nextQ = currentSection.questions[i];
      if (!nextQ.stimulusId || nextQ.stimulusId === currentStimId) continue;
      const nextStim = stimulusMap.get(nextQ.stimulusId);
      if (nextStim?.audioLines?.length) {
        const { cues, resolvedLocale, effectiveRate } = buildExamDialogueCues(
          nextStim,
          examPackage.variantId,
          nextQ.subTypeId,
          fallbackLocale
        );
        prefetchHybridDialogue(cues, {
          defaultLang: resolvedLocale,
          rate: effectiveRate,
          engine: voiceEngine,
        });
        break;
      }
    }
  }, [
    currentQuestion?.stimulusId,
    currentSection,
    defaultEnLocale,
    examPackage.language,
    examPackage.variantId,
    isPaused,
    phase,
    prefetchEnabled,
    questionIdx,
    stimulusMap,
    voiceEngine,
  ]);

  // Persist draft helper
  const persistDraftNow = useCallback(
    (overrides?: Partial<ActiveExamSessionDraft>) => {
      if (phase === 'briefing' || phase === 'result') return;
      const draft: ActiveExamSessionDraft = {
        packageId: examPackage.id,
        variantId: examPackage.variantId,
        startedAt,
        updatedAt: Date.now(),
        currentSectionIndex: sectionIdx,
        currentQuestionIndex: questionIdx,
        sectionRemainingSec,
        totalElapsedSec,
        isPaused,
        pausedAt,
        pauseCount,
        answers,
        flaggedIds,
        audioPlayCounts,
        lockedSectionIds,
        awaitingNextSection: phase === 'intermission',
        ...overrides,
      };
      saveExamDraft(draft);
    },
    [
      answers,
      audioPlayCounts,
      examPackage.id,
      examPackage.variantId,
      flaggedIds,
      isPaused,
      lockedSectionIds,
      pauseCount,
      pausedAt,
      phase,
      questionIdx,
      sectionIdx,
      sectionRemainingSec,
      startedAt,
      totalElapsedSec,
    ]
  );

  const isQuestionAnswered = useCallback(
    (q: ExamPackageQuestion, ansMap: Record<string, number | string>) => {
      if (q.format === 'speaking') {
        const hasAudio = Boolean(speakingAudioMap[q.id]);
        const txt = ansMap[q.id];
        return hasAudio || (typeof txt === 'string' && txt.trim().length > 0);
      }
      const val = ansMap[q.id];
      return val !== undefined && val !== '' && (typeof val !== 'string' || val.trim().length > 0);
    },
    [speakingAudioMap]
  );

  // Batch or single AI rubric evaluation for Speaking & Writing tasks
  const evaluateProductiveTasks = useCallback(
    async (
      baseAttempt: FullExamAttemptRecord,
      targetQuestions: { section: ExamSectionSpec; question: ExamPackageQuestion }[],
      existingEvals: Record<string, AiProductiveTaskGrade>,
      audioSnapshot: Record<string, SpeakingAudioCapture>
    ) => {
      if (targetQuestions.length === 0) return;
      const learnerContext = buildLearnerContext(state, dataset, userProfile);
      let workingEvals = { ...existingEvals };
      const newOutcomes: {
        questionId: string;
        sectionId: string;
        sectionTitle: string;
        subTypeId: string;
        subTypeLabel: string;
        correct: boolean;
        timeSec?: number;
      }[] = [];

      setAiBatchProgress({
        active: true,
        current: 0,
        total: targetQuestions.length,
        currentLabel: targetQuestions[0].question.subTypeLabel,
      });

      for (let i = 0; i < targetQuestions.length; i += 1) {
        const { section, question } = targetQuestions[i];
        setAiBatchProgress({
          active: true,
          current: i + 1,
          total: targetQuestions.length,
          currentLabel: question.subTypeLabel,
        });
        setGradingTaskIds((prev) => ({ ...prev, [question.id]: true }));
        setAiTaskErrors((prev) => {
          const copy = { ...prev };
          delete copy[question.id];
          return copy;
        });

        try {
          const textResponse =
            typeof baseAttempt.answers[question.id] === 'string'
              ? String(baseAttempt.answers[question.id])
              : '';
          const audioCapture = audioSnapshot[question.id];
          const grade = await gradeProductiveTaskWithAi({
            question,
            stimulus: question.stimulusId ? stimulusMap.get(question.stimulusId) : undefined,
            variantId: examPackage.variantId,
            language: examPackage.language,
            textResponse,
            audioCapture,
            learnerContext,
          });
          workingEvals = { ...workingEvals, [question.id]: grade };
          setAiEvaluations(workingEvals);

          // Persist transcript into attempt answers if AI transcribed audio when text was empty
          const updatedAnswers =
            question.format === 'speaking' && grade.transcript && !textResponse.trim()
              ? { ...baseAttempt.answers, [question.id]: grade.transcript }
              : baseAttempt.answers;

          const updatedRecord = scoreFullExamPackage(
            examPackage,
            updatedAnswers,
            baseAttempt.elapsedSec,
            baseAttempt.pauseCount,
            baseAttempt.flaggedIds ?? [],
            workingEvals,
            baseAttempt.id
          );
          setCompletedAttempt(updatedRecord);

          newOutcomes.push({
            questionId: question.id,
            sectionId: section.id,
            sectionTitle: section.title,
            subTypeId: question.subTypeId,
            subTypeLabel: question.subTypeLabel,
            correct: isQuestionAnswerCorrect(question, updatedAnswers[question.id], grade),
            timeSec: 120,
          });
          updateFullExamAttempt(updatedRecord, [newOutcomes[newOutcomes.length - 1]]);
        } catch (err) {
          const msg =
            err instanceof Error
              ? err.message
              : 'Gagal menilai tugas dengan AI. Pastikan Anda telah menautkan API key Gemini.';
          setAiTaskErrors((prev) => ({ ...prev, [question.id]: msg }));
        } finally {
          setGradingTaskIds((prev) => ({ ...prev, [question.id]: false }));
        }
      }

      setAiBatchProgress({ active: false, current: 0, total: 0, currentLabel: '' });
    },
    [dataset, examPackage, state, stimulusMap, updateFullExamAttempt, userProfile]
  );

  // Finalize & score full exam
  const finalizeExam = useCallback(
    (finalAnswers: Record<string, number | string>, finalElapsed: number) => {
      stopActiveAudio();
      const record = scoreFullExamPackage(
        examPackage,
        finalAnswers,
        finalElapsed,
        pauseCount,
        flaggedIds,
        aiEvaluations
      );
      clearExamDraft(examPackage.id);
      setCompletedAttempt(record);
      setPhase('result');

      // Record objective item outcomes immediately; productive outcomes are recorded as AI finishes grading
      const objectiveOutcomes = examPackage.sections.flatMap((sec) =>
        sec.questions
          .filter((q) => !isProductiveQuestion(q))
          .map((q) => ({
            questionId: q.id,
            sectionId: sec.id,
            sectionTitle: sec.title,
            subTypeId: q.subTypeId,
            subTypeLabel: q.subTypeLabel,
            correct: isQuestionAnswerCorrect(q, finalAnswers[q.id]),
            timeSec: Math.max(5, Math.round(finalElapsed / Math.max(1, examPackage.totalQuestions))),
          }))
      );
      recordFullExamAttempt(record, objectiveOutcomes);

      // Automatically evaluate all answered Speaking & Writing tasks via Gemini AI
      const answeredProductive = examPackage.sections.flatMap((sec) =>
        sec.questions
          .filter((q) => {
            if (!isProductiveQuestion(q) || aiEvaluations[q.id]) return false;
            const txt = typeof finalAnswers[q.id] === 'string' ? String(finalAnswers[q.id]).trim() : '';
            return Boolean(speakingAudioMap[q.id]) || txt.length >= 10;
          })
          .map((q) => ({ section: sec, question: q }))
      );

      if (answeredProductive.length > 0) {
        void evaluateProductiveTasks(record, answeredProductive, aiEvaluations, speakingAudioMap);
      }
    },
    [
      aiEvaluations,
      evaluateProductiveTasks,
      examPackage,
      flaggedIds,
      pauseCount,
      recordFullExamAttempt,
      speakingAudioMap,
      stopActiveAudio,
    ]
  );

  // Lock active section and advance to intermission or final score
  const completeCurrentSection = useCallback(() => {
    stopActiveAudio();
    setConfirmEndSection(false);
    if (!currentSection) return;

    const nextLocked = Array.from(new Set([...lockedSectionIds, currentSection.id]));
    setLockedSectionIds(nextLocked);

    if (sectionIdx + 1 >= examPackage.sections.length) {
      finalizeExam(answers, totalElapsedSec);
    } else {
      setPhase('intermission');
      setIsPaused(false);
      setPausedAt(null);
      persistDraftNow({
        lockedSectionIds: nextLocked,
        awaitingNextSection: true,
        isPaused: false,
        pausedAt: null,
      });
    }
  }, [
    answers,
    currentSection,
    examPackage.sections.length,
    finalizeExam,
    lockedSectionIds,
    persistDraftNow,
    sectionIdx,
    stopActiveAudio,
    totalElapsedSec,
  ]);

  // Countdown tick — strictly freezes when isPaused === true or outside 'active' phase
  useEffect(() => {
    if (phase !== 'active' || isPaused) return;
    const id = window.setInterval(() => {
      setTotalElapsedSec((prev) => prev + 1);
      setSectionRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, isPaused]);

  // Trigger section auto-lock when clock hits 0
  useEffect(() => {
    if (phase === 'active' && !isPaused && sectionRemainingSec === 0) {
      completeCurrentSection();
    }
  }, [completeCurrentSection, isPaused, phase, sectionRemainingSec]);

  // Auto-save draft every 10 seconds while active & unpaused
  useEffect(() => {
    if (phase !== 'active' || isPaused) return;
    const id = window.setInterval(() => {
      persistDraftNow();
    }, 10000);
    return () => window.clearInterval(id);
  }, [phase, isPaused, persistDraftNow]);

  // Pause & Resume handlers
  const handlePause = () => {
    if (playbackHandleRef.current && isPlayingAudio) {
      playbackHandleRef.current.pause();
    } else {
      stopActiveAudio();
    }
    const now = Date.now();
    const nextPauseCount = pauseCount + 1;
    setIsPaused(true);
    setPausedAt(now);
    setPauseCount(nextPauseCount);
    persistDraftNow({
      isPaused: true,
      pausedAt: now,
      pauseCount: nextPauseCount,
    });
  };

  const handleResume = () => {
    setIsPaused(false);
    setPausedAt(null);
    if (playbackHandleRef.current && isPlayingAudio) {
      playbackHandleRef.current.resume();
    }
    persistDraftNow({
      isPaused: false,
      pausedAt: null,
    });
  };

  const handleSaveAndExit = () => {
    stopActiveAudio();
    const now = Date.now();
    const nextPauseCount = isPaused ? pauseCount : pauseCount + 1;
    persistDraftNow({
      isPaused: true,
      pausedAt: now,
      pauseCount: nextPauseCount,
    });
    onExit();
  };

  const handleStartFresh = () => {
    clearExamDraft(examPackage.id);
    const firstSec = examPackage.sections[0];
    setSectionIdx(0);
    setQuestionIdx(0);
    setSectionRemainingSec(firstSec?.timeLimitSec ?? 1800);
    setTotalElapsedSec(0);
    setStartedAt(Date.now());
    setIsPaused(false);
    setPausedAt(null);
    setPauseCount(0);
    setAnswers({});
    setFlaggedIds([]);
    setAudioPlayCounts({});
    setLockedSectionIds([]);
    setSpeakingAudioMap({});
    setAiEvaluations({});
    setAiTaskErrors({});
    setCompletedAttempt(null);
    setPhase('active');
  };

  const handleEnterNextSection = () => {
    const nextIdx = sectionIdx + 1;
    const nextSec = examPackage.sections[nextIdx];
    if (!nextSec) return;
    setSectionIdx(nextIdx);
    setQuestionIdx(0);
    setSectionRemainingSec(nextSec.timeLimitSec);
    setIsPaused(false);
    setPausedAt(null);
    setPhase('active');
    saveExamDraft({
      packageId: examPackage.id,
      variantId: examPackage.variantId,
      startedAt,
      updatedAt: Date.now(),
      currentSectionIndex: nextIdx,
      currentQuestionIndex: 0,
      sectionRemainingSec: nextSec.timeLimitSec,
      totalElapsedSec,
      isPaused: false,
      pausedAt: null,
      pauseCount,
      answers,
      flaggedIds,
      audioPlayCounts,
      lockedSectionIds,
      awaitingNextSection: false,
    });
  };

  const handleSelectAnswer = (qId: string, val: number | string) => {
    setAnswers((prev) => {
      const next = { ...prev, [qId]: val };
      persistDraftNow({ answers: next });
      return next;
    });
  };

  const handleToggleFlag = (qId: string) => {
    setFlaggedIds((prev) => {
      const next = prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId];
      persistDraftNow({ flaggedIds: next });
      return next;
    });
  };

  // Strict 1x Audio Playback for Proctored Listening (calibrated to official exam pace & accents)
  const handlePlayStrictAudio = (stimulus: ExamStimulus, maxPlays: number, subTypeId?: string) => {
    if (isPaused) return;
    const used = audioPlayCounts[stimulus.id] ?? 0;
    if (maxPlays > 0 && used >= maxPlays) return;
    if (isPlayingAudio || isLoadingAudio) return;

    const lines = stimulus.audioLines ?? [];
    if (lines.length === 0) return;

    const fallbackLocale =
      examPackage.language === 'ja'
        ? 'ja-JP'
        : examPackage.language === 'ar'
        ? 'ar-SA'
        : examPackage.language === 'ko'
        ? 'ko-KR'
        : defaultEnLocale;

    const { cues, resolvedLocale, effectiveRate } = buildExamDialogueCues(
      stimulus,
      examPackage.variantId,
      subTypeId,
      fallbackLocale
    );

    setIsPlayingAudio(true);
    setActiveAudioCueIdx(0);
    setFallbackReason(null);
    playbackHandleRef.current = playHybridDialogue(cues, {
      defaultLang: resolvedLocale,
      rate: effectiveRate,
      engine: voiceEngine,
      onLoadingChange: setIsLoadingAudio,
      onSourceResolved: (source, reason) => {
        setAudioSource(source);
        setFallbackReason(reason ?? null);
      },
      onCueStart: (_cueId, idx, role) => {
        setActiveAudioCueIdx(idx);
        setActiveSpeakerRole(role);
      },
      onComplete: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        setActiveAudioCueIdx(-1);
        setActiveSpeakerRole(null);
        playbackHandleRef.current = null;
        setAudioPlayCounts((prev) => {
          const next = { ...prev, [stimulus.id]: (prev[stimulus.id] ?? 0) + 1 };
          persistDraftNow({ audioPlayCounts: next });
          return next;
        });
      },
      onError: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        setActiveAudioCueIdx(-1);
        setActiveSpeakerRole(null);
        playbackHandleRef.current = null;
      },
    });
  };

  const renderArabicSafe = (text: string) => {
    if (!isArabic) return text;
    return formatArabicDisplay(text, showHarakat);
  };

  // ============================================================================
  // PHASE 1: OFFICIAL BRIEFING
  // ============================================================================
  if (phase === 'briefing') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 pb-12 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white min-h-[40px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Kembali ke Katalog Paket
          </button>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {examPackage.difficultyLabel} · {examPackage.officialScaleLabel}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Ujian Proctored Standar Resmi
            </p>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight break-words">
              {examPackage.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {examPackage.subtitle}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono-num">
              <span>{examPackage.totalQuestions} Soal Utuh</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span>{Math.round(examPackage.totalDurationSec / 60)} Menit Total</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span>{examPackage.sections.length} Seksi Terpisah</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span>{examPackage.passingBenchmarkLabel}</span>
            </div>
          </div>

          {/* Official Section Breakdown (Stacked Mobile Cards + Desktop Table) */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Struktur &amp; Alokasi Waktu Per Seksi
            </h2>

            {/* Mobile Cards (<md) */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {examPackage.sections.map((sec) => (
                <div key={`mob-${sec.id}`} className="p-3.5 space-y-1.5 bg-slate-50/40 dark:bg-slate-950/30">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                      {sec.title}
                    </div>
                    <div className="font-mono-num text-xs font-bold text-sky-700 dark:text-sky-400 shrink-0 whitespace-nowrap">
                      {sec.questions.length} soal · {Math.round(sec.timeLimitSec / 60)} mnt
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {sec.subTypes.map((st) => `${st.label} (${st.count})`).join(' · ')}
                  </div>
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    {sec.sectionKind === 'writing'
                      ? 'Esai / Laporan · Penilaian Rubrik AI'
                      : sec.sectionKind === 'speaking'
                      ? 'Rekam Suara / Transkrip · Penilaian Rubrik AI'
                      : sec.isListening
                      ? 'Audio 1× putar · Kunci otomatis'
                      : 'Timer ketat · Kunci per seksi'}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (md+) */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Seksi</th>
                    <th className="px-4 py-3 text-right">Jumlah Soal</th>
                    <th className="px-4 py-3 text-right">Durasi</th>
                    <th className="px-4 py-3">Aturan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {examPackage.sections.map((sec) => (
                    <tr key={sec.id} className="text-slate-700 dark:text-slate-200">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{sec.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {sec.subTypes.map((st) => `${st.label} (${st.count})`).join(' · ')}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num font-semibold">
                        {sec.questions.length}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num font-semibold">
                        {Math.round(sec.timeLimitSec / 60)} mnt
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                        {sec.sectionKind === 'writing'
                          ? 'Esai / Laporan · Penilaian Rubrik AI'
                          : sec.sectionKind === 'speaking'
                          ? 'Rekam Suara / Transkrip · Penilaian Rubrik AI'
                          : sec.isListening
                          ? 'Audio 1× putar · Kunci otomatis'
                          : 'Timer ketat · Kunci per seksi'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Proctored Rules & Pause Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 dark:text-slate-300">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                Aturan Proctored Ketat
              </div>
              <p className="leading-relaxed">
                Setiap seksi memiliki timer mandiri dan langsung terkunci setelah diselesaikan atau waktu habis. Audio menyimak hanya diputar <strong>1 kali</strong>. Kunci jawaban &amp; pembahasan baru dibuka setelah seluruh seksi tuntas.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-sky-50/50 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-900/60 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Pause className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                Dukungan Jeda (Pause) &amp; Lanjutkan
              </div>
              <p className="leading-relaxed">
                Anda dapat menekan <strong>Jeda</strong> kapan saja untuk membekukan timer di detik tepat, menutup layar soal secara otomatis, lalu melanjutkan langsung atau menyimpannya untuk dilanjutkan nanti.
              </p>
            </div>
          </div>

          {examPackage.productiveBridgeNote && (
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              <strong>Catatan Format Produktif:</strong> {examPackage.productiveBridgeNote}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleStartFresh}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Mulai Ujian Sekarang
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // PHASE 2: INTER-SECTION LOCK & TRANSITION
  // ============================================================================
  if (phase === 'intermission') {
    const prevSec = examPackage.sections[sectionIdx];
    const nextSec = examPackage.sections[sectionIdx + 1];
    const prevAnswered = prevSec
      ? prevSec.questions.filter((q) => isQuestionAnswered(q, answers)).length
      : 0;

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 space-y-6 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Seksi {sectionIdx + 1} Terkunci
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white break-words">
              {prevSec?.title} Selesai
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-mono-num">
              Terjawab {prevAnswered} dari {prevSec?.questions.length ?? 0}{' '}
              {prevSec?.sectionKind === 'writing' || prevSec?.sectionKind === 'speaking' ? 'tugas' : 'soal'} · Jawaban tersimpan &amp; terkunci.
            </p>
          </div>

          {nextSec && (
            <div className="text-left p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Seksi Berikutnya ({sectionIdx + 2} dari {examPackage.sections.length})
              </p>
              <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {nextSec.title}
              </div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono-num">
                {nextSec.questions.length}{' '}
                {nextSec.sectionKind === 'writing' || nextSec.sectionKind === 'speaking' ? 'Tugas' : 'Soal'} ·{' '}
                {Math.round(nextSec.timeLimitSec / 60)} Menit
                {nextSec.sectionKind === 'speaking'
                  ? ' · Rekam Suara / AI Rubric'
                  : nextSec.sectionKind === 'writing'
                  ? ' · Esai / AI Rubric'
                  : nextSec.isListening
                  ? ' · Audio 1× Putar'
                  : ''}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                {nextSec.instructionsId}
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleSaveAndExit}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan &amp; Istirahat Dulu
            </button>
            <button
              type="button"
              onClick={handleEnterNextSection}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm cursor-pointer"
            >
              Lanjut ke Seksi {sectionIdx + 2}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // PHASE 3: OFFICIAL SCORE REPORT & FILTERABLE POST-EXAM REVIEW
  // ============================================================================
  if (phase === 'result' && completedAttempt) {
    const sortedSubTypes = [...completedAttempt.subTypes].sort(
      (a, b) => a.correct / Math.max(1, a.total) - b.correct / Math.max(1, b.total)
    );
    const weakestSubType = sortedSubTypes[0];

    const evalMap = completedAttempt.aiEvaluations ?? aiEvaluations;

    const allReviewItems = examPackage.sections.flatMap((sec) =>
      sec.questions.map((q) => {
        const aiEval = evalMap[q.id];
        return {
          section: sec,
          question: q,
          stimulus: q.stimulusId ? stimulusMap.get(q.stimulusId) : undefined,
          userAnswer: completedAttempt.answers[q.id],
          aiEval,
          isCorrect: isQuestionAnswerCorrect(q, completedAttempt.answers[q.id], aiEval),
          isFlagged: (completedAttempt.flaggedIds ?? []).includes(q.id),
        };
      })
    );

    const pendingProductiveItems = allReviewItems.filter(
      (item) => isProductiveQuestion(item.question) && !item.aiEval
    );

    const filteredReview = allReviewItems.filter((item) => {
      if (reviewSectionFilter !== 'all' && item.section.id !== reviewSectionFilter) return false;
      if (reviewFilter === 'wrong') return !item.isCorrect;
      if (reviewFilter === 'flagged') return item.isFlagged;
      return true;
    });

    const overallPct = Math.round(
      (completedAttempt.totalCorrect / Math.max(1, completedAttempt.totalQuestions)) * 100
    );
    const sectionGridClass =
      completedAttempt.sections.length >= 4
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : completedAttempt.sections.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-3';

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 pb-16 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white min-h-[40px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Kembali ke Pusat Ujian
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 font-mono-num">
            <span>Waktu Aktif: {formatExamClock(completedAttempt.elapsedSec)}</span>
            <span>·</span>
            <span>Jeda: {completedAttempt.pauseCount}×</span>
            {isArabic && (
              <button
                type="button"
                onClick={() => setShowHarakat((v) => !v)}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-sans font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {showHarakat ? 'Sembunyikan Harakat' : 'Tampilkan Harakat'}
              </button>
            )}
          </div>
        </div>

        {/* Official Score Hero */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-8 space-y-6 min-w-0">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Award className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span className="truncate">Laporan Skor Resmi · {completedAttempt.packageTitle}</span>
              </div>
              <div className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white font-mono-num tracking-tight break-words">
                {completedAttempt.scaledLabel}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold">
                {completedAttempt.passed ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {completedAttempt.benchmarkLabel}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {completedAttempt.benchmarkLabel}
                  </span>
                )}
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-slate-600 dark:text-slate-300 font-mono-num">
                  Akurasi {completedAttempt.totalCorrect}/{completedAttempt.totalQuestions} ({overallPct}%)
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
              {weakestSubType && onLaunchWeaknessDrill && (
                <button
                  type="button"
                  onClick={() =>
                    onLaunchWeaknessDrill(weakestSubType.sectionId, weakestSubType.subTypeId)
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm cursor-pointer"
                >
                  <Target className="w-4 h-4" />
                  Latih Komponen Terlemah
                </button>
              )}
              <button
                type="button"
                onClick={handleStartFresh}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi Paket
              </button>
            </div>
          </div>

          {/* AI Grading Progress or Pending Action Banner */}
          {aiBatchProgress.active && (
            <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 flex items-center gap-3 text-xs sm:text-sm text-indigo-900 dark:text-indigo-200">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="min-w-0">
                <p className="font-bold">
                  Menilai Speaking &amp; Writing dengan Rubrik AI ({aiBatchProgress.current}/{aiBatchProgress.total})...
                </p>
                <p className="text-xs text-indigo-700 dark:text-indigo-300 truncate">
                  Sedang mengevaluasi: {aiBatchProgress.currentLabel}
                </p>
              </div>
            </div>
          )}

          {!aiBatchProgress.active && pendingProductiveItems.length > 0 && (
            <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 text-xs text-amber-900 dark:text-amber-200">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  {pendingProductiveItems.length} Tugas Speaking/Writing Belum Dinilai AI
                </p>
                <p className="leading-relaxed">
                  Pastikan Anda sudah masuk akun &amp; menautkan API key Gemini (di Pengaturan AI) lalu klik tombol di samping untuk menghitung skor Speaking &amp; Writing resmi.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void evaluateProductiveTasks(
                    completedAttempt,
                    pendingProductiveItems.map((it) => ({ section: it.section, question: it.question })),
                    evalMap,
                    speakingAudioMap
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Nilai Semua dengan AI
              </button>
            </div>
          )}

          {/* Section Breakdown Cards */}
          <div className={`grid ${sectionGridClass} gap-4 pt-2 border-t border-slate-100 dark:border-slate-800`}>
            {completedAttempt.sections.map((sec) => {
              const secPct = sec.isAiGraded
                ? sec.scaledMax > 0
                  ? Math.round((sec.scaledScore / sec.scaledMax) * 100)
                  : 0
                : Math.round((sec.correct / Math.max(1, sec.total)) * 100);
              const formattedSectionScore =
                sec.scaledMax === 9 ? sec.scaledScore.toFixed(1) : String(sec.scaledScore);
              return (
                <div
                  key={sec.sectionId}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2 min-w-0"
                >
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 break-words">
                    {sec.title}
                  </div>
                  <div className="flex items-baseline justify-between gap-2 font-mono-num">
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {sec.isAiGraded && (sec.pendingAiCount ?? 0) === sec.total ? '—' : formattedSectionScore}
                      <span className="text-sm font-semibold text-slate-400">/{sec.scaledMax}</span>
                    </span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      {sec.isAiGraded
                        ? (sec.pendingAiCount ?? 0) > 0
                          ? `Menunggu ${sec.pendingAiCount} AI`
                          : 'Rubrik AI'
                        : `${sec.correct}/${sec.total} (${secPct}%)`}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        sec.passed === false
                          ? 'bg-rose-500'
                          : sec.isAiGraded && (sec.pendingAiCount ?? 0) === sec.total
                          ? 'bg-slate-400'
                          : secPct >= 75
                          ? 'bg-emerald-500'
                          : secPct >= 55
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, secPct)}%` }}
                    />
                  </div>
                  {sec.minPass !== undefined && (
                    <div
                      className={`text-[11px] font-semibold ${
                        sec.passed
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {sec.passed
                        ? `Memenuhi cutoff seksi (≥ ${sec.minPass})`
                        : `Di bawah cutoff minimum (${sec.minPass})`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sub-Type Diagnostic Snapshot (Stacked Mobile Cards + Desktop Table) */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Peta Kekuatan &amp; Kelemahan Per Sub-Tipe Soal (Terlemah di Atas)
            </h3>

            {/* Mobile List (<md) */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {sortedSubTypes.map((st) => {
                const pct = Math.round((st.correct / Math.max(1, st.total)) * 100);
                const tone =
                  pct < 55
                    ? 'text-rose-700 dark:text-rose-400 font-bold'
                    : pct < 75
                    ? 'text-amber-700 dark:text-amber-400 font-bold'
                    : 'text-emerald-700 dark:text-emerald-400 font-bold';
                return (
                  <div key={`mob-${st.sectionId}-${st.subTypeId}`} className="p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white break-words">
                        {st.subTypeLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {st.sectionTitle} · <span className="font-mono-num">{st.correct}/{st.total}</span>{' '}
                        (<span className={`font-mono-num ${tone}`}>{pct}%</span>)
                      </div>
                    </div>
                    {onLaunchWeaknessDrill && (
                      <button
                        type="button"
                        onClick={() => onLaunchWeaknessDrill(st.sectionId, st.subTypeId)}
                        className="px-3 py-1.5 min-h-[36px] rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-xs font-bold cursor-pointer shrink-0"
                      >
                        Latih →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (md+) */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-2.5">Sub-Tipe Soal</th>
                    <th className="px-4 py-2.5">Seksi</th>
                    <th className="px-4 py-2.5 text-right">Benar</th>
                    <th className="px-4 py-2.5 text-right">Akurasi</th>
                    <th className="px-4 py-2.5 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {sortedSubTypes.map((st) => {
                    const pct = Math.round((st.correct / Math.max(1, st.total)) * 100);
                    const tone =
                      pct < 55
                        ? 'text-rose-700 dark:text-rose-400 font-bold'
                        : pct < 75
                        ? 'text-amber-700 dark:text-amber-400 font-bold'
                        : 'text-emerald-700 dark:text-emerald-400 font-bold';
                    return (
                      <tr key={`${st.sectionId}-${st.subTypeId}`}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">
                          {st.subTypeLabel}
                        </td>
                        <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                          {st.sectionTitle}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono-num text-slate-700 dark:text-slate-300">
                          {st.correct}/{st.total}
                        </td>
                        <td className={`px-4 py-2.5 text-right font-mono-num ${tone}`}>
                          {pct}%
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          {onLaunchWeaknessDrill && (
                            <button
                              type="button"
                              onClick={() => onLaunchWeaknessDrill(st.sectionId, st.subTypeId)}
                              className="text-sky-600 dark:text-sky-400 hover:underline font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Latih →
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Post-Exam Review Section */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5 min-w-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Pembahasan Soal &amp; Kunci Jawaban
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Menampilkan {filteredReview.length} dari {allReviewItems.length} soal. Audio menyimak kini bebas diputar ulang beserta transkripnya.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
              <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950 gap-0.5">
                {(
                  [
                    ['wrong', `Salah (${allReviewItems.filter((x) => !x.isCorrect).length})`],
                    ['flagged', `Tanda (${allReviewItems.filter((x) => x.isFlagged).length})`],
                    ['all', `Semua (${allReviewItems.length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setReviewFilter(key)}
                    className={`px-2 sm:px-3 py-2 sm:py-1.5 min-h-[38px] sm:min-h-[32px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer text-center ${
                      reviewFilter === key
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <select
                value={reviewSectionFilter}
                onChange={(e) => setReviewSectionFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="all">Semua Seksi</option>
                {examPackage.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredReview.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Tidak ada soal pada filter ini.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReview.map(({ section, question, stimulus, userAnswer, aiEval, isCorrect }) => {
                const isExpanded = expandedReviewIds[question.id] ?? false;
                const isProd = isProductiveQuestion(question);
                const isGradingThis = Boolean(gradingTaskIds[question.id]);
                const taskError = aiTaskErrors[question.id];
                const correctText = isProd
                  ? question.sampleOutlineId || 'Dinilai berdasarkan rubrik resmi oleh AI'
                  : question.format === 'short-answer' && question.acceptedAnswers?.length
                  ? question.acceptedAnswers[0]
                  : question.choices[question.answerIndex];
                const userText =
                  userAnswer === undefined || userAnswer === ''
                    ? speakingAudioMap[question.id]
                      ? `(Rekaman suara ${speakingAudioMap[question.id].durationSec} detik)`
                      : '(Tidak dijawab)'
                    : typeof userAnswer === 'string'
                    ? userAnswer
                    : question.choices[Number(userAnswer)] ?? String(userAnswer);

                return (
                  <div
                    key={question.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3 min-w-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-semibold text-slate-700 dark:text-slate-300 min-w-0">
                        <span className="font-mono-num text-slate-900 dark:text-white font-bold">
                          #{question.number}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span>{section.title}</span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-slate-500 dark:text-slate-400">{question.subTypeLabel}</span>
                      </div>
                      {isProd ? (
                        <span
                          className={`inline-flex items-center gap-1 font-bold shrink-0 ${
                            aiEval
                              ? isCorrect
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                              : 'text-indigo-700 dark:text-indigo-400'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {aiEval
                            ? `${aiEval.scoreLabel} (${
                                aiEval.maxScore === 9
                                  ? aiEval.overallScore.toFixed(1)
                                  : Math.round(aiEval.overallScore)
                              }/${aiEval.maxScore})`
                            : 'Menunggu Nilai AI'}
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 font-bold shrink-0 ${
                            isCorrect
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {isCorrect ? 'Benar' : 'Salah'}
                        </span>
                      )}
                    </div>

                    {/* Question Stem */}
                    <div dir={isArabic ? 'rtl' : 'ltr'} className="space-y-2 min-w-0">
                      {question.format === 'error-id' && question.errorSentenceParts ? (
                        <p className="text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed break-words">
                          {question.errorSentenceParts.map((part, idx) =>
                            part.segment ? (
                              <span
                                key={idx}
                                className="inline mx-0.5 underline decoration-2 underline-offset-4 decoration-sky-500 font-semibold"
                              >
                                {renderArabicSafe(part.text)}
                                <sup className="ml-0.5 text-[10px] font-bold text-sky-600 dark:text-sky-400">
                                  ({part.segment})
                                </sup>
                              </span>
                            ) : (
                              <span key={idx}>{renderArabicSafe(part.text)}</span>
                            )
                          )}
                        </p>
                      ) : (
                        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed break-words">
                          {renderArabicSafe(question.prompt)}
                        </p>
                      )}
                      {question.promptSub && (
                        <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-lg">
                          {renderArabicSafe(question.promptSub)}
                        </p>
                      )}
                    </div>

                    {/* Productive Response + AI Rubric Evaluation OR Objective User vs Correct */}
                    {isProd ? (
                      <div className="space-y-3">
                        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-slate-700 dark:text-slate-200">
                              {question.format === 'writing' ? 'Esai / Laporan Anda' : 'Jawaban Speaking Anda'}
                            </span>
                            <button
                              type="button"
                              disabled={isGradingThis || aiBatchProgress.active}
                              onClick={() =>
                                void evaluateProductiveTasks(
                                  completedAttempt,
                                  [{ section, question }],
                                  evalMap,
                                  speakingAudioMap
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer"
                            >
                              {isGradingThis ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5" />
                              )}
                              {isGradingThis
                                ? 'Menilai...'
                                : aiEval
                                ? 'Nilai Ulang dengan AI'
                                : 'Nilai dengan AI'}
                            </button>
                          </div>
                          {speakingAudioMap[question.id] && (
                            <audio controls src={speakingAudioMap[question.id].url} className="w-full h-9" />
                          )}
                          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                            {userText}
                          </p>
                        </div>

                        {taskError && (
                          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                            {taskError}
                          </div>
                        )}

                        {aiEval ? (
                          <AiRubricGradeCard
                            grade={aiEval}
                            sampleOutlineId={question.sampleOutlineId}
                          />
                        ) : (
                          question.sampleOutlineId && (
                            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                              <strong className="text-slate-900 dark:text-white">Kerangka Skor Tinggi: </strong>
                              {question.sampleOutlineId}
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div
                          className={`p-3 rounded-lg border ${
                            isCorrect
                              ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20'
                              : 'border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20'
                          }`}
                        >
                          <div className="font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                            Jawaban Anda
                          </div>
                          <div
                            dir={isArabic ? 'rtl' : 'ltr'}
                            className="font-bold text-slate-900 dark:text-white"
                          >
                            {renderArabicSafe(userText)}
                          </div>
                        </div>
                        <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20">
                          <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-0.5">
                            Kunci Jawaban
                          </div>
                          <div
                            dir={isArabic ? 'rtl' : 'ltr'}
                            className="font-bold text-slate-900 dark:text-white"
                          >
                            {renderArabicSafe(correctText)}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Explanation */}
                    <div className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/50 p-3.5 rounded-lg leading-relaxed">
                      <strong className="text-slate-900 dark:text-white">Pembahasan: </strong>
                      {question.explanationId}
                    </div>

                    {/* Optional Stimulus / Audio Transcript Collapsible */}
                    {stimulus && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedReviewIds((prev) => ({
                              ...prev,
                              [question.id]: !prev[question.id],
                            }))
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                        >
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          {stimulus.audioLines?.length
                            ? isExpanded
                              ? 'Sembunyikan Stimulus & Transkrip Audio'
                              : 'Lihat Stimulus, Transkrip & Putar Ulang Audio'
                            : isExpanded
                            ? 'Sembunyikan Teks Bacaan / Data'
                            : 'Lihat Teks Bacaan / Data'}
                        </button>
                        {isExpanded && (
                          <div className="mt-2.5 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {renderArabicSafe(stimulus.title)}
                              </span>
                              {stimulus.audioLines && stimulus.audioLines.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    isPlayingAudio
                                      ? stopActiveAudio()
                                      : handlePlayStrictAudio(stimulus, 0, question.subTypeId)
                                  }
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-600 text-white font-semibold cursor-pointer"
                                >
                                  {isPlayingAudio ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                                  {isPlayingAudio ? 'Hentikan' : 'Putar Audio'}
                                </button>
                              )}
                            </div>
                            {stimulus.paragraphs?.map((para, idx) => (
                              <p
                                key={idx}
                                dir={isArabic ? 'rtl' : 'ltr'}
                                className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line"
                              >
                                {renderArabicSafe(para)}
                              </p>
                            ))}
                            {stimulus.audioLines?.map((ln, idx) => (
                              <div key={idx} dir={isArabic ? 'rtl' : 'ltr'} className="leading-relaxed">
                                <span className="font-bold text-sky-700 dark:text-sky-400">
                                  {ln.speaker}:{' '}
                                </span>
                                <span className="text-slate-800 dark:text-slate-200">
                                  {renderArabicSafe(ln.text)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {!isProd && (
                      <AiExplainButton
                        language={examPackage.language}
                        examContext={`${examPackage.title} · ${question.subTypeLabel}`}
                        content={question.promptSub ? `${question.prompt}\n${question.promptSub}` : question.prompt}
                        choices={question.choices}
                        correctAnswer={correctText}
                        userAnswer={userText}
                        existingNote={question.explanationId}
                        compact
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // PHASE 4: ACTIVE PROCTORED EXAM RUNNER (WITH PRIVACY PAUSE SHIELD)
  // ============================================================================
  if (!currentSection || !currentQuestion) return null;

  const isLowTime = sectionRemainingSec <= 300 && sectionRemainingSec > 60;
  const isCriticalTime = sectionRemainingSec <= 60;
  const sectionAnsweredCount = currentSection.questions.filter((q) =>
    isQuestionAnswered(q, answers)
  ).length;
  const hasSplitPassage = Boolean(
    currentStimulus &&
      ((currentStimulus.paragraphs && currentStimulus.paragraphs.length > 0) ||
        currentStimulus.kind === 'passage' ||
        currentStimulus.kind === 'notice' ||
        currentStimulus.kind === 'table')
  );
  const hasAudioStimulus = Boolean(
    currentStimulus && currentStimulus.audioLines && currentStimulus.audioLines.length > 0
  );
  const currentAnswer = answers[currentQuestion.id];
  const isCurrentFlagged = flaggedIds.includes(currentQuestion.id);
  const audioPlaysUsed = currentStimulus ? audioPlayCounts[currentStimulus.id] ?? 0 : 0;
  const effectiveMaxAudioPlays = currentSection.maxAudioPlays ?? 0;
  const isAudioLocked = Boolean(
    hasAudioStimulus && effectiveMaxAudioPlays > 0 && audioPlaysUsed >= effectiveMaxAudioPlays
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6 space-y-4 pb-12 relative min-w-0">
      {/* Compact Proctored Top Header Bar (Zero overflow at 320px+, <=15% height cap) */}
      <div className="sticky top-[58px] sm:top-2 z-20 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-3 sm:px-4 py-2.5 sm:py-3 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-3 min-w-0">
          {/* Row 1 on Mobile: Title + Clock */}
          <div className="flex items-center justify-between gap-2 min-w-0 lg:flex-1">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                <span className="truncate">{examPackage.title}</span>
                <span className="shrink-0">·</span>
                <span className="font-mono-num shrink-0">
                  Seksi {sectionIdx + 1}/{examPackage.sections.length}
                </span>
              </div>
              <div className="text-xs sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {currentSection.title}
              </div>
            </div>

            {/* Countdown Clock */}
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border font-mono-num text-sm sm:text-lg font-extrabold shrink-0 ${
                isPaused
                  ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                  : isCriticalTime
                  ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  : isLowTime
                  ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{formatExamClock(sectionRemainingSec)}</span>
              {isPaused && <span className="hidden sm:inline text-[11px] font-sans font-bold uppercase">Dijeda</span>}
            </div>
          </div>

          {/* Row 2 on Mobile / Right on Desktop: Controls */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              {isArabic && (
                <button
                  type="button"
                  onClick={() => setShowHarakat((v) => !v)}
                  className="px-2 sm:px-2.5 py-1.5 min-h-[36px] rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  title="Ubah tampilan harakat teks Arab"
                >
                  {showHarakat ? 'Harakat' : 'Gundul'}
                </button>
              )}
              <button
                type="button"
                onClick={handlePause}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg sm:rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-[11px] sm:text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60 cursor-pointer whitespace-nowrap"
              >
                <Pause className="w-3.5 h-3.5 shrink-0" />
                Jeda
              </button>
              <button
                type="button"
                onClick={() => setShowNavDrawer((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-mono-num cursor-pointer whitespace-nowrap"
              >
                <span className="hidden sm:inline">Soal</span> {questionIdx + 1}/{currentSection.questions.length}
                <span className="text-slate-400">({sectionAnsweredCount}✓)</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setConfirmEndSection(true)}
              className="px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg sm:rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] sm:text-xs font-bold hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <span className="hidden sm:inline">
                {sectionIdx + 1 === examPackage.sections.length ? 'Kumpulkan Ujian' : 'Selesai Seksi'}
              </span>
              <span className="sm:hidden">
                {sectionIdx + 1 === examPackage.sections.length ? 'Kumpulkan' : 'Selesai'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Question Navigator Grid */}
      {showNavDrawer && !isPaused && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
            <span className="font-bold text-slate-900 dark:text-white">
              Navigasi Soal Seksi Ini ({sectionAnsweredCount}/{currentSection.questions.length} terjawab)
            </span>
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              Biru = Aktif · Hijau = Terjawab · Kuning = Ditandai
            </span>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1.5 max-h-[45vh] overflow-y-auto pr-1">
            {currentSection.questions.map((q, idx) => {
              const answered = isQuestionAnswered(q, answers);
              const flagged = flaggedIds.includes(q.id);
              const active = idx === questionIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    stopActiveAudio();
                    setQuestionIdx(idx);
                    setShowNavDrawer(false);
                  }}
                  className={`h-9 rounded-lg text-xs font-mono-num font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-600 border-sky-600 text-white'
                      : flagged
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-800 dark:text-amber-300'
                      : answered
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PRIVACY PAUSE SHIELD (TIRAI JEDA) — Strictly obscures all exam content when paused */}
      {isPaused ? (
        <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 p-5 sm:p-12 text-center space-y-6 my-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Mode Jeda Aktif · Layar Soal Disembunyikan
            </p>
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Timer Ujian Dibekukan
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Demi menjaga kejujuran simulasi proctored, teks bacaan dan butir soal disembunyikan selama ujian dijeda. Progres jawaban Anda sudah tersimpan otomatis di perangkat ini.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-xl mx-auto px-4 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono-num">
            <div>
              <div className="text-slate-400 font-sans">Seksi Aktif</div>
              <div className="font-bold text-slate-900 dark:text-white text-sm font-sans break-words">
                {currentSection.title}
              </div>
            </div>
            <div>
              <div className="text-slate-400 font-sans">Sisa Waktu</div>
              <div className="font-extrabold text-amber-700 dark:text-amber-400 text-lg">
                {formatExamClock(sectionRemainingSec)}
              </div>
            </div>
            <div>
              <div className="text-slate-400 font-sans">Terjawab di Seksi Ini</div>
              <div className="font-bold text-slate-900 dark:text-white text-sm">
                {sectionAnsweredCount} / {currentSection.questions.length}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleResume}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Lanjutkan Ujian (Resume)
            </button>
            <button
              type="button"
              onClick={handleSaveAndExit}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan &amp; Keluar Sementara
            </button>
          </div>
        </div>
      ) : (
        /* ACTIVE WORKSPACE: Two-Zone 60/40 Split-Pane for Reading, Single Focused Column for Grammar/Listening */
        <div
          className={
            hasSplitPassage
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
              : 'max-w-4xl mx-auto space-y-5'
          }
        >
          {/* LEFT PANE: Reading Passage / Notice (Desktop 7/12 = ~58%) */}
          {hasSplitPassage && currentStimulus && (
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-7 lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto space-y-4 min-w-0">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-600 dark:text-sky-400">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{currentStimulus.subtitle || 'Wacana Ujian'}</span>
                </div>
                <h2
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug"
                >
                  {renderArabicSafe(currentStimulus.title)}
                </h2>
              </div>
              <div
                dir={isArabic ? 'rtl' : 'ltr'}
                className={`space-y-4 text-slate-800 dark:text-slate-200 leading-relaxed ${
                  isArabic ? 'text-base sm:text-lg leading-[2.1]' : 'text-sm sm:text-[15px] leading-7'
                }`}
              >
                {currentStimulus.paragraphs?.map((para, pIdx) => (
                  <p key={pIdx} className="whitespace-pre-line">
                    {renderArabicSafe(para)}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* RIGHT PANE / MAIN QUESTION STAGE */}
          <div
            className={`${
              hasSplitPassage ? 'lg:col-span-5' : 'w-full'
            } rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-7 space-y-5 min-w-0`}
          >
            {/* Question Header Meta */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 min-w-0">
                <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                  Soal #{currentQuestion.number}
                </span>
                <span className="mx-1.5">·</span>
                <span className="break-words">{currentQuestion.subTypeLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => handleToggleFlag(currentQuestion.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  isCurrentFlagged
                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {isCurrentFlagged ? 'Ditandai' : 'Tandai'}
              </button>
            </div>

            {/* STRICT LISTENING / INTEGRATED AUDIO STAGE */}
            {hasAudioStimulus && currentStimulus && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 sm:p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400 break-words">
                      <Headphones className="w-3.5 h-3.5 shrink-0" />
                      <span>{renderArabicSafe(currentStimulus.title)}</span>
                    </div>
                    {currentStimulus.subtitle && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {currentStimulus.subtitle}
                      </p>
                    )}
                  </div>
                  {effectiveMaxAudioPlays > 0 && (
                    <span className="text-xs font-mono-num font-bold text-slate-600 dark:text-slate-300 shrink-0">
                      Pemutaran: {audioPlaysUsed}/{effectiveMaxAudioPlays}×
                    </span>
                  )}
                </div>

                {currentStimulus.sceneDescription && (
                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 break-words">
                    <strong className="text-slate-900 dark:text-white">Deskripsi Foto / Adegan: </strong>
                    {currentStimulus.sceneDescription}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isAudioLocked || isPlayingAudio || isLoadingAudio}
                    onClick={() =>
                      handlePlayStrictAudio(
                        currentStimulus,
                        effectiveMaxAudioPlays,
                        currentQuestion.subTypeId
                      )
                    }
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
                      isAudioLocked
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                        : isPlayingAudio || isLoadingAudio
                        ? 'bg-sky-700 text-white cursor-wait'
                        : 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer'
                    }`}
                  >
                    {isAudioLocked ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        Audio Terkunci ({effectiveMaxAudioPlays}× Selesai)
                      </>
                    ) : isLoadingAudio ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Menyiapkan Audio Multi-Pembicara...
                      </>
                    ) : isPlayingAudio ? (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        Memutar Rekaman... ({Math.max(1, activeAudioCueIdx + 1)}/{currentStimulus.audioLines?.length ?? 1})
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        Putar Audio ({effectiveMaxAudioPlays > 0 ? `${effectiveMaxAudioPlays}× Kesempatan` : 'Bebas'})
                      </>
                    )}
                  </button>
                </div>

                <ActiveSpeakerStage
                  roles={
                    buildExamDialogueCues(
                      currentStimulus,
                      examPackage.variantId,
                      currentQuestion.subTypeId,
                      examPackage.language === 'ja'
                        ? 'ja-JP'
                        : examPackage.language === 'ar'
                        ? 'ar-SA'
                        : examPackage.language === 'ko'
                        ? 'ko-KR'
                        : defaultEnLocale
                    ).cues.map((c) => c.role)
                  }
                  activeRole={activeSpeakerRole}
                  isLoading={isLoadingAudio}
                  isPlaying={isPlayingAudio && !isPaused}
                  audioSource={audioSource}
                  fallbackReason={fallbackReason}
                  metaDetail={`${
                    currentStimulus.audioAccentLabel ??
                    formatAccentBadge(
                      currentStimulus.audioLocale ??
                        getExamListeningAudioProfile(examPackage.variantId, currentQuestion.subTypeId).defaultLocale
                    )
                  } · ${
                    currentStimulus.audioSpeedLabel ??
                    getExamListeningAudioProfile(examPackage.variantId, currentQuestion.subTypeId).speedLabel
                  } · Transkrip disembunyikan selama ujian`}
                />
              </div>
            )}

            {/* QUESTION PROMPT (Specialized renderers for Error-ID & Star-Order ★) */}
            <div dir={isArabic ? 'rtl' : 'ltr'} className="space-y-3 min-w-0">
              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed break-words">
                {renderArabicSafe(currentQuestion.prompt)}
              </p>

              {currentQuestion.format === 'error-id' && currentQuestion.errorSentenceParts && (
                <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-sm sm:text-lg leading-loose text-slate-900 dark:text-slate-100 break-words">
                  {currentQuestion.errorSentenceParts.map((part, idx) =>
                    part.segment ? (
                      <span
                        key={idx}
                        className="inline mx-0.5 px-1 rounded bg-sky-50 dark:bg-sky-950/50 underline decoration-2 underline-offset-4 decoration-sky-600 dark:decoration-sky-400 font-semibold"
                      >
                        {renderArabicSafe(part.text)}
                        <sup className="ml-0.5 text-[11px] font-extrabold text-sky-700 dark:text-sky-300">
                          ({part.segment})
                        </sup>
                      </span>
                    ) : (
                      <span key={idx}>{renderArabicSafe(part.text)}</span>
                    )
                  )}
                </div>
              )}

              {currentQuestion.format === 'star-order' && currentQuestion.starTemplate && (
                <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-sm sm:text-lg font-medium text-slate-900 dark:text-white leading-loose flex flex-wrap items-center gap-1.5 break-words">
                  <span>{currentQuestion.starTemplate.before}</span>
                  {[0, 1, 2, 3].map((slot) => (
                    <span
                      key={slot}
                      className={`inline-flex items-center justify-center min-w-[2.6rem] sm:min-w-[3.2rem] px-1.5 sm:px-2 py-0.5 border-b-2 text-center font-bold ${
                        slot === currentQuestion.starTemplate?.starSlotIndex
                          ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/40 rounded-t'
                          : 'border-slate-400 dark:border-slate-600 text-slate-400'
                      }`}
                    >
                      {slot === currentQuestion.starTemplate?.starSlotIndex ? '★' : '＿＿'}
                    </span>
                  ))}
                  <span>{currentQuestion.starTemplate.after}</span>
                </div>
              )}

              {currentQuestion.promptSub && (
                <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed break-words">
                  {renderArabicSafe(currentQuestion.promptSub)}
                </div>
              )}
            </div>

            {/* ANSWER INPUT: Productive Writing/Speaking, IELTS Short-Answer, OR Multiple Choice */}
            {currentQuestion.format === 'writing' || currentQuestion.format === 'speaking' ? (
              <ExamProductiveTaskStage
                question={currentQuestion}
                value={typeof currentAnswer === 'string' ? currentAnswer : ''}
                onChange={(nextVal) => handleSelectAnswer(currentQuestion.id, nextVal)}
                audioCapture={speakingAudioMap[currentQuestion.id]}
                onAudioCaptureChange={(cap) =>
                  setSpeakingAudioMap((prev) => {
                    const next = { ...prev };
                    if (cap) next[currentQuestion.id] = cap;
                    else delete next[currentQuestion.id];
                    return next;
                  })
                }
                speechLocale={currentStimulus?.audioLocale ?? defaultEnLocale}
              />
            ) : currentQuestion.format === 'short-answer' ? (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Ketik jawaban Anda (ONE WORD ONLY sesuai teks):
                </label>
                <input
                  type="text"
                  value={typeof currentAnswer === 'string' ? currentAnswer : ''}
                  onChange={(e) => handleSelectAnswer(currentQuestion.id, e.target.value)}
                  placeholder="Ketik 1 kata dari teks..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                {currentQuestion.choices.map((choice, cIdx) => {
                  const selected = currentAnswer === cIdx;
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      dir={isArabic ? 'rtl' : 'ltr'}
                      onClick={() => handleSelectAnswer(currentQuestion.id, cIdx)}
                      className={`w-full text-left flex items-start gap-3 p-3.5 min-h-[48px] rounded-xl border transition-all cursor-pointer min-w-0 ${
                        selected
                          ? 'border-sky-600 dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/40 ring-1 ring-sky-600/30'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold font-mono-num ${
                          selected
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {currentQuestion.format === 'tfng'
                          ? cIdx + 1
                          : CHOICE_LETTERS[cIdx] ?? cIdx + 1}
                      </span>
                      <span className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed min-w-0 break-words flex-1">
                        {renderArabicSafe(choice)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Question Prev / Next Footer */}
            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={questionIdx === 0}
                onClick={() => {
                  stopActiveAudio();
                  setQuestionIdx((i) => Math.max(0, i - 1));
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Sebelumnya</span>
              </button>

              {questionIdx + 1 < currentSection.questions.length ? (
                <button
                  type="button"
                  onClick={() => {
                    stopActiveAudio();
                    setQuestionIdx((i) => Math.min(currentSection.questions.length - 1, i + 1));
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                >
                  <span className="hidden sm:inline">Soal Berikutnya</span>
                  <span className="sm:hidden">Berikutnya</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmEndSection(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <span className="hidden sm:inline">
                    {sectionIdx + 1 === examPackage.sections.length
                      ? 'Selesaikan & Nilai Ujian'
                      : 'Kunci Seksi & Lanjut'}
                  </span>
                  <span className="sm:hidden">
                    {sectionIdx + 1 === examPackage.sections.length ? 'Kumpulkan' : 'Kunci Seksi'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Ending Section / Submitting Exam */}
      {confirmEndSection && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {sectionIdx + 1 === examPackage.sections.length
                    ? 'Kumpulkan Ujian Sekarang?'
                    : `Kunci & Akhiri ${currentSection.title}?`}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Anda telah menjawab <strong className="font-mono-num">{sectionAnsweredCount}</strong> dari{' '}
                  <strong className="font-mono-num">{currentSection.questions.length}</strong> soal di seksi ini.{' '}
                  {sectionIdx + 1 < examPackage.sections.length
                    ? 'Setelah dikunci, Anda tidak dapat kembali ke seksi ini.'
                    : 'Skor resmi dan analisis kelemahan akan langsung dihitung.'}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmEndSection(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                onClick={completeCurrentSection}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, {sectionIdx + 1 === examPackage.sections.length ? 'Kumpulkan' : 'Kunci Seksi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
