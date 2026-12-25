import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Compass,
  FastForward,
  Flame,
  Languages,
  Layers,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeAdaptiveScheduleSnapshot,
  computeDailyPlanStats,
  evaluateDayGate,
  getDailyStudyPlan,
  getDefaultVariantForLanguage,
  getVariantsForLanguage,
  PACE_CONFIG,
} from '../data/dailyCurriculumEngine';
import { getExamGuideBlueprint } from '../data/examGuides';
import {
  FOUNDATION_UNIT_IDS_BY_LANG,
  getFoundationGrammarMetaSummary,
} from '../data/foundation';
import { EXAM_VARIANT_CATALOG, loadExamPackageManifest } from '../data/examPackageLoader';
import type { DailyPaceMode, DailyStudyTask, DailyTaskActionTarget } from '../types/examGuide';
import type { ExamPackageManifestItem, ExamVariantId } from '../types/examPackage';
import type { ExamTrackId, SupportedLanguageId } from '../types/language';
import { getTodayDateStr } from '../utils/srs';
import { computePassReadinessReport } from '../utils/readinessEngine';
import {
  DailyReadinessTrio,
  DailyVocabQuotaCard,
} from './DailyProgramReadinessPanel';
import { LiveProficiencyCard } from './LiveProficiencyCard';
import { PhaseSkipPlacementModal } from './PhaseSkipPlacementModal';
import { ReadinessSummaryStrip } from './ReadinessSummaryStrip';

interface DailyProgramHubProps {
  scope: 'all' | SupportedLanguageId;
}

const SKILL_LABEL: Record<string, string> = {
  script: 'Aksara & Fondasi',
  vocab: 'Kosakata',
  grammar: 'Tata Bahasa',
  reading: 'Membaca',
  listening: 'Menyimak',
  writing: 'Menulis',
  speaking: 'Berbicara',
  blueprint: 'Panduan Ujian',
  pacing: 'Pacing Waktu',
  strategy: 'Strategi Skor',
  'mock-exam': 'Simulasi Ujian',
  'srs-review': 'Review SRS',
};

const DAY_KIND_LABEL: Record<string, string> = {
  study: 'Hari Materi & Pola',
  practice: 'Hari Praktik & Drilling',
  evaluation: 'Hari Evaluasi / Simulasi',
  consolidation: 'Hari Konsolidasi Ringan',
};

const LANG_CONFIG: Record<
  SupportedLanguageId,
  {
    name: string;
    subtitle: string;
    accentText: string;
    accentBg: string;
  }
> = {
  ja: {
    name: 'Bahasa Jepang',
    subtitle: 'Program Harian JLPT N5–N1',
    accentText: 'text-[#E11D48] dark:text-rose-400',
    accentBg: 'bg-[#E11D48] hover:bg-[#BE123C]',
  },
  en: {
    name: 'Bahasa Inggris',
    subtitle: 'Program Harian TOEFL · IELTS · TOEIC',
    accentText: 'text-[#2563EB] dark:text-blue-400',
    accentBg: 'bg-[#2563EB] hover:bg-[#1D4ED8]',
  },
  ar: {
    name: 'Bahasa Arab',
    subtitle: 'Program Harian TOAFL · Fusha',
    accentText: 'text-[#059669] dark:text-emerald-400',
    accentBg: 'bg-[#059669] hover:bg-[#047857]',
  },
  ko: {
    name: 'Bahasa Korea',
    subtitle: 'Program Harian TOPIK I & II',
    accentText: 'text-[#4F46E5] dark:text-indigo-400',
    accentBg: 'bg-[#4F46E5] hover:bg-[#4338CA]',
  },
};

