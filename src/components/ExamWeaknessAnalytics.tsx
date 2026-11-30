import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  FileSearch,
  Minus,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeWeaknessDiagnostics,
  formatExamClock,
  getExamVariantMeta,
} from '../data/examPackageLoader';
import type {
  ExamPackageManifestItem,
  ExamVariantId,
  FullExamAttemptRecord,
  WeaknessTier,
} from '../types/examPackage';

interface ExamWeaknessAnalyticsProps {
  variantId: ExamVariantId;
  manifestItems: ExamPackageManifestItem[];
  onLaunchDrill: (sectionId: string, subTypeId: string) => void;
  onOpenAttemptReview: (attempt: FullExamAttemptRecord) => void;
}

const TIER_META: Record<
  WeaknessTier,
  { label: string; textClass: string; barClass: string; icon: React.ReactNode }
> = {
  critical: {
    label: 'Kritis (<55%)',
    textClass: 'text-rose-700 dark:text-rose-400',
    barClass: 'bg-rose-500',
    icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />,
  },
  'needs-work': {
    label: 'Perlu Penguatan',
    textClass: 'text-amber-700 dark:text-amber-400',
    barClass: 'bg-amber-500',
    icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
  },
  stable: {
    label: 'Cukup Stabil',
    textClass: 'text-sky-700 dark:text-sky-400',
    barClass: 'bg-sky-500',
    icon: <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />,
  },
  strong: {
    label: 'Kuat (≥90%)',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    barClass: 'bg-emerald-500',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
  },
  untested: {
    label: 'Belum Diuji',
    textClass: 'text-slate-500 dark:text-slate-400',
    barClass: 'bg-slate-300 dark:bg-slate-700',
    icon: <Minus className="w-3.5 h-3.5 text-slate-400" />,
  },
};

