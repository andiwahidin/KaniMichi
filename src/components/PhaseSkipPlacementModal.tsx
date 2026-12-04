import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, FastForward, RotateCcw, X, XCircle } from 'lucide-react';
import { getPhaseSkipDiagnostic } from '../data/scriptBootcamps';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';

interface PhaseSkipPlacementModalProps {
  open: boolean;
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  targetPhaseNumber: number;
  targetPhaseTitle: string;
  targetStartDay: number;
  onClose: () => void;
  onPassedSkip: (targetPhaseNumber: number, targetStartDay: number) => void;
}

export const PhaseSkipPlacementModal: React.FC<PhaseSkipPlacementModalProps> = ({
  open,
  variantId,
  language,
  targetPhaseNumber,
  targetPhaseTitle,
  targetStartDay,
  onClose,
  onPassedSkip,
}) => {
  const diagnostic = useMemo(
    () =>
      getPhaseSkipDiagnostic(
        variantId,
        language,
        targetPhaseNumber,
        targetStartDay,
        targetPhaseTitle
      ),
    [variantId, language, targetPhaseNumber, targetStartDay, targetPhaseTitle]
  );

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const isArabic = language === 'ar';
  const totalQ = diagnostic.questions.length;
  const answeredCount = diagnostic.questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = diagnostic.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const scorePct = Math.round((correctCount / Math.max(1, totalQ)) * 100);
  const passed = submitted && scorePct >= diagnostic.passMinPct;

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="phase-skip-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <FastForward className="h-3.5 w-3.5" />
              <span>Tes Lompat Fase Terverifikasi · Syarat ≥ {diagnostic.passMinPct}%</span>
            </div>
            <h2
              id="phase-skip-title"
              className="mt-1 text-lg font-bold text-slate-900 dark:text-white"
            >
              {diagnostic.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {diagnostic.description} Jika lulus, Anda langsung melompat ke{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {targetPhaseTitle} (Hari {targetStartDay})
              </span>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal Tes Lompat Fase"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Questions Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {submitted && (
            <div
              className={`rounded-xl border p-4 ${
                passed
                  ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
                  : 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {passed ? (
                    <Award className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {passed
                        ? `Lulus Tes Penempatan! Skor ${scorePct}% (${correctCount}/${totalQ})`
                        : `Skor ${scorePct}% (${correctCount}/${totalQ}) · Perlu ≥ ${diagnostic.passMinPct}%`}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                      {passed
                        ? `Anda terbukti sudah menguasai materi prasyarat. Klik tombol di kanan untuk langsung mulai di Hari ${targetStartDay}.`
                        : 'Sebaiknya ikuti fase dasar terlebih dahulu agar tidak kesulitan memahami bacaan & soal, atau coba ulangi tes.'}
                    </p>
                  </div>
                </div>
                {passed ? (
                  <button
                    type="button"
                    onClick={() => {
                      onPassedSkip(targetPhaseNumber, targetStartDay);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Lompat ke Hari {targetStartDay}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-50 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Ulangi Tes
                  </button>
                )}
              </div>
            </div>
          )}

          {diagnostic.questions.map((q, idx) => {
            const selected = answers[q.id];
            const isRight = submitted && selected === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/35"
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  <span className="mr-1.5 text-indigo-600 tabular-nums dark:text-indigo-400">
                    {idx + 1}.
                  </span>
                  {q.prompt}
                </div>
                {q.stimulus && (
                  <div
                    dir={isArabic ? 'rtl' : 'ltr'}
                    className={`mt-2 rounded-lg bg-white px-3.5 py-2.5 text-center font-bold text-slate-900 dark:bg-slate-900 dark:text-white ${
                      isArabic ? 'font-arabic text-xl leading-loose' : 'text-lg'
                    }`}
                  >
                    {q.stimulus}
                  </div>
                )}
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.choices.map((choice, cIdx) => {
                    const isPicked = selected === cIdx;
                    let cls =
                      'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                    if (submitted) {
                      if (cIdx === q.correctIndex) {
                        cls =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100 font-semibold';
                      } else if (isPicked) {
                        cls =
                          'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-100';
                      }
                    } else if (isPicked) {
                      cls =
                        'border-indigo-600 bg-indigo-50 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-100 font-semibold';
                    }
                    return (
                      <button
                        key={cIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: cIdx,
                          }))
                        }
                        className={`rounded-lg border px-3 py-2 text-left text-xs sm:text-sm transition ${cls}`}
                      >
                        <span className="mr-1.5 font-bold text-slate-400">
                          {String.fromCharCode(65 + cIdx)}.
                        </span>
                        {choice}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p
                    className={`mt-2.5 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                      isRight
                        ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                    }`}
                  >
                    <span className="font-bold">{isRight ? 'Benar · ' : 'Penjelasan · '}</span>
                    {q.explanationId}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            Terjawab {answeredCount}/{totalQ} soal
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            {!submitted && (
              <button
                type="button"
                disabled={answeredCount < totalQ}
                onClick={() => setSubmitted(true)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                Periksa Hasil Tes
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
