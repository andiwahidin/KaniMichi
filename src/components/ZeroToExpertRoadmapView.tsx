import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FastForward,
  Lock,
  Play,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DAILY_PROGRAM_DAYS_MAP,
  formatTotalMonthsLabel,
  getDefaultVariantForLanguage,
  getExamTargetMetrics,
  getVariantsForLanguage,
} from '../data/dailyCurriculumEngine';
import { FOUNDATION_UNIT_IDS_BY_LANG, getFoundationGrammarMetaSummary } from '../data/foundation';
import { getExamGuideBlueprint } from '../data/examGuides';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import { PhaseSkipPlacementModal } from './PhaseSkipPlacementModal';

interface PhaseCardSpec {
  phaseNumber: number;
  cefr: string;
  title: string;
  subtitle: string;
  focus: string;
  startDay: number;
  endDay: number;
  primaryActionLabel: string;
  onPrimaryAction: () => void;
  canSkipToHere: boolean;
}

const LANG_LABEL: Record<
  SupportedLanguageId,
  { name: string; accentText: string; accentBg: string; accentBar: string; examView: 'mock-exam' | 'lang-exam'; vocabView: 'vocabulary' | 'lang-vocab' }
> = {
  ja: {
    name: 'Bahasa Jepang',
    accentText: 'text-[#E11D48] dark:text-rose-400',
    accentBg: 'bg-[#E11D48] hover:bg-[#BE123C]',
    accentBar: 'bg-[#E11D48]',
    examView: 'mock-exam',
    vocabView: 'vocabulary',
  },
  en: {
    name: 'Bahasa Inggris',
    accentText: 'text-[#2563EB] dark:text-blue-400',
    accentBg: 'bg-[#2563EB] hover:bg-[#1D4ED8]',
    accentBar: 'bg-[#2563EB]',
    examView: 'lang-exam',
    vocabView: 'lang-vocab',
  },
  ar: {
    name: 'Bahasa Arab',
    accentText: 'text-[#059669] dark:text-emerald-400',
    accentBg: 'bg-[#059669] hover:bg-[#047857]',
    accentBar: 'bg-[#059669]',
    examView: 'lang-exam',
    vocabView: 'lang-vocab',
  },
  ko: {
    name: 'Bahasa Korea',
    accentText: 'text-[#4F46E5] dark:text-indigo-400',
    accentBg: 'bg-[#4F46E5] hover:bg-[#4338CA]',
    accentBar: 'bg-[#4F46E5]',
    examView: 'lang-exam',
    vocabView: 'lang-vocab',
  },
};