export const ExamWeaknessAnalytics: React.FC<ExamWeaknessAnalyticsProps> = ({
  variantId,
  manifestItems,
  onLaunchDrill,
  onOpenAttemptReview,
}) => {
  const { state } = useApp();
  const variantMeta = getExamVariantMeta(variantId);

  const [sortBy, setSortBy] = useState<'weakest' | 'attempts' | 'section'>('weakest');

  const diagnostics = useMemo(
    () =>
      computeWeaknessDiagnostics(
        variantId,
        manifestItems,
        state.examComponentStats,
        state.examWrongQuestionIds
      ),
    [manifestItems, state.examComponentStats, state.examWrongQuestionIds, variantId]
  );

  const sortedItems = useMemo(() => {
    const arr = [...diagnostics.items];
    if (sortBy === 'attempts') {
      arr.sort((a, b) => b.attempts - a.attempts);
    } else if (sortBy === 'section') {
      arr.sort((a, b) => a.sectionTitle.localeCompare(b.sectionTitle));
    }
    return arr;
  }, [diagnostics.items, sortBy]);

  const variantAttempts = useMemo(
    () =>
      (state.fullExamAttempts ?? [])
        .filter((a) => a.variantId === variantId)
        .sort((a, b) => b.completedAt - a.completedAt),
    [state.fullExamAttempts, variantId]
  );

  const variantDrills = useMemo(
    () =>
      (state.examDrillingHistory ?? [])
        .filter((d) => d.variantId === variantId)
        .sort((a, b) => b.completedAt - a.completedAt)
        .slice(0, 10),
    [state.examDrillingHistory, variantId]
  );

  const bestAttempt = useMemo(() => {
    if (variantAttempts.length === 0) return null;
    return variantAttempts.reduce((best, cur) =>
      cur.scaledTotal > best.scaledTotal ? cur : best
    );
  }, [variantAttempts]);

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-1 min-w-0">
          <div className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            Akurasi Komulatif ({variantMeta.shortLabel})
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-num text-slate-900 dark:text-white">
            {diagnostics.overallAccuracyPct !== null ? `${diagnostics.overallAccuracyPct}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
            {diagnostics.totalPracticedItems} butir soal teranalisis
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-1 min-w-0">
          <div className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            Skor Simulasi Terbaik
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-num text-sky-700 dark:text-sky-400 truncate">
            {bestAttempt ? bestAttempt.scaledLabel.split(' ')[0] : '—'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {bestAttempt ? bestAttempt.benchmarkLabel : variantMeta.targetScoreLabel}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-1 min-w-0">
          <div className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            Komponen Kritis / Perlu Penguatan
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-num text-rose-600 dark:text-rose-400">
            {
              diagnostics.items.filter(
                (i) => i.tier === 'critical' || i.tier === 'needs-work'
              ).length
            }
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            dari {diagnostics.items.length} sub-tipe terukur
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-1 min-w-0">
          <div className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Riwayat Uji &amp; Drilling
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-num text-slate-900 dark:text-white">
            {variantAttempts.length + variantDrills.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
            {variantAttempts.length} ujian penuh · {variantDrills.length} sesi drilling
          </div>
        </div>
      </div>

      {/* Automatic Top 3 Prioritized Recommendations */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Saran Prioritas Latihan Otomatis
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {diagnostics.totalPracticedItems > 0
                ? 'Diurutkan dari komponen dengan akurasi terendah dan dampak peningkatan skor terbesar.'
                : 'Belum ada data uji untuk jalur ini. Mulai dari 3 komponen pondasi di bawah atau kerjakan Paket 1 untuk pemetaan diagnostik penuh.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {diagnostics.topRecommendations.map((rec, idx) => {
            const meta = TIER_META[rec.tier];
            return (
              <div
                key={`${rec.sectionId}-${rec.subTypeId}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num font-bold text-slate-500 dark:text-slate-400">
                      Prioritas #{idx + 1}
                    </span>
                    <span className={`inline-flex items-center gap-1 font-bold ${meta.textClass}`}>
                      {meta.icon}
                      {meta.label}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                      {rec.subTypeLabel}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {rec.sectionTitle}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono-num pt-1">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {rec.accuracyPct !== null
                        ? `Akurasi ${rec.accuracyPct}% (${rec.correct}/${rec.attempts})`
                        : 'Belum diuji'}
                    </span>
                    <span className="text-sky-700 dark:text-sky-400 font-semibold">
                      {rec.estimatedScoreImpactLabel}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchDrill(rec.sectionId, rec.subTypeId)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" />
                  Latih Sekarang
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section Mastery Overview */}
      {diagnostics.sectionSummaries.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            Ringkasan Penguasaan Per Seksi
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {diagnostics.sectionSummaries.map((sec) => {
              const meta = TIER_META[sec.tier];
              const width = sec.accuracyPct ?? 0;
              return (
                <div
                  key={sec.sectionId}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {sec.sectionTitle}
                  </div>
                  <div className="flex items-baseline justify-between font-mono-num">
                    <span className={`text-xl font-extrabold ${meta.textClass}`}>
                      {sec.accuracyPct !== null ? `${sec.accuracyPct}%` : '—'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {sec.correct}/{sec.attempts} soal
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${meta.barClass}`}
                      style={{ width: `${Math.min(100, width)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Sub-Type Diagnostic Table (Stacked Cards on Mobile, Full Table on md+) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Matriks Diagnostik Semua Sub-Tipe ({variantMeta.label})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gabungan hasil seluruh paket ujian penuh dan sesi drilling komponen.
            </p>
          </div>
          <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950 text-[11px] sm:text-xs gap-0.5 shrink-0">
            {(
              [
                ['weakest', 'Terlemah'],
                ['attempts', 'Terbanyak'],
                ['section', 'Per Seksi'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSortBy(k)}
                className={`px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[38px] sm:min-h-[32px] rounded-lg font-semibold cursor-pointer text-center ${
                  sortBy === k
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Stacked Diagnostic Cards (<md) — Zero Horizontal Cutoff */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          {sortedItems.map((item) => {
            const meta = TIER_META[item.tier];
            return (
              <div
                key={`mob-${item.sectionId}-${item.subTypeId}`}
                className="p-3.5 space-y-2.5 bg-white dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug break-words">
                      {item.subTypeLabel}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                      {item.sectionTitle}
                      {item.wrongPoolCount > 0 ? ` · ${item.wrongPoolCount} salah` : ''}
                    </div>
                  </div>
                  <div className={`text-base font-mono-num font-extrabold shrink-0 ${meta.textClass}`}>
                    {item.accuracyPct !== null ? `${item.accuracyPct}%` : '—'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                    <span className={`inline-flex items-center gap-1 font-bold ${meta.textClass}`}>
                      {meta.icon}
                      {meta.label}
                    </span>
                    <span className="font-mono-num text-slate-500 dark:text-slate-400">
                      {item.attempts > 0 ? `${item.correct}/${item.attempts} soal` : '0 diuji'}
                    </span>
                    {item.avgSecPerQuestion !== null && (
                      <span className="font-mono-num text-slate-500 dark:text-slate-400">
                        · {item.avgSecPerQuestion} dtk
                      </span>
                    )}
                    {item.trendDeltaPct !== null && item.trendDeltaPct !== 0 && (
                      <span
                        className={`inline-flex items-center font-mono-num font-bold ${
                          item.trendDeltaPct > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {item.trendDeltaPct > 0 ? `+${item.trendDeltaPct}%` : `${item.trendDeltaPct}%`}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onLaunchDrill(item.sectionId, item.subTypeId)}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 font-bold text-xs cursor-pointer shrink-0"
                  >
                    Latih →
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop & Tablet Tabular Matrix (md+) */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Komponen / Sub-Tipe</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Diuji</th>
                <th className="px-4 py-3 text-right">Akurasi</th>
                <th className="px-4 py-3 text-right">Tren</th>
                <th className="px-4 py-3 text-right">Rata Waktu</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedItems.map((item) => {
                const meta = TIER_META[item.tier];
                return (
                  <tr
                    key={`${item.sectionId}-${item.subTypeId}`}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {item.subTypeLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.sectionTitle}
                        {item.wrongPoolCount > 0 ? ` · ${item.wrongPoolCount} soal pernah salah` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 font-bold whitespace-nowrap ${meta.textClass}`}>
                        {meta.icon}
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                      {item.attempts > 0 ? `${item.correct}/${item.attempts}` : '0'}
                    </td>
                    <td className={`px-4 py-3 text-right font-mono-num font-extrabold ${meta.textClass}`}>
                      {item.accuracyPct !== null ? `${item.accuracyPct}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num">
                      {item.trendDeltaPct === null ? (
                        <span className="text-slate-400">—</span>
                      ) : item.trendDeltaPct > 0 ? (
                        <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-bold">
                          <ArrowUp className="w-3 h-3" />+{item.trendDeltaPct}%
                        </span>
                      ) : item.trendDeltaPct < 0 ? (
                        <span className="inline-flex items-center gap-0.5 text-rose-600 dark:text-rose-400 font-bold">
                          <ArrowDown className="w-3 h-3" />
                          {item.trendDeltaPct}%
                        </span>
                      ) : (
                        <span className="text-slate-500">0%</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-slate-600 dark:text-slate-400">
                      {item.avgSecPerQuestion !== null ? `${item.avgSecPerQuestion} dtk` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onLaunchDrill(item.sectionId, item.subTypeId)}
                        className="font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Latih →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attempt History Log */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          Riwayat Paket Ujian Penuh ({variantMeta.label})
        </h3>
        {variantAttempts.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 leading-relaxed">
            Belum ada riwayat penyelesaian paket ujian penuh untuk {variantMeta.label}. Kerjakan paket pada tab <strong>Paket Ujian Utuh</strong> untuk melihat skor resmi dan membuka pembahasan lengkap di sini.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {variantAttempts.map((att) => (
              <div
                key={att.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                    <span>{att.packageTitle}</span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="font-mono-num text-sky-700 dark:text-sky-400">
                      {att.scaledLabel}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 font-mono-num">
                    <span>{new Date(att.completedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <span>·</span>
                    <span>
                      {att.totalCorrect}/{att.totalQuestions} benar
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatExamClock(att.elapsedSec)}
                    </span>
                    {att.pauseCount > 0 && (
                      <>
                        <span>·</span>
                        <span>Jeda {att.pauseCount}×</span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAttemptReview(att)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  <FileSearch className="w-3.5 h-3.5" />
                  Buka Pembahasan
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
