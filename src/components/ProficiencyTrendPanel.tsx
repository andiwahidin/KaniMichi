import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Compass,
  Minus,
  RotateCcw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import {
  computeLiveProficiencyReport,
  mapIndexToExamEstimates,
  simulateProficiencyTrajectory,
} from '../utils/proficiencyEngine';

interface ProficiencyTrendPanelProps {
  language: SupportedLanguageId;
  preferredVariantId?: ExamVariantId;
  onLaunchPlacement: () => void;
}

const VACUUM_PRESETS = [0, 7, 14, 30, 60];
const ROUTINE_OPTIONS: (15 | 30 | 45)[] = [15, 30, 45];
const WINDOW_OPTIONS: (14 | 30 | 90)[] = [14, 30, 90];

export const ProficiencyTrendPanel: React.FC<ProficiencyTrendPanelProps> = ({
  language,
  preferredVariantId,
  onLaunchPlacement,
}) => {
  const { state, dataset, now, setActiveLanguage } = useApp();

  const [historyWindowDays, setHistoryWindowDays] = useState<14 | 30 | 90>(30);
  const [daysVacuum, setDaysVacuum] = useState<number>(14);
  const [routineMinutes, setRoutineMinutes] = useState<15 | 30 | 45>(30);
  const [scaleOverride, setScaleOverride] = useState<ExamVariantId | 'auto'>('auto');

  const effectiveVariant: ExamVariantId | undefined = useMemo(() => {
    if (scaleOverride !== 'auto') {
      const isValid =
        (language === 'ja' && scaleOverride.startsWith('jlpt-')) ||
        (language === 'ar' && scaleOverride === 'toafl') ||
        (language === 'ko' && scaleOverride.startsWith('topik-')) ||
        (language === 'en' &&
          !scaleOverride.startsWith('jlpt-') &&
          !scaleOverride.startsWith('topik-') &&
          scaleOverride !== 'toafl');
      if (isValid) return scaleOverride;
    }
    return preferredVariantId;
  }, [language, preferredVariantId, scaleOverride]);

  const report = useMemo(
    () =>
      computeLiveProficiencyReport({
        state,
        dataset,
        language,
        nowTs: now,
        preferredVariantId: effectiveVariant,
      }),
    [state, dataset, language, now, effectiveVariant]
  );

  const history = useMemo(
    () => state.proficiencyHistory?.[language] ?? [],
    [state.proficiencyHistory, language]
  );

  const simulation = useMemo(
    () =>
      simulateProficiencyTrajectory({
        report,
        history,
        historyWindowDays,
        daysVacuum,
        routineMinutesPerDay: routineMinutes,
        variantId: report.primaryExam.variantId,
        nowTs: now,
      }),
    [report, history, historyWindowDays, daysVacuum, routineMinutes, now]
  );

  const examScaleChoices = useMemo(() => {
    const { all } = mapIndexToExamEstimates(language, report.currentIndex);
    return all;
  }, [language, report.currentIndex]);

  const yAxisDomain: [number, number] = useMemo(() => {
    const v = report.primaryExam.variantId;
    if (v.startsWith('jlpt-')) return [0, 180];
    if (v === 'topik-1') return [0, 200];
    if (v === 'topik-2') return [0, 300];
    if (v === 'toefl-itp' || v === 'toafl') return [310, 677];
    if (v === 'toefl-ibt') return [0, 120];
    if (v === 'ielts') return [3, 9];
    return [10, 990];
  }, [report.primaryExam.variantId]);

  const accentHex =
    language === 'ja'
      ? '#E11D48'
      : language === 'en'
      ? '#2563EB'
      : language === 'ko'
      ? '#4F46E5'
      : '#059669';

  const recentPlacements = useMemo(
    () =>
      (state.adaptivePlacementHistory ?? [])
        .filter((p) => p.language === language)
        .slice(0, 4),
    [state.adaptivePlacementHistory, language]
  );

  return (
    <div className="space-y-6">
      {/* Top Hero Summary Band (Single-Elevation Surface, Zero-Pill Metadata) */}
      <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span>Prediksi Dinamis Real-Time</span>
              <span aria-hidden="true">·</span>
              <span>Keyakinan {report.confidenceLabel} ({report.confidencePct}%)</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num tabular-nums">
                {report.daysSinceLastPractice === null
                  ? 'Belum ada aktivitas terekam'
                  : report.daysSinceLastPractice === 0
                    ? 'Aktif hari ini'
                    : `${report.daysSinceLastPractice} hari sejak latihan terakhir`}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {language === 'ja'
                  ? report.tierCode === 'Pra-N5'
                    ? 'Pra-JLPT N5'
                    : `JLPT ${report.tierCode}`
                  : `CEFR ${report.tierCode}`}
              </h2>
              <span className="font-mono-num tabular-nums text-xl font-bold text-slate-900 dark:text-slate-100">
                {report.primaryExam.scoreLabel}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                ({report.primaryExam.examLabel} · {report.primaryExam.passingLabel})
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
              {report.decayExplanationId}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLaunchPlacement}
              className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              Kalibrasi Level Adaptif
            </button>
          </div>
        </div>

        {/* 4 Tabular KPI Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Indeks Kemampuan Live</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono-num tabular-nums text-xl font-extrabold text-slate-900 dark:text-white">
                {report.currentIndex}
              </span>
              <span className="text-xs text-slate-400 font-mono-num tabular-nums">/ 1000</span>
            </div>
            <div className="mt-0.5 text-xs">
              {report.delta7d > 0 ? (
                <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-700 dark:text-emerald-400 font-mono-num tabular-nums">
                  <ArrowUpRight className="w-3.5 h-3.5" />+{report.delta7d} poin vs 7 hari lalu
                </span>
              ) : report.delta7d < 0 ? (
                <span className="inline-flex items-center gap-0.5 font-semibold text-rose-700 dark:text-rose-400 font-mono-num tabular-nums">
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  {report.delta7d} poin vs 7 hari lalu
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-slate-500 dark:text-slate-400">
                  <Minus className="w-3 h-3" />
                  Stabil dalam 7 hari
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Retensi Memori Ebbinghaus</div>
            <div className="mt-1 font-mono-num tabular-nums text-xl font-extrabold text-slate-900 dark:text-white">
              {report.memoryRetentionPct}%
            </div>
            <div className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {report.decayPenaltyPoints > 0
                ? `Penalti peluruhan saat ini: -${report.decayPenaltyPoints} poin`
                : 'Tidak ada penalti peluruhan'}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Puncak Kemampuan Tercatat</div>
            <div className="mt-1 font-mono-num tabular-nums text-xl font-extrabold text-slate-900 dark:text-white">
              {report.peakIndex}
              <span className="text-xs font-normal text-slate-400 ml-1">/ 1000</span>
            </div>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono-num tabular-nums">
              {report.peakIndex > report.currentIndex
                ? `Selisih -${report.peakIndex - report.currentIndex} dari puncak`
                : 'Berada di rekor tertinggi Anda'}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {report.nextTierCode ? `Jarak ke ${report.nextTierCode}` : 'Pencapaian Tingkat'}
            </div>
            <div className="mt-1 font-mono-num tabular-nums text-xl font-extrabold text-slate-900 dark:text-white">
              {report.nextTierCode ? `+${report.pointsToNextTier} poin` : 'Tingkat Puncak'}
            </div>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {report.nextTierCode
                ? `${report.progressInTierPct}% selesai di ${report.tierCode}`
                : 'Pertahankan latihan agar tidak meluruh'}
            </div>
          </div>
        </div>
      </section>

      {/* Two-Zone Interactive Sandbox: Trajectory Chart (~65%) + What-If Decay Controls (~35%) */}
      <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {/* LEFT ZONE: Interactive History & Future Dual-Projection Chart */}
          <div className="lg:col-span-8 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Kurva Riwayat &amp; Proyeksi Skor ({report.primaryExam.examLabel})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Garis tegas menunjukkan riwayat aktual; garis putus-putus membandingkan proyeksi vakum vs latihan rutin.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Exam scale switch */}
                {examScaleChoices.length > 1 && (
                  <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {examScaleChoices.map((est) => {
                      const active = report.primaryExam.variantId === est.variantId;
                      return (
                        <button
                          key={est.variantId}
                          type="button"
                          onClick={() => setScaleOverride(est.variantId)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {est.examLabel.replace('JLPT ', '')}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* History Window Segmented Control */}
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {WINDOW_OPTIONS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setHistoryWindowDays(w)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition cursor-pointer font-mono-num tabular-nums ${
                        historyWindowDays === w
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {w}h
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart Viewport */}
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={simulation.series}
                  margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id={`profFill-${language}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={accentHex} stopOpacity={0.22} />
                      <stop offset="95%" stopColor={accentHex} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(148,163,184,0.3)' }}
                  />
                  <YAxis
                    domain={yAxisDomain}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                    width={42}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.94)',
                      border: '1px solid rgba(148, 163, 184, 0.2)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val: unknown, name: unknown) => {
                      const key = String(name ?? '');
                      if (val === null || val === undefined) return ['-', key];
                      const labelMap: Record<string, string> = {
                        actualScore: 'Skor Aktual',
                        vacuumScore: 'Proyeksi Vakum',
                        routineScore: `Proyeksi Rutin (${routineMinutes} mnt/h)`,
                      };
                      return [String(val), labelMap[key] ?? key];
                    }}
                  />
                  <ReferenceLine
                    y={report.primaryExam.passingThreshold}
                    stroke="#0284C7"
                    strokeDasharray="4 4"
                    label={{
                      value: `Batas Lulus (${report.primaryExam.passingThreshold})`,
                      position: 'insideTopRight',
                      fill: '#0284C7',
                      fontSize: 11,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="actualScore"
                    stroke={accentHex}
                    strokeWidth={2.5}
                    fill={`url(#profFill-${language})`}
                    connectNulls={false}
                    dot={{ r: 3.5, fill: accentHex }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="routineScore"
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    dot={{ r: 3, fill: '#059669' }}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="vacuumScore"
                    stroke="#DC2626"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: '#DC2626' }}
                    connectNulls={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Clean inline legend */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: accentHex }} />
                Riwayat Aktual
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-600" />
                Jika Rutin {routineMinutes} mnt/hari
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-rose-600" />
                Jika Berhenti Berlatih
              </span>
            </div>
          </div>

          {/* RIGHT ZONE: What-If Decay Simulator Controls */}
          <div className="lg:col-span-4 p-5 sm:p-6 space-y-5 bg-slate-50/60 dark:bg-slate-900/30">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Simulator Penurunan (What-If)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Geser durasi jeda belajar untuk melihat dampak nyata pada tingkatan &amp; skor ujian Anda.
              </p>
            </div>

            {/* Labeled Vacuum Days Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="vacuum-days-slider"
                  className="font-semibold text-slate-700 dark:text-slate-200"
                >
                  Jika berhenti berlatih selama
                </label>
                <span className="font-mono-num tabular-nums font-bold text-slate-900 dark:text-white">
                  {daysVacuum} hari
                </span>
              </div>
              <input
                id="vacuum-days-slider"
                type="range"
                min={0}
                max={60}
                step={1}
                value={daysVacuum}
                onChange={(e) => setDaysVacuum(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
              <div className="flex items-center justify-between gap-1">
                {VACUUM_PRESETS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDaysVacuum(d)}
                    className={`flex-1 py-1 rounded-md text-[11px] font-semibold font-mono-num tabular-nums transition cursor-pointer ${
                      daysVacuum === d
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {d === 0 ? 'Hari Ini' : `+${d}h`}
                  </button>
                ))}
              </div>
            </div>

            {/* Routine Cadence Selector */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Pembanding ritme latihan rutin
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {ROUTINE_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setRoutineMinutes(m)}
                    className={`py-1.5 rounded-lg text-xs font-semibold font-mono-num tabular-nums transition cursor-pointer ${
                      routineMinutes === m
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {m} mnt/h
                  </button>
                ))}
              </div>
            </div>

            {/* Live Comparison Output */}
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              {/* Vacuum outcome */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
                    <TrendingDown className="w-3.5 h-3.5" />
                    Jika vakum {daysVacuum} hari
                  </span>
                  <span className="font-mono-num tabular-nums font-bold text-slate-900 dark:text-white">
                    {simulation.projectedVacuumTierCode} · {simulation.projectedVacuumScoreLabel}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono-num tabular-nums">
                  {simulation.vacuumDeltaIndex < 0
                    ? `Turun ${simulation.vacuumDeltaIndex} poin indeks · Butuh ~${simulation.recoveryDaysNeeded} hari latihan untuk pulih.`
                    : 'Masih dalam masa tenggang 0–3 hari stabil (belum meluruh).'}
                </div>
                {simulation.willDropTier && (
                  <div className="flex items-start gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 pt-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      Peringatan: estimasi tingkatan berisiko turun dari{' '}
                      {simulation.nowTierCode} ke {simulation.projectedVacuumTierCode}.
                    </span>
                  </div>
                )}
              </div>

              {/* Routine outcome */}
              <div className="space-y-1 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Jika rutin {routineMinutes} mnt/hari
                  </span>
                  <span className="font-mono-num tabular-nums font-bold text-slate-900 dark:text-white">
                    {simulation.projectedRoutineTierCode} · {simulation.projectedRoutineScoreLabel}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono-num tabular-nums">
                  Naik +{simulation.routineDeltaIndex} poin indeks dalam {daysVacuum} hari.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: 4-Skill Ebbinghaus Retention Table + Calibration Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Retensi &amp; Peluruhan per Keterampilan
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pantau bagian mana yang paling cepat melemah agar prioritas latihan Anda tepat sasaran.
            </p>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {report.skillRetentions.map((sk) => (
              <div
                key={sk.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {sk.label}
                    </span>
                    <span className="font-mono-num tabular-nums text-xs font-bold text-slate-800 dark:text-slate-200">
                      Skor {sk.scorePct}% · Retensi {sk.retentionPct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        sk.status === 'declining'
                          ? 'bg-rose-500'
                          : sk.status === 'drifting'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.max(8, sk.scorePct)}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num tabular-nums">
                    {sk.daysSinceActive === null
                      ? 'Belum pernah dilatih'
                      : sk.daysSinceActive === 0
                        ? 'Aktif hari ini'
                        : `Terakhir aktif ${sk.daysSinceActive} hari lalu`}
                    {sk.decayPenaltyPct > 0 ? ` · Penurunan -${sk.decayPenaltyPct}%` : ''}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveLanguage(language, sk.actionView)}
                  className="shrink-0 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Latih &amp; Pulihkan
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Calibration History */}
        <section className="lg:col-span-5 bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Riwayat Kalibrasi Adaptif
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Jangkar estimasi skor terbaru dari tes adaptif lintas level.
                </p>
              </div>
            </div>

            {recentPlacements.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Belum ada riwayat Kalibrasi Adaptif untuk bahasa ini. Jalankan tes 10–12 soal
                  untuk mengunci estimasi level dan skor aktual Anda.
                </p>
                <button
                  type="button"
                  onClick={onLaunchPlacement}
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Mulai Kalibrasi Pertama
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {recentPlacements.map((rec) => {
                  const delta = rec.estimatedIndex - rec.beforeIndex;
                  return (
                    <div key={rec.id} className="px-5 py-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {rec.estimatedTierCode} · {rec.estimatedScoreLabel}
                        </span>
                        <span
                          className={`font-mono-num tabular-nums text-xs font-semibold ${
                            delta > 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : delta < 0
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-slate-500'
                          }`}
                        >
                          {delta > 0 ? `+${delta}` : delta} indeks
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num tabular-nums">
                        {new Date(rec.completedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        · Akurasi {rec.accuracyPct}% ({rec.correctCount}/{rec.questionCount}) ·{' '}
                        {rec.questionSource === 'ai-fresh'
                          ? `Soal Segar AI (+${rec.savedToBankCount} ke Bank)`
                          : 'Bank Luring & Arsip'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              Bank Soal AI tersimpan: <strong className="font-mono-num tabular-nums text-slate-900 dark:text-white">{report.aiBankCount}</strong> soal
            </span>
            <button
              type="button"
              onClick={onLaunchPlacement}
              className="font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer whitespace-nowrap"
            >
              Kalibrasi Ulang
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
