import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatExamClock,
  getExamVariantMeta,
  isQuestionAnswerCorrect,
  loadAllPackagesForVariant,
} from '../data/examPackageLoader';
import type { ExamVariantId, FullExamPackage } from '../types/examPackage';
import type { DiagnosticAttemptRecord, DiagnosticSectionResult } from '../types/readiness';
import { formatArabicDisplay } from '../utils/arabic';
import { stopSpeech } from '../utils/audio';
import { buildExamDialogueCues } from '../utils/examAudioProfile';
import {
  type HybridDialoguePlaybackHandle,
  playHybridDialogue,
  stopHybridDialogue,
} from '../utils/hybridDialoguePlayer';
import {
  calculatePassProbabilityFromPillars,
  EXAM_BENCHMARKS,
  resolveStudyPlanForLanguage,
} from '../utils/readinessEngine';
import {
  buildQuickDiagnosticQuiz,
  type DiagnosticQuestionItem,
} from '../utils/readinessGenerators';
import { openAiTutorWithPrompt } from './AiTutorDrawer';

interface QuickDiagnosticRunnerProps {
  variantId: ExamVariantId;
  onLaunchRemediation: (sectionId: string, subTypeId?: string) => void;
  onOpenTrapLab: () => void;
  onOpenRoadmap: () => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const QuickDiagnosticRunner: React.FC<QuickDiagnosticRunnerProps> = ({
  variantId,
  onLaunchRemediation,
  onOpenTrapLab,
  onOpenRoadmap,
}) => {
  const { state, recordDiagnosticAttempt } = useApp();
  const variantMeta = getExamVariantMeta(variantId);
  const bench = EXAM_BENCHMARKS[variantId];
  const isArabic = variantMeta.language === 'ar';
  const isJapanese = variantMeta.language === 'ja';
  const defaultEnLocale = state.settings.englishAccent ?? 'en-US';
  const voiceEngine = state.settings.listeningVoiceEngine ?? 'neural-free';

  const [packages, setPackages] = useState<FullExamPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Runner state
  const [quizItems, setQuizItems] = useState<DiagnosticQuestionItem[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [itemTimes, setItemTimes] = useState<Record<string, number>>({});
  const [questionStartTs, setQuestionStartTs] = useState<number>(Date.now());
  const [quizStartTs, setQuizStartTs] = useState<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [completedAttempt, setCompletedAttempt] = useState<DiagnosticAttemptRecord | null>(null);
  const [weakestSummary, setWeakestSummary] = useState<
    { sectionId: string; sectionTitle: string; subTypeId: string; subTypeLabel: string; accuracyPct: number }[]
  >([]);
  const [showReviewList, setShowReviewList] = useState(false);

  // Audio & Arabic helpers
  const [showHarakat, setShowHarakat] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const playbackRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  const pastDiagnostics = useMemo(
    () =>
      (state.diagnosticHistory ?? [])
        .filter((d) => d.variantId === variantId)
        .sort((a, b) => b.completedAt - a.completedAt),
    [state.diagnosticHistory, variantId]
  );

  const stopAudio = useCallback(() => {
    if (playbackRef.current) {
      playbackRef.current.cancel();
      playbackRef.current = null;
    }
    stopHybridDialogue();
    stopSpeech();
    setIsPlayingAudio(false);
    setIsLoadingAudio(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // Load variant packages
  useEffect(() => {
    let active = true;
    stopAudio();
    setLoading(true);
    setLoadError(null);
    setQuizItems(null);
    setCompletedAttempt(null);
    setShowReviewList(false);

    loadAllPackagesForVariant(variantId)
      .then((loaded) => {
        if (!active) return;
        setPackages(loaded);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat paket soal diagnostik.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [variantId, stopAudio]);

  // Live timer while quiz is active
  useEffect(() => {
    if (!quizItems || completedAttempt) return;
    const timer = window.setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - quizStartTs) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quizItems, completedAttempt, quizStartTs]);

  const handleStartDiagnostic = () => {
    stopAudio();
    const wrongIds = state.examWrongQuestionIds?.[variantId] ?? [];
    const built = buildQuickDiagnosticQuiz(variantId, packages, wrongIds, 12);
    if (built.length === 0) return;
    const now = Date.now();
    setQuizItems(built);
    setCurrentIdx(0);
    setAnswers({});
    setItemTimes({});
    setQuestionStartTs(now);
    setQuizStartTs(now);
    setElapsedSec(0);
    setCompletedAttempt(null);
    setShowReviewList(false);
    setShowTranscript(false);
  };

  const currentItem = quizItems?.[currentIdx] ?? null;

  const handlePlayListening = async () => {
    if (!currentItem?.stimulus?.audioLines?.length) return;
    if (isPlayingAudio || isLoadingAudio) {
      stopAudio();
      return;
    }
    setIsLoadingAudio(true);
    setIsPlayingAudio(true);
    const { cues, resolvedLocale, effectiveRate } = buildExamDialogueCues(
      currentItem.stimulus,
      variantId,
      currentItem.question.subTypeId,
      defaultEnLocale
    );
    const handle = playHybridDialogue(cues, {
      defaultLang: resolvedLocale,
      rate: effectiveRate,
      engine: voiceEngine,
      onLoadingChange: (loadingNow: boolean) => setIsLoadingAudio(loadingNow),
      onComplete: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        playbackRef.current = null;
      },
      onError: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        playbackRef.current = null;
      },
    });
    playbackRef.current = handle;
  };

  const recordTimeForCurrent = useCallback(
    (itemId: string): Record<string, number> => {
      const delta = Math.max(1, Math.round((Date.now() - questionStartTs) / 1000));
      const next = { ...itemTimes, [itemId]: (itemTimes[itemId] ?? 0) + delta };
      setItemTimes(next);
      return next;
    },
    [itemTimes, questionStartTs]
  );

  const handleSelectChoice = (choiceIdx: number) => {
    if (!currentItem) return;
    setAnswers((prev) => ({ ...prev, [currentItem.id]: choiceIdx }));
  };

  const handleGoNext = () => {
    if (!quizItems || !currentItem) return;
    stopAudio();
    const updatedTimes = recordTimeForCurrent(currentItem.id);
    setShowTranscript(false);

    if (currentIdx + 1 < quizItems.length) {
      setCurrentIdx((prev) => prev + 1);
      setQuestionStartTs(Date.now());
      return;
    }

    // Finish diagnostic & calculate full breakdown
    const totalSec = Math.max(1, Math.round((Date.now() - quizStartTs) / 1000));
    const secBuckets = new Map<
      string,
      { sectionId: string; sectionTitle: string; correct: number; total: number; timeSec: number }
    >();
    const subTypeBuckets = new Map<
      string,
      {
        sectionId: string;
        sectionTitle: string;
        subTypeId: string;
        subTypeLabel: string;
        correct: number;
        total: number;
      }
    >();

    const itemOutcomes: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[] = [];

    let totalCorrect = 0;
    const wrongQuestionIds: string[] = [];

    for (const item of quizItems) {
      const chosen = answers[item.id];
      const isCorrect =
        chosen !== undefined && isQuestionAnswerCorrect(item.question, chosen);
      if (isCorrect) totalCorrect += 1;
      else wrongQuestionIds.push(item.id);

      const qTime = updatedTimes[item.id] ?? Math.round(totalSec / quizItems.length);
      const sb = secBuckets.get(item.sectionId) ?? {
        sectionId: item.sectionId,
        sectionTitle: item.sectionTitle,
        correct: 0,
        total: 0,
        timeSec: 0,
      };
      sb.total += 1;
      sb.timeSec += qTime;
      if (isCorrect) sb.correct += 1;
      secBuckets.set(item.sectionId, sb);

      const stKey = `${item.sectionId}::${item.question.subTypeId}`;
      const stb = subTypeBuckets.get(stKey) ?? {
        sectionId: item.sectionId,
        sectionTitle: item.sectionTitle,
        subTypeId: item.question.subTypeId,
        subTypeLabel: item.question.subTypeLabel,
        correct: 0,
        total: 0,
      };
      stb.total += 1;
      if (isCorrect) stb.correct += 1;
      subTypeBuckets.set(stKey, stb);

      itemOutcomes.push({
        questionId: item.id,
        sectionId: item.sectionId,
        sectionTitle: item.sectionTitle,
        subTypeId: item.question.subTypeId,
        subTypeLabel: item.question.subTypeLabel,
        correct: isCorrect,
        timeSec: qTime,
      });
    }

    const totalQuestions = quizItems.length;
    const accuracyPct = Math.round((totalCorrect / Math.max(1, totalQuestions)) * 100);
    const sections: DiagnosticSectionResult[] = Array.from(secBuckets.values()).map((s) => {
      const acc = Math.round((s.correct / Math.max(1, s.total)) * 100);
      const cutoffRisk: DiagnosticSectionResult['cutoffRisk'] =
        acc < bench.sectionCutoffMinPct
          ? 'critical'
          : acc < bench.sectionCutoffMinPct + 14
          ? 'borderline'
          : 'safe';
      return {
        sectionId: s.sectionId,
        sectionTitle: s.sectionTitle,
        correct: s.correct,
        total: s.total,
        accuracyPct: acc,
        avgTimeSec: Math.round(s.timeSec / Math.max(1, s.total)),
        cutoffRisk,
      };
    });

    const minSecAcc =
      sections.length > 0 ? Math.min(...sections.map((s) => s.accuracyPct)) : accuracyPct;
    const cutoffSafetyPct =
      minSecAcc < bench.sectionCutoffMinPct
        ? Math.max(12, Math.round((minSecAcc / bench.sectionCutoffMinPct) * 42))
        : minSecAcc < bench.sectionCutoffMinPct + 14
        ? 68
        : 90;

    const plan = resolveStudyPlanForLanguage(state, variantMeta.language, variantId);
    const requiredAcc = bench.scoreToRequiredAccuracy(plan.targetScore);
    const passProbabilityPct = calculatePassProbabilityFromPillars(
      accuracyPct,
      requiredAcc,
      cutoffSafetyPct,
      55,
      65,
      true
    );

    const estimatedScaledScore = bench.accuracyToScore(accuracyPct);
    const estimatedScaledLabel = bench.formatScore(estimatedScaledScore);

    const computedWeakest = Array.from(subTypeBuckets.values())
      .map((st) => ({
        sectionId: st.sectionId,
        sectionTitle: st.sectionTitle,
        subTypeId: st.subTypeId,
        subTypeLabel: st.subTypeLabel,
        accuracyPct: Math.round((st.correct / Math.max(1, st.total)) * 100),
      }))
      .sort((a, b) => a.accuracyPct - b.accuracyPct)
      .slice(0, 3);

    const attempt: DiagnosticAttemptRecord = {
      id: `diag-${variantId}-${Date.now()}`,
      variantId,
      language: variantMeta.language,
      completedAt: Date.now(),
      totalQuestions,
      totalCorrect,
      accuracyPct,
      estimatedScaledScore,
      estimatedScaledLabel,
      passProbabilityPct,
      avgTimePerQuestionSec: Math.round(totalSec / Math.max(1, totalQuestions)),
      sections,
      weakSubTypeIds: computedWeakest.map((w) => w.subTypeId),
      wrongQuestionIds,
    };

    recordDiagnosticAttempt(attempt, itemOutcomes);
    setWeakestSummary(computedWeakest);
    setCompletedAttempt(attempt);
  };

  const renderText = (text: string) => (isArabic ? formatArabicDisplay(text, showHarakat) : text);

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 flex items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm font-medium">Menyiapkan bank soal diagnostik {variantMeta.label}...</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-6 text-sm text-rose-700 dark:text-rose-300">
        {loadError}
      </div>
    );
  }

  // ── STAGE 3: INSTANT DIAGNOSIS REPORT ──
  if (completedAttempt && quizItems) {
    const prevDiag = pastDiagnostics.find((d) => d.id !== completedAttempt.id) ?? null;
    const probDelta = prevDiag
      ? completedAttempt.passProbabilityPct - prevDiag.passProbabilityPct
      : null;
    const criticalSections = completedAttempt.sections.filter((s) => s.cutoffRisk === 'critical');

    const handleOpenAiDiagnosticAudit = () => {
      const secSummary = completedAttempt.sections
        .map((s) => `${s.sectionTitle}: ${s.correct}/${s.total} (${s.accuracyPct}%, status ${s.cutoffRisk})`)
        .join('; ');
      const weakSummary = weakestSummary
        .map((w) => `${w.subTypeLabel} (${w.accuracyPct}%)`)
        .join(', ');
      const prompt = `Saya baru menyelesaikan Tes Diagnostik Cepat ${variantMeta.label} (12 soal, ${completedAttempt.totalCorrect}/${completedAttempt.totalQuestions} benar = ${completedAttempt.accuracyPct}%, estimasi skor ${completedAttempt.estimatedScaledLabel}, estimasi peluang lulus ${completedAttempt.passProbabilityPct}%).\nRincian seksi: ${secSummary}.\nSub-tipe terlemah: ${weakSummary}.\nTolong buatkan analisis mendalam penyebab kesalahan utama saya dan strategi konkret 7 hari ke depan agar peluang lulus meningkat cepat.`;
      openAiTutorWithPrompt(prompt, variantMeta.language);
    };

    return (
      <div className="space-y-6">
        {/* Dominant Result Header */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Laporan Diagnosa Instan · {variantMeta.label}
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                Estimasi Peluang Lulus:{' '}
                <span className="font-mono-num tabular-nums text-sky-600 dark:text-sky-400">
                  {completedAttempt.passProbabilityPct}%
                </span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Skor benar {completedAttempt.totalCorrect}/{completedAttempt.totalQuestions} ({completedAttempt.accuracyPct}%) · Estimasi skala{' '}
                <strong className="font-mono-num tabular-nums text-slate-900 dark:text-slate-100">
                  {completedAttempt.estimatedScaledLabel}
                </strong>{' '}
                · Tempo rata-rata {completedAttempt.avgTimePerQuestionSec} dtk/soal
              </p>
              {probDelta !== null && (
                <div className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>
                    {probDelta >= 0 ? `+${probDelta}%` : `${probDelta}%`} dibanding diagnostik sebelumnya ({prevDiag?.passProbabilityPct}%)
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenRoadmap}
                className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 transition cursor-pointer"
              >
                Lihat Roadmap Terbaru
              </button>
              <button
                type="button"
                onClick={handleStartDiagnostic}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Uji Ulang
              </button>
            </div>
          </div>

          {criticalSections.length > 0 && (
            <div className="mt-4 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="text-sm text-rose-800 dark:text-rose-200">
                <span className="font-semibold">Peringatan Nilai Minimum Seksi:</span>{' '}
                {criticalSections.map((s) => `${s.sectionTitle} (${s.accuracyPct}%)`).join(', ')} berada di bawah ambang aman ({bench.sectionCutoffMinPct}%). Semua soal yang salah sudah otomatis masuk ke Antrean Perbaikan & Lab Jebakan Soal.
              </div>
            </div>
          )}

          {/* Section Diagnostic Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">
            {completedAttempt.sections.map((sec) => {
              const isSafe = sec.cutoffRisk === 'safe';
              const isCritical = sec.cutoffRisk === 'critical';
              return (
                <div
                  key={sec.sectionId}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {sec.sectionTitle}
                    </span>
                    <span className="font-mono-num tabular-nums text-sm font-bold text-slate-900 dark:text-white">
                      {sec.accuracyPct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-2.5">
                    <div
                      className={`h-full rounded-full ${
                        isSafe ? 'bg-emerald-500' : isCritical ? 'bg-rose-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(6, sec.accuracyPct)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2.5 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-mono-num tabular-nums">
                      {sec.correct}/{sec.total} benar
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isSafe
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : isCritical
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {isSafe ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {isSafe ? 'Aman' : isCritical ? 'Rawan Cutoff' : 'Perlu Waspada'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Auto-Queued Remediation Priorities + Optional AI Audit */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              3 Prioritas Perbaikan Otomatis
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Dipilih otomatis dari sub-tipe dengan akurasi terendah pada tes diagnostik ini.
            </p>
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {weakestSummary.map((w) => (
                <div key={`${w.sectionId}-${w.subTypeId}`} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {w.subTypeLabel}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {w.sectionTitle} · Akurasi <span className="font-mono-num tabular-nums font-semibold">{w.accuracyPct}%</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchRemediation(w.sectionId, w.subTypeId)}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    Latih Sub-Tipe
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Langkah Lanjutan
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Seluruh hasil diagnostik ini dihitung 100% luring. Anda dapat langsung menaklukkan soal jebakan atau meminta analisis pola kesalahan dari Tutor AI opsional.
              </p>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={onOpenTrapLab}
                className="w-full px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Target className="w-4 h-4" />
                Bedah Soal Salah di Lab Jebakan
              </button>
              <button
                type="button"
                onClick={handleOpenAiDiagnosticAudit}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                Bedah Hasil dengan Tutor AI (Opsional)
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible 12-Question Answer Review */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowReviewList((v) => !v)}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition cursor-pointer"
          >
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Pembahasan Lengkap ({quizItems.length} Soal)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Periksa jawaban Anda vs kunci resmi beserta penjelasan bahasa Indonesia.
              </div>
            </div>
            {showReviewList ? (
              <ChevronUp className="w-5 h-5 text-slate-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-500" />
            )}
          </button>

          {showReviewList && (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
              {quizItems.map((item, idx) => {
                const chosen = answers[item.id];
                const isOk = chosen !== undefined && isQuestionAnswerCorrect(item.question, chosen);
                return (
                  <div key={item.id} className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        Soal {idx + 1} · {item.sectionTitle} · {item.question.subTypeLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isOk ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {isOk ? 'Benar' : 'Perlu Perbaikan'}
                      </span>
                    </div>
                    <p
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`text-sm font-medium text-slate-900 dark:text-white ${
                        isArabic ? 'font-ar text-base leading-loose' : isJapanese ? 'font-jp' : ''
                      }`}
                    >
                      {renderText(item.question.prompt)}
                    </p>
                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                      <div>
                        Jawaban Anda:{' '}
                        <span className="font-semibold">
                          {chosen !== undefined
                            ? `${CHOICE_LETTERS[chosen]}. ${renderText(item.question.choices[chosen] ?? '')}`
                            : 'Tidak dijawab'}
                        </span>
                      </div>
                      <div>
                        Kunci Benar:{' '}
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {CHOICE_LETTERS[item.question.answerIndex]}.{' '}
                          {renderText(item.question.choices[item.question.answerIndex] ?? '')}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 pt-1 leading-relaxed">
                        {item.question.explanationId}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── STAGE 2: ACTIVE 12-QUESTION QUIZ ──
  if (quizItems && currentItem) {
    const selectedChoice = answers[currentItem.id];
    const progressPct = Math.round(((currentIdx + 1) / quizItems.length) * 100);
    const hasListening = Boolean(currentItem.stimulus?.audioLines?.length);

    return (
      <div className="space-y-4">
        {/* Progress Header */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-semibold text-slate-700 dark:text-slate-200">
              Soal{' '}
              <span className="font-mono-num tabular-nums">
                {currentIdx + 1}/{quizItems.length}
              </span>{' '}
              · {currentItem.sectionTitle} · {currentItem.question.subTypeLabel}
            </div>
            <div className="flex items-center gap-3">
              {isArabic && (
                <button
                  type="button"
                  onClick={() => setShowHarakat((v) => !v)}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {showHarakat ? 'Sembunyikan Harakat' : 'Tampilkan Harakat'}
                </button>
              )}
              <span className="inline-flex items-center gap-1 font-mono-num tabular-nums font-semibold text-slate-600 dark:text-slate-300">
                <Clock className="w-3.5 h-3.5" />
                {formatExamClock(elapsedSec)}
              </span>
            </div>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-sky-600 dark:bg-sky-400 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          {/* Stimulus: Passage or Listening */}
          {currentItem.stimulus && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {hasListening ? 'Audio Menyimak' : currentItem.stimulus.title}
                </div>
                {hasListening && (
                  <button
                    type="button"
                    onClick={() => setShowTranscript((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showTranscript ? 'Tutup Transkrip' : 'Bantuan Transkrip'}
                  </button>
                )}
              </div>

              {hasListening && (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePlayListening}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-2 transition cursor-pointer"
                  >
                    {isLoadingAudio ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isPlayingAudio ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                    {isLoadingAudio
                      ? 'Memuat audio...'
                      : isPlayingAudio
                      ? 'Hentikan Audio'
                      : 'Putar Rekaman Soal'}
                  </button>
                  <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                    <Headphones className="w-3.5 h-3.5" />
                    {currentItem.stimulus.audioAccentLabel || variantMeta.shortLabel}
                  </span>
                </div>
              )}

              {hasListening && showTranscript && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5 text-sm">
                  {currentItem.stimulus.audioLines?.map((line, idx) => (
                    <p
                      key={idx}
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`text-slate-700 dark:text-slate-200 ${
                        isArabic ? 'font-ar text-base leading-loose' : isJapanese ? 'font-jp' : ''
                      }`}
                    >
                      <span className="font-semibold text-slate-500 dark:text-slate-400 mr-1.5">
                        {line.speaker}:
                      </span>
                      {renderText(line.text)}
                    </p>
                  ))}
                </div>
              )}

              {currentItem.stimulus.paragraphs && currentItem.stimulus.paragraphs.length > 0 && (
                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`space-y-2.5 max-h-56 overflow-y-auto pr-1 text-sm text-slate-800 dark:text-slate-200 leading-relaxed ${
                    isArabic ? 'font-ar text-base leading-loose' : isJapanese ? 'font-jp' : ''
                  }`}
                >
                  {currentItem.stimulus.paragraphs.map((p, i) => (
                    <p key={i}>{renderText(p)}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Prompt */}
          <div className="space-y-2">
            <p
              dir={isArabic ? 'rtl' : 'ltr'}
              className={`text-base font-semibold text-slate-900 dark:text-white leading-relaxed ${
                isArabic ? 'font-ar text-lg leading-loose' : isJapanese ? 'font-jp' : ''
              }`}
            >
              {renderText(currentItem.question.prompt)}
            </p>
            {currentItem.question.promptSub && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentItem.question.promptSub}
              </p>
            )}

            {/* Error-ID Underlined Sentence */}
            {currentItem.question.errorSentenceParts && (
              <div
                dir={isArabic ? 'rtl' : 'ltr'}
                className={`p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-base leading-loose text-slate-900 dark:text-slate-100 ${
                  isArabic ? 'font-ar text-lg' : ''
                }`}
              >
                {currentItem.question.errorSentenceParts.map((part, i) =>
                  part.segment ? (
                    <span key={i} className="inline-flex items-baseline mx-1">
                      <span className="underline decoration-2 decoration-sky-500 underline-offset-4 font-semibold">
                        {renderText(part.text)}
                      </span>
                      <span className="ml-1 text-[11px] font-bold text-sky-700 dark:text-sky-400">
                        ({part.segment})
                      </span>
                    </span>
                  ) : (
                    <span key={i}>{renderText(part.text)}</span>
                  )
                )}
              </div>
            )}

            {/* Star-Order Template */}
            {currentItem.question.starTemplate && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 font-jp text-base text-slate-900 dark:text-slate-100 flex flex-wrap items-center gap-2">
                <span>{currentItem.question.starTemplate.before}</span>
                {[0, 1, 2, 3].map((slot) => (
                  <span
                    key={slot}
                    className={`inline-flex items-center justify-center min-w-10 px-2 py-0.5 rounded border text-sm font-bold ${
                      slot === currentItem.question.starTemplate?.starSlotIndex
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                        : 'border-slate-300 dark:border-slate-600 text-slate-400'
                    }`}
                  >
                    {slot === currentItem.question.starTemplate?.starSlotIndex ? '★' : '＿'}
                  </span>
                ))}
                <span>{currentItem.question.starTemplate.after}</span>
              </div>
            )}
          </div>

          {/* Choices */}
          <div className="grid grid-cols-1 gap-2.5">
            {currentItem.question.choices.map((choice, idx) => {
              const isSelected = selectedChoice === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectChoice(idx)}
                  className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-sky-600 dark:border-sky-400 bg-sky-50 dark:bg-sky-950/40 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold ${
                      isSelected
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {CHOICE_LETTERS[idx]}
                  </span>
                  <span
                    dir={isArabic ? 'rtl' : 'ltr'}
                    className={`text-sm leading-relaxed flex-1 ${
                      isArabic ? 'font-ar text-base text-right' : isJapanese ? 'font-jp' : ''
                    }`}
                  >
                    {renderText(choice)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Footer Action */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setQuizItems(null);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Batalkan Tes
            </button>
            <button
              type="button"
              disabled={selectedChoice === undefined}
              onClick={handleGoNext}
              className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition inline-flex items-center gap-2 cursor-pointer"
            >
              {currentIdx + 1 < quizItems.length ? 'Soal Berikutnya' : 'Selesaikan & Lihat Diagnosa'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── STAGE 1: INTRO & HISTORY ──
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Tes Diagnostik Terstratifikasi · 100% Luring
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Petakan Posisi Awal & Risiko Cutoff {variantMeta.label}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            Hanya dalam 12 soal lintas seksi (~10 menit), sistem mengambil sampel resmi dari paket ujian {variantMeta.label} untuk menghitung estimasi skor skala, mengecek risiko gugur nilai minimum seksi, dan menyusun antrean perbaikan otomatis.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70">
            <div className="font-mono-num tabular-nums text-lg font-bold text-slate-900 dark:text-white">
              12 Soal
            </div>
            <div className="text-slate-500 dark:text-slate-400 mt-0.5">
              Terbagi merata di seluruh seksi objektif
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70">
            <div className="font-mono-num tabular-nums text-lg font-bold text-slate-900 dark:text-white">
              ~10 Menit
            </div>
            <div className="text-slate-500 dark:text-slate-400 mt-0.5">
              Termasuk soal audio menyimak asli
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70">
            <div className="font-mono-num tabular-nums text-lg font-bold text-slate-900 dark:text-white">
              0 Kuota AI
            </div>
            <div className="text-slate-500 dark:text-slate-400 mt-0.5">
              Diagnosa & perbaikan berjalan luring
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={handleStartDiagnostic}
            disabled={packages.length === 0}
            className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Mulai Tes Diagnostik Cepat (12 Soal)
          </button>
        </div>
      </div>

      {/* Diagnostic Trend History */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Riwayat Diagnostik {variantMeta.shortLabel}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Pantau kenaikan estimasi peluang lulus setiap kali Anda mengulang diagnostik.
          </p>

          {pastDiagnostics.length === 0 ? (
            <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
              Belum ada riwayat diagnostik untuk {variantMeta.label}. Mulai tes pertama Anda untuk mendapatkan garis dasar skor.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {pastDiagnostics.slice(0, 5).map((d) => (
                <div key={d.id} className="py-3 first:pt-0 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white font-mono-num tabular-nums">
                      {d.passProbabilityPct}% peluang · {d.estimatedScaledLabel}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(d.completedAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                      })}{' '}
                      · {d.totalCorrect}/{d.totalQuestions} benar ({d.accuracyPct}%)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
