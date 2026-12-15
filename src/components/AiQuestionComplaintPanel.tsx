import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Flag,
  Loader2,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  reviewAiQuestionComplaint,
  type QuestionAuditVerdict,
  type QuestionComplaintCategory,
  type RepairedAiQuestionPayload,
} from '../lib/aiTutor';
import type { SupportedLanguageId } from '../types/language';
import { ExamPromptRenderer, getExamChoiceBadge } from './ExamPromptRenderer';

interface AiQuestionComplaintPanelProps {
  language: SupportedLanguageId;
  examContext?: string;
  expectedFormat?: string;
  questionId?: string;
  question: {
    prompt: string;
    promptSub?: string;
    passageTitle?: string;
    passageText?: string;
    dialogueLines?: { speaker: string; role: string; text: string }[];
    choices: string[];
    answerIndex: number;
    explanationId: string;
    canonicalFormat?: string;
  };
  userSelectedIndex?: number | null;
  onApplyRepair?: (repaired: RepairedAiQuestionPayload) => void;
  onDeleteQuestion?: () => void;
  compact?: boolean;
}

const COMPLAINT_OPTIONS: {
  id: QuestionComplaintCategory;
  label: string;
  hint: string;
}[] = [
  {
    id: 'all-correct-or-no-error',
    label: 'Semua opsi benar / tidak ada kesalahan',
    hint: 'Khusus soal cari kesalahan (A–D) yang ternyata keempatnya sudah gramatikal.',
  },
  {
    id: 'wrong-answer-key',
    label: 'Kunci jawaban salah',
    hint: 'Jawaban yang ditandai benar oleh AI keliru secara tata bahasa/makna.',
  },
  {
    id: 'multiple-correct-answers',
    label: 'Lebih dari 1 jawaban benar',
    hint: 'Ada dua atau lebih pilihan yang sama-sama cocok untuk soal ini.',
  },
  {
    id: 'wrong-format-or-instruction',
    label: 'Format / instruksi keliru',
    hint: 'Instruksi soal tidak cocok dengan bentuk soal atau standar ujian resmi.',
  },
  {
    id: 'ambiguous-or-unnatural',
    label: 'Kalimat ambigu / tidak alami',
    hint: 'Kalimat soal rusak, tidak lengkap, atau maknanya membingungkan.',
  },
];

function looksLikeErrorId(prompt: string, canonicalFormat?: string): boolean {
  if (canonicalFormat === 'error-id') return true;
  return /\(A\)/i.test(prompt) && /\(B\)/i.test(prompt) && /\(C\)/i.test(prompt) && /\(D\)/i.test(prompt);
}

