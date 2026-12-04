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
import { getScriptBootcampUnits } from '../data/scriptBootcamps';
import { getSkillTopics } from '../data/skillTopics';
import type { ActiveView } from '../types/curriculum';
import type { SupportedLanguageId } from '../types/language';
import type { SkillTopicDomain } from '../types/skillTopic';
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
    openScriptBootcamp,
  } = useApp();

  const [jaMode, setJaMode] = useState<'catalog' | 'classic-srs'>('catalog');

  const dueCounts = useMemo(() => {
    let en = 0;
    let ar = 0;
    let ko = 0;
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
          else if (p.lang === 'ko') ko += 1;
        }
      }
    }
    return { ja: availableReviews.length, en, ar, ko };
  }, [availableReviews.length, now, state.langSrsProgress, state.settings.vacationMode]);

  const getTopicMeta = (lang: SupportedLanguageId, skill: SkillTopicDomain): string => {
    const list = getSkillTopics(lang, skill);
    if (list.length === 0) return '';
    const done = list.filter((t) =>
      Boolean(state.topicMasteryProgress?.[t.id]?.masteredAt)
    ).length;
    return `${done}/${list.length} topik · Materi → Latihan`;
  };

  const getBootcampMeta = (lang: SupportedLanguageId): string => {
    const units = getScriptBootcampUnits(lang);
    const done = units.filter((u) => {
      const p = state.scriptBootcampProgress?.[u.id];
      return p?.bestScorePct !== null && p?.bestScorePct !== undefined && p.bestScorePct >= u.passMinPct;
    }).length;
    return `${done}/${units.length} unit · Fase 0 Fondasi`;
  };

  const jaModules: MaterialModuleCard[] = [
    {
      id: 'ja-script-bootcamp',
      title: 'Bootcamp Aksara: Hiragana & Katakana',
      subtitle: 'Pelajari 46 Hiragana, 46 Katakana, dakuten, sokuon & yōon lengkap audio & kuis penguasaan.',
      view: 'script-bootcamp',
      lang: 'ja',
      metaText: getBootcampMeta('ja'),
      Icon: Languages,
    },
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
      title: 'Moji & Goi · Kanji & Kosakata JLPT',
      subtitle: 'Pelajari radikal, pola bacaan, dan kolokasi kata per topik sebelum masuk latihan & SRS.',
      view: 'kana-vocab',
      lang: 'ja',
      metaText: getTopicMeta('ja', 'vocab'),
      Icon: BookOpen,
    },
    {
      id: 'ja-grammar',
      title: 'Tata Bahasa (Bunpō N5–N1)',
      subtitle: 'Materi konsep, bedah contoh soal & susun bintang (★), tips, lalu latihan bertipe sama.',
      view: 'grammar',
      lang: 'ja',
      metaText: getTopicMeta('ja', 'grammar'),
      Icon: BookOpenCheck,
    },
    {
      id: 'ja-reading',
      title: 'Membaca (Dokkai)',
      subtitle: 'Belajar teknik baca cepat & cari informasi per tipe soal Dokkai sebelum latihan wacana.',
      view: 'reading',
      lang: 'ja',
      metaText: getTopicMeta('ja', 'reading'),
      Icon: BookOpen,
    },
    {
      id: 'ja-listening',
      title: 'Menyimak (Chōkai)',
      subtitle: 'Bedah pola dialog, jebakan revisi, dan latihan audio neural per tipe soal Chōkai.',
      view: 'listening',
      lang: 'ja',
      metaText: getTopicMeta('ja', 'listening'),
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
      title: 'Sakubun & Kaiwa · Writing & Speaking',
      subtitle: 'Kerangka karangan formal & respons lisan sopan sebelum praktik penuh di Studio AI.',
      view: 'lang-studio',
      lang: 'ja',
      metaText: getTopicMeta('ja', 'studio'),
      Icon: Sparkles,
    },
  ];

  const enModules: MaterialModuleCard[] = [
    {
      id: 'en-script-bootcamp',
      title: 'Bootcamp Fonetik, Sintaksis & Logika Inggris',
      subtitle: 'Kuasai minimal pairs, struktur S-V-O & tenses inti, konektor logis, serta strategi parafrase.',
      view: 'script-bootcamp',
      lang: 'en',
      metaText: getBootcampMeta('en'),
      Icon: Languages,
    },
    {
      id: 'en-vocab',
      title: 'Academic & Exam Vocabulary (Materi & SRS)',
      subtitle: 'Bedah context clues, prefiks, dan kolokasi akademik sebelum masuk latihan & SRS.',
      view: 'lang-vocab',
      lang: 'en',
      metaText: `${getTopicMeta('en', 'vocab')} · ${dueCounts.en} due`,
      Icon: BookOpen,
    },
    {
      id: 'en-grammar',
      title: 'Grammar, Structure & Written Expression',
      subtitle: 'Pelajari pola Subject-Verb, Clause Reduction, dan Error Recognition sebelum latihan soal.',
      view: 'lang-grammar',
      lang: 'en',
      metaText: getTopicMeta('en', 'grammar'),
      Icon: BookOpenCheck,
    },
    {
      id: 'en-reading',
      title: 'Reading Comprehension (TOEFL · IELTS · TOEIC)',
      subtitle: 'Materi konsep, bedah contoh, tips, dan latihan khusus per tipe soal Reading.',
      view: 'lang-reading',
      lang: 'en',
      metaText: getTopicMeta('en', 'reading'),
      Icon: Layers,
    },
    {
      id: 'en-listening',
      title: 'Listening Comprehension (Audio Neural)',
      subtitle: 'Bedah pola dialog kampus & kuliah akademik sebelum latihan audio multi-pembicara.',
      view: 'lang-listening',
      lang: 'en',
      metaText: getTopicMeta('en', 'listening'),
      Icon: Headphones,
    },
    {
      id: 'en-studio',
      title: 'Writing & Speaking Studio (TOEFL · IELTS)',
      subtitle: 'Kerangka esai & respons speaking model beranotasi sebelum praktik rubrik penuh.',
      view: 'lang-studio',
      lang: 'en',
      metaText: getTopicMeta('en', 'studio'),
      Icon: Sparkles,
    },
  ];

  const arModules: MaterialModuleCard[] = [
    {
      id: 'ar-script-bootcamp',
      title: 'Bootcamp Hijaiyah (4 Bentuk), Harakat & Gundul',
      subtitle: 'Kuasai 28 huruf Hijaiyah sambung, harakat, mad, Al-Syamsiyah/Qamariyah hingga jembatan teks gundul.',
      view: 'script-bootcamp',
      lang: 'ar',
      metaText: getBootcampMeta('ar'),
      Icon: Languages,
    },
    {
      id: 'ar-vocab',
      title: 'Mufradat, Akar Kata & Sinonim TOAFL',
      subtitle: 'Pelajari akar tsulatsi, pola wazan, dan sinonim Fusha sebelum latihan & SRS.',
      view: 'lang-vocab',
      lang: 'ar',
      metaText: `${getTopicMeta('ar', 'vocab')} · ${dueCounts.ar} due`,
      Icon: BookOpen,
    },
    {
      id: 'ar-grammar',
      title: 'Tarakib wa Ta’birat (Nahwu & Sharaf)',
      subtitle: 'Materi Nawasikh, I’rab, Idhafah, dan Adad-Ma’dud beserta bedah contoh sebelum latihan.',
      view: 'lang-grammar',
      lang: 'ar',
      metaText: getTopicMeta('ar', 'grammar'),
      Icon: BookOpenCheck,
    },
    {
      id: 'ar-reading',
      title: 'Fahm al-Maqru’ (Qira’ah Teks Gundul)',
      subtitle: 'Strategi ide pokok & pelacakan dhamir per tipe soal lengkap dengan toggle harakat.',
      view: 'lang-reading',
      lang: 'ar',
      metaText: getTopicMeta('ar', 'reading'),
      Icon: Layers,
    },
    {
      id: 'ar-listening',
      title: 'Fahm al-Masmu’ (Istima’ Audio Fusha)',
      subtitle: 'Bedah dialog pendek & ceramah Fusha beserta penanda sebab-akibat sebelum latihan audio.',
      view: 'lang-listening',
      lang: 'ar',
      metaText: getTopicMeta('ar', 'listening'),
      Icon: Headphones,
    },
    {
      id: 'ar-studio',
      title: 'Insya’ & Kalam Fusha Studio',
      subtitle: 'Kerangka paragraf akademik & rawabith Fusha sebelum praktik produksi penuh.',
      view: 'lang-studio',
      lang: 'ar',
      metaText: getTopicMeta('ar', 'studio'),
      Icon: Sparkles,
    },
  ];

  const koModules: MaterialModuleCard[] = [
    {
      id: 'ko-script-bootcamp',
      title: 'Bootcamp Hangul (한글), Batchim & Aturan Bunyi',
      subtitle: 'Kuasai 14 konsonan dasar, 10 vokal, 5 konsonan ganda, vokal gabungan, batchim & liaision Korea.',
      view: 'script-bootcamp',
      lang: 'ko',
      metaText: getBootcampMeta('ko'),
      Icon: Languages,
    },
    {
      id: 'ko-vocab',
      title: 'Kosakata TOPIK (어휘 · Dasar & Sino-Korea)',
      subtitle: 'Pelajari kosakata inti TOPIK I–II, akar Hanja, dan antonim/sinonim sebelum latihan & SRS.',
      view: 'lang-vocab',
      lang: 'ko',
      metaText: `${getTopicMeta('ko', 'vocab')} · ${dueCounts.ko} due`,
      Icon: BookOpen,
    },
    {
      id: 'ko-grammar',
      title: 'Tata Bahasa Korea (문법 · Partikel & Penghubung)',
      subtitle: 'Materi partikel 은/는 vs 이/가, bentuk sopan -아/어요, serta penghubung sebab-kontras TOPIK.',
      view: 'lang-grammar',
      lang: 'ko',
      metaText: getTopicMeta('ko', 'grammar'),
      Icon: BookOpenCheck,
    },
    {
      id: 'ko-reading',
      title: 'Membaca TOPIK (읽기 · Pengumuman s.d. Esai)',
      subtitle: 'Bedah pola teks rumpang, urutan paragraf, dan ide pokok bacaan TOPIK I & II.',
      view: 'lang-reading',
      lang: 'ko',
      metaText: getTopicMeta('ko', 'reading'),
      Icon: Layers,
    },
    {
      id: 'ko-listening',
      title: 'Menyimak TOPIK (듣기 · Audio ko-KR)',
      subtitle: 'Latih respons dialog, niat pembicara, dan berita/ceramah Korea standar Seoul.',
      view: 'lang-listening',
      lang: 'ko',
      metaText: getTopicMeta('ko', 'listening'),
      Icon: Headphones,
    },
    {
      id: 'ko-studio',
      title: 'Studio Menulis TOPIK II (쓰기 No. 51–54)',
      subtitle: 'Kerangka resmi soal isian (51–52), grafik 200–300 huruf (53), dan esai 600–700 huruf (54).',
      view: 'lang-studio',
      lang: 'ko',
      metaText: getTopicMeta('ko', 'studio'),
      Icon: Sparkles,
    },
  ];

  const openModule = (mod: MaterialModuleCard) => {
    if (mod.view === 'script-bootcamp') {
      openScriptBootcamp(mod.lang);
      return;
    }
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

      {(activeLanguage === 'all' || activeLanguage === 'ko') &&
        renderGroup(
          'Bahasa Korea · TOPIK I & TOPIK II',
          'Bootcamp Hangul & Batchim, Kosakata 어휘 SRS, Tata Bahasa 문법, 읽기, 듣기, dan Studio 쓰기.',
          'ko',
          koModules
        )}
    </main>
  );
};
