import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  PenTool,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getScriptBootcampUnits } from '../data/scriptBootcamps';
import type { SupportedLanguageId } from '../types/language';
import type { ScriptBootcampUnit } from '../types/scriptBootcamp';
import { speakText, stopSpeech } from '../utils/audio';

const LANG_LOCALE: Record<SupportedLanguageId, string> = {
  ja: 'ja-JP',
  en: 'en-US',
  ar: 'ar-SA',
  ko: 'ko-KR',
};

const LANG_BOOTCAMP_META: Record<
  SupportedLanguageId,
  { heading: string; subtitle: string; badge: string }
> = {
  ja: {
    heading: 'Bootcamp Aksara Jepang (Hiragana & Katakana)',
    subtitle:
      'Kuasai seluruh huruf dasar, dakuten, sokuon, dan bunyi gabung yōon agar siap membaca kosakata & Kanji JLPT tanpa romaji.',
    badge: 'Jepang · JLPT',
  },
  ar: {
    heading: 'Bootcamp Huruf Hijaiyah, Harakat & Jembatan Gundul',
    subtitle:
      'Pahami 28 huruf Hijaiyah beserta 4 bentuk sambungnya, harakat, mad, Al-Syamsiyah/Qamariyah, hingga teknik membaca teks Arab tanpa harakat.',
    badge: 'Arab · TOAFL',
  },
  en: {
    heading: 'Bootcamp Fonetik, Sintaksis Inti & Logika Kalimat Inggris',
    subtitle:
      'Bangun fondasi telinga terhadap minimal pairs, struktur S-V-O & tenses inti, kata sambung logis, serta strategi parafrase akademik.',
    badge: 'Inggris · TOEFL / IELTS / TOEIC',
  },
  ko: {
    heading: 'Bootcamp Aksara Hangul, Batchim & Aturan Bunyi',
    subtitle:
      'Kuasai 14 konsonan dasar, 10 vokal, konsonan ganda, vokal gabungan, serta aturan batchim & liaision agar lancar membaca Hangul TOPIK tanpa romanisasi.',
    badge: 'Korea · TOPIK I & II',
  },
};

