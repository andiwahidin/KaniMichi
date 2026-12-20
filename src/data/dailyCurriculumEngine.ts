import type { ActiveView, UserState } from '../types/curriculum';
import type {
  AdaptiveScheduleSnapshot,
  DailyDayGateResult,
  DailyDayGateStatus,
  DailyPaceMode,
  DailyPlanRedistributionNotice,
  DailyPlanUserProgress,
  DailyStudyDay,
  DailyStudyPhaseSummary,
  DailyStudyPlan,
  DailyStudyTask,
  DailyTaskEvaluation,
  DailyTaskSkillTag,
  DailyVocabQuotaSnapshot,
  ExamGuideBlueprint,
  ExamQuestionTypePlaybook,
  ExamSectionBlueprint,
  ScheduleFeasibilityStatus,
} from '../types/examGuide';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type { SkillTopicDomain, SkillTopicUnit } from '../types/skillTopic';
import { getTodayDateStr } from '../utils/srs';
import { getExamGuideBlueprint } from './examGuides';
import { getScriptBootcampUnitById, getScriptBootcampUnits } from './scriptBootcamps';
import { getSkillTopicById, getTopicsForVariantAndSkill } from './skillTopics';

/**
 * Realistic Zero-to-Exam Standard Total Days at ~60 minutes/day (Standar).
 * Scaled automatically for Santai (×1.5, ~40 mnt/hr) and Intensif (×0.65, ~95 mnt/hr).
 */
export const DAILY_PROGRAM_DAYS_MAP: Record<ExamVariantId, number> = {
  'jlpt-n5': 120, // 4 Bulan (dari 0: Hiragana/Katakana + ~100 Kanji + ~800 Kosakata)
  'jlpt-n4': 210, // 7 Bulan (~300 Kanji + ~1.500 Kosakata)
  'jlpt-n3': 360, // 12 Bulan / 1 Tahun (~650 Kanji + ~3.700 Kosakata)
  'jlpt-n2': 540, // 18 Bulan / 1,5 Tahun (~1.000 Kanji + ~6.000 Kosakata)
  'jlpt-n1': 720, // 24 Bulan / 2 Tahun (~2.136 Kanji + ~10.000 Kosakata)
  toeic: 150, // 5 Bulan (Fonetik + ~2.500 Kosakata Bisnis + Speed Reading/Listening)
  'toefl-itp': 180, // 6 Bulan (Fonetik + Structure + ~3.000 Academic Vocab + Reading)
  'toefl-ibt': 240, // 8 Bulan (4 Skills + Integrated Speaking/Writing + ~4.000 Vocab)
  ielts: 270, // 9 Bulan (4 Skills + Essay/Graph/Interview + ~4.500 Academic Vocab)
  toafl: 240, // 8 Bulan (Hijaiyah + Harakat + Gundul Bridge + Nahwu-Sharaf + ~3.000 Mufradat)
  'topik-1': 120, // 4 Bulan (dari 0: Hangul & Batchim + ~1.800 Kosakata + 듣기/읽기 TOPIK I)
  'topik-2': 300, // 10 Bulan (Hangul/Hanja + ~6.000 Kosakata + 쓰기 No. 51–54 + 듣기/읽기 TOPIK II)
};

export const PACE_CONFIG: Record<
  DailyPaceMode,
  {
    label: string;
    shortLabel: string;
    targetMinutesPerDay: number;
    dayMultiplier: number;
    minuteMultiplier: number;
    description: string;
  }
> = {
  relaxed: {
    label: 'Santai (~40 mnt/hari)',
    shortLabel: 'Santai',
    targetMinutesPerDay: 40,
    dayMultiplier: 1.5,
    minuteMultiplier: 0.72,
    description: 'Ritme ringan untuk pelajar/pekerja sibuk dengan durasi total 1,5× lebih panjang.',
  },
  normal: {
    label: 'Standar (~60 mnt/hari)',
    shortLabel: 'Standar',
    targetMinutesPerDay: 60,
    dayMultiplier: 1.0,
    minuteMultiplier: 1.0,
    description: 'Patokan realistis seimbang: review SRS, aksara/kosakata, materi, dan latihan terpadu.',
  },
  intensive: {
    label: 'Intensif (~95 mnt/hari)',
    shortLabel: 'Intensif',
    targetMinutesPerDay: 95,
    dayMultiplier: 0.65,
    minuteMultiplier: 1.45,
    description: 'Percepatan terfokus bagi peserta dengan tenggat ujian lebih dekat (~35% lebih cepat).',
  },
};

interface ExamTargetMetrics {
  kanjiGoal?: number;
  vocabGoal: number;
  vocabUnitLabel: string;
  grammarGoal: number;
  phase0BaseDays: number;
}

const EXAM_TARGET_METRICS: Record<ExamVariantId, ExamTargetMetrics> = {
  'jlpt-n5': { kanjiGoal: 100, vocabGoal: 800, vocabUnitLabel: 'Kosakata', grammarGoal: 80, phase0BaseDays: 14 },
  'jlpt-n4': { kanjiGoal: 300, vocabGoal: 1500, vocabUnitLabel: 'Kosakata', grammarGoal: 150, phase0BaseDays: 14 },
  'jlpt-n3': { kanjiGoal: 650, vocabGoal: 3700, vocabUnitLabel: 'Kosakata', grammarGoal: 240, phase0BaseDays: 14 },
  'jlpt-n2': { kanjiGoal: 1000, vocabGoal: 6000, vocabUnitLabel: 'Kosakata', grammarGoal: 360, phase0BaseDays: 14 },
  'jlpt-n1': { kanjiGoal: 2136, vocabGoal: 10000, vocabUnitLabel: 'Kosakata', grammarGoal: 500, phase0BaseDays: 14 },
  toeic: { vocabGoal: 2500, vocabUnitLabel: 'Kosakata Bisnis', grammarGoal: 90, phase0BaseDays: 12 },
  'toefl-itp': { vocabGoal: 3000, vocabUnitLabel: 'Kosakata Akademik', grammarGoal: 120, phase0BaseDays: 12 },
  'toefl-ibt': { vocabGoal: 4000, vocabUnitLabel: 'Kosakata Akademik', grammarGoal: 140, phase0BaseDays: 14 },
  ielts: { vocabGoal: 4500, vocabUnitLabel: 'Kosakata Akademik', grammarGoal: 150, phase0BaseDays: 14 },
  toafl: { vocabGoal: 3000, vocabUnitLabel: 'Mufradat Fusha', grammarGoal: 160, phase0BaseDays: 21 },
  'topik-1': { vocabGoal: 1800, vocabUnitLabel: 'Kosakata TOPIK I', grammarGoal: 100, phase0BaseDays: 14 },
  'topik-2': { vocabGoal: 6000, vocabUnitLabel: 'Kosakata & Hanja TOPIK II', grammarGoal: 240, phase0BaseDays: 14 },
};

export function getExamTargetMetrics(variantId: ExamVariantId): ExamTargetMetrics {
  return EXAM_TARGET_METRICS[variantId];
}

export function formatTotalMonthsLabel(totalDays: number): string {
  const months = Math.max(1, Math.round(totalDays / 30));
  if (months < 12) return `${months} Bulan`;
  const years = months / 12;
  const yearStr = Number.isInteger(years) ? `${years}` : years.toFixed(1).replace('.', ',');
  return `${months} Bulan (${yearStr} Tahun)`;
}

export function getVariantsForLanguage(language: SupportedLanguageId): ExamVariantId[] {
  if (language === 'ja') return ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'];
  if (language === 'en') return ['toefl-itp', 'toefl-ibt', 'ielts', 'toeic'];
  if (language === 'ko') return ['topik-1', 'topik-2'];
  return ['toafl'];
}

export function getDefaultVariantForLanguage(
  language: SupportedLanguageId,
  activeExamTrack?: string,
  currentLevel?: number
): ExamVariantId {
  if (language === 'ja') {
    const lvl = currentLevel ?? 1;
    if (lvl >= 51) return 'jlpt-n1';
    if (lvl >= 39) return 'jlpt-n2';
    if (lvl >= 25) return 'jlpt-n3';
    if (lvl >= 11) return 'jlpt-n4';
    return 'jlpt-n5';
  }
  if (language === 'en') {
    if (
      activeExamTrack === 'toefl-itp' ||
      activeExamTrack === 'toefl-ibt' ||
      activeExamTrack === 'ielts' ||
      activeExamTrack === 'toeic'
    ) {
      return activeExamTrack;
    }
    return 'toefl-itp';
  }
  if (language === 'ko') {
    if (activeExamTrack === 'topik-1' || activeExamTrack === 'topik-2') {
      return activeExamTrack;
    }
    return 'topik-1';
  }
  return 'toafl';
}

function scaleMinutes(baseMin: number, paceMode: DailyPaceMode): number {
  const mult = PACE_CONFIG[paceMode].minuteMultiplier;
  return Math.max(5, Math.round(baseMin * mult));
}

function buildPhases(
  guide: ExamGuideBlueprint,
  totalDays: number,
  paceMode: DailyPaceMode
): DailyStudyPhaseSummary[] {
  const metrics = EXAM_TARGET_METRICS[guide.variantId];
  const paceMult = PACE_CONFIG[paceMode].dayMultiplier;
  const p0End = Math.min(
    Math.max(7, Math.round(metrics.phase0BaseDays * paceMult)),
    Math.max(7, Math.floor(totalDays * 0.16))
  );
  const remaining = totalDays - p0End;
  const p1End = p0End + Math.max(14, Math.round(remaining * 0.32));
  const p2End = p1End + Math.max(14, Math.round(remaining * 0.34));
  const p3End = Math.min(totalDays - 7, p2End + Math.max(10, Math.round(remaining * 0.22)));

  if (guide.language === 'ja') {
    return [
      {
        phase: 0,
        title: 'Fase 0 · Aksara Dasar (Hiragana & Katakana)',
        dayStart: 1,
        dayEnd: p0End,
        focus:
          'Kuasai 46 Hiragana, 46 Katakana, dakuten, sokuon, dan bunyi gabung yōon hingga siap lepas romaji.',
        milestoneBadge: 'Target: 100% Kana Tanpa Romaji',
        canSkipToNextPhase: true,
      },
      {
        phase: 1,
        title: 'Fase 1 · Radikal, Kanji & Kosakata Inti + SRS',
        dayStart: p0End + 1,
        dayEnd: p1End,
        focus: `Bangun fondasi ${metrics.kanjiGoal ?? 100} Kanji & ${metrics.vocabGoal.toLocaleString('id-ID')} kosakata inti bertahap bersama review SRS harian.`,
        milestoneBadge: `Target: ${metrics.kanjiGoal ?? 100} Kanji · ${metrics.vocabGoal.toLocaleString('id-ID')} Kosakata`,
        canSkipToNextPhase: true,
      },
      {
        phase: 2,
        title: 'Fase 2 · Bunpō, Dokkai & Chōkai Terpadu',
        dayStart: p1End + 1,
        dayEnd: p2End,
        focus:
          'Pahami arti utuh bacaan & percakapan via Pra-Kosakata, Glosarium Klik-Kata, dan Bedah Kalimat per tipe soal.',
        milestoneBadge: 'Target: Paham Arti Utuh Bacaan & Audio',
        canSkipToNextPhase: true,
      },
      {
        phase: 3,
        title: 'Fase 3 · Drilling Kecepatan & Penguatan Kelemahan',
        dayStart: p2End + 1,
        dayEnd: p3End,
        focus:
          'Kalibrasi pacing detik/soal resmi JLPT, kuasai jebakan distraktor, dan perbaiki titik lemah terukur.',
        milestoneBadge: 'Target: Akurasi Drilling ≥ 80%',
        canSkipToNextPhase: false,
      },
      {
        phase: 4,
        title: 'Fase 4 · Simulasi Penuh & Gladi Bersih',
        dayStart: p3End + 1,
        dayEnd: totalDays,
        focus:
          'Simulasi paket ujian utuh berbatas waktu nyata, audit skor tiap seksi, dan persiapan Hari-H.',
        milestoneBadge: 'Target: Lulus Margin Aman JLPT',
        canSkipToNextPhase: false,
      },
    ];
  }

  if (guide.language === 'ar') {
    return [
      {
        phase: 0,
        title: 'Fase 0 · Huruf Hijaiyah, Harakat & Jembatan Gundul',
        dayStart: 1,
        dayEnd: p0End,
        focus:
          'Kuasai 28 huruf Hijaiyah (4 bentuk sambung), harakat, mad, Al-Syamsiyah/Qamariyah, hingga dasar membaca teks gundul.',
        milestoneBadge: 'Target: Lancar Baca Fusha & Dasar Gundul',
        canSkipToNextPhase: true,
      },
      {
        phase: 1,
        title: 'Fase 1 · Mufradat Inti & Qawaid Nahwu-Sharaf',
        dayStart: p0End + 1,
        dayEnd: p1End,
        focus: `Bangun ${metrics.vocabGoal.toLocaleString('id-ID')} mufradat Fusha akademik, akar 3 huruf, dan pola tarkib Nahwu-Sharaf + SRS harian.`,
        milestoneBadge: `Target: ${metrics.vocabGoal.toLocaleString('id-ID')} Mufradat · Nahwu-Sharaf`,
        canSkipToNextPhase: true,
      },
      {
        phase: 2,
        title: 'Fase 2 · Fahmul Maqru’ & Fahmul Masmu’ Bertahap',
        dayStart: p1End + 1,
        dayEnd: p2End,
        focus:
          'Pahami wacana akademik & audio Fusha secara utuh (Pra-Kosakata, klik-kata gundul/berharakat, dan bedah kalimat).',
        milestoneBadge: 'Target: Paham Qira’ah & Istima’ Gundul',
        canSkipToNextPhase: true,
      },
      {
        phase: 3,
        title: 'Fase 3 · Drilling Tarakib, Pacing & Anti-Jebakan',
        dayStart: p2End + 1,
        dayEnd: p3End,
        focus:
          'Latih kecepatan menjawab soal Tarakib, Qira’ah, dan Istima’ tanpa harakat di bawah tekanan waktu TOAFL.',
        milestoneBadge: 'Target: Akurasi Drilling ≥ 80%',
        canSkipToNextPhase: false,
      },
      {
        phase: 4,
        title: 'Fase 4 · Simulasi Utuh TOAFL & Gladi Bersih',
        dayStart: p3End + 1,
        dayEnd: totalDays,
        focus:
          'Simulasi paket TOAFL penuh berdurasi nyata, analisis seksi terlemah, dan ceklis kesiapan akhir.',
        milestoneBadge: 'Target: Skor Aman TOAFL ≥ 500',
        canSkipToNextPhase: false,
      },
    ];
  }

  if (guide.language === 'ko') {
    const isTopik2 = guide.variantId === 'topik-2';
    return [
      {
        phase: 0,
        title: 'Fase 0 · Aksara Hangul, Batchim & Aturan Bunyi',
        dayStart: 1,
        dayEnd: p0End,
        focus:
          'Kuasai 14 konsonan dasar, 10 vokal dasar, konsonan ganda (쌍자음), batchim (받침), dan aturan pelafalan 연음·비음화 hingga bebas romanisasi.',
        milestoneBadge: 'Target: 100% Baca Hangul Tanpa Romanisasi',
        canSkipToNextPhase: true,
      },
      {
        phase: 1,
        title: 'Fase 1 · Kosakata (어휘), Hanja-eo & Tata Bahasa (문법) + SRS',
        dayStart: p0End + 1,
        dayEnd: p1End,
        focus: `Bangun ${metrics.vocabGoal.toLocaleString('id-ID')} ${metrics.vocabUnitLabel.toLowerCase()}, partikel (은/는·이/가·을/를), dan konektor kalimat TOPIK lewat SRS harian.`,
        milestoneBadge: `Target: ${metrics.vocabGoal.toLocaleString('id-ID')} Kosakata · Pola 문법`,
        canSkipToNextPhase: true,
      },
      {
        phase: 2,
        title: 'Fase 2 · Membaca (읽기) & Menyimak (듣기) Terpadu',
        dayStart: p1End + 1,
        dayEnd: p2End,
        focus:
          'Pahami arti utuh wacana pengumuman/artikel & dialog Korea via Pra-Kosakata, Glosarium Klik-Kata, dan Bedah Kalimat per tipe soal TOPIK.',
        milestoneBadge: 'Target: Paham Penuh 읽기 & 듣기 TOPIK',
        canSkipToNextPhase: true,
      },
      {
        phase: 3,
        title: isTopik2
          ? 'Fase 3 · Produksi Menulis 쓰기 (No. 51–54) & Pacing'
          : 'Fase 3 · Drilling Kecepatan & Eliminasi Pengecoh',
        dayStart: p2End + 1,
        dayEnd: p3End,
        focus: isTopik2
          ? 'Latih gaya tulis formal 한다체, analisis grafik No. 53 (200–300 karakter), dan esai argumentatif No. 54 (600–700 karakter) di Studio AI.'
          : 'Kalibrasi kecepatan detik/soal resmi TOPIK I dan tutup tipe soal terlemah hingga akurasi ≥ 80%.',
        milestoneBadge: isTopik2
          ? 'Target: Kerangka 쓰기 No. 51–54 Solid'
          : 'Target: Akurasi Drilling ≥ 80%',
        canSkipToNextPhase: false,
      },
      {
        phase: 4,
        title: `Fase 4 · Simulasi Utuh ${guide.title} & Gladi Bersih`,
        dayStart: p3End + 1,
        dayEnd: totalDays,
        focus:
          'Simulasi paket ujian utuh berbatas waktu nyata, audit skor tiap seksi, dan ceklis kesiapan lokasi ujian TOPIK.',
        milestoneBadge: isTopik2
          ? 'Target: Lulus TOPIK II (3급–6급)'
          : 'Target: Lulus TOPIK I (2급 ≥ 140/200)',
        canSkipToNextPhase: false,
      },
    ];
  }

  // English variants (TOEIC, TOEFL ITP, TOEFL iBT, IELTS)
  const hasProd = guide.sections.some(
    (s) => s.skillCategories.includes('writing') || s.skillCategories.includes('speaking')
  );
  return [
    {
      phase: 0,
      title: 'Fase 0 · Fonetik, Sintaksis Inti & Logika Kalimat',
      dayStart: 1,
      dayEnd: p0End,
      focus:
        'Latih telinga pada minimal pairs, kuasai pola S-V-O & tenses inti, kata hubung logis, serta strategi parafrase.',
      milestoneBadge: 'Target: Fondasi Fonetik & Kalimat Inti',
      canSkipToNextPhase: true,
    },
    {
      phase: 1,
      title: 'Fase 1 · Kosakata Inti & Struktur Grammar + SRS',
      dayStart: p0End + 1,
      dayEnd: p1End,
      focus: `Kuasai ${metrics.vocabGoal.toLocaleString('id-ID')} ${metrics.vocabUnitLabel.toLowerCase()} dan pola struktur ujian melalui siklus review SRS harian.`,
      milestoneBadge: `Target: ${metrics.vocabGoal.toLocaleString('id-ID')} ${metrics.vocabUnitLabel}`,
      canSkipToNextPhase: true,
    },
    {
      phase: 2,
      title: 'Fase 2 · Reading & Listening Terpadu (Paham Makna Utuh)',
      dayStart: p1End + 1,
      dayEnd: p2End,
      focus:
        'Bedah seluruh tipe soal Reading & Listening dengan Pra-Kosakata, Glosarium Klik-Kata, dan Bedah Arti Per Kalimat.',
      milestoneBadge: 'Target: Paham Penuh Wacana & Audio',
      canSkipToNextPhase: true,
    },
    {
      phase: 3,
      title: hasProd
        ? 'Fase 3 · Produksi Writing & Speaking + Pacing'
        : 'Fase 3 · Drilling Kecepatan & Eliminasi Jebakan',
      dayStart: p2End + 1,
      dayEnd: p3End,
      focus: hasProd
        ? 'Praktik menulis esai & berbicara sesuai rubrik resmi sambil memperketat kecepatan Reading/Listening.'
        : 'Kalibrasi kecepatan detik/soal resmi dan tutup titik lemah per tipe soal lewat drilling intensif.',
      milestoneBadge: hasProd ? 'Target: Rubrik Writing/Speaking Solid' : 'Target: Akurasi Drilling ≥ 80%',
      canSkipToNextPhase: false,
    },
    {
      phase: 4,
      title: 'Fase 4 · Simulasi Paket Penuh & Gladi Bersih',
      dayStart: p3End + 1,
      dayEnd: totalDays,
      focus:
        'Kerjakan paket ujian utuh dalam satu duduk berdurasi nyata, audit skor akhir, dan siapkan logistik Hari-H.',
      milestoneBadge: `Target: Siap Ujian ${guide.title}`,
      canSkipToNextPhase: false,
    },
  ];
}

