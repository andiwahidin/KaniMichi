import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  Lightbulb,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  SkillTopicUnit,
  TopicDialogueLine,
  TopicLessonStageId,
} from '../types/skillTopic';
import { formatArabicDisplay, hasArabicScript } from '../utils/arabic';
import { speakText } from '../utils/audio';
import {
  playHybridDialogue,
  stopHybridDialogue,
  type HybridDialoguePlaybackHandle,
} from '../utils/hybridDialoguePlayer';
import { getPreVocabForTopic, getTopicExtraGlossary } from '../utils/wordGlossaryEngine';
import { InteractiveGlossaryText } from './InteractiveGlossaryText';
import { PreVocabBriefPanel, SentenceBreakdownPanel } from './PreVocabBriefPanel';
import {
  AiTopicPracticeModal,
  type AiTopicPracticeTarget,
} from './AiTopicPracticeModal';
import type { ExamVariantId } from '../types/examPackage';
import type { ActiveView } from '../types/curriculum';
import { makeSkillDrillTopicKey } from '../data/topicDrillCatalog';

interface SkillTopicClassroomProps {
  topic: SkillTopicUnit;
  initialStage?: TopicLessonStageId;
  nextTopic?: SkillTopicUnit | null;
  onBackToMap: () => void;
  onSelectTopic: (topicId: string, stage?: TopicLessonStageId) => void;
  onOpenArchive: () => void;
}

const STAGE_META: {
  id: TopicLessonStageId;
  stepNum: number;
  shortTitle: string;
  fullTitle: string;
  desc: string;
}[] = [
  {
    id: 'concept',
    stepNum: 1,
    shortTitle: 'Materi Konsep',
    fullTitle: 'Tahap 1 · Materi Konsep & Pola Inti',
    desc: 'Pahami apa yang diuji, rumus cepat, dan kata kunci penanda.',
  },
  {
    id: 'example',
    stepNum: 2,
    shortTitle: 'Contoh & Bedah',
    fullTitle: 'Tahap 2 · Contoh Soal & Bedah Langkah',
    desc: 'Lihat contoh autentik dan bedah alasan tiap opsi jawaban.',
  },
  {
    id: 'tips',
    stepNum: 3,
    shortTitle: 'Tips & Cek',
    fullTitle: 'Tahap 3 · Tips, Jebakan & Cek Pemahaman',
    desc: 'Kuasai trik hemat waktu lalu lulus Cek Pemahaman untuk membuka latihan.',
  },
  {
    id: 'practice',
    stepNum: 4,
    shortTitle: 'Latihan Terarah',
    fullTitle: 'Tahap 4 · Latihan Khusus Tipe Soal Ini',
    desc: 'Uji penguasaan dengan soal bertipe sama dan nilai otomatis.',
  },
];

function getDefaultAudioLang(language: SkillTopicUnit['language']): string {
  if (language === 'ja') return 'ja-JP';
  if (language === 'ar') return 'ar-SA';
  if (language === 'ko') return 'ko-KR';
  return 'en-US';
}