export const ScriptBootcampHub: React.FC = () => {
  const {
    state,
    activeLanguage,
    setActiveLanguage,
    setActiveView,
    scriptBootcampLaunchIntent,
    clearScriptBootcampLaunchIntent,
    recordScriptBootcampScore,
  } = useApp();

  const resolvedLang: SupportedLanguageId =
    scriptBootcampLaunchIntent?.language ??
    (activeLanguage === 'ja' ||
    activeLanguage === 'en' ||
    activeLanguage === 'ar' ||
    activeLanguage === 'ko'
      ? activeLanguage
      : 'ja');

  const [selectedLang, setSelectedLang] = useState<SupportedLanguageId>(resolvedLang);
  const units = useMemo(() => getScriptBootcampUnits(selectedLang), [selectedLang]);

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    () => scriptBootcampLaunchIntent?.unitId ?? units[0]?.id ?? ''
  );
  const [activeTab, setActiveTab] = useState<'study' | 'quiz'>('study');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Apply launch intent whenever user navigates here from DailyProgramHub or Bank Materi
  useEffect(() => {
    if (!scriptBootcampLaunchIntent) return;
    setSelectedLang(scriptBootcampLaunchIntent.language);
    const langUnits = getScriptBootcampUnits(scriptBootcampLaunchIntent.language);
    const targetId =
      scriptBootcampLaunchIntent.unitId &&
      langUnits.some((u) => u.id === scriptBootcampLaunchIntent.unitId)
        ? scriptBootcampLaunchIntent.unitId
        : langUnits[0]?.id ?? '';
    setSelectedUnitId(targetId);
    setActiveTab('study');
    setAnswers({});
    setSubmitted(false);
    clearScriptBootcampLaunchIntent();
  }, [scriptBootcampLaunchIntent, clearScriptBootcampLaunchIntent]);

  // Keep selectedUnitId valid when language switches
  useEffect(() => {
    if (!units.some((u) => u.id === selectedUnitId) && units[0]) {
      setSelectedUnitId(units[0].id);
      setActiveTab('study');
      setAnswers({});
      setSubmitted(false);
    }
  }, [units, selectedUnitId]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const activeUnit: ScriptBootcampUnit | undefined =
    units.find((u) => u.id === selectedUnitId) ?? units[0];

  const bootcampProgress = state.scriptBootcampProgress ?? {};
  const activeProg = activeUnit ? bootcampProgress[activeUnit.id] : undefined;
  const isUnitPassed = Boolean(
    activeUnit &&
      activeProg?.bestScorePct !== null &&
      activeProg?.bestScorePct !== undefined &&
      activeProg.bestScorePct >= activeUnit.passMinPct
  );

  const completedUnitsCount = units.filter((u) => {
    const p = bootcampProgress[u.id];
    return p?.bestScorePct !== null && p?.bestScorePct !== undefined && p.bestScorePct >= u.passMinPct;
  }).length;

  const langMeta = LANG_BOOTCAMP_META[selectedLang];
  const locale = LANG_LOCALE[selectedLang];
  const isArabic = selectedLang === 'ar';

  const handleSelectUnit = (unitId: string) => {
    stopSpeech();
    setSelectedUnitId(unitId);
    setActiveTab('study');
    setAnswers({});
    setSubmitted(false);
  };

  const handleSelectLanguage = (lang: SupportedLanguageId) => {
    stopSpeech();
    setSelectedLang(lang);
    const nextUnits = getScriptBootcampUnits(lang);
    setSelectedUnitId(nextUnits[0]?.id ?? '');
    setActiveTab('study');
    setAnswers({});
    setSubmitted(false);
  };

  const handleReturnToDailyProgram = () => {
    stopSpeech();
    if (selectedLang !== activeLanguage) {
      setActiveLanguage(selectedLang);
    }
    setActiveView(selectedLang === 'ja' ? 'dashboard' : 'lang-home');
  };

  const handleSubmitQuiz = () => {
    if (!activeUnit) return;
    let correct = 0;
    for (const q of activeUnit.quiz) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    const pct = Math.round((correct / Math.max(1, activeUnit.quiz.length)) * 100);
    setSubmitted(true);
    recordScriptBootcampScore(activeUnit.id, pct, activeUnit.passMinPct);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const answeredCount = activeUnit
    ? activeUnit.quiz.filter((q) => answers[q.id] !== undefined).length
    : 0;
  const quizCorrectCount = activeUnit
    ? activeUnit.quiz.filter((q) => answers[q.id] === q.correctIndex).length
    : 0;
  const currentScorePct = activeUnit
    ? Math.round((quizCorrectCount / Math.max(1, activeUnit.quiz.length)) * 100)
    : 0;
  const passedCurrentAttempt = activeUnit ? currentScorePct >= activeUnit.passMinPct : false;

  const activeUnitIndex = activeUnit ? units.findIndex((u) => u.id === activeUnit.id) : -1;
  const nextUnit = activeUnitIndex >= 0 ? units[activeUnitIndex + 1] : undefined;

  if (!activeUnit) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleReturnToDailyProgram}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Program Harian
        </button>

        {/* Language Segmented Selector */}
        <div
          role="tablist"
          aria-label="Pilih Bahasa Bootcamp"
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800/80"
        >
          {(['ja', 'ko', 'ar', 'en'] as SupportedLanguageId[]).map((lang) => {
            const label =
              lang === 'ja'
                ? 'Jepang'
                : lang === 'ko'
                ? 'Korea'
                : lang === 'ar'
                ? 'Arab'
                : 'Inggris';
            const active = selectedLang === lang;
            return (
              <button
                key={lang}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectLanguage(lang)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Page Header */}
      <div className="mb-6 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
          Fase 0 · {langMeta.badge} · {completedUnitsCount}/{units.length} Unit Tuntas
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {langMeta.heading}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
          {langMeta.subtitle}
        </p>
      </div>

      {/* Mobile Unit Strip */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {units.map((u) => {
          const p = bootcampProgress[u.id];
          const passed =
            p?.bestScorePct !== null && p?.bestScorePct !== undefined && p.bestScorePct >= u.passMinPct;
          const selected = u.id === activeUnit.id;
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => handleSelectUnit(u.id)}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition whitespace-nowrap ${
                selected
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-100'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {passed ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className="tabular-nums text-slate-400">{u.order}.</span>
              )}
              <span>{u.code}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Stage (Left 8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Active Unit Summary Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {activeUnit.code} · {activeUnit.categoryLabel} · ~{activeUnit.estimatedMinutes}{' '}
                  menit · Syarat Lulus ≥ {activeUnit.passMinPct}%
                </div>
                <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                  {activeUnit.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {activeUnit.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold">
                {isUnitPassed ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Tuntas · Skor Terbaik {activeProg?.bestScorePct}%
                  </span>
                ) : activeProg?.bestScorePct !== null && activeProg?.bestScorePct !== undefined ? (
                  <span className="text-amber-700 dark:text-amber-400 tabular-nums">
                    Terbaik {activeProg.bestScorePct}% · Perlu ≥ {activeUnit.passMinPct}%
                  </span>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400">Belum lulus kuis</span>
                )}
              </div>
            </div>

            {/* Mode Tabs: Materi vs Kuis */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('study')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition whitespace-nowrap ${
                    activeTab === 'study'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  1. Materi & Kartu ({activeUnit.characters.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('quiz')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition whitespace-nowrap ${
                    activeTab === 'quiz'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <ClipboardCheck className="h-4 w-4" />
                  2. Kuis Penguasaan ({activeUnit.quiz.length} soal)
                </button>
              </div>

              {selectedLang === 'ja' && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveLanguage('ja');
                    setActiveView('writing');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 whitespace-nowrap"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  Latih Urutan Goresan di Kanvas Tulis
                </button>
              )}
            </div>
          </div>

          {activeTab === 'study' ? (
            <>
              {/* Concept Notes */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/60">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Konsep Penting Sebelum Menghafal
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeUnit.conceptNotes.map((note, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="mt-0.5 text-xs font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
                        {idx + 1}.
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Character / Concept Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activeUnit.characters.map((card, idx) => (
                  <div
                    key={`${activeUnit.id}-c-${idx}`}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div
                            dir={isArabic ? 'rtl' : 'ltr'}
                            className={`font-bold text-slate-900 dark:text-white ${
                              isArabic ? 'text-2xl leading-relaxed' : 'text-xl'
                            }`}
                          >
                            {card.symbol}
                          </div>
                          <div className="mt-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {card.name}
                          </div>
                          <div className="text-xs text-indigo-600 dark:text-indigo-400">
                            {card.pronunciation}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speakText(card.exampleWord, locale, 0.86)}
                          aria-label={`Putar pengucapan ${card.name}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Arabic 4-Positional Forms Table */}
                      {card.arabicForms && (
                        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
                          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            <span>4 Bentuk Posisi Huruf</span>
                            <span
                              className={
                                card.arabicForms.connectsLeft
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }
                            >
                              {card.arabicForms.connectsLeft
                                ? 'Bisa sambung kiri'
                                : 'Putus ke kiri (tidak sambung)'}
                            </span>
                          </div>
                          <div
                            dir="rtl"
                            className="grid grid-cols-4 gap-1.5 text-center"
                          >
                            {[
                              { label: 'Terpisah', val: card.arabicForms.isolated },
                              { label: 'Awal', val: card.arabicForms.initial },
                              { label: 'Tengah', val: card.arabicForms.medial },
                              { label: 'Akhir', val: card.arabicForms.final },
                            ].map((pos) => (
                              <div
                                key={pos.label}
                                className="rounded-md bg-white px-1.5 py-1.5 dark:bg-slate-900"
                              >
                                <div className="text-lg font-bold text-slate-900 dark:text-white">
                                  {pos.val}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {pos.label}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Example Word */}
                      <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            dir={isArabic ? 'rtl' : 'ltr'}
                            className={`font-semibold text-slate-900 dark:text-white ${
                              isArabic ? 'text-base' : 'text-sm'
                            }`}
                          >
                            {card.exampleWord}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {card.exampleReading}
                          </span>
                        </div>
                        <div className="mt-0.5 text-slate-700 dark:text-slate-300">
                          Arti: <span className="font-medium">{card.exampleMeaningId}</span>
                        </div>
                      </div>
                    </div>

                    {/* Tip */}
                    <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Catatan:{' '}
                      </span>
                      {card.tip}
                    </p>
                  </div>
                ))}
              </div>

              {/* CTA to Quiz */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
                <div>
                  <div className="text-sm font-bold text-indigo-950 dark:text-indigo-100">
                    Sudah membaca seluruh kartu dan mendengarkan pengucapannya?
                  </div>
                  <div className="text-xs text-indigo-800 dark:text-indigo-300">
                    Lanjutkan ke Kuis Penguasaan ({activeUnit.quiz.length} soal) dan raih minimal{' '}
                    {activeUnit.passMinPct}% untuk menuntaskan unit ini.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('quiz');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 whitespace-nowrap"
                >
                  Mulai Kuis Penguasaan
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            /* Quiz Tab */
            <div className="space-y-4">
              {submitted && (
                <div
                  className={`rounded-xl border p-5 ${
                    passedCurrentAttempt
                      ? 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/40'
                      : 'border-amber-300 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div
                        className={`text-base font-bold ${
                          passedCurrentAttempt
                            ? 'text-emerald-900 dark:text-emerald-200'
                            : 'text-amber-900 dark:text-amber-200'
                        }`}
                      >
                        {passedCurrentAttempt
                          ? `Lulus Unit ${activeUnit.code} · Skor ${currentScorePct}%`
                          : `Belum Lulus · Skor ${currentScorePct}% (Syarat ≥ ${activeUnit.passMinPct}%)`}
                      </div>
                      <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                        Benar {quizCorrectCount} dari {activeUnit.quiz.length} soal.{' '}
                        {passedCurrentAttempt
                          ? 'Progres otomatis tercatat ke Program Harian Anda.'
                          : 'Pelajari kembali penjelasan di bawah lalu ulangi kuis hingga lulus.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Ulangi Kuis
                      </button>
                      {passedCurrentAttempt && nextUnit && (
                        <button
                          type="button"
                          onClick={() => handleSelectUnit(nextUnit.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
                        >
                          Unit Berikutnya ({nextUnit.code})
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {passedCurrentAttempt && (
                        <button
                          type="button"
                          onClick={handleReturnToDailyProgram}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                        >
                          Kembali ke Program Harian
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeUnit.quiz.map((q, qIdx) => {
                const chosen = answers[q.id];
                const isCorrect = submitted && chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        <span className="mr-2 text-indigo-600 tabular-nums dark:text-indigo-400">
                          Soal {qIdx + 1}.
                        </span>
                        {q.prompt}
                      </div>
                      {q.audioText && (
                        <button
                          type="button"
                          onClick={() => speakText(q.audioText!, locale, 0.85)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 whitespace-nowrap"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          Putar Audio
                        </button>
                      )}
                    </div>

                    {q.stimulus && (
                      <div
                        dir={isArabic ? 'rtl' : 'ltr'}
                        className={`mt-3 rounded-lg bg-slate-50 px-4 py-3 text-center font-bold text-slate-900 dark:bg-slate-800/70 dark:text-white ${
                          isArabic ? 'text-2xl leading-relaxed' : 'text-xl'
                        }`}
                      >
                        {q.stimulus}
                      </div>
                    )}

                    <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.choices.map((choice, cIdx) => {
                        const isSelected = chosen === cIdx;
                        let style =
                          'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600';
                        if (submitted) {
                          if (cIdx === q.correctIndex) {
                            style =
                              'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100';
                          } else if (isSelected && cIdx !== q.correctIndex) {
                            style =
                              'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-100';
                          } else {
                            style =
                              'border-slate-200 bg-slate-50/50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500';
                          }
                        } else if (isSelected) {
                          style =
                            'border-indigo-600 bg-indigo-50 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-100';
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
                            className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition ${style}`}
                          >
                            <span className="mr-2 font-bold text-slate-400">
                              {String.fromCharCode(65 + cIdx)}.
                            </span>
                            <span>{choice}</span>
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div
                        className={`mt-3 rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                          isCorrect
                            ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                        }`}
                      >
                        <span className="font-bold">
                          {isCorrect ? 'Benar · ' : 'Perlu Diperhatikan · '}
                        </span>
                        {q.explanationId}
                      </div>
                    )}
                  </div>
                );
              })}

              {!submitted && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <span className="text-xs font-medium text-slate-600 tabular-nums dark:text-slate-400">
                    Terjawab {answeredCount}/{activeUnit.quiz.length} soal
                  </span>
                  <button
                    type="button"
                    disabled={answeredCount < activeUnit.quiz.length}
                    onClick={handleSubmitQuiz}
                    className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
                  >
                    Periksa Jawaban & Simpan Skor
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Rail (Desktop 4 cols) */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-6 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Daftar Unit Bootcamp
                </h3>
                <span className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                  {completedUnitsCount}/{units.length} tuntas
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${Math.round((completedUnitsCount / Math.max(1, units.length)) * 100)}%`,
                  }}
                />
              </div>

              <div className="mt-4 space-y-2">
                {units.map((u) => {
                  const p = bootcampProgress[u.id];
                  const passed =
                    p?.bestScorePct !== null &&
                    p?.bestScorePct !== undefined &&
                    p.bestScorePct >= u.passMinPct;
                  const isCurrent = u.id === activeUnit.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectUnit(u.id)}
                      className={`w-full rounded-lg border p-3 text-left transition ${
                        isCurrent
                          ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {u.code} · ~{u.estimatedMinutes} mnt
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                            {u.title}
                          </div>
                        </div>
                        {passed ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <span className="mt-0.5 text-xs font-semibold text-slate-400 tabular-nums">
                            {p?.bestScorePct !== null && p?.bestScorePct !== undefined
                              ? `${p.bestScorePct}%`
                              : `#${u.order}`}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ScriptBootcampHub;