export const DailyProgramHub: React.FC<DailyProgramHubProps> = ({ scope }) => {
  const {
    state,
    now,
    activeExamTrack,
    setActiveExamTrack,
    setActiveLanguage,
    setActiveView,
    availableReviews,
    lessonQueue,
    openExamGuide,
    openExamHubWithIntent,
    openReadinessCenter,
    openSkillTopic,
    openScriptBootcamp,
    openSentenceLab,
    toggleDailyTaskDone,
    markDailyTaskVisited,
    completeDailyDayAndAdvance,
    updateDailyPlanPrefs,
    skipDailyPhasesUpTo,
  } = useApp();

  // Live 30s ticker so "Terbuka Besok 00:00" countdown updates smoothly & unlocks at midnight
  const [liveNow, setLiveNow] = useState<number>(() => Math.max(now, Date.now()));
  useEffect(() => {
    setLiveNow(Math.max(now, Date.now()));
  }, [now]);
  useEffect(() => {
    const id = window.setInterval(() => setLiveNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Compute SRS due counts across languages
  const srsDueCounts = useMemo(() => {
    let en = 0;
    let ar = 0;
    let ko = 0;
    if (!state.settings.vacationMode) {
      for (const p of Object.values(state.langSrsProgress ?? {})) {
        if (
          p.srsStage >= 1 &&
          p.srsStage <= 8 &&
          p.nextReviewAt !== null &&
          p.nextReviewAt <= liveNow
        ) {
          if (p.lang === 'en') en += 1;
          else if (p.lang === 'ar') ar += 1;
          else if (p.lang === 'ko') ko += 1;
        }
      }
    }
    return { ja: availableReviews.length, en, ar, ko };
  }, [availableReviews.length, liveNow, state.langSrsProgress, state.settings.vacationMode]);

  // =========================================================================
  // UNIFIED ALL-LANGUAGE DAILY OVERVIEW (scope === 'all')
  // =========================================================================
  if (scope === 'all') {
    const langs: SupportedLanguageId[] = ['ja', 'en', 'ar', 'ko'];
    const totalDue = srsDueCounts.ja + srsDueCounts.en + srsDueCounts.ar + srsDueCounts.ko;

    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 pb-16 min-w-0">
        {/* Hero Header */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              Akademi Bahasa Terpadu · 0 ke Ahli &amp; Siap Ujian
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Fokus Belajar Hari Ini
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Mulai dari nol tanpa bingung: aksara, kosakata umum berlabel CEFR &amp; ujian, grammar dasar merangkai kalimat (Susun · Lengkapi · Koreksi), hingga simulasi ujian resmi.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveView('roadmap')}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
              >
                Buka Peta 0→Ahli
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openSentenceLab('ja')}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Lab Merangkai Kalimat
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm shrink-0">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <Flame className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                {state.streakDays} hari
              </span>
              <span className="text-slate-500 dark:text-slate-400">streak</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                {totalDue}
              </span>
              <span className="text-slate-500 dark:text-slate-400">review SRS due</span>
            </div>
          </div>
        </section>

        {/* 4 Language Daily Program Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {langs.map((lang) => {
            const cfg = LANG_CONFIG[lang];
            const variantId =
              state.examStudyPlans?.[lang]?.variantId ??
              getDefaultVariantForLanguage(lang, activeExamTrack ?? undefined, state.currentLevel);
            const progress = state.dailyPlanProgress?.[variantId];
            const paceMode: DailyPaceMode = progress?.paceMode ?? 'normal';
            const plan = getDailyStudyPlan(variantId, paceMode);
            const guide = getExamGuideBlueprint(variantId);
            const stats = computeDailyPlanStats(plan, progress, liveNow);
            const adaptive = computeAdaptiveScheduleSnapshot({
              state,
              plan,
              progress,
              nowTs: liveNow,
            });
            const activeDayObj =
              plan.days.find((d) => d.dayNumber === stats.activeDay) ?? plan.days[0];
            const dueCount = srsDueCounts[lang];
            const gate = evaluateDayGate(plan, stats.activeDay, state, liveNow, dueCount);

            return (
              <div
                key={lang}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={`text-xs font-extrabold uppercase tracking-wider ${cfg.accentText}`}>
                        {cfg.name} · {guide.title}
                      </p>
                      <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white font-mono-num">
                        Hari ke-{stats.activeDay} / {stats.totalDays}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {stats.isWaitingForTomorrow
                          ? `Terbuka besok 00:00 (${stats.countdownLabel})`
                          : `${plan.totalMonthsLabel} · ${activeDayObj.phaseTitle}`}
                      </p>
                    </div>
                    <span className="text-xs font-mono-num font-bold text-slate-600 dark:text-slate-300">
                      {stats.completionPct}%
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${cfg.accentBg.split(' ')[0]}`}
                      style={{ width: `${Math.max(stats.completionPct, 3)}%` }}
                    />
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 space-y-2">
                    {stats.isWaitingForTomorrow ? (
                      <>
                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          Target hari ini tuntas! Istirahat &amp; lanjut besok.
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Hari ke-{stats.activeDay} terbuka otomatis pukul 00:00 besok.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                          {activeDayObj.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                          Syarat lulus: {gate.satisfiedCount}/{gate.totalCount} · ±
                          {adaptive.targetMinutesPerDay} mnt/hari
                          {adaptive.isBehindSchedule
                            ? ` · Tertinggal ${Math.max(1, adaptive.daysBehindCount)}h`
                            : ''}
                        </p>
                      </>
                    )}
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono-num">
                      Kosakata hari ini: {adaptive.vocabQuota.dueDoneToday}/
                      {adaptive.vocabQuota.dueQuotaToday} review ·{' '}
                      {adaptive.vocabQuota.newDoneToday}/{adaptive.vocabQuota.newQuotaToday} baru
                    </p>
                    {dueCount > 0 && (
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 font-mono-num">
                        + {dueCount} kartu SRS menunggu ulasan
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveLanguage(lang, lang === 'ja' ? 'dashboard' : 'lang-home')
                    }
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-bold transition-colors cursor-pointer ${cfg.accentBg}`}
                  >
                    {stats.isWaitingForTomorrow ? (
                      <>
                        <Clock className="w-3.5 h-3.5" />
                        Lihat Progres Hari Ini
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        Kerjakan Hari ke-{stats.activeDay}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openExamGuide(variantId, 'overview', undefined, lang)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Panduan
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* Live Proficiency & Readiness Overview */}
        <LiveProficiencyCard scope="all" />
        <ReadinessSummaryStrip scope="all" />
      </main>
    );
  }

  // =========================================================================
  // SINGLE-LANGUAGE DAILY PROGRAM HUB ('ja' | 'en' | 'ar' | 'ko')
  // =========================================================================
  return (
    <LanguageDailyWorkspace
      lang={scope}
      liveNow={liveNow}
      srsDueCount={srsDueCounts[scope]}
      jaLessonsCount={lessonQueue.length}
      onOpenAction={(variantId, taskId, target) => {
        markDailyTaskVisited(variantId, taskId);
        if (target.kind === 'view') {
          setActiveView(target.view);
        } else if (target.kind === 'guide') {
          openExamGuide(variantId, target.subTab, target.sectionId, scope);
        } else if (target.kind === 'exam-tab') {
          openExamHubWithIntent(
            {
              variantId,
              tab: target.tab,
              drillSectionId: target.sectionId,
              drillSubTypeId: target.subTypeId,
            },
            scope
          );
        } else if (target.kind === 'readiness') {
          openReadinessCenter({ variantId, tab: 'roadmap' }, scope);
        } else if (target.kind === 'topic') {
          openSkillTopic(target.topicId, target.initialStage);
        } else if (target.kind === 'script-bootcamp') {
          openScriptBootcamp(target.language, target.unitId);
        }
      }}
      activeExamTrack={activeExamTrack}
      setActiveExamTrack={setActiveExamTrack}
      toggleDailyTaskDone={toggleDailyTaskDone}
      completeDailyDayAndAdvance={completeDailyDayAndAdvance}
      updateDailyPlanPrefs={updateDailyPlanPrefs}
      skipDailyPhasesUpTo={skipDailyPhasesUpTo}
    />
  );
};

interface LanguageDailyWorkspaceProps {
  lang: SupportedLanguageId;
  liveNow: number;
  srsDueCount: number;
  jaLessonsCount: number;
  activeExamTrack: string | null;
  setActiveExamTrack: (track: ExamTrackId | null) => void;
  onOpenAction: (variantId: ExamVariantId, taskId: string, target: DailyTaskActionTarget) => void;
  toggleDailyTaskDone: (variantId: ExamVariantId, taskId: string) => void;
  completeDailyDayAndAdvance: (
    variantId: ExamVariantId,
    dayNumber: number,
    taskIdsToMarkDone?: string[]
  ) => void;
  updateDailyPlanPrefs: (
    variantId: ExamVariantId,
    prefs: Partial<{
      paceMode: DailyPaceMode;
      targetExamDate: string | null;
      catchUpModeEnabled: boolean;
      dismissedRedistributionDate: string | null;
      lastActiveDate: string | null;
    }>
  ) => void;
  skipDailyPhasesUpTo: (
    variantId: ExamVariantId,
    targetPhaseNumber: number,
    targetStartDay: number
  ) => void;
}

const LanguageDailyWorkspace: React.FC<LanguageDailyWorkspaceProps> = ({
  lang,
  liveNow,
  srsDueCount,
  jaLessonsCount,
  activeExamTrack,
  setActiveExamTrack,
  onOpenAction,
  toggleDailyTaskDone,
  completeDailyDayAndAdvance,
  updateDailyPlanPrefs,
  skipDailyPhasesUpTo,
}) => {
  const {
    state,
    dataset,
    setActiveView,
    openExamGuide,
    openExamHubWithIntent,
    openReadinessCenter,
    openScriptBootcamp,
    openSentenceLab,
    openVocabSession,
  } = useApp();
  const cfg = LANG_CONFIG[lang];
  const variants = useMemo(() => getVariantsForLanguage(lang), [lang]);
  const [manifestItems, setManifestItems] = useState<ExamPackageManifestItem[]>([]);

  useEffect(() => {
    let active = true;
    loadExamPackageManifest()
      .then((m) => {
        if (active) setManifestItems(m.packages ?? []);
      })
      .catch(() => {
        // Non-blocking fallback when manifest cannot be read
      });
    return () => {
      active = false;
    };
  }, []);

  const defaultVariant = useMemo(
    () => getDefaultVariantForLanguage(lang, activeExamTrack ?? undefined, state.currentLevel),
    [lang, activeExamTrack, state.currentLevel]
  );

  const [selectedVariant, setSelectedVariant] = useState<ExamVariantId>(defaultVariant);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [skipModalTarget, setSkipModalTarget] = useState<{
    phaseNumber: number;
    phaseTitle: string;
    startDay: number;
  } | null>(null);

  useEffect(() => {
    if (!variants.includes(selectedVariant)) {
      setSelectedVariant(defaultVariant);
    }
  }, [variants, selectedVariant, defaultVariant]);

  const progress = state.dailyPlanProgress?.[selectedVariant];
  const paceMode: DailyPaceMode = progress?.paceMode ?? 'normal';
  const plan = useMemo(
    () => getDailyStudyPlan(selectedVariant, paceMode),
    [selectedVariant, paceMode]
  );
  const guide = useMemo(() => getExamGuideBlueprint(selectedVariant), [selectedVariant]);
  const stats = useMemo(
    () => computeDailyPlanStats(plan, progress, liveNow),
    [plan, progress, liveNow]
  );
  const adaptive = useMemo(
    () => computeAdaptiveScheduleSnapshot({ state, plan, progress, nowTs: liveNow }),
    [state, plan, progress, liveNow]
  );
  const readinessReport = useMemo(
    () =>
      computePassReadinessReport({
        state,
        dataset,
        language: lang,
        manifestItems,
        overrideVariantId: selectedVariant,
        nowTs: liveNow,
      }),
    [state, dataset, lang, manifestItems, selectedVariant, liveNow]
  );
  const fullMocksPassedCount = useMemo(
    () =>
      (state.fullExamAttempts ?? []).filter(
        (a) => a.variantId === selectedVariant && a.passed
      ).length,
    [state.fullExamAttempts, selectedVariant]
  );

  // Persist lastActiveDate silently so missed days are accurately detected next visit
  useEffect(() => {
    const todayStr = getTodayDateStr(liveNow);
    if (!progress) return;
    if (progress.lastActiveDate !== todayStr && adaptive.missedDaysCount === 0) {
      updateDailyPlanPrefs(selectedVariant, { lastActiveDate: todayStr });
    }
  }, [selectedVariant, progress?.lastActiveDate, adaptive.missedDaysCount, liveNow, updateDailyPlanPrefs, progress]);

  const [viewedDayNumber, setViewedDayNumber] = useState<number>(stats.activeDay);
  const [selectedMonth, setSelectedMonth] = useState<number>(Math.ceil(stats.activeDay / 30));
  const [selectedWeek, setSelectedWeek] = useState<number>(Math.ceil(stats.activeDay / 7));

  useEffect(() => {
    setViewedDayNumber(stats.activeDay);
    setSelectedMonth(Math.ceil(stats.activeDay / 30));
    setSelectedWeek(Math.ceil(stats.activeDay / 7));
    setLockedNotice(null);
  }, [selectedVariant, paceMode, stats.activeDay]);

  const viewedDay =
    plan.days.find((d) => d.dayNumber === viewedDayNumber) ?? plan.days[0];
  const completedDaysSet = useMemo(
    () => new Set(progress?.completedDays ?? []),
    [progress]
  );

  const dayGate = useMemo(
    () => evaluateDayGate(plan, viewedDay.dayNumber, state, liveNow, srsDueCount),
    [plan, viewedDay.dayNumber, state, liveNow, srsDueCount]
  );

  const allTodayTasks = useMemo(
    () => [...viewedDay.studyTasks, ...viewedDay.practiceTasks],
    [viewedDay]
  );

  const totalMonths = Math.max(1, Math.ceil(plan.totalDays / 30));
  const weeksInSelectedMonth = useMemo(() => {
    const startDay = (selectedMonth - 1) * 30 + 1;
    const endDay = Math.min(plan.totalDays, selectedMonth * 30);
    const firstW = Math.ceil(startDay / 7);
    const lastW = Math.ceil(endDay / 7);
    const list: number[] = [];
    for (let w = firstW; w <= lastW; w += 1) list.push(w);
    return list;
  }, [plan.totalDays, selectedMonth]);

  useEffect(() => {
    if (weeksInSelectedMonth.length > 0 && !weeksInSelectedMonth.includes(selectedWeek)) {
      setSelectedWeek(weeksInSelectedMonth[0]);
    }
  }, [weeksInSelectedMonth, selectedWeek]);

  const weekDays = useMemo(
    () => plan.days.filter((d) => d.weekNumber === selectedWeek),
    [plan.days, selectedWeek]
  );

  const estimatedFinishDateLabel = useMemo(() => {
    const ms = liveNow + stats.remainingDays * 24 * 60 * 60 * 1000;
    return new Date(ms).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }, [liveNow, stats.remainingDays]);

  const handleSelectVariant = (vId: ExamVariantId) => {
    setSelectedVariant(vId);
    setLockedNotice(null);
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

  const handleTrySelectDay = (dayNumber: number) => {
    const canOpen = completedDaysSet.has(dayNumber) || dayNumber <= stats.activeDay;
    if (!canOpen) {
      setLockedNotice(
        `Hari ke-${dayNumber} masih terkunci. Anda harus menyelesaikan Hari ke-${stats.activeDay} dengan nilai baik terlebih dahulu, lalu lanjut secara bertahap setiap hari.`
      );
      return;
    }
    setLockedNotice(null);
    setViewedDayNumber(dayNumber);
    setSelectedMonth(Math.ceil(dayNumber / 30));
    setSelectedWeek(Math.ceil(dayNumber / 7));
  };

  const handleFinishDay = () => {
    if (!dayGate.allRequirementsMet || dayGate.status === 'completed') return;
    const ids = allTodayTasks.map((t) => t.id);
    completeDailyDayAndAdvance(selectedVariant, viewedDay.dayNumber, ids);
    const next = Math.min(plan.totalDays, viewedDay.dayNumber + 1);
    setViewedDayNumber(next);
    setSelectedMonth(Math.ceil(next / 30));
    setSelectedWeek(Math.ceil(next / 7));
  };

  const renderTaskRow = (task: DailyStudyTask) => {
    const ev = dayGate.taskEvaluations[task.id];
    const done = ev?.isSatisfied ?? false;
    const canToggle = ev?.canManualToggle ?? false;
    const isScoreFailed =
      !done &&
      ev?.achievedScorePct !== null &&
      ev?.achievedScorePct !== undefined &&
      ev?.requiredScorePct !== undefined &&
      ev.achievedScorePct < ev.requiredScorePct;

    return (
      <div
        key={task.id}
        className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors ${
          done
            ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/15'
            : isScoreFailed
            ? 'border-amber-300 dark:border-amber-800/80 bg-amber-50/40 dark:bg-amber-950/15'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          {canToggle ? (
            <button
              type="button"
              aria-label={done ? 'Tandai belum selesai' : 'Tandai selesai dipelajari'}
              onClick={() => toggleDailyTaskDone(selectedVariant, task.id)}
              className="mt-0.5 shrink-0 cursor-pointer text-sky-600 hover:text-emerald-600 transition-colors"
            >
              {done ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Circle className="w-5 h-5" />
              )}
            </button>
          ) : (
            <div
              className="mt-0.5 shrink-0"
              title={
                done
                  ? 'Terverifikasi otomatis'
                  : ev?.blockedReason ?? 'Selesaikan syarat pada modul terlebih dahulu'
              }
            >
              {done ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              ) : isScoreFailed ? (
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              ) : (
                <Lock className="w-4 h-4 text-slate-400 mt-0.5" />
              )}
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span>{SKILL_LABEL[task.skillTag] ?? task.skillTag}</span>
              <span>·</span>
              <span className="font-mono-num">±{task.estimatedMinutes} menit</span>
              <span>·</span>
              <span
                className={`font-bold ${
                  done
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : isScoreFailed
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {ev?.statusLabel ?? task.requirement.label}
              </span>
            </div>
            <h4
              className={`text-sm font-bold leading-snug ${
                done
                  ? 'line-through text-slate-500 dark:text-slate-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {task.title}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {task.detail}
            </p>
            {!done && ev?.blockedReason && (
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 pt-0.5">
                Syarat lulus: {ev.blockedReason}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenAction(selectedVariant, task.id, task.actionTarget)}
          className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            done
              ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              : isScoreFailed
              ? 'bg-amber-600 hover:bg-amber-700 text-white'
              : task.group === 'study'
              ? 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              : `${cfg.accentBg} text-white`
          }`}
        >
          <span>{isScoreFailed ? `Ulangi (Min. ${ev?.requiredScorePct}%)` : task.actionLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 pb-16 min-w-0">
      {/* Top Program Header & Variant Switcher */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className={`text-xs font-extrabold uppercase tracking-wider ${cfg.accentText}`}>
              {cfg.subtitle} · {plan.totalDays} Hari ({plan.totalMonthsLabel}) · Dari Nol s.d. Siap Ujian
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {guide.title} — Jadwal Belajar &amp; Ujian Harian
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Progres:{' '}
              <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                {stats.completedDaysCount}/{stats.totalDays} hari ({stats.completionPct}%)
              </span>{' '}
              · Beban adaptif{' '}
              <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                ±{adaptive.targetMinutesPerDay} mnt/hari
              </span>{' '}
              · Estimasi siap{' '}
              <span className="font-mono-num font-semibold">{estimatedFinishDateLabel}</span>
            </p>
          </div>

          {/* Target Exam Date & Adaptive Feasibility */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                Tanggal Ujian:
              </span>
              <input
                type="date"
                value={progress?.targetExamDate ?? ''}
                onChange={(e) =>
                  updateDailyPlanPrefs(selectedVariant, {
                    targetExamDate: e.target.value || null,
                    lastActiveDate: getTodayDateStr(liveNow),
                  })
                }
                className="bg-transparent text-slate-900 dark:text-white font-mono-num font-bold focus:outline-none cursor-pointer"
              />
            </label>
            {stats.daysUntilExam !== null && (
              <span
                className={`text-xs font-mono-num font-extrabold ${
                  adaptive.feasibility === 'overload'
                    ? 'text-rose-700 dark:text-rose-400'
                    : adaptive.feasibility === 'tight'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {stats.daysUntilExam > 0 ? `H-${stats.daysUntilExam}` : 'Hari Ujian'} ·{' '}
                {adaptive.feasibilityLabel}
              </span>
            )}
          </div>
        </div>

        {/* Adaptive Schedule Feasibility Warning (only shown when tight or overload) */}
        {(adaptive.feasibility === 'overload' || adaptive.feasibility === 'tight') && (
          <div
            className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
              adaptive.feasibility === 'overload'
                ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/20 text-rose-900 dark:text-rose-200'
                : 'border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <span className="font-bold">{adaptive.feasibilityLabel}:</span>{' '}
                {adaptive.feasibilityHint}
              </p>
            </div>
            {adaptive.feasibility === 'overload' && (
              <button
                type="button"
                onClick={() =>
                  updateDailyPlanPrefs(selectedVariant, {
                    targetExamDate: adaptive.recommendedExamDateStr,
                    lastActiveDate: getTodayDateStr(liveNow),
                  })
                }
                className="shrink-0 px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-rose-800 dark:text-rose-200 font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer whitespace-nowrap"
              >
                Geser ke {adaptive.recommendedExamDateStr}
              </button>
            )}
          </div>
        )}

        {/* Pace Mode Selector + Variant Switcher Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          {variants.length > 1 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
                Target Ujian:
              </span>
              {variants.map((vId) => {
                const meta = EXAM_VARIANT_CATALOG.find((v) => v.id === vId);
                const vPlan = getDailyStudyPlan(vId, paceMode);
                const active = vId === selectedVariant;
                return (
                  <button
                    key={vId}
                    type="button"
                    onClick={() => handleSelectVariant(vId)}
                    className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {meta?.shortLabel ?? vId.toUpperCase()}
                    <span
                      className={`ml-1.5 font-mono-num ${
                        active ? 'text-sky-100' : 'text-slate-400'
                      }`}
                    >
                      ({vPlan.totalDays}h)
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Target Lulus:{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {guide.scoring.passingRuleSummary}
              </span>
            </div>
          )}

          {/* Segmented Pace Mode Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Ritme Belajar:
            </span>
            <div
              role="radiogroup"
              aria-label="Pilih ritme belajar harian"
              className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 p-0.5"
            >
              {(['relaxed', 'normal', 'intensive'] as DailyPaceMode[]).map((mode) => {
                const active = paceMode === mode;
                const pCfg = PACE_CONFIG[mode];
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateDailyPlanPrefs(selectedVariant, { paceMode: mode })}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {pCfg.shortLabel} · {pCfg.targetMinutesPerDay}m
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-sky-600 transition-all duration-300"
            style={{ width: `${Math.max(stats.completionPct, 2)}%` }}
          />
        </div>
      </section>

      {/* Auto-Redistribution Banner (shown when missed days occurred & not dismissed today) */}
      {adaptive.redistributionNotice && (
        <section
          role="status"
          className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <RotateCcw className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs text-amber-950 dark:text-amber-100">
              <p className="font-extrabold">Jadwal Otomatis Disesuaikan (Redistribusi Hari Terlewat)</p>
              <p className="leading-relaxed">{adaptive.redistributionNotice.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              updateDailyPlanPrefs(selectedVariant, {
                dismissedRedistributionDate: getTodayDateStr(liveNow),
                lastActiveDate: getTodayDateStr(liveNow),
              })
            }
            className="shrink-0 px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-xs font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 dark:hover:bg-amber-950/40 cursor-pointer whitespace-nowrap"
          >
            Mengerti
          </button>
        </section>
      )}

      {/* Ordered Zero-to-A2 Foundation Journey Strip (Steps 1 -> 2 -> 3 -> 4) */}
      {(() => {
        const fIds = FOUNDATION_UNIT_IDS_BY_LANG[lang];
        const fPassed = fIds.filter((id) => state.foundationGrammarProgress?.[id]?.passed).length;
        const fMeta = getFoundationGrammarMetaSummary(lang);
        const suggestedUnitId =
          fIds.find((id) => !state.foundationGrammarProgress?.[id]?.passed) ?? fIds[0];

        if (stats.activeDay > 14 && fPassed >= fIds.length) {
          return (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-3">
              <span>
                Fondasi 0→A2 tuntas ({fPassed}/{fIds.length} unit grammar dasar) · {fMeta.label}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => openSentenceLab(lang, suggestedUnitId)}
                  className="font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer"
                >
                  Buka Lab Kalimat
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('roadmap')}
                  className={`font-semibold hover:underline cursor-pointer ${cfg.accentText}`}
                >
                  Peta 0→Ahli →
                </button>
              </div>
            </div>
          );
        }

        return (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {cfg.name} · Mulai dari Nol · {fMeta.label}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Urutan Belajar Fondasi Hari ke-{stats.activeDay}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('roadmap')}
                className={`text-xs font-semibold hover:underline self-start sm:self-auto cursor-pointer ${cfg.accentText}`}
              >
                Lihat Peta 0→Ahli (6 Fase) →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => openScriptBootcamp(lang)}
                className="p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors space-y-1 cursor-pointer"
              >
                <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  01 · ±10 mnt
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Aksara &amp; Bunyi
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Kenali huruf &amp; pelafalan dasar
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  lang === 'ja'
                    ? setActiveView('vocabulary')
                    : setActiveView('lang-vocab')
                }
                className="p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors space-y-1 cursor-pointer"
              >
                <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  02 · ±10 mnt
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Kosakata Pertama
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Label ganda: Umum/Dasar · A1
                </div>
              </button>

              <button
                type="button"
                onClick={() => openSentenceLab(lang, suggestedUnitId)}
                className="p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors space-y-1 cursor-pointer"
              >
                <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  03 · ±12 mnt
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Grammar Dasar ({fPassed}/{fIds.length})
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Rumus &amp; bedah kalimat kata demi kata
                </div>
              </button>

              <button
                type="button"
                onClick={() => openSentenceLab(lang, suggestedUnitId)}
                className="p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors space-y-1 cursor-pointer"
              >
                <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  04 · ±13 mnt
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Lab Merangkai Kalimat
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Susun · Lengkapi · Koreksi salah
                </div>
              </button>
            </div>
          </section>
        );
      })()}

      {/* Unified 3-Column Readiness Panel: Skor Prediksi · Progres Target · Penguasaan Komponen */}
      <DailyReadinessTrio
        report={readinessReport}
        completedDaysCount={stats.completedDaysCount}
        totalDays={stats.totalDays}
        currentPhaseTitle={viewedDay.phaseTitle}
        fullMocksPassedCount={fullMocksPassedCount}
        vocabQuota={adaptive.vocabQuota}
        isBehindSchedule={adaptive.isBehindSchedule}
        daysBehindCount={adaptive.daysBehindCount}
        onOpenDiagnostic={() =>
          openReadinessCenter({ variantId: selectedVariant, tab: 'diagnostic' }, lang)
        }
        onOpenRoadmap={() =>
          openReadinessCenter({ variantId: selectedVariant, tab: 'roadmap' }, lang)
        }
        onDrillWeakSection={(sectionId, subTypeId) =>
          openExamHubWithIntent(
            {
              variantId: selectedVariant,
              tab: 'drilling',
              drillSectionId: sectionId,
              drillSubTypeId: subTypeId,
            },
            lang
          )
        }
      />

      {/* =================================================================== */}
      {/* HERO STAGE: FOKUS HARI INI (OR WAITING FOR TOMORROW GATE)           */}
      {/* =================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
          {dayGate.status === 'waiting-tomorrow' ? (
            /* NEXT-DAY CALENDAR UNLOCK SCREEN */
            <div className="space-y-5 py-2">
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Target Belajar Hari Ini Sudah Tuntas dengan Nilai Baik
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Hari ke-{viewedDay.dayNumber} ({viewedDay.title}) Terbuka Keesokan Harinya
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  Anda sudah menyelesaikan Hari ke-{Math.max(1, viewedDay.dayNumber - 1)} hari ini. Agar materi terserap optimal dan tidak menumpuk dalam satu hari, materi dan ujian{' '}
                  <span className="font-bold text-slate-900 dark:text-white">
                    Hari ke-{viewedDay.dayNumber}
                  </span>{' '}
                  akan terbuka otomatis besok pukul 00:00.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-extrabold font-mono-num text-emerald-800 dark:text-emerald-300">
                    <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{dayGate.countdownLabel ?? 'Terbuka besok pukul 00:00'}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Sambil Menunggu Hari ke-{viewedDay.dayNumber} Besok, Anda Bisa:
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {adaptive.canUseCatchUpToday && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDailyPlanPrefs(selectedVariant, {
                          catchUpModeEnabled: true,
                          lastActiveDate: getTodayDateStr(liveNow),
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      Buka 1 Hari Kejar Ketertinggalan Hari Ini
                    </button>
                  )}
                  {viewedDay.dayNumber > 1 && (
                    <button
                      type="button"
                      onClick={() => handleTrySelectDay(viewedDay.dayNumber - 1)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Ulas Materi Hari ke-{viewedDay.dayNumber - 1}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      openVocabSession(
                        lang,
                        'mixed',
                        adaptive.vocabQuota.dueQuotaToday,
                        adaptive.vocabQuota.newQuotaToday
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Lanjutkan Kosakata ({srsDueCount} due)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('material-bank')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Latihan Tambahan di Bank Materi
                  </button>
                </div>
                {adaptive.catchUpUsedToday && (
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Kuota kejar ketertinggalan (+1 hari ekstra) sudah digunakan hari ini agar ritme retensi SRS tetap aman.
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* ACTIVE OR COMPLETED DAY CONTENT */
            <>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span className={cfg.accentText}>
                      Hari ke-{viewedDay.dayNumber} / {plan.totalDays}
                    </span>
                    <span>·</span>
                    <span>Bulan {viewedDay.monthNumber} · Minggu {viewedDay.weekNumber}</span>
                    <span>·</span>
                    <span>{DAY_KIND_LABEL[viewedDay.dayKind] ?? viewedDay.dayKind}</span>
                    <span>·</span>
                    <span className="font-mono-num">±{viewedDay.totalMinutes} menit</span>
                    {viewedDay.milestoneNote && (
                      <>
                        <span>·</span>
                        <span className="text-indigo-600 dark:text-indigo-400">
                          {viewedDay.milestoneNote}
                        </span>
                      </>
                    )}
                    {dayGate.status === 'completed' && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Tuntas{dayGate.completedDate ? ` (${dayGate.completedDate})` : ''}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {viewedDay.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {viewedDay.objective}
                  </p>
                </div>

                {viewedDay.dayNumber !== stats.activeDay && (
                  <button
                    type="button"
                    onClick={() => {
                      setViewedDayNumber(stats.activeDay);
                      setSelectedMonth(Math.ceil(stats.activeDay / 30));
                      setSelectedWeek(Math.ceil(stats.activeDay / 7));
                    }}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Kembali ke Hari Aktif ({stats.activeDay})
                  </button>
                )}
              </div>

              {/* Strict Mastery Gate Info Banner */}
              {dayGate.status !== 'completed' && (
                <div className="rounded-xl border border-sky-200/80 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/20 px-4 py-3 flex items-start gap-2.5 text-xs text-sky-950 dark:text-sky-200">
                  <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <span className="font-bold">Aturan Kelulusan Hari ke-{viewedDay.dayNumber}:</span>{' '}
                    Selesaikan seluruh materi di bawah ini dan capai nilai baik pada kuis (≥ 80%) serta latihan/drilling (≥ 75%). Setelah lulus, Hari ke-{Math.min(plan.totalDays, viewedDay.dayNumber + 1)} akan terbuka otomatis keesokan harinya pukul 00:00.
                  </p>
                </div>
              )}

              {/* Dedicated Daily Mixed Vocabulary Quota Block (Review Due + New Words) */}
              <DailyVocabQuotaCard
                quota={adaptive.vocabQuota}
                accentBgClass={cfg.accentBg}
                onStartMixedSession={() =>
                  openVocabSession(
                    lang,
                    'mixed',
                    adaptive.vocabQuota.dueQuotaToday,
                    adaptive.vocabQuota.newQuotaToday
                  )
                }
                onStartReviewOnly={() =>
                  openVocabSession(lang, 'review', adaptive.vocabQuota.dueQuotaToday)
                }
                onStartNewWordsOnly={() =>
                  openVocabSession(lang, 'lesson', undefined, adaptive.vocabQuota.newQuotaToday)
                }
              />

              {/* Group A: Materi yang Harus Dipelajari Hari Ini */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  A. Materi yang Harus Dipelajari Hari Ini ({viewedDay.studyTasks.length})
                </h3>
                <div className="space-y-2.5">{viewedDay.studyTasks.map(renderTaskRow)}</div>
              </div>

              {/* Group B: Latihan / Ujian yang Harus Dikerjakan Hari Ini */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  B. Latihan / Kuis / Ujian Wajib Lulus Hari Ini ({viewedDay.practiceTasks.length})
                </h3>
                <div className="space-y-2.5">{viewedDay.practiceTasks.map(renderTaskRow)}</div>
              </div>

              {/* Day Completion Gate Footer */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                {dayGate.status !== 'completed' && !dayGate.allRequirementsMet && (
                  <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/15 p-3.5 space-y-1.5">
                    <p className="text-xs font-extrabold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      Belum Bisa Menyelesaikan Hari ke-{viewedDay.dayNumber} ({dayGate.satisfiedCount}/
                      {dayGate.totalCount} syarat terpenuhi)
                    </p>
                    <ul className="space-y-1 text-xs text-amber-900/90 dark:text-amber-200/90 pl-5 list-disc">
                      {dayGate.unmetReasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono-num">
                    Syarat lulus terpenuhi: {dayGate.satisfiedCount}/{dayGate.totalCount}
                  </div>

                  {dayGate.status === 'completed' ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Hari ke-{viewedDay.dayNumber} Sudah Lulus &amp; Tercatat Selesai
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!dayGate.allRequirementsMet}
                      onClick={handleFinishDay}
                      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                        dayGate.allRequirementsMet
                          ? `${cfg.accentBg} text-white cursor-pointer`
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {dayGate.allRequirementsMet ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                      {dayGate.allRequirementsMet
                        ? viewedDay.dayNumber < plan.totalDays
                          ? `Selesaikan Hari ${viewedDay.dayNumber} (Lanjut Hari ${viewedDay.dayNumber + 1} Besok)`
                          : `Selesaikan Program ${plan.totalDays} Hari`
                        : `Lengkapi Semua Materi & Nilai Baik (${dayGate.satisfiedCount}/${dayGate.totalCount})`}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right 4 Cols: Status & 4-Phase Ladder */}
        <aside className="lg:col-span-4 space-y-5">
          {/* SRS & Quick Action Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Status Memori &amp; Akses Cepat
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] font-semibold text-slate-500">Review SRS Due</p>
                <p className="mt-0.5 text-xl font-extrabold font-mono-num text-slate-900 dark:text-white">
                  {srsDueCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] font-semibold text-slate-500">Streak Belajar</p>
                <p className="mt-0.5 text-xl font-extrabold font-mono-num text-amber-600 dark:text-amber-400">
                  {state.streakDays} hari
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {srsDueCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveView(lang === 'ja' ? 'review' : 'lang-vocab')}
                  className="w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Kerjakan Review SRS ({srsDueCount})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {lang === 'ja' && jaLessonsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveView('lesson')}
                  className="w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Pelajaran Kanji Baru ({jaLessonsCount})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => openExamGuide(selectedVariant, 'pacing', undefined, lang)}
                className="w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Timer className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  Simulator Pacing &amp; Metronome
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openExamGuide(selectedVariant, 'scoring-quiz', undefined, lang)}
                className="w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  Kalkulator Skor &amp; Kuis Strategi
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveView('material-bank')}
                className="w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-slate-500" />
                  Buka Bank Materi Lengkap
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openScriptBootcamp(lang)}
                className="w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/50 dark:bg-indigo-950/25 text-indigo-800 dark:text-indigo-200 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/50 text-xs font-bold transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Languages className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  Bootcamp Aksara &amp; Fondasi (Fase 0)
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  openReadinessCenter({ variantId: selectedVariant, tab: 'diagnostic' }, lang)
                }
                className="w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Tes Diagnostik &amp; Prediksi Lulus
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Multi-Phase Progression Ladder with Verified Phase-Skip Placement */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Peta {plan.phases.length} Fase ({plan.totalMonthsLabel})
              </h3>
              <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                Mulai Nol / Lompat Fase
              </span>
            </div>
            <div className="space-y-2.5">
              {plan.phases.map((p, idx) => {
                const isPhaseLocked = p.dayStart > stats.activeDay;
                const isCurrentPhase = viewedDay.phaseNumber === p.phase;
                const phaseDone = Array.from(
                  { length: p.dayEnd - p.dayStart + 1 },
                  (_, i) => p.dayStart + i
                ).filter((d) => completedDaysSet.has(d)).length;
                const phaseLen = p.dayEnd - p.dayStart + 1;
                const prevPhase = idx > 0 ? plan.phases[idx - 1] : null;
                const canPlacementSkipHere =
                  isPhaseLocked && Boolean(prevPhase?.canSkipToNextPhase);
                return (
                  <div
                    key={p.phase}
                    className={`rounded-xl border p-3 transition-colors ${
                      isPhaseLocked
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/60'
                        : isCurrentPhase
                        ? 'border-sky-500 bg-sky-50/60 dark:bg-sky-950/25'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleTrySelectDay(p.dayStart)}
                      className={`w-full text-left ${
                        isPhaseLocked ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                          {isPhaseLocked && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                          {p.title}
                        </span>
                        <span className="font-mono-num text-slate-500 dark:text-slate-400 shrink-0">
                          H{p.dayStart}–{p.dayEnd} ({phaseDone}/{phaseLen})
                        </span>
                      </div>
                      {p.milestoneBadge && (
                        <p className="mt-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                          {p.milestoneBadge}
                        </p>
                      )}
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        {p.focus}
                      </p>
                    </button>

                    {canPlacementSkipHere && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Sudah mahir fase sebelumnya?
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSkipModalTarget({
                              phaseNumber: p.phase,
                              phaseTitle: p.title,
                              startDay: p.dayStart,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 cursor-pointer whitespace-nowrap"
                        >
                          <FastForward className="w-3 h-3" />
                          Tes Lompat Fase
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </section>

      {/* =================================================================== */}
      {/* 3-LEVEL TIMELINE NAVIGATOR: BULAN -> MINGGU -> GRID 7 HARI         */}
      {/* =================================================================== */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Peta Jadwal Harian (Hari 1 – Hari {plan.totalDays} · {plan.totalMonthsLabel})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih Bulan lalu Minggu untuk menelusuri seluruh kurikulum secara rapi. Hari terbuka berurutan setelah lulus hari sebelumnya.
            </p>
          </div>

          {/* Month Selector Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={selectedMonth <= 1}
              onClick={() => setSelectedMonth((m) => Math.max(1, m - 1))}
              aria-label="Bulan sebelumnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <select
              aria-label="Pilih Bulan Jadwal"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white font-mono-num cursor-pointer"
            >
              {Array.from({ length: totalMonths }, (_, i) => i + 1).map((m) => {
                const startD = (m - 1) * 30 + 1;
                const endD = Math.min(plan.totalDays, m * 30);
                return (
                  <option key={m} value={m}>
                    Bulan {m} (Hari {startD}–{endD})
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              disabled={selectedMonth >= totalMonths}
              onClick={() => setSelectedMonth((m) => Math.min(totalMonths, m + 1))}
              aria-label="Bulan berikutnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {selectedMonth !== Math.ceil(stats.activeDay / 30) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMonth(Math.ceil(stats.activeDay / 30));
                  setSelectedWeek(Math.ceil(stats.activeDay / 7));
                }}
                className="rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 px-2.5 py-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-100 cursor-pointer whitespace-nowrap"
              >
                Bulan Aktif ({Math.ceil(stats.activeDay / 30)})
              </button>
            )}
          </div>
        </div>

        {/* Weeks within Selected Month (4-5 buttons max!) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
          {weeksInSelectedMonth.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setSelectedWeek(w)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono-num transition-colors cursor-pointer whitespace-nowrap ${
                selectedWeek === w
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              Minggu {w}
            </button>
          ))}
        </div>

        {lockedNotice && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 flex items-center justify-between gap-3 text-xs font-semibold text-amber-900 dark:text-amber-200">
            <span className="inline-flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              {lockedNotice}
            </span>
            <button
              type="button"
              onClick={() => setLockedNotice(null)}
              className="text-amber-700 dark:text-amber-300 font-bold hover:underline cursor-pointer shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const isCompleted = completedDaysSet.has(day.dayNumber);
            const isActive = day.dayNumber === stats.activeDay;
            const isWaiting = isActive && stats.isWaitingForTomorrow;
            const isLocked = day.dayNumber > stats.activeDay;
            const isViewing = day.dayNumber === viewedDay.dayNumber;
            return (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => handleTrySelectDay(day.dayNumber)}
                className={`text-left rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-all ${
                  isLocked
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/50 opacity-65 cursor-not-allowed'
                    : isViewing
                    ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/30 ring-1 ring-sky-500/40 cursor-pointer'
                    : isCompleted
                    ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/15 hover:border-emerald-400 cursor-pointer'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                    <span className="font-mono-num text-slate-900 dark:text-white">
                      Hari {day.dayNumber}
                    </span>
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Selesai
                      </span>
                    ) : isWaiting ? (
                      <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                        <Clock className="w-3 h-3" />
                        Besok
                      </span>
                    ) : isActive ? (
                      <span className="text-sky-600 dark:text-sky-400">Aktif</span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-slate-400">
                        <Lock className="w-3 h-3" />
                        Terkunci
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug line-clamp-2">
                    {day.title}
                  </p>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                  {day.studyTasks.length} materi · {day.practiceTasks.length} latihan
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Proficiency & Readiness Summary */}
      <LiveProficiencyCard scope={lang} />
      <ReadinessSummaryStrip scope={lang} />

      {/* Verified Phase-Skip Placement Modal */}
      {skipModalTarget && (
        <PhaseSkipPlacementModal
          open={Boolean(skipModalTarget)}
          variantId={selectedVariant}
          language={lang}
          targetPhaseNumber={skipModalTarget.phaseNumber}
          targetPhaseTitle={skipModalTarget.phaseTitle}
          targetStartDay={skipModalTarget.startDay}
          onClose={() => setSkipModalTarget(null)}
          onPassedSkip={(targetPhaseNum, targetStartDay) => {
            skipDailyPhasesUpTo(selectedVariant, targetPhaseNum, targetStartDay);
            setViewedDayNumber(targetStartDay);
            setSelectedMonth(Math.ceil(targetStartDay / 30));
            setSelectedWeek(Math.ceil(targetStartDay / 7));
          }}
        />
      )}
    </main>
  );
};
