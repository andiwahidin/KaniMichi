import React, { useMemo } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Minus,
  RotateCcw,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SupportedLanguageId } from '../types/language';
import { computeLiveProficiencyReport } from '../utils/proficiencyEngine';

interface LiveProficiencyCardProps {
  /** 'all' renders the 3-language live strip on Unified Home; 'ja'|'en'|'ar' renders focused workspace view */
  scope: 'all' | SupportedLanguageId;
}

const LANG_META: Record<
  SupportedLanguageId,
  { name: string; scaleTag: string; accentText: string; accentBg: string; accentBtn: string }
> = {
  ja: {
    name: 'Bahasa Jepang',
    scaleTag: 'JLPT N5–N1',
    accentText: 'text-[#E11D48] dark:text-rose-400',
    accentBg: 'bg-[#E11D48]',
    accentBtn: 'bg-[#E11D48] hover:bg-[#BE123C]',
  },
  en: {
    name: 'Bahasa Inggris',
    scaleTag: 'CEFR · TOEFL · IELTS · TOEIC',
    accentText: 'text-[#2563EB] dark:text-blue-400',
    accentBg: 'bg-[#2563EB]',
    accentBtn: 'bg-[#2563EB] hover:bg-[#1D4ED8]',
  },
  ar: {
    name: 'Bahasa Arab',
    scaleTag: 'CEFR · TOAFL',
    accentText: 'text-[#059669] dark:text-emerald-400',
    accentBg: 'bg-[#059669]',
    accentBtn: 'bg-[#059669] hover:bg-[#047857]',
  },
  ko: {
    name: 'Bahasa Korea',
    scaleTag: 'TOPIK I & II · 1급–6급',
    accentText: 'text-[#4F46E5] dark:text-indigo-400',
    accentBg: 'bg-[#4F46E5]',
    accentBtn: 'bg-[#4F46E5] hover:bg-[#4338CA]',
  },
};

