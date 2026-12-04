import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Gauge,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  EXAM_VARIANT_CATALOG,
  getExamVariantMeta,
  loadExamPackageManifest,
} from '../data/examPackageLoader';
import type { ExamPackageManifestItem, ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type {
  AdaptiveDailyMission,
  DailyMinutesOption,
  ExamStudyPlan,
  ReadinessSubTab,
  StudyPhaseId,
} from '../types/readiness';
import {
  computePassReadinessReport,
  EXAM_BENCHMARKS,
  resolveStudyPlanForLanguage,
  simulateWhatIfSectionBoost,
} from '../utils/readinessEngine';
import { getTodayDateStr } from '../utils/srs';
import { ActiveComprehensionLab } from './ActiveComprehensionLab';
import { AdaptivePlacementRunner } from './AdaptivePlacementRunner';
import { openAiTutorWithPrompt } from './AiTutorDrawer';
import { ProficiencyTrendPanel } from './ProficiencyTrendPanel';
import { QuickDiagnosticRunner } from './QuickDiagnosticRunner';

const LANGUAGE_TABS: { id: SupportedLanguageId; label: string; sub: string }[] = [
  { id: 'ja', label: 'Bahasa Jepang', sub: 'JLPT N5–N1' },
  { id: 'en', label: 'Bahasa Inggris', sub: 'TOEFL · IELTS · TOEIC' },
  { id: 'ar', label: 'Bahasa Arab', sub: 'TOAFL' },
];

const DAILY_MINUTES_OPTIONS: DailyMinutesOption[] = [15, 30, 45, 60];

const PHASE_TIMELINE: { id: StudyPhaseId; title: string; windowLabel: string; desc: string }[] = [
  {
    id: 'foundation',
    title: 'Fase 1 · Diagnostik & Fondasi',
    windowLabel: '> 45 hari sebelum ujian',
    desc: 'Bangun fondasi kosakata/kanji/mufradat, tata bahasa inti, dan petakan skor awal.',
  },
  {
    id: 'weakness',
    title: 'Fase 2 · Perbaikan Seksi Lemah',
    windowLabel: '22–45 hari sebelum ujian',
    desc: 'Tutup celah sub-tipe terlemah dan ubah hafalan pasif menjadi pemahaman konteks kalimat.',
  },
  {
    id: 'speed-traps',
    title: 'Fase 3 · Ketelitian & Jebakan Soal',
    windowLabel: '8–21 hari sebelum ujian',
    desc: 'Eliminasi kesalahan karena pengecoh soal (★, Error ID, TFNG) & percepat tempo baca/simak.',
  },
  {
    id: 'pre-exam',
    title: 'Fase 4 · Simulasi Penuh & Pemantapan',
    windowLabel: '≤ 7 hari sebelum ujian',
    desc: 'Uji ketahanan waktu penuh dengan paket ujian resmi dan jaga semua seksi aman dari cutoff.',
  },
];

export const ExamReadinessHub: React.FC = () => {
  const {
    state,
    dataset,
    activeLanguage,
    setActiveLanguage,
    setActiveView,
    setActiveExamTrack,
    readinessLaunchIntent,
    clearReadinessLaunchIntent,
    saveExamStudyPlan,
    toggleDailyMissionDone,
  } = useApp();

  const initialLang: SupportedLanguageId =
    activeLanguage === 'ja' || activeLanguage === 'en' || activeLanguage === 'ar'
      ? activeLanguage
      : 'ja';

  const [selectedLang, setSelectedLang] = useState<SupportedLanguageId>(initialLang);
  const [selectedVariant, setSelectedVariant] = useState<ExamVariantId>(
    () => resolveStudyPlanForLanguage(state, initialLang).variantId
  );
  const [activeTab, setActiveTab] = useState<ReadinessSubTab>('roadmap');
  const [activeLabMode, setActiveLabMode] = useState<'cloze' | 'trap'>('cloze');
  const [manifestItems, setManifestItems] = useState<ExamPackageManifestItem[]>([]);

  // Target editor state
  const [editingPlan, setEditingPlan] = useState(false);
  const [draftDate, setDraftDate] = useState('');
  const [draftTargetScore, setDraftTargetScore] = useState<number>(105);
  const [draftDailyMinutes, setDraftDailyMinutes] = useState<DailyMinutesOption>(30);

  // What-If simulator state
  const [simSectionId, setSimSectionId] = useState<string>('');
  const [simBoostPct, setSimBoostPct] = useState<number>(15);

  // Load exam manifest once for section definitions
  useEffect(() => {
    let active = true;
    loadExamPackageManifest()
      .then((m) => {
        if (active) setManifestItems(m.packages ?? []);
      })
      .catch(() => {
        // Non-fatal; readiness engine gracefully handles empty manifest
      });
    return () => {
      active = false;
    };
  }, []);

  // Consume external launch intent (from Home dashboard widgets or Exam Center)
  useEffect(() => {
    if (!readinessLaunchIntent) return;
    if (readinessLaunchIntent.variantId) {
      const meta = getExamVariantMeta(readinessLaunchIntent.variantId);
      setSelectedLang(meta.language);
      setSelectedVariant(readinessLaunchIntent.variantId);
    } else if (readinessLaunchIntent.language) {
      setSelectedLang(readinessLaunchIntent.language);
      const savedPlan = resolveStudyPlanForLanguage(state, readinessLaunchIntent.language);
      setSelectedVariant(savedPlan.variantId);
    }
    if (readinessLaunchIntent.tab) {
      setActiveTab(readinessLaunchIntent.tab);
    }
    if (readinessLaunchIntent.activeLabMode) {
      setActiveLabMode(readinessLaunchIntent.activeLabMode);
    }
    clearReadinessLaunchIntent();
  }, [readinessLaunchIntent, clearReadinessLaunchIntent, state]);

  const variantsForLang = useMemo(
    () => EXAM_VARIANT_CATALOG.filter((v) => v.language === selectedLang),
    [selectedLang]
  );

  // Keep selectedVariant valid when language changes
  const handleSelectLanguage = (lang: SupportedLanguageId) => {
    setSelectedLang(lang);
    const savedPlan = resolveStudyPlanForLanguage(state, lang);
    setSelectedVariant(savedPlan.variantId);
    setEditingPlan(false);
  };

  const currentPlan = useMemo(
    () => resolveStudyPlanForLanguage(state, selectedLang, selectedVariant),
    [state, selectedLang, selectedVariant]
  );

  const bench = EXAM_BENCHMARKS[selectedVariant];
  const variantMeta = getExamVariantMeta(selectedVariant);

  const report = useMemo(
    () =>
      computePassReadinessReport({
        state,
        dataset,
        language: selectedLang,
        manifestItems,
        overrideVariantId: selectedVariant,
      }),
    [state, dataset, selectedLang, manifestItems, selectedVariant]
  );

  // Sync draft inputs whenever editor opens or variant changes
  useEffect(() => {
    setDraftDate(currentPlan.examDate);
    setDraftTargetScore(currentPlan.targetScore);
    setDraftDailyMinutes(currentPlan.dailyMinutes);
  }, [currentPlan]);

  // Default What-If simulator section to bottleneck or first section
  useEffect(() => {
    const defaultSec =
      report.bottleneckSection?.sectionId ?? report.sectionMetrics[0]?.sectionId ?? '';
    setSimSectionId((prev) =>
      report.sectionMetrics.some((s) => s.sectionId === prev) ? prev : defaultSec
    );
  }, [report.bottleneckSection, report.sectionMetrics]);

  const whatIfResult = useMemo(() => {
    if (!simSectionId) return null;
    return simulateWhatIfSectionBoost(report, simSectionId, simBoostPct);
  }, [report, simSectionId, simBoostPct]);

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const nowTs = Date.now();
    const updated: ExamStudyPlan = {
      language: selectedLang,
      variantId: selectedVariant,
      examDate: draftDate || currentPlan.examDate,
      targetScore: draftTargetScore,
      targetScoreLabel: bench.formatScore(draftTargetScore),
      dailyMinutes: draftDailyMinutes,
      createdAt: currentPlan.createdAt ?? nowTs,
      updatedAt: nowTs,
    };
    saveExamStudyPlan(updated);
    setEditingPlan(false);
  };

  const handleSelectVariantChip = (vId: ExamVariantId) => {
    setSelectedVariant(vId);
    const saved = state.examStudyPlans?.[selectedLang];
    const nextBench = EXAM_BENCHMARKS[vId];
    const nowTs = Date.now();
    saveExamStudyPlan({
      language: selectedLang,
      variantId: vId,
      examDate: saved?.examDate ?? currentPlan.examDate,
      targetScore: nextBench.defaultTargetScore,
      targetScoreLabel: nextBench.formatScore(nextBench.defaultTargetScore),
      dailyMinutes: saved?.dailyMinutes ?? 30,
      createdAt: saved?.createdAt ?? nowTs,
      updatedAt: nowTs,
    });
  };

  const handleOpenExamCenterForVariant = (vId: ExamVariantId) => {
    const meta = getExamVariantMeta(vId);
    if (meta.language === 'ja') {
      setActiveLanguage('ja', 'mock-exam');
    } else {
      setActiveExamTrack(
        vId === 'toafl'
          ? 'toafl'
          : vId === 'topik-1'
          ? 'topik-1'
          : vId === 'topik-2'
          ? 'topik-2'
          : (vId as 'toefl-itp' | 'toefl-ibt' | 'ielts' | 'toeic')
      );
      setActiveLanguage(meta.language, 'lang-exam');
    }
  };

  const handleOpenExamCenter = () => {
    handleOpenExamCenterForVariant(selectedVariant);
  };

  const handleMissionAction = (mission: AdaptiveDailyMission) => {
    switch (mission.actionType) {
      case 'open-diagnostic':
        setActiveTab('diagnostic');
        break;
      case 'open-cloze':
        setActiveLabMode('cloze');
        setActiveTab('active-lab');
        break;
      case 'open-trap':
        setActiveLabMode('trap');
        setActiveTab('active-lab');
        break;
      case 'go-exam-drill':
        handleOpenExamCenter();
        break;
      case 'go-srs':
        if (selectedLang === 'ja') {
          setActiveLanguage('ja', Object.keys(state.progress ?? {}).length > 0 ? 'review' : 'dashboard');
        } else {
          setActiveLanguage(selectedLang, 'lang-vocab');
        }
        break;
      case 'go-reading':
        setActiveLanguage(selectedLang, selectedLang === 'ja' ? 'reading' : 'lang-reading');
        break;
      case 'go-listening':
        setActiveLanguage(selectedLang, selectedLang === 'ja' ? 'listening' : 'lang-listening');
        break;
    }
  };

  const handleBackHome = () => {
    if (activeLanguage === 'all') {
      setActiveView('dashboard');
    } else if (selectedLang === 'ja') {
      setActiveLanguage('ja', 'dashboard');
    } else {
      setActiveLanguage(selectedLang, 'lang-home');
    }
  };

  const handleAskAiStrategy = () => {
    const secText = report.sectionMetrics
      .map((s) => `${s.sectionTitle}: ${s.accuracyPct !== null ? `${s.accuracyPct}%` : 'belum diuji'} (${s.cutoffStatus})`)
      .join('; ');
    const prompt = `Saya menargetkan lulus ${variantMeta.label} dengan target skor ${report.targetScoreLabel} dalam H-${report.daysUntilExam} (${currentPlan.dailyMinutes} menit/hari). Peluang lulus saya saat ini ${report.passProbabilityPct}% (${report.statusLabel}), estimasi skor ${report.estimatedScaledLabel}.\nStatus seksi: ${secText}.\nBerikan saran strategi belajar yang fokus dan realistis untuk menaikkan persentase kelulusan saya.`;
    openAiTutorWithPrompt(prompt, selectedLang);
  };

  const todayStr = getTodayDateStr();
  const completedMissionCount = report.dailyMissions.filter((m) => m.autoCompleted).length;

  const statusTone =
    report.statusTier === 'ready'
      ? {
          icon: ShieldCheck,
          color: 'text-emerald-700 dark:text-emerald-400',
          bar: 'bg-emerald-500',
          bg: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60',
        }
      : report.statusTier === 'cutoff-risk'
      ? {
          icon: ShieldAlert,
          color: 'text-rose-700 dark:text-rose-400',
          bar: 'bg-rose-500',
          bg: 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60',
        }
      : report.statusTier === 'close'
      ? {
          icon: TrendingUp,
          color: 'text-sky-700 dark:text-sky-400',
          bar: 'bg-sky-500',
          bg: 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900/60',
        }
      : {
          icon: Compass,
          color: 'text-amber-700 dark:text-amber-400',
          bar: 'bg-amber-500',
          bg: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60',
        };
  const StatusIcon = statusTone.icon;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header & Language / Variant Context Bar */}
      <section className="bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={handleBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Beranda
            </button>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Pusat Kesiapan Ujian &amp; Pemahaman Aktif
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Prediksi tingkatan &amp; skor real-time, kalibrasi adaptif, peluang lulus, dan latihan konteks aktif
            </p>
          </div>

          {/* Language Switcher */}
          <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 self-start">
            {LANGUAGE_TABS.map((t) => {
              const active = selectedLang === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectLanguage(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Exam Variant Selector + 3 Primary Section Tabs */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              Target Ujian:
            </span>
            {variantsForLang.map((v) => {
              const active = v.id === selectedVariant;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleSelectVariantChip(v.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {v.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap p-1 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 self-start lg:self-auto">
            {(
              [
                { id: 'proficiency', label: 'Prediksi & Tren Live', icon: Activity },
                { id: 'placement', label: 'Kalibrasi Adaptif', icon: Gauge },
                { id: 'roadmap', label: 'Peluang Lulus & Roadmap', icon: Target },
                { id: 'diagnostic', label: 'Diagnostik (12 Soal)', icon: Play },
                { id: 'active-lab', label: 'Lab Pemahaman Aktif', icon: BookOpenCheck },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ TAB 1: PELUANG LULUS & ROADMAP (Two-Zone 65/35) ═══════════════ */}
      {activeTab === 'roadmap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT MAIN STAGE (65% -> 8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Dominant Focal Anchor: Pass Probability Predictor */}
            <section className="bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Prediksi Kelulusan · {variantMeta.label} · Target {report.targetScoreLabel} ·{' '}
                    <span className="font-mono-num tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                      H-{report.daysUntilExam}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display font-mono-num tabular-nums text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {report.passProbabilityPct}%
                    </span>
                    <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${statusTone.color}`}>
                      <StatusIcon className="w-4 h-4 shrink-0" />
                      {report.statusLabel}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                    {report.statusSummary}
                  </p>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                  <div className="text-right">
                    <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                      Estimasi Skor Saat Ini
                    </div>
                    <div className="font-mono-num tabular-nums text-xl font-bold text-slate-900 dark:text-white">
                      {report.estimatedScaledLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingPlan((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {editingPlan ? 'Tutup Pengaturan Target' : 'Atur Tanggal & Target'}
                  </button>
                </div>
              </div>

              {/* Inline Target & Exam Date Editor */}
              {editingPlan && (
                <form
                  onSubmit={handleSavePlan}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Tanggal Target Ujian
                    </label>
                    <input
                      type="date"
                      value={draftDate}
                      onChange={(e) => setDraftDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Target Skor Resmi
                    </label>
                    <select
                      value={draftTargetScore}
                      onChange={(e) => setDraftTargetScore(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                    >
                      {bench.targetOptions.map((opt) => (
                        <option key={opt.score} value={opt.score}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Durasi Belajar Harian
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {DAILY_MINUTES_OPTIONS.map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setDraftDailyMinutes(mins)}
                          className={`py-2 rounded-lg text-xs font-bold font-mono-num border cursor-pointer transition ${
                            draftDailyMinutes === mins
                              ? 'border-sky-600 bg-sky-600 text-white'
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {mins}m
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-3 flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingPlan(false)}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      Simpan Target Ujian
                    </button>
                  </div>
                </form>
              )}

              {/* Transparent 4-Pillar Score Formula */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                {[
                  { label: 'Penguasaan Ujian', weight: '45%', value: report.pillars.examMasteryPct },
                  { label: 'Keamanan Cutoff', weight: '25%', value: report.pillars.cutoffSafetyPct },
                  { label: 'Fondasi SRS & Materi', weight: '20%', value: report.pillars.foundationCoveragePct },
                  { label: 'Konsistensi & Tempo', weight: '10%', value: report.pillars.consistencyAndPacePct },
                ].map((p) => (
                  <div key={p.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400 truncate">{p.label}</span>
                      <span className="font-mono-num tabular-nums font-bold text-slate-900 dark:text-white">
                        {p.value}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-600 dark:bg-sky-400 rounded-full transition-all"
                        style={{ width: `${Math.max(4, p.value)}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500">
                      Bobot {p.weight}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Strip */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('diagnostic')}
                  className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {report.hasDiagnosticBaseline
                    ? 'Uji Ulang Diagnostik (12 Soal)'
                    : 'Mulai Tes Diagnostik Awal (12 Soal)'}
                </button>
                <button
                  type="button"
                  onClick={handleOpenExamCenter}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  Pusat Ujian Resmi
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleAskAiStrategy}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  Strategi Tutor AI (Opsional)
                </button>
              </div>
            </section>

            {/* Misi Harian Adaptif (4 Misi) */}
            <section className="bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Misi Belajar Hari Ini ({currentPlan.dailyMinutes} menit)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {report.studyPhaseLabel} · {report.studyPhaseFocus}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 font-mono-num tabular-nums">
                  <Flame className="w-4 h-4 text-amber-500" />
                  {completedMissionCount}/{report.dailyMissions.length} tuntas
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                {report.dailyMissions.map((mission) => (
                  <div
                    key={mission.id}
                    className="py-4 first:pt-3 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleDailyMissionDone(todayStr, mission.id)}
                        title="Tandai selesai / belum selesai"
                        className="mt-0.5 shrink-0 cursor-pointer text-slate-400 hover:text-emerald-600 transition"
                      >
                        {mission.autoCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-semibold ${
                            mission.autoCompleted
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {mission.title}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {mission.subtitle}
                        </p>
                        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                          ~{mission.estimatedMin} menit · {mission.progressLabel}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleMissionAction(mission)}
                      className="shrink-0 self-start sm:self-center px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      {mission.ctaLabel}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Interactive "Bagaimana Jika" (What-If) Simulator */}
            {report.sectionMetrics.length > 0 && whatIfResult && (
              <section className="bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Simulasi “Bagaimana Jika” — Dampak Perbaikan Seksi
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Geser target kenaikan akurasi pada satu seksi untuk melihat seberapa besar dampaknya terhadap peluang lulus dan keamanan cutoff.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-7 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Pilih Seksi untuk Ditingkatkan
                      </label>
                      <select
                        value={simSectionId}
                        onChange={(e) => setSimSectionId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                      >
                        {report.sectionMetrics.map((sec) => (
                          <option key={sec.sectionId} value={sec.sectionId}>
                            {sec.sectionTitle} ({sec.accuracyPct !== null ? `${sec.accuracyPct}%` : 'belum diuji'})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Target Kenaikan Akurasi Seksi
                        </span>
                        <span className="font-mono-num tabular-nums font-bold text-sky-600 dark:text-sky-400">
                          +{simBoostPct}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={40}
                        step={5}
                        value={simBoostPct}
                        onChange={(e) => setSimBoostPct(Number(e.target.value))}
                        className="w-full accent-sky-600 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Proyeksi Peluang Lulus
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display font-mono-num tabular-nums text-3xl font-extrabold text-slate-900 dark:text-white">
                        {whatIfResult.projectedPassProbabilityPct}%
                      </span>
                      {whatIfResult.deltaPct > 0 && (
                        <span className="font-mono-num tabular-nums text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          +{whatIfResult.deltaPct}%
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Proyeksi skor: <strong className="font-mono-num tabular-nums">{whatIfResult.projectedScaledLabel}</strong> ·{' '}
                      {whatIfResult.clearsCutoffRisk ? 'Cutoff Aman' : 'Masih Rawan Cutoff'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLabMode('trap');
                        setActiveTab('active-lab');
                      }}
                      className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
                    >
                      Latih Seksi Ini Sekarang
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDE DECK (35% -> 4 cols) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Section Cutoff Safety Card */}
            <section className="bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Keseimbangan Seksi &amp; Cutoff
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Ambang aman per seksi: ≥{' '}
                  <span className="font-mono-num tabular-nums font-semibold">
                    {bench.sectionCutoffMinPct}%
                  </span>
                </p>
              </div>

              {report.sectionMetrics.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mulai Tes Diagnostik untuk memetakan akurasi setiap seksi ujian.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {report.sectionMetrics.map((sec) => {
                    const isSafe = sec.cutoffStatus === 'safe';
                    const isCrit = sec.cutoffStatus === 'critical';
                    const isBorder = sec.cutoffStatus === 'borderline';
                    return (
                      <div key={sec.sectionId} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {sec.sectionTitle}
                          </span>
                          <span className="font-mono-num tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                            {sec.accuracyPct !== null ? `${sec.accuracyPct}%` : '—'}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isSafe
                                ? 'bg-emerald-500'
                                : isCrit
                                ? 'bg-rose-500'
                                : isBorder
                                ? 'bg-amber-500'
                                : 'bg-slate-300 dark:bg-slate-700'
                            }`}
                            style={{ width: `${sec.accuracyPct ?? 0}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 dark:text-slate-400">
                            {sec.attempts > 0 ? `${sec.attempts} soal diuji` : 'Belum diuji'}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isSafe
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : isCrit
                                ? 'text-rose-700 dark:text-rose-400'
                                : isBorder
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {isSafe ? (
                              <ShieldCheck className="w-3 h-3" />
                            ) : isCrit || isBorder ? (
                              <AlertTriangle className="w-3 h-3" />
                            ) : null}
                            {isSafe
                              ? 'Aman'
                              : isCrit
                              ? 'Rawan Cutoff'
                              : isBorder
                              ? 'Perlu Waspada'
                              : 'Belum Diuji'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Auto-Remediation Queue */}
            <section className="bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Antrean Perbaikan Otomatis
                </h2>
                {report.totalWrongQueueCount > 0 && (
                  <span className="text-xs font-mono-num tabular-nums font-semibold text-rose-600 dark:text-rose-400">
                    {report.totalWrongQueueCount} soal salah
                  </span>
                )}
              </div>

              {report.remediationQueue.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Belum ada sub-tipe kritis. Selesaikan Tes Diagnostik atau Simulasi Ujian untuk mengisi daftar prioritas perbaikan otomatis.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {report.remediationQueue.slice(0, 4).map((item) => (
                    <div key={item.key} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {item.subTypeLabel}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.sectionTitle} ·{' '}
                          <span className="font-mono-num tabular-nums font-semibold text-rose-600 dark:text-rose-400">
                            {item.accuracyPct}%
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLabMode('trap');
                          setActiveTab('active-lab');
                        }}
                        className="shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        Perbaiki
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4-Phase Preparation Roadmap Timeline */}
            <section className="bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3.5">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Roadmap Menuju Hari Ujian
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Target: {currentPlan.examDate} (H-{report.daysUntilExam})
                </p>
              </div>
              <div className="space-y-2.5">
                {PHASE_TIMELINE.map((phase) => {
                  const isCurrent = phase.id === report.studyPhase;
                  return (
                    <div
                      key={phase.id}
                      className={`p-3 rounded-xl border transition ${
                        isCurrent
                          ? 'border-sky-500 dark:border-sky-400 bg-sky-50/60 dark:bg-sky-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {phase.title}
                        </span>
                        {isCurrent && (
                          <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400 shrink-0">
                            Fase Aktif
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {phase.windowLabel}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {phase.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </aside>
        </div>
      )}

      {/* ═══════════════ TAB 2: QUICK DIAGNOSTIC ═══════════════ */}
      {activeTab === 'diagnostic' && (
        <QuickDiagnosticRunner
          variantId={selectedVariant}
          onLaunchRemediation={() => {
            setActiveLabMode('trap');
            setActiveTab('active-lab');
          }}
          onOpenTrapLab={() => {
            setActiveLabMode('trap');
            setActiveTab('active-lab');
          }}
          onOpenRoadmap={() => setActiveTab('roadmap')}
        />
      )}

      {/* ═══════════════ TAB 3: ACTIVE COMPREHENSION LAB ═══════════════ */}
      {activeTab === 'active-lab' && (
        <ActiveComprehensionLab variantId={selectedVariant} initialMode={activeLabMode} />
      )}

      {/* ═══════════════ TAB 4: LIVE PROFICIENCY TREND & DECAY SIMULATOR ═══════════════ */}
      {activeTab === 'proficiency' && (
        <ProficiencyTrendPanel
          language={selectedLang}
          preferredVariantId={selectedVariant}
          onLaunchPlacement={() => setActiveTab('placement')}
        />
      )}

      {/* ═══════════════ TAB 5: ADAPTIVE PLACEMENT CALIBRATION ═══════════════ */}
      {activeTab === 'placement' && (
        <AdaptivePlacementRunner
          language={selectedLang}
          onFinishedViewTrend={() => setActiveTab('proficiency')}
          onGoToDrilling={(vId) => {
            setSelectedVariant(vId);
            handleOpenExamCenterForVariant(vId);
          }}
        />
      )}
    </main>
  );
};