export const SkillTopicClassroom: React.FC<SkillTopicClassroomProps> = ({
  topic,
  initialStage,
  nextTopic,
  onBackToMap,
  onSelectTopic,
  onOpenArchive,
}) => {
  const {
    state,
    recordTopicStageVisited,
    completeTopicLesson,
    recordTopicPracticeScore,
    setActiveView,
    openExamHubWithIntent,
    openTopicDrill,
  } = useApp();

  const canOpenOfficialTopicDrill = !topic.isProductive && topic.skill !== 'studio';

  const handleOpenOfficialTopicDrill = () => {
    stopAudio();
    const returnView: ActiveView =
      topic.language === 'ja'
        ? topic.skill === 'vocab'
          ? 'kana-vocab'
          : topic.skill === 'grammar'
          ? 'grammar'
          : topic.skill === 'reading'
          ? 'reading'
          : 'listening'
        : topic.skill === 'vocab'
        ? 'lang-vocab'
        : topic.skill === 'grammar'
        ? 'lang-grammar'
        : topic.skill === 'reading'
        ? 'lang-reading'
        : 'lang-listening';
    openTopicDrill({
      drillTopicKey: makeSkillDrillTopicKey(topic.id),
      language: topic.language,
      returnView,
      returnLabel: `Kembali ke Materi ${topic.code}`,
    });
  };

  const progress = state.topicMasteryProgress?.[topic.id];
  const isLessonCompleted = Boolean(progress?.lessonCompletedAt);
  const isTopicMastered = Boolean(progress?.masteredAt);

  const preVocabEntries = useMemo(() => getPreVocabForTopic(topic), [topic]);
  const topicExtraGlossary = useMemo(() => getTopicExtraGlossary(topic), [topic]);
  const savedGlossaryForLang = useMemo(
    () => (state.savedGlossaryWords ?? []).filter((w) => w.language === topic.language),
    [state.savedGlossaryWords, topic.language]
  );

  // Enforce strict lock: if caller requests 'practice' while lesson is NOT completed, land on 'concept'
  const resolveInitialStage = (): TopicLessonStageId => {
    if (initialStage === 'practice' && !isLessonCompleted) {
      return 'concept';
    }
    return initialStage ?? 'concept';
  };

  const [activeStage, setActiveStage] = useState<TopicLessonStageId>(resolveInitialStage);
  const [lockNotice, setLockNotice] = useState<string | null>(
    initialStage === 'practice' && !isLessonCompleted
      ? 'Selesaikan materi Tahap 1–3 dan lulus Cek Pemahaman terlebih dahulu sebelum membuka Latihan Soal.'
      : null
  );

  // Arabic harakat toggle (defaults to voweled for studying, user can switch to Gundul exam mode)
  const [showHarakat, setShowHarakat] = useState<boolean>(true);

  // Stage 1 & Stage 3 progressive mastery UI states
  const [activeLadderIdx, setActiveLadderIdx] = useState<number>(0);
  const [showBeginnerFoundation, setShowBeginnerFoundation] = useState<boolean>(true);
  const [expandedTrapIdx, setExpandedTrapIdx] = useState<number | null>(0);

  // Stage 2: progressive walkthrough step reveal
  const [revealedSteps, setRevealedSteps] = useState<number>(1);
  const [showExampleTranslation, setShowExampleTranslation] = useState<boolean>(false);

  // Stage 3: Comprehension check interactive state
  const [checkAnswers, setCheckAnswers] = useState<Record<string, number>>({});
  const [checkSubmitted, setCheckSubmitted] = useState<boolean>(false);

  // Stage 4: Targeted Practice state
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState<boolean>(false);
  const [lastScorePct, setLastScorePct] = useState<number | null>(null);
  const [revealedTranscripts, setRevealedTranscripts] = useState<Record<string, boolean>>({});
  const [aiTopicTarget, setAiTopicTarget] = useState<AiTopicPracticeTarget | null>(null);

  const openAiTopicPractice = () => {
    stopAudio();
    const fallbackVariant: ExamVariantId =
      topic.language === 'ja'
        ? 'jlpt-n5'
        : topic.language === 'ar'
        ? 'toafl'
        : topic.language === 'ko'
        ? 'topik-1'
        : 'toefl-itp';
    const resolvedVariant: ExamVariantId =
      topic.practice.drillVariantId ?? topic.examTags?.[0] ?? fallbackVariant;

    const formula = topic.concept.formulasOrTemplates?.slice(0, 2).join(' | ');
    const explanationParts = [topic.concept.overview, topic.concept.whatExaminersTest].filter(Boolean);
    const tipsParts = [
      ...(topic.tipsAndTraps.timeSavingTips?.slice(0, 1) ?? []),
      ...(topic.tipsAndTraps.commonTraps?.slice(0, 2) ?? []),
    ];
    const exampleSnippets = [
      topic.workedExample.stimulusText || topic.workedExample.questionPrompt,
      ...topic.practice.questions.slice(0, 2).map((q) => q.stimulusText || q.prompt),
    ]
      .filter((s): s is string => Boolean(s && s.trim()))
      .slice(0, 3);

    setAiTopicTarget({
      language: topic.language,
      variantId: resolvedVariant,
      sectionId: topic.practice.drillSectionId,
      subTypeId: topic.practice.drillSubTypeId,
      topicTitle: `${topic.code} · ${topic.title}`,
      subtitle: topic.subtitle,
      formula: formula || undefined,
      explanation: explanationParts.join(' '),
      tips: tipsParts.join(' '),
      examples: exampleSnippets,
      includeListening: topic.skill === 'listening',
      defaultCount: 5,
    });
  };

  // Audio playback state (works for both Stage 2 worked example and Stage 4 practice items)
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [loadingAudioKey, setLoadingAudioKey] = useState<string | null>(null);
  const [activeCueIndex, setActiveCueIndex] = useState<number | null>(null);
  const [audioRate, setAudioRate] = useState<number>(0.95);
  const playbackRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  const stopAudio = () => {
    if (playbackRef.current) {
      playbackRef.current.cancel();
      playbackRef.current = null;
    }
    stopHybridDialogue();
    setPlayingAudioKey(null);
    setLoadingAudioKey(null);
    setActiveCueIndex(null);
  };

  // Reset per-topic interactive state when topic changes
  useEffect(() => {
    stopAudio();
    const resolved =
      initialStage === 'practice' && !Boolean(state.topicMasteryProgress?.[topic.id]?.lessonCompletedAt)
        ? 'concept'
        : initialStage ?? 'concept';
    setActiveStage(resolved);
    setLockNotice(
      initialStage === 'practice' && !Boolean(state.topicMasteryProgress?.[topic.id]?.lessonCompletedAt)
        ? 'Selesaikan materi Tahap 1–3 dan lulus Cek Pemahaman terlebih dahulu sebelum membuka Latihan Soal.'
        : null
    );
    setRevealedSteps(1);
    setShowExampleTranslation(false);
    setActiveLadderIdx(0);
    setShowBeginnerFoundation(true);
    setExpandedTrapIdx(0);
    setCheckAnswers({});
    setCheckSubmitted(false);
    setPracticeAnswers({});
    setPracticeSubmitted(false);
    setLastScorePct(null);
    setRevealedTranscripts({});
    setAiTopicTarget(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id]);

  // Cleanup audio on unmount or stage switch
  useEffect(() => {
    stopAudio();
    recordTopicStageVisited(topic.id, activeStage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStage, topic.id]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatText = (text: string): string => {
    if (topic.language === 'ar') {
      return formatArabicDisplay(text, showHarakat);
    }
    return text;
  };

  const playDialogue = (audioKey: string, lines: TopicDialogueLine[]) => {
    if (playingAudioKey === audioKey || loadingAudioKey === audioKey) {
      stopAudio();
      return;
    }
    stopAudio();
    const defaultLang = getDefaultAudioLang(topic.language);
    setLoadingAudioKey(audioKey);
    const cues = lines.map((line, idx) => ({
      id: `${audioKey}-line-${idx}`,
      role: line.role,
      text: line.text,
      lang: defaultLang,
      pauseAfterMs: 420,
    }));
    const handle = playHybridDialogue(cues, {
      defaultLang,
      rate: audioRate,
      engine: state.settings.listeningVoiceEngine ?? 'neural-free',
      onLoadingChange: (isLoading) => {
        setLoadingAudioKey(isLoading ? audioKey : null);
        if (!isLoading) setPlayingAudioKey(audioKey);
      },
      onCueStart: (_cueId, index) => {
        setPlayingAudioKey(audioKey);
        setActiveCueIndex(index);
      },
      onComplete: () => {
        setPlayingAudioKey(null);
        setLoadingAudioKey(null);
        setActiveCueIndex(null);
        playbackRef.current = null;
      },
      onError: () => {
        setPlayingAudioKey(null);
        setLoadingAudioKey(null);
        setActiveCueIndex(null);
        playbackRef.current = null;
      },
    });
    playbackRef.current = handle;
  };

  const handleStageSelect = (stageId: TopicLessonStageId) => {
    if (stageId === 'practice' && !isLessonCompleted) {
      setLockNotice(
        'Latihan Soal masih terkunci. Selesaikan Cek Pemahaman Singkat di Tahap 3 terlebih dahulu agar latihan terbuka.'
      );
      return;
    }
    setLockNotice(null);
    setActiveStage(stageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Stage 3 Check evaluation
  const checkItems = topic.tipsAndTraps.comprehensionCheck;
  const allCheckAnswered = checkItems.every((item) => checkAnswers[item.id] !== undefined);
  const checkCorrectCount = useMemo(
    () =>
      checkItems.reduce(
        (acc, item) => acc + (checkAnswers[item.id] === item.correctIndex ? 1 : 0),
        0
      ),
    [checkItems, checkAnswers]
  );
  const checkAllCorrect = checkItems.length > 0 && checkCorrectCount === checkItems.length;

  const handleSubmitComprehensionCheck = () => {
    if (!allCheckAnswered) return;
    setCheckSubmitted(true);
    if (checkAllCorrect) {
      completeTopicLesson(topic.id);
      setLockNotice(null);
    }
  };

  const handleRetryComprehensionCheck = () => {
    setCheckAnswers({});
    setCheckSubmitted(false);
  };

  // Stage 4 Practice evaluation
  const practiceQuestions = topic.practice.questions;
  const allPracticeAnswered = practiceQuestions.every(
    (q) => practiceAnswers[q.id] !== undefined
  );
  const practiceCorrectCount = useMemo(
    () =>
      practiceQuestions.reduce(
        (acc, q) => acc + (practiceAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      ),
    [practiceQuestions, practiceAnswers]
  );

  const handleSubmitPractice = () => {
    if (!allPracticeAnswered || practiceQuestions.length === 0) return;
    const pct = Math.round((practiceCorrectCount / practiceQuestions.length) * 100);
    setPracticeSubmitted(true);
    setLastScorePct(pct);
    recordTopicPracticeScore(topic.id, pct, topic.passMinPct);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetPractice = () => {
    stopAudio();
    setPracticeAnswers({});
    setPracticeSubmitted(false);
    setLastScorePct(null);
    setRevealedTranscripts({});
  };

  const visitedStages = new Set(progress?.visitedStages ?? []);
  const isStageDone = (stageId: TopicLessonStageId): boolean => {
    if (stageId === 'concept') return visitedStages.has('example') || isLessonCompleted;
    if (stageId === 'example') return visitedStages.has('tips') || isLessonCompleted;
    if (stageId === 'tips') return isLessonCompleted;
    if (stageId === 'practice') return isTopicMastered;
    return false;
  };

  const renderArabicCapableBlock = (text: string, extraClass = '') => {
    const isAr = topic.language === 'ar' || hasArabicScript(text);
    return (
      <p
        dir={isAr ? 'rtl' : 'ltr'}
        className={`${
          isAr
            ? 'font-arabic text-lg sm:text-xl leading-[2.1] text-right'
            : 'text-sm sm:text-base leading-relaxed'
        } ${extraClass}`}
      >
        {formatText(text)}
      </p>
    );
  };

  const renderAudioControlBar = (
    audioKey: string,
    lines: TopicDialogueLine[],
    label: string
  ) => {
    const isPlaying = playingAudioKey === audioKey;
    const isLoading = loadingAudioKey === audioKey;
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => playDialogue(audioKey, lines)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              isPlaying
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isPlaying ? (
              <Square className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            <span>{isLoading ? 'Memuat Audio...' : isPlaying ? 'Hentikan' : 'Putar Audio'}</span>
          </button>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
              {label}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {lines.length} segmen suara · Neural Multi-Pembicara
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {[0.85, 0.95, 1.05].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setAudioRate(spd)}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold tabular-nums transition-colors ${
                audioRate === spd
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {spd === 0.95 ? '1.0×' : `${spd}×`}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top breadcrumb & quick controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToMap}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Topik</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {topic.language === 'ar' && (
            <button
              type="button"
              onClick={() => setShowHarakat((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors whitespace-nowrap"
            >
              {showHarakat ? <Eye className="h-3.5 w-3.5 text-indigo-600" /> : <EyeOff className="h-3.5 w-3.5 text-amber-600" />}
              <span>{showHarakat ? 'Harakat: Aktif' : 'Mode Ujian: Teks Gundul'}</span>
            </button>
          )}
          {canOpenOfficialTopicDrill && (
            <button
              type="button"
              onClick={handleOpenOfficialTopicDrill}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 px-3 py-1.5 text-xs font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Target className="h-3.5 w-3.5" />
              <span>Drill Topik Ini (AI)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveView(topic.language === 'ja' ? 'dashboard' : 'lang-home')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors whitespace-nowrap"
          >
            <CalendarDays className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Program Harian</span>
          </button>
        </div>
      </div>

      {/* Topic Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-1.5 font-medium tabular-nums">
            <span className="font-bold text-indigo-600 dark:text-indigo-400">{topic.code}</span>
            {topic.subSkillLabel && (
              <>
                <span>·</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">{topic.subSkillLabel}</span>
              </>
            )}
            <span>·</span>
            <span>{topic.estimatedMinutes} mnt</span>
            <span>·</span>
            <span>Target {topic.targetSecPerItem} dtk/soal</span>
            <span>·</span>
            <span>Syarat Lulus ≥ {topic.passMinPct}%</span>
          </div>

          {/* Dual-coded mastery indicator */}
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              isTopicMastered
                ? 'text-emerald-700 dark:text-emerald-400'
                : isLessonCompleted
                ? 'text-indigo-700 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {isTopicMastered ? (
              <>
                <Award className="h-4 w-4" />
                <span className="tabular-nums">
                  Topik Tuntas · Terbaik {progress?.bestPracticePct ?? topic.passMinPct}%
                </span>
              </>
            ) : isLessonCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Materi Selesai · Latihan Terbuka</span>
              </>
            ) : (
              <>
                <BookOpen className="h-4 w-4" />
                <span>Tahap Belajar Materi</span>
              </>
            )}
          </div>
        </div>

        <h1 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {topic.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {topic.subtitle}
        </p>

        {/* Mobile compact 4-stage horizontal stepper */}
        <div className="mt-5 grid grid-cols-4 gap-1.5 lg:hidden">
          {STAGE_META.map((stage) => {
            const locked = stage.id === 'practice' && !isLessonCompleted;
            const active = activeStage === stage.id;
            const done = isStageDone(stage.id);
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleStageSelect(stage.id)}
                className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-colors ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200'
                    : locked
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500'
                    : done
                    ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex w-full items-center justify-between text-[11px] font-bold tabular-nums">
                  <span>{stage.stepNum}</span>
                  {locked ? (
                    <Lock className="h-3 w-3" />
                  ) : done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : null}
                </div>
                <span className="mt-1 text-[11px] font-semibold leading-tight line-clamp-1">
                  {stage.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lock Notice Alert */}
      {lockNotice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <Lock className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span className="font-medium leading-relaxed">{lockNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setLockNotice(null);
              setActiveStage('tips');
            }}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 whitespace-nowrap"
          >
            Buka Tahap 3 (Cek Pemahaman)
          </button>
        </div>
      )}

      {/* Two-Zone Guided Learning Layout: Primary Stage (~68%) + Persistent Progress Rail (~32%) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
        {/* PRIMARY STAGE CANVAS */}
        <div className="space-y-5 min-w-0">
          {/* =============================================================== */}
          {/* STAGE 1: KONSEP & POLA INTI */}
          {/* =============================================================== */}
          {activeStage === 'concept' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Tahap 1 dari 4 · Materi Konsep
                </p>
                <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Memahami Struktur & Cara Kerja Tipe Soal Ini
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                  {topic.concept.overview}
                </p>
              </div>

              {/* What Examiners Test */}
              <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/70 bg-indigo-50/50 dark:bg-indigo-950/25 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  <Target className="h-4 w-4" />
                  <span>Apa yang Sebenarnya Diuji Penguji?</span>
                </div>
                <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {topic.concept.whatExaminersTest}
                </p>
              </div>

              {/* Beginner Foundation (From Zero) */}
              {topic.concept.beginnerFoundation && (
                <div className="rounded-xl border border-emerald-200/90 dark:border-emerald-900/70 bg-emerald-50/45 dark:bg-emerald-950/20 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowBeginnerFoundation((v) => !v)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-emerald-100/40 dark:hover:bg-emerald-900/20 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      <Compass className="h-4 w-4 shrink-0" />
                      <span>Pondasi Pemula (Mulai dari Nol)</span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-emerald-700 dark:text-emerald-300 transition-transform ${
                        showBeginnerFoundation ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {showBeginnerFoundation && (
                    <div className="px-4 pb-4 pt-1 space-y-3 border-t border-emerald-200/70 dark:border-emerald-900/60">
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        {formatText(topic.concept.beginnerFoundation.intuition)}
                      </p>
                      {topic.concept.beginnerFoundation.analogy && (
                        <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-white/80 dark:bg-slate-900/60 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          <span className="font-bold text-emerald-700 dark:text-emerald-300">
                            Analogi Cepat:{' '}
                          </span>
                          {formatText(topic.concept.beginnerFoundation.analogy)}
                        </div>
                      )}
                      {topic.concept.beginnerFoundation.stepByStepSteps.length > 0 && (
                        <ol className="space-y-2 pt-1">
                          {topic.concept.beginnerFoundation.stepByStepSteps.map((step, sIdx) => (
                            <li
                              key={sIdx}
                              className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                            >
                              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-[11px] font-bold text-white tabular-nums mt-0.5">
                                {sIdx + 1}
                              </span>
                              <span>{formatText(step)}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Interactive 3-Tier Mastery Ladder (Pemula -> Menengah -> Mahir & HOTS) */}
              {topic.concept.masteryLadder && topic.concept.masteryLadder.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Tangga Penguasaan (Pemula hingga HOTS)</span>
                    </div>
                    <div
                      role="tablist"
                      aria-label="Pilih jenjang penguasaan"
                      className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/80 dark:bg-slate-800 p-1"
                    >
                      {topic.concept.masteryLadder.map((tier, tIdx) => {
                        const isSelected = activeLadderIdx === tIdx;
                        return (
                          <button
                            key={tier.level}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setActiveLadderIdx(tIdx)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            {tier.level}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {(() => {
                    const currentTier =
                      topic.concept.masteryLadder?.[activeLadderIdx] ??
                      topic.concept.masteryLadder?.[0];
                    if (!currentTier) return null;
                    const sampleIsArabic =
                      topic.language === 'ar' || hasArabicScript(currentTier.sample);
                    return (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 space-y-2.5">
                        <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                          Fokus Level {currentTier.level}: {currentTier.focus}
                        </div>
                        <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3.5 py-2.5">
                          <p
                            dir={sampleIsArabic ? 'rtl' : 'ltr'}
                            className={`text-sm font-semibold text-slate-900 dark:text-white leading-relaxed ${
                              sampleIsArabic ? 'font-arabic text-base flex-1' : 'flex-1'
                            }`}
                          >
                            {formatText(currentTier.sample)}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              speakText(
                                currentTier.sample,
                                getDefaultAudioLang(topic.language),
                                audioRate
                              )
                            }
                            aria-label="Putar audio contoh level"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 shrink-0 cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {formatText(currentTier.breakdown)}
                        </p>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Core Points */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Poin Inti & Strategi Mengerjakan
                </h3>
                <div className="space-y-3">
                  {topic.concept.corePoints.map((pt, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4"
                    >
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {pt.heading}
                      </h4>
                      <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {formatText(pt.detail)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Formulas or Templates */}
              {topic.concept.formulasOrTemplates.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Rumus Cepat / Kerangka Pola
                  </h3>
                  <div className="space-y-2">
                    {topic.concept.formulasOrTemplates.map((formula, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 dark:bg-slate-950 px-4 py-3 text-sm font-medium text-slate-100 leading-relaxed"
                      >
                        {formatText(formula)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Signal Words Table */}
              {topic.concept.signalWords.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Kata Kunci & Penanda yang Wajib Dikenali
                  </h3>
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2.5">Penanda / Pola</th>
                          <th className="px-4 py-2.5">Fungsi & Makna di Ujian</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {topic.concept.signalWords.map((sw, idx) => (
                          <tr key={idx} className="bg-white dark:bg-slate-900">
                            <td
                              dir={topic.language === 'ar' || hasArabicScript(sw.term) ? 'rtl' : 'ltr'}
                              className={`px-4 py-3 font-semibold text-slate-900 dark:text-white ${
                                topic.language === 'ar' || hasArabicScript(sw.term)
                                  ? 'font-arabic text-base'
                                  : ''
                              }`}
                            >
                              {formatText(sw.term)}
                            </td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                              {sw.meaning}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Footer CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sudah paham polanya? Lanjutkan ke contoh soal autentik beserta bedah langkahnya.
                </p>
                <button
                  type="button"
                  onClick={() => handleStageSelect('example')}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                >
                  <span>Lanjut ke Contoh & Bedah</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* STAGE 2: CONTOH SOAL & BEDAH LANGKAH */}
          {/* =============================================================== */}
          {activeStage === 'example' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Tahap 2 dari 4 · Contoh Soal & Bedah Langkah
                </p>
                <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {topic.workedExample.title}
                </h2>
              </div>

              {/* Bekal Pra-Kosakata Kunci sebelum membaca/mendengar contoh */}
              <PreVocabBriefPanel
                entries={preVocabEntries}
                language={topic.language}
                showHarakat={showHarakat}
                defaultOpen={true}
              />

              {/* Stimulus Text or Multi-speaker Audio */}
              {topic.workedExample.dialogueLines && topic.workedExample.dialogueLines.length > 0 && (
                <div className="space-y-3">
                  {renderAudioControlBar(
                    `ex-${topic.id}`,
                    topic.workedExample.dialogueLines,
                    'Audio Contoh Soal (Putar & Ikuti Transkrip Bedah)'
                  )}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
                    {topic.workedExample.dialogueLines.map((line, idx) => {
                      const isCurrentLine =
                        playingAudioKey === `ex-${topic.id}` && activeCueIndex === idx;
                      return (
                        <div
                          key={idx}
                          className={`rounded-lg px-3 py-2.5 transition-colors ${
                            isCurrentLine
                              ? 'bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-300 dark:border-indigo-700'
                              : 'border border-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                              {formatText(line.speaker)}
                            </span>
                            {isCurrentLine && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                                <Volume2 className="h-3.5 w-3.5" />
                                <span>Sedang berbicara</span>
                              </span>
                            )}
                          </div>
                          <InteractiveGlossaryText
                            text={line.text}
                            language={topic.language}
                            showHarakat={showHarakat}
                            extraEntries={topicExtraGlossary}
                            className="text-slate-900 dark:text-slate-100 font-medium"
                            showHintFooter={idx === 0}
                          />
                          {line.translationId && (
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 italic">
                              Artinya: {line.translationId}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    <SentenceBreakdownPanel
                      text={topic.workedExample.dialogueLines.map((l) => l.text).join('\n')}
                      translationId={topic.workedExample.dialogueLines
                        .map((l) => l.translationId ?? '')
                        .filter(Boolean)
                        .join(' ')}
                      language={topic.language}
                      showHarakat={showHarakat}
                      extraEntries={topicExtraGlossary}
                    />
                  </div>
                </div>
              )}

              {topic.workedExample.stimulusText && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Teks / Stimulus Contoh (Klik Kata untuk Arti)
                    </span>
                    {topic.workedExample.stimulusTranslationId && (
                      <button
                        type="button"
                        onClick={() => setShowExampleTranslation((v) => !v)}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        {showExampleTranslation ? 'Sembunyikan Terjemahan' : 'Lihat Terjemahan ID'}
                      </button>
                    )}
                  </div>
                  <InteractiveGlossaryText
                    text={topic.workedExample.stimulusText}
                    language={topic.language}
                    showHarakat={showHarakat}
                    extraEntries={topicExtraGlossary}
                    className="text-slate-900 dark:text-slate-100 whitespace-pre-line"
                    showHintFooter={true}
                  />
                  {showExampleTranslation && topic.workedExample.stimulusTranslationId && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Terjemahan:{' '}
                      </span>
                      {topic.workedExample.stimulusTranslationId}
                    </div>
                  )}
                  <SentenceBreakdownPanel
                    text={topic.workedExample.stimulusText}
                    translationId={topic.workedExample.stimulusTranslationId}
                    language={topic.language}
                    showHarakat={showHarakat}
                    extraEntries={topicExtraGlossary}
                  />
                </div>
              )}

              {/* Question Prompt & Choices */}
              <div className="space-y-3">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {renderArabicCapableBlock(topic.workedExample.questionPrompt)}
                </div>
                {topic.workedExample.choices && topic.workedExample.choices.length > 0 && (
                  <div className="grid grid-cols-1 gap-2">
                    {topic.workedExample.choices.map((choice, idx) => {
                      const isCorrectChoice = choice === topic.workedExample.correctAnswerLabel;
                      const showAnswerHighlight =
                        revealedSteps >= topic.workedExample.walkthroughSteps.length;
                      return (
                        <div
                          key={idx}
                          dir={topic.language === 'ar' || hasArabicScript(choice) ? 'rtl' : 'ltr'}
                          className={`rounded-xl border px-4 py-2.5 text-sm transition-colors ${
                            showAnswerHighlight && isCorrectChoice
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                          } ${topic.language === 'ar' ? 'font-arabic text-base text-right' : ''}`}
                        >
                          {formatText(choice)}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Model Response for Writing / Speaking */}
              {topic.workedExample.modelResponse && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 sm:p-5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <Sparkles className="h-4 w-4" />
                    <span>Contoh Jawaban Model Skor Tinggi</span>
                  </div>
                  {renderArabicCapableBlock(
                    topic.workedExample.modelResponse,
                    'text-slate-900 dark:text-slate-100 whitespace-pre-line'
                  )}
                </div>
              )}

              {/* Progressive Walkthrough Stepper */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Bedah Langkah Pengerjaan ({Math.min(revealedSteps, topic.workedExample.walkthroughSteps.length)}/{topic.workedExample.walkthroughSteps.length})
                  </h3>
                  {revealedSteps < topic.workedExample.walkthroughSteps.length && (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSteps(topic.workedExample.walkthroughSteps.length)
                      }
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Tampilkan Semua Langkah
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {topic.workedExample.walkthroughSteps
                    .slice(0, revealedSteps)
                    .map((step, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 p-4"
                      >
                        <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400">
                          {step.stepTitle}
                        </p>
                        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {formatText(step.detail)}
                        </p>
                      </div>
                    ))}
                </div>

                {revealedSteps < topic.workedExample.walkthroughSteps.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedSteps((prev) => prev + 1)}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/30 px-4 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 transition-colors"
                  >
                    <span>Buka Langkah Berikutnya</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Correct Answer & Distractor / Rubric Analysis */}
              {revealedSteps >= topic.workedExample.walkthroughSteps.length && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Jawaban Benar / Kunci Rubrik
                      </p>
                      <p
                        dir={topic.language === 'ar' ? 'rtl' : 'ltr'}
                        className={`mt-0.5 text-sm font-bold text-slate-900 dark:text-white ${
                          topic.language === 'ar' ? 'font-arabic text-base' : ''
                        }`}
                      >
                        {formatText(topic.workedExample.correctAnswerLabel)}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-emerald-200/70 dark:border-emerald-900/70 space-y-1.5">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {topic.isProductive
                        ? 'Bedah Rubrik Penilaian:'
                        : 'Mengapa Opsi Lain Salah (Analisis Pengecoh):'}
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {topic.workedExample.distractorAnalysis.map((note, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                          <span>{formatText(note)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Footer Nav */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleStageSelect('concept')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Kembali ke Materi</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStageSelect('tips')}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                >
                  <span>Lanjut ke Tips & Cek Pemahaman</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* STAGE 3: TIPS, JEBAKAN & CEK PEMAHAMAN (UNLOCKS STAGE 4) */}
          {/* =============================================================== */}
          {activeStage === 'tips' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Tahap 3 dari 4 · Tips, Jebakan & Cek Pemahaman
                </p>
                <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Trik Hemat Waktu & Jebakan yang Harus Dihindari
                </h2>
              </div>

              {/* Tips & Common Traps two-column */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <Lightbulb className="h-4 w-4" />
                    <span>Trik Hemat Waktu</span>
                  </div>
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {topic.tipsAndTraps.timeSavingTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-relaxed">
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{formatText(tip)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/40 dark:bg-rose-950/20 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Jebakan Umum Peserta</span>
                  </div>
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {topic.tipsAndTraps.commonTraps.map((trap, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-relaxed">
                        <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                        <span>{formatText(trap)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Interactive HOTS Trap Anatomy (Bedah Soal HOTS Ujian Asli) */}
              {topic.tipsAndTraps.hotsBreakdown && topic.tipsAndTraps.hotsBreakdown.length > 0 && (
                <div className="rounded-2xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/40 dark:bg-amber-950/20 p-4 sm:p-5 space-y-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>Bedah Anatomi Jebakan Soal HOTS Ujian Asli</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      Pilih tiap pola jebakan di bawah untuk melihat umpan penguji, alasan banyak peserta terkecoh, dan cara menangkisnya.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {topic.tipsAndTraps.hotsBreakdown.map((trap, tIdx) => {
                      const isTrapOpen = expandedTrapIdx === tIdx;
                      return (
                        <div
                          key={tIdx}
                          className="rounded-xl border border-amber-200/90 dark:border-amber-800/70 bg-white dark:bg-slate-900 overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedTrapIdx(isTrapOpen ? null : tIdx)}
                            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-amber-50/50 dark:hover:bg-amber-950/30 transition-colors cursor-pointer"
                          >
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              <span className="text-amber-700 dark:text-amber-400 tabular-nums mr-1.5">
                                #{tIdx + 1}
                              </span>
                              {trap.trapName}
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 text-slate-500 shrink-0 transition-transform ${
                                isTrapOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {isTrapOpen && (
                            <div className="px-4 pb-4 pt-2 border-t border-amber-100 dark:border-amber-900/50 space-y-2.5 text-xs sm:text-sm">
                              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                                  Pola Umpan Penguji
                                </div>
                                <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                                  {formatText(trap.baitPattern)}
                                </p>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div className="rounded-lg bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 p-3">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 mb-0.5">
                                    Mengapa Menjebak
                                  </div>
                                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                    {formatText(trap.whyItTraps)}
                                  </p>
                                </div>
                                <div className="rounded-lg bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/60 p-3">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-0.5">
                                    Strategi Penangkis
                                  </div>
                                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                    {formatText(trap.counterStrategy)}
                                  </p>
                                </div>
                              </div>
                              {trap.miniCasePrompt && (
                                <div className="rounded-lg border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/25 p-3 space-y-1.5">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                                    Contoh Mini HOTS
                                  </div>
                                  <p
                                    dir={
                                      topic.language === 'ar' || hasArabicScript(trap.miniCasePrompt)
                                        ? 'rtl'
                                        : 'ltr'
                                    }
                                    className="font-semibold text-slate-900 dark:text-white leading-relaxed"
                                  >
                                    {formatText(trap.miniCasePrompt)}
                                  </p>
                                  {trap.miniCaseResolution && (
                                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                      <span className="font-bold text-indigo-700 dark:text-indigo-300">
                                        Solusi:{' '}
                                      </span>
                                      {formatText(trap.miniCaseResolution)}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Interactive Comprehension Check Gate */}
              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/35 dark:bg-indigo-950/20 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      <HelpCircle className="h-4 w-4" />
                      <span>Cek Pemahaman Singkat (Syarat Buka Latihan)</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      Jawab benar {checkItems.length} pertanyaan konseptual berikut untuk membuka Tahap 4 (Latihan Tipe Soal).
                    </p>
                  </div>
                  {isLessonCompleted && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Materi Tuntas · Latihan Terbuka</span>
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  {checkItems.map((item, qIdx) => {
                    const selected = checkAnswers[item.id];
                    const isRight = selected === item.correctIndex;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                      >
                        <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                          <span className="text-indigo-600 dark:text-indigo-400 tabular-nums mr-1.5">
                            {qIdx + 1}.
                          </span>
                          {formatText(item.question)}
                        </p>
                        <div className="space-y-2">
                          {item.choices.map((choice, cIdx) => {
                            const isSelected = selected === cIdx;
                            const isCorrectChoice = cIdx === item.correctIndex;
                            let btnStyle =
                              'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400';
                            if (checkSubmitted) {
                              if (isCorrectChoice) {
                                btnStyle =
                                  'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                              } else if (isSelected && !isCorrectChoice) {
                                btnStyle =
                                  'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200';
                              }
                            } else if (isSelected) {
                              btnStyle =
                                'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-100 font-semibold';
                            }
                            return (
                              <button
                                key={cIdx}
                                type="button"
                                disabled={checkSubmitted}
                                onClick={() =>
                                  setCheckAnswers((prev) => ({ ...prev, [item.id]: cIdx }))
                                }
                                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${btnStyle}`}
                              >
                                {formatText(choice)}
                              </button>
                            );
                          })}
                        </div>
                        {checkSubmitted && (
                          <div
                            className={`rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                              isRight
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                                : 'bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                            }`}
                          >
                            <span className="font-bold">
                              {isRight ? 'Benar — ' : 'Belum tepat — '}
                            </span>
                            {formatText(item.explanation)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Check action bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  {!checkSubmitted ? (
                    <>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        Terjawab {Object.keys(checkAnswers).length}/{checkItems.length} pertanyaan
                      </p>
                      <button
                        type="button"
                        disabled={!allCheckAnswered}
                        onClick={handleSubmitComprehensionCheck}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Periksa & Buka Latihan</span>
                      </button>
                    </>
                  ) : checkAllCorrect || isLessonCompleted ? (
                    <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>
                          Materi Selesai! Tahap 4 (Latihan Tipe Soal Ini) sekarang sudah terbuka.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStageSelect('practice')}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
                      >
                        <span>Mulai Latihan Sekarang</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/35 px-4 py-3">
                      <p className="text-xs sm:text-sm font-medium text-amber-900 dark:text-amber-200 tabular-nums">
                        Skor Cek Pemahaman {checkCorrectCount}/{checkItems.length}. Baca penjelasan di atas lalu ulangi agar benar semua untuk membuka latihan.
                      </p>
                      <button
                        type="button"
                        onClick={handleRetryComprehensionCheck}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Coba Lagi</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer nav when already completed previously */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleStageSelect('example')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Kembali ke Contoh</span>
                </button>
                {isLessonCompleted && (
                  <button
                    type="button"
                    onClick={() => handleStageSelect('practice')}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                  >
                    <span>Masuk ke Tahap 4 · Latihan</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* STAGE 4: LATIHAN TERARAH KHUSUS TIPE SOAL YANG SAMA */}
          {/* =============================================================== */}
          {activeStage === 'practice' && isLessonCompleted && (
            <div className="space-y-5">
              {/* Practice Result Summary Banner (after submission) */}
              {practiceSubmitted && lastScorePct !== null && (
                <div
                  className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
                    lastScorePct >= topic.passMinPct
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
                      : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {lastScorePct >= topic.passMinPct ? (
                          <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        )}
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                          {lastScorePct >= topic.passMinPct
                            ? 'Lulus Topik! Nilai Tercatat ke Program Harian'
                            : `Belum Mencapai Target Minimal (${topic.passMinPct}%)`}
                        </h3>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                        Anda menjawab benar {practiceCorrectCount} dari {practiceQuestions.length} soal (
                        <strong className="font-bold">{lastScorePct}%</strong>) · Syarat lulus minimal{' '}
                        {topic.passMinPct}%.
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <div
                        className={`text-3xl font-extrabold ${
                          lastScorePct >= topic.passMinPct
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {lastScorePct}%
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Skor Sesi Ini
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveView(topic.language === 'ja' ? 'dashboard' : 'lang-home')
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
                    >
                      <CalendarDays className="h-3.5 w-3.5" />
                      <span>Kembali ke Program Harian</span>
                    </button>

                    {nextTopic && (
                      <button
                        type="button"
                        onClick={() => onSelectTopic(nextTopic.id, 'concept')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                      >
                        <span>Topik Berikutnya: {nextTopic.code}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleResetPractice}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Ulangi Latihan</span>
                    </button>

                    {canOpenOfficialTopicDrill && (
                      <button
                        type="button"
                        onClick={handleOpenOfficialTopicDrill}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2 text-xs font-bold text-white whitespace-nowrap cursor-pointer"
                      >
                        <Target className="h-3.5 w-3.5" />
                        <span>Drill Format Resmi AI</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openAiTopicPractice()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white px-4 py-2 text-xs font-bold text-white dark:text-slate-900 hover:opacity-90 whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Buat 5 Soal AI Cepat</span>
                    </button>

                    {topic.practice.drillVariantId && (
                      <button
                        type="button"
                        onClick={() =>
                          openExamHubWithIntent(
                            {
                              tab: 'drilling',
                              variantId: topic.practice.drillVariantId,
                              drillSectionId: topic.practice.drillSectionId,
                              drillSubTypeId: topic.practice.drillSubTypeId,
                            },
                            topic.language
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 whitespace-nowrap"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        <span>Drilling Tambahan di Pusat Ujian</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Practice Container */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Tahap 4 dari 4 · Latihan Terarah Tipe Soal yang Sama
                    </p>
                    <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      Latihan Penguasaan {topic.code} ({practiceQuestions.length} Soal)
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {topic.practice.instructions}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {canOpenOfficialTopicDrill && (
                      <button
                        type="button"
                        onClick={handleOpenOfficialTopicDrill}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap cursor-pointer"
                      >
                        <Target className="h-3.5 w-3.5" />
                        <span>Drill Topik AI</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openAiTopicPractice()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white px-3.5 py-2 text-xs font-bold text-white dark:text-slate-900 hover:opacity-90 whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Buat 5 Soal AI Cepat</span>
                    </button>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      Terjawab {Object.keys(practiceAnswers).length}/{practiceQuestions.length}
                    </div>
                  </div>
                </div>

                {/* Compact Pre-Vocab Reference before Practice */}
                <PreVocabBriefPanel
                  entries={preVocabEntries}
                  language={topic.language}
                  showHarakat={showHarakat}
                  defaultOpen={false}
                  subtitle="Buka cepat daftar kosakata kunci topik ini bila butuh penyegaran arti sebelum mengerjakan soal."
                />

                {/* Practice Questions List */}
                <div className="space-y-6">
                  {practiceQuestions.map((q, qIdx) => {
                    const selected = practiceAnswers[q.id];
                    const isRight = selected === q.correctIndex;
                    const showTranscript = Boolean(revealedTranscripts[q.id]);
                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 tabular-nums">
                            Soal {qIdx + 1} dari {practiceQuestions.length}
                          </span>
                          {practiceSubmitted && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-bold ${
                                isRight
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-rose-700 dark:text-rose-400'
                              }`}
                            >
                              {isRight ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4" />
                                  <span>Benar</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4" />
                                  <span>Salah</span>
                                </>
                              )}
                            </span>
                          )}
                        </div>

                        {/* Dialogue Audio (Listening Practice) */}
                        {q.dialogueLines && q.dialogueLines.length > 0 && (
                          <div className="space-y-2.5">
                            {renderAudioControlBar(
                              `prac-${topic.id}-${q.id}`,
                              q.dialogueLines,
                              `Audio Soal ${qIdx + 1}`
                            )}
                            {practiceSubmitted && (
                              <div className="space-y-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedTranscripts((prev) => ({
                                      ...prev,
                                      [q.id]: !prev[q.id],
                                    }))
                                  }
                                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                                >
                                  {showTranscript ? 'Sembunyikan Transkrip' : 'Lihat Transkrip Audio'}
                                </button>
                                {showTranscript && (
                                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-2.5">
                                    {q.dialogueLines.map((line, lIdx) => (
                                      <div key={lIdx} className="space-y-1">
                                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                          {formatText(line.speaker)}:
                                        </span>
                                        <InteractiveGlossaryText
                                          text={line.text}
                                          language={topic.language}
                                          showHarakat={showHarakat}
                                          extraEntries={topicExtraGlossary}
                                          className="text-slate-800 dark:text-slate-200"
                                        />
                                        {line.translationId && (
                                          <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                                            Artinya: {line.translationId}
                                          </p>
                                        )}
                                      </div>
                                    ))}
                                    <SentenceBreakdownPanel
                                      text={q.dialogueLines.map((l) => l.text).join('\n')}
                                      translationId={q.dialogueLines
                                        .map((l) => l.translationId ?? '')
                                        .filter(Boolean)
                                        .join(' ')}
                                      language={topic.language}
                                      showHarakat={showHarakat}
                                      extraEntries={topicExtraGlossary}
                                    />
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Passage / Sentence Stimulus */}
                        {q.stimulusText && (
                          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2.5">
                            <InteractiveGlossaryText
                              text={q.stimulusText}
                              language={topic.language}
                              showHarakat={showHarakat}
                              extraEntries={topicExtraGlossary}
                              className="text-slate-900 dark:text-slate-100 whitespace-pre-line"
                              showHintFooter={qIdx === 0}
                            />
                            {practiceSubmitted && (
                              <SentenceBreakdownPanel
                                text={q.stimulusText}
                                language={topic.language}
                                showHarakat={showHarakat}
                                extraEntries={topicExtraGlossary}
                              />
                            )}
                          </div>
                        )}

                        {/* Prompt */}
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {renderArabicCapableBlock(q.prompt)}
                        </div>

                        {/* Choices */}
                        <div className="space-y-2">
                          {q.choices.map((choice, cIdx) => {
                            const isSelected = selected === cIdx;
                            const isCorrectChoice = cIdx === q.correctIndex;
                            let choiceStyle =
                              'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400';
                            if (practiceSubmitted) {
                              if (isCorrectChoice) {
                                choiceStyle =
                                  'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-semibold';
                              } else if (isSelected && !isCorrectChoice) {
                                choiceStyle =
                                  'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200';
                              }
                            } else if (isSelected) {
                              choiceStyle =
                                'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-100 font-semibold';
                            }
                            return (
                              <button
                                key={cIdx}
                                type="button"
                                disabled={practiceSubmitted}
                                onClick={() =>
                                  setPracticeAnswers((prev) => ({ ...prev, [q.id]: cIdx }))
                                }
                                dir={topic.language === 'ar' || hasArabicScript(choice) ? 'rtl' : 'ltr'}
                                className={`w-full rounded-xl border px-4 py-3 text-sm transition-colors ${
                                  topic.language === 'ar' || hasArabicScript(choice)
                                    ? 'font-arabic text-base text-right'
                                    : 'text-left'
                                } ${choiceStyle}`}
                              >
                                {formatText(choice)}
                              </button>
                            );
                          })}
                        </div>

                        {/* Explanation after submission */}
                        {practiceSubmitted && (
                          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
                            <div>
                              <span className="font-bold text-indigo-700 dark:text-indigo-400">
                                Pembahasan:{' '}
                              </span>
                              {formatText(q.explanationId)}
                            </div>
                            {q.rubricChecklist && q.rubricChecklist.length > 0 && (
                              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                                  Checklist Rubrik Penguji:
                                </p>
                                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                                  {q.rubricChecklist.map((item, rIdx) => (
                                    <li key={rIdx} className="flex items-center gap-1.5">
                                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Submit Practice Footer */}
                {!practiceSubmitted && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {allPracticeAnswered
                        ? 'Semua soal sudah terjawab. Klik kumpulkan untuk melihat nilai dan pembahasan lengkap.'
                        : 'Jawab seluruh soal di atas untuk menilai penguasaan topik ini.'}
                    </p>
                    <button
                      type="button"
                      disabled={!allPracticeAnswered}
                      onClick={handleSubmitPractice}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Kumpulkan & Nilai Latihan</span>
                    </button>
                  </div>
                )}

                {topic.isProductive && (
                  <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-indigo-800 dark:text-indigo-300">
                        Siap Menulis / Berbicara Penuh?
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        Buka Arsip Studio Produktif untuk praktik menulis esai penuh atau merekam speaking dengan rubrik penilaian.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenArchive}
                      className="rounded-lg border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 whitespace-nowrap"
                    >
                      Buka Studio Praktik Penuh
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* PERSISTENT DESKTOP PROGRESS RAIL (~32%) */}
        <aside className="hidden lg:block sticky top-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Alur Belajar Topik
              </h3>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {STAGE_META.filter((s) => isStageDone(s.id)).length}/4
              </span>
            </div>

            <div className="space-y-1.5">
              {STAGE_META.map((stage) => {
                const locked = stage.id === 'practice' && !isLessonCompleted;
                const active = activeStage === stage.id;
                const done = isStageDone(stage.id);
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => handleStageSelect(stage.id)}
                    className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/50'
                        : locked
                        ? 'border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 opacity-75'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          active
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : locked
                            ? 'text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {stage.stepNum}. {stage.shortTitle}
                      </span>
                      {locked ? (
                        <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      ) : done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {locked
                        ? 'Terkunci hingga Cek Pemahaman Tahap 3 tuntas.'
                        : stage.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mastery Summary Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Status Penguasaan
            </h3>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between">
                <span>Materi & Cek</span>
                <span
                  className={`font-semibold ${
                    isLessonCompleted
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isLessonCompleted ? 'Tuntas' : 'Belum'}
                </span>
              </div>
              <div className="flex items-center justify-between tabular-nums">
                <span>Nilai Latihan Terbaik</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {progress?.bestPracticePct !== null && progress?.bestPracticePct !== undefined
                    ? `${progress.bestPracticePct}%`
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between tabular-nums">
                <span>Target Lulus</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  ≥ {topic.passMinPct}%
                </span>
              </div>
              <div className="flex items-center justify-between tabular-nums">
                <span>Percobaan Latihan</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {progress?.practiceAttempts ?? 0}×
                </span>
              </div>
            </div>
          </div>

          {/* Saved Glossary Words Quick Review Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Catatan Kata Tersimpan
              </h3>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {savedGlossaryForLang.length}
              </span>
            </div>
            {savedGlossaryForLang.length === 0 ? (
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Klik kata bergaris titik-titik pada wacana atau tombol Simpan di Pra-Kosakata untuk mengumpulkan kosakata sulit Anda di sini.
              </p>
            ) : (
              <div className="max-h-56 space-y-2 overflow-y-auto pr-0.5">
                {savedGlossaryForLang.slice(0, 12).map((w) => (
                  <div
                    key={w.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <div
                        dir={topic.language === 'ar' ? 'rtl' : 'ltr'}
                        className={`font-bold text-slate-900 dark:text-white ${
                          topic.language === 'ar' ? 'font-arabic text-sm' : 'text-xs'
                        }`}
                      >
                        {w.term}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                        {w.meaningId}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(w.term, getDefaultAudioLang(topic.language), 0.88)}
                      aria-label={`Putar ${w.term}`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-indigo-100 hover:text-indigo-700 dark:hover:bg-indigo-950"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      <AiTopicPracticeModal
        target={aiTopicTarget}
        onClose={() => setAiTopicTarget(null)}
      />
    </div>
  );
};