function getPhaseForDay(
  phases: DailyStudyPhaseSummary[],
  dayNumber: number
): DailyStudyPhaseSummary {
  return (
    phases.find((p) => dayNumber >= p.dayStart && dayNumber <= p.dayEnd) ??
    phases[phases.length - 1]
  );
}

function buildMilestoneNote(
  guide: ExamGuideBlueprint,
  dayNumber: number,
  totalDays: number,
  phase: DailyStudyPhaseSummary
): string {
  const metrics = EXAM_TARGET_METRICS[guide.variantId];
  if (phase.phase === 0) {
    const units = getScriptBootcampUnits(guide.language);
    const span = Math.max(1, phase.dayEnd - phase.dayStart + 1);
    const unitNum = Math.min(units.length, Math.max(1, Math.ceil(((dayNumber - phase.dayStart + 1) / span) * units.length)));
    const label =
      guide.language === 'ja'
        ? 'Aksara Kana'
        : guide.language === 'ar'
        ? 'Hijaiyah & Harakat'
        : guide.language === 'ko'
        ? 'Hangul & Batchim'
        : 'Fonetik & Sintaksis';
    return `${label} · Unit ${unitNum}/${units.length}`;
  }

  const ratio = Math.min(1, dayNumber / Math.max(1, totalDays - 2));
  const vocabSoFar = Math.max(15, Math.round((metrics.vocabGoal * ratio) / 10) * 10);
  if (metrics.kanjiGoal) {
    const kanjiSoFar = Math.max(5, Math.round((metrics.kanjiGoal * ratio) / 5) * 5);
    return `Target Kumulatif: ~${kanjiSoFar.toLocaleString('id-ID')} Kanji · ~${vocabSoFar.toLocaleString('id-ID')} Kosakata`;
  }
  return `Target Kumulatif: ~${vocabSoFar.toLocaleString('id-ID')} ${metrics.vocabUnitLabel} · Review SRS Aktif`;
}

function pickSectionBySkill(
  guide: ExamGuideBlueprint,
  preferred: ('vocab' | 'grammar' | 'reading' | 'listening' | 'writing' | 'speaking')[],
  fallbackIndex: number
): ExamSectionBlueprint {
  for (const skill of preferred) {
    const found = guide.sections.find((s) => s.skillCategories.includes(skill));
    if (found) return found;
  }
  return guide.sections[fallbackIndex % guide.sections.length];
}

function getAllQuestionTypes(
  guide: ExamGuideBlueprint
): { section: ExamSectionBlueprint; qType: ExamQuestionTypePlaybook }[] {
  const result: { section: ExamSectionBlueprint; qType: ExamQuestionTypePlaybook }[] = [];
  for (const section of guide.sections) {
    for (const qType of section.questionTypes) {
      result.push({ section, qType });
    }
  }
  return result;
}

function getVocabView(language: SupportedLanguageId): { view: ActiveView; label: string } {
  if (language === 'ja') return { view: 'kana-vocab', label: 'Kosakata & Kanji JLPT' };
  if (language === 'ar') return { view: 'lang-vocab', label: 'Mufradat & Istilah TOAFL' };
  if (language === 'ko') return { view: 'lang-vocab', label: 'Kosakata TOPIK (어휘)' };
  return { view: 'lang-vocab', label: 'Academic & Exam Vocabulary' };
}

function getGrammarView(language: SupportedLanguageId): { view: ActiveView; label: string } {
  if (language === 'ja') return { view: 'grammar', label: 'Tata Bahasa (Bunpō)' };
  if (language === 'ar') return { view: 'lang-grammar', label: 'Qawaid & Tarakib' };
  if (language === 'ko') return { view: 'lang-grammar', label: 'Tata Bahasa Korea (문법)' };
  return { view: 'lang-grammar', label: 'Grammar & Structure' };
}

function getReadingView(language: SupportedLanguageId): { view: ActiveView; label: string } {
  if (language === 'ja') return { view: 'reading', label: 'Membaca (Dokkai)' };
  if (language === 'ar') return { view: 'lang-reading', label: 'Fahmul Maqru (Qira’ah)' };
  if (language === 'ko') return { view: 'lang-reading', label: 'Membaca TOPIK (읽기)' };
  return { view: 'lang-reading', label: 'Reading Comprehension' };
}

function getListeningView(language: SupportedLanguageId): { view: ActiveView; label: string } {
  if (language === 'ja') return { view: 'listening', label: 'Menyimak (Chōkai)' };
  if (language === 'ar') return { view: 'lang-listening', label: 'Fahmul Masmu’ (Istima’)' };
  if (language === 'ko') return { view: 'lang-listening', label: 'Menyimak TOPIK (듣기)' };
  return { view: 'lang-listening', label: 'Listening Comprehension' };
}

function getProductionView(guide: ExamGuideBlueprint): {
  view: ActiveView;
  label: string;
  skillTag: DailyTaskSkillTag;
  hasProductiveExam: boolean;
} {
  const hasWritingOrSpeaking = guide.sections.some(
    (s) => s.skillCategories.includes('writing') || s.skillCategories.includes('speaking')
  );
  if (hasWritingOrSpeaking) {
    return {
      view: 'lang-studio',
      label: 'Studio AI Writing & Speaking',
      skillTag: 'writing',
      hasProductiveExam: true,
    };
  }
  if (guide.language === 'ja') {
    return {
      view: 'writing',
      label: 'Latihan Menulis Kanji & Pengucapan',
      skillTag: 'writing',
      hasProductiveExam: false,
    };
  }
  return {
    view: 'lang-studio',
    label: 'Studio AI Latihan Konteks Aktif',
    skillTag: 'writing',
    hasProductiveExam: false,
  };
}

function pickSkillTopicForDay(
  language: SupportedLanguageId,
  variantId: ExamVariantId,
  skill: SkillTopicDomain,
  seed: number
): SkillTopicUnit | undefined {
  const list = getTopicsForVariantAndSkill(language, variantId, skill);
  if (list.length === 0) return undefined;
  return list[Math.abs(seed) % list.length];
}

function createDayOne(
  guide: ExamGuideBlueprint,
  phase: DailyStudyPhaseSummary,
  paceMode: DailyPaceMode
): DailyStudyDay {
  const bootcampUnits = getScriptBootcampUnits(guide.language);
  const firstUnit = bootcampUnits[0];

  const studyTasks: DailyStudyTask[] = [
    {
      id: `${guide.variantId}-d1-s1`,
      group: 'study',
      title: `Pahami Peta Resmi ${guide.title} & Aturan Skor`,
      detail: `Kenali jumlah soal (${guide.totalQuestionsLabel}), durasi (${guide.totalDurationMinutes} menit), serta ambang lulus (${guide.scoring.passingRuleSummary}).`,
      estimatedMinutes: scaleMinutes(14, paceMode),
      skillTag: 'blueprint',
      actionLabel: 'Buka Struktur Ujian',
      actionTarget: { kind: 'guide', subTab: 'overview' },
      requirement: {
        kind: 'study-visit',
        label: 'Buka materi Struktur Ujian lalu tandai selesai',
      },
    },
    {
      id: `${guide.variantId}-d1-s2`,
      group: 'study',
      title: firstUnit
        ? `Bootcamp Fondasi (${firstUnit.code}): ${firstUnit.title}`
        : `Pelajari Sistem Penskoran ${guide.title}`,
      detail: firstUnit
        ? `Pelajari seluruh kartu huruf/konsep beserta pengucapan audio pada ${firstUnit.title} sebagai pijakan belajar dari nol.`
        : `Pahami skala ${guide.scoring.scaleLabel} dan target skor minimal.`,
      estimatedMinutes: scaleMinutes(firstUnit?.estimatedMinutes ?? 18, paceMode),
      skillTag: 'script',
      actionLabel: firstUnit ? 'Buka Bootcamp Aksara' : 'Buka Kalkulator Skor',
      actionTarget: firstUnit
        ? { kind: 'script-bootcamp', language: guide.language, unitId: firstUnit.id }
        : { kind: 'guide', subTab: 'scoring-quiz' },
      requirement: {
        kind: 'study-visit',
        label: firstUnit
          ? `Pelajari kartu materi ${firstUnit.code} lalu tandai selesai`
          : 'Buka Kalkulator Skor lalu tandai selesai',
      },
    },
  ];

  const practiceTasks: DailyStudyTask[] = [
    ...(firstUnit
      ? [
          {
            id: `${guide.variantId}-d1-p1`,
            group: 'practice' as const,
            title: `Kuis Penguasaan ${firstUnit.code} (Wajib Lulus ≥ ${firstUnit.passMinPct}%)`,
            detail: `Uji pengenalan aksara/fondasi unit pembuka agar siap membaca kosakata di hari-hari berikutnya.`,
            estimatedMinutes: scaleMinutes(14, paceMode),
            skillTag: 'script' as DailyTaskSkillTag,
            actionLabel: 'Kerjakan Kuis Bootcamp',
            actionTarget: {
              kind: 'script-bootcamp' as const,
              language: guide.language,
              unitId: firstUnit.id,
            },
            requirement: {
              kind: 'script-bootcamp' as const,
              scriptUnitId: firstUnit.id,
              minScorePct: firstUnit.passMinPct,
              label: `Wajib lulus Kuis ${firstUnit.code} minimal ${firstUnit.passMinPct}%`,
            },
          },
        ]
      : []),
    {
      id: `${guide.variantId}-d1-p2`,
      group: 'practice',
      title: `Kuis Strategi Awal ${guide.title} (Wajib Lulus ≥ 80%)`,
      detail: `Kerjakan 5 soal kuis skenario strategi ujian untuk memastikan arah belajar jangka panjang Anda sudah tepat.`,
      estimatedMinutes: scaleMinutes(10, paceMode),
      skillTag: 'strategy',
      actionLabel: 'Kerjakan Kuis Strategi',
      actionTarget: { kind: 'guide', subTab: 'scoring-quiz' },
      requirement: {
        kind: 'strategy-quiz',
        minScorePct: 80,
        label: 'Wajib lulus Kuis Strategi minimal 80%',
      },
    },
  ];

  const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
    (acc, t) => acc + t.estimatedMinutes,
    0
  );

  return {
    dayNumber: 1,
    weekNumber: 1,
    monthNumber: 1,
    phaseNumber: phase.phase,
    phaseTitle: phase.title,
    dayKind: 'study',
    milestoneNote: buildMilestoneNote(guide, 1, DAILY_PROGRAM_DAYS_MAP[guide.variantId], phase),
    title: `Orientasi ${guide.title} & Mulai Bootcamp Fondasi (${firstUnit?.code ?? 'Dasar'})`,
    objective:
      'Mengenal peta medan ujian secara utuh dan menuntaskan Unit 1 Bootcamp Aksara/Fondasi (≥ 80%) sebelum berlanjut ke Hari ke-2 besok.',
    totalMinutes,
    studyTasks,
    practiceTasks,
  };
}

