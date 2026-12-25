import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { loadFoundationPack } from '../data/foundation';
import type {
  FoundationGrammarUnit,
  FoundationPackData,
  UsageScope,
} from '../types/foundation';
import type { SupportedLanguageId } from '../types/language';
import { formatArabicDisplay } from '../utils/arabic';
import { speakText, stopSpeech } from '../utils/audio';
import {
  formatDualLabelLine,
  isTokenSequenceEqual,
  USAGE_SCOPE_LABEL,
} from '../utils/dualLabel';

type LabMode = 'assemble' | 'fill' | 'fix';

interface SentenceBuilderLabProps {
  language?: SupportedLanguageId;
  /** Optional embed mode when shown inside Grammar hub */
  embedded?: boolean;
}

const LANG_META: Record<
  SupportedLanguageId,
  {
    name: string;
    accentBg: string;
    accentText: string;
    accentBorder: string;
    accentSoft: string;
    ttsLocale: string;
    fullArchiveView: 'grammar' | 'lang-grammar';
    fullVocabView: 'vocabulary' | 'lang-vocab';
  }
> = {
  ja: {
    name: 'Bahasa Jepang',
    accentBg: 'bg-[#E11D48] hover:bg-[#BE123C]',
    accentText: 'text-[#E11D48] dark:text-rose-400',
    accentBorder: 'border-[#E11D48] dark:border-rose-400',
    accentSoft: 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200',
    ttsLocale: 'ja-JP',
    fullArchiveView: 'grammar',
    fullVocabView: 'vocabulary',
  },
  en: {
    name: 'Bahasa Inggris',
    accentBg: 'bg-[#2563EB] hover:bg-[#1D4ED8]',
    accentText: 'text-[#2563EB] dark:text-blue-400',
    accentBorder: 'border-[#2563EB] dark:border-blue-400',
    accentSoft: 'bg-blue-50 dark:bg-blue-950/35 text-blue-900 dark:text-blue-200',
    ttsLocale: 'en-US',
    fullArchiveView: 'lang-grammar',
    fullVocabView: 'lang-vocab',
  },
  ar: {
    name: 'Bahasa Arab',
    accentBg: 'bg-[#059669] hover:bg-[#047857]',
    accentText: 'text-[#059669] dark:text-emerald-400',
    accentBorder: 'border-[#059669] dark:border-emerald-400',
    accentSoft: 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200',
    ttsLocale: 'ar-SA',
    fullArchiveView: 'lang-grammar',
    fullVocabView: 'lang-vocab',
  },
  ko: {
    name: 'Bahasa Korea',
    accentBg: 'bg-[#4F46E5] hover:bg-[#4338CA]',
    accentText: 'text-[#4F46E5] dark:text-indigo-400',
    accentBorder: 'border-[#4F46E5] dark:border-indigo-400',
    accentSoft: 'bg-indigo-50 dark:bg-indigo-950/35 text-indigo-900 dark:text-indigo-200',
    ttsLocale: 'ko-KR',
    fullArchiveView: 'lang-grammar',
    fullVocabView: 'lang-vocab',
  },
};

const TIER_LABEL: Record<FoundationGrammarUnit['grammarTier'], string> = {
  'dasar-kalimat': 'Dasar Kalimat',
  'komunikasi-harian': 'Komunikasi Harian',
  menengah: 'Menengah',
  'lanjut-ujian': 'Lanjut & Ujian',
};

