import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SpeakerRole } from '../types/listening';
import type { AiGeneratedQuestionItem } from '../types/proficiency';
import type { TopicDrillCatalogEntry, TopicDrillMode } from '../types/topicDrill';
import { formatArabicDisplay, hasArabicScript } from '../utils/arabic';
import { speakText } from '../utils/audio';
import {
  playHybridDialogue,
  stopHybridDialogue,
  type DialogueAudioSource,
  type HybridDialoguePlaybackHandle,
} from '../utils/hybridDialoguePlayer';
import type { RepairedAiQuestionPayload } from '../lib/aiTutor';
import { ActiveSpeakerStage } from './ActiveSpeakerStage';
import { AiExplainButton } from './AiExplainButton';
import { AiQuestionComplaintPanel } from './AiQuestionComplaintPanel';
import { ExamFormattedText, ExamPromptRenderer, getExamChoiceBadge } from './ExamPromptRenderer';

interface TopicDrillSessionStageProps {
  entry: TopicDrillCatalogEntry;
  questions: AiGeneratedQuestionItem[];
  mode: TopicDrillMode;
  sessionOrigin?: 'official-bank' | 'saved-bank' | 'ai-fresh';
  newlyGeneratedCount: number;
  onExitToSetup: () => void;
  onStartNextBankBatch?: () => void;
  onStartFreshBatch: () => void;
  onRetryWrongQuestions: (wrongQuestions: AiGeneratedQuestionItem[]) => void;
}

function getSpeechLocale(lang: TopicDrillCatalogEntry['language'], englishAccent?: string): string {
  if (lang === 'ja') return 'ja-JP';
  if (lang === 'ar') return 'ar-SA';
  if (lang === 'ko') return 'ko-KR';
  return englishAccent === 'en-GB' ? 'en-GB' : 'en-US';
}

function formatTimerClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TopicDrillSessionStage: React.FC<TopicDrillSessionStageProps> = ({
  entry,
  questions,
  mode,
  sessionOrigin = 'official-bank',
  newlyGeneratedCount,
  onExitToSetup,
  onStartNextBankBatch,
  onStartFreshBatch,
  onRetryWrongQuestions,
}) => {
  const { state, recordTopicDrillSession, updateAiQuestionInBank, removeAiQuestionFromBank } =
    useApp();
  const isArabic = entry.language === 'ar';
  const [showHarakat, setShowHarakat] = useState<boolean>(
    state.settings.arabicShowHarakat !== false
  );

  const [sessionQuestions, setSessionQuestions] = useState<AiGeneratedQuestionItem[]>(questions);
  useEffect(() => {
    setSessionQuestions(questions);
  }, [questions]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [itemTimes, setItemTimes] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong'>('all');

  // Timer state (used in 'timed' mode)
  const totalBudgetSec = Math.max(60, sessionQuestions.length * entry.targetSecPerItem);
  const [remainingSec, setRemainingSec] = useState<number>(totalBudgetSec);
  const questionStartRef = useRef<number>(Date.now());
  const recordedRef = useRef<boolean>(false);

  // Listening playback state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [activeSpeakerRole, setActiveSpeakerRole] = useState<SpeakerRole | null>(null);
  const [audioSource, setAudioSource] = useState<DialogueAudioSource | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const audioHandleRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  const currentQuestion = sessionQuestions[currentIdx];

  const handleApplyQuestionRepair = (
    questionId: string,
    repaired: RepairedAiQuestionPayload,
    resetAnswerForRetry: boolean
  ) => {
    const patch: Partial<AiGeneratedQuestionItem> = {
      prompt: repaired.prompt,
      promptSub: repaired.promptSub,
      passageText: repaired.passageText,
      choices: repaired.choices,
      answerIndex: repaired.answerIndex,
      explanationId: repaired.explanationId,
      canonicalFormat: repaired.canonicalFormat,
    };
    setSessionQuestions((prev) =>
      prev.map((item) => (item.id === questionId ? { ...item, ...patch } : item))
    );
    updateAiQuestionInBank(questionId, patch);
    if (resetAnswerForRetry) {
      setAnswers((prev) => {
        if (!(questionId in prev)) return prev;
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
      questionStartRef.current = Date.now();
    }
  };

  const handleDeleteQuestion = (questionId: string) => {
    removeAiQuestionFromBank(questionId);
    setSessionQuestions((prev) => {
      const next = prev.filter((item) => item.id !== questionId);
      if (next.length === 0 && !finished) {
        onExitToSetup();
      } else if (currentIdx >= next.length) {
        setCurrentIdx(Math.max(0, next.length - 1));
      }
      return next;
    });
  };

  const stopAudio = () => {
    if (audioHandleRef.current) {
      audioHandleRef.current.cancel();
      audioHandleRef.current = null;
    }
    stopHybridDialogue();
    setIsPlayingAudio(false);
    setIsLoadingAudio(false);
    setActiveSpeakerRole(null);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset per-question timer & audio when navigating questions
  useEffect(() => {
    stopAudio();
    setShowTranscript(false);
    setAudioSource(null);
    setFallbackReason(null);
    questionStartRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, finished]);

  const finishSession = (finalAnswers?: Record<string, number>, finalTimes?: Record<string, number>) => {
    if (recordedRef.current) {
      setFinished(true);
      return;
    }
    stopAudio();
    recordedRef.current = true;
    const ansMap = finalAnswers ?? answers;
    const timeMap = finalTimes ?? itemTimes;
    const outcomes = sessionQuestions.map((q) => ({
      questionId: q.id,
      correct: ansMap[q.id] === q.answerIndex,
      elapsedSec: Math.max(2, timeMap[q.id] ?? Math.round(entry.targetSecPerItem * 0.7)),
    }));
    recordTopicDrillSession({
      drillTopicKey: entry.drillTopicKey,
      variantId: entry.variantId,
      sectionId: entry.blueprint.sectionId,
      sectionTitle: entry.blueprint.sectionLabel,
      subTypeId: entry.blueprint.subTypeId,
      subTypeLabel: entry.blueprint.subTypeLabel,
      outcomes,
    });
    setFinished(true);
  };

  // Countdown tick in timed mode
  useEffect(() => {
    if (mode !== 'timed' || finished) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, finished]);

  const renderSafeText = (raw: string): string => {
    if (!isArabic && !hasArabicScript(raw)) return raw;
    return formatArabicDisplay(raw, showHarakat);
  };

  const handleSelectChoice = (choiceIndex: number) => {
    if (!currentQuestion || finished) return;
    if (mode === 'relaxed' && answers[currentQuestion.id] !== undefined) return;

    const elapsedSec = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
    const nextAnswers = { ...answers, [currentQuestion.id]: choiceIndex };
    const nextTimes = {
      ...itemTimes,
      [currentQuestion.id]: (itemTimes[currentQuestion.id] ?? 0) + elapsedSec,
    };
    setAnswers(nextAnswers);
    setItemTimes(nextTimes);
    questionStartRef.current = Date.now();
  };

  const handleNextOrFinish = () => {
    if (currentIdx + 1 < sessionQuestions.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      finishSession();
    }
  };

  const handlePlayQuestionAudio = (q: AiGeneratedQuestionItem) => {
    if (isPlayingAudio || isLoadingAudio) {
      stopAudio();
      return;
    }
    const locale = getSpeechLocale(entry.language, state.settings.englishAccent);

    if (q.dialogueLines && q.dialogueLines.length > 0) {
      setIsLoadingAudio(true);
      setFallbackReason(null);
      const cues = q.dialogueLines.map((ln, idx) => ({
        id: `${q.id}-ln-${idx}`,
        role: ln.role as SpeakerRole,
        text: ln.text,
        lang: locale,
      }));
      audioHandleRef.current = playHybridDialogue(cues, {
        defaultLang: locale,
        engine: state.settings.listeningVoiceEngine ?? 'neural-free',
        onLoadingChange: (loading) => setIsLoadingAudio(loading),
        onSourceResolved: (src, errMsg) => {
          setAudioSource(src);
          setFallbackReason(errMsg ?? null);
        },
        onCueStart: (_cueId, _i, role) => {
          setIsPlayingAudio(true);
          setActiveSpeakerRole(role);
        },
        onComplete: () => {
          setIsPlayingAudio(false);
          setIsLoadingAudio(false);
          setActiveSpeakerRole(null);
        },
        onError: () => {
          setIsPlayingAudio(false);
          setIsLoadingAudio(false);
          setActiveSpeakerRole(null);
        },
      });
      return;
    }

    const cleanSpeech = q.prompt
      .replace(/<\/?u>/gi, '')
      .replace(/[＿_]{2,}|（[\s　]*）|\([\s　]{1,}\)|★/g, ' ')
      .trim();
    if (cleanSpeech) {
      speakText(cleanSpeech, locale);
    }
  };

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  // =========================================================================
  // POST-SESSION EVALUATION SUMMARY
  // =========================================================================
  if (finished) {
    const correctCount = sessionQuestions.filter((q) => answers[q.id] === q.answerIndex).length;
    const scorePct =
      sessionQuestions.length > 0 ? Math.round((correctCount / sessionQuestions.length) * 100) : 0;
    const wrongQuestions = sessionQuestions.filter((q) => answers[q.id] !== q.answerIndex);
    const totalSecUsed = sessionQuestions.reduce(
      (acc, q) => acc + Math.max(1, itemTimes[q.id] ?? 0),
      0
    );
    const avgSec =
      sessionQuestions.length > 0 ? Math.max(1, Math.round(totalSecUsed / sessionQuestions.length)) : 0;
    const paceStatus =
      avgSec <= entry.targetSecPerItem
        ? {
            label: 'Lebih Cepat dari Target Resmi',
            tone: 'text-emerald-700 dark:text-emerald-400',
          }
        : avgSec <= Math.round(entry.targetSecPerItem * 1.25)
        ? {
            label: 'Mendekati Target Resmi',
            tone: 'text-amber-700 dark:text-amber-400',
          }
        : {
            label: 'Perlu Latihan Kecepatan',
            tone: 'text-rose-700 dark:text-rose-400',
          };

    const reviewList = reviewFilter === 'wrong' ? wrongQuestions : sessionQuestions;

    return (
      <div className="space-y-6">
        {/* Top bar back */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExitToSetup}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Konfigurasi Topik
          </button>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {entry.code} · {entry.blueprint.formatLabel} ·{' '}
            {mode === 'timed' ? 'Mode Timer Ujian Resmi' : 'Mode Santai'}
          </div>
        </div>

        {/* Summary Card */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-1.5 min-w-0">
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                Hasil Sesi Drilling Topik
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white [text-wrap:balance]">
                {entry.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {scorePct >= 80
                  ? 'Penguasaan sangat kuat pada format soal topik ini. Siap lanjut ke batch baru atau tingkatkan kecepatan.'
                  : scorePct >= 60
                  ? 'Pemahaman cukup baik. Bedah butir yang keliru di bawah lalu ulangi agar refleks pola semakin tajam.'
                  : 'Beberapa jebakan format masih mengecoh. Pelajari pembahasan dan bedah Tutor AI pada soal yang salah.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {wrongQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => onRetryWrongQuestions(wrongQuestions)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi {wrongQuestions.length} Soal Salah
                </button>
              )}
              {onStartNextBankBatch && (
                <button
                  type="button"
                  onClick={onStartNextBankBatch}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Database className="w-3.5 h-3.5" />
                  Batch Berikutnya (Bank Soal)
                </button>
              )}
              <button
                type="button"
                onClick={onStartFreshBatch}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                  onStartNextBankBatch
                    ? 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                    : 'bg-sky-600 hover:bg-sky-700 text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Buat Batch AI
              </button>
            </div>
          </div>

          {/* 4-column tabular KPI row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Skor Akurasi</div>
              <div
                className={`mt-1 font-mono-num text-2xl font-bold ${
                  scorePct >= 80
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : scorePct >= 60
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {scorePct}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                {correctCount} dari {sessionQuestions.length} benar
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Rata-rata Waktu</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
                {avgSec}d
              </div>
              <div className={`text-xs font-medium ${paceStatus.tone}`}>
                {paceStatus.label} (target {entry.targetSecPerItem}d)
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Format Teruji</div>
              <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {entry.blueprint.formatLabel}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {entry.blueprint.sectionLabel}
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Sumber Latihan</div>
              <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {newlyGeneratedCount > 0
                  ? `+${newlyGeneratedCount} soal AI disimpan`
                  : sessionOrigin === 'official-bank'
                  ? 'Bank Soal Resmi'
                  : 'Bank Soal Topik'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Statistik penguasaan diperbarui
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Question Review */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Tinjauan & Bedah Pembahasan
            </h3>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  reviewFilter === 'all'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Semua ({sessionQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  reviewFilter === 'wrong'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Hanya Salah ({wrongQuestions.length})
              </button>
            </div>
          </div>

          {reviewList.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 p-6 text-center text-sm font-medium text-emerald-800 dark:text-emerald-300">
              Tidak ada soal yang salah pada sesi ini. Semua butir berhasil dijawab dengan tepat.
            </div>
          ) : (
            <div className="space-y-4">
              {reviewList.map((q) => {
                const origIndex = sessionQuestions.findIndex((item) => item.id === q.id);
                const chosen = answers[q.id];
                const isRight = chosen === q.answerIndex;
                const correctChoice = q.choices[q.answerIndex] ?? '';
                const userChoice = chosen !== undefined ? q.choices[chosen] : '(Tidak dijawab)';
                const badgeRight = getExamChoiceBadge(
                  entry.language,
                  q.answerIndex,
                  q.canonicalFormat
                );

                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono-num font-bold text-slate-600 dark:text-slate-300">
                        Soal {origIndex + 1} · {itemTimes[q.id] ?? 0} detik
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold ${
                          isRight
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isRight ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        {isRight ? 'Jawaban Tepat' : `Kurang Tepat · Kunci ${badgeRight}`}
                      </span>
                    </div>

                    {q.passageText && (
                      <div
                        dir={isArabic ? 'rtl' : 'ltr'}
                        className={`p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line ${
                          isArabic ? 'font-ar text-right text-base' : ''
                        }`}
                      >
                        <ExamFormattedText text={q.passageText} transformText={renderSafeText} />
                      </div>
                    )}

                    {q.dialogueLines && q.dialogueLines.length > 0 && (
                      <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                        {q.dialogueLines.map((ln, idx) => (
                          <div key={idx} dir={isArabic ? 'rtl' : 'ltr'}>
                            <span className="font-bold text-sky-700 dark:text-sky-400">
                              {ln.speaker}:{' '}
                            </span>
                            <span className="text-slate-800 dark:text-slate-200">
                              {renderSafeText(ln.text)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <ExamPromptRenderer
                      prompt={q.prompt}
                      promptSub={q.promptSub}
                      format={q.canonicalFormat}
                      isArabic={isArabic}
                      transformText={renderSafeText}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                      {q.choices.map((c, cIdx) => {
                        const isAns = cIdx === q.answerIndex;
                        const isPicked = cIdx === chosen;
                        return (
                          <div
                            key={cIdx}
                            dir={isArabic ? 'rtl' : 'ltr'}
                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border ${
                              isAns
                                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-slate-900 dark:text-white'
                                : isPicked
                                ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-slate-900 dark:text-white'
                                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <span className="font-mono-num font-bold shrink-0">
                              {getExamChoiceBadge(entry.language, cIdx, q.canonicalFormat)}.
                            </span>
                            <span className="flex-1 break-words">{renderSafeText(c)}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {q.explanationId}
                      </p>
                      <div className="space-y-2.5">
                        <AiExplainButton
                          key={`rev-${q.id}`}
                          language={entry.language}
                          examContext={`Drilling Topik · ${entry.title} (${entry.blueprint.formatLabel})`}
                          content={[
                            q.passageText ? `Wacana:\n${q.passageText}` : '',
                            q.dialogueLines?.length
                              ? `Transkrip Audio:\n${q.dialogueLines
                                  .map((l) => `${l.speaker}: ${l.text}`)
                                  .join('\n')}`
                              : '',
                            q.prompt,
                            q.promptSub || '',
                          ]
                            .filter(Boolean)
                            .join('\n')}
                          choices={q.choices}
                          correctAnswer={correctChoice}
                          userAnswer={userChoice}
                          existingNote={q.explanationId}
                          compact
                        />
                        {q.id.startsWith('aiq-') && (
                          <AiQuestionComplaintPanel
                            key={`rev-cmp-${q.id}`}
                            language={entry.language}
                            examContext={`Drilling Topik · ${entry.title} (${entry.blueprint.formatLabel})`}
                            expectedFormat={entry.blueprint.canonicalFormat}
                            questionId={q.id}
                            question={q}
                            userSelectedIndex={chosen ?? null}
                            onApplyRepair={(repaired) =>
                              handleApplyQuestionRepair(q.id, repaired, false)
                            }
                            onDeleteQuestion={() => handleDeleteQuestion(q.id)}
                            compact
                          />
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // ACTIVE DRILLING QUESTION STAGE
  // =========================================================================
  if (!currentQuestion) return null;

  const chosenIdx = answers[currentQuestion.id];
  const isAnswered = chosenIdx !== undefined;
  const isRight = isAnswered && chosenIdx === currentQuestion.answerIndex;
  const hasPassageSplit = Boolean(
    currentQuestion.passageText && currentQuestion.passageText.trim().length > 0
  );
  const hasListeningAudio = Boolean(
    currentQuestion.isListening &&
      currentQuestion.dialogueLines &&
      currentQuestion.dialogueLines.length > 0
  );
  const isLowTime = mode === 'timed' && remainingSec <= Math.max(20, Math.round(totalBudgetSec * 0.2));
  const correctChoiceText = currentQuestion.choices[currentQuestion.answerIndex] ?? '';
  const correctBadge = getExamChoiceBadge(
    entry.language,
    currentQuestion.answerIndex,
    currentQuestion.canonicalFormat
  );

  const renderQuestionAndChoices = () => (
    <div className="space-y-5 min-w-0">
      {/* Listening Audio Panel */}
      {hasListeningAudio && currentQuestion.dialogueLines && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Audio Dialog Menyimak
              </div>
              {currentQuestion.situationId && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {currentQuestion.situationId}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handlePlayQuestionAudio(currentQuestion)}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-white text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  isPlayingAudio || isLoadingAudio
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-sky-600 hover:bg-sky-700'
                }`}
              >
                {isLoadingAudio ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isPlayingAudio ? (
                  <Square className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                {isLoadingAudio
                  ? 'Menyiapkan...'
                  : isPlayingAudio
                  ? 'Hentikan'
                  : 'Putar Audio'}
              </button>
              {mode === 'relaxed' && (
                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  {showTranscript ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  {showTranscript ? 'Tutup Transkrip' : 'Transkrip'}
                </button>
              )}
            </div>
          </div>

          <ActiveSpeakerStage
            roles={currentQuestion.dialogueLines.map((l) => l.role as SpeakerRole)}
            activeRole={activeSpeakerRole}
            isLoading={isLoadingAudio}
            isPlaying={isPlayingAudio}
            audioSource={audioSource}
            fallbackReason={fallbackReason}
            metaDetail={mode === 'timed' ? 'Transkrip dibuka di evaluasi akhir' : null}
          />

          {mode === 'relaxed' && showTranscript && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
              {currentQuestion.dialogueLines.map((ln, idx) => (
                <div key={idx} dir={isArabic ? 'rtl' : 'ltr'} className="leading-relaxed">
                  <span className="font-bold text-sky-700 dark:text-sky-400">
                    {ln.speaker}:{' '}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {renderSafeText(ln.text)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Authentic Exam Paper Prompt */}
      <ExamPromptRenderer
        prompt={currentQuestion.prompt}
        promptSub={currentQuestion.promptSub}
        format={currentQuestion.canonicalFormat}
        isArabic={isArabic}
        transformText={renderSafeText}
      />

      {/* Official-Numbered Choices */}
      <div className="space-y-2.5">
        {currentQuestion.choices.map((choice, cIdx) => {
          const isPicked = chosenIdx === cIdx;
          const isRightChoice = cIdx === currentQuestion.answerIndex;
          const revealNow = mode === 'relaxed' && isAnswered;

          let cardClass =
            'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600';
          if (revealNow) {
            if (isRightChoice) {
              cardClass =
                'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-1 ring-emerald-500/30';
            } else if (isPicked) {
              cardClass =
                'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 ring-1 ring-rose-500/30';
            } else {
              cardClass = 'border-slate-200 dark:border-slate-800 opacity-60';
            }
          } else if (isPicked) {
            cardClass =
              'border-sky-600 dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/40 ring-1 ring-sky-500/30';
          }

          return (
            <button
              key={cIdx}
              type="button"
              disabled={revealNow}
              dir={isArabic ? 'rtl' : 'ltr'}
              onClick={() => handleSelectChoice(cIdx)}
              className={`w-full text-left flex items-start gap-3 p-3.5 min-h-[48px] rounded-xl border transition-colors ${
                revealNow ? 'cursor-default' : 'cursor-pointer'
              } ${cardClass}`}
            >
              <span className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold font-mono-num bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                {getExamChoiceBadge(entry.language, cIdx, currentQuestion.canonicalFormat)}
              </span>
              <span
                className={`text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed flex-1 break-words ${
                  isArabic ? 'font-ar text-right text-lg' : ''
                }`}
              >
                {renderSafeText(choice)}
              </span>
              {revealNow && isRightChoice && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
              )}
              {revealNow && isPicked && !isRightChoice && (
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-1" />
              )}
            </button>
          );
        })}
      </div>

      {/* Relaxed Mode Instant Feedback & AI Deep Dive */}
      {mode === 'relaxed' && isAnswered && (
        <div
          className={`p-4 sm:p-5 rounded-xl border space-y-3 ${
            isRight
              ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/25'
              : 'border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span
              className={`inline-flex items-center gap-1.5 ${
                isRight
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {isRight ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {isRight
                ? 'Jawaban Tepat'
                : `Kurang Tepat · Kunci: ${correctBadge}. ${renderSafeText(correctChoiceText)}`}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {currentQuestion.explanationId}
          </p>
          <div className="space-y-2.5">
            <AiExplainButton
              key={currentQuestion.id}
              language={entry.language}
              examContext={`Drilling Topik · ${entry.title} (${entry.blueprint.formatLabel})`}
              content={[
                currentQuestion.passageText ? `Wacana:\n${currentQuestion.passageText}` : '',
                currentQuestion.dialogueLines?.length
                  ? `Transkrip Audio:\n${currentQuestion.dialogueLines
                      .map((l) => `${l.speaker}: ${l.text}`)
                      .join('\n')}`
                  : '',
                currentQuestion.prompt,
                currentQuestion.promptSub || '',
              ]
                .filter(Boolean)
                .join('\n')}
              choices={currentQuestion.choices}
              correctAnswer={correctChoiceText}
              userAnswer={currentQuestion.choices[chosenIdx]}
              existingNote={currentQuestion.explanationId}
              compact
            />
            {currentQuestion.id.startsWith('aiq-') && (
              <AiQuestionComplaintPanel
                key={`cmp-${currentQuestion.id}`}
                language={entry.language}
                examContext={`Drilling Topik · ${entry.title} (${entry.blueprint.formatLabel})`}
                expectedFormat={entry.blueprint.canonicalFormat}
                questionId={currentQuestion.id}
                question={currentQuestion}
                userSelectedIndex={chosenIdx}
                onApplyRepair={(repaired) =>
                  handleApplyQuestionRepair(currentQuestion.id, repaired, true)
                }
                onDeleteQuestion={() => handleDeleteQuestion(currentQuestion.id)}
                compact
              />
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Focused Session Header Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 sm:px-5 sm:py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onExitToSetup();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Keluar
            </button>
            <div className="min-w-0">
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {entry.code} · {entry.blueprint.formatLabel}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {entry.title}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!hasListeningAudio && (
              <button
                type="button"
                onClick={() => handlePlayQuestionAudio(currentQuestion)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Dengar
              </button>
            )}

            {isArabic && (
              <button
                type="button"
                onClick={() => setShowHarakat((v) => !v)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                {showHarakat ? 'Harakat: Aktif' : 'Harakat: Gundul'}
              </button>
            )}

            <span className="font-mono-num text-xs font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
              Soal {currentIdx + 1} / {sessionQuestions.length}
            </span>

            {mode === 'timed' && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono-num text-xs font-bold whitespace-nowrap ${
                  isLowTime
                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {formatTimerClock(remainingSec)}
                {isLowTime ? ' · Segera Habis' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Thin Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-sky-600 dark:bg-sky-500 transition-transform duration-200 origin-left"
            style={{
              transform: `scaleX(${Math.max(
                0.04,
                (mode === 'timed' ? answeredCount : currentIdx + (isAnswered ? 1 : 0)) /
                  Math.max(1, sessionQuestions.length)
              )})`,
            }}
          />
        </div>

        {/* Timed Mode Question Number Navigator */}
        {mode === 'timed' && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {sessionQuestions.map((q, idx) => {
              const hasAns = answers[q.id] !== undefined;
              const isCur = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-8 h-8 rounded-lg font-mono-num text-xs font-bold cursor-pointer transition-colors border ${
                    isCur
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : hasAns
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Exam Sheet: Two-Zone Split for Reading Passages, Single Focused Column Otherwise */}
      {hasPassageSplit ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {currentQuestion.passageTitle || `Wacana Bacaan · ${entry.blueprint.sectionLabel}`}
            </div>
            <div
              dir={isArabic ? 'rtl' : 'ltr'}
              className={`text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-loose whitespace-pre-line break-words ${
                isArabic ? 'font-ar text-right text-xl' : ''
              }`}
            >
              <ExamFormattedText
                text={currentQuestion.passageText || ''}
                transformText={renderSafeText}
              />
            </div>
          </section>

          <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
            {renderQuestionAndChoices()}
          </section>
        </div>
      ) : (
        <section className="max-w-3xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7">
          {renderQuestionAndChoices()}
        </section>
      )}

      {/* Bottom Navigation Footer */}
      <div
        className={`${
          hasPassageSplit ? '' : 'max-w-3xl mx-auto'
        } flex flex-wrap items-center justify-between gap-3 pt-1`}
      >
        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
          {mode === 'timed'
            ? `Terjawab ${answeredCount} dari ${sessionQuestions.length} soal`
            : isAnswered
            ? 'Jawaban terkunci · lanjut ke soal berikutnya'
            : 'Pilih satu jawaban yang paling tepat'}
        </div>

        <div className="flex items-center gap-2.5">
          {mode === 'timed' && currentIdx > 0 && (
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Sebelumnya
            </button>
          )}

          {mode === 'timed' && currentIdx + 1 === sessionQuestions.length ? (
            <button
              type="button"
              onClick={() => finishSession()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              Selesaikan & Nilai ({answeredCount}/{sessionQuestions.length})
            </button>
          ) : (
            <button
              type="button"
              disabled={mode === 'relaxed' && !isAnswered}
              onClick={handleNextOrFinish}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              {currentIdx + 1 < sessionQuestions.length ? 'Soal Berikutnya' : 'Lihat Hasil & Evaluasi'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