function buildPhaseZeroDay(
  guide: ExamGuideBlueprint,
  dayNumber: number,
  totalDays: number,
  phase: DailyStudyPhaseSummary,
  paceMode: DailyPaceMode
): DailyStudyDay {
  const weekNumber = Math.ceil(dayNumber / 7);
  const monthNumber = Math.ceil(dayNumber / 30);
  const dayInWeek = ((dayNumber - 1) % 7) + 1;
  const units = getScriptBootcampUnits(guide.language);
  const vocabMod = getVocabView(guide.language);
  const reviewView: ActiveView = guide.language === 'ja' ? 'review' : 'lang-vocab';

  // Day 7 in Phase 0: Light Consolidation & Review
  if (dayInWeek === 7) {
    const reviewUnit = units[Math.min(units.length - 1, Math.floor((dayNumber - 1) / 3))];
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Ulasan Ringan Aksara & Fondasi Minggu ke-${weekNumber}`,
        detail: `Putar kembali audio pengucapan kartu ${reviewUnit?.title ?? 'dasar'} tanpa menambah beban baru agar memori jangka panjang menguat.`,
        estimatedMinutes: scaleMinutes(15, paceMode),
        skillTag: 'script',
        actionLabel: 'Tinjau Kartu Bootcamp',
        actionTarget: {
          kind: 'script-bootcamp',
          language: guide.language,
          unitId: reviewUnit?.id ?? units[0]?.id ?? '',
        },
        requirement: {
          kind: 'study-visit',
          label: 'Buka kartu Bootcamp untuk review lalu tandai selesai',
        },
      },
    ];
    const practiceTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-p1`,
        group: 'practice',
        title: 'Review SRS & Kosakata Pembuka',
        detail: 'Selesaikan ulasan SRS ringan agar huruf dan kata contoh minggu ini melekat permanen.',
        estimatedMinutes: scaleMinutes(15, paceMode),
        skillTag: 'srs-review',
        actionLabel: 'Mulai Review SRS',
        actionTarget: { kind: 'view', view: reviewView },
        requirement: {
          kind: 'srs-activity',
          minItems: 1,
          label: 'Selesaikan minimal 1 sesi Review SRS',
        },
      },
    ];
    return {
      dayNumber,
      weekNumber,
      monthNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'consolidation',
      milestoneNote: buildMilestoneNote(guide, dayNumber, totalDays, phase),
      title: `Konsolidasi Fase Aksara · Minggu ke-${weekNumber}`,
      objective:
        'Mengunci daya ingat huruf, bunyi, dan struktur dasar tanpa kelelahan kognitif.',
      totalMinutes: studyTasks[0].estimatedMinutes + practiceTasks[0].estimatedMinutes,
      studyTasks,
      practiceTasks,
    };
  }

  // Regular Phase 0 day: map cleanly across all bootcamp units for the language
  const phaseSpan = Math.max(1, phase.dayEnd - phase.dayStart + 1);
  const unitIdx = Math.min(
    units.length - 1,
    Math.floor(((dayNumber - 1) / phaseSpan) * units.length)
  );
  const unit = units[unitIdx] ?? units[0];
  const isJa = guide.language === 'ja';

  const studyTasks: DailyStudyTask[] = [
    {
      id: `${guide.variantId}-d${dayNumber}-s1`,
      group: 'study',
      title: `Pelajari ${unit.code}: ${unit.title}`,
      detail: `Pahami catatan konsep, bentuk huruf/pola, dan dengarkan audio pengucapan seluruh kartu pada unit ${unit.code}.`,
      estimatedMinutes: scaleMinutes(unit.estimatedMinutes, paceMode),
      skillTag: 'script',
      actionLabel: 'Buka Materi Bootcamp',
      actionTarget: { kind: 'script-bootcamp', language: guide.language, unitId: unit.id },
      requirement: {
        kind: 'study-visit',
        label: `Buka dan pelajari kartu ${unit.code} lalu tandai selesai`,
      },
    },
    {
      id: `${guide.variantId}-d${dayNumber}-s2`,
      group: 'study',
      title: isJa
        ? 'Latih Goresan & Kosakata Contoh Kana'
        : `Pengenalan Awal ${vocabMod.label} (10 Kata Pertama)`,
      detail: isJa
        ? 'Buka kanvas tulis atau modul kosakata Kana untuk melatih pengenalan visual huruf yang baru dipelajari.'
        : 'Mulai kenal 10 kosakata/istilah inti berbekal fondasi aksara & fonetik yang sedang dibangun.',
      estimatedMinutes: scaleMinutes(14, paceMode),
      skillTag: 'vocab',
      actionLabel: isJa ? 'Buka Kosakata Kana' : 'Buka Modul Kosakata',
      actionTarget: { kind: 'view', view: vocabMod.view },
      requirement: {
        kind: 'study-visit',
        label: 'Pelajari 10 kata contoh lalu tandai selesai',
      },
    },
  ];

  const practiceTasks: DailyStudyTask[] = [
    {
      id: `${guide.variantId}-d${dayNumber}-p1`,
      group: 'practice',
      title: `Kuis Penguasaan ${unit.code} (Wajib ≥ ${unit.passMinPct}%)`,
      detail: `Selesaikan kuis penguasaan ${unit.title} dengan skor minimal ${unit.passMinPct}% untuk membuktikan Anda siap ke tahap berikutnya.`,
      estimatedMinutes: scaleMinutes(14, paceMode),
      skillTag: 'script',
      actionLabel: 'Kerjakan Kuis Unit',
      actionTarget: { kind: 'script-bootcamp', language: guide.language, unitId: unit.id },
      requirement: {
        kind: 'script-bootcamp',
        scriptUnitId: unit.id,
        minScorePct: unit.passMinPct,
        label: `Wajib lulus Kuis ${unit.code} minimal ${unit.passMinPct}%`,
      },
    },
    {
      id: `${guide.variantId}-d${dayNumber}-p2`,
      group: 'practice',
      title: 'Review SRS Harian (Jaga Ingatan)',
      detail: 'Ulangi kartu yang jatuh tempo hari ini agar tidak lupa seiring bertambahnya materi.',
      estimatedMinutes: scaleMinutes(10, paceMode),
      skillTag: 'srs-review',
      actionLabel: 'Mulai Review SRS',
      actionTarget: { kind: 'view', view: reviewView },
      requirement: {
        kind: 'srs-activity',
        minItems: 1,
        label: 'Selesaikan sesi Review SRS hari ini',
      },
    },
  ];

  const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
    (acc, t) => acc + t.estimatedMinutes,
    0
  );

  return {
    dayNumber,
    weekNumber,
    monthNumber,
    phaseNumber: phase.phase,
    phaseTitle: phase.title,
    dayKind: 'study',
    milestoneNote: buildMilestoneNote(guide, dayNumber, totalDays, phase),
    title: `Bootcamp ${unit.code}: ${unit.title}`,
    objective: `Kuasai seluruh kartu ${unit.code}, lulus kuis minimal ${unit.passMinPct}%, dan jaga ritme Review SRS harian.`,
    totalMinutes,
    studyTasks,
    practiceTasks,
  };
}

