import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Compass,
  Play,
  ShieldAlert,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getExamVariantMeta } from '../data/examPackageLoader';
import type { SupportedLanguageId } from '../types/language';
import {
  computePassReadinessReport,
  resolveStudyPlanForLanguage,
} from '../utils/readinessEngine';

interface ReadinessSummaryStripProps {
  /** Pass 'all' on Unified Home, or a specific language on JA/EN/AR workspace home */
  scope: 'all' | SupportedLanguageId;
}

export const ReadinessSummaryStrip: React.FC<ReadinessSummaryStripProps> = ({ scope }) => {
  const { state, dataset, openReadinessCenter } = useApp();

  const targetLang: SupportedLanguageId = useMemo(() => {
    if (scope !== 'all') return scope;
    // On Unified Home, prefer the language with the most recent diagnostic or saved plan, else 'ja'
    const latestDiag = [...(state.diagnosticHistory ?? [])].sort(
      (a, b) => b.completedAt - a.completedAt
    )[0];
    if (latestDiag) return latestDiag.language;
    const savedPlans = Object.values(state.examStudyPlans ?? {}).sort(
      (a, b) => b.updatedAt - a.updatedAt
    );
    if (savedPlans[0]) return savedPlans[0].language;
    return 'ja';
  }, [scope, state.diagnosticHistory, state.examStudyPlans]);

  const plan = useMemo(
    () => resolveStudyPlanForLanguage(state, targetLang),
    [state, targetLang]
  );

  const report = useMemo(
    () =>
      computePassReadinessReport({
        state,
        dataset,
        language: targetLang,
        manifestItems: [],
        overrideVariantId: plan.variantId,
      }),
    [state, dataset, targetLang, plan.variantId]
  );

  const variantMeta = getExamVariantMeta(plan.variantId);
  const completedMissions = report.dailyMissions.filter((m) => m.autoCompleted).length;

  const statusVisual =
    report.statusTier === 'ready'
      ? { icon: ShieldCheck, textClass: 'text-emerald-700 dark:text-emerald-400' }
      : report.statusTier === 'cutoff-risk'
      ? { icon: ShieldAlert, textClass: 'text-rose-700 dark:text-rose-400' }
      : report.statusTier === 'close'
      ? { icon: TrendingUp, textClass: 'text-sky-700 dark:text-sky-400' }
      : { icon: Compass, textClass: 'text-amber-700 dark:text-amber-400' };
  const StatusIcon = statusVisual.icon;

  const accentBtnClass =
    targetLang === 'ja'
      ? 'bg-[#E11D48] hover:bg-[#BE123C]'
      : targetLang === 'en'
      ? 'bg-[#2563EB] hover:bg-[#1D4ED8]'
      : targetLang === 'ar'
      ? 'bg-[#059669] hover:bg-[#047857]'
      : targetLang === 'ko'
      ? 'bg-[#4F46E5] hover:bg-[#4338CA]'
      : 'bg-[#0284C7] hover:bg-[#0369A1]';

  return (
    <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Pass Probability + Status + Meta */}
        <div className="flex items-start gap-4 min-w-0">
          <div className="shrink-0 flex flex-col items-center justify-center w-20 h-20 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80">
            <span className="font-display font-mono-num tabular-nums text-2xl font-extrabold text-slate-900 dark:text-white leading-none">
              {report.passProbabilityPct}%
            </span>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
              Peluang Lulus
            </span>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {variantMeta.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num tabular-nums">Target {report.targetScoreLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                H-{report.daysUntilExam}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num tabular-nums">
                Misi hari ini {completedMissions}/{report.dailyMissions.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Kesiapan Ujian &amp; Lab Pemahaman Aktif
              </h2>
              <span className={`inline-flex items-center gap-1 text-xs font-bold ${statusVisual.textClass}`}>
                <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                {report.statusLabel}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 max-w-2xl leading-relaxed">
              {report.statusSummary}
            </p>
          </div>
        </div>

        {/* Right: Concrete Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              openReadinessCenter(
                { variantId: plan.variantId, tab: 'roadmap' },
                scope === 'all' ? 'all' : targetLang
              )
            }
            className={`px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${accentBtnClass}`}
          >
            <Target className="w-4 h-4" />
            Roadmap &amp; Prediksi
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              openReadinessCenter(
                {
                  variantId: plan.variantId,
                  tab: report.hasDiagnosticBaseline ? 'active-lab' : 'diagnostic',
                  activeLabMode: 'cloze',
                },
                scope === 'all' ? 'all' : targetLang
              )
            }
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            {report.hasDiagnosticBaseline ? (
              <>
                <BookOpenCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                Lab Aktif
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 fill-current" />
                Tes Diagnostik (12 Soal)
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