export const ZeroToExpertRoadmapView: React.FC = () => {
  const {
    state,
    activeLanguage,
    activeExamTrack,
    setActiveLanguage,
    setActiveExamTrack,
    setActiveView,
    openScriptBootcamp,
    openSentenceLab,
    openVocabSession,
    skipDailyPhasesUpTo,
  } = useApp();

  const lang: SupportedLanguageId = activeLanguage === 'all' ? 'ja' : activeLanguage;
  const meta = LANG_LABEL[lang];
  const variants = getVariantsForLanguage(lang);
  const activeVariant: ExamVariantId = useMemo(() => {
    const saved = state.examStudyPlans?.[lang]?.variantId;
    if (saved && variants.includes(saved)) return saved;
    return getDefaultVariantForLanguage(lang, activeExamTrack ?? undefined, state.currentLevel);
  }, [activeExamTrack, lang, state.currentLevel, state.examStudyPlans, variants]);

  const totalDays = DAILY_PROGRAM_DAYS_MAP[activeVariant];
  const metrics = getExamTargetMetrics(activeVariant);
  const guide = getExamGuideBlueprint(activeVariant);
  const planProg = state.dailyPlanProgress?.[activeVariant];
  const activeDay = planProg?.activeDay ?? 1;

  const foundationIds = FOUNDATION_UNIT_IDS_BY_LANG[lang];
  const foundationPassed = foundationIds.filter(
    (id) => state.foundationGrammarProgress?.[id]?.passed
  ).length;
  const foundationMeta = getFoundationGrammarMetaSummary(lang);

  const [skipTarget, setSkipTarget] = useState<{
    phaseNumber: number;
    title: string;
    startDay: number;
  } | null>(null);

  // Build standardized 6-Phase Spiral Curriculum boundaries
  const phases: PhaseCardSpec[] = useMemo(() => {
    const p0End = Math.max(10, Math.round(totalDays * 0.08));
    const p1End = Math.max(p0End + 14, Math.round(totalDays * 0.24));
    const p2End = Math.max(p1End + 20, Math.round(totalDays * 0.44));
    const p3End = Math.max(p2End + 20, Math.round(totalDays * 0.68));
    const p4End = Math.max(p3End + 16, Math.round(totalDays * 0.86));

    return [
      {
        phaseNumber: 0,
        cefr: 'Pre-A1',
        title: 'Fondasi Aksara, Bunyi & Kalimat Pertama',
        subtitle: `Mulai dari nol · ${foundationMeta.label}`,
        focus:
          'Pengenalan aksara/fonetik, salam, kata ganti, urutan kalimat dasar (SOV / SVO / Jumlah Ismiyyah), serta latihan merangkai kalimat pertama.',
        startDay: 1,
        endDay: p0End,
        primaryActionLabel: 'Buka Aksara & Fonetik',
        onPrimaryAction: () => openScriptBootcamp(lang),
        canSkipToHere: false,
      },
      {
        phaseNumber: 1,
        cefr: 'A1',
        title: 'Bahasa Harian Inti & Rangkai Kalimat',
        subtitle: `Kosakata Umum/Dasar · ${foundationPassed}/${foundationIds.length} unit Lab Kalimat tuntas`,
        focus:
          'Kosakata frekuensi tinggi sehari-hari, kalimat positif/negatif/tanya, kepemilikan, preposisi/partikel, dan Lab 3 mode (Susun · Lengkapi · Koreksi).',
        startDay: p0End + 1,
        endDay: p1End,
        primaryActionLabel: 'Buka Lab Rangkai Kalimat',
        onPrimaryAction: () => openSentenceLab(lang, foundationIds[0]),
        canSkipToHere: true,
      },
      {
        phaseNumber: 2,
        cefr: 'A2',
        title: 'Komunikasi Sehari-hari & Paragraf Pendek',
        subtitle: 'Kalimat lampau, kata sifat, alasan & dialog nyata',
        focus:
          'Memperluas kosakata harian + jembatan ujian dasar (JLPT N5 / TOPIK I / General A2), dialog situasional, serta membaca paragraf pendek.',
        startDay: p1End + 1,
        endDay: p2End,
        primaryActionLabel: 'Buka Kosakata Dual-Label',
        onPrimaryAction: () => openVocabSession(lang, 'mixed', 10, 10),
        canSkipToHere: true,
      },
      {
        phaseNumber: 3,
        cefr: 'B1–B2',
        title: 'Bahasa Mandiri & Transisi Akademik/Kerja',
        subtitle: 'Grammar menengah, listening & reading kontekstual',
        focus:
          'Kosakata tematik harian + ujian, kalimat majemuk dan nuansa makna, strategi menyimak percakapan panjang serta membaca artikel.',
        startDay: p2End + 1,
        endDay: p3End,
        primaryActionLabel: 'Buka Grammar Lengkap',
        onPrimaryAction: () => setActiveView(lang === 'ja' ? 'grammar' : 'lang-grammar'),
        canSkipToHere: true,
      },
      {
        phaseNumber: 4,
        cefr: 'B2–C1',
        title: 'Kemahiran Tingkat Tinggi & Analisis HOTS',
        subtitle: 'Kosakata formal/bisnis, jebakan makna & ekspresi akurat',
        focus:
          'Menguasai istilah akademik/bisnis khusus ujian, membaca teks panjang dengan makna tersirat, serta latihan menulis/berbicara terstruktur.',
        startDay: p3End + 1,
        endDay: p4End,
        primaryActionLabel: 'Buka Drilling Komponen',
        onPrimaryAction: () => setActiveView('topic-drill'),
        canSkipToHere: true,
      },
      {
        phaseNumber: 5,
        cefr: 'Siap Ujian',
        title: `Gladi Bersih Ujian Resmi (${guide.title})`,
        subtitle: 'Simulasi utuh sesuai format resmi · target margin aman lulus',
        focus:
          'Menuntaskan simulasi ujian penuh sesuai jumlah soal, komponen, durasi, dan sistem penilaian resmi plus pemulihan titik lemah.',
        startDay: p4End + 1,
        endDay: totalDays,
        primaryActionLabel: 'Buka Pusat Ujian Resmi',
        onPrimaryAction: () => setActiveView(meta.examView),
        canSkipToHere: false,
      },
    ];
  }, [
    foundationIds,
    foundationMeta.label,
    foundationPassed,
    guide.title,
    lang,
    meta.examView,
    openScriptBootcamp,
    openSentenceLab,
    openVocabSession,
    setActiveView,
    totalDays,
  ]);

  const progressPct = Math.min(100, Math.max(1, Math.round((activeDay / totalDays) * 100)));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 pb-16">
      {/* Header */}
      <section className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className={`font-semibold ${meta.accentText}`}>{meta.name}</span>
              <span aria-hidden="true">·</span>
              <span>Kurikulum 6 Fase</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {totalDays} hari ({formatTotalMonthsLabel(totalDays)})
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Peta Perjalanan 0 ke Ahli &amp; Siap Ujian
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              Setiap bahasa disusun dari benar-benar nol: aksara, kosakata umum berlabel tingkat, grammar merangkai kalimat aktif, hingga simulasi ujian resmi sebagai tolok ukur akhir.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveView(lang === 'ja' ? 'dashboard' : 'lang-home')}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white shrink-0 cursor-pointer ${meta.accentBg}`}
          >
            <Play className="w-4 h-4" />
            Lanjut Fokus Hari ke-{activeDay}
          </button>
        </div>

        {/* Language + Variant Selector Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            {(['ja', 'en', 'ar', 'ko'] as SupportedLanguageId[]).map((lId) => (
              <button
                key={lId}
                type="button"
                onClick={() => setActiveLanguage(lId, 'roadmap')}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  lang === lId
                    ? 'bg-white dark:bg-[#161A22] text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {LANG_LABEL[lId].name.replace('Bahasa ', '')}
              </button>
            ))}
          </div>

          {variants.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {variants.map((vId) => {
                const g = getExamGuideBlueprint(vId);
                const selected = vId === activeVariant;
                return (
                  <button
                    key={vId}
                    type="button"
                    onClick={() => setActiveExamTrack(vId as never)}
                    className={`px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161A22] text-slate-600 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {g.title} · {DAILY_PROGRAM_DAYS_MAP[vId]}h
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Calm Progress Bar */}
        <div className="pt-2 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-mono-num">
            <span>
              Posisi saat ini: Hari ke-{activeDay} dari {totalDays}
            </span>
            <span>
              Target: {metrics.vocabGoal.toLocaleString('id-ID')} {metrics.vocabUnitLabel} ·{' '}
              {metrics.grammarGoal} Grammar · {progressPct}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${meta.accentBar}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* 6-Phase Vertical Editorial Timeline */}
      <section className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#161A22]">
        {phases.map((phase) => {
          const isCompleted = activeDay > phase.endDay;
          const isCurrent = activeDay >= phase.startDay && activeDay <= phase.endDay;
          const isLocked = activeDay < phase.startDay;

          return (
            <div
              key={phase.phaseNumber}
              className={`p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
                isCurrent ? 'bg-slate-50/70 dark:bg-slate-900/40' : ''
              }`}
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Fase {phase.phaseNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{phase.cefr}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Hari {phase.startDay}–{phase.endDay}
                  </span>
                  {isCompleted && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold font-sans">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Selesai
                      </span>
                    </>
                  )}
                  {isCurrent && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold font-sans ${meta.accentText}`}>
                        Sedang dijalani
                      </span>
                    </>
                  )}
                  {isLocked && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-slate-400 font-sans">
                        <Lock className="w-3 h-3" />
                        Terbuka berurutan
                      </span>
                    </>
                  )}
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {phase.title}
                </h2>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {phase.subtitle}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-0.5">
                  {phase.focus}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={phase.onPrimaryAction}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? `${meta.accentBg} text-white`
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {phase.primaryActionLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {isLocked && phase.canSkipToHere && (
                  <button
                    type="button"
                    onClick={() =>
                      setSkipTarget({
                        phaseNumber: phase.phaseNumber,
                        title: `Fase ${phase.phaseNumber} (${phase.cefr}) · ${phase.title}`,
                        startDay: phase.startDay,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <FastForward className="w-3.5 h-3.5" />
                    Tes Loncat Level
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Quiet Note on Exam Readiness & All-Language Duration Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22] p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Estimasi Durasi Realistis dari Nol (~45–75 menit/hari)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Jumlah hari diperpanjang agar setiap peserta benar-benar menguasai dasar merangkai kalimat dan kosakata harian sebelum fokus ke ujian resmi.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4 font-semibold">Target</th>
                <th className="py-2 pr-4 font-semibold">Total Hari</th>
                <th className="py-2 pr-4 font-semibold">Estimasi Bulan</th>
                <th className="py-2 font-semibold">Target Kosakata &amp; Grammar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {variants.map((vId) => {
                const g = getExamGuideBlueprint(vId);
                const m = getExamTargetMetrics(vId);
                const d = DAILY_PROGRAM_DAYS_MAP[vId];
                return (
                  <tr key={vId} className={vId === activeVariant ? 'bg-slate-50/70 dark:bg-slate-900/50 font-medium' : ''}>
                    <td className="py-2.5 pr-4 text-slate-900 dark:text-white">{g.title}</td>
                    <td className="py-2.5 pr-4 font-mono-num text-slate-700 dark:text-slate-300">
                      {d} hari
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">
                      {formatTotalMonthsLabel(d)}
                    </td>
                    <td className="py-2.5 font-mono-num text-slate-600 dark:text-slate-400">
                      {m.vocabGoal.toLocaleString('id-ID')} {m.vocabUnitLabel} · {m.grammarGoal} grammar
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {skipTarget && (
        <PhaseSkipPlacementModal
          open={true}
          variantId={activeVariant}
          language={lang}
          targetPhaseNumber={skipTarget.phaseNumber}
          targetPhaseTitle={skipTarget.title}
          targetStartDay={skipTarget.startDay}
          onClose={() => setSkipTarget(null)}
          onPassedSkip={(targetPhaseNumber, targetStartDay) => {
            skipDailyPhasesUpTo(activeVariant, targetPhaseNumber, targetStartDay);
            setSkipTarget(null);
            setActiveView(lang === 'ja' ? 'dashboard' : 'lang-home');
          }}
        />
      )}
    </main>
  );
};
