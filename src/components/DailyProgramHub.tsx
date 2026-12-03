import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Flame,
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
  computeDailyPlanStats,
  evaluateDayGate,
  getDailyStudyPlan,
  getDefaultVariantForLanguage,
  getVariantsForLanguage,
} from '../data/dailyCurriculumEngine';
import { getExamGuideBlueprint } from '../data/examGuides';
import { EXAM_VARIANT_CATALOG } from '../data/examPackageLoader';
import type { DailyStudyTask, DailyTaskActionTarget } from '../types/examGuide';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import { LiveProficiencyCard } from './LiveProficiencyCard';
import { ReadinessSummaryStrip } from './ReadinessSummaryStrip';

interface DailyProgramHubProps {
  scope: 'all' | SupportedLanguageId;
}

const SKILL_LABEL: Record<string, string> = {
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
    toggleDailyTaskDone,
    markDailyTaskVisited,
    completeDailyDayAndAdvance,
    updateDailyPlanPrefs,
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
        }
      }
    }
    return { ja: availableReviews.length, en, ar };
  }, [availableReviews.length, liveNow, state.langSrsProgress, state.settings.vacationMode]);

  // =========================================================================
  // UNIFIED ALL-LANGUAGE DAILY OVERVIEW (scope === 'all')
  // =========================================================================
  if (scope === 'all') {
    const langs: SupportedLanguageId[] = ['ja', 'en', 'ar'];
    const totalDue = srsDueCounts.ja + srsDueCounts.en + srsDueCounts.ar;

    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 pb-16 min-w-0">
        {/* Hero Header */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Program Harian Bertahap · Wajib Lulus Sebelum Lanjut Besok
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Jadwal Belajar &amp; Latihan Ujian Hari Ini
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Selesaikan seluruh materi, kuis (min. 80%), dan latihan drilling (min. 75%) di hari aktif Anda. Hari berikutnya akan terbuka otomatis keesokan harinya pukul 00:00.
            </p>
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

        {/* 3 Language Daily Program Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {langs.map((lang) => {
            const cfg = LANG_CONFIG[lang];
            const variantId =
              state.examStudyPlans?.[lang]?.variantId ??
              getDefaultVariantForLanguage(lang, activeExamTrack ?? undefined, state.currentLevel);
            const plan = getDailyStudyPlan(variantId);
            const guide = getExamGuideBlueprint(variantId);
            const progress = state.dailyPlanProgress?.[variantId];
            const stats = computeDailyPlanStats(plan, progress, liveNow);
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
                          : `Day ${stats.activeDay} · ${activeDayObj.phaseTitle}`}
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
                          Syarat lulus hari ini: {gate.satisfiedCount}/{gate.totalCount} terpenuhi · ±
                          {activeDayObj.totalMinutes} mnt
                        </p>
                      </>
                    )}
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
  // SINGLE-LANGUAGE DAILY PROGRAM HUB ('ja' | 'en' | 'ar')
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
        }
      }}
      activeExamTrack={activeExamTrack}
      setActiveExamTrack={setActiveExamTrack}
      toggleDailyTaskDone={toggleDailyTaskDone}
      completeDailyDayAndAdvance={completeDailyDayAndAdvance}
      updateDailyPlanPrefs={updateDailyPlanPrefs}
    />
  );
};

interface LanguageDailyWorkspaceProps {
  lang: SupportedLanguageId;
  liveNow: number;
  srsDueCount: number;
  jaLessonsCount: number;
  activeExamTrack: string | null;
  setActiveExamTrack: (track: 'toefl-itp' | 'toefl-ibt' | 'ielts' | 'toeic' | 'toafl' | null) => void;
  onOpenAction: (variantId: ExamVariantId, taskId: string, target: DailyTaskActionTarget) => void;
  toggleDailyTaskDone: (variantId: ExamVariantId, taskId: string) => void;
  completeDailyDayAndAdvance: (
    variantId: ExamVariantId,
    dayNumber: number,
    taskIdsToMarkDone?: string[]
  ) => void;
  updateDailyPlanPrefs: (
    variantId: ExamVariantId,
    prefs: { paceMode?: 'normal' | 'intensive'; targetExamDate?: string | null }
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
}) => {
  const { state, setActiveView, openExamGuide, openReadinessCenter } = useApp();
  const cfg = LANG_CONFIG[lang];
  const variants = useMemo(() => getVariantsForLanguage(lang), [lang]);

  const defaultVariant = useMemo(
    () => getDefaultVariantForLanguage(lang, activeExamTrack ?? undefined, state.currentLevel),
    [lang, activeExamTrack, state.currentLevel]
  );

  const [selectedVariant, setSelectedVariant] = useState<ExamVariantId>(defaultVariant);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!variants.includes(selectedVariant)) {
      setSelectedVariant(defaultVariant);
    }
  }, [variants, selectedVariant, defaultVariant]);

  const plan = useMemo(() => getDailyStudyPlan(selectedVariant), [selectedVariant]);
  const guide = useMemo(() => getExamGuideBlueprint(selectedVariant), [selectedVariant]);
  const progress = state.dailyPlanProgress?.[selectedVariant];
  const stats = useMemo(
    () => computeDailyPlanStats(plan, progress, liveNow),
    [plan, progress, liveNow]
  );

  const [viewedDayNumber, setViewedDayNumber] = useState<number>(stats.activeDay);
  const [selectedWeek, setSelectedWeek] = useState<number>(Math.ceil(stats.activeDay / 7));

  useEffect(() => {
    setViewedDayNumber(stats.activeDay);
    setSelectedWeek(Math.ceil(stats.activeDay / 7));
    setLockedNotice(null);
  }, [selectedVariant, stats.activeDay]);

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

  const totalWeeks = Math.ceil(plan.totalDays / 7);
  const weekDays = useMemo(
    () => plan.days.filter((d) => d.weekNumber === selectedWeek),
    [plan.days, selectedWeek]
  );

  const handleSelectVariant = (vId: ExamVariantId) => {
    setSelectedVariant(vId);
    setLockedNotice(null);
    if (
      vId === 'toefl-itp' ||
      vId === 'toefl-ibt' ||
      vId === 'ielts' ||
      vId === 'toeic' ||
      vId === 'toafl'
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
    setSelectedWeek(Math.ceil(dayNumber / 7));
  };

  const handleFinishDay = () => {
    if (!dayGate.allRequirementsMet || dayGate.status === 'completed') return;
    const ids = allTodayTasks.map((t) => t.id);
    completeDailyDayAndAdvance(selectedVariant, viewedDay.dayNumber, ids);
    const next = Math.min(plan.totalDays, viewedDay.dayNumber + 1);
    setViewedDayNumber(next);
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
              {cfg.subtitle} · Program {plan.totalDays} Hari Bertahap
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {guide.title} — Jadwal Belajar &amp; Ujian Harian
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Progres:{' '}
              <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                {stats.completedDaysCount}/{stats.totalDays} hari ({stats.completionPct}%)
              </span>{' '}
              · Rata-rata{' '}
              <span className="font-mono-num font-semibold">{plan.avgMinutesPerDay} mnt/hari</span>{' '}
              · Target{' '}
              <span className="font-mono-num font-semibold">{guide.scoring.passingRuleSummary}</span>
            </p>
          </div>

          {/* Target Exam Date & Countdown */}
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
                  })
                }
                className="bg-transparent text-slate-900 dark:text-white font-mono-num font-bold focus:outline-none cursor-pointer"
              />
            </label>
            {stats.daysUntilExam !== null && (
              <span className="text-xs font-mono-num font-extrabold text-sky-700 dark:text-sky-400">
                {stats.daysUntilExam > 0 ? `H-${stats.daysUntilExam} menuju ujian` : 'Hari Ujian Tiba'}
              </span>
            )}
          </div>
        </div>

        {/* Variant Switcher */}
        {variants.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
              Target Ujian:
            </span>
            {variants.map((vId) => {
              const meta = EXAM_VARIANT_CATALOG.find((v) => v.id === vId);
              const vPlan = getDailyStudyPlan(vId);
              const active = vId === selectedVariant;
              return (
                <button
                  key={vId}
                  type="button"
                  onClick={() => handleSelectVariant(vId)}
                  className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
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
        )}

        {/* Overall Progress Bar */}
        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-sky-600 transition-all duration-300"
            style={{ width: `${Math.max(stats.completionPct, 2)}%` }}
          />
        </div>
      </section>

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
                    onClick={() => setActiveView(lang === 'ja' ? 'review' : 'lang-vocab')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Review SRS ({srsDueCount} due)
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
              </div>
            </div>
          ) : (
            /* ACTIVE OR COMPLETED DAY CONTENT */
            <>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span className={cfg.accentText}>
                      Hari ke-{viewedDay.dayNumber} / Day {viewedDay.dayNumber}
                    </span>
                    <span>·</span>
                    <span>Minggu {viewedDay.weekNumber}</span>
                    <span>·</span>
                    <span>{DAY_KIND_LABEL[viewedDay.dayKind] ?? viewedDay.dayKind}</span>
                    <span>·</span>
                    <span className="font-mono-num">±{viewedDay.totalMinutes} menit</span>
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

          {/* 4-Phase Progression Ladder */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Peta 4 Fase Program ({plan.totalDays} Hari)
            </h3>
            <div className="space-y-2.5">
              {plan.phases.map((p) => {
                const isPhaseLocked = p.dayStart > stats.activeDay;
                const isCurrentPhase = viewedDay.phaseNumber === p.phase;
                const phaseDone = Array.from(
                  { length: p.dayEnd - p.dayStart + 1 },
                  (_, i) => p.dayStart + i
                ).filter((d) => completedDaysSet.has(d)).length;
                const phaseLen = p.dayEnd - p.dayStart + 1;
                return (
                  <button
                    key={p.phase}
                    type="button"
                    onClick={() => handleTrySelectDay(p.dayStart)}
                    className={`w-full text-left rounded-xl border p-3 transition-colors ${
                      isPhaseLocked
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/60 opacity-65 cursor-not-allowed'
                        : isCurrentPhase
                        ? 'border-sky-500 bg-sky-50/60 dark:bg-sky-950/25 cursor-pointer'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                        {isPhaseLocked && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                        {p.title}
                      </span>
                      <span className="font-mono-num text-slate-500 dark:text-slate-400">
                        H{p.dayStart}–H{p.dayEnd} ({phaseDone}/{phaseLen})
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {p.focus}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </section>

      {/* =================================================================== */}
      {/* WEEKLY DAY TIMELINE MAP (STRICTLY SEQUENTIAL LOCKED DAYS)           */}
      {/* =================================================================== */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Peta Jadwal Mingguan (Hari 1 – Hari {plan.totalDays})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Setiap hari terbuka secara berurutan keesokan harinya setelah hari sebelumnya diselesaikan dengan nilai baik.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setSelectedWeek(w)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono-num transition-colors cursor-pointer ${
                  selectedWeek === w
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Minggu {w}
              </button>
            ))}
          </div>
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
    </main>
  );
};
