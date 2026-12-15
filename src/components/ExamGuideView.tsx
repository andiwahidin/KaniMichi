import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Square,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildEntryFromGuidePlaybook,
  makeGuideDrillTopicKey,
} from '../data/topicDrillCatalog';
import {
  calculateInteractiveScore,
  getExamGuideBlueprint,
} from '../data/examGuides';
import {
  getDefaultVariantForLanguage,
  getVariantsForLanguage,
} from '../data/dailyCurriculumEngine';
import { EXAM_VARIANT_CATALOG } from '../data/examPackageLoader';
import type {
  ExamGuideSubTab,
  ExamQuestionTypePlaybook,
} from '../types/examGuide';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import { ExamFormattedText } from './ExamPromptRenderer';

interface ExamGuideViewProps {
  mode?: 'standalone' | 'embedded';
  variantId?: ExamVariantId;
  initialSubTab?: ExamGuideSubTab;
  initialSectionId?: string;
  onLaunchDrill?: (sectionId?: string, subTypeId?: string) => void;
}

const SUB_TABS: {
  id: ExamGuideSubTab;
  label: string;
  shortLabel: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Struktur & Pelaksanaan', shortLabel: 'Struktur', Icon: Compass },
  { id: 'sections', label: 'Materi & Tipe Soal', shortLabel: 'Tipe Soal', Icon: BookOpen },
  { id: 'pacing', label: 'Simulator Pacing', shortLabel: 'Pacing', Icon: Timer },
  {
    id: 'scoring-quiz',
    label: 'Penskoran & Kuis',
    shortLabel: 'Skor & Kuis',
    Icon: Calculator,
  },
  { id: 'logistics', label: 'Jadwal, Biaya & Ceklis', shortLabel: 'Biaya & H-1', Icon: Calendar },
];

const SKILL_LABELS: Record<string, string> = {
  vocab: 'Kosakata',
  grammar: 'Tata Bahasa',
  reading: 'Membaca',
  listening: 'Menyimak',
  writing: 'Menulis',
  speaking: 'Berbicara',
};

function formatSecLabel(sec: number): string {
  if (sec >= 120) {
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return s > 0 ? `${m}m ${s}d` : `${m} menit`;
  }
  return `${Math.round(sec)} detik`;
}