function createFinalPrepDay(
  guide: ExamGuideBlueprint,
  dayNumber: number,
  totalDays: number,
  phase: DailyStudyPhaseSummary,
  paceMode: DailyPaceMode
): DailyStudyDay {
  const weekNumber = Math.ceil(dayNumber / 7);
  const monthNumber = Math.ceil(dayNumber / 30);
  const isLastDay = dayNumber === totalDays;
  const totalChecklist = guide.logistics.checklistItems.length;

  if (isLastDay) {
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: 'Finalisasi Ceklis H-1 & Hari-H Ujian',
        detail:
          'Pastikan kartu ujian/paspor/KTP, alat tulis/perangkat, lokasi ujian, dan jam kedatangan sudah 100% tercentang siap.',
        estimatedMinutes: 10,
        skillTag: 'blueprint',
        actionLabel: 'Buka Ceklis Hari-H',
        actionTarget: { kind: 'guide', subTab: 'logistics' },
        requirement: {
          kind: 'guide-checklist',
          minItems: Math.max(2, totalChecklist),
          label: `Centang seluruh ${totalChecklist} item Ceklis Hari-H`,
        },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title: 'Baca Ringkas Catatan Jebakan & Rumus Pacing',
        detail:
          'Tinjau ulang 3 aturan emas pacing tanpa memaksa hafalan baru agar kondisi kognitif segar saat hari ujian.',
        estimatedMinutes: 10,
        skillTag: 'pacing',
        actionLabel: 'Tinjau Pacing Ujian',
        actionTarget: { kind: 'guide', subTab: 'pacing' },
        requirement: {
          kind: 'study-visit',
          label: 'Buka Simulator Pacing lalu tandai selesai',
        },
      },
    ];

    const practiceTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-p1`,
        group: 'practice',
        title: 'Review SRS Ringan (Pemanasan 10 Menit)',
        detail:
          'Selesaikan kartu SRS yang jatuh tempo saja untuk menjaga kelancaran memori jangka panjang, lalu istirahat penuh.',
        estimatedMinutes: 10,
        skillTag: 'srs-review',
        actionLabel: 'Review Ringan',
        actionTarget: {
          kind: 'view',
          view: guide.language === 'ja' ? 'review' : 'lang-vocab',
        },
        requirement: {
          kind: 'srs-activity',
          minItems: 1,
          label: 'Selesaikan minimal 1 sesi Review SRS hari ini',
        },
      },
    ];

    return {
      dayNumber,
      weekNumber,
      monthNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'consolidation',
      milestoneNote: 'H-1 Ujian · Siap Tampil Maksimal',
      title: 'Kesiapan Akhir H-1, Ceklis Hari-H & Istirahat Kognitif',
      objective:
        'Memastikan logistik ujian aman 100%, menjaga ketenangan mental, dan mengunci rasa percaya diri tanpa begadang.',
      totalMinutes: 30,
      studyTasks,
      practiceTasks,
    };
  }

  // Penultimate day: Final Full Mock & Audit
  const studyTasks: DailyStudyTask[] = [
    {
      id: `${guide.variantId}-d${dayNumber}-s1`,
      group: 'study',
      title: 'Audit Skor & Kelemahan Terakhir',
      detail:
        'Cek grafik analisis kelemahan untuk memastikan tidak ada satu pun seksi yang berisiko jatuh di bawah batas minimal.',
      estimatedMinutes: scaleMinutes(12, paceMode),
      skillTag: 'strategy',
      actionLabel: 'Lihat Analisis Kelemahan',
      actionTarget: { kind: 'exam-tab', tab: 'analytics' },
      requirement: {
        kind: 'study-visit',
        label: 'Buka tab Analisis Kelemahan lalu tandai selesai',
      },
    },
  ];

  const practiceTasks: DailyStudyTask[] = [
    {
      id: `${guide.variantId}-d${dayNumber}-p1`,
      group: 'practice',
      title: `Gladi Bersih Paket Ujian Utuh (${guide.title} · Min. 65%)`,
      detail: `Kerjakan 1 paket simulasi penuh (${guide.totalDurationMinutes} menit) dalam satu duduk dengan skor minimal 65% atau Lulus.`,
      estimatedMinutes: Math.min(95, Math.max(45, Math.round(guide.totalDurationMinutes * 0.65))),
      skillTag: 'mock-exam',
      actionLabel: 'Mulai Simulasi Penuh',
      actionTarget: { kind: 'exam-tab', tab: 'packages' },
      requirement: {
        kind: 'full-exam-score',
        minScorePct: 65,
        label: 'Wajib selesaikan Paket Ujian Utuh dengan skor ≥ 65% atau Lulus',
      },
    },
    {
      id: `${guide.variantId}-d${dayNumber}-p2`,
      group: 'practice',
      title: 'Kalibrasi Kalkulator Skor Hasil Gladi Bersih',
      detail:
        'Masukkan hasil benarmu ke kalkulator penskoran resmi untuk memverifikasi margin aman kelulusan.',
      estimatedMinutes: 8,
      skillTag: 'strategy',
      actionLabel: 'Hitung Estimasi Skor',
      actionTarget: { kind: 'guide', subTab: 'scoring-quiz' },
      requirement: {
        kind: 'study-visit',
        label: 'Buka Kalkulator Skor lalu tandai selesai',
      },
    },
  ];

  const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
    (acc, t) => acc + t.estimatedMinutes,
    0
  );

  return {
    dayNumber,
    weekNumber,
    monthNumber,
    phaseNumber: phase.phase,
    phaseTitle: phase.title,
    dayKind: 'evaluation',
    milestoneNote: 'Gladi Bersih Akhir · Verifikasi Margin Lulus',
    title: `Gladi Bersih Simulasi Penuh & Verifikasi Skor Akhir`,
    objective:
      'Merasakan ritme penuh ujian sesungguhnya dan memastikan seluruh seksi melewati ambang kelulusan.',
    totalMinutes,
    studyTasks,
    practiceTasks,
  };
}

function buildRegularDay(
  guide: ExamGuideBlueprint,
  dayNumber: number,
  totalDays: number,
  phase: DailyStudyPhaseSummary,
  allQuestionTypes: { section: ExamSectionBlueprint; qType: ExamQuestionTypePlaybook }[],
  paceMode: DailyPaceMode
): DailyStudyDay {
  const weekNumber = Math.ceil(dayNumber / 7);
  const monthNumber = Math.ceil(dayNumber / 30);
  const dayInWeek = ((dayNumber - 1) % 7) + 1; // 1..7
  const milestoneNote = buildMilestoneNote(guide, dayNumber, totalDays, phase);

  const vocabMod = getVocabView(guide.language);
  const grammarMod = getGrammarView(guide.language);
  const readingMod = getReadingView(guide.language);
  const listeningMod = getListeningView(guide.language);
  const prodMod = getProductionView(guide);

  const vocabSec = pickSectionBySkill(guide, ['vocab', 'grammar'], 0);
  const grammarSec = pickSectionBySkill(guide, ['grammar', 'vocab'], 0);
  const readingSec = pickSectionBySkill(guide, ['reading'], 1);
  const listeningSec = pickSectionBySkill(guide, ['listening'], guide.sections.length - 1);
  const prodSec = pickSectionBySkill(guide, ['writing', 'speaking', 'reading'], 0);

  const qtEntry = allQuestionTypes[(dayNumber - 2) % Math.max(1, allQuestionTypes.length)];
  const totalQTypes = Math.max(1, allQuestionTypes.length);
  const playbookTargetCount = Math.min(totalQTypes, Math.max(1, Math.ceil(weekNumber / 2)));
  const checklistTargetCount = Math.min(
    guide.logistics.checklistItems.length,
    Math.max(2, Math.min(guide.logistics.checklistItems.length, weekNumber))
  );

  const topicForSection = (sec: ExamSectionBlueprint, seed: number) =>
    sec.coreStudyTopics[seed % Math.max(1, sec.coreStudyTopics.length)] ?? sec.officialName;
  const formulaForSection = (sec: ExamSectionBlueprint, seed: number) =>
    sec.keyFormulasOrFrameworks[seed % Math.max(1, sec.keyFormulasOrFrameworks.length)] ??
    'Pola jawab cepat berbasis konteks';

  const reviewView: ActiveView = guide.language === 'ja' ? 'review' : 'lang-vocab';

  // Day 7 of week: Light Consolidation & Anti-Burnout
  if (dayInWeek === 7) {
    const checklistPhase =
      phase.phase <= 1 ? 'Fondasi' : phase.phase === 2 ? 'Reseptif' : phase.phase === 3 ? 'Drilling' : 'Pra-Ujian';
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Konsolidasi Ringan & Ceklis Persiapan (${checklistPhase})`,
        detail: `Hari pemulihan mingguan: centang minimal ${checklistTargetCount} item kesiapan ujian dan ulas catatan kosakata minggu ke-${weekNumber}.`,
        estimatedMinutes: scaleMinutes(10, paceMode),
        skillTag: 'blueprint',
        actionLabel: 'Buka Jadwal & Ceklis',
        actionTarget: { kind: 'guide', subTab: 'logistics' },
        requirement: {
          kind: 'guide-checklist',
          minItems: checklistTargetCount,
          label: `Centang minimal ${checklistTargetCount} item di Ceklis Persiapan`,
        },
      },
    ];
    const practiceTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-p1`,
        group: 'practice',
        title: 'Sapu Bersih Antrean Review SRS',
        detail:
          'Fokus hanya pada pengulangan kartu & kata tersimpan selama 6 hari terakhir tanpa menambah materi berat baru.',
        estimatedMinutes: scaleMinutes(16, paceMode),
        skillTag: 'srs-review',
        actionLabel: 'Mulai Review SRS',
        actionTarget: { kind: 'view', view: reviewView },
        requirement: {
          kind: 'srs-activity',
          minItems: 1,
          label: 'Selesaikan sesi Review SRS hari ini',
        },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-p2`,
        group: 'practice',
        title: 'Tinjau Peta Kelemahan Mingguan',
        detail:
          'Catat 1 tipe soal dengan akurasi terendah minggu ini untuk diprioritaskan pada awal minggu depan.',
        estimatedMinutes: scaleMinutes(8, paceMode),
        skillTag: 'strategy',
        actionLabel: 'Buka Analisis Kelemahan',
        actionTarget: { kind: 'exam-tab', tab: 'analytics' },
        requirement: {
          kind: 'study-visit',
          label: 'Buka Analisis Kelemahan lalu tandai selesai',
        },
      },
    ];
    const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
      (acc, t) => acc + t.estimatedMinutes,
      0
    );
    return {
      dayNumber,
      weekNumber,
      monthNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'consolidation',
      milestoneNote,
      title: `Konsolidasi Minggu ke-${weekNumber} & Review SRS Ringan`,
      objective:
        'Mengunci retensi memori jangka panjang sambil mencegah kelelahan belajar (anti-burnout) sebelum memasuki minggu baru.',
      totalMinutes,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 6 of week: Weekly Evaluation / Full Mock
  if (dayInWeek === 6) {
    const isFullMockPhase = phase.phase >= 3;
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Kalibrasi Pacing sebelum Evaluasi Minggu ${weekNumber}`,
        detail: `Atur target kecepatan detik/soal di Simulator Pacing (${guide.totalDurationMinutes} menit total) agar tidak kehabisan waktu.`,
        estimatedMinutes: scaleMinutes(10, paceMode),
        skillTag: 'pacing',
        actionLabel: 'Buka Simulator Pacing',
        actionTarget: { kind: 'guide', subTab: 'pacing' },
        requirement: {
          kind: 'study-visit',
          label: 'Buka Simulator Pacing lalu tandai selesai',
        },
      },
    ];

    const practiceTasks: DailyStudyTask[] = isFullMockPhase
      ? [
          {
            id: `${guide.variantId}-d${dayNumber}-p1`,
            group: 'practice',
            title: `Simulasi Paket Ujian Utuh Minggu ${weekNumber} (${guide.title} · Min. 65%)`,
            detail: `Kerjakan paket ujian utuh berdurasi nyata dan capai skor minimal 65% atau status Lulus.`,
            estimatedMinutes: Math.min(
              85,
              Math.max(40, Math.round(guide.totalDurationMinutes * 0.55))
            ),
            skillTag: 'mock-exam',
            actionLabel: 'Buka Paket Ujian Utuh',
            actionTarget: { kind: 'exam-tab', tab: 'packages' },
            requirement: {
              kind: 'full-exam-score',
              minScorePct: 65,
              label: 'Wajib selesaikan Simulasi Utuh dengan skor ≥ 65% atau Lulus',
            },
          },
          {
            id: `${guide.variantId}-d${dayNumber}-p2`,
            group: 'practice',
            title: 'Evaluasi Skor & Deteksi Risiko Gagal Seksi',
            detail:
              'Bandingkan akurasi per seksi pada tab Analisis Kelemahan lalu simulasikan estimasi skor akhir.',
            estimatedMinutes: scaleMinutes(10, paceMode),
            skillTag: 'strategy',
            actionLabel: 'Cek Analisis & Skor',
            actionTarget: { kind: 'exam-tab', tab: 'analytics' },
            requirement: {
              kind: 'study-visit',
              label: 'Buka Analisis Kelemahan lalu tandai selesai',
            },
          },
        ]
      : [
          {
            id: `${guide.variantId}-d${dayNumber}-p1`,
            group: 'practice',
            title: `Mini-Tryout Evaluasi Minggu ke-${weekNumber} (Min. 75%)`,
            detail: `Selesaikan latihan Drilling campuran berbatas waktu dengan akurasi minimal 75% untuk lulus evaluasi minggu ke-${weekNumber}.`,
            estimatedMinutes: scaleMinutes(25, paceMode),
            skillTag: 'mock-exam',
            actionLabel: 'Mulai Drilling Evaluasi',
            actionTarget: { kind: 'exam-tab', tab: 'drilling' },
            requirement: {
              kind: 'drilling-score',
              minScorePct: 75,
              label: 'Wajib capai akurasi Drilling minimal 75%',
            },
          },
          {
            id: `${guide.variantId}-d${dayNumber}-p2`,
            group: 'practice',
            title: 'Review SRS & Uji Strategi Mingguan (Min. 80%)',
            detail:
              'Tuntaskan ulasan kartu SRS hari ini dan pastikan skor Kuis Strategi tetap di atas 80%.',
            estimatedMinutes: scaleMinutes(15, paceMode),
            skillTag: 'srs-review',
            actionLabel: 'Buka Review SRS',
            actionTarget: { kind: 'view', view: reviewView },
            requirement: {
              kind: 'srs-activity',
              minItems: 1,
              label: 'Selesaikan sesi Review SRS hari ini',
            },
          },
        ];

    const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
      (acc, t) => acc + t.estimatedMinutes,
      0
    );

    return {
      dayNumber,
      weekNumber,
      monthNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'evaluation',
      milestoneNote,
      title: isFullMockPhase
        ? `Simulasi Ujian Utuh & Evaluasi Skor Minggu ${weekNumber}`
        : `Evaluasi Mingguan ke-${weekNumber} & Review Retensi`,
      objective: isFullMockPhase
        ? 'Menguji ketahanan stamina penuh dan memverifikasi kenaikan skor melewati ambang lulus.'
        : 'Mengukur penguasaan materi 5 hari terakhir dengan target akurasi minimal 75%.',
      totalMinutes,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 1 of week: Vocab / Kanji Topic Lesson + Targeted Practice + SRS Review
  if (dayInWeek === 1) {
    const topic = topicForSection(vocabSec, weekNumber);
    const qType = vocabSec.questionTypes[(weekNumber - 1) % Math.max(1, vocabSec.questionTypes.length)];
    const skillTopic = pickSkillTopicForDay(guide.language, guide.variantId, 'vocab', weekNumber - 1);
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: skillTopic
          ? `Materi Topik ${skillTopic.code}: ${skillTopic.title}`
          : `Materi ${vocabMod.label}: ${topic}`,
        detail: skillTopic
          ? `Tuntaskan Tahap 1–3 (Konsep, Pra-Kosakata, Contoh & Bedah Kalimat, Cek Pemahaman) agar Latihan ${skillTopic.code} terbuka.`
          : `Pelajari target 15–20 item baru dan catat kolokasi/konteks pemakaiannya dalam kalimat resmi.`,
        estimatedMinutes: scaleMinutes(skillTopic?.estimatedMinutes ?? 20, paceMode),
        skillTag: 'vocab',
        actionLabel: skillTopic ? 'Pelajari Materi Topik' : 'Pelajari Kosakata',
        actionTarget: skillTopic
          ? { kind: 'topic', topicId: skillTopic.id, initialStage: 'concept' }
          : { kind: 'view', view: vocabMod.view },
        requirement: skillTopic
          ? {
              kind: 'topic-lesson',
              topicId: skillTopic.id,
              label: `Selesaikan Materi & Cek Pemahaman (${skillTopic.code})`,
            }
          : {
              kind: 'study-visit',
              label: 'Buka & pelajari modul kosakata lalu tandai selesai',
            },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title:
          guide.language === 'ja'
            ? `Pelajaran Kanji & Kosakata Baru (Target Hari #${dayNumber})`
            : `Bedah Tipe Soal: ${qType ? `${qType.code} · ${qType.title}` : vocabSec.officialName}`,
        detail:
          guide.language === 'ja'
            ? 'Buka modul Pelajaran Kanji/Kosakata untuk menambah 10–15 item baru ke memori SRS Anda.'
            : `Pelajari langkah cepat (${qType?.idealSecPerItem ?? vocabSec.idealSecPerQuestion} dtk/soal) dan tandai minimal ${playbookTargetCount} tipe soal "Dipahami".`,
        estimatedMinutes: scaleMinutes(14, paceMode),
        skillTag: guide.language === 'ja' ? 'vocab' : 'blueprint',
        actionLabel: guide.language === 'ja' ? 'Buka Pelajaran Kanji' : 'Buka Playbook Soal',
        actionTarget:
          guide.language === 'ja'
            ? { kind: 'view', view: 'lesson' }
            : { kind: 'guide', subTab: 'sections', sectionId: vocabSec.id },
        requirement:
          guide.language === 'ja'
            ? {
                kind: 'study-visit',
                label: 'Pelajari item Kanji/Kosakata baru lalu tandai selesai',
              }
            : {
                kind: 'guide-playbooks',
                minItems: playbookTargetCount,
                label: `Tandai minimal ${playbookTargetCount} tipe soal Dipahami di Panduan`,
              },
      },
    ];
    const practiceTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-p1`,
        group: 'practice',
        title: skillTopic
          ? `Latihan Tipe Soal ${skillTopic.code} (Min. ${skillTopic.passMinPct}%)`
          : `Drilling Terfokus: ${qType?.title ?? vocabSec.officialName} (Min. 75%)`,
        detail: skillTopic
          ? `Setelah Materi ${skillTopic.code} selesai, kerjakan Latihan Terarah tipe soal yang sama dan capai nilai minimal ${skillTopic.passMinPct}%.`
          : `Kerjakan sesi latihan komponen sesuai pola ${qType?.code ?? 'seksi inti'} dan capai akurasi minimal 75%.`,
        estimatedMinutes: scaleMinutes(16, paceMode),
        skillTag: 'vocab',
        actionLabel: skillTopic ? 'Kerjakan Latihan Topik' : 'Mulai Drilling',
        actionTarget: skillTopic
          ? { kind: 'topic', topicId: skillTopic.id, initialStage: 'practice' }
          : {
              kind: 'exam-tab',
              tab: 'drilling',
              sectionId: qType?.drillSectionId,
              subTypeId: qType?.drillSubTypeId,
            },
        requirement: skillTopic
          ? {
              kind: 'topic-practice',
              topicId: skillTopic.id,
              minScorePct: skillTopic.passMinPct,
              label: `Wajib lulus Latihan ${skillTopic.code} minimal ${skillTopic.passMinPct}%`,
            }
          : {
              kind: 'drilling-score',
              minScorePct: 75,
              label: 'Wajib lulus Drilling dengan akurasi ≥ 75%',
            },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-p2`,
        group: 'practice',
        title: 'Review SRS Harian (Wajib Jaga Retensi)',
        detail: 'Selesaikan ulasan SRS yang jatuh tempo hari ini agar kosakata/Kanji sebelumnya tidak lupa.',
        estimatedMinutes: scaleMinutes(12, paceMode),
        skillTag: 'srs-review',
        actionLabel: 'Buka Review SRS',
        actionTarget: { kind: 'view', view: reviewView },
        requirement: {
          kind: 'srs-activity',
          minItems: 1,
          label: 'Selesaikan sesi Review SRS hari ini',
        },
      },
    ];
    const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
      (acc, t) => acc + t.estimatedMinutes,
      0
    );
    return {
      dayNumber,
      weekNumber,
      monthNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'study',
      milestoneNote,
      title: `Kosakata/Kanji Inti & Latihan ${skillTopic?.code ?? qType?.code ?? vocabSec.officialName}`,
      objective: `Tuntaskan materi ${skillTopic?.title ?? vocabMod.label}, lulus latihan minimal ${skillTopic?.passMinPct ?? 75}%, dan selesaikan Review SRS.`,
      totalMinutes,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 2 of week: Grammar / Structure / Qawaid Topic Lesson + Targeted Practice + SRS
  if (dayInWeek === 2) {
    const topic = topicForSection(grammarSec, weekNumber + 1);
    const formula = formulaForSection(grammarSec, weekNumber);
    const qType =
      grammarSec.questionTypes[weekNumber % Math.max(1, grammarSec.questionTypes.length)];
    const skillTopic = pickSkillTopicForDay(guide.language, guide.variantId, 'grammar', weekNumber - 1);
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: skillTopic
          ? `Materi Topik ${skillTopic.code}: ${skillTopic.title}`
          : `Materi ${grammarMod.label}: ${topic}`,
        detail: skillTopic
          ? `Pelajari pola inti, pra-kosakata, bedah contoh kalimat & jebakan pada topik ${skillTopic.code}, lalu lulus Cek Pemahaman.`
          : `Pahami aturan struktur, sambungan bentuk, dan contoh kontras: "${formula}".`,
        estimatedMinutes: scaleMinutes(skillTopic?.estimatedMinutes ?? 20, paceMode),
        skillTag: 'grammar',
        actionLabel: skillTopic ? 'Pelajari Materi Grammar' : 'Buka Modul Grammar',
        actionTarget: skillTopic
          ? { kind: 'topic', topicId: skillTopic.id, initialStage: 'concept' }
          : { kind: 'view', view: grammarMod.view },
        requirement: skillTopic
          ? {
              kind: 'topic-lesson',
              topicId: skillTopic.id,
              label: `Selesaikan Materi & Cek Pemahaman (${skillTopic.code})`,
            }
          : {
              kind: 'study-visit',
              label: 'Buka & pelajari modul Grammar lalu tandai selesai',
            },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title: `Bedah Pola Jebakan: ${qType ? `${qType.code} · ${qType.title}` : grammarSec.officialName}`,
        detail: `Pelajari langkah identifikasi pola dan tandai minimal ${playbookTargetCount} tipe soal Dipahami.`,
        estimatedMinutes: scaleMinutes(12, paceMode),
        skillTag: 'blueprint',
        actionLabel: 'Lihat Panduan Seksi',
        actionTarget: { kind: 'guide', subTab: 'sections', sectionId: grammarSec.id },
        requirement: {
          kind: 'guide-playbooks',
          minItems: playbookTargetCount,
          label: `Tandai minimal ${playbookTargetCount} tipe soal Dipahami`,
        },
      },
    ];
    const practiceTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-p1`,
        group: 'practice',
        title: skillTopic
          ? `Latihan Tipe Soal ${skillTopic.code} (Min. ${skillTopic.passMinPct}%)`
          : `Drilling Grammar & Struktur (Min. 75%)`,
        detail: skillTopic
          ? `Kerjakan latihan khusus tipe soal ${skillTopic.code} setelah materi selesai dengan target minimal ${skillTopic.passMinPct}%.`
          : `Latih kecepatan identifikasi pola tata bahasa dengan target akurasi minimal 75%.`,
        estimatedMinutes: scaleMinutes(16, paceMode),
        skillTag: 'grammar',
        actionLabel: skillTopic ? 'Kerjakan Latihan Grammar' : 'Mulai Drilling Grammar',
        actionTarget: skillTopic
          ? { kind: 'topic', topicId: skillTopic.id, initialStage: 'practice' }
          : {
              kind: 'exam-tab',
              tab: 'drilling',
              sectionId: qType?.drillSectionId,
              subTypeId: qType?.drillSubTypeId,
            },
        requirement: skillTopic
          ? {
              kind: 'topic-practice',
              topicId: skillTopic.id,
              minScorePct: skillTopic.passMinPct,
              label: `Wajib lulus Latihan ${skillTopic.code} minimal ${skillTopic.passMinPct}%`,
            }
          : {
              kind: 'drilling-score',
              minScorePct: 75,
              label: 'Wajib lulus Drilling Grammar minimal 75%',
            },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-p2`,
        group: 'practice',
        title: 'Review SRS Harian (Kosakata & Pola Kalimat)',
        detail: 'Jaga konsistensi memori jangka panjang dengan menuntaskan antrean Review SRS hari ini.',
        estimatedMinutes: scaleMinutes(12, paceMode),
        skillTag: 'srs-review',
        actionLabel: 'Buka Review SRS',
        actionTarget: { kind: 'view', view: reviewView },
        requirement: {
          kind: 'srs-activity',
          minItems: 1,
          label: 'Selesaikan sesi Review SRS hari ini',
        },
      },
    ];
    const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
      (acc, t) => acc + t.estimatedMinutes,
      0
    );
    return {
      dayNumber,
      weekNumber,
      monthNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'study',
      milestoneNote,
      title: `Tata Bahasa, Bedah Kalimat & Latihan ${skillTopic?.code ?? qType?.code ?? 'Struktur'}`,
      objective: `Kuasai materi ${skillTopic?.title ?? grammarMod.label}, lulus latihan minimal ${skillTopic?.passMinPct ?? 75}%, dan jaga Review SRS.`,
      totalMinutes,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 3 of week: Reading / Dokkai / Qira'ah with Pre-Vocab + Click-Word Glossary + Sentence Breakdown
  if (dayInWeek === 3) {
    const topic = topicForSection(readingSec, weekNumber);
    const qType =
      readingSec.questionTypes[(weekNumber - 1) % Math.max(1, readingSec.questionTypes.length)];
    const skillTopic = pickSkillTopicForDay(guide.language, guide.variantId, 'reading', weekNumber - 1);
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: skillTopic
          ? `Materi Reading ${skillTopic.code}: ${skillTopic.title}`
          : `Materi ${readingMod.label}: ${topic}`,
        detail: skillTopic
          ? `Pelajari Bekal Pra-Kosakata, klik kata sulit pada wacana contoh, gunakan Bedah Arti Per Kalimat, lalu lulus Cek Pemahaman.`
          : `Latih pemahaman arti penuh wacana, scanning kata kunci, dan membedakan ide pokok vs detail jebakan.`,
        estimatedMinutes: scaleMinutes(skillTopic?.estimatedMinutes ?? 22, paceMode),
        skillTag: 'reading',
        actionLabel: skillTopic ? 'Pelajari Materi Reading' : 'Buka Modul Reading',
        actionTarget: skillTopic
          ? { kind: 'topic', topicId: skillTopic.id, initialStage: 'concept' }
          : { kind: 'view', view: readingMod.view },
        requirement: skillTopic
          ? {
              kind: 'topic-lesson',
              topicId: skillTopic.id,
              label: `Selesaikan Materi & Cek Pemahaman (${skillTopic.code})`,
            }
          : {
              kind: 'study-visit',
              label: 'Pelajari wacana Reading lalu tandai selesai',
            },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title: `Strategi Tipe Soal: ${qType ? `${qType.code} · ${qType.title}` : readingSec.officialName}`,
        detail: `Tinjau contoh soal reading dan tandai minimal ${playbookTargetCount} tipe soal sebagai "Dipahami".`,
        estimatedMinutes: scaleMinutes(10, paceMode),
        skillTag: 'blueprint',
        actionLabel: 'Buka Panduan Reading',
        actionTarget: { kind: 'guide', subTab: 'sections', sectionId: readingSec.id },
        requirement: {
          kind: 'guide-playbooks',
          minItems: playbookTargetCount,
          label: `Tandai minimal ${playbookTargetCount} tipe soal Dipahami`,
        },
      },
    ];
    const practiceTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-p1`,
        group: 'practice',
        title: skillTopic
          ? `Latihan Wacana ${skillTopic.code} (Min. ${skillTopic.passMinPct}%)`
          : `Drilling Wacana ${readingSec.officialName} (Min. 75%)`,
        detail: skillTopic
          ? `Kerjakan latihan wacana ${skillTopic.code}, cek Bedah Arti Per Kalimat sesudah selesai, dan capai nilai minimal ${skillTopic.passMinPct}%.`
          : `Kerjakan set wacana dengan disiplin waktu ${readingSec.idealSecPerQuestion} detik/soal dan capai akurasi minimal 75%.`,
        estimatedMinutes: scaleMinutes(18, paceMode),
        skillTag: 'reading',
        actionLabel: skillTopic ? 'Kerjakan Latihan Reading' : 'Mulai Drilling Reading',
        actionTarget: skillTopic
          ? { kind: 'topic', topicId: skillTopic.id, initialStage: 'practice' }
          : {
              kind: 'exam-tab',
              tab: 'drilling',
              sectionId: qType?.drillSectionId,
              subTypeId: qType?.drillSubTypeId,
            },
        requirement: skillTopic
          ? {
              kind: 'topic-practice',
              topicId: skillTopic.id,
              minScorePct: skillTopic.passMinPct,
              label: `Wajib lulus Latihan ${skillTopic.code} minimal ${skillTopic.passMinPct}%`,
            }
          : {
              kind: 'drilling-score',
              minScorePct: 75,
              label: 'Wajib lulus Drilling Reading minimal 75%',
            },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-p2`,
        group: 'practice',
        title: 'Review SRS Harian (Kunci Kosakata Bacaan)',
        detail: 'Selesaikan sesi Review SRS hari ini agar kata baru dari bacaan tersimpan kuat.',
        estimatedMinutes: scaleMinutes(10, paceMode),
        skillTag: 'srs-review',
        actionLabel: 'Buka Review SRS',
        actionTarget: { kind: 'view', view: reviewView },
        requirement: {
          kind: 'srs-activity',
          minItems: 1,
          label: 'Selesaikan sesi Review SRS hari ini',
        },
      },
    ];
    const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
      (acc, t) => acc + t.estimatedMinutes,
      0
    );
    return {
      dayNumber,
      weekNumber,
      monthNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'practice',
      milestoneNote,
      title: `Reading Terpandu (${skillTopic?.code ?? readingSec.officialName}) & Bedah Makna Wacana`,
      objective: `Pahami makna penuh wacana ${skillTopic?.title ?? readingSec.officialName} melalui pra-kosakata & bedah kalimat, lalu lulus latihan minimal ${skillTopic?.passMinPct ?? 75}%.`,
      totalMinutes,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 4 of week: Listening / Choukai / Istima' with Pre-Vocab + Transcript Glossary + Sentence Breakdown
  if (dayInWeek === 4) {
    const topic = topicForSection(listeningSec, weekNumber);
    const qType =
      listeningSec.questionTypes[(weekNumber - 1) % Math.max(1, listeningSec.questionTypes.length)];
    const skillTopic = pickSkillTopicForDay(guide.language, guide.variantId, 'listening', weekNumber - 1);
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: skillTopic
          ? `Materi Listening ${skillTopic.code}: ${skillTopic.title}`
          : `Materi ${listeningMod.label}: ${topic}`,
        detail: skillTopic
          ? `Pelajari Pra-Kosakata Audio, putar dialog neural, klik kata sulit pada transkrip bedah, dan lulus Cek Pemahaman.`
          : `Latih telinga menangkap inti pembicara, intonasi revisi, dan arti penuh percakapan pada audio satu kali putar.`,
        estimatedMinutes: scaleMinutes(skillTopic?.estimatedMinutes ?? 20, paceMode),
        skillTag: 'listening',
        actionLabel: skillTopic ? 'Pelajari Materi Listening' : 'Buka Modul Listening',
        actionTarget: skillTopic
          ? { kind: 'topic', topicId: skillTopic.id, initialStage: 'concept' }
          : { kind: 'view', view: listeningMod.view },
        requirement: skillTopic
          ? {
              kind: 'topic-lesson',
              topicId: skillTopic.id,
              label: `Selesaikan Materi & Cek Pemahaman (${skillTopic.code})`,
            }
          : {
              kind: 'study-visit',
              label: 'Pelajari modul Listening lalu tandai selesai',
            },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title: `Playbook Audio: ${qType ? `${qType.code} · ${qType.title}` : listeningSec.officialName}`,
        detail: `Pelajari pola jebakan audio dan tandai minimal ${playbookTargetCount} tipe soal Dipahami.`,
        estimatedMinutes: scaleMinutes(10, paceMode),
        skillTag: 'blueprint',
        actionLabel: 'Buka Panduan Listening',
        actionTarget: { kind: 'guide', subTab: 'sections', sectionId: listeningSec.id },
        requirement: {
          kind: 'guide-playbooks',
          minItems: playbookTargetCount,
          label: `Tandai minimal ${playbookTargetCount} tipe soal Dipahami`,
        },
      },
    ];
    const practiceTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-p1`,
        group: 'practice',
        title: skillTopic
          ? `Latihan Audio ${skillTopic.code} (Min. ${skillTopic.passMinPct}%)`
          : `Drilling Audio ${listeningSec.officialName} (Min. 75%)`,
        detail: skillTopic
          ? `Putar audio neural multi-pembicara ${skillTopic.code}, raih minimal ${skillTopic.passMinPct}%, lalu bedah transkripnya.`
          : 'Latih konsentrasi penuh layaknya ruang ujian: dengarkan 1x, pilih jawaban, dan capai akurasi minimal 75%.',
        estimatedMinutes: scaleMinutes(18, paceMode),
        skillTag: 'listening',
        actionLabel: skillTopic ? 'Kerjakan Latihan Audio' : 'Mulai Drilling Listening',
        actionTarget: skillTopic
          ? { kind: 'topic', topicId: skillTopic.id, initialStage: 'practice' }
          : {
              kind: 'exam-tab',
              tab: 'drilling',
              sectionId: qType?.drillSectionId,
              subTypeId: qType?.drillSubTypeId,
            },
        requirement: skillTopic
          ? {
              kind: 'topic-practice',
              topicId: skillTopic.id,
              minScorePct: skillTopic.passMinPct,
              label: `Wajib lulus Latihan Audio ${skillTopic.code} minimal ${skillTopic.passMinPct}%`,
            }
          : {
              kind: 'drilling-score',
              minScorePct: 75,
              label: 'Wajib lulus Drilling Listening minimal 75%',
            },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-p2`,
        group: 'practice',
        title: 'Review SRS Harian (Kosakata Percakapan)',
        detail: 'Tuntaskan antrean Review SRS agar ekspresi lisan yang baru didengar melekat kuat.',
        estimatedMinutes: scaleMinutes(10, paceMode),
        skillTag: 'srs-review',
        actionLabel: 'Buka Review SRS',
        actionTarget: { kind: 'view', view: reviewView },
        requirement: {
          kind: 'srs-activity',
          minItems: 1,
          label: 'Selesaikan sesi Review SRS hari ini',
        },
      },
    ];
    const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
      (acc, t) => acc + t.estimatedMinutes,
      0
    );
    return {
      dayNumber,
      weekNumber,
      monthNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'practice',
      milestoneNote,
      title: `Listening Terpandu (${skillTopic?.code ?? listeningSec.officialName}) & Bedah Transkrip`,
      objective: `Pahami penuh percakapan audio ${skillTopic?.title ?? listeningSec.officialName} dan lulus latihan minimal ${skillTopic?.passMinPct ?? 75}%.`,
      totalMinutes,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 5 of week: Production (Writing/Speaking Topic) OR Intensive Pacing & Weakness Drilling
  const targetQt = qtEntry.qType;
  const targetSec = prodMod.hasProductiveExam ? prodSec : qtEntry.section;
  const studioTopic = pickSkillTopicForDay(guide.language, guide.variantId, 'studio', weekNumber - 1);
  const studyTasks: DailyStudyTask[] = prodMod.hasProductiveExam
    ? [
        {
          id: `${guide.variantId}-d${dayNumber}-s1`,
          group: 'study',
          title: studioTopic
            ? `Materi Topik ${studioTopic.code}: ${studioTopic.title}`
            : `Bedah Rubrik & Kerangka ${prodSec.officialName}`,
          detail: studioTopic
            ? `Pelajari kerangka esai/speaking, contoh model beranotasi, dan lulus Cek Pemahaman (${studioTopic.code}).`
            : `Pelajari struktur respons standar: "${formulaForSection(prodSec, weekNumber)}" dan rubrik penilaian resmi.`,
          estimatedMinutes: scaleMinutes(studioTopic?.estimatedMinutes ?? 18, paceMode),
          skillTag: prodMod.skillTag,
          actionLabel: studioTopic ? 'Pelajari Materi Studio' : 'Buka Panduan Rubrik',
          actionTarget: studioTopic
            ? { kind: 'topic', topicId: studioTopic.id, initialStage: 'concept' }
            : { kind: 'guide', subTab: 'sections', sectionId: prodSec.id },
          requirement: studioTopic
            ? {
                kind: 'topic-lesson',
                topicId: studioTopic.id,
                label: `Selesaikan Materi & Cek Pemahaman (${studioTopic.code})`,
              }
            : {
                kind: 'guide-playbooks',
                minItems: playbookTargetCount,
                label: `Tandai minimal ${playbookTargetCount} tipe soal Dipahami`,
              },
        },
        {
          id: `${guide.variantId}-d${dayNumber}-s2`,
          group: 'study',
          title: 'Rancang Strategi Pacing & Alokasi Waktu Menulis/Bicara',
          detail:
            'Simulasikan batas waktu perencanaan, eksekusi, dan proofreading 2 menit terakhir di Simulator Pacing.',
          estimatedMinutes: scaleMinutes(10, paceMode),
          skillTag: 'pacing',
          actionLabel: 'Buka Simulator Pacing',
          actionTarget: { kind: 'guide', subTab: 'pacing' },
          requirement: {
            kind: 'study-visit',
            label: 'Buka Simulator Pacing lalu tandai selesai',
          },
        },
      ]
    : [
        {
          id: `${guide.variantId}-d${dayNumber}-s1`,
          group: 'study',
          title: `Pendalaman Khusus: ${targetQt.code} · ${targetQt.title}`,
          detail: `Bedah tuntas tipe soal yang paling sering menguras waktu pada seksi ${targetSec.officialName}.`,
          estimatedMinutes: scaleMinutes(14, paceMode),
          skillTag: 'blueprint',
          actionLabel: 'Buka Playbook Tipe Soal',
          actionTarget: { kind: 'guide', subTab: 'sections', sectionId: targetSec.id },
          requirement: {
            kind: 'guide-playbooks',
            minItems: playbookTargetCount,
            label: `Tandai minimal ${playbookTargetCount} tipe soal Dipahami`,
          },
        },
        {
          id: `${guide.variantId}-d${dayNumber}-s2`,
          group: 'study',
          title: studioTopic
            ? `Materi Aktif ${studioTopic.code}: ${studioTopic.title}`
            : `Latihan Aktif: ${prodMod.label}`,
          detail: studioTopic
            ? `Kuasai kerangka produksi aktif pada topik ${studioTopic.code} lalu lulus Cek Pemahaman.`
            : 'Perkuat daya ingat aktif melalui latihan menulis Kanji/pengucapan atau konteks kalimat.',
          estimatedMinutes: scaleMinutes(studioTopic?.estimatedMinutes ?? 16, paceMode),
          skillTag: prodMod.skillTag,
          actionLabel: studioTopic ? 'Pelajari Materi Aktif' : 'Buka Modul Aktif',
          actionTarget: studioTopic
            ? { kind: 'topic', topicId: studioTopic.id, initialStage: 'concept' }
            : { kind: 'view', view: prodMod.view },
          requirement: studioTopic
            ? {
                kind: 'topic-lesson',
                topicId: studioTopic.id,
                label: `Selesaikan Materi & Cek Pemahaman (${studioTopic.code})`,
              }
            : {
                kind: 'study-visit',
                label: 'Pelajari modul aktif lalu tandai selesai',
              },
        },
      ];

  const practiceTasks: DailyStudyTask[] = prodMod.hasProductiveExam
    ? [
        {
          id: `${guide.variantId}-d${dayNumber}-p1`,
          group: 'practice',
          title: studioTopic
            ? `Latihan Diagnostik ${studioTopic.code} (Min. ${studioTopic.passMinPct}%)`
            : `Praktik Produksi di ${prodMod.label}`,
          detail: studioTopic
            ? `Uji penguasaan kerangka & rubrik ${studioTopic.title} minimal ${studioTopic.passMinPct}%, lalu lanjut praktik penuh di Studio.`
            : 'Selesaikan 1 tugas Writing atau Speaking berbatas waktu beserta penilaian rubrik di Studio AI.',
          estimatedMinutes: scaleMinutes(22, paceMode),
          skillTag: prodMod.skillTag,
          actionLabel: studioTopic ? 'Kerjakan Latihan Studio' : 'Buka Studio AI',
          actionTarget: studioTopic
            ? { kind: 'topic', topicId: studioTopic.id, initialStage: 'practice' }
            : { kind: 'view', view: prodMod.view },
          requirement: studioTopic
            ? {
                kind: 'topic-practice',
                topicId: studioTopic.id,
                minScorePct: studioTopic.passMinPct,
                label: `Wajib lulus Latihan ${studioTopic.code} minimal ${studioTopic.passMinPct}%`,
              }
            : {
                kind: 'studio-activity',
                minItems: 1,
                label: 'Wajib selesaikan 1 sesi Studio Writing/Speaking',
              },
        },
        {
          id: `${guide.variantId}-d${dayNumber}-p2`,
          group: 'practice',
          title: 'Review SRS Harian (Kosakata Aktif)',
          detail: 'Selesaikan antrean Review SRS hari ini untuk memperkaya diksi menulis & berbicara.',
          estimatedMinutes: scaleMinutes(10, paceMode),
          skillTag: 'srs-review',
          actionLabel: 'Buka Review SRS',
          actionTarget: { kind: 'view', view: reviewView },
          requirement: {
            kind: 'srs-activity',
            minItems: 1,
            label: 'Selesaikan sesi Review SRS hari ini',
          },
        },
      ]
    : [
        {
          id: `${guide.variantId}-d${dayNumber}-p1`,
          group: 'practice',
          title: `Drilling Kecepatan (${targetSec.officialName} · Min. 75%)`,
          detail: `Kerjakan sesi drilling dengan target ≤ ${targetQt.idealSecPerItem} detik/soal dan akurasi minimal 75%.`,
          estimatedMinutes: scaleMinutes(18, paceMode),
          skillTag: targetSec.skillCategories[0] ?? 'grammar',
          actionLabel: 'Mulai Drilling Kecepatan',
          actionTarget: {
            kind: 'exam-tab',
            tab: 'drilling',
            sectionId: targetQt.drillSectionId,
            subTypeId: targetQt.drillSubTypeId,
          },
          requirement: {
            kind: 'drilling-score',
            minScorePct: 75,
            label: 'Wajib lulus Drilling dengan akurasi ≥ 75%',
          },
        },
        {
          id: `${guide.variantId}-d${dayNumber}-p2`,
          group: 'practice',
          title: 'Review SRS Harian',
          detail: 'Tuntaskan antrean Review SRS hari ini sebelum evaluasi mingguan besok.',
          estimatedMinutes: scaleMinutes(12, paceMode),
          skillTag: 'srs-review',
          actionLabel: 'Buka Review SRS',
          actionTarget: { kind: 'view', view: reviewView },
          requirement: {
            kind: 'srs-activity',
            minItems: 1,
            label: 'Selesaikan sesi Review SRS hari ini',
          },
        },
      ];

  const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
    (acc, t) => acc + t.estimatedMinutes,
    0
  );

  return {
    dayNumber,
    weekNumber,
    monthNumber,
    phaseNumber: phase.phase,
    phaseTitle: phase.title,
    dayKind: 'practice',
    milestoneNote,
    title: prodMod.hasProductiveExam
      ? `Praktik ${prodSec.officialName} & Kalibrasi Pacing`
      : `Drilling Kecepatan ${targetQt.code} & Perbaikan Titik Lemah`,
    objective: prodMod.hasProductiveExam
      ? 'Melatih output aktif menulis/berbicara sesuai rubrik penilaian penguji resmi.'
      : 'Menutup kelemahan spesifik per tipe soal dan mencapai akurasi Drilling ≥ 75%.',
    totalMinutes,
    studyTasks,
    practiceTasks,
  };
}

