import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Database,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AiApiError,
  generateExamQuestionsWithUserAi,
  type RepairedAiQuestionPayload,
} from '../lib/aiTutor';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type { AiGeneratedQuestionItem } from '../types/proficiency';
import { formatArabicDisplay } from '../utils/arabic';
import { speakText, stopSpeech } from '../utils/audio';
import { loadOfficialBankQuestionsForPracticeTarget } from '../utils/topicDrillBankLoader';
import { AiExplainButton } from './AiExplainButton';
import { AiQuestionComplaintPanel } from './AiQuestionComplaintPanel';
import {
  ExamFormattedText,
  ExamPromptRenderer,
  getExamChoiceBadge,
} from './ExamPromptRenderer';

export interface AiTopicPracticeTarget {
  language: SupportedLanguageId;
  variantId: ExamVariantId;
  sectionId?: string;
  subTypeId?: string;
  topicTitle: string;
  subtitle?: string;
  formula?: string;
  explanation?: string;
  tips?: string;
  examples?: string[];
  includeListening?: boolean;
  defaultCount?: 5 | 8;
}

interface AiTopicPracticeModalProps {
  target: AiTopicPracticeTarget | null;
  onClose: () => void;
}

export const AiTopicPracticeModal: React.FC<AiTopicPracticeModalProps> = ({
  target,
  onClose,
}) => {
  const { state, addAiQuestionsToBank, updateAiQuestionInBank, removeAiQuestionFromBank } =
    useApp();

  const [questionCount, setQuestionCount] = useState<5 | 8>(target?.defaultCount ?? 5);
  const [sourceMode, setSourceMode] = useState<'official-bank' | 'ai'>('official-bank');
  const [generating, setGenerating] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<AiGeneratedQuestionItem[]>([]);
  const [usedKeyLabel, setUsedKeyLabel] = useState<string | undefined>(undefined);
  const [savedToBank, setSavedToBank] = useState(false);

  const [qIdx, setQIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [done, setDone] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const seenPromptsRef = useRef<string[]>([]);

  const isAr = target?.language === 'ar';
  const showHarakat = state.settings.arabicShowHarakat !== false;
  const enAccent = state.settings.englishAccent ?? 'en-US';
  const ttsLocale =
    target?.language === 'ja'
      ? 'ja-JP'
      : target?.language === 'ar'
      ? 'ar-SA'
      : target?.language === 'ko'
      ? 'ko-KR'
      : enAccent;

  const transformText = useCallback(
    (raw: string) => (isAr ? formatArabicDisplay(raw, showHarakat) : raw),
    [isAr, showHarakat]
  );

  // Elapsed seconds counter while generating
  useEffect(() => {
    if (!generating) {
      setElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [generating]);

  const runLoadOfficialBank = useCallback(
    async (spec: AiTopicPracticeTarget, count: 5 | 8, avoidList: string[]) => {
      abortRef.current?.abort();
      setSourceMode('official-bank');
      setGenerating(true);
      setError(null);
      setSavedToBank(false);
      setUsedKeyLabel(undefined);

      try {
        const picked = await loadOfficialBankQuestionsForPracticeTarget(spec, count, avoidList);
        if (picked.length === 0) {
          setError('Bank soal resmi belum memiliki butir untuk topik ini. Gunakan "Buat Soal AI".');
          setQuestions([]);
          return;
        }
        seenPromptsRef.current = [
          ...seenPromptsRef.current,
          ...picked.map((q) => q.prompt.replace(/<\/?u>/gi, '').slice(0, 80)),
        ].slice(-30);
        setQuestions(picked);
        setQIdx(0);
        setSelectedChoice(null);
        setSubmitted(false);
        setScore({ correct: 0, total: 0 });
        setDone(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat Bank Soal Resmi.');
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  const runGenerate = useCallback(
    async (spec: AiTopicPracticeTarget, count: 5 | 8, avoidList: string[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setSourceMode('ai');
      setGenerating(true);
      setElapsedSec(0);
      setError(null);
      setSavedToBank(false);

      const contextLines = [
        `Topik / Kaidah: ${spec.topicTitle}`,
        spec.subtitle ? `Sub-topik / Kategori: ${spec.subtitle}` : '',
        spec.formula ? `Rumus / Pola Utama: ${spec.formula}` : '',
        spec.explanation ? `Penjelasan Inti: ${spec.explanation.slice(0, 320)}` : '',
        spec.tips ? `Tips / Jebakan Ujian: ${spec.tips.slice(0, 220)}` : '',
        spec.examples && spec.examples.length > 0
          ? `Contoh acuan (buat kalimat BARU yang berbeda): ${spec.examples.slice(0, 2).join(' | ')}`
          : '',
      ].filter(Boolean);

      const compactSubLabel = spec.formula
        ? `${spec.topicTitle} (${spec.formula.slice(0, 90)})`
        : spec.topicTitle;

      try {
        const res = await generateExamQuestionsWithUserAi({
          mode: 'drilling-batch',
          language: spec.language,
          variantId: spec.variantId,
          sectionId: spec.sectionId,
          subTypeId: spec.subTypeId,
          subTypeLabel: compactSubLabel,
          topicContext: contextLines.join('\n'),
          count,
          includeListening: Boolean(spec.includeListening),
          avoidPrompts: avoidList.slice(-12),
          signal: controller.signal,
        });

        if (!res.questions || res.questions.length === 0) {
          throw new Error('Model AI belum menghasilkan soal yang lolos validasi. Gunakan Bank Soal Resmi atau coba lagi.');
        }

        const stamped = res.questions.map((q) => ({
          ...q,
          subTypeLabel: spec.topicTitle,
        }));
        seenPromptsRef.current = [
          ...seenPromptsRef.current,
          ...stamped.map((q) => q.prompt.replace(/<\/?u>/gi, '').slice(0, 80)),
        ].slice(-24);

        setQuestions(stamped);
        setUsedKeyLabel(res.usedKeyLabel);
        setQIdx(0);
        setSelectedChoice(null);
        setSubmitted(false);
        setScore({ correct: 0, total: 0 });
        setDone(false);
      } catch (err) {
        if (err instanceof AiApiError && err.code === 'REQUEST_ABORTED') {
          setError('Pembuatan soal AI dibatalkan.');
        } else {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal membuat soal AI. Anda dapat langsung berlatih dari Bank Soal Resmi.'
          );
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setGenerating(false);
      }
    },
    []
  );

  // Instant-start from Official Question Bank when modal opens (0ms, zero timeout!)
  useEffect(() => {
    if (!target) return;
    const initialCount = target.defaultCount ?? 5;
    setQuestionCount(initialCount);
    setQuestions([]);
    setError(null);
    setDone(false);
    setSavedToBank(false);
    seenPromptsRef.current = [];
    void runLoadOfficialBank(target, initialCount, []);

    return () => {
      abortRef.current?.abort();
      stopSpeech();
    };
  }, [target, runLoadOfficialBank]);

  if (!target) return null;

  const handleClose = () => {
    abortRef.current?.abort();
    stopSpeech();
    onClose();
  };

  const handleCancelGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
  };

  const handleSelectChoice = (idx: number) => {
    if (submitted) return;
    const current = questions[qIdx];
    if (!current) return;
    const isCorrect = idx === current.answerIndex;
    setSelectedChoice(idx);
    setSubmitted(true);
    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleNext = () => {
    stopSpeech();
    if (qIdx + 1 < questions.length) {
      setQIdx((i) => i + 1);
      setSelectedChoice(null);
      setSubmitted(false);
    } else {
      setDone(true);
    }
  };

  const handleSaveToBank = () => {
    if (questions.length === 0 || savedToBank) return;
    addAiQuestionsToBank(questions);
    setSavedToBank(true);
  };

  const handleApplyRepair = (repaired: RepairedAiQuestionPayload) => {
    const item = questions[qIdx];
    if (!item) return;
    const patch: Partial<AiGeneratedQuestionItem> = {
      prompt: repaired.prompt,
      promptSub: repaired.promptSub,
      passageText: repaired.passageText,
      choices: repaired.choices,
      answerIndex: repaired.answerIndex,
      explanationId: repaired.explanationId,
      canonicalFormat: repaired.canonicalFormat,
    };
    if (submitted) {
      const wasRight = selectedChoice === item.answerIndex;
      setScore((prev) => ({
        correct: Math.max(0, prev.correct - (wasRight ? 1 : 0)),
        total: Math.max(0, prev.total - 1),
      }));
    }
    setQuestions((prev) => prev.map((q, idx) => (idx === qIdx ? { ...q, ...patch } : q)));
    updateAiQuestionInBank(item.id, patch);
    setSelectedChoice(null);
    setSubmitted(false);
  };

  const handleDeleteCurrentQuestion = () => {
    const item = questions[qIdx];
    if (!item) return;
    removeAiQuestionFromBank(item.id);
    if (submitted) {
      const wasRight = selectedChoice === item.answerIndex;
      setScore((prev) => ({
        correct: Math.max(0, prev.correct - (wasRight ? 1 : 0)),
        total: Math.max(0, prev.total - 1),
      }));
    }
    const nextList = questions.filter((_, idx) => idx !== qIdx);
    setQuestions(nextList);
    setSelectedChoice(null);
    setSubmitted(false);
    if (nextList.length === 0) {
      setDone(true);
    } else if (qIdx >= nextList.length) {
      setQIdx(nextList.length - 1);
    }
  };

  const current = questions[qIdx];
  const pct = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Latihan AI: ${target.topicTitle}`}
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] flex flex-col bg-white dark:bg-[#11151E] rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              {sourceMode === 'official-bank' ? (
                <Database className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>
                {sourceMode === 'official-bank'
                  ? 'Latihan Bank Soal Resmi'
                  : 'Latihan Soal AI Khusus Topik'}
              </span>
              {target.subtitle && <span className="text-slate-400">· {target.subtitle}</span>}
            </div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
              {target.topicTitle}
            </h2>
            {target.formula && (
              <p className="text-xs font-mono-num text-slate-500 dark:text-slate-400 truncate">
                Pola: {target.formula}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-900 text-[11px] font-bold">
              <button
                type="button"
                disabled={generating}
                onClick={() => void runLoadOfficialBank(target, questionCount, seenPromptsRef.current)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  sourceMode === 'official-bank'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Bank Soal
              </button>
              <button
                type="button"
                disabled={generating}
                onClick={() => void runGenerate(target, questionCount, seenPromptsRef.current)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  sourceMode === 'ai'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Buat AI
              </button>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup latihan"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* Loading State */}
          {generating && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {sourceMode === 'official-bank'
                    ? `Memuat ${questionCount} soal Bank Resmi untuk "${target.topicTitle}"...`
                    : `Membuat ${questionCount} soal segar AI khusus "${target.topicTitle}"... (${elapsedSec}d)`}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {sourceMode === 'official-bank'
                    ? 'Mengambil butir terverifikasi sesuai format ujian resmi.'
                    : 'Menggunakan kunci Gemini pribadi Anda dengan format soal ujian asli.'}
                </p>
              </div>
              {sourceMode === 'ai' && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => void runLoadOfficialBank(target, questionCount, seenPromptsRef.current)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" />
                    Mulai Instan dari Bank Soal
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelGeneration}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Error State with 1-Click Official Bank Fallback */}
          {!generating && error && (
            <div className="p-5 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30 space-y-4">
              <p className="text-sm font-medium text-rose-700 dark:text-rose-300 leading-relaxed">
                {error}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-900">
                  {([5, 8] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQuestionCount(n)}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                        questionCount === n
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {n} Soal
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void runLoadOfficialBank(target, questionCount, seenPromptsRef.current)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  Ambil Instan dari Bank Soal
                </button>
                <button
                  type="button"
                  onClick={() => void runGenerate(target, questionCount, seenPromptsRef.current)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Coba AI Lagi
                </button>
              </div>
            </div>
          )}

          {/* Summary View */}
          {!generating && !error && done && questions.length > 0 && (
            <div className="py-4 text-center space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  Latihan Khusus Topik Selesai
                </p>
                <h3 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                  Skor: {score.correct} / {score.total} ({pct}%)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {target.topicTitle}
                  {sourceMode === 'official-bank'
                    ? ' · Bank Soal Resmi'
                    : usedKeyLabel
                    ? ` · Kunci: ${usedKeyLabel}`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-900">
                  {([5, 8] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQuestionCount(n)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        questionCount === n
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {n} Soal
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => void runLoadOfficialBank(target, questionCount, seenPromptsRef.current)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  Latih {questionCount} Soal Bank Berikutnya
                </button>

                <button
                  type="button"
                  onClick={() => void runGenerate(target, questionCount, seenPromptsRef.current)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Buat {questionCount} Soal AI
                </button>

                {sourceMode === 'ai' && (
                  <button
                    type="button"
                    disabled={savedToBank}
                    onClick={handleSaveToBank}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                  >
                    {savedToBank ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        Tersimpan di Bank AI
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        Simpan ke Bank Soal AI
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Question View */}
          {!generating && !error && !done && current && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono-num font-bold text-slate-700 dark:text-slate-200">
                  Soal {qIdx + 1} / {questions.length} · Benar {score.correct}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        current.prompt.replace(/<\/?u>/gi, '').replace(/[（(][\s　]+[)）]|_{3,}/g, ' '),
                        ttsLocale,
                        isAr ? 0.88 : 0.94
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Dengar
                  </button>
                  {current.id.startsWith('aiq-') && (
                    <button
                      type="button"
                      disabled={savedToBank}
                      onClick={handleSaveToBank}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 disabled:opacity-60 cursor-pointer"
                    >
                      {savedToBank ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          Tersimpan
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          Simpan Batch
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Optional Passage */}
              {current.passageText && (
                <div
                  dir={isAr ? 'rtl' : 'ltr'}
                  className={`p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line ${
                    isAr ? 'font-arabic text-lg text-right' : 'text-sm'
                  }`}
                >
                  <ExamFormattedText text={current.passageText} transformText={transformText} />
                </div>
              )}

              {/* Authentic Exam Prompt */}
              <ExamPromptRenderer
                prompt={current.prompt}
                promptSub={current.promptSub}
                isArabic={isAr}
                transformText={transformText}
              />

              {/* 4 Choices */}
              <div className="space-y-2.5">
                {current.choices.map((choice, cIdx) => {
                  const isSelected = selectedChoice === cIdx;
                  const isCorrect = cIdx === current.answerIndex;
                  let cls =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-slate-400 dark:hover:border-slate-600 text-slate-900 dark:text-slate-100';
                  if (submitted) {
                    if (isCorrect) {
                      cls =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                    } else if (isSelected) {
                      cls =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                    } else {
                      cls = 'border-slate-200 dark:border-slate-800 opacity-50';
                    }
                  }
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={submitted}
                      dir={isAr ? 'rtl' : 'ltr'}
                      onClick={() => handleSelectChoice(cIdx)}
                      className={`w-full text-left flex items-start gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="w-6 h-6 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold font-mono-num bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        {getExamChoiceBadge(target.language, cIdx)}
                      </span>
                      <span className={`flex-1 leading-relaxed ${isAr ? 'font-arabic text-lg text-right' : ''}`}>
                        {transformText(choice)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Instant Explanation + Next */}
              {submitted && (
                <div
                  className={`p-4 rounded-xl border space-y-3 ${
                    selectedChoice === current.answerIndex
                      ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900'
                      : 'bg-rose-50 dark:bg-rose-950/25 border-rose-200 dark:border-rose-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    {selectedChoice === current.answerIndex ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-700 dark:text-emerald-300">Jawaban Tepat</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        <span className="text-rose-700 dark:text-rose-300">
                          Kurang Tepat · Jawaban benar:{' '}
                          {getExamChoiceBadge(target.language, current.answerIndex)}.{' '}
                          {current.choices[current.answerIndex]}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {current.explanationId}
                  </p>
                  <div className="space-y-2.5 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <AiExplainButton
                        key={current.id}
                        language={target.language}
                        examContext={`${target.variantId.toUpperCase()} · ${target.topicTitle}`}
                        content={[
                          current.passageText ? `Wacana:\n${current.passageText}` : '',
                          current.prompt,
                          current.promptSub ? `(${current.promptSub})` : '',
                        ]
                          .filter(Boolean)
                          .join('\n')}
                        choices={current.choices}
                        correctAnswer={current.choices[current.answerIndex]}
                        userAnswer={
                          selectedChoice !== null ? current.choices[selectedChoice] : undefined
                        }
                        existingNote={`Topik: ${target.topicTitle}${target.formula ? ` · Pola: ${target.formula}` : ''}. Pembahasan: ${current.explanationId}`}
                        label="Bedah Lebih Dalam (AI)"
                        compact
                      />
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                      >
                        {qIdx + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Ringkasan'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {current.id.startsWith('aiq-') && (
                      <AiQuestionComplaintPanel
                        key={`modal-cmp-${current.id}`}
                        language={target.language}
                        examContext={`${target.variantId.toUpperCase()} · ${target.topicTitle}`}
                        expectedFormat={current.canonicalFormat}
                        questionId={current.id}
                        question={current}
                        userSelectedIndex={selectedChoice}
                        onApplyRepair={handleApplyRepair}
                        onDeleteQuestion={handleDeleteCurrentQuestion}
                        compact
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