export const LiveProficiencyCard: React.FC<LiveProficiencyCardProps> = ({ scope }) => {
  const { state, dataset, now, openReadinessCenter, setActiveLanguage } = useApp();

  const reports = useMemo(() => {
    const langs: SupportedLanguageId[] =
      scope === 'all' ? ['ja', 'en', 'ar', 'ko'] : [scope];
    return langs.map((lang) => {
      const savedVariant = state.examStudyPlans?.[lang]?.variantId;
      return computeLiveProficiencyReport({
        state,
        dataset,
        language: lang,
        nowTs: now,
        preferredVariantId: savedVariant,
      });
    });
  }, [state, dataset, now, scope]);

  const openTrend = (lang: SupportedLanguageId) => {
    openReadinessCenter(
      { tab: 'proficiency', language: lang, variantId: state.examStudyPlans?.[lang]?.variantId },
      scope === 'all' ? 'all' : lang
    );
  };

  const openPlacement = (lang: SupportedLanguageId) => {
    openReadinessCenter(
      { tab: 'placement', language: lang, variantId: state.examStudyPlans?.[lang]?.variantId },
      scope === 'all' ? 'all' : lang
    );
  };

  const renderDelta = (delta7d: number) => {
    if (delta7d > 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 font-mono-num tabular-nums">
          <ArrowUpRight className="w-3.5 h-3.5" />+{delta7d} (7h)
        </span>
      );
    }
    if (delta7d < 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400 font-mono-num tabular-nums">
          <ArrowDownRight className="w-3.5 h-3.5" />
          {delta7d} (7h)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 font-mono-num tabular-nums">
        <Minus className="w-3 h-3" />
        Stabil (7h)
      </span>
    );
  };

  const renderDecayLabel = (stateKey: 'fresh' | 'drifting' | 'declining', label: string) => {
    if (stateKey === 'declining') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400">
          <TrendingDown className="w-3.5 h-3.5 shrink-0" />
          {label}
        </span>
      );
    }
    if (stateKey === 'drifting') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
          <Activity className="w-3.5 h-3.5 shrink-0" />
          {label}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <Activity className="w-3.5 h-3.5 shrink-0" />
        {label}
      </span>
    );
  };

  // =========================================================================
  // VIEW 1: Unified Home Dashboard (3-Column Compact Live Overview)
  // =========================================================================
  if (scope === 'all') {
    return (
      <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Estimasi Kemampuan Real-Time · Memperhitungkan Kurva Lupa Ebbinghaus (3–7 Hari)
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              Prediksi Tingkatan &amp; Skor Live
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openTrend('ja')}
            className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            Buka Grafik &amp; Simulator Penurunan
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:grid-flow-row divide-slate-200 dark:divide-slate-800">
          {reports.map((rep, idx) => {
            const meta = LANG_META[rep.language];
            const tierLabel =
              rep.language === 'ja'
                ? rep.tierCode === 'Pra-N5'
                  ? 'Pra-N5'
                  : `JLPT ${rep.tierCode}`
                : rep.language === 'ko'
                ? rep.tierCode === 'Pra-1급'
                  ? 'Pra-1급'
                  : `TOPIK ${rep.tierCode}`
                : `CEFR ${rep.tierCode}`;
            return (
              <div
                key={rep.language}
                className={`p-5 flex flex-col justify-between gap-4 ${
                  idx >= 2 ? 'md:border-t md:border-slate-200 dark:md:border-slate-800' : ''
                } ${
                  idx % 2 === 1 ? 'md:border-l md:border-slate-200 dark:md:border-slate-800' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
                    <span>{renderDelta(rep.delta7d)}</span>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {tierLabel}
                      </span>
                      <span className="text-xs font-mono-num tabular-nums text-slate-500 dark:text-slate-400">
                        {rep.currentIndex}/1000
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-num tabular-nums text-sm font-bold text-slate-900 dark:text-slate-100">
                        {rep.primaryExam.scoreLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {rep.primaryExam.examLabel}
                      </div>
                    </div>
                  </div>

                  {/* Thin progress bar within current tier */}
                  <div className="space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${meta.accentBg}`}
                        style={{ width: `${Math.max(6, rep.progressInTierPct)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{renderDecayLabel(rep.decayState, rep.decayStateLabel)}</span>
                      <span className="font-mono-num tabular-nums">
                        Retensi {rep.memoryRetentionPct}%
                        {rep.aiBankCount > 0 ? ` · ${rep.aiBankCount} soal AI` : ''}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openTrend(rep.language)}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition cursor-pointer whitespace-nowrap"
                  >
                    Grafik &amp; Simulasi
                  </button>
                  <button
                    type="button"
                    onClick={() => openPlacement(rep.language)}
                    className={`flex-1 px-3 py-2 rounded-lg text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${meta.accentBtn}`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Kalibrasi
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW 2: Focused Language Workspace Card (JA / EN / AR)
  // =========================================================================
  const rep = reports[0];
  const meta = LANG_META[rep.language];

  return (
    <section className="bg-white dark:bg-[#161A22] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
        {/* Left: Live Level, Score & Decay Diagnostics */}
        <div className="space-y-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className={`font-semibold ${meta.accentText}`}>Prediksi Live {meta.name}</span>
            <span aria-hidden="true">·</span>
            <span>Keyakinan {rep.confidenceLabel} ({rep.confidencePct}%)</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num tabular-nums">
              Retensi Aktif {rep.memoryRetentionPct}%
            </span>
            {rep.aiBankCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num tabular-nums">
                  Bank Soal AI: {rep.aiBankCount} soal
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {rep.language === 'ja'
                ? rep.tierCode === 'Pra-N5'
                  ? 'Pra-JLPT N5'
                  : `JLPT ${rep.tierCode}`
                : rep.language === 'ko'
                ? rep.tierCode === 'Pra-1급'
                  ? 'Pra-TOPIK 1급'
                  : `TOPIK ${rep.tierCode}`
                : `CEFR ${rep.tierCode}`}
            </h2>
            <span className="font-mono-num tabular-nums text-lg font-bold text-slate-800 dark:text-slate-100">
              {rep.primaryExam.examLabel}: {rep.primaryExam.scoreLabel}
            </span>
            <span>{renderDelta(rep.delta7d)}</span>
            <span>{renderDecayLabel(rep.decayState, rep.decayStateLabel)}</span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
            {rep.decayExplanationId}
          </p>
        </div>

        {/* Right: Primary Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openPlacement(rep.language)}
            className={`px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${meta.accentBtn}`}
          >
            <Sparkles className="w-4 h-4" />
            Kalibrasi Level Adaptif
          </button>
          <button
            type="button"
            onClick={() => openTrend(rep.language)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            Grafik &amp; Simulasi Penurunan
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tier Track Bar (N5..N1, A1..C2, or 1급..6급) */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div
          className={`grid gap-1.5 ${
            rep.milestones.length === 7 ? 'grid-cols-4 sm:grid-cols-7' : 'grid-cols-6'
          }`}
        >
          {rep.milestones.map((m) => {
            const isCurrent = m.code === rep.tierCode;
            const isPassed = rep.currentIndex > m.maxIndex;
            const fillPct = isPassed ? 100 : isCurrent ? rep.progressInTierPct : 0;
            return (
              <div key={m.code} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-semibold ${
                      isCurrent
                        ? 'text-slate-900 dark:text-white'
                        : isPassed
                          ? 'text-slate-600 dark:text-slate-300'
                          : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {m.code}
                  </span>
                  {isCurrent && (
                    <span className="font-mono-num tabular-nums text-[10px] text-slate-500 dark:text-slate-400">
                      {rep.progressInTierPct}%
                    </span>
                  )}
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isPassed || isCurrent ? meta.accentBg : 'bg-transparent'
                    } ${isPassed ? 'opacity-65' : 'opacity-100'}`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Multi-exam estimate strip for English, or 4-Skill Live Retention Strip */}
        {rep.language === 'en' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
            {rep.examEstimates.map((est) => (
              <div
                key={est.variantId}
                className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 dark:bg-slate-900/70"
              >
                <span className="text-slate-600 dark:text-slate-400 font-medium">
                  {est.examLabel}
                </span>
                <span className="font-mono-num tabular-nums font-bold text-slate-900 dark:text-white">
                  {est.scoreLabel}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 4-Skill Retention Row with One-Click Recovery */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {rep.skillRetentions.map((sk) => {
            const needsRecovery = sk.status !== 'fresh' || sk.scorePct < 55;
            return (
              <div
                key={sk.id}
                className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-slate-50 dark:bg-slate-900/60"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {sk.label}
                  </div>
                  <div className="text-[11px] font-mono-num tabular-nums text-slate-500 dark:text-slate-400">
                    Skor {sk.scorePct}% · Retensi {sk.retentionPct}%
                  </div>
                </div>
                {needsRecovery && (
                  <button
                    type="button"
                    onClick={() => setActiveLanguage(rep.language, sk.actionView)}
                    title={`Pulihkan ${sk.label}`}
                    className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Pulihkan
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
