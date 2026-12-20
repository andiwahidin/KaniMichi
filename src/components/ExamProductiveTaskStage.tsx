import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Mic,
  PenTool,
  RotateCcw,
  Sparkles,
  Square,
  Timer,
  Volume2,
} from 'lucide-react';
import {
  blobToBase64,
  buildLearnerContext,
  evaluateSpeakingWithAi,
  evaluateWritingWithAi,
} from '../lib/aiTutor';
import type {
  AiProductiveTaskGrade,
  ExamPackageQuestion,
  ExamStimulus,
  ExamVariantId,
} from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';

type ExamLearnerContext = ReturnType<typeof buildLearnerContext>;

export interface SpeakingAudioCapture {
  blob: Blob;
  url: string;
  mimeType: string;
  durationSec: number;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function mapVariantToAiExamTrack(variantId: ExamVariantId): string {
  if (variantId === 'ielts') return 'ielts';
  if (variantId === 'toefl-ibt') return 'toefl-ibt';
  return variantId;
}

function buildStimulusExcerptForAi(stimulus?: ExamStimulus): string | undefined {
  if (!stimulus) return undefined;
  const parts: string[] = [];
  if (stimulus.title) parts.push(`[${stimulus.title}]`);
  if (stimulus.paragraphs && stimulus.paragraphs.length > 0) {
    parts.push(stimulus.paragraphs.join('\n\n'));
  }
  if (stimulus.audioLines && stimulus.audioLines.length > 0) {
    const audioScript = stimulus.audioLines
      .map((ln) => `${ln.speaker}: ${ln.text}`)
      .join('\n');
    parts.push(`TRANSKRIP AUDIO STIMULUS:\n${audioScript}`);
  }
  return parts.length > 0 ? parts.join('\n\n') : undefined;
}

export async function gradeProductiveTaskWithAi(params: {
  question: ExamPackageQuestion;
  stimulus?: ExamStimulus;
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  textResponse: string;
  audioCapture?: SpeakingAudioCapture;
  learnerContext?: ExamLearnerContext;
}): Promise<AiProductiveTaskGrade> {
  const { question, stimulus, variantId, language, textResponse, audioCapture, learnerContext } = params;
  const examTrack = mapVariantToAiExamTrack(variantId);
  const rubricCriteria =
    question.rubricCriteria && question.rubricCriteria.length > 0
      ? question.rubricCriteria
      : [
          {
            id: 'overall',
            name: 'Task Fulfillment & Language Quality',
            description: 'Ketuntasan menjawab tugas, kejelasan struktur, tata bahasa, dan ketepatan kosakata.',
          },
        ];

  const excerpt = buildStimulusExcerptForAi(stimulus);

  if (question.format === 'writing') {
    const essay = textResponse.trim();
    if (essay.length < 15) {
      throw new Error('Tulisan terlalu singkat untuk dinilai AI. Tulis minimal beberapa kalimat terlebih dahulu.');
    }
    const res = await evaluateWritingWithAi({
      language,
      examTrack,
      taskTitle: question.subTypeLabel,
      promptBody: question.prompt,
      readingExcerpt: excerpt,
      minWords: question.minWords,
      userEssay: essay,
      rubricCriteria,
      learnerContext,
    });
    const fallbackMax = variantId === 'ielts' ? 9 : variantId === 'toefl-ibt' ? 30 : 100;
    const maxScore = Number(res.maxScore) || fallbackMax;
    const overallScore = Math.max(0, Math.min(maxScore, Number(res.overallScore) || 0));
    return {
      kind: 'writing',
      overallScore,
      maxScore,
      scoreLabel:
        res.scoreLabel ||
        (variantId === 'ielts' ? `Band ${overallScore.toFixed(1)}` : `${Math.round(overallScore)} / ${maxScore}`),
      summaryId: res.summaryId || 'Evaluasi selesai.',
      progressComparisonId: res.progressComparisonId,
      criteriaFeedback: Array.isArray(res.criteriaFeedback) ? res.criteriaFeedback : [],
      strengthsId: Array.isArray(res.strengthsId) ? res.strengthsId : [],
      improvementsId: Array.isArray(res.improvementsId) ? res.improvementsId : [],
      corrections: Array.isArray(res.corrections) ? res.corrections : [],
      improvedSample: res.improvedSample,
      examTipsId: res.examTipsId,
      evaluatedAt: Date.now(),
    };
  }

  // Speaking evaluation
  const transcript = textResponse.trim();
  if (!audioCapture && transcript.length < 10) {
    throw new Error('Rekam jawaban suara atau ketik transkrip jawaban Speaking terlebih dahulu.');
  }

  let audioBase64: string | undefined;
  let audioMimeType: string | undefined;
  if (audioCapture) {
    audioBase64 = await blobToBase64(audioCapture.blob);
    audioMimeType = audioCapture.mimeType || 'audio/webm';
  }

  const promptWithContext = excerpt
    ? `${question.prompt}\n\nKONTEKS STIMULUS SOAL:\n${excerpt}`
    : question.prompt;

  const res = await evaluateSpeakingWithAi({
    language,
    examTrack,
    taskTitle: question.subTypeLabel,
    promptBody: promptWithContext,
    audioBase64,
    audioMimeType,
    transcriptText: transcript || undefined,
    rubricCriteria,
    learnerContext,
  });

  const fallbackMax = variantId === 'ielts' ? 9 : variantId === 'toefl-ibt' ? 30 : 100;
  const maxScore = Number(res.maxScore) || fallbackMax;
  const overallScore = Math.max(0, Math.min(maxScore, Number(res.overallScore) || 0));

  return {
    kind: 'speaking',
    overallScore,
    maxScore,
    scoreLabel:
      res.scoreLabel ||
      (variantId === 'ielts' ? `Band ${overallScore.toFixed(1)}` : `${Math.round(overallScore)} / ${maxScore}`),
    summaryId: res.summaryId || 'Evaluasi Speaking selesai.',
    progressComparisonId: res.progressComparisonId,
    transcript: res.transcript || transcript || undefined,
    criteriaFeedback: Array.isArray(res.criteriaFeedback) ? res.criteriaFeedback : [],
    pronunciationAndFluencyId: Array.isArray(res.pronunciationAndFluencyId)
      ? res.pronunciationAndFluencyId
      : [],
    corrections: Array.isArray(res.grammarAndVocabFixes) ? res.grammarAndVocabFixes : [],
    improvedSample: res.naturalPhrasingSample,
    examTipsId: res.confidenceTipId,
    evaluatedAt: Date.now(),
  };
}

// ============================================================================
// Interactive Writing / Speaking Input Stage
// ============================================================================

interface ExamProductiveTaskStageProps {
  question: ExamPackageQuestion;
  value: string;
  onChange: (nextValue: string) => void;
  audioCapture?: SpeakingAudioCapture;
  onAudioCaptureChange?: (capture: SpeakingAudioCapture | undefined) => void;
  disabled?: boolean;
  speechLocale?: string;
  variantId?: ExamVariantId;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const ExamProductiveTaskStage: React.FC<ExamProductiveTaskStageProps> = ({
  question,
  value,
  onChange,
  audioCapture,
  onAudioCaptureChange,
  disabled = false,
  speechLocale = 'en-US',
  variantId,
}) => {
  const [showRubric, setShowRubric] = useState(false);

  // Speaking recorder & prep/speak countdown state
  const [prepCountdown, setPrepCountdown] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordElapsedSec, setRecordElapsedSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const recordStartRef = useRef<number>(0);
  const valueRef = useRef<string>(value);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const stopMediaResources = useCallback(() => {
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      speechRecRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  }, []);

  // Reset timers/recorder when switching questions
  useEffect(() => {
    setPrepCountdown(null);
    setMicError(null);
    setRecordElapsedSec(0);
    setShowRubric(false);
    return () => {
      stopMediaResources();
    };
  }, [question.id, stopMediaResources]);

  const startRecording = useCallback(async () => {
    if (disabled) return;
    setMicError(null);
    setPrepCountdown(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError(
        'Browser ini tidak mendukung perekaman mikrofon. Anda tetap dapat mengetik jawaban lisan di kotak transkrip di bawah untuk dinilai AI.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, MediaRecorder.isTypeSupported(mimeType) ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;
      recordStartRef.current = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: blobType });
        const durationSec = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
        if (blob.size > 0 && onAudioCaptureChange) {
          const url = URL.createObjectURL(blob);
          onAudioCaptureChange({ blob, url, mimeType: blobType, durationSec });
        }
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };

      recorder.start(250);
      setIsRecording(true);
      setRecordElapsedSec(0);

      // Optional live Web Speech dictation to populate transcript fallback seamlessly
      const SpeechRecCtor =
        (window as unknown as { SpeechRecognition?: new () => BrowserSpeechRecognition }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => BrowserSpeechRecognition }).webkitSpeechRecognition;
      if (SpeechRecCtor) {
        try {
          const rec = new SpeechRecCtor();
          rec.lang = speechLocale;
          rec.continuous = true;
          rec.interimResults = false;
          rec.onresult = (event) => {
            let finalChunk = '';
            for (let i = event.resultIndex; i < event.results.length; i += 1) {
              if (event.results[i].isFinal) {
                finalChunk += `${event.results[i][0].transcript} `;
              }
            }
            if (finalChunk.trim()) {
              const prev = valueRef.current.trim();
              onChange(prev ? `${prev} ${finalChunk.trim()}` : finalChunk.trim());
            }
          };
          rec.onerror = () => {
            // Silently ignore dictation errors; MediaRecorder audio is still captured
          };
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // Ignore SpeechRecognition initialization errors
        }
      }
    } catch {
      setMicError(
        'Izin mikrofon ditolak atau perangkat audio tidak ditemukan. Berikan izin mikrofon di browser atau ketik jawaban Anda pada kotak transkrip di bawah.'
      );
    }
  }, [disabled, onAudioCaptureChange, onChange, speechLocale]);

  const stopRecording = useCallback(() => {
    stopMediaResources();
  }, [stopMediaResources]);

  // Prep countdown ticker -> auto-triggers recording when hitting 0
  useEffect(() => {
    if (prepCountdown === null) return;
    if (prepCountdown <= 0) {
      setPrepCountdown(null);
      void startRecording();
      return;
    }
    const id = window.setTimeout(() => {
      setPrepCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [prepCountdown, startRecording]);

  // Active recording timer (auto-stops gracefully if exceeding official speakTimeSec + 10s buffer)
  useEffect(() => {
    if (!isRecording) return;
    const maxCap = (question.speakTimeSec ?? 120) + 15;
    const id = window.setInterval(() => {
      setRecordElapsedSec((prev) => {
        if (prev + 1 >= maxCap) {
          stopRecording();
          return prev + 1;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording, question.speakTimeSec, stopRecording]);

  const words = countWords(value);

  // ---------------- WRITING STAGE ----------------
  if (question.format === 'writing') {
    const isTopik2 =
      variantId === 'topik-2' || question.subTypeId.startsWith('topik2-w-');
    const isTopikShort =
      question.subTypeId === 'topik2-w-51' || question.subTypeId === 'topik2-w-52';
    const isTopik53 = question.subTypeId === 'topik2-w-53';
    const isTopik54 = question.subTypeId === 'topik2-w-54';
    const charLen = value.trim().length;
    const minWords = question.minWords ?? 150;
    const targetCharMin = isTopik53 ? 200 : isTopik54 ? 600 : 0;
    const targetCharMax = isTopik53 ? 300 : isTopik54 ? 700 : 0;
    const metTarget =
      targetCharMin > 0 ? charLen >= targetCharMin : words >= minWords;

    const writingPlaceholder = isTopikShort
      ? 'Tulis jawaban singkat Bahasa Korea untuk ( ㄱ ) dan ( ㄴ ) di sini...'
      : isTopik53
      ? 'Tulis ringkasan data dalam Bahasa Korea formal netral (한다체), 200–300 karakter...'
      : isTopik54
      ? 'Tulis esai argumentatif Bahasa Korea formal netral (한다체), 600–700 karakter...'
      : isTopik2
      ? 'Tulis jawaban Bahasa Korea Anda di sini...'
      : `Tulis esai bahasa Inggris Anda di sini (target minimal ${minWords} kata)...`;

    return (
      <div className="space-y-4">
        {/* Task Specifications Strip */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            <PenTool className="w-3.5 h-3.5" />
            Penilaian Rubrik AI Resmi
          </span>
          {question.recommendedMin && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <Clock className="w-3.5 h-3.5" />
              Saran ~{question.recommendedMin} menit
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono-num ${
              metTarget
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
            }`}
          >
            {metTarget && <CheckCircle2 className="w-3.5 h-3.5" />}
            {targetCharMin > 0
              ? `${charLen} / ${targetCharMin}–${targetCharMax} 자`
              : `${words} / ${minWords}+ kata`}
          </span>
          {isTopik2 && typeof question.taskWeight === 'number' && (
            <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-mono-num">
              Bobot {question.taskWeight} / 100 poin 쓰기
            </span>
          )}
          {!isTopik2 && question.taskWeight === 2 && (
            <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
              Bobot 2/3 Skor Writing
            </span>
          )}
        </div>

        {/* Essay Editor */}
        <div className="space-y-1.5">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            rows={isTopikShort ? 6 : 12}
            spellCheck={false}
            placeholder={writingPlaceholder}
            className={`w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y ${
              isTopikShort ? 'min-h-[140px]' : 'min-h-[240px]'
            }`}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              {targetCharMin > 0
                ? charLen < targetCharMin
                  ? `Tambahkan minimal ${targetCharMin - charLen} karakter lagi untuk memenuhi rentang resmi ${targetCharMin}–${targetCharMax} 자.`
                  : charLen > targetCharMax
                  ? `Panjang tulisan melebihi batas atas resmi (${targetCharMax} 자) — pertimbangkan untuk meringkas.`
                  : `Panjang karakter sudah berada di rentang resmi (${targetCharMin}–${targetCharMax} 자).`
                : metTarget
                ? 'Target minimal jumlah kata telah tercapai.'
                : `Tambahkan minimal ${Math.max(0, minWords - words)} kata lagi untuk memenuhi syarat panjang resmi.`}
            </span>
            <span className="font-mono-num">
              {targetCharMin > 0 ? `${words} kata · ${charLen} 자` : `${value.length} karakter`}
            </span>
          </div>
        </div>

        {/* Official Rubric Accordion */}
        {question.rubricCriteria && question.rubricCriteria.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowRubric((s) => !s)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <span>Kriteria Rubrik Penilaian Resmi ({question.rubricCriteria.length} Aspek)</span>
              {showRubric ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showRubric && (
              <div className="px-3.5 pb-3.5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-slate-200 dark:border-slate-800">
                {question.rubricCriteria.map((c) => (
                  <div key={c.id} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {c.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ---------------- SPEAKING STAGE ----------------
  const prepSec = question.prepTimeSec ?? 30;
  const speakSec = question.speakTimeSec ?? 60;
  const remainingSpeakSec = Math.max(0, speakSec - recordElapsedSec);

  return (
    <div className="space-y-4">
      {/* Speaking Timing Specs */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
          <Mic className="w-3.5 h-3.5" />
          Speaking · Penilaian Rubrik AI
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono-num">
          <Timer className="w-3.5 h-3.5" />
          Persiapan {prepSec}d · Bicara {speakSec}d
        </span>
        {audioCapture && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-mono-num">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Audio terekam ({audioCapture.durationSec}d)
          </span>
        )}
      </div>

      {/* Interactive Recorder Box */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3">
        {prepCountdown !== null ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center font-mono-num text-lg font-black shrink-0">
                {prepCountdown}
              </div>
              <div>
                <p className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                  Waktu Persiapan Berjalan...
                </p>
                <p className="text-[11px] text-amber-800 dark:text-amber-300">
                  Susun poin utama Anda. Rekaman akan otomatis dimulai saat hitungan selesai.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void startRecording()}
              className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Rekam Sekarang
            </button>
          </div>
        ) : isRecording ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-rose-600 animate-pulse shrink-0" />
              <div>
                <p className="text-xs font-extrabold text-rose-800 dark:text-rose-200">
                  Sedang Merekam Jawaban Suara...
                </p>
                <p className="text-[11px] font-mono-num text-rose-700 dark:text-rose-300">
                  Berjalan {recordElapsedSec}d · Sisa target resmi {remainingSpeakSec}d
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              Hentikan Rekaman
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={disabled}
              onClick={() => setPrepCountdown(prepSec)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer disabled:opacity-50"
            >
              <Timer className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Mulai Persiapan ({prepSec}d)
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => void startRecording()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <Mic className="w-4 h-4" />
              {audioCapture ? 'Rekam Ulang Suara' : 'Mulai Rekam Suara'}
            </button>
            {audioCapture && onAudioCaptureChange && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onAudioCaptureChange(undefined)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Hapus Audio
              </button>
            )}
          </div>
        )}

        {micError && (
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{micError}</span>
          </div>
        )}

        {audioCapture && (
          <div className="pt-1 space-y-1.5">
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Pratinjau Rekaman Suara Anda (akan dikirim langsung ke AI saat penilaian)
            </p>
            <audio controls src={audioCapture.url} className="w-full h-10" />
          </div>
        )}
      </div>

      {/* Transcript / Backup Spoken Response Box */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Transkrip / Jawaban Tertulis Speaking (Opsional jika audio sudah direkam)
          </label>
          <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
            {words} kata
          </span>
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          rows={5}
          spellCheck={false}
          placeholder="Transkrip otomatis muncul di sini saat merekam (jika didukung browser), atau Anda dapat mengetik langsung jawaban lisan Anda di sini..."
          className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y"
        />
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Tips: Audio rekaman langsung dianalisis pelafalan dan kelancarannya oleh AI. Teks transkrip juga disimpan otomatis agar jawaban Anda tetap aman saat ujian dijeda.
        </p>
      </div>

      {/* Official Rubric Accordion */}
      {question.rubricCriteria && question.rubricCriteria.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowRubric((s) => !s)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <span>Kriteria Rubrik Speaking Resmi ({question.rubricCriteria.length} Aspek)</span>
            {showRubric ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showRubric && (
            <div className="px-3.5 pb-3.5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-slate-200 dark:border-slate-800">
              {question.rubricCriteria.map((c) => (
                <div key={c.id} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {c.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// AI Rubric Evaluation Display Card (used in Post-Exam Review & Drilling)
// ============================================================================

interface AiRubricGradeCardProps {
  grade: AiProductiveTaskGrade;
  sampleOutlineId?: string;
}

export const AiRubricGradeCard: React.FC<AiRubricGradeCardProps> = ({
  grade,
  sampleOutlineId,
}) => {
  const ratio = grade.maxScore > 0 ? grade.overallScore / grade.maxScore : 0;
  const scoreBadgeClass =
    ratio >= 0.72
      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
      : ratio >= 0.55
      ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
      : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';

  return (
    <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            Hasil Penilaian Rubrik AI ({grade.kind === 'writing' ? 'Writing' : 'Speaking'})
          </span>
        </div>
        <span className={`px-3 py-1 rounded-lg border text-xs font-extrabold font-mono-num ${scoreBadgeClass}`}>
          {grade.scoreLabel} ({grade.maxScore === 9 ? grade.overallScore.toFixed(1) : Math.round(grade.overallScore)} / {grade.maxScore})
        </span>
      </div>

      <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
        {grade.summaryId}
      </p>

      {grade.transcript && (
        <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Transkrip Suara Terdeteksi AI
          </p>
          <p className="text-xs text-slate-800 dark:text-slate-200 italic leading-relaxed">
            “{grade.transcript}”
          </p>
        </div>
      )}

      {grade.criteriaFeedback.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {grade.criteriaFeedback.map((cf) => {
            const cPct = grade.maxScore > 0 ? Math.min(100, Math.round((cf.score / grade.maxScore) * 100)) : 0;
            return (
              <div
                key={cf.criterionId || cf.criterionName}
                className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">{cf.criterionName}</span>
                  <span className="font-mono-num font-extrabold text-indigo-600 dark:text-indigo-400">
                    {grade.maxScore === 9 ? Number(cf.score).toFixed(1) : Math.round(Number(cf.score))} / {grade.maxScore}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${cPct}%` }} />
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {cf.commentId}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {grade.strengthsId && grade.strengthsId.length > 0 && (
          <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Kekuatan Utama
            </p>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {grade.strengthsId.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {grade.pronunciationAndFluencyId && grade.pronunciationAndFluencyId.length > 0 && (
          <div className="p-3 rounded-lg bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-900 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              Catatan Pelafalan &amp; Kelancaran
            </p>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {grade.pronunciationAndFluencyId.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
          </div>
        )}

        {grade.improvementsId && grade.improvementsId.length > 0 && (
          <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Area Peningkatan
            </p>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {grade.improvementsId.map((imp, idx) => (
                <li key={idx}>{imp}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {grade.corrections && grade.corrections.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Koreksi Kalimat Spesifik
          </p>
          <div className="space-y-2">
            {grade.corrections.slice(0, 5).map((cor, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
              >
                <p className="text-rose-600 dark:text-rose-400 line-through">{cor.original}</p>
                <p className="text-emerald-700 dark:text-emerald-300 font-semibold">{cor.corrected}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{cor.reasonId}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {grade.improvedSample && (
        <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {grade.kind === 'writing' ? 'Contoh Paragraf / Revisi Band Tinggi' : 'Contoh Ungkapan Lebih Natural'}
          </p>
          <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
            {grade.improvedSample}
          </p>
        </div>
      )}

      {(grade.examTipsId || sampleOutlineId) && (
        <div className="p-3 rounded-lg bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
          {grade.examTipsId && (
            <p>
              <strong className="text-slate-900 dark:text-white">Tips Ujian AI:</strong> {grade.examTipsId}
            </p>
          )}
          {sampleOutlineId && (
            <p>
              <strong className="text-slate-900 dark:text-white">Kerangka Skor Tinggi:</strong> {sampleOutlineId}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