const PLAN_CACHE: Record<string, DailyStudyPlan> = {};

export function getDailyStudyPlan(
  variantId: ExamVariantId,
  paceMode: DailyPaceMode = 'normal'
): DailyStudyPlan {
  const cacheKey = `${variantId}:${paceMode}`;
  const cached = PLAN_CACHE[cacheKey];
  if (cached) return cached;

  const guide = getExamGuideBlueprint(variantId);
  const standardTotalDays = DAILY_PROGRAM_DAYS_MAP[variantId] ?? 180;
  const totalDays = Math.max(
    45,
    Math.round(standardTotalDays * PACE_CONFIG[paceMode].dayMultiplier)
  );
  const phases = buildPhases(guide, totalDays, paceMode);
  const allQuestionTypes = getAllQuestionTypes(guide);

  const days: DailyStudyDay[] = [];
  for (let dayNum = 1; dayNum <= totalDays; dayNum += 1) {
    const phase = getPhaseForDay(phases, dayNum);
    if (dayNum === 1) {
      days.push(createDayOne(guide, phase, paceMode));
    } else if (phase.phase === 0) {
      days.push(buildPhaseZeroDay(guide, dayNum, totalDays, phase, paceMode));
    } else if (dayNum >= totalDays - 1) {
      days.push(createFinalPrepDay(guide, dayNum, totalDays, phase, paceMode));
    } else {
      days.push(buildRegularDay(guide, dayNum, totalDays, phase, allQuestionTypes, paceMode));
    }
  }

  const avgMinutesPerDay = Math.round(
    days.reduce((acc, d) => acc + d.totalMinutes, 0) / Math.max(1, days.length)
  );

  const plan: DailyStudyPlan = {
    variantId,
    language: guide.language,
    paceMode,
    standardTotalDays,
    totalDays,
    totalMonthsLabel: formatTotalMonthsLabel(totalDays),
    avgMinutesPerDay,
    phases,
    days,
  };

  PLAN_CACHE[cacheKey] = plan;
  return plan;
}

