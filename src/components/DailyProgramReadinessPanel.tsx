import React from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Compass,
  Play,
  ShieldAlert,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { DailyVocabQuotaSnapshot } from '../types/examGuide';
import type { PassReadinessReport } from '../types/readiness';

interface DailyReadinessTrioProps {
  report: PassReadinessReport;
  completedDaysCount: number;
  totalDays: number;
  currentPhaseTitle: string;
  fullMocksPassedCount: number;
  vocabQuota: DailyVocabQuotaSnapshot;
  isBehindSchedule: boolean;
  daysBehindCount: number;
  onOpenDiagnostic: () => void;
  onOpenRoadmap: () => void;
  onDrillWeakSection: (sectionId: string, subTypeId?: string) => void;
}

export const DailyReadinessTrio: React.FC<DailyReadinessTrioProps> = ({
  report,
  completedDaysCount,
  totalDays,
  currentPhaseTitle,
  fullMocksPassedCount,
  vocabQuota,
  isBehindSchedule,
  daysBehindCount,
  onOpenDiagnostic,
  onOpenRoadmap,
  onDrillWeakSection,
}) => {
  const daysPct = Math.round((completedDaysCount / Math.max(1, totalDays)) * 100);
  const statusTone =
    report.statusTier === 'ready'
      ? 'text-emerald-700 dark:text-emerald-400'
      : report.statusTier === 'cutoff-risk'
      ? 'text-rose-700 dark:text-rose-400'
      : report.statusTier === 'close'
      ? 'text-sky-700 dark:text-sky-400'
      : 'text-amber-700 dark:text-amber-400';

  const statusBarColor =
    report.statusTier === 'ready'
      ? 'bg-emerald-600'
      : report.statusTier === 'cutoff-risk'
      ? 'bg-rose-600'
      : report.statusTier === 'close'
      ? 'bg-sky-600'
      : 'bg-amber-500';

  const StatusIcon =
    report.statusTier === 'ready'
      ? ShieldCheck
      : report.statusTier === 'cutoff-risk'
      ? ShieldAlert
      : TrendingUp;

  const weakestSection = report.bottleneckSection;
  const visibleSections = report.sectionMetrics.slice(0, 4);

  return (
    <section
      aria-label="Ringkasan kesiapan lulus terpadu"
      className="grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      {/* 1. Skor Prediksi & Probabilitas Lulus */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1 · Skor Prediksi
            </span>
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${statusTone}`}>
              <StatusIcon className="w-3.5 h-3.5 shrink-0" />
              {report.statusLabel}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <div>
              <p className="text-2xl font-extrabold font-mono-num text-slate-900 dark:text-white tracking-tight">
                {report.estimatedScaledLabel}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                Target aman: {report.targetScoreLabel}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className={`text-xl font-extrabold font-mono-num ${statusTone}`}>
                {report.passProbabilityPct}%
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">peluang lulus</p>
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${statusBarColor}`}
              style={{ width: `${Math.max(4, report.passProbabilityPct)}%` }}
            />
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {report.hasDiagnosticBaseline
              ? report.statusSummary
              : 'Kerjakan Tes Diagnostik 12 soal agar prediksi skor mencerminkan posisi awal Anda.'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={report.hasDiagnosticBaseline ? onOpenRoadmap : onOpenDiagnostic}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>
              {report.hasDiagnosticBaseline ? 'Lihat Peta Kesiapan' : 'Mulai Diagnostik Awal'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Progres Target (Hari, Kosakata, Simulasi Utuh) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2 · Progres Target
            </span>
            <span
              className={`text-[11px] font-bold font-mono-num ${
                isBehindSchedule
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {isBehindSchedule ? `Tertinggal ${Math.max(1, daysBehindCount)}h` : 'Sesuai Jadwal'}
            </span>
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Hari Program
                </span>
                <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {completedDaysCount}/{totalDays} ({daysPct}%)
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${Math.max(daysPct, 2)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {vocabQuota.vocabUnitLabel}
                </span>
                <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {vocabQuota.startedCount.toLocaleString('id-ID')}/
                  {vocabQuota.vocabGoal.toLocaleString('id-ID')} ({vocabQuota.progressPct}%)
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${Math.max(vocabQuota.progressPct, vocabQuota.startedCount > 0 ? 2 : 0)}%` }}
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Fase aktif: <span className="font-semibold text-slate-900 dark:text-white">{currentPhaseTitle}</span>
            {' · '}
            <span className="font-mono-num font-semibold">
              {fullMocksPassedCount}/3 simulasi lulus
            </span>
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span>
            Mantap SRS (Guru+):{' '}
            <strong className="font-mono-num text-slate-800 dark:text-slate-200">
              {vocabQuota.masteredCount.toLocaleString('id-ID')}
            </strong>
          </span>
          <span className="font-mono-num">
            {vocabQuota.onTrackDeltaPct >= 0
              ? `+${vocabQuota.onTrackDeltaPct}% dari kurva`
              : `${vocabQuota.onTrackDeltaPct}% dari kurva`}
          </span>
        </div>
      </div>

      {/* 3. Penguasaan Komponen & Risiko Cutoff */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              3 · Penguasaan Komponen
            </span>
            {report.hasSectionalCutoff && (
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Ada cutoff seksi
              </span>
            )}
          </div>

          {visibleSections.length > 0 ? (
            <div className="space-y-2">
              {visibleSections.map((sec) => {
                const acc = sec.accuracyPct;
                const tierLabel =
                  sec.cutoffStatus === 'critical'
                    ? 'Risiko Cutoff'
                    : sec.cutoffStatus === 'borderline'
                    ? 'Perlu Kuat'
                    : sec.cutoffStatus === 'safe'
                    ? 'Aman'
                    : 'Belum Diuji';
                const tierText =
                  sec.cutoffStatus === 'critical'
                    ? 'text-rose-700 dark:text-rose-400'
                    : sec.cutoffStatus === 'borderline'
                    ? 'text-amber-700 dark:text-amber-400'
                    : sec.cutoffStatus === 'safe'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500';
                const barCls =
                  sec.cutoffStatus === 'critical'
                    ? 'bg-rose-600'
                    : sec.cutoffStatus === 'borderline'
                    ? 'bg-amber-500'
                    : sec.cutoffStatus === 'safe'
                    ? 'bg-emerald-600'
                    : 'bg-slate-300 dark:bg-slate-700';

                return (
                  <div key={sec.sectionId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {sec.sectionTitle}
                      </span>
                      <span className={`font-mono-num font-bold shrink-0 ${tierText}`}>
                        {acc !== null ? `${acc}% · ${tierLabel}` : tierLabel}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barCls}`}
                        style={{ width: `${acc !== null ? Math.max(4, acc) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Belum ada riwayat latihan per seksi. Mulai Diagnostik atau Drilling pertama untuk memetakan kekuatan tiap komponen ujian.
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          {weakestSection && weakestSection.accuracyPct !== null ? (
            <button
              type="button"
              onClick={() =>
                onDrillWeakSection(weakestSection.sectionId, weakestSection.weakestSubTypeId)
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Perkuat {weakestSection.sectionTitle} ({weakestSection.accuracyPct}%)
              </span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenDiagnostic}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 shrink-0" />
              <span>Ukur Akurasi Tiap Komponen</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

interface DailyVocabQuotaCardProps {
  quota: DailyVocabQuotaSnapshot;
  accentBgClass: string;
  onStartMixedSession: () => void;
  onStartReviewOnly: () => void;
  onStartNewWordsOnly: () => void;
}

export const DailyVocabQuotaCard: React.FC<DailyVocabQuotaCardProps> = ({
  quota,
  accentBgClass,
  onStartMixedSession,
  onStartReviewOnly,
  onStartNewWordsOnly,
}) => {
  const duePct =
    quota.dueQuotaToday > 0
      ? Math.min(100, Math.round((quota.dueDoneToday / quota.dueQuotaToday) * 100))
      : 100;
  const newPct =
    quota.newQuotaToday > 0
      ? Math.min(100, Math.round((quota.newDoneToday / quota.newQuotaToday) * 100))
      : 100;

  const needReviewFirst = quota.dueDoneToday < quota.dueQuotaToday && quota.dueCount > 0;
  const needNewWords = quota.newDoneToday < quota.newQuotaToday && quota.remainingVocab > 0;
  const primaryLabel = quota.isQuotaMet
    ? 'Kuota Kosakata Hari Ini Tuntas · Tambah Latihan'
    : needReviewFirst
    ? `Mulai Sesi Kosakata (Prioritas ${Math.max(1, quota.dueQuotaToday - quota.dueDoneToday)} Review)`
    : needNewWords
    ? `Lanjutkan ${Math.max(1, quota.newQuotaToday - quota.newDoneToday)} Kata Baru Hari Ini`
    : 'Buka Latihan Kosakata';

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
        quota.isQuotaMet
          ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/15'
          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            <BookMarked className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Target Kosakata Harian (Review + Kata Baru)</span>
            {quota.isQuotaMet && (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 normal-case font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Tuntas
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-mono-num">
            Estimasi ±{quota.estimatedMinutes} menit · Target total{' '}
            {quota.vocabGoal.toLocaleString('id-ID')} {quota.vocabUnitLabel.toLowerCase()} (
            {quota.progressPct}% terpelajari)
          </p>
        </div>

        {quota.recoveryModeActive && (
          <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 shrink-0">
            Mode Pemulihan Retensi Aktif
          </span>
        )}
      </div>

      {/* Dual Progress Meters: Due SRS Review + New Words */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              Review Jatuh Tempo
            </span>
            <span className="font-mono-num font-extrabold text-slate-900 dark:text-white">
              {quota.dueDoneToday} / {quota.dueQuotaToday}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                duePct >= 100 ? 'bg-emerald-600' : 'bg-indigo-600'
              }`}
              style={{ width: `${duePct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
            {quota.dueCount > quota.dueQuotaToday
              ? `${quota.dueCount} total jatuh tempo (dibatasi ${quota.dueQuotaToday}/hari agar tidak burnout)`
              : quota.dueCount === 0
              ? 'Tidak ada antrean jatuh tempo saat ini'
              : `${quota.dueCount} kartu siap diulas hari ini`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              Kata Baru Hari Ini
            </span>
            <span className="font-mono-num font-extrabold text-slate-900 dark:text-white">
              {quota.newDoneToday} / {quota.newQuotaToday}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                newPct >= 100 ? 'bg-emerald-600' : 'bg-sky-600'
              }`}
              style={{ width: `${newPct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
            {quota.recoveryModeActive
              ? 'Ditahan sementara separuh agar antrean review stabil dulu'
              : quota.remainingVocab > 0
              ? `Sisa ${quota.remainingVocab.toLocaleString('id-ID')} kata menuju target ujian`
              : 'Target kosakata inti sudah terpenuhi — fokus penguatan konteks'}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onStartMixedSession}
          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer ${
            quota.isQuotaMet ? 'bg-emerald-600 hover:bg-emerald-700' : accentBgClass
          }`}
        >
          <Play className="w-3.5 h-3.5" />
          <span>{primaryLabel}</span>
        </button>

        <button
          type="button"
          onClick={onStartReviewOnly}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Review Saja ({quota.dueCount})
        </button>

        <button
          type="button"
          onClick={onStartNewWordsOnly}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Kata Baru ({quota.newQuotaToday}/hari)
        </button>
      </div>
    </div>
  );
};