export const ExamGuideView: React.FC<ExamGuideViewProps> = ({
  mode = 'standalone',
  variantId: propVariantId,
  initialSubTab,
  initialSectionId,
  onLaunchDrill,
}) => {
  const {
    state,
    activeLanguage,
    activeExamTrack,
    setActiveExamTrack,
    setActiveView,
    setActiveLanguage,
    examHubLaunchIntent,
    clearExamHubLaunchIntent,
    openExamHubWithIntent,
    openTopicDrill,
    toggleGuideQuestionTypeReviewed,
    recordGuideStrategyQuizScore,
    toggleGuideChecklistItem,
  } = useApp();

  const availableVariants = useMemo<ExamVariantId[]>(() => {
    if (activeLanguage === 'all') {
      return EXAM_VARIANT_CATALOG.map((v) => v.id);
    }
    return getVariantsForLanguage(activeLanguage);
  }, [activeLanguage]);

  const resolveVariant = (): ExamVariantId => {
    if (propVariantId) return propVariantId;
    if (examHubLaunchIntent?.variantId) return examHubLaunchIntent.variantId;
    const lang: SupportedLanguageId = activeLanguage === 'all' ? 'ja' : activeLanguage;
    return getDefaultVariantForLanguage(lang, activeExamTrack ?? undefined, state.currentLevel);
  };

  const [selectedVariant, setSelectedVariant] = useState<ExamVariantId>(resolveVariant);
  const [activeSubTab, setActiveSubTab] = useState<ExamGuideSubTab>(
    initialSubTab ?? examHubLaunchIntent?.guideSubTab ?? 'overview'
  );

  // Sync controlled variantId in embedded mode
  useEffect(() => {
    if (mode === 'embedded' && propVariantId) {
      setSelectedVariant(propVariantId);
    }
  }, [mode, propVariantId]);

  // Sync standalone variant when activeLanguage changes
  useEffect(() => {
    if (mode === 'standalone' && !availableVariants.includes(selectedVariant)) {
      const lang: SupportedLanguageId = activeLanguage === 'all' ? 'ja' : activeLanguage;
      setSelectedVariant(
        getDefaultVariantForLanguage(lang, activeExamTrack ?? undefined, state.currentLevel)
      );
    }
  }, [mode, activeLanguage, activeExamTrack, availableVariants, selectedVariant, state.currentLevel]);

  // Consume deep-link launch intent in standalone mode
  useEffect(() => {
    if (mode !== 'standalone' || !examHubLaunchIntent) return;
    if (examHubLaunchIntent.variantId) {
      setSelectedVariant(examHubLaunchIntent.variantId);
    }
    if (examHubLaunchIntent.guideSubTab) {
      setActiveSubTab(examHubLaunchIntent.guideSubTab);
    }
    if (examHubLaunchIntent.guideSectionId) {
      setSelectedSectionId(examHubLaunchIntent.guideSectionId);
    }
    clearExamHubLaunchIntent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, examHubLaunchIntent]);

  // Apply prop overrides in embedded mode
  useEffect(() => {
    if (initialSubTab) setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  const guide = useMemo(() => getExamGuideBlueprint(selectedVariant), [selectedVariant]);
  const guideProgress = state.examGuideProgress?.[selectedVariant];
  const reviewedSet = useMemo(
    () => new Set(guideProgress?.reviewedQuestionTypeIds ?? []),
    [guideProgress]
  );
  const checkedChecklistSet = useMemo(
    () => new Set(guideProgress?.checkedChecklistIds ?? []),
    [guideProgress]
  );

  // Section & accordion state
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    initialSectionId ?? guide.sections[0]?.id ?? ''
  );
  const [expandedPlaybookId, setExpandedPlaybookId] = useState<string | null>(
    guide.sections[0]?.questionTypes[0]?.id ?? null
  );

  useEffect(() => {
    if (initialSectionId && guide.sections.some((s) => s.id === initialSectionId)) {
      setSelectedSectionId(initialSectionId);
      const sec = guide.sections.find((s) => s.id === initialSectionId);
      setExpandedPlaybookId(sec?.questionTypes[0]?.id ?? null);
    } else if (!guide.sections.some((s) => s.id === selectedSectionId)) {
      setSelectedSectionId(guide.sections[0]?.id ?? '');
      setExpandedPlaybookId(guide.sections[0]?.questionTypes[0]?.id ?? null);
    }
  }, [guide, initialSectionId, selectedSectionId]);

  const activeSection =
    guide.sections.find((s) => s.id === selectedSectionId) ?? guide.sections[0];

  const totalQuestionTypes = useMemo(
    () => guide.sections.reduce((acc, s) => acc + s.questionTypes.length, 0),
    [guide]
  );
  const reviewedCount = useMemo(() => {
    let count = 0;
    for (const s of guide.sections) {
      for (const qt of s.questionTypes) {
        if (reviewedSet.has(qt.id)) count += 1;
      }
    }
    return count;
  }, [guide, reviewedSet]);

  // --- PACING SIMULATOR & LIVE METRONOME STATE ---
  const [bufferMinutes, setBufferMinutes] = useState<number>(3);
  const [speedMultiplierPct, setSpeedMultiplierPct] = useState<number>(95);
  const [metronomeSecId, setMetronomeSecId] = useState<string>(guide.sections[0]?.id ?? '');
  const [metronomeRunning, setMetronomeRunning] = useState(false);
  const [metronomeItemElapsed, setMetronomeItemElapsed] = useState(0);
  const [metronomeHistory, setMetronomeHistory] = useState<number[]>([]);
  const metronomeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setMetronomeSecId(guide.sections[0]?.id ?? '');
    setMetronomeRunning(false);
    setMetronomeItemElapsed(0);
    setMetronomeHistory([]);
  }, [guide]);

  useEffect(() => {
    if (!metronomeRunning) {
      if (metronomeTimerRef.current) window.clearInterval(metronomeTimerRef.current);
      metronomeTimerRef.current = null;
      return;
    }
    metronomeTimerRef.current = window.setInterval(() => {
      setMetronomeItemElapsed((prev) => +(prev + 0.5).toFixed(1));
    }, 500);
    return () => {
      if (metronomeTimerRef.current) window.clearInterval(metronomeTimerRef.current);
    };
  }, [metronomeRunning]);

  const metronomeSection =
    guide.sections.find((s) => s.id === metronomeSecId) ?? guide.sections[0];
  const metronomeTargetSec = Math.max(
    10,
    Math.round((metronomeSection?.idealSecPerQuestion ?? 45) * (speedMultiplierPct / 100))
  );
  const metronomeAvgSec =
    metronomeHistory.length > 0
      ? Math.round(
          (metronomeHistory.reduce((acc, v) => acc + v, 0) / metronomeHistory.length) * 10
        ) / 10
      : null;

  const handleMetronomeNextItem = () => {
    if (metronomeItemElapsed > 0) {
      setMetronomeHistory((prev) => [...prev.slice(-19), metronomeItemElapsed]);
    }
    setMetronomeItemElapsed(0);
  };

  // --- INTERACTIVE SCORING CALCULATOR STATE ---
  const [rawScores, setRawScores] = useState<Record<string, number>>({});

  useEffect(() => {
    const initial: Record<string, number> = {};
    for (const sec of guide.scoring.calculatorSections) {
      initial[sec.id] = Math.round(sec.maxRaw * 0.72);
    }
    setRawScores(initial);
  }, [guide]);

  const calculatedScore = useMemo(
    () => calculateInteractiveScore(guide.scoring, rawScores),
    [guide.scoring, rawScores]
  );

  // --- STRATEGY QUIZ STATE ---
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [selectedVariant]);

  const handleSubmitQuiz = () => {
    const total = guide.strategyQuiz.length;
    if (total === 0) return;
    let correct = 0;
    for (const item of guide.strategyQuiz) {
      if (quizAnswers[item.id] === item.correctIndex) correct += 1;
    }
    const pct = Math.round((correct / total) * 100);
    setQuizSubmitted(true);
    recordGuideStrategyQuizScore(selectedVariant, pct);
  };

  const handleSelectVariant = (vId: ExamVariantId) => {
    setSelectedVariant(vId);
    if (
      vId === 'toefl-itp' ||
      vId === 'toefl-ibt' ||
      vId === 'ielts' ||
      vId === 'toeic' ||
      vId === 'toafl' ||
      vId === 'topik-1' ||
      vId === 'topik-2'
    ) {
      setActiveExamTrack(vId);
    }
  };

  const handleTriggerDrill = (qt?: ExamQuestionTypePlaybook) => {
    if (onLaunchDrill) {
      onLaunchDrill(qt?.drillSectionId, qt?.drillSubTypeId);
      return;
    }
    openExamHubWithIntent(
      {
        variantId: selectedVariant,
        tab: 'drilling',
        drillSectionId: qt?.drillSectionId,
        drillSubTypeId: qt?.drillSubTypeId,
      },
      guide.language
    );
  };

  const handleOpenStudyModule = () => {
    if (!activeSection) return;
    if (activeLanguage !== guide.language) {
      setActiveLanguage(guide.language, activeSection.practiceViewTarget);
    } else {
      setActiveView(activeSection.practiceViewTarget);
    }
  };

  const checklistTotal = guide.logistics.checklistItems.length;
  const checklistDone = guide.logistics.checklistItems.filter((item) =>
    checkedChecklistSet.has(item.id)
  ).length;
  const checklistPct =
    checklistTotal > 0 ? Math.round((checklistDone / checklistTotal) * 100) : 0;

  const content = (
    <div className="space-y-6 min-w-0">
      {/* Standalone Header + Variant Selector */}
      {mode === 'standalone' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Panduan Ujian &amp; Strategi Kelulusan · {guide.formatVersionLabel}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {guide.title} — {guide.subtitle}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {guide.totalQuestionsLabel} · Total {guide.totalDurationMinutes} menit · Skala{' '}
                {guide.scoring.scaleLabel} · Progres tipe soal dipahami:{' '}
                <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  {reviewedCount}/{totalQuestionTypes}
                </span>
                {guideProgress?.strategyQuizBestPct !== null &&
                  guideProgress?.strategyQuizBestPct !== undefined && (
                    <>
                      {' '}
                      · Skor Kuis Strategi Terbaik:{' '}
                      <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
                        {guideProgress.strategyQuizBestPct}%
                      </span>
                    </>
                  )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  openExamHubWithIntent(
                    { variantId: selectedVariant, tab: 'packages' },
                    guide.language
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                Buka Simulasi Paket Utuh
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveView(activeLanguage === 'all' || activeLanguage === 'ja' ? 'dashboard' : 'lang-home')
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Kembali ke Program Harian
              </button>
            </div>
          </div>

          {availableVariants.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Pilih Ujian:
              </span>
              {availableVariants.map((vId) => {
                const meta = EXAM_VARIANT_CATALOG.find((v) => v.id === vId);
                const active = vId === selectedVariant;
                return (
                  <button
                    key={vId}
                    type="button"
                    onClick={() => handleSelectVariant(vId)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {meta?.shortLabel ?? vId.toUpperCase()}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 5-Tab Clean Sub-Navigation */}
      <nav
        aria-label="Navigasi Panduan Ujian"
        className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-x-auto"
      >
        {SUB_TABS.map(({ id, label, shortLabel, Icon }) => {
          const active = activeSubTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSubTab(id)}
              className={`flex-1 min-w-[115px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{label}</span>
              <span className="md:hidden">{shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* ================================================================= */}
      {/* SUB-TAB 1: STRUKTUR & PELAKSANAAN                                 */}
      {/* ================================================================= */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Gambaran Resmi &amp; Format {guide.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {guide.officialOverview}
              </p>
              {guide.productiveNote && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                    {guide.productiveNote}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Total Soal
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white font-mono-num">
                    {guide.totalQuestionsLabel}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Durasi Ujian
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white font-mono-num">
                    {guide.totalDurationMinutes} menit
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Skala Skor
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white font-mono-num">
                    {guide.scoring.scaleLabel}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Penalti Salah
                  </p>
                  <p className="mt-1 text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                    {guide.scoring.noWrongPenalty ? 'Tidak Ada (0)' : 'Ada Penalti'}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Mode Pelaksanaan &amp; Aturan Ruang
              </h3>
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Format Pelaksanaan
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {guide.logistics.deliveryFormats.map((fmt) => (
                    <li key={fmt} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                      <span>{fmt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Aturan Penting Ruang Ujian
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {guide.logistics.testDayRules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <span className="text-slate-400 font-bold">·</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Official Section Breakdown Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Matriks Resmi Seksi, Nomor Soal &amp; Alokasi Waktu
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Klik baris seksi untuk langsung mempelajari materi &amp; cara menjawab setiap tipe soalnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSubTab('pacing')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Buka Simulator Pacing
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-5">Seksi Ujian</th>
                    <th className="py-3 px-4">Keterampilan</th>
                    <th className="py-3 px-4 text-right">Jumlah Soal</th>
                    <th className="py-3 px-4 text-right">Durasi</th>
                    <th className="py-3 px-4 text-right">Target / Nomor</th>
                    <th className="py-3 px-5 text-right">Batas Seksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {guide.sections.map((sec) => (
                    <tr
                      key={sec.id}
                      onClick={() => {
                        setSelectedSectionId(sec.id);
                        setExpandedPlaybookId(sec.questionTypes[0]?.id ?? null);
                        setActiveSubTab('sections');
                      }}
                      className="hover:bg-sky-50/60 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {sec.order}. {sec.officialName}
                        </div>
                        {sec.nativeName && (
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {sec.nativeName}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                        {sec.skillCategories.map((sk) => SKILL_LABELS[sk] ?? sk).join(' · ')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-slate-900 dark:text-white">
                        {sec.questionCountNote ?? `${sec.questionCount} soal`}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-slate-700 dark:text-slate-300">
                        {sec.durationMinutes} menit
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-sky-700 dark:text-sky-400">
                        {formatSecLabel(sec.idealSecPerQuestion)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num text-xs text-slate-600 dark:text-slate-300">
                        {sec.sectionPassMin !== undefined
                          ? `Min ${sec.sectionPassMin} / ${sec.scoringMax}`
                          : `Maks ${sec.scoringMax}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: MATERI PER SEKSI & TIPE SOAL                           */}
      {/* ================================================================= */}
      {activeSubTab === 'sections' && activeSection && (
        <div className="space-y-5">
          {/* Section Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {guide.sections.map((sec) => {
                const active = sec.id === activeSection.id;
                const secDone = sec.questionTypes.filter((q) => reviewedSet.has(q.id)).length;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setSelectedSectionId(sec.id);
                      setExpandedPlaybookId(sec.questionTypes[0]?.id ?? null);
                    }}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>
                      {sec.order}. {sec.officialName}
                    </span>
                    <span
                      className={`ml-1.5 font-mono-num ${
                        active ? 'text-sky-100' : 'text-slate-400'
                      }`}
                    >
                      ({secDone}/{sec.questionTypes.length})
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 font-mono-num">
              Total dipahami: {reviewedCount}/{totalQuestionTypes} tipe soal
            </span>
          </div>

          {/* Core Study Topics & Key Formulas Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  Seksi {activeSection.order} · {activeSection.durationMinutes} Menit · Target{' '}
                  {formatSecLabel(activeSection.idealSecPerQuestion)}/nomor
                </p>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {activeSection.officialName}
                  {activeSection.nativeName ? ` (${activeSection.nativeName})` : ''}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleOpenStudyModule}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Buka Modul {activeSection.practiceViewLabel}
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerDrill(activeSection.questionTypes[0])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" />
                  Latih di Drilling
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Cakupan Materi Inti yang Wajib Dikuasai
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {activeSection.coreStudyTopics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Rumus, Kerangka &amp; Pola Kunci
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {activeSection.keyFormulasOrFrameworks.map((formula) => (
                    <li
                      key={formula}
                      className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      {formula}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Expandable Playbook Accordion per Question Type */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Bedah Tipe Soal &amp; Cara Mengerjakan ({activeSection.questionTypes.length} Pola)
            </h3>
            {activeSection.questionTypes.map((qt) => {
              const isOpen = expandedPlaybookId === qt.id;
              const isReviewed = reviewedSet.has(qt.id);
              return (
                <div
                  key={qt.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedPlaybookId(isOpen ? null : qt.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-sky-700 dark:text-sky-400">{qt.code}</span>
                        <span>·</span>
                        <span className="font-mono-num">{qt.questionCountLabel}</span>
                        <span>·</span>
                        <span className="font-mono-num">
                          Target {formatSecLabel(qt.idealSecPerItem)}/soal
                        </span>
                        {isReviewed && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Dipahami
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {qt.title}
                      </h4>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-5">
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        <span className="font-bold text-slate-900 dark:text-white">
                          Apa yang Diuji:{' '}
                        </span>
                        {qt.whatIsTested}
                      </p>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Step-by-step Execution */}
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 p-4 space-y-2.5">
                          <h5 className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                            Langkah Cepat Mengerjakan
                          </h5>
                          <ol className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            {qt.steps.map((step, idx) => (
                              <li key={step} className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 font-mono-num text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        {/* Common Traps */}
                        <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/15 p-4 space-y-2.5">
                          <h5 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Jebakan &amp; Distraktor Umum
                          </h5>
                          <ul className="space-y-2 text-xs sm:text-sm text-amber-950 dark:text-amber-100/90">
                            {qt.commonTraps.map((trap) => (
                              <li key={trap} className="flex items-start gap-2">
                                <span className="font-bold text-amber-600 dark:text-amber-400">
                                  ×
                                </span>
                                <span>{trap}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Worked Example */}
                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 space-y-3">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Contoh Soal &amp; Bedah Taktik Nyata
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-loose whitespace-pre-line">
                          <ExamFormattedText text={qt.workedExample.prompt} />
                        </p>
                        {qt.workedExample.choices && qt.workedExample.choices.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {qt.workedExample.choices.map((ch) => (
                              <div
                                key={ch}
                                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-900"
                              >
                                {ch}
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                          <p className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400">
                            Jawaban Tepat: {qt.workedExample.correctAnswer}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {qt.workedExample.tacticalBreakdown}
                          </p>
                        </div>
                      </div>

                      {/* Action Footer */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => toggleGuideQuestionTypeReviewed(selectedVariant, qt.id)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                            isReviewed
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {isReviewed ? 'Sudah Dipahami (Klik untuk Batal)' : 'Tandai Tipe Soal Dipahami'}
                        </button>

                        <div className="flex flex-wrap items-center gap-2">
                          {Boolean(
                            buildEntryFromGuidePlaybook(
                              selectedVariant,
                              guide.language,
                              guide.title,
                              activeSection,
                              qt
                            )
                          ) && (
                            <button
                              type="button"
                              onClick={() =>
                                openTopicDrill({
                                  drillTopicKey: makeGuideDrillTopicKey(selectedVariant, qt.id),
                                  language: guide.language,
                                  returnView: 'exam-guide',
                                  returnLabel: `Kembali ke Panduan ${guide.title}`,
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              Drill Topik AI (Format Ini)
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleTriggerDrill(qt)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Target className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                            Latih {qt.code} di Pusat Ujian
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 3: SIMULATOR PACING (TWO-ZONE SANDBOX LAYOUT)             */}
      {/* ================================================================= */}
      {activeSubTab === 'pacing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Primary Interactive Stage (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Section Budget Breakdown */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Alokasi Waktu &amp; Batas Detik per Nomor
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Simulasi dengan buffer cek ulang{' '}
                    <span className="font-mono-num font-bold text-slate-800 dark:text-slate-200">
                      {bufferMinutes} menit
                    </span>{' '}
                    dan target kecepatan{' '}
                    <span className="font-mono-num font-bold text-slate-800 dark:text-slate-200">
                      {speedMultiplierPct}%
                    </span>{' '}
                    dari batas resmi.
                  </p>
                </div>
              </div>

              <div className="space-y-3.5">
                {guide.sections.map((sec) => {
                  const totalSec = sec.durationMinutes * 60;
                  const perSecBuffer = Math.min(
                    Math.round(sec.durationMinutes * 0.25),
                    Math.round((bufferMinutes * sec.durationMinutes) / Math.max(1, guide.totalDurationMinutes))
                  );
                  const usableSec = Math.max(60, totalSec - perSecBuffer * 60);
                  const officialTarget = usableSec / Math.max(1, sec.questionCount);
                  const simulatedPerItem = Math.round(officialTarget * (speedMultiplierPct / 100));
                  const totalUsedMin = Math.round(
                    ((simulatedPerItem * sec.questionCount) / 60) * 10
                  ) / 10;
                  const fillPct = Math.min(100, Math.round((totalUsedMin / sec.durationMinutes) * 100));
                  const isOver = totalUsedMin > sec.durationMinutes;
                  const isTight = !isOver && sec.durationMinutes - totalUsedMin < 2;

                  return (
                    <div
                      key={sec.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {sec.order}. {sec.officialName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                            {sec.questionCount} soal · Resmi {sec.durationMinutes}m · Target{' '}
                            {formatSecLabel(simulatedPerItem)}/nomor
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          {isOver ? (
                            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              OVER-TIME ({totalUsedMin}m)
                            </span>
                          ) : isTight ? (
                            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                              <Clock className="w-3.5 h-3.5" />
                              KETAT ({totalUsedMin}m / {sec.durationMinutes}m)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              AMAN · Sisa {(sec.durationMinutes - totalUsedMin).toFixed(1)}m
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isOver
                              ? 'bg-rose-500'
                              : isTight
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Pace Metronome */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Pace Metronome Langsung (Latih Ritme per Nomor)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nyalakan metronome saat mengerjakan soal latihan; klik &quot;Nomor Berikutnya&quot; setiap selesai 1 soal untuk mengukur rata-rata detikmu.
                  </p>
                </div>
                <select
                  value={metronomeSecId}
                  onChange={(e) => {
                    setMetronomeSecId(e.target.value);
                    setMetronomeRunning(false);
                    setMetronomeItemElapsed(0);
                    setMetronomeHistory([]);
                  }}
                  aria-label="Pilih seksi untuk Pace Metronome"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  {guide.sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.officialName} ({formatSecLabel(s.idealSecPerQuestion)}/soal)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Waktu Soal Saat Ini
                  </p>
                  <p
                    className={`mt-1 text-3xl font-extrabold font-mono-num ${
                      metronomeItemElapsed > metronomeTargetSec
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {metronomeItemElapsed.toFixed(1)}s
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Batas Target / Nomor
                  </p>
                  <p className="mt-1 text-3xl font-extrabold font-mono-num text-sky-600 dark:text-sky-400">
                    {metronomeTargetSec}s
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Rata-Rata ({metronomeHistory.length} Soal)
                  </p>
                  <p
                    className={`mt-1 text-3xl font-extrabold font-mono-num ${
                      metronomeAvgSec !== null && metronomeAvgSec > metronomeTargetSec
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {metronomeAvgSec !== null ? `${metronomeAvgSec}s` : '—'}
                  </p>
                </div>
              </div>

              {/* Metronome Progress Bar */}
              <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    metronomeItemElapsed > metronomeTargetSec
                      ? 'bg-rose-500'
                      : metronomeItemElapsed > metronomeTargetSec * 0.8
                      ? 'bg-amber-500'
                      : 'bg-sky-600'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((metronomeItemElapsed / Math.max(1, metronomeTargetSec)) * 100)
                    )}%`,
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMetronomeRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {metronomeRunning ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {metronomeRunning ? 'Jeda Metronome' : 'Mulai Metronome'}
                </button>
                <button
                  type="button"
                  disabled={!metronomeRunning && metronomeItemElapsed === 0}
                  onClick={handleMetronomeNextItem}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 text-xs font-bold transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  Selesai 1 Nomor · Catat &amp; Lanjut
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMetronomeRunning(false);
                    setMetronomeItemElapsed(0);
                    setMetronomeHistory([]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Control Deck (4 cols) */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Panel Kalibrasi Pacing
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Geser parameter di bawah untuk melihat apakah ritmemu aman menyisakan waktu cek ulang.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <label htmlFor="pacing-buffer" className="text-slate-700 dark:text-slate-200">
                  Buffer Cek Ulang Total
                </label>
                <span className="font-mono-num text-sky-600 dark:text-sky-400">
                  {bufferMinutes} menit
                </span>
              </div>
              <input
                id="pacing-buffer"
                type="range"
                min={0}
                max={15}
                step={1}
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono-num">
                <span>0m (Mepet)</span>
                <span>5m (Ideal)</span>
                <span>15m (Ketat)</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <label htmlFor="pacing-speed" className="text-slate-700 dark:text-slate-200">
                  Kecepatan Pengerjaan Relatif
                </label>
                <span className="font-mono-num text-sky-600 dark:text-sky-400">
                  {speedMultiplierPct}%
                </span>
              </div>
              <input
                id="pacing-speed"
                type="range"
                min={75}
                max={120}
                step={5}
                value={speedMultiplierPct}
                onChange={(e) => setSpeedMultiplierPct(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono-num">
                <span>75% (Cepat)</span>
                <span>100% (Pas)</span>
                <span>120% (Lambat)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setBufferMinutes(3);
                setSpeedMultiplierPct(95);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Kembalikan ke Standar Ideal
            </button>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                3 Aturan Emas Manajemen Waktu
              </h4>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <li>
                  1. Jangan pernah menghabiskan lebih dari 1,5x batas detik pada 1 soal—tandai, pilih dugaan terkuat, lalu lanjut.
                </li>
                <li>
                  2. Karena tidak ada penalti salah pada {guide.title}, pastikan lembar jawaban/layar terisi 100% sebelum waktu habis.
                </li>
                <li>
                  3. Kunci 2–3 menit terakhir khusus memeriksa nomor yang ditandai atau salah transfer lembar jawaban.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 4: PENSKORAN & KUIS STRATEGI                              */}
      {/* ================================================================= */}
      {activeSubTab === 'scoring-quiz' && (
        <div className="space-y-6">
          {/* Interactive Scoring Calculator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Kalkulator Estimasi Skor {guide.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {guide.scoring.passingRuleSummary}
                </p>
              </div>

              <div className="space-y-4">
                {guide.scoring.calculatorSections.map((sec) => {
                  const rawVal = rawScores[sec.id] ?? Math.round(sec.maxRaw * 0.72);
                  const res = calculatedScore.sectionResults.find((r) => r.id === sec.id);
                  return (
                    <div key={sec.id} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <label
                          htmlFor={`calc-${sec.id}`}
                          className="font-bold text-slate-800 dark:text-slate-200"
                        >
                          {sec.label}
                        </label>
                        <div className="flex items-center gap-2 font-mono-num">
                          <span className="text-slate-500 dark:text-slate-400">
                            {rawVal}/{sec.maxRaw} {sec.unitLabel}
                          </span>
                          <span className="font-extrabold text-slate-900 dark:text-white">
                            → {res?.scaledScore ?? 0} / {sec.maxScaled}
                          </span>
                          {res && res.minPassScaled !== undefined && (
                            <span
                              className={`inline-flex items-center gap-1 font-bold ${
                                res.sectionPassed
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {res.sectionPassed ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <AlertTriangle className="w-3.5 h-3.5" />
                              )}
                              {res.sectionPassed ? 'Aman' : `< ${res.minPassScaled}`}
                            </span>
                          )}
                        </div>
                      </div>
                      <input
                        id={`calc-${sec.id}`}
                        type="range"
                        min={0}
                        max={sec.maxRaw}
                        step={1}
                        value={rawVal}
                        onChange={(e) =>
                          setRawScores((prev) => ({
                            ...prev,
                            [sec.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-sky-600 cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Mekanisme Penskoran Resmi
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {guide.scoring.mechanismBullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="text-sky-600 dark:text-sky-400 font-bold">·</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Score Verdict & Benchmarks */}
            <div className="lg:col-span-5 space-y-4">
              <div
                className={`rounded-2xl border p-5 space-y-2.5 ${
                  calculatedScore.overallPassed
                    ? 'border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/20'
                    : 'border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/20'
                }`}
              >
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Estimasi Skor Total
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-extrabold font-mono-num text-slate-900 dark:text-white">
                    {calculatedScore.totalDisplay}
                  </span>
                </div>
                {calculatedScore.secondaryDisplay && (
                  <p className="text-xs font-mono-num font-semibold text-slate-600 dark:text-slate-300">
                    {calculatedScore.secondaryDisplay}
                  </p>
                )}
                <div
                  className={`flex items-center gap-1.5 text-xs font-extrabold pt-1 ${
                    calculatedScore.overallPassed
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {calculatedScore.overallPassed ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{calculatedScore.statusHeadline}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {calculatedScore.statusDetail}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Patokan Skor &amp; Kegunaan Resmi
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {guide.scoring.benchmarks.map((bm) => (
                    <div key={bm.scoreRange} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {bm.label}
                        </span>
                        <span className="text-xs font-mono-num font-bold text-sky-700 dark:text-sky-400">
                          {bm.scoreRange}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{bm.usage}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Strategy Quiz */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Kuis Strategi &amp; Taktik Menjawab ({guide.strategyQuiz.length} Skenario)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Uji keputusan taktis Anda dalam situasi ruang ujian sesungguhnya—pacing, eliminasi distraktor, dan aturan skor.
                </p>
              </div>
              {guideProgress?.strategyQuizBestPct !== null &&
                guideProgress?.strategyQuizBestPct !== undefined && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 font-mono-num">
                    <Trophy className="w-4 h-4" />
                    Skor Terbaik: {guideProgress.strategyQuizBestPct}%
                  </div>
                )}
            </div>

            <div className="space-y-4">
              {guide.strategyQuiz.map((q, idx) => {
                const picked = quizAnswers[q.id];
                const isCorrect = picked === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 p-4 space-y-3"
                  >
                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                      <span className="font-mono-num text-sky-600 dark:text-sky-400 mr-1.5">
                        {idx + 1}.
                      </span>
                      {q.scenario}
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {q.choices.map((choice, cIdx) => {
                        const selected = picked === cIdx;
                        let styleClass =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800';
                        if (quizSubmitted) {
                          if (cIdx === q.correctIndex) {
                            styleClass =
                              'border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold';
                          } else if (selected && !isCorrect) {
                            styleClass =
                              'border-rose-400 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                          }
                        } else if (selected) {
                          styleClass =
                            'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100 font-semibold';
                        }
                        return (
                          <button
                            key={choice}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: cIdx }))
                            }
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        <span
                          className={`font-extrabold mr-1.5 ${
                            isCorrect
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isCorrect ? 'Tepat!' : 'Kurang tepat.'}
                        </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {!quizSubmitted ? (
                <button
                  type="button"
                  disabled={Object.keys(quizAnswers).length < guide.strategyQuiz.length}
                  onClick={handleSubmitQuiz}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-45 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Periksa Jawaban Kuis ({Object.keys(quizAnswers).length}/{guide.strategyQuiz.length})
                </button>
              ) : (() => {
                const correctCount = guide.strategyQuiz.filter(
                  (q) => quizAnswers[q.id] === q.correctIndex
                ).length;
                const pct = Math.round(
                  (correctCount / Math.max(1, guide.strategyQuiz.length)) * 100
                );
                const passedDailyGate = pct >= 80;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-sm font-extrabold font-mono-num text-slate-900 dark:text-white">
                        <span>
                          Skor Kuis: {correctCount}/{guide.strategyQuiz.length} ({pct}%)
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${
                            passedDailyGate
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {passedDailyGate ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              Lulus Syarat Program Harian (≥ 80%)
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-4 h-4" />
                              Belum Lulus (Perlu ≥ 80% untuk lanjut hari berikutnya)
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Ulangi Kuis
                      </button>
                      {passedDailyGate && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveView(
                              activeLanguage === 'all' || activeLanguage === 'ja'
                                ? 'dashboard'
                                : 'lang-home'
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Kembali ke Program Harian
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 5: JADWAL, BIAYA RESMI & CEKLIS H-30..HARI-H              */}
      {/* ================================================================= */}
      {activeSubTab === 'logistics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Schedule & Indonesia Organizers */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Jadwal Pelaksanaan &amp; Penyelenggara Resmi (Indonesia)
              </h2>
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Jadwal Ujian
                  </p>
                  <p className="mt-0.5 leading-relaxed">{guide.logistics.scheduleSummary}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Masa Pendaftaran
                  </p>
                  <p className="mt-0.5 leading-relaxed">{guide.logistics.registrationWindow}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Penyelenggara Resmi di Indonesia
                </p>
                {guide.logistics.indonesiaOrganizers.map((org) => (
                  <div
                    key={org.name}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 space-y-0.5"
                  >
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{org.name}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{org.role}</p>
                    <p className="text-xs font-mono-num text-sky-700 dark:text-sky-400">
                      Portal resmi: {org.portalLabel}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Fees Indonesia (IDR) & Global */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Estimasi Biaya Resmi (Indonesia IDR &amp; Global)
              </h2>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Biaya Resmi di Indonesia (IDR)
                </p>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  {guide.logistics.feesIndonesia.map((fee) => (
                    <div
                      key={fee.item}
                      className="px-4 py-3 bg-white dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {fee.item}
                        </p>
                        {fee.note && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{fee.note}</p>
                        )}
                      </div>
                      <span className="text-sm font-extrabold font-mono-num text-sky-700 dark:text-sky-400 shrink-0">
                        {fee.priceIdr}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Perbandingan Biaya Global
                </p>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  {guide.logistics.feesGlobal.map((fee) => (
                    <div
                      key={fee.region}
                      className="px-4 py-3 bg-slate-50/60 dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                          {fee.region}
                        </p>
                        {fee.note && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{fee.note}</p>
                        )}
                      </div>
                      <span className="text-xs sm:text-sm font-bold font-mono-num text-slate-900 dark:text-white shrink-0">
                        {fee.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/20 p-3.5 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <p className="text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                  {guide.logistics.antiFraudNotice}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Persistent Checklist H-30..Hari-H */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Ceklis Persiapan Menuju Ruang Ujian (H-30 hingga Hari-H)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Progres ceklis tersimpan otomatis agar tidak ada dokumen atau perlengkapan penting yang tertinggal.
                </p>
              </div>
              <span className="text-xs font-extrabold font-mono-num text-sky-700 dark:text-sky-400">
                {checklistDone}/{checklistTotal} selesai ({checklistPct}%)
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${checklistPct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {(['H-30', 'H-7', 'H-1', 'Hari-H'] as const).map((phase) => {
                const items = guide.logistics.checklistItems.filter((i) => i.phase === phase);
                if (items.length === 0) return null;
                return (
                  <div
                    key={phase}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 p-4 space-y-2.5"
                  >
                    <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                      Tahap {phase}
                    </p>
                    <div className="space-y-2">
                      {items.map((item) => {
                        const checked = checkedChecklistSet.has(item.id);
                        return (
                          <label
                            key={item.id}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleGuideChecklistItem(selectedVariant, item.id)}
                              className="mt-0.5 rounded border-slate-300 accent-sky-600 cursor-pointer"
                            />
                            <span
                              className={
                                checked ? 'line-through text-slate-400 dark:text-slate-500' : ''
                              }
                            >
                              {item.text}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (mode === 'embedded') {
    return content;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-16 min-w-0">
      {content}
    </main>
  );
};