export interface DailyPlanComputedStats {
  activeDay: number;
  completedDaysCount: number;
  totalDays: number;
  completionPct: number;
  remainingDays: number;
  daysUntilExam: number | null;
  recommendedPace: DailyPaceMode;
  isWaitingForTomorrow: boolean;
  unlocksTomorrowAtMs: number | null;
  countdownLabel: string | null;
}

export function getNextLocalMidnightMs(nowTs: number): number {
  const d = new Date(nowTs);
  d.setHours(24, 0, 0, 0);
  return d.getTime();
}

export function formatCountdownToUnlock(nowTs: number, targetMs: number): string {
  const diffMs = Math.max(0, targetMs - nowTs);
  const totalMin = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours > 0) return `${hours} jam ${mins} menit lagi · Besok 00:00`;
  return `${Math.max(1, mins)} menit lagi · Besok 00:00`;
}

function parseLocalDateMs(dateStr: string): number | null {
  const parsed = new Date(`${dateStr}T00:00:00`).getTime();
  return Number.isNaN(parsed) ? null : parsed;
}

function formatDateYmd(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function diffCalendarDays(fromDateStr: string, toDateStr: string): number {
  const fromMs = parseLocalDateMs(fromDateStr);
  const toMs = parseLocalDateMs(toDateStr);
  if (fromMs === null || toMs === null) return 0;
  return Math.round((toMs - fromMs) / (24 * 60 * 60 * 1000));
}

export interface LiveVocabSrsCounts {
  startedCount: number;
  masteredCount: number;
  dueCount: number;
  dueDoneToday: number;
  newDoneToday: number;
}

export function computeVocabDailyCounts(
  state: UserState,
  language: SupportedLanguageId,
  nowTs: number = Date.now()
): LiveVocabSrsCounts {
  const todayStartMs = getLocalStartOfDayMs(nowTs);
  let startedCount = 0;
  let masteredCount = 0;
  let dueCount = 0;
  let dueDoneToday = 0;
  let newDoneToday = 0;
  const vacation = Boolean(state.settings.vacationMode);

  if (language === 'ja') {
    for (const p of Object.values(state.progress ?? {})) {
      const stage = p.srsStage ?? 0;
      if (stage >= 1) startedCount += 1;
      if (stage >= 5) masteredCount += 1;
      if (
        !vacation &&
        stage >= 1 &&
        stage <= 8 &&
        p.nextReviewAt !== null &&
        p.nextReviewAt <= nowTs
      ) {
        dueCount += 1;
      }
      if (p.startedAt !== null && p.startedAt >= todayStartMs) {
        newDoneToday += 1;
      }
      if (p.lastReviewedAt !== null && p.lastReviewedAt >= todayStartMs) {
        dueDoneToday += 1;
      }
    }
    for (const k of Object.values(state.kanaVocabProgress ?? {})) {
      if (k.srsStage >= 1) startedCount += 1;
      if (k.srsStage >= 5) masteredCount += 1;
      if (
        !vacation &&
        k.srsStage >= 1 &&
        k.srsStage <= 8 &&
        k.nextReviewAt !== null &&
        k.nextReviewAt <= nowTs
      ) {
        dueCount += 1;
      }
      if (k.startedAt !== null && k.startedAt >= todayStartMs) {
        newDoneToday += 1;
      }
      if (k.lastReviewedAt !== null && k.lastReviewedAt >= todayStartMs) {
        dueDoneToday += 1;
      }
    }
  } else {
    for (const v of Object.values(state.langSrsProgress ?? {})) {
      if (v.lang !== language || v.kind !== 'vocab') continue;
      if (v.srsStage >= 1) startedCount += 1;
      if (v.srsStage >= 5) masteredCount += 1;
      if (
        !vacation &&
        v.srsStage >= 1 &&
        v.srsStage <= 8 &&
        v.nextReviewAt !== null &&
        v.nextReviewAt <= nowTs
      ) {
        dueCount += 1;
      }
      if (v.startedAt !== null && v.startedAt >= todayStartMs) {
        newDoneToday += 1;
      }
      if (v.lastReviewedAt !== null && v.lastReviewedAt >= todayStartMs) {
        dueDoneToday += 1;
      }
    }
  }

  return {
    startedCount,
    masteredCount,
    dueCount,
    dueDoneToday,
    newDoneToday,
  };
}

export function computeDailyVocabQuota(params: {
  state: UserState;
  plan: DailyStudyPlan;
  targetMinutesPerDay: number;
  remainingEffectiveDays: number;
  nowTs?: number;
}): DailyVocabQuotaSnapshot {
  const { state, plan, targetMinutesPerDay, remainingEffectiveDays, nowTs = Date.now() } = params;
  const metrics = EXAM_TARGET_METRICS[plan.variantId];
  const live = computeVocabDailyCounts(state, plan.language, nowTs);
  const progress = state.dailyPlanProgress?.[plan.variantId];

  // Allocate ~32% of daily study budget to vocabulary SRS (clamped cleanly 12–45 min)
  const vocabMinutesBudget = Math.max(12, Math.min(45, Math.round(targetMinutesPerDay * 0.32)));
  // Review ceiling prevents post-absence burnout (~2.2 cards/min active pace)
  const reviewCeiling = Math.max(15, Math.min(60, Math.floor(vocabMinutesBudget * 2.2)));
  const dueQuotaToday = Math.min(live.dueCount, reviewCeiling);

  // Recovery Mode kicks in if SRS backlog exceeds 1.4x daily ceiling
  const recoveryModeActive = live.dueCount > Math.round(reviewCeiling * 1.4);

  const remainingVocab = Math.max(0, metrics.vocabGoal - live.startedCount);
  // Reserve final mock phase (~16% of remaining days) so new words finish BEFORE final full mocks
  const remainingMaterialDays = Math.max(
    1,
    Math.round(remainingEffectiveDays * 0.84)
  );
  const rawNewPerDay = Math.ceil(remainingVocab / remainingMaterialDays);
  const safeNewCap =
    targetMinutesPerDay >= 110
      ? 35
      : targetMinutesPerDay >= 75
      ? 25
      : targetMinutesPerDay >= 50
      ? 18
      : 12;

  let newQuotaToday = 0;
  if (remainingVocab > 0) {
    if (recoveryModeActive) {
      newQuotaToday = Math.max(3, Math.min(safeNewCap, Math.ceil(rawNewPerDay * 0.5)));
    } else {
      newQuotaToday = Math.max(5, Math.min(safeNewCap, rawNewPerDay));
    }
  }

  // Estimate realistic minutes needed for today's mixed vocabulary session
  const estimatedMinutes = Math.max(
    5,
    Math.min(
      55,
      Math.round(dueQuotaToday * 0.42 + newQuotaToday * 0.85)
    )
  );

  // Compare actual vocab progress ratio vs ideal linear progress ratio based on active day
  const activeDay = Math.min(plan.totalDays, Math.max(1, progress?.activeDay ?? 1));
  const actualRatio = Math.min(1, live.startedCount / Math.max(1, metrics.vocabGoal));
  const idealRatio = Math.min(1, activeDay / Math.max(1, plan.totalDays));
  const onTrackDeltaPct = Math.round((actualRatio - idealRatio) * 100);
  const progressPct = Math.round(actualRatio * 100);
  const isQuotaMet = live.dueDoneToday >= dueQuotaToday && live.newDoneToday >= newQuotaToday;

  return {
    language: plan.language,
    variantId: plan.variantId,
    vocabGoal: metrics.vocabGoal,
    vocabUnitLabel: metrics.vocabUnitLabel,
    startedCount: live.startedCount,
    masteredCount: live.masteredCount,
    dueCount: live.dueCount,
    dueQuotaToday,
    dueDoneToday: live.dueDoneToday,
    newQuotaToday,
    newDoneToday: live.newDoneToday,
    recoveryModeActive,
    estimatedMinutes,
    onTrackDeltaPct,
    isQuotaMet,
    progressPct,
    remainingVocab,
  };
}

export function computeAdaptiveScheduleSnapshot(params: {
  state: UserState;
  plan: DailyStudyPlan;
  progress?: DailyPlanUserProgress;
  nowTs?: number;
}): AdaptiveScheduleSnapshot {
  const { state, plan, progress, nowTs = Date.now() } = params;
  const todayStr = getTodayDateStr(nowTs);
  const completedSet = new Set(
    (progress?.completedDays ?? []).filter((d) => d >= 1 && d <= plan.totalDays)
  );
  const remainingPlanDays = Math.max(0, plan.totalDays - completedSet.size);
  const standardTotalDays = plan.standardTotalDays;
  const standardMinutesPerDay = 60;

  let daysUntilExam: number | null = null;
  const targetExamDate = progress?.targetExamDate ?? null;
  if (targetExamDate) {
    const targetMs = parseLocalDateMs(targetExamDate);
    if (targetMs !== null) {
      const today = new Date(nowTs);
      today.setHours(0, 0, 0, 0);
      daysUntilExam = Math.ceil((targetMs - today.getTime()) / (24 * 60 * 60 * 1000));
    }
  }

  // Detect missed calendar days since last active/completed interaction
  const referenceDate =
    progress?.lastActiveDate && progress.lastActiveDate !== 'placement-skip'
      ? progress.lastActiveDate
      : progress?.lastCompletedDayDate && progress.lastCompletedDayDate !== 'placement-skip'
      ? progress.lastCompletedDayDate
      : null;

  let missedDaysCount = 0;
  if (referenceDate) {
    const gapDays = diffCalendarDays(referenceDate, todayStr);
    // Gap of 0 = today, 1 = yesterday (consecutive, 0 missed), >= 2 means missed (gap - 1) days
    missedDaysCount = Math.max(0, gapDays - 1);
  }

  // Standard remaining workload in minutes based on remaining standard curriculum days
  const completionRatio = completedSet.size / Math.max(1, plan.totalDays);
  const remainingStandardDays = Math.max(1, Math.round(standardTotalDays * (1 - completionRatio)));
  const remainingTotalMinutes = remainingStandardDays * standardMinutesPerDay;

  let rawRequiredMinutesPerDay = plan.avgMinutesPerDay;
  let targetMinutesPerDay = plan.avgMinutesPerDay;
  let effectiveTotalDays = plan.totalDays;
  let feasibility: ScheduleFeasibilityStatus = 'no-date';
  let feasibilityLabel = 'Belum Atur Tanggal';
  let feasibilityHint = 'Pilih target tanggal ujian agar beban menit & kosakata harian dihitung otomatis.';

  if (daysUntilExam !== null) {
    if (daysUntilExam <= 0) {
      feasibility = 'exam-passed';
      feasibilityLabel = daysUntilExam === 0 ? 'Hari Ujian Tiba' : 'Tanggal Lewat';
      feasibilityHint =
        daysUntilExam === 0
          ? 'Fokus tenang, tinjau catatan jebakan HOTS inti, dan jaga stamina.'
          : 'Perbarui target tanggal ujian berikutnya agar jadwal adaptif aktif kembali.';
      rawRequiredMinutesPerDay = 45;
      targetMinutesPerDay = 45;
      effectiveTotalDays = Math.max(1, completedSet.size + 1);
    } else {
      rawRequiredMinutesPerDay = Math.ceil(remainingTotalMinutes / Math.max(1, daysUntilExam));
      targetMinutesPerDay = Math.max(25, Math.min(150, rawRequiredMinutesPerDay));
      effectiveTotalDays = Math.max(completedSet.size + 1, completedSet.size + daysUntilExam);

      if (rawRequiredMinutesPerDay > 150) {
        feasibility = 'overload';
        feasibilityLabel = 'Perlu Penyesuaian Tanggal';
        feasibilityHint = `Untuk menuntaskan seluruh materi dari progres saat ini dalam ${daysUntilExam} hari dibutuhkan ~${rawRequiredMinutesPerDay} mnt/hari. Kami batasi aman 150 mnt/hari (fokus High-Yield) atau geser tanggal ujian.`;
      } else if (rawRequiredMinutesPerDay > 105) {
        feasibility = 'tight';
        feasibilityLabel = 'Jadwal Padat';
        feasibilityHint = `Beban disesuaikan ke ~${targetMinutesPerDay} mnt/hari agar selesai sebelum H-0 tanpa mengorbankan simulasi penuh.`;
      } else {
        feasibility = 'on-track';
        feasibilityLabel = 'Sesuai Jadwal';
        feasibilityHint = `Target realistis ~${targetMinutesPerDay} mnt/hari hingga ${targetExamDate}.`;
      }
    }
  }

  // Protected phase allocation proportional to remaining days (Phase 4 full mocks protected!)
  const remainingWindow = daysUntilExam !== null && daysUntilExam > 0 ? daysUntilExam : remainingPlanDays;
  const phaseAllocations = plan.phases.map((p) => {
    const baseLen = Math.max(1, p.dayEnd - p.dayStart + 1);
    const ratio = baseLen / Math.max(1, plan.totalDays);
    let allocated = Math.max(1, Math.round(remainingWindow * ratio));
    if (p.phase === 4) {
      allocated = Math.max(
        Math.min(3, remainingWindow),
        Math.min(14, Math.round(remainingWindow * 0.16))
      );
    }
    return { phase: p.phase, title: p.title, days: allocated };
  });

  // Compute recommended realistic exam date at ~60 min/day
  const recommendedExamDateStr = formatDateYmd(
    nowTs + Math.max(30, remainingStandardDays) * 24 * 60 * 60 * 1000
  );

  // Determine whether user is behind schedule & eligible for +1 verified catch-up day today
  const daysBehindCount =
    daysUntilExam !== null && daysUntilExam > 0
      ? Math.max(0, remainingPlanDays - daysUntilExam)
      : missedDaysCount;
  const isBehindSchedule = missedDaysCount > 0 || (daysUntilExam !== null && daysUntilExam > 0 && daysUntilExam < remainingPlanDays);
  const extraUsedToday = progress?.extraDaysCompletedByDate?.[todayStr] ?? 0;
  const catchUpUsedToday = extraUsedToday >= 1;
  const canUseCatchUpToday = isBehindSchedule && !catchUpUsedToday && remainingPlanDays > 0;

  const vocabQuota = computeDailyVocabQuota({
    state,
    plan,
    targetMinutesPerDay,
    remainingEffectiveDays: Math.max(1, remainingWindow),
    nowTs,
  });

  // Auto-generate transparent redistribution notice when missed days occurred & not dismissed today
  let redistributionNotice: DailyPlanRedistributionNotice | null = null;
  if (
    missedDaysCount > 0 &&
    progress?.dismissedRedistributionDate !== todayStr
  ) {
    const recoveryText = vocabQuota.recoveryModeActive
      ? ' Mode pemulihan retensi aktif: kuota kata baru diturunkan sementara agar antrean review SRS tidak menumpuk.'
      : '';
    redistributionNotice = {
      detectedDate: todayStr,
      missedDaysCount,
      previousMinutesPerDay: plan.avgMinutesPerDay,
      adjustedMinutesPerDay: targetMinutesPerDay,
      adjustedNewWordsPerDay: vocabQuota.newQuotaToday,
      recoveryModeActive: vocabQuota.recoveryModeActive,
      message: `Anda absen ${missedDaysCount} hari. Sisa materi dan kosakata otomatis didistribusikan ulang ke sisa waktu (${targetMinutesPerDay} mnt/hari · ${vocabQuota.dueQuotaToday} review + ${vocabQuota.newQuotaToday} kata baru hari ini).${recoveryText}`,
    };
  }

  return {
    hasTargetExamDate: Boolean(targetExamDate),
    targetExamDate,
    daysUntilExam,
    remainingPlanDays,
    standardMinutesPerDay,
    targetMinutesPerDay,
    rawRequiredMinutesPerDay,
    feasibility,
    feasibilityLabel,
    feasibilityHint,
    missedDaysCount,
    isBehindSchedule,
    daysBehindCount,
    canUseCatchUpToday,
    catchUpUsedToday,
    effectiveTotalDays,
    recommendedExamDateStr,
    phaseAllocations,
    vocabQuota,
    redistributionNotice,
  };
}

export function isWaitingForNextCalendarDay(
  progress: DailyPlanUserProgress | undefined,
  nowTs: number,
  allowCatchUpBypass = false
): boolean {
  if (!progress?.lastCompletedDayDate) return false;
  if (progress.lastCompletedDayDate === 'placement-skip') return false;
  const todayStr = getTodayDateStr(nowTs);
  if (progress.lastCompletedDayDate < todayStr) return false;

  // Verified catch-up mode: allow at most +1 extra day today when user explicitly enables it & is behind schedule
  if (allowCatchUpBypass && progress.catchUpModeEnabled) {
    const extraUsed = progress.extraDaysCompletedByDate?.[todayStr] ?? 0;
    if (extraUsed < 1) return false;
  }

  return true;
}

export function computeDailyPlanStats(
  plan: DailyStudyPlan,
  progress?: DailyPlanUserProgress,
  nowTs: number = Date.now(),
  allowCatchUpBypass?: boolean
): DailyPlanComputedStats {
  const completedSet = new Set(
    (progress?.completedDays ?? []).filter((d) => d >= 1 && d <= plan.totalDays)
  );
  const activeDay = Math.min(plan.totalDays, Math.max(1, progress?.activeDay ?? 1));
  const completedDaysCount = completedSet.size;
  const completionPct = Math.round((completedDaysCount / Math.max(1, plan.totalDays)) * 100);
  const remainingDays = Math.max(0, plan.totalDays - completedDaysCount);

  let daysUntilExam: number | null = null;
  if (progress?.targetExamDate) {
    const targetMs = parseLocalDateMs(progress.targetExamDate);
    if (targetMs !== null) {
      const today = new Date(nowTs);
      today.setHours(0, 0, 0, 0);
      daysUntilExam = Math.ceil((targetMs - today.getTime()) / (24 * 60 * 60 * 1000));
    }
  }

  const behindByDate = daysUntilExam !== null && daysUntilExam > 0 && daysUntilExam < remainingDays;
  const todayStr = getTodayDateStr(nowTs);
  const refDate =
    progress?.lastActiveDate && progress.lastActiveDate !== 'placement-skip'
      ? progress.lastActiveDate
      : progress?.lastCompletedDayDate && progress.lastCompletedDayDate !== 'placement-skip'
      ? progress.lastCompletedDayDate
      : null;
  const missedAny = refDate ? diffCalendarDays(refDate, todayStr) >= 2 : false;
  const shouldAllowCatchUp = allowCatchUpBypass ?? (behindByDate || missedAny);

  const recommendedPace: DailyPaceMode = behindByDate
    ? 'intensive'
    : progress?.paceMode ?? 'normal';

  const waitingTomorrow =
    completedDaysCount < plan.totalDays &&
    isWaitingForNextCalendarDay(progress, nowTs, shouldAllowCatchUp);
  const unlocksTomorrowAtMs = waitingTomorrow ? getNextLocalMidnightMs(nowTs) : null;
  const countdownLabel =
    unlocksTomorrowAtMs !== null ? formatCountdownToUnlock(nowTs, unlocksTomorrowAtMs) : null;

  return {
    activeDay,
    completedDaysCount,
    totalDays: plan.totalDays,
    completionPct,
    remainingDays,
    daysUntilExam,
    recommendedPace,
    isWaitingForTomorrow: waitingTomorrow,
    unlocksTomorrowAtMs,
    countdownLabel,
  };
}

function getLocalStartOfDayMs(nowTs: number): number {
  const d = new Date(nowTs);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function evaluateDailyTask(
  task: DailyStudyTask,
  plan: DailyStudyPlan,
  dayNumber: number,
  state: UserState,
  nowTs: number,
  srsDueCount: number
): DailyTaskEvaluation {
  const progress = state.dailyPlanProgress?.[plan.variantId];
  const guideProg = state.examGuideProgress?.[plan.variantId];
  const isDayAlreadyCompleted = (progress?.completedDays ?? []).includes(dayNumber);
  const manualChecked = (progress?.completedTaskIds ?? []).includes(task.id);
  const isVisited = (progress?.visitedTaskIds ?? []).includes(task.id);

  if (isDayAlreadyCompleted) {
    return {
      taskId: task.id,
      isSatisfied: true,
      canManualToggle: false,
      isVisited: true,
      statusLabel: 'Tuntas',
    };
  }

  const req = task.requirement;
  const todayStr = getTodayDateStr(nowTs);
  const todayStartMs = getLocalStartOfDayMs(nowTs);
  const rawUnlockTs = progress?.dayUnlockedAt?.[dayNumber];
  const sessionCutoffMs =
    dayNumber === 1
      ? 0
      : rawUnlockTs !== undefined
      ? Math.min(rawUnlockTs - 60_000, todayStartMs)
      : todayStartMs;

  if (req.kind === 'script-bootcamp') {
    const unitId = req.scriptUnitId ?? '';
    const unitMeta = getScriptBootcampUnitById(unitId);
    const minPct = req.minScorePct ?? unitMeta?.passMinPct ?? 80;
    const bProg = state.scriptBootcampProgress?.[unitId];
    const bestPct = bProg?.bestScorePct ?? null;
    const passed = bestPct !== null && bestPct >= minPct;
    return {
      taskId: task.id,
      isSatisfied: passed,
      canManualToggle: false,
      isVisited: isVisited || (bProg?.attempts ?? 0) > 0,
      achievedScorePct: bestPct,
      requiredScorePct: minPct,
      statusLabel: passed
        ? `Lulus Bootcamp · ${bestPct}%`
        : bestPct !== null
        ? `Terbaik ${bestPct}% · Perlu ≥ ${minPct}%`
        : `Belum lulus · Min. ${minPct}%`,
      blockedReason: passed
        ? undefined
        : bestPct !== null
        ? `Skor Kuis ${unitMeta?.code ?? 'Bootcamp'} masih ${bestPct}%. Ulangi hingga ≥ ${minPct}%.`
        : `Selesaikan Kuis Bootcamp ${unitMeta?.code ?? ''} dengan nilai minimal ${minPct}%.`,
    };
  }

  if (req.kind === 'topic-lesson') {
    const topicId = req.topicId ?? '';
    const topicMeta = getSkillTopicById(topicId);
    const tProg = state.topicMasteryProgress?.[topicId];
    const done = Boolean(tProg?.lessonCompletedAt);
    const visitedCount = tProg?.visitedStages.length ?? 0;
    return {
      taskId: task.id,
      isSatisfied: done,
      canManualToggle: false,
      isVisited: isVisited || visitedCount > 0,
      statusLabel: done
        ? `Materi & Cek Tuntas · ${topicMeta?.code ?? 'Topik'}`
        : visitedCount > 0
        ? `Sedang dipelajari (${Math.min(3, visitedCount)}/3 tahap)`
        : 'Belum selesai · Wajib lulus Cek Pemahaman',
      blockedReason: done
        ? undefined
        : `Selesaikan Tahap 1–3 & Cek Pemahaman pada topik "${topicMeta?.title ?? task.title}" agar materi tuntas dan latihan terbuka.`,
    };
  }

  if (req.kind === 'topic-practice') {
    const topicId = req.topicId ?? '';
    const topicMeta = getSkillTopicById(topicId);
    const minPct = req.minScorePct ?? topicMeta?.passMinPct ?? 75;
    const tProg = state.topicMasteryProgress?.[topicId];
    const lessonDone = Boolean(tProg?.lessonCompletedAt);
    const bestPct = tProg?.bestPracticePct ?? null;
    const passed = bestPct !== null && bestPct >= minPct;
    return {
      taskId: task.id,
      isSatisfied: passed,
      canManualToggle: false,
      isVisited: isVisited || (tProg?.practiceAttempts ?? 0) > 0,
      achievedScorePct: bestPct,
      requiredScorePct: minPct,
      statusLabel: passed
        ? `Lulus Latihan · ${bestPct}%`
        : !lessonDone
        ? `Terkunci · Selesaikan Materi dulu`
        : bestPct !== null
        ? `Terbaik ${bestPct}% · Perlu ≥ ${minPct}%`
        : `Siap Latihan · Min. ${minPct}%`,
      blockedReason: passed
        ? undefined
        : !lessonDone
        ? `Selesaikan materi & Cek Pemahaman (${topicMeta?.code ?? 'topik'}) terlebih dahulu untuk membuka latihan ini.`
        : bestPct !== null
        ? `Nilai Latihan ${topicMeta?.code ?? 'topik'} masih ${bestPct}%. Ulangi hingga mencapai minimal ${minPct}%.`
        : `Kerjakan Latihan Terarah (${topicMeta?.code ?? 'topik'}) dan capai skor minimal ${minPct}%.`,
    };
  }

  if (req.kind === 'strategy-quiz') {
    const minPct = req.minScorePct ?? 80;
    const bestPct = guideProg?.strategyQuizBestPct ?? null;
    const passed = bestPct !== null && bestPct >= minPct;
    return {
      taskId: task.id,
      isSatisfied: passed,
      canManualToggle: false,
      isVisited: isVisited || bestPct !== null,
      achievedScorePct: bestPct,
      requiredScorePct: minPct,
      statusLabel: passed
        ? `Lulus Kuis · ${bestPct}%`
        : bestPct !== null
        ? `Nilai ${bestPct}% · Perlu ≥ ${minPct}%`
        : `Belum dikerjakan · Min. ${minPct}%`,
      blockedReason: passed
        ? undefined
        : bestPct !== null
        ? `Skor Kuis Strategi masih ${bestPct}%. Ulangi hingga mencapai minimal ${minPct}%.`
        : `Kerjakan Kuis Strategi dan capai nilai minimal ${minPct}%.`,
    };
  }

  if (req.kind === 'drilling-score') {
    const minPct = req.minScorePct ?? 75;
    const matchingSessions = (state.examDrillingHistory ?? []).filter(
      (s) =>
        s.variantId === plan.variantId &&
        s.total > 0 &&
        s.completedAt >= sessionCutoffMs
    );
    let bestPct: number | null = null;
    for (const s of matchingSessions) {
      const pct = Math.round((s.correct / Math.max(1, s.total)) * 100);
      if (bestPct === null || pct > bestPct) bestPct = pct;
    }
    const passed = bestPct !== null && bestPct >= minPct;
    return {
      taskId: task.id,
      isSatisfied: passed,
      canManualToggle: false,
      isVisited: isVisited || matchingSessions.length > 0,
      achievedScorePct: bestPct,
      requiredScorePct: minPct,
      statusLabel: passed
        ? `Lulus Drilling · ${bestPct}%`
        : bestPct !== null
        ? `Terbaik ${bestPct}% · Perlu ≥ ${minPct}%`
        : `Belum dikerjakan · Min. ${minPct}%`,
      blockedReason: passed
        ? undefined
        : bestPct !== null
        ? `Akurasi Drilling tertinggi masih ${bestPct}%. Ulangi Drilling hingga ≥ ${minPct}%.`
        : `Selesaikan minimal 1 sesi Drilling dengan akurasi ≥ ${minPct}%.`,
    };
  }

  if (req.kind === 'full-exam-score') {
    const minPct = req.minScorePct ?? 65;
    const attempts = (state.fullExamAttempts ?? []).filter(
      (a) =>
        a.variantId === plan.variantId &&
        a.totalQuestions > 0 &&
        a.completedAt >= sessionCutoffMs
    );
    let bestPct: number | null = null;
    let anyPassed = false;
    for (const a of attempts) {
      const pct = Math.round((a.totalCorrect / Math.max(1, a.totalQuestions)) * 100);
      if (bestPct === null || pct > bestPct) bestPct = pct;
      if (a.passed || pct >= minPct) anyPassed = true;
    }
    return {
      taskId: task.id,
      isSatisfied: anyPassed,
      canManualToggle: false,
      isVisited: isVisited || attempts.length > 0,
      achievedScorePct: bestPct,
      requiredScorePct: minPct,
      statusLabel: anyPassed
        ? `Lulus Simulasi · ${bestPct ?? minPct}%`
        : bestPct !== null
        ? `Skor ${bestPct}% · Perlu ≥ ${minPct}%`
        : `Belum selesai · Min. ${minPct}%`,
      blockedReason: anyPassed
        ? undefined
        : bestPct !== null
        ? `Skor simulasi masih ${bestPct}%. Ulangi paket ujian hingga ≥ ${minPct}% atau Lulus.`
        : `Selesaikan 1 Paket Ujian Utuh dengan skor minimal ${minPct}% atau Lulus.`,
    };
  }

  if (req.kind === 'guide-playbooks') {
    const needed = req.minItems ?? 1;
    const count = guideProg?.reviewedQuestionTypeIds.length ?? 0;
    const met = count >= needed;
    return {
      taskId: task.id,
      isSatisfied: met,
      canManualToggle: false,
      isVisited: isVisited || count > 0,
      statusLabel: met
        ? `Terverifikasi · ${count}/${needed} tipe soal`
        : `${count}/${needed} tipe soal ditandai Dipahami`,
      blockedReason: met
        ? undefined
        : `Buka Panduan Ujian lalu tandai minimal ${needed} tipe soal sebagai "Dipahami".`,
    };
  }

  if (req.kind === 'guide-checklist') {
    const needed = req.minItems ?? 2;
    const count = guideProg?.checkedChecklistIds.length ?? 0;
    const met = count >= needed;
    return {
      taskId: task.id,
      isSatisfied: met,
      canManualToggle: false,
      isVisited: isVisited || count > 0,
      statusLabel: met
        ? `Terverifikasi · ${count}/${needed} ceklis`
        : `${count}/${needed} ceklis persiapan tercentang`,
      blockedReason: met
        ? undefined
        : `Buka Jadwal & Ceklis lalu centang minimal ${needed} item persiapan.`,
    };
  }

  if (req.kind === 'studio-activity') {
    const attempts = (state.langStudioHistory ?? []).filter(
      (s) => (s.language ?? 'en') === plan.language && s.completedAt >= sessionCutoffMs
    );
    let bestPct: number | null = null;
    for (const s of attempts) {
      if (s.maxScore > 0) {
        const pct = Math.round((s.overallScore / s.maxScore) * 100);
        if (bestPct === null || pct > bestPct) bestPct = pct;
      }
    }
    const minPct = req.minScorePct ?? 65;
    const met = attempts.length > 0 && (bestPct === null || bestPct >= minPct);
    return {
      taskId: task.id,
      isSatisfied: met,
      canManualToggle: false,
      isVisited: isVisited || attempts.length > 0,
      achievedScorePct: bestPct,
      requiredScorePct: minPct,
      statusLabel: met
        ? `Lulus Studio · ${bestPct ?? 100}%`
        : bestPct !== null
        ? `Skor Studio ${bestPct}% · Perlu ≥ ${minPct}%`
        : `Belum praktik Studio · Min. ${minPct}%`,
      blockedReason: met
        ? undefined
        : bestPct !== null
        ? `Skor Studio AI masih ${bestPct}%. Ulangi praktik Writing/Speaking hingga minimal ${minPct}%.`
        : `Selesaikan minimal 1 tugas Writing/Speaking di Studio AI dengan skor ≥ ${minPct}%.`,
    };
  }

  if (req.kind === 'vocab-quota') {
    const live = computeVocabDailyCounts(state, plan.language, nowTs);
    const dueReq = req.vocabDueQuota ?? Math.min(srsDueCount, 20);
    const newReq = req.vocabNewQuota ?? 10;
    const dueMet = live.dueDoneToday >= dueReq;
    const newMet = live.newDoneToday >= newReq;
    const met = dueMet && newMet;
    return {
      taskId: task.id,
      isSatisfied: met,
      canManualToggle: false,
      isVisited: isVisited || live.dueDoneToday > 0 || live.newDoneToday > 0,
      statusLabel: met
        ? `Tuntas · ${live.dueDoneToday}/${dueReq} review · ${live.newDoneToday}/${newReq} kata baru`
        : `${live.dueDoneToday}/${dueReq} review · ${live.newDoneToday}/${newReq} kata baru`,
      blockedReason: met
        ? undefined
        : `Tuntaskan kuota kosakata hari ini: ${Math.max(0, dueReq - live.dueDoneToday)} review jatuh tempo dan ${Math.max(0, newReq - live.newDoneToday)} kata baru.`,
    };
  }

  if (req.kind === 'srs-activity') {
    const todayHist = state.history.find((h) => h.date === todayStr);
    const didSrsToday =
      (todayHist?.reviewsCompleted ?? 0) + (todayHist?.lessonsCompleted ?? 0) >= 1;
    const noDueAndVisited = srsDueCount === 0 && (isVisited || manualChecked);
    const met = didSrsToday || noDueAndVisited;
    return {
      taskId: task.id,
      isSatisfied: met,
      canManualToggle: srsDueCount === 0 && isVisited,
      isVisited: isVisited || didSrsToday,
      statusLabel: didSrsToday
        ? 'Terverifikasi · Review SRS hari ini selesai'
        : srsDueCount === 0
        ? isVisited
          ? 'Antrean 0 · Siap ditandai selesai'
          : 'Buka modul untuk konfirmasi antrean 0'
        : `Menunggu Review SRS (${srsDueCount} due)`,
      blockedReason: met
        ? undefined
        : srsDueCount > 0
        ? `Selesaikan minimal 1 sesi Review SRS (saat ini ada ${srsDueCount} kartu due).`
        : 'Buka modul SRS terlebih dahulu untuk mengonfirmasi antrean selesai.',
    };
  }

  // Default: 'study-visit'
  let autoDoneByRealActivity = false;
  if (task.skillTag === 'reading') {
    if (plan.language === 'ja') {
      autoDoneByRealActivity = Object.values(state.readingProgress ?? {}).some(
        (r) => (r.lastAttemptAt ?? 0) >= todayStartMs
      );
    } else {
      autoDoneByRealActivity = Object.values(state.langPracticeProgress ?? {}).some(
        (p) => p.lang === plan.language && p.kind === 'reading' && (p.lastAttemptAt ?? 0) >= todayStartMs
      );
    }
  } else if (task.skillTag === 'listening') {
    if (plan.language === 'ja') {
      autoDoneByRealActivity = Object.values(state.listeningProgress ?? {}).some(
        (l) => (l.lastAttemptAt ?? 0) >= todayStartMs
      );
    } else {
      autoDoneByRealActivity = Object.values(state.langPracticeProgress ?? {}).some(
        (p) => p.lang === plan.language && p.kind === 'listening' && (p.lastAttemptAt ?? 0) >= todayStartMs
      );
    }
  } else if (task.skillTag === 'grammar') {
    if (plan.language === 'ja') {
      autoDoneByRealActivity = Object.values(state.grammarProgress ?? {}).some(
        (g) => (g.lastReviewedAt ?? g.startedAt ?? 0) >= todayStartMs
      );
    } else {
      autoDoneByRealActivity = Object.values(state.langSrsProgress ?? {}).some(
        (g) =>
          g.lang === plan.language &&
          g.kind === 'grammar' &&
          (g.lastReviewedAt ?? g.startedAt ?? 0) >= todayStartMs
      );
    }
  } else if (task.skillTag === 'vocab') {
    if (plan.language === 'ja') {
      autoDoneByRealActivity =
        Object.values(state.kanaVocabProgress ?? {}).some(
          (k) => (k.lastReviewedAt ?? k.startedAt ?? 0) >= todayStartMs
        ) ||
        Object.values(state.progress ?? {}).some(
          (p) => (p.lastReviewedAt ?? p.unlockedAt ?? 0) >= todayStartMs
        );
    } else {
      autoDoneByRealActivity = Object.values(state.langSrsProgress ?? {}).some(
        (v) =>
          v.lang === plan.language &&
          v.kind === 'vocab' &&
          (v.lastReviewedAt ?? v.startedAt ?? 0) >= todayStartMs
      );
    }
  }

  const satisfied = autoDoneByRealActivity || (isVisited && manualChecked);
  return {
    taskId: task.id,
    isSatisfied: satisfied,
    canManualToggle: isVisited && !autoDoneByRealActivity,
    isVisited: isVisited || autoDoneByRealActivity,
    statusLabel: autoDoneByRealActivity
      ? 'Terverifikasi dari aktivitas belajar'
      : satisfied
      ? 'Selesai dipelajari'
      : isVisited
      ? 'Sudah dibuka · Centang jika selesai'
      : 'Belum dibuka · Klik tombol materi',
    blockedReason: satisfied
      ? undefined
      : isVisited
      ? `Centang materi "${task.title}" setelah selesai mempelajarinya.`
      : `Buka dan pelajari "${task.title}" terlebih dahulu.`,
  };
}

export function evaluateDayGate(
  plan: DailyStudyPlan,
  dayNumber: number,
  state: UserState,
  nowTs: number,
  srsDueCount: number
): DailyDayGateResult {
  const progress = state.dailyPlanProgress?.[plan.variantId];
  const stats = computeDailyPlanStats(plan, progress, nowTs);
  const completedSet = new Set(progress?.completedDays ?? []);
  const day = plan.days.find((d) => d.dayNumber === dayNumber) ?? plan.days[0];
  const allTasks = [...day.studyTasks, ...day.practiceTasks];

  const taskEvaluations: Record<string, DailyTaskEvaluation> = {};
  const unmetReasons: string[] = [];
  let satisfiedCount = 0;

  for (const t of allTasks) {
    const ev = evaluateDailyTask(t, plan, dayNumber, state, nowTs, srsDueCount);
    taskEvaluations[t.id] = ev;
    if (ev.isSatisfied) {
      satisfiedCount += 1;
    } else if (ev.blockedReason) {
      unmetReasons.push(ev.blockedReason);
    }
  }

  const allRequirementsMet = allTasks.length > 0 && satisfiedCount === allTasks.length;
  const completedDate = progress?.completedDayDates?.[dayNumber] ?? null;

  let status: DailyDayGateStatus;
  let isAccessible = false;

  if (completedSet.has(dayNumber)) {
    status = 'completed';
    isAccessible = true;
  } else if (dayNumber < stats.activeDay) {
    status = allRequirementsMet ? 'active-ready-to-finish' : 'active-in-progress';
    isAccessible = true;
  } else if (dayNumber === stats.activeDay) {
    if (stats.isWaitingForTomorrow) {
      status = 'waiting-tomorrow';
      isAccessible = false;
    } else {
      status = allRequirementsMet ? 'active-ready-to-finish' : 'active-in-progress';
      isAccessible = true;
    }
  } else {
    status = 'locked';
    isAccessible = false;
  }

  return {
    dayNumber,
    status,
    isAccessible,
    allRequirementsMet,
    satisfiedCount,
    totalCount: allTasks.length,
    taskEvaluations,
    unmetReasons,
    unlocksTomorrowAtMs: status === 'waiting-tomorrow' ? stats.unlocksTomorrowAtMs : null,
    countdownLabel: status === 'waiting-tomorrow' ? stats.countdownLabel : null,
    completedDate,
  };
}