export const AiQuestionComplaintPanel: React.FC<AiQuestionComplaintPanelProps> = ({
  language,
  examContext,
  expectedFormat,
  questionId,
  question,
  userSelectedIndex,
  onApplyRepair,
  onDeleteQuestion,
  compact = false,
}) => {
  const defaultCategory = useMemo<QuestionComplaintCategory>(
    () =>
      looksLikeErrorId(question.prompt, expectedFormat || question.canonicalFormat)
        ? 'all-correct-or-no-error'
        : 'wrong-answer-key',
    [question.prompt, expectedFormat, question.canonicalFormat]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<QuestionComplaintCategory>(defaultCategory);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<QuestionAuditVerdict | null>(null);
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const prevQuestionIdRef = useRef<string | undefined>(questionId);
  const justAppliedPromptRef = useRef<string | null>(null);

  // Reset panel state when switching to a different question
  useEffect(() => {
    const idChanged = questionId !== undefined && questionId !== prevQuestionIdRef.current;
    const isSameJustApplied =
      justAppliedPromptRef.current !== null && justAppliedPromptRef.current === question.prompt;

    if (idChanged) {
      prevQuestionIdRef.current = questionId;
      justAppliedPromptRef.current = null;
      abortRef.current?.abort();
      setIsOpen(false);
      setCategory(defaultCategory);
      setNote('');
      setLoading(false);
      setError(null);
      setVerdict(null);
      setAppliedBanner(null);
      setConfirmDelete(false);
    } else if (!isSameJustApplied && !isOpen && !verdict) {
      setCategory(defaultCategory);
    }
  }, [questionId, question.prompt, defaultCategory, isOpen, verdict]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Elapsed timer while auditing
  useEffect(() => {
    if (!loading) {
      setElapsedSec(0);
      return;
    }
    const start = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [loading]);

  const handleAudit = async () => {
    if (loading) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setVerdict(null);
    setAppliedBanner(null);
    setConfirmDelete(false);

    try {
      const res = await reviewAiQuestionComplaint({
        language,
        examContext,
        expectedFormat: expectedFormat || question.canonicalFormat,
        complaintCategory: category,
        complaintNote: note.trim() || undefined,
        userSelectedIndex: typeof userSelectedIndex === 'number' ? userSelectedIndex : null,
        question: {
          prompt: question.prompt,
          promptSub: question.promptSub,
          passageTitle: question.passageTitle,
          passageText: question.passageText,
          dialogueLines: question.dialogueLines,
          choices: question.choices,
          answerIndex: question.answerIndex,
          explanationId: question.explanationId,
          canonicalFormat: question.canonicalFormat,
        },
        signal: controller.signal,
      });
      setVerdict(res);
    } catch (err) {
      if (err instanceof Error && /dibatalkan/i.test(err.message)) {
        setError(null);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal memeriksa ulang soal dengan Auditor AI. Silakan coba lagi.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAudit = () => {
    abortRef.current?.abort();
    setLoading(false);
  };

  const handleApply = () => {
    if (!verdict?.repairedQuestion || !onApplyRepair) return;
    justAppliedPromptRef.current = verdict.repairedQuestion.prompt;
    onApplyRepair(verdict.repairedQuestion);
    setAppliedBanner('Soal perbaikan telah diterapkan ke sesi latihan dan bank soal.');
    setVerdict(null);
    setIsOpen(false);
    setNote('');
  };

  const handleDelete = () => {
    if (!onDeleteQuestion) return;
    onDeleteQuestion();
    setConfirmDelete(false);
    setVerdict(null);
    setIsOpen(false);
    setAppliedBanner('Soal bermasalah telah dihapus dari bank soal.');
  };

  const isArabic = language === 'ar';

  return (
    <div className="space-y-2.5">
      {/* Trigger button or applied confirmation */}
      {!isOpen && !verdict && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setAppliedBanner(null);
              setError(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-amber-300/80 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-amber-950/60 transition-colors cursor-pointer ${
              compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
            }`}
          >
            <Flag className="w-3.5 h-3.5 shrink-0" />
            Laporkan / Periksa Ulang Soal
          </button>

          {appliedBanner && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {appliedBanner}
            </span>
          )}
        </div>
      )}

      {/* Collapsible complaint form */}
      {isOpen && !verdict && (
        <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-slate-900/90 border border-amber-200 dark:border-amber-900/70 space-y-3 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200">
                <Flag className="w-3.5 h-3.5 shrink-0" />
                Laporkan & Audit Ulang Soal AI
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Auditor AI akan mengecek ulang soal, kunci jawaban, dan instruksi secara independen
                lalu menyiapkan versi perbaikan jika memang keliru.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                handleCancelAudit();
                setIsOpen(false);
                setError(null);
              }}
              aria-label="Tutup panel laporan soal"
              className="p-1 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Complaint category grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {COMPLAINT_OPTIONS.map((opt) => {
              const selected = category === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={loading}
                  onClick={() => setCategory(opt.id)}
                  className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
                    selected
                      ? 'border-amber-500 dark:border-amber-500 bg-amber-100/70 dark:bg-amber-950/50 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 text-slate-700 dark:text-slate-300 hover:border-amber-300 dark:hover:border-amber-800'
                  }`}
                >
                  <div className="font-semibold leading-snug">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {opt.hint}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Optional note */}
          <div className="space-y-1">
            <label
              htmlFor={`complaint-note-${questionId ?? 'item'}`}
              className="block font-semibold text-slate-700 dark:text-slate-300"
            >
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              id={`complaint-note-${questionId ?? 'item'}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={loading}
              rows={2}
              maxLength={500}
              placeholder="Contoh: Bagian (A)-(D) semuanya sudah benar secara tata bahasa, tidak ada yang salah..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => void handleAudit()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 text-white font-semibold transition-colors disabled:opacity-70 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5" />
              )}
              {loading
                ? `Auditor AI memeriksa ulang... (${elapsedSec}d)`
                : 'Periksa Ulang dengan Auditor AI'}
            </button>

            {loading ? (
              <button
                type="button"
                onClick={handleCancelAudit}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors cursor-pointer"
              >
                Batalkan
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setError(null);
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors cursor-pointer"
              >
                Batal
              </button>
            )}
          </div>
        </div>
      )}

      {/* Audit verdict card */}
      {verdict && (
        <div
          className={`p-4 rounded-xl border space-y-3 text-xs ${
            verdict.verdict === 'question-valid'
              ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/70'
              : 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/80'
          }`}
        >
          {/* Verdict header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              {verdict.verdict === 'question-valid' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              )}
              <div>
                <div
                  className={`font-bold text-sm leading-snug ${
                    verdict.verdict === 'question-valid'
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-amber-950 dark:text-amber-200'
                  }`}
                >
                  {verdict.verdictTitleId}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed mt-1">
                  {verdict.auditSummaryId}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setVerdict(null);
                setIsOpen(false);
                setConfirmDelete(false);
              }}
              className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0 cursor-pointer"
            >
              Tutup
            </button>
          </div>

          {/* Specific issues found */}
          {verdict.specificIssuesId.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
              <div className="font-semibold text-slate-700 dark:text-slate-200">
                Temuan Detail Auditor:
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                {verdict.specificIssuesId.map((issue, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {issue}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Repaired question preview */}
          {verdict.repairedQuestion && (
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                Pratinjau Soal Hasil Perbaikan
              </div>

              {verdict.repairedQuestion.passageText && (
                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line ${
                    isArabic ? 'font-arabic text-base text-right' : 'text-xs'
                  }`}
                >
                  {verdict.repairedQuestion.passageText}
                </div>
              )}

              <ExamPromptRenderer
                prompt={verdict.repairedQuestion.prompt}
                promptSub={verdict.repairedQuestion.promptSub}
                format={verdict.repairedQuestion.canonicalFormat}
                isArabic={isArabic}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {verdict.repairedQuestion.choices.map((choice, cIdx) => {
                  const isCorrect = cIdx === verdict.repairedQuestion!.answerIndex;
                  const badge = getExamChoiceBadge(
                    language,
                    cIdx,
                    verdict.repairedQuestion?.canonicalFormat
                  );
                  return (
                    <div
                      key={cIdx}
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`px-3 py-2 rounded-lg border flex items-center gap-2 ${
                        isCorrect
                          ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="font-mono-num text-[11px] font-bold shrink-0">
                        {badge}.
                      </span>
                      <span className={`leading-snug ${isArabic ? 'font-arabic text-sm' : ''}`}>
                        {choice}
                      </span>
                      {isCorrect && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ml-auto shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Pembahasan Terverifikasi:{' '}
                </span>
                {verdict.repairedQuestion.explanationId}
              </div>
            </div>
          )}

          {/* Verdict actions */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {verdict.repairedQuestion && onApplyRepair && (
              <button
                type="button"
                onClick={handleApply}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Terapkan Soal Perbaikan
              </button>
            )}

            {onDeleteQuestion && verdict.verdict !== 'question-valid' && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Soal dari Bank
              </button>
            )}

            {onDeleteQuestion && confirmDelete && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Konfirmasi Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setVerdict(null);
                setIsOpen(true);
                setConfirmDelete(false);
              }}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors cursor-pointer"
            >
              Periksa Ulang Lagi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
