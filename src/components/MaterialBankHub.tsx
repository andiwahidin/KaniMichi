import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Compass,
  Headphones,
  Languages,
  Layers,
  Mic,
  PenTool,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ActiveView } from '../types/curriculum';
import type { SupportedLanguageId } from '../types/language';
import { Dashboard } from './Dashboard';

interface MaterialModuleCard {
  id: string;
  title: string;
  subtitle: string;
  view: ActiveView;
  lang: SupportedLanguageId;
  metaText?: string;
  Icon: React.ComponentType<{ className?: string }>;
}

export const MaterialBankHub: React.FC = () => {
  const {
    state,
    now,
    activeLanguage,
    setActiveLanguage,
    setActiveView,
    availableReviews,
    lessonQueue,
    openExamGuide,
    openReadinessCenter,
  } = useApp();

  const [jaMode, setJaMode] = useState<'catalog' | 'classic-srs'>('catalog');

  const dueCounts = useMemo(() => {
    let en = 0;
    let ar = 0;
    if (!state.settings.vacationMode) {
      for (const p of Object.values(state.langSrsProgress ?? {})) {
        if (
          p.srsStage >= 1 &&
          p.srsStage <= 8 &&
          p.nextReviewAt !== null &&
          p.nextReviewAt <= now
        ) {
          if (p.lang === 'en') en += 1;
          else if (p.lang === 'ar') ar += 1;
        }
      }
    }
    return { ja: availableReviews.length, en, ar };
  }, [availableReviews.length, now, state.langSrsProgress, state.settings.vacationMode]);

  const jaModules: MaterialModuleCard[] = [
    {
      id: 'ja-levels',
      title: 'Kurikulum 60 Level (N5–N1)',
      subtitle: 'Jelajahi radikal, kanji, dan kosakata bertahap dari Level 1 hingga Level 60.',
      view: 'levels',
      lang: 'ja',
      metaText: `Level saat ini: ${state.currentLevel}`,
      Icon: Layers,
    },
    {
      id: 'ja-kanji',
      title: 'Bank Kanji & Radikal',
      subtitle: 'Katalog lengkap kanji JLPT dengan mnemonik arti, bacaan On/Kun, dan status SRS.',
      view: 'kanji',
      lang: 'ja',
      metaText: `${lessonQueue.length} pelajaran baru · ${dueCounts.ja} review`,
      Icon: Languages,
    },
    {
      id: 'ja-kana-vocab',
      title: 'Kosakata Kana JLPT (Non-Kanji)',
      subtitle: 'Hafalan kosakata hiragana/katakana, onomatope, dan kata keterangan resmi JLPT.',
      view: 'kana-vocab',
      lang: 'ja',
      Icon: BookOpen,
    },
    {
      id: 'ja-grammar',
      title: 'Tata Bahasa (Bunpō N5–N1)',
      subtitle: 'Pola kalimat resmi, sambungan bentuk, contoh kontras, dan SRS tata bahasa.',
      view: 'grammar',
      lang: 'ja',
      Icon: BookOpenCheck,
    },
    {
      id: 'ja-reading',
      title: 'Membaca (Dokkai)',
      subtitle: 'Wacana pendek, menengah, panjang, dan tabel informasi ala soal resmi JLPT.',
      view: 'reading',
      lang: 'ja',
      Icon: BookOpen,
    },
    {
      id: 'ja-listening',
      title: 'Menyimak (Chōkai)',
      subtitle: 'Audio dialog neural multibahasa dengan pembeda pembicara & transkrip evaluasi.',
      view: 'listening',
      lang: 'ja',
      Icon: Headphones,
    },
    {
      id: 'ja-writing',
      title: 'Menulis Kanji & Kana (Kakitori)',
      subtitle: 'Latihan urutan goresan (stroke order) interaktif di kanvas untuk mengunci memori visual.',
      view: 'writing',
      lang: 'ja',
      Icon: PenTool,
    },
    {
      id: 'ja-pronunciation',
      title: 'Pelafalan & Pitch Accent',
      subtitle: 'Latih kepekaan aksen tinggi-rendah (Heiban, Atamadaka, Nakadaka, Odaka).',
      view: 'pronunciation',
      lang: 'ja',
      Icon: Mic,
    },
    {
      id: 'ja-studio',
      title: 'Studio AI Writing & Speaking',
      subtitle: 'Latihan menulis karangan/email Jepang dan simulasi percakapan dengan evaluasi rubrik.',
      view: 'lang-studio',
      lang: 'ja',
      Icon: Sparkles,
    },
  ];

  const enModules: MaterialModuleCard[] = [
    {
      id: 'en-vocab',
      title: 'Academic & Exam Vocabulary SRS',
      subtitle: 'Kosakata inti TOEFL ITP/iBT, IELTS Academic, dan bisnis TOEIC dengan sistem SRS.',
      view: 'lang-vocab',
      lang: 'en',
      metaText: `${dueCounts.en} kartu review due`,
      Icon: BookOpen,
    },
    {
      id: 'en-grammar',
      title: 'Grammar, Structure & Written Expression',
      subtitle: 'Aturan klausa, inversi, paralelisme, dan analisis kesalahan ala TOEFL/TOEIC.',
      view: 'lang-grammar',
      lang: 'en',
      Icon: BookOpenCheck,
    },
    {
      id: 'en-reading',
      title: 'Reading Comprehension (Academic & Business)',
      subtitle: 'Wacana akademik, True/False/Not Given, dan teks ganda bisnis untuk IELTS/TOEIC.',
      view: 'lang-reading',
      lang: 'en',
      Icon: Layers,
    },
    {
      id: 'en-listening',
      title: 'Listening Comprehension (Audio Neural)',
      subtitle: 'Percakapan kampus, kuliah pendek, dan pengumuman kantor tanpa replay.',
      view: 'lang-listening',
      lang: 'en',
      Icon: Headphones,
    },
    {
      id: 'en-studio',
      title: 'Studio AI Writing & Speaking',
      subtitle: 'Latihan esai IELTS Task 1/2, TOEFL iBT Writing/Speaking, dan umpan balik rubrik.',
      view: 'lang-studio',
      lang: 'en',
      Icon: Sparkles,
    },
  ];

  const arModules: MaterialModuleCard[] = [
    {
      id: 'ar-vocab',
      title: 'Mufradat & Istilah Akademik TOAFL (SRS)',
      subtitle: 'Kosakata fusha ilmiah, sosial-humaniora, dan teks keislaman dengan dukungan RTL.',
      view: 'lang-vocab',
      lang: 'ar',
      metaText: `${dueCounts.ar} kartu review due`,
      Icon: BookOpen,
    },
    {
      id: 'ar-grammar',
      title: 'Qawaid, Nahwu & Sharaf (Tarakib)',
      subtitle: 'I’rab, jumlah ismiyah/fi’liyah, na’at-man’ut, idhafah, dan analisis Tahlil al-Khatha’.',
      view: 'lang-grammar',
      lang: 'ar',
      Icon: BookOpenCheck,
    },
    {
      id: 'ar-reading',
      title: 'Fahmul Maqru’ (Qira’ah Teks Gundul)',
      subtitle: 'Latihan membaca wacana Arab fusha akademik beserta pertanyaan ide pokok & rujukan dhamir.',
      view: 'lang-reading',
      lang: 'ar',
      Icon: Layers,
    },
    {
      id: 'ar-listening',
      title: 'Fahmul Masmu’ (Istima’ Audio Fusha)',
      subtitle: 'Latihan dialog pendek, percakapan panjang, dan ceramah singkat berbahasa Arab fusha.',
      view: 'lang-listening',
      lang: 'ar',
      Icon: Headphones,
    },
    {
      id: 'ar-studio',
      title: 'Studio AI Insya’ & Kalam',
      subtitle: 'Latihan menulis paragraf fusha dan berbicara terstruktur dengan umpan balik langsung.',
      view: 'lang-studio',
      lang: 'ar',
      Icon: Sparkles,
    },
  ];

  const openModule = (mod: MaterialModuleCard) => {
    if (activeLanguage !== mod.lang) {
      setActiveLanguage(mod.lang, mod.view);
    } else {
      setActiveView(mod.view);
    }
  };

  const renderGroup = (
    heading: string,
    sub: string,
    lang: SupportedLanguageId,
    modules: MaterialModuleCard[]
  ) => (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{heading}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{sub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openExamGuide(undefined, 'overview', undefined, lang)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            Panduan Ujian
          </button>
          <button
            type="button"
            onClick={() => openReadinessCenter(undefined, lang)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Kesiapan &amp; Lab
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod) => {
          const Icon = mod.Icon;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => openModule(mod)}
              className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400 dark:hover:border-sky-600 p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 group-hover:bg-sky-600 group-hover:text-white flex items-center justify-center transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  {mod.metaText && (
                    <span className="text-[11px] font-mono-num font-semibold text-slate-500 dark:text-slate-400">
                      {mod.metaText}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {mod.subtitle}
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400">
                <span>Buka Modul</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );

  if (activeLanguage === 'ja' && jaMode === 'classic-srs') {
    return (
      <div className="space-y-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Mode Dashboard SRS Kanji Klasik (Level {state.currentLevel})
            </span>
            <button
              type="button"
              onClick={() => setJaMode('catalog')}
              className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
            >
              Kembali ke Katalog Bank Materi
            </button>
          </div>
        </div>
        <Dashboard />
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-8 pb-16 min-w-0">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Bank Materi &amp; Latihan Mandiri (Self-Paced)
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Semua Modul Belajar Tanpa Batas Jadwal
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Gunakan Bank Materi untuk belajar bebas kapan saja di luar jadwal harian—mulai dari kosakata SRS, tata bahasa, membaca, menyimak, menulis, hingga Studio AI.
          </p>
        </div>

        {activeLanguage === 'ja' && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setJaMode('classic-srs')}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Buka Dashboard SRS Kanji Klasik
            </button>
            <button
              type="button"
              onClick={() => setActiveView('radicals')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Daftar Radikal
            </button>
            <button
              type="button"
              onClick={() => setActiveView('vocabulary')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Kosakata Kanji
            </button>
          </div>
        )}
      </section>

      {(activeLanguage === 'all' || activeLanguage === 'ja') &&
        renderGroup(
          'Bahasa Jepang · JLPT N5–N1',
          'Kurikulum Kanji 60 Level, Kana JLPT, Bunpō, Dokkai, Chōkai, Kakitori & Pitch Accent.',
          'ja',
          jaModules
        )}

      {(activeLanguage === 'all' || activeLanguage === 'en') &&
        renderGroup(
          'Bahasa Inggris · TOEFL · IELTS · TOEIC',
          'Kosakata Akademik SRS, Grammar & Structure, Reading, Listening, dan Studio AI Writing & Speaking.',
          'en',
          enModules
        )}

      {(activeLanguage === 'all' || activeLanguage === 'ar') &&
        renderGroup(
          'Bahasa Arab · TOAFL & Fusha',
          'Mufradat SRS, Qawaid & Tarakib, Qira’ah teks gundul, Istima’ audio fusha, dan Studio AI.',
          'ar',
          arModules
        )}
    </main>
  );
};