export const SentenceBuilderLab: React.FC<SentenceBuilderLabProps> = ({
  language,
  embedded = false,
}) => {
  const {
    state,
    activeLanguage,
    setActiveView,
    sentenceLabLaunchIntent,
    clearSentenceLabLaunchIntent,
    recordFoundationGrammarProgress,
    updateSettings,
  } = useApp();

  const resolvedLang: SupportedLanguageId =
    language ?? (activeLanguage === 'all' ? 'ja' : activeLanguage);
  const meta = LANG_META[resolvedLang];
  const isArabic = resolvedLang === 'ar';
  const showHarakat = state.settings.arabicShowHarakat !== false;
  const ttsLocale =
    resolvedLang === 'en' ? state.settings.englishAccent ?? 'en-US' : meta.ttsLocale;

  const [pack, setPack] = useState<FoundationPackData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeUnitId, setActiveUnitId] = useState<string>('');
  const [mode, setMode] = useState<LabMode>('assemble');
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [showVocabDrawer, setShowVocabDrawer] = useState(false);
  const [vocabScopeFilter, setVocabScopeFilter] = useState<'all' | UsageScope>('all');

  // Mode 1: Word Assembly state
  const [selectedTokenIndices, setSelectedTokenIndices] = useState<number[]>([]);
  const [assembleChecked, setAssembleChecked] = useState<null | boolean>(null);
  const [assembleScores, setAssembleScores] = useState<Record<string, boolean>>({});

  // Mode 2: Fill Blank state
  const [fillChoice, setFillChoice] = useState<number | null>(null);
  const [fillSubmitted, setFillSubmitted] = useState(false);
  const [fillScores, setFillScores] = useState<Record<string, boolean>>({});

  // Mode 3: Spot & Fix state
  const [pickedSegmentIdx, setPickedSegmentIdx] = useState<number | null>(null);
  const [pickedFixIdx, setPickedFixIdx] = useState<number | null>(null);
  const [fixSubmitted, setFixSubmitted] = useState(false);
  const [fixScores, setFixScores] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    stopSpeech();
    loadFoundationPack(resolvedLang)
      .then((loaded) => {
        if (!mounted) return;
        setPack(loaded);
        const requestedId =
          sentenceLabLaunchIntent?.lang === resolvedLang
            ? sentenceLabLaunchIntent.unitId
            : undefined;
        const found = requestedId
          ? loaded.grammarUnits.find((u) => u.id === requestedId)
          : undefined;
        const firstUnit = found ?? loaded.grammarUnits[0];
        setActiveUnitId(firstUnit?.id ?? '');
        if (firstUnit) {
          recordFoundationGrammarProgress({
            unitId: firstUnit.id,
            lang: resolvedLang,
            mode: 'concept',
          });
        }
        if (sentenceLabLaunchIntent?.lang === resolvedLang) {
          clearSentenceLabLaunchIntent();
        }
        setLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setLoading(false);
      });
    return () => {
      mounted = false;
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedLang]);

  // Reset exercise state when switching unit or mode
  const resetExerciseState = () => {
    setSelectedTokenIndices([]);
    setAssembleChecked(null);
    setFillChoice(null);
    setFillSubmitted(false);
    setPickedSegmentIdx(null);
    setPickedFixIdx(null);
    setFixSubmitted(false);
  };

  const activeUnit: FoundationGrammarUnit | undefined = useMemo(() => {
    if (!pack) return undefined;
    return pack.grammarUnits.find((u) => u.id === activeUnitId) ?? pack.grammarUnits[0];
  }, [pack, activeUnitId]);

  const unitProgress = activeUnit
    ? state.foundationGrammarProgress?.[activeUnit.id]
    : undefined;

  const filteredVocab = useMemo(() => {
    if (!pack) return [];
    return pack.vocab.filter((v) => {
      if (vocabScopeFilter !== 'all' && v.usageScope !== vocabScopeFilter) return false;
      return true;
    });
  }, [pack, vocabScopeFilter]);

  const displayScript = (txt: string) =>
    isArabic ? formatArabicDisplay(txt, showHarakat) : txt;

  const handleSelectUnit = (unit: FoundationGrammarUnit) => {
    setActiveUnitId(unit.id);
    setMode('assemble');
    setExerciseIdx(0);
    setAssembleScores({});
    setFillScores({});
    setFixScores({});
    resetExerciseState();
    recordFoundationGrammarProgress({
      unitId: unit.id,
      lang: resolvedLang,
      mode: 'concept',
    });
  };

  const handleSwitchMode = (nextMode: LabMode) => {
    setMode(nextMode);
    setExerciseIdx(0);
    resetExerciseState();
  };

  const currentAssembleList = activeUnit?.assembleExercises ?? [];
  const currentFillList = activeUnit?.fillBlankExercises ?? [];
  const currentFixList = activeUnit?.spotFixExercises ?? [];

  const activeListLen =
    mode === 'assemble'
      ? currentAssembleList.length
      : mode === 'fill'
      ? currentFillList.length
      : currentFixList.length;

  const currentAssemble = currentAssembleList[exerciseIdx];
  const currentFill = currentFillList[exerciseIdx];
  const currentFix = currentFixList[exerciseIdx];

  const handleCheckAssemble = () => {
    if (!activeUnit || !currentAssemble) return;
    const chosenTokens = selectedTokenIndices.map((i) => currentAssemble.tokens[i]);
    const valid =
      isTokenSequenceEqual(chosenTokens, currentAssemble.answerTokens) ||
      (currentAssemble.acceptedSequences ?? []).some((seq) =>
        isTokenSequenceEqual(chosenTokens, seq)
      );
    setAssembleChecked(valid);
    const nextScores = { ...assembleScores, [currentAssemble.id]: valid };
    setAssembleScores(nextScores);
    const rightCount = Object.values(nextScores).filter(Boolean).length;
    const pct = Math.round((rightCount / Math.max(1, currentAssembleList.length)) * 100);
    recordFoundationGrammarProgress({
      unitId: activeUnit.id,
      lang: resolvedLang,
      mode: 'assemble',
      scorePct: pct,
    });
    if (valid) {
      speakText(
        currentAssemble.answerTokens.join(resolvedLang === 'ja' ? '' : ' '),
        ttsLocale,
        isArabic ? 0.85 : 0.92
      );
    }
  };

  const handleCheckFill = () => {
    if (!activeUnit || !currentFill || fillChoice === null) return;
    setFillSubmitted(true);
    const valid = fillChoice === currentFill.correctIndex;
    const nextScores = { ...fillScores, [currentFill.id]: valid };
    setFillScores(nextScores);
    const rightCount = Object.values(nextScores).filter(Boolean).length;
    const pct = Math.round((rightCount / Math.max(1, currentFillList.length)) * 100);
    recordFoundationGrammarProgress({
      unitId: activeUnit.id,
      lang: resolvedLang,
      mode: 'fill',
      scorePct: pct,
    });
  };

  const handleCheckFix = () => {
    if (!activeUnit || !currentFix || pickedSegmentIdx === null || pickedFixIdx === null) return;
    setFixSubmitted(true);
    const valid =
      pickedSegmentIdx === currentFix.errorIndex &&
      pickedFixIdx === currentFix.correctFixIndex;
    const nextScores = { ...fixScores, [currentFix.id]: valid };
    setFixScores(nextScores);
    const rightCount = Object.values(nextScores).filter(Boolean).length;
    const pct = Math.round((rightCount / Math.max(1, currentFixList.length)) * 100);
    recordFoundationGrammarProgress({
      unitId: activeUnit.id,
      lang: resolvedLang,
      mode: 'fix',
      scorePct: pct,
    });
  };

  const handleNextExercise = () => {
    if (exerciseIdx + 1 < activeListLen) {
      setExerciseIdx((idx) => idx + 1);
      resetExerciseState();
    } else if (mode === 'assemble') {
      handleSwitchMode('fill');
    } else if (mode === 'fill') {
      handleSwitchMode('fix');
    } else if (pack) {
      const uIdx = pack.grammarUnits.findIndex((u) => u.id === activeUnit?.id);
      if (uIdx >= 0 && uIdx + 1 < pack.grammarUnits.length) {
        handleSelectUnit(pack.grammarUnits[uIdx + 1]);
      }
    }
  };

  const completedUnitsCount = useMemo(() => {
    if (!pack) return 0;
    return pack.grammarUnits.filter((u) => state.foundationGrammarProgress?.[u.id]?.passed)
      .length;
  }, [pack, state.foundationGrammarProgress]);

  if (loading) {
    return (
      <div className={embedded ? 'py-8' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10'}>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Memuat kurikulum grammar dasar dan kosakata harian {meta.name}...
        </div>
      </div>
    );
  }

  if (!pack || !activeUnit) return null;

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 pb-16'}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1.5 min-w-0">
          {!embedded && (
            <button
              type="button"
              onClick={() => setActiveView(resolvedLang === 'ja' ? 'dashboard' : 'lang-home')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Hari Ini
            </button>
          )}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
            <span aria-hidden="true">·</span>
            <span>Grammar Dasar dari Nol</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              {completedUnitsCount}/{pack.grammarUnits.length} unit tuntas
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Lab Merangkai Kalimat
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Pelajari logika urutan kalimat dari nol lewat 3 latihan aktif: Susun Kata, Lengkapi Kalimat, dan Koreksi Salah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isArabic && (
            <button
              type="button"
              onClick={() => updateSettings({ arabicShowHarakat: !showHarakat })}
              className="px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Harakat: {showHarakat ? 'Aktif' : 'Sembunyi'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowVocabDrawer((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161A22] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {showVocabDrawer ? 'Tutup Kosakata A1–A2' : `Kosakata Dasar (${pack.vocab.length})`}
          </button>
          {!embedded && (
            <button
              type="button"
              onClick={() => setActiveView(meta.fullArchiveView)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Grammar Lanjut &amp; Ujian
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Optional Dual-Label Foundation Vocabulary Panel */}
      {showVocabDrawer && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Kosakata Umum Inti Pre-A1 s.d. A2
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Setiap kata diberi label ganda: fungsi pemakaian (Umum/Dasar vs Ujian) dan tingkat CEFR/ujian.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg self-start sm:self-auto">
              {(
                [
                  ['all', 'Semua'],
                  ['umum-dasar', 'Umum/Dasar'],
                  ['umum-dan-ujian', 'Harian + Ujian'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setVocabScopeFilter(id)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    vocabScopeFilter === id
                      ? 'bg-white dark:bg-[#161A22] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-0 divide-y divide-slate-100 dark:divide-slate-800/70">
            {filteredVocab.map((v) => (
              <div
                key={v.id}
                className="py-3 flex items-start justify-between gap-3 border-t border-slate-100 dark:border-slate-800/70 first:border-t-0"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`font-semibold text-slate-900 dark:text-white ${
                        isArabic ? 'font-arabic text-lg leading-relaxed' : 'text-base'
                      }`}
                    >
                      {displayScript(v.term)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {v.romanization ?? v.reading}
                    </span>
                  </div>
                  <div className="text-sm text-slate-700 dark:text-slate-300">{v.meaningId}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatDualLabelLine(v)} · {v.partOfSpeech}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Dengar ${v.term}`}
                  onClick={() => speakText(v.term, ttsLocale, isArabic ? 0.85 : 0.92)}
                  className="p-2 min-w-[38px] min-h-[38px] rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 flex items-center justify-center"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Menampilkan {filteredVocab.length} kosakata inti harian.</span>
            <button
              type="button"
              onClick={() => setActiveView(meta.fullVocabView)}
              className={`font-semibold hover:underline cursor-pointer ${meta.accentText}`}
            >
              Buka Pustaka SRS Lengkap →
            </button>
          </div>
        </section>
      )}

      {/* Horizontal Unit Selector Strip */}
      <nav aria-label="Daftar unit grammar dasar" className="flex items-center gap-2 overflow-x-auto pb-1">
        {pack.grammarUnits.map((unit) => {
          const isSelected = unit.id === activeUnit.id;
          const prog = state.foundationGrammarProgress?.[unit.id];
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => handleSelectUnit(unit)}
              className={`px-3.5 py-2.5 min-h-[44px] rounded-lg border text-left transition-colors shrink-0 cursor-pointer ${
                isSelected
                  ? `${meta.accentBorder} bg-white dark:bg-[#161A22] text-slate-950 dark:text-white`
                  : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#161A22]/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 font-mono-num">
                <span>Hari {unit.dayStart}+</span>
                <span aria-hidden="true">·</span>
                <span>{unit.cefrLevel}</span>
                {prog?.passed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
              </div>
              <div className="text-xs font-semibold mt-0.5 max-w-[200px] truncate">
                {unit.order}. {unit.nativePattern}
              </div>
            </button>
          );
        })}
      </nav>

      {/* TWO-ZONE SANDBOX LAYOUT: Left 65% Interactive Stage · Right 35% Concept Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT ZONE (Interactive Stage) */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22] overflow-hidden">
          {/* Unit Title & Segmented Mode Switch */}
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span>{TIER_LABEL[activeUnit.grammarTier]}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{formatDualLabelLine(activeUnit)}</span>
              </div>
              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                Skor terbaik: {unitProgress?.overallBestPct ?? 0}%
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {activeUnit.order}. {activeUnit.title}
            </h2>

            {/* Clean interactive segmented control for the 3 exercise modes */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
              {(
                [
                  ['assemble', '1. Susun Kata', unitProgress?.assembleBestPct ?? 0],
                  ['fill', '2. Lengkapi Kalimat', unitProgress?.fillBlankBestPct ?? 0],
                  ['fix', '3. Koreksi Salah', unitProgress?.spotFixBestPct ?? 0],
                ] as const
              ).map(([mId, label, best]) => (
                <button
                  key={mId}
                  type="button"
                  onClick={() => handleSwitchMode(mId)}
                  className={`px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    mode === mId
                      ? 'bg-white dark:bg-[#161A22] text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{label}</span>
                  {best >= 75 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Exercise Body */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono-num">
              <span>
                Latihan {exerciseIdx + 1} dari {activeListLen}
              </span>
              <span>Minimal tuntas: 75%</span>
            </div>

            {/* MODE 1: SUSUN KATA */}
            {mode === 'assemble' && currentAssemble && (
              <div className="space-y-5">
                <div>
                  <p className="text-base font-semibold text-slate-900 dark:text-white">
                    {currentAssemble.promptId}
                  </p>
                  {currentAssemble.literalHintId && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Pola harfiah: {currentAssemble.literalHintId}
                    </p>
                  )}
                </div>

                {/* Assembly Drop Tray */}
                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className="min-h-[76px] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 flex flex-wrap items-center gap-2"
                >
                  {selectedTokenIndices.length === 0 ? (
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      Ketuk kepingan kata di bawah sesuai urutan kalimat yang benar...
                    </span>
                  ) : (
                    selectedTokenIndices.map((tokenIdx, pos) => {
                      const token = currentAssemble.tokens[tokenIdx];
                      return (
                        <button
                          key={`${tokenIdx}-${pos}`}
                          type="button"
                          disabled={assembleChecked !== null}
                          onClick={() =>
                            setSelectedTokenIndices((prev) => prev.filter((_, i) => i !== pos))
                          }
                          className={`px-3.5 py-2 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#161A22] text-slate-900 dark:text-white font-semibold transition-colors hover:border-slate-500 cursor-pointer ${
                            isArabic ? 'font-arabic text-lg leading-relaxed' : 'text-sm sm:text-base'
                          }`}
                        >
                          {displayScript(token)}
                        </button>
                      );
                    })
                  )}
                  {selectedTokenIndices.length > 0 && currentAssemble.trailingPunctuation && (
                    <span className="text-slate-400 font-bold text-lg">
                      {currentAssemble.trailingPunctuation}
                    </span>
                  )}
                </div>

                {/* Available Shuffled Chips */}
                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className="flex flex-wrap items-center gap-2.5"
                >
                  {currentAssemble.tokens.map((token, idx) => {
                    const used = selectedTokenIndices.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={used || assembleChecked !== null}
                        onClick={() => {
                          setSelectedTokenIndices((prev) => [...prev, idx]);
                          speakText(token, ttsLocale, isArabic ? 0.85 : 0.94);
                        }}
                        className={`px-4 py-2.5 min-h-[44px] rounded-lg border font-medium transition-all cursor-pointer ${
                          used
                            ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-300 dark:text-slate-700 cursor-default'
                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                        } ${isArabic ? 'font-arabic text-lg leading-relaxed' : 'text-sm sm:text-base'}`}
                      >
                        {displayScript(token)}
                      </button>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetExerciseState}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Susun Ulang
                  </button>

                  {assembleChecked === null ? (
                    <button
                      type="button"
                      disabled={selectedTokenIndices.length < currentAssemble.answerTokens.length}
                      onClick={handleCheckAssemble}
                      className={`px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${meta.accentBg}`}
                    >
                      Periksa Susunan
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextExercise}
                      className={`inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white cursor-pointer ${meta.accentBg}`}
                    >
                      Lanjut
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Dual-Coded Feedback */}
                {assembleChecked !== null && (
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      assembleChecked
                        ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/80 dark:bg-emerald-950/30'
                        : 'border-rose-200 bg-rose-50/70 dark:border-rose-800/80 dark:bg-rose-950/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                        {assembleChecked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                        <span>{assembleChecked ? 'Tepat — urutan kalimat benar' : 'Belum tepat — cek urutan yang benar'}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            currentAssemble.answerTokens.join(resolvedLang === 'ja' ? '' : ' '),
                            ttsLocale,
                            isArabic ? 0.85 : 0.92
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Audio
                      </button>
                    </div>
                    {!assembleChecked && (
                      <p
                        dir={isArabic ? 'rtl' : 'ltr'}
                        className={`font-semibold text-slate-900 dark:text-white ${
                          isArabic ? 'font-arabic text-lg leading-relaxed' : 'text-sm'
                        }`}
                      >
                        Jawaban tepat: {displayScript(currentAssemble.answerTokens.join(resolvedLang === 'ja' ? '' : ' '))}
                        {currentAssemble.trailingPunctuation ?? ''}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {currentAssemble.explanationId}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* MODE 2: LENGKAPI KALIMAT */}
            {mode === 'fill' && currentFill && (
              <div className="space-y-5">
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  {currentFill.promptId}
                </p>

                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 text-center ${
                    isArabic ? 'font-arabic text-2xl leading-loose' : 'text-lg sm:text-xl font-semibold'
                  }`}
                >
                  <span>{displayScript(currentFill.sentenceBefore)}</span>
                  <span className="mx-2 inline-block min-w-[76px] border-b-2 border-slate-400 dark:border-slate-500 px-2 text-slate-900 dark:text-white">
                    {fillChoice !== null ? displayScript(currentFill.choices[fillChoice]) : '______'}
                  </span>
                  <span>{displayScript(currentFill.sentenceAfter)}</span>
                  <p dir="ltr" className="mt-2 text-xs font-normal font-sans text-slate-500 dark:text-slate-400">
                    Arti: {currentFill.translationId}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentFill.choices.map((ch, idx) => {
                    const isSelected = fillChoice === idx;
                    const isRight = idx === currentFill.correctIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-400';
                    if (fillSubmitted) {
                      if (isRight) {
                        cls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold';
                      } else if (isSelected) {
                        cls =
                          'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                      }
                    } else if (isSelected) {
                      cls = `${meta.accentBorder} ${meta.accentSoft} font-semibold`;
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={fillSubmitted}
                        onClick={() => setFillChoice(idx)}
                        className={`px-4 py-3 min-h-[48px] rounded-lg border text-left transition-colors cursor-pointer ${cls}`}
                      >
                        <span className="mr-2 text-xs font-mono-num text-slate-400">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className={isArabic ? 'font-arabic text-lg' : 'text-sm sm:text-base'}>
                          {displayScript(ch)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  {!fillSubmitted ? (
                    <button
                      type="button"
                      disabled={fillChoice === null}
                      onClick={handleCheckFill}
                      className={`px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white disabled:opacity-40 cursor-pointer ${meta.accentBg}`}
                    >
                      Periksa Jawaban
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextExercise}
                      className={`inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white cursor-pointer ${meta.accentBg}`}
                    >
                      Lanjut
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {fillSubmitted && (
                  <div
                    className={`rounded-xl border p-4 space-y-1.5 ${
                      fillChoice === currentFill.correctIndex
                        ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/80 dark:bg-emerald-950/30'
                        : 'border-rose-200 bg-rose-50/70 dark:border-rose-800/80 dark:bg-rose-950/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      {fillChoice === currentFill.correctIndex ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      )}
                      <span>
                        {fillChoice === currentFill.correctIndex ? 'Tepat — bentuk kalimat benar' : 'Kurang tepat — simak alasan berikut'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {currentFill.explanationId}
                    </p>
                    {currentFill.distractorNoteId && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Catatan pengecoh: {currentFill.distractorNoteId}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* MODE 3: KOREKSI SALAH */}
            {mode === 'fix' && currentFix && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-base font-semibold text-slate-900 dark:text-white">
                    {currentFix.promptId}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Langkah 1: Ketuk bagian kalimat yang salah. Langkah 2: Pilih perbaikannya.
                  </p>
                </div>

                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex flex-wrap items-center justify-center gap-2"
                >
                  {currentFix.segments.map((seg, idx) => {
                    const isPicked = pickedSegmentIdx === idx;
                    const isError = idx === currentFix.errorIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161A22] text-slate-900 dark:text-white hover:border-slate-400';
                    if (fixSubmitted) {
                      if (isError) {
                        cls =
                          'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 underline decoration-wavy decoration-rose-500';
                      } else if (isPicked) {
                        cls = 'border-rose-400 bg-rose-50 dark:bg-rose-950/30';
                      }
                    } else if (isPicked) {
                      cls = `${meta.accentBorder} ${meta.accentSoft} font-semibold`;
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={fixSubmitted}
                        onClick={() => setPickedSegmentIdx(idx)}
                        className={`px-3.5 py-2.5 min-h-[44px] rounded-lg border font-medium transition-colors cursor-pointer ${cls} ${
                          isArabic ? 'font-arabic text-xl leading-relaxed' : 'text-sm sm:text-base'
                        }`}
                      >
                        {displayScript(seg)}
                      </button>
                    );
                  })}
                </div>

                {pickedSegmentIdx !== null && (
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Pilih perbaikan yang tepat untuk mengganti “{displayScript(currentFix.segments[pickedSegmentIdx])}”:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {currentFix.fixChoices.map((fix, fIdx) => {
                        const chosen = pickedFixIdx === fIdx;
                        const rightFix = fIdx === currentFix.correctFixIndex;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-400';
                        if (fixSubmitted) {
                          if (rightFix) {
                            cls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold';
                          } else if (chosen) {
                            cls =
                              'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                          }
                        } else if (chosen) {
                          cls = `${meta.accentBorder} ${meta.accentSoft} font-semibold`;
                        }
                        return (
                          <button
                            key={fIdx}
                            type="button"
                            disabled={fixSubmitted}
                            onClick={() => setPickedFixIdx(fIdx)}
                            className={`px-4 py-2.5 min-h-[44px] rounded-lg border text-sm transition-colors cursor-pointer ${cls} ${
                              isArabic ? 'font-arabic text-lg' : ''
                            }`}
                          >
                            {displayScript(fix)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  {!fixSubmitted ? (
                    <button
                      type="button"
                      disabled={pickedSegmentIdx === null || pickedFixIdx === null}
                      onClick={handleCheckFix}
                      className={`px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white disabled:opacity-40 cursor-pointer ${meta.accentBg}`}
                    >
                      Periksa Koreksi
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextExercise}
                      className={`inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white cursor-pointer ${meta.accentBg}`}
                    >
                      Lanjut
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {fixSubmitted && (
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      pickedSegmentIdx === currentFix.errorIndex &&
                      pickedFixIdx === currentFix.correctFixIndex
                        ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/80 dark:bg-emerald-950/30'
                        : 'border-rose-200 bg-rose-50/70 dark:border-rose-800/80 dark:bg-rose-950/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      {pickedSegmentIdx === currentFix.errorIndex &&
                      pickedFixIdx === currentFix.correctFixIndex ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      )}
                      <span>
                        {pickedSegmentIdx === currentFix.errorIndex &&
                        pickedFixIdx === currentFix.correctFixIndex
                          ? 'Koreksi tepat — kamu berhasil menemukan kesalahannya'
                          : 'Periksa kembali titik kesalahan dan bentuk benarnya'}
                      </span>
                    </div>
                    <p
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`font-semibold text-slate-900 dark:text-white ${
                        isArabic ? 'font-arabic text-lg leading-relaxed' : 'text-sm'
                      }`}
                    >
                      Kalimat benar: {displayScript(currentFix.correctedSentence)}{' '}
                      <span dir="ltr" className="font-normal font-sans text-xs text-slate-500 dark:text-slate-400">
                        ({currentFix.translationId})
                      </span>
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {currentFix.explanationId}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT ZONE (Concept Deck — 35%) */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22] p-5 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Konsep Ringkas
              </div>
              <div
                dir={isArabic ? 'rtl' : 'ltr'}
                className={`font-mono-num text-sm font-semibold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/70 rounded-lg px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 ${
                  isArabic ? 'font-arabic text-base text-right leading-loose' : ''
                }`}
              >
                {activeUnit.formula}
              </div>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeUnit.summaryId}
            </p>

            {/* Literal Word-by-Word Breakdown */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Bedah Kalimat Kata demi Kata
              </div>
              <div
                dir={isArabic ? 'rtl' : 'ltr'}
                className="flex flex-wrap gap-2"
              >
                {activeUnit.sentenceBreakdown.map((part, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-3 py-2 text-center min-w-[72px]"
                  >
                    <div
                      className={`font-semibold text-slate-900 dark:text-white ${
                        isArabic ? 'font-arabic text-lg' : 'text-sm'
                      }`}
                    >
                      {displayScript(part.text)}
                    </div>
                    <div dir="ltr" className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                      {part.role}
                    </div>
                    <div dir="ltr" className="text-[11px] text-slate-700 dark:text-slate-300">
                      “{part.literalGloss}”
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contrast: Salah vs Benar */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Perbandingan Umum Pemula
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-start gap-2 text-rose-700 dark:text-rose-300">
                  <XCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span dir={isArabic ? 'rtl' : 'ltr'} className="line-through">
                    {displayScript(activeUnit.contrastPair.wrong)}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span dir={isArabic ? 'rtl' : 'ltr'}>
                    {displayScript(activeUnit.contrastPair.right)}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                  {activeUnit.contrastPair.reasonId}
                </p>
              </div>
            </div>

            {/* Usage & Register Note */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Pemakaian: {USAGE_SCOPE_LABEL[activeUnit.usageScope]} · {activeUnit.cefrLevel}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeUnit.registerNoteId}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
