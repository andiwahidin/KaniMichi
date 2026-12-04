import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  HelpCircle,
  Loader2,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getExamVariantMeta,
  isQuestionAnswerCorrect,
  loadAllPackagesForVariant,
} from '../data/examPackageLoader';
import {
  arGrammarLoader,
  arVocabLoader,
  enGrammarLoader,
  enVocabLoader,
  koGrammarLoader,
  koVocabLoader,
} from '../data/langPackLoader';
import type { ExamVariantId, FullExamPackage } from '../types/examPackage';
import type { LangGrammarItem, LangVocabItem } from '../types/language';
import { formatArabicDisplay } from '../utils/arabic';
import { speakText, stopSpeech } from '../utils/audio';
import { buildExamDialogueCues } from '../utils/examAudioProfile';
import {
  type HybridDialoguePlaybackHandle,
  playHybridDialogue,
  stopHybridDialogue,
} from '../utils/hybridDialoguePlayer';
import {
  buildContextualClozeItems,
  buildExamTrapItems,
  type ContextualClozeItem,
  type ExamTrapCategoryId,
  type ExamTrapQuestionItem,
} from '../utils/readinessGenerators';
import { openAiTutorWithPrompt } from './AiTutorDrawer';

interface ActiveComprehensionLabProps {
  variantId: ExamVariantId;
  initialMode?: 'cloze' | 'trap';
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const ActiveComprehensionLab: React.FC<ActiveComprehensionLabProps> = ({
  variantId,
  initialMode = 'cloze',
}) => {
  const { state, dataset, recordActiveLabSession } = useApp();
  const variantMeta = getExamVariantMeta(variantId);
  const language = variantMeta.language;
  const isArabic = language === 'ar';
  const isJapanese = language === 'ja';
  const defaultEnLocale = state.settings.englishAccent ?? 'en-US';
  const voiceEngine = state.settings.listeningVoiceEngine ?? 'neural-free';

  const [mode, setMode] = useState<'cloze' | 'trap'>(initialMode);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Loaded offline banks
  const [packages, setPackages] = useState<FullExamPackage[]>([]);
  const [enVocab, setEnVocab] = useState<LangVocabItem[]>([]);
  const [enGrammar, setEnGrammar] = useState<LangGrammarItem[]>([]);
  const [arVocab, setArVocab] = useState<LangVocabItem[]>([]);
  const [arGrammar, setArGrammar] = useState<LangGrammarItem[]>([]);
  const [koVocab, setKoVocab] = useState<LangVocabItem[]>([]);
  const [koGrammar, setKoGrammar] = useState<LangGrammarItem[]>([]);

  // Mode A (Cloze) state
  const [clozeItems, setClozeItems] = useState<ContextualClozeItem[]>([]);
  const [clozeIdx, setClozeIdx] = useState(0);
  const [clozeChosen, setClozeChosen] = useState<number | null>(null);
  const [showClozeHint, setShowClozeHint] = useState(false);
  const [clozeCorrectCount, setClozeCorrectCount] = useState(0);
  const [clozeWrongItems, setClozeWrongItems] = useState<ContextualClozeItem[]>([]);
  const [clozeDone, setClozeDone] = useState(false);
  const [clozeStartTs, setClozeStartTs] = useState(Date.now());

  // Mode B (Exam Trap Lab) state
  const [trapCategory, setTrapCategory] = useState<ExamTrapCategoryId>('all');
  const [trapItems, setTrapItems] = useState<ExamTrapQuestionItem[]>([]);
  const [trapIdx, setTrapIdx] = useState(0);
  const [trapChosen, setTrapChosen] = useState<number | null>(null);
  const [trapOutcomes, setTrapOutcomes] = useState<
    {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  >([]);
  const [trapDone, setTrapDone] = useState(false);
  const [trapStartTs, setTrapStartTs] = useState(Date.now());
  const [trapItemStartTs, setTrapItemStartTs] = useState(Date.now());

  // Shared helpers
  const [showHarakat, setShowHarakat] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const playbackRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const stopAudio = useCallback(() => {
    if (playbackRef.current) {
      playbackRef.current.cancel();
      playbackRef.current = null;
    }
    stopHybridDialogue();
    stopSpeech();
    setIsPlayingAudio(false);
    setIsLoadingAudio(false);
  }, []);

  useEffect(() => () => stopAudio(), [stopAudio]);

  // Load offline resources for active variant & language
  useEffect(() => {
    let active = true;
    stopAudio();
    setLoading(true);
    setLoadError(null);

    const tasks: Promise<void>[] = [
      loadAllPackagesForVariant(variantId).then((pkgs) => {
        if (active) setPackages(pkgs);
      }),
    ];

    if (language === 'en') {
      tasks.push(
        enVocabLoader.loadAll().then((items) => {
          if (active) setEnVocab(items);
        }),
        enGrammarLoader.loadAll().then((items) => {
          if (active) setEnGrammar(items);
        })
      );
    } else if (language === 'ar') {
      tasks.push(
        arVocabLoader.loadAll().then((items) => {
          if (active) setArVocab(items);
        }),
        arGrammarLoader.loadAll().then((items) => {
          if (active) setArGrammar(items);
        })
      );
    } else if (language === 'ko') {
      tasks.push(
        koVocabLoader.loadAll().then((items) => {
          if (active) setKoVocab(items);
        }),
        koGrammarLoader.loadAll().then((items) => {
          if (active) setKoGrammar(items);
        })
      );
    }

    Promise.all(tasks)
      .then(() => {
        if (active) setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat materi lab aktif.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [variantId, language, stopAudio]);

  const startFreshCloze = useCallback(
    (customItems?: ContextualClozeItem[]) => {
      stopAudio();
      const built =
        customItems ??
        buildContextualClozeItems({
          language,
          variantId,
          dataset,
          enVocab,
          enGrammar,
          arVocab,
          arGrammar,
          koVocab,
          koGrammar,
          packages,
          englishAccent: defaultEnLocale,
          count: 8,
        });
      setClozeItems(built);
      setClozeIdx(0);
      setClozeChosen(null);
      setShowClozeHint(false);
      setClozeCorrectCount(0);
      setClozeWrongItems([]);
      setClozeDone(false);
      setClozeStartTs(Date.now());
    },
    [language, variantId, dataset, enVocab, enGrammar, arVocab, arGrammar, koVocab, koGrammar, packages, defaultEnLocale, stopAudio]
  );

  const startFreshTrap = useCallback(
    (category: ExamTrapCategoryId = trapCategory) => {
      stopAudio();
      const wrongIds = state.examWrongQuestionIds?.[variantId] ?? [];
      const built = buildExamTrapItems(variantId, packages, wrongIds, category, 8);
      setTrapItems(built);
      setTrapIdx(0);
      setTrapChosen(null);
      setTrapOutcomes([]);
      setTrapDone(false);
      setShowTranscript(false);
      const now = Date.now();
      setTrapStartTs(now);
      setTrapItemStartTs(now);
    },
    [variantId, packages, state.examWrongQuestionIds, trapCategory, stopAudio]
  );

  // Initialize sessions once data finishes loading
  useEffect(() => {
    if (loading || loadError) return;
    startFreshCloze();
    startFreshTrap('all');
    setTrapCategory('all');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, variantId]);

  const wrongQueueCount = (state.examWrongQuestionIds?.[variantId] ?? []).length;

  const trapFilterOptions = useMemo(() => {
    const opts: { id: ExamTrapCategoryId; label: string }[] = [
      { id: 'all', label: 'Semua Jebakan' },
    ];
    if (wrongQueueCount > 0) {
      opts.push({ id: 'wrong-queue', label: `Soal Salah Saya (${wrongQueueCount})` });
    }
    if (language === 'ja') {
      opts.push({ id: 'star-order', label: 'Susun Kalimat ★' });
    } else if (variantId === 'toefl-itp' || variantId === 'toafl') {
      opts.push({ id: 'error-id', label: 'Deteksi Kesalahan (Error ID)' });
    } else if (variantId === 'ielts') {
      opts.push({ id: 'tfng', label: 'True / False / Not Given' });
    }
    opts.push({ id: 'context-distractor', label: 'Konteks & Pengecoh' });
    return opts;
  }, [language, variantId, wrongQueueCount]);

  const renderText = (text: string) => (isArabic ? formatArabicDisplay(text, showHarakat) : text);

  // ── MODE A HANDLERS ──
  const activeCloze = clozeItems[clozeIdx] ?? null;

  const handleAnswerCloze = (choiceIdx: number) => {
    if (!activeCloze || clozeChosen !== null) return;
    setClozeChosen(choiceIdx);
    const isCorrect = choiceIdx === activeCloze.correctIndex;
    if (isCorrect) {
      setClozeCorrectCount((c) => c + 1);
    } else {
      setClozeWrongItems((prev) => [...prev, activeCloze]);
    }
  };

  const handleNextCloze = () => {
    stopAudio();
    if (clozeIdx + 1 < clozeItems.length) {
      setClozeIdx((i) => i + 1);
      setClozeChosen(null);
      setShowClozeHint(false);
      return;
    }
    const elapsedSec = Math.max(1, Math.round((Date.now() - clozeStartTs) / 1000));
    const total = clozeItems.length;
    recordActiveLabSession({
      id: `lab-cloze-${variantId}-${Date.now()}`,
      mode: 'cloze',
      variantId,
      language,
      categoryLabel: 'Lengkapi Kalimat Kontekstual',
      total,
      correct: clozeCorrectCount,
      accuracyPct: Math.round((clozeCorrectCount / Math.max(1, total)) * 100),
      elapsedSec,
      retriedFixedCount: 0,
      completedAt: Date.now(),
    });
    setClozeDone(true);
  };

  const handleSpeakCloze = (text: string, lang: string) => {
    stopAudio();
    setIsPlayingAudio(true);
    speakText(text, lang, 0.92, 'narrator', () => {
      setIsPlayingAudio(false);
    });
  };

  // ── MODE B HANDLERS ──
  const activeTrap = trapItems[trapIdx] ?? null;

  const handleAnswerTrap = (choiceIdx: number) => {
    if (!activeTrap || trapChosen !== null) return;
    setTrapChosen(choiceIdx);
    const isCorrect = isQuestionAnswerCorrect(activeTrap.question, choiceIdx);
    const timeSec = Math.max(1, Math.round((Date.now() - trapItemStartTs) / 1000));
    setTrapOutcomes((prev) => [
      ...prev,
      {
        questionId: activeTrap.id,
        sectionId: activeTrap.sectionId,
        sectionTitle: activeTrap.sectionTitle,
        subTypeId: activeTrap.question.subTypeId,
        subTypeLabel: activeTrap.question.subTypeLabel,
        correct: isCorrect,
        timeSec,
      },
    ]);
  };

  const handleNextTrap = () => {
    stopAudio();
    setShowTranscript(false);
    if (trapIdx + 1 < trapItems.length) {
      setTrapIdx((i) => i + 1);
      setTrapChosen(null);
      setTrapItemStartTs(Date.now());
      return;
    }
    const elapsedSec = Math.max(1, Math.round((Date.now() - trapStartTs) / 1000));
    const correctCount = trapOutcomes.filter((o) => o.correct).length;
    const total = trapItems.length;
    recordActiveLabSession(
      {
        id: `lab-trap-${variantId}-${Date.now()}`,
        mode: 'trap',
        variantId,
        language,
        categoryLabel: trapFilterOptions.find((f) => f.id === trapCategory)?.label ?? 'Jebakan Soal',
        total,
        correct: correctCount,
        accuracyPct: Math.round((correctCount / Math.max(1, total)) * 100),
        elapsedSec,
        retriedFixedCount: trapOutcomes.filter((o) => o.correct).length,
        completedAt: Date.now(),
      },
      trapOutcomes
    );
    setTrapDone(true);
  };

  const handlePlayTrapAudio = async () => {
    if (!activeTrap?.stimulus?.audioLines?.length) return;
    if (isPlayingAudio || isLoadingAudio) {
      stopAudio();
      return;
    }
    setIsLoadingAudio(true);
    setIsPlayingAudio(true);
    const trapFallbackLocale =
      language === 'ja'
        ? 'ja-JP'
        : language === 'ar'
        ? 'ar-SA'
        : language === 'ko'
        ? 'ko-KR'
        : defaultEnLocale;
    const { cues, resolvedLocale, effectiveRate } = buildExamDialogueCues(
      activeTrap.stimulus,
      variantId,
      activeTrap.question.subTypeId,
      trapFallbackLocale
    );
    const handle = playHybridDialogue(cues, {
      defaultLang: resolvedLocale,
      rate: effectiveRate,
      engine: voiceEngine,
      onLoadingChange: (l: boolean) => setIsLoadingAudio(l),
      onComplete: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        playbackRef.current = null;
      },
      onError: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        playbackRef.current = null;
      },
    });
    playbackRef.current = handle;
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 flex items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm font-medium">Menyiapkan Lab Pemahaman Aktif ({variantMeta.label})...</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 text-sm text-rose-700 dark:text-rose-300">
        {loadError}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 self-start">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setMode('cloze');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
              mode === 'cloze'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            Lengkapi Kalimat Kontekstual
          </button>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setMode('trap');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
              mode === 'trap'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Pemburu Jebakan Soal
          </button>
        </div>

        {isArabic && (
          <button
            type="button"
            onClick={() => setShowHarakat((v) => !v)}
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline self-start sm:self-auto cursor-pointer"
          >
            {showHarakat ? 'Sembunyikan Harakat' : 'Tampilkan Harakat'}
          </button>
        )}
      </div>

      {/* ═══════════════ MODE A: CONTEXTUAL CLOZE ═══════════════ */}
      {mode === 'cloze' && (
        <>
          {clozeDone ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Sesi Lengkapi Kalimat Selesai
                </div>
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  Akurasi Konteks:{' '}
                  <span className="font-mono-num tabular-nums">
                    {Math.round((clozeCorrectCount / Math.max(1, clozeItems.length)) * 100)}%
                  </span>
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Anda menjawab benar {clozeCorrectCount} dari {clozeItems.length} kalimat aktif. Misi harian Lab Kalimat telah otomatis dicatat.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {clozeWrongItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => startFreshCloze(clozeWrongItems)}
                    className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Ulangi Soal Salah ({clozeWrongItems.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startFreshCloze()}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition cursor-pointer"
                >
                  Sesi Kalimat Baru (8 Soal)
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : activeCloze ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              {/* Top Meta & Progress */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Kalimat{' '}
                    <span className="font-mono-num tabular-nums">
                      {clozeIdx + 1}/{clozeItems.length}
                    </span>{' '}
                    · {activeCloze.sourceLabel}
                  </span>
                  <span className="font-mono-num tabular-nums">
                    Benar: {clozeCorrectCount}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-600 dark:bg-sky-400 rounded-full transition-all"
                    style={{ width: `${Math.round(((clozeIdx + 1) / clozeItems.length) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Sentence Display */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-5 space-y-3">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Pilih kata atau frasa yang paling tepat melengkapi konteks kalimat berikut:
                </div>
                <p
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`text-lg font-semibold text-slate-900 dark:text-white leading-relaxed ${
                    isArabic ? 'font-ar text-xl leading-loose' : isJapanese ? 'font-jp text-xl' : ''
                  }`}
                >
                  {renderText(
                    clozeChosen !== null ? activeCloze.fullSentence : activeCloze.promptWithBlank
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {clozeChosen === null && (
                    <button
                      type="button"
                      onClick={() => setShowClozeHint((v) => !v)}
                      className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {showClozeHint ? 'Sembunyikan Petunjuk Konteks' : 'Petunjuk Konteks'}
                    </button>
                  )}
                  {clozeChosen !== null && (
                    <button
                      type="button"
                      onClick={() => handleSpeakCloze(activeCloze.audioText, activeCloze.audioLang)}
                      className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {isPlayingAudio ? 'Memutar...' : 'Dengarkan Kalimat Utuh'}
                    </button>
                  )}
                </div>

                {showClozeHint && clozeChosen === null && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
                    {activeCloze.contextHint}
                  </div>
                )}
              </div>

              {/* 4 Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeCloze.choices.map((choice, idx) => {
                  const isAnswered = clozeChosen !== null;
                  const isCorrect = idx === activeCloze.correctIndex;
                  const isPicked = idx === clozeChosen;

                  let style =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 text-slate-800 dark:text-slate-100';
                  if (isAnswered) {
                    if (isCorrect) {
                      style =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                    } else if (isPicked) {
                      style =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                    } else {
                      style =
                        'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleAnswerCloze(idx)}
                      className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${style}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                        {CHOICE_LETTERS[idx]}
                      </span>
                      <span
                        dir={isArabic ? 'rtl' : 'ltr'}
                        className={`flex-1 font-medium ${
                          isArabic ? 'font-ar text-base text-right' : isJapanese ? 'font-jp text-base' : 'text-sm'
                        }`}
                      >
                        {renderText(choice)}
                      </span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {isAnswered && isPicked && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Post-Answer Context Breakdown */}
              {clozeChosen !== null && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        clozeChosen === activeCloze.correctIndex
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {clozeChosen === activeCloze.correctIndex ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      {clozeChosen === activeCloze.correctIndex
                        ? 'Tepat! Pemahaman konteks Anda sesuai.'
                        : `Kurang tepat · Jawaban benar: ${renderText(activeCloze.targetTerm)}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => openAiTutorWithPrompt(activeCloze.aiDeepDivePrompt, language)}
                      className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Bedah Nuansa dengan Tutor AI
                    </button>
                  </div>

                  <p className="text-sm text-slate-800 dark:text-slate-100">
                    <span className="font-semibold">Arti Kalimat:</span> {activeCloze.translationId}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeCloze.explanationId}
                  </p>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextCloze}
                      className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                    >
                      {clozeIdx + 1 < clozeItems.length ? 'Kalimat Berikutnya' : 'Selesaikan Sesi'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-sm text-slate-500">
              Materi lengkapi kalimat belum tersedia untuk varian ini.
            </div>
          )}
        </>
      )}

      {/* ═══════════════ MODE B: EXAM TRAP & DISTRACTOR CONTRAST LAB ═══════════════ */}
      {mode === 'trap' && (
        <div className="space-y-4">
          {/* Trap Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {trapFilterOptions.map((opt) => {
              const active = trapCategory === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTrapCategory(opt.id);
                    startFreshTrap(opt.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {trapDone ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Sesi Pemburu Jebakan Selesai
                </div>
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  Ketahanan Jebakan:{' '}
                  <span className="font-mono-num tabular-nums">
                    {Math.round(
                      (trapOutcomes.filter((o) => o.correct).length / Math.max(1, trapItems.length)) * 100
                    )}
                    %
                  </span>
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Berhasil menaklukkan {trapOutcomes.filter((o) => o.correct).length} dari {trapItems.length} soal jebakan {variantMeta.label}. Soal salah yang berhasil Anda jawab benar telah otomatis dibersihkan dari antrean kelemahan!
                </p>
              </div>
              <button
                type="button"
                onClick={() => startFreshTrap(trapCategory)}
                className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Latih Paket Jebakan Baru
              </button>
            </div>
          ) : activeTrap ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              {/* Top Meta */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Soal{' '}
                    <span className="font-mono-num tabular-nums">
                      {trapIdx + 1}/{trapItems.length}
                    </span>{' '}
                    · {activeTrap.trapCategoryLabel} · {activeTrap.question.subTypeLabel}
                  </span>
                  {activeTrap.isFromWrongQueue && (
                    <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                      Pernah Salah Sebelumnya
                    </span>
                  )}
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-600 dark:bg-rose-400 rounded-full transition-all"
                    style={{ width: `${Math.round(((trapIdx + 1) / trapItems.length) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Stimulus if Reading/Listening */}
              {activeTrap.stimulus && (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {activeTrap.stimulus.audioLines?.length ? 'Audio Soal' : activeTrap.stimulus.title}
                    </span>
                    {activeTrap.stimulus.audioLines?.length && (
                      <button
                        type="button"
                        onClick={() => setShowTranscript((v) => !v)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {showTranscript ? 'Tutup Transkrip' : 'Lihat Transkrip'}
                      </button>
                    )}
                  </div>

                  {activeTrap.stimulus.audioLines?.length && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handlePlayTrapAudio}
                        className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {isLoadingAudio ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isPlayingAudio ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                        {isPlayingAudio ? 'Hentikan' : 'Putar Audio'}
                      </button>
                      <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                        <Headphones className="w-3.5 h-3.5" />
                        {activeTrap.sectionTitle}
                      </span>
                    </div>
                  )}

                  {activeTrap.stimulus.audioLines?.length && showTranscript && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5 text-sm">
                      {activeTrap.stimulus.audioLines.map((line, i) => (
                        <p key={i} dir={isArabic ? 'rtl' : 'ltr'} className="text-slate-700 dark:text-slate-200">
                          <span className="font-semibold text-slate-500 mr-1.5">{line.speaker}:</span>
                          {renderText(line.text)}
                        </p>
                      ))}
                    </div>
                  )}

                  {activeTrap.stimulus.paragraphs && activeTrap.stimulus.paragraphs.length > 0 && (
                    <div
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`space-y-2 max-h-52 overflow-y-auto pr-1 text-sm text-slate-800 dark:text-slate-200 leading-relaxed ${
                        isArabic ? 'font-ar text-base leading-loose' : isJapanese ? 'font-jp' : ''
                      }`}
                    >
                      {activeTrap.stimulus.paragraphs.map((p, i) => (
                        <p key={i}>{renderText(p)}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Prompt + Error-ID / Star-Order */}
              <div className="space-y-3">
                <p
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`text-base font-semibold text-slate-900 dark:text-white leading-relaxed ${
                    isArabic ? 'font-ar text-lg leading-loose' : isJapanese ? 'font-jp' : ''
                  }`}
                >
                  {renderText(activeTrap.question.prompt)}
                </p>

                {activeTrap.question.errorSentenceParts && (
                  <div
                    dir={isArabic ? 'rtl' : 'ltr'}
                    className={`p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-base leading-loose text-slate-900 dark:text-slate-100 ${
                      isArabic ? 'font-ar text-lg' : ''
                    }`}
                  >
                    {activeTrap.question.errorSentenceParts.map((part, i) =>
                      part.segment ? (
                        <span key={i} className="inline-flex items-baseline mx-1">
                          <span className="underline decoration-2 decoration-rose-500 underline-offset-4 font-semibold">
                            {renderText(part.text)}
                          </span>
                          <span className="ml-1 text-[11px] font-bold text-rose-700 dark:text-rose-400">
                            ({part.segment})
                          </span>
                        </span>
                      ) : (
                        <span key={i}>{renderText(part.text)}</span>
                      )
                    )}
                  </div>
                )}

                {activeTrap.question.starTemplate && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 font-jp text-base text-slate-900 dark:text-slate-100 flex flex-wrap items-center gap-2">
                    <span>{activeTrap.question.starTemplate.before}</span>
                    {[0, 1, 2, 3].map((slot) => (
                      <span
                        key={slot}
                        className={`inline-flex items-center justify-center min-w-10 px-2 py-0.5 rounded border text-sm font-bold ${
                          slot === activeTrap.question.starTemplate?.starSlotIndex
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                            : 'border-slate-300 dark:border-slate-600 text-slate-400'
                        }`}
                      >
                        {slot === activeTrap.question.starTemplate?.starSlotIndex ? '★' : '＿'}
                      </span>
                    ))}
                    <span>{activeTrap.question.starTemplate.after}</span>
                  </div>
                )}
              </div>

              {/* Choices */}
              <div className="grid grid-cols-1 gap-2.5">
                {activeTrap.question.choices.map((choice, idx) => {
                  const isAnswered = trapChosen !== null;
                  const isCorrect = idx === activeTrap.question.answerIndex;
                  const isPicked = idx === trapChosen;

                  let style =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 text-slate-800 dark:text-slate-100';
                  if (isAnswered) {
                    if (isCorrect) {
                      style =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                    } else if (isPicked) {
                      style =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                    } else {
                      style =
                        'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleAnswerTrap(idx)}
                      className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${style}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                        {CHOICE_LETTERS[idx]}
                      </span>
                      <span
                        dir={isArabic ? 'rtl' : 'ltr'}
                        className={`flex-1 text-sm leading-relaxed ${
                          isArabic ? 'font-ar text-base text-right' : isJapanese ? 'font-jp' : ''
                        }`}
                      >
                        {renderText(choice)}
                      </span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {isAnswered && isPicked && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* KARTU BEDAH KONTRAS (Post-Answer) */}
              {trapChosen !== null && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      {trapChosen === activeTrap.question.answerIndex ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      )}
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        Kartu Bedah Kontras ·{' '}
                        {trapChosen === activeTrap.question.answerIndex
                          ? 'Anda Lolos dari Jebakan'
                          : `Kunci Benar: ${CHOICE_LETTERS[activeTrap.question.answerIndex]}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openAiTutorWithPrompt(activeTrap.aiDeepDivePrompt, language)}
                      className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Bedah Mendalam dengan Tutor AI
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                    <div className="space-y-1.5">
                      <div className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider text-[11px]">
                        1. Mengapa Jawaban Benar Tepat
                      </div>
                      <p className="text-slate-700 dark:text-slate-200">
                        {activeTrap.question.explanationId}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider text-[11px]">
                        2. Pola Jebakan Pengecoh
                      </div>
                      <p className="text-slate-700 dark:text-slate-200">
                        {activeTrap.trapMechanismId}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Checklist Anti-Jebakan Saat Ujian
                    </div>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                      {activeTrap.contrastChecklist.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleNextTrap}
                      className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                    >
                      {trapIdx + 1 < trapItems.length ? 'Soal Jebakan Berikutnya' : 'Selesaikan Sesi'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-sm text-slate-500 dark:text-slate-400">
              Tidak ada soal jebakan untuk filter yang dipilih. Pilih kategori lain di atas.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
