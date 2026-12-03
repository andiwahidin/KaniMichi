import type { ActiveView, UserState } from '../types/curriculum';
import type {
  DailyDayGateResult,
  DailyDayGateStatus,
  DailyPlanUserProgress,
  DailyStudyDay,
  DailyStudyPhaseSummary,
  DailyStudyPlan,
  DailyStudyTask,
  DailyTaskEvaluation,
  DailyTaskSkillTag,
  ExamGuideBlueprint,
  ExamQuestionTypePlaybook,
  ExamSectionBlueprint,
} from '../types/examGuide';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import { getTodayDateStr } from '../utils/srs';
import { getExamGuideBlueprint } from './examGuides';

export const DAILY_PROGRAM_DAYS_MAP: Record<ExamVariantId, number> = {
  'jlpt-n5': 30,
  'jlpt-n4': 45,
  'jlpt-n3': 60,
  'jlpt-n2': 60,
  'jlpt-n1': 60,
  'toefl-itp': 30,
  'toefl-ibt': 30,
  ielts: 45,
  toeic: 30,
  toafl: 30,
};

export function getVariantsForLanguage(language: SupportedLanguageId): ExamVariantId[] {
  if (language === 'ja') return ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'];
  if (language === 'en') return ['toefl-itp', 'toefl-ibt', 'ielts', 'toeic'];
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
  return 'toafl';
}

function buildPhases(totalDays: number): DailyStudyPhaseSummary[] {
  const p1End = Math.max(6, Math.round(totalDays * 0.25));
  const p2End = Math.max(p1End + 6, Math.round(totalDays * 0.55));
  const p3End = Math.max(p2End + 6, Math.round(totalDays * 0.82));
  return [
    {
      phase: 1,
      title: 'Fase 1 · Orientasi & Fondasi',
      dayStart: 1,
      dayEnd: p1End,
      focus: 'Pahami struktur ujian, aturan skor, kosakata inti, dan tata bahasa dasar.',
    },
    {
      phase: 2,
      title: 'Fase 2 · Penguasaan Tipe Soal & Reseptif',
      dayStart: p1End + 1,
      dayEnd: p2End,
      focus: 'Bedah seluruh pola soal resmi, teknik reading cepat, dan listening anti-distraktor.',
    },
    {
      phase: 3,
      title: 'Fase 3 · Produksi, Pacing & Drilling Kelemahan',
      dayStart: p2End + 1,
      dayEnd: p3End,
      focus: 'Kalibrasi kecepatan detik/soal, latihan produksi, dan menutup kelemahan terukur.',
    },
    {
      phase: 4,
      title: 'Fase 4 · Simulasi Penuh & Gladi Bersih',
      dayStart: p3End + 1,
      dayEnd: totalDays,
      focus: 'Simulasi paket ujian utuh dengan timer nyata, audit skor, dan persiapan Hari-H.',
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
  return { view: 'lang-vocab', label: 'Academic & Exam Vocabulary' };
}

function getGrammarView(language: SupportedLanguageId): { view: ActiveView; label: string } {
  if (language === 'ja') return { view: 'grammar', label: 'Tata Bahasa (Bunpō)' };
  if (language === 'ar') return { view: 'lang-grammar', label: 'Qawaid & Tarakib' };
  return { view: 'lang-grammar', label: 'Grammar & Structure' };
}

function getReadingView(language: SupportedLanguageId): { view: ActiveView; label: string } {
  if (language === 'ja') return { view: 'reading', label: 'Membaca (Dokkai)' };
  if (language === 'ar') return { view: 'lang-reading', label: 'Fahmul Maqru (Qira’ah)' };
  return { view: 'lang-reading', label: 'Reading Comprehension' };
}

function getListeningView(language: SupportedLanguageId): { view: ActiveView; label: string } {
  if (language === 'ja') return { view: 'listening', label: 'Menyimak (Chōkai)' };
  if (language === 'ar') return { view: 'lang-listening', label: 'Fahmul Masmu’ (Istima’)' };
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

function createDayOne(
  guide: ExamGuideBlueprint,
  phase: DailyStudyPhaseSummary
): DailyStudyDay {
  const firstSec = guide.sections[0];
  const vocabMod = getVocabView(guide.language);

  const studyTasks: DailyStudyTask[] = [
    {
      id: `${guide.variantId}-d1-s1`,
      group: 'study',
      title: `Pahami Struktur Resmi ${guide.title}`,
      detail: `Pelajari jumlah soal (${guide.totalQuestionsLabel}), durasi (${guide.totalDurationMinutes} menit), urutan seksi, dan aturan ruang ujian.`,
      estimatedMinutes: 12,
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
      title: `Pelajari Sistem Penskoran & Syarat Lulus`,
      detail: `Pahami skala ${guide.scoring.scaleLabel} dan simulasikan target skor minimal (${guide.scoring.passingRuleSummary}).`,
      estimatedMinutes: 10,
      skillTag: 'strategy',
      actionLabel: 'Buka Kalkulator Skor',
      actionTarget: { kind: 'guide', subTab: 'scoring-quiz' },
      requirement: {
        kind: 'study-visit',
        label: 'Buka Kalkulator Skor lalu tandai selesai',
      },
    },
    {
      id: `${guide.variantId}-d1-s3`,
      group: 'study',
      title: `Fondasi Awal: ${vocabMod.label}`,
      detail: `Mulai hafalkan 10–15 kosakata/item inti pertama dari ${firstSec.officialName} agar otak mulai akrab dengan domain ujian.`,
      estimatedMinutes: 15,
      skillTag: 'vocab',
      actionLabel: 'Mulai Modul Kosakata',
      actionTarget: { kind: 'view', view: vocabMod.view },
      requirement: {
        kind: 'study-visit',
        label: 'Pelajari modul kosakata lalu tandai selesai',
      },
    },
  ];

  const practiceTasks: DailyStudyTask[] = [
    {
      id: `${guide.variantId}-d1-p1`,
      group: 'practice',
      title: `Kuis Strategi Awal (Wajib Lulus ≥ 80%)`,
      detail: `Kerjakan 5 soal kuis skenario strategi ${guide.title}. Anda harus mencapai skor minimal 80% agar Hari ke-1 lulus.`,
      estimatedMinutes: 8,
      skillTag: 'strategy',
      actionLabel: 'Kerjakan Kuis Strategi',
      actionTarget: { kind: 'guide', subTab: 'scoring-quiz' },
      requirement: {
        kind: 'strategy-quiz',
        minScorePct: 80,
        label: 'Wajib lulus Kuis Strategi minimal 80%',
      },
    },
    {
      id: `${guide.variantId}-d1-p2`,
      group: 'practice',
      title: `Drilling Diagnostik (${firstSec.officialName} · Min. 75%)`,
      detail: `Selesaikan minimal 1 sesi Drilling di Pusat Ujian dengan akurasi minimal 75% untuk menguasai dasar seksi pembuka.`,
      estimatedMinutes: 10,
      skillTag: firstSec.skillCategories[0] ?? 'vocab',
      actionLabel: 'Mulai Drilling Awal',
      actionTarget: {
        kind: 'exam-tab',
        tab: 'drilling',
        sectionId: firstSec.questionTypes[0]?.drillSectionId,
      },
      requirement: {
        kind: 'drilling-score',
        minScorePct: 75,
        label: 'Wajib selesaikan Drilling dengan akurasi ≥ 75%',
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
    phaseNumber: phase.phase,
    phaseTitle: phase.title,
    dayKind: 'study',
    title: `Orientasi ${guide.title}, Aturan Skor & Diagnostik Awal`,
    objective:
      'Mengenal peta medan ujian secara menyeluruh, lulus Kuis Strategi (≥ 80%), dan menyelesaikan Drilling pembuka (≥ 75%) sebelum lanjut ke Hari ke-2 besok.',
    totalMinutes,
    studyTasks,
    practiceTasks,
  };
}

function createFinalPrepDay(
  guide: ExamGuideBlueprint,
  dayNumber: number,
  totalDays: number,
  phase: DailyStudyPhaseSummary
): DailyStudyDay {
  const weekNumber = Math.ceil(dayNumber / 7);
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
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'consolidation',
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
      estimatedMinutes: 12,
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
      estimatedMinutes: Math.min(90, Math.max(45, Math.round(guide.totalDurationMinutes * 0.65))),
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
    phaseNumber: phase.phase,
    phaseTitle: phase.title,
    dayKind: 'evaluation',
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
  phase: DailyStudyPhaseSummary,
  allQuestionTypes: { section: ExamSectionBlueprint; qType: ExamQuestionTypePlaybook }[]
): DailyStudyDay {
  const weekNumber = Math.ceil(dayNumber / 7);
  const dayInWeek = ((dayNumber - 1) % 7) + 1; // 1..7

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
  const playbookTargetCount = Math.min(totalQTypes, Math.max(1, Math.ceil(dayNumber / 3)));
  const checklistTargetCount = Math.min(
    guide.logistics.checklistItems.length,
    Math.max(2, weekNumber * 2)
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
      phase.phase === 1 ? 'H-30' : phase.phase === 2 ? 'H-7' : phase.phase === 3 ? 'H-1' : 'Hari-H';
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Konsolidasi Ringan & Ceklis Logistik (${checklistPhase})`,
        detail: `Hari pemulihan mingguan: centang minimal ${checklistTargetCount} item kesiapan ujian dan ulas catatan jebakan minggu ke-${weekNumber}.`,
        estimatedMinutes: 10,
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
          'Fokus hanya pada pengulangan kartu yang sudah dipelajari selama 6 hari terakhir tanpa menambah materi berat baru.',
        estimatedMinutes: 15,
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
        estimatedMinutes: 8,
        skillTag: 'strategy',
        actionLabel: 'Buka Analisis Kelemahan',
        actionTarget: { kind: 'exam-tab', tab: 'analytics' },
        requirement: {
          kind: 'study-visit',
          label: 'Buka Analisis Kelemahan lalu tandai selesai',
        },
      },
    ];
    return {
      dayNumber,
      weekNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'consolidation',
      title: `Konsolidasi Minggu ke-${weekNumber} & Review SRS Ringan`,
      objective:
        'Mengunci retensi memori jangka panjang sambil mencegah kelelahan belajar (anti-burnout) sebelum memasuki minggu baru.',
      totalMinutes: 33,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 6 of week: Weekly Evaluation / Full Mock
  if (dayInWeek === 6) {
    const isFullMockPhase = phase.phase >= 3 || weekNumber >= 3;
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Kalibrasi Pacing sebelum Evaluasi Minggu ${weekNumber}`,
        detail: `Atur target kecepatan detik/soal di Simulator Pacing (${guide.totalDurationMinutes} menit total) agar tidak kehabisan waktu.`,
        estimatedMinutes: 10,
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
            title: `Simulasi Paket Ujian Utuh #${Math.max(1, weekNumber - 1)} (${guide.title} · Min. 65%)`,
            detail: `Kerjakan paket ujian utuh berdurasi nyata dan capai skor minimal 65% atau status Lulus.`,
            estimatedMinutes: Math.min(75, Math.max(40, Math.round(guide.totalDurationMinutes * 0.55))),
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
            estimatedMinutes: 10,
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
            estimatedMinutes: 25,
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
            title: 'Kuis Strategi & Pengecekan Skor Target (Min. 80%)',
            detail:
              'Uji ulang pemahaman taktik menjawabmu dengan target akurasi minimal 80% di Kuis Strategi.',
            estimatedMinutes: 10,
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
      dayNumber,
      weekNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'evaluation',
      title: isFullMockPhase
        ? `Simulasi Ujian Utuh & Evaluasi Skor Minggu ${weekNumber}`
        : `Evaluasi Mingguan ke-${weekNumber} & Uji Strategi`,
      objective: isFullMockPhase
        ? 'Menguji ketahanan stamina penuh dan memverifikasi kenaikan skor melewati ambang lulus.'
        : 'Mengukur penguasaan materi 5 hari terakhir dengan target akurasi minimal 75%–80%.',
      totalMinutes,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 1 of week (Mon): Vocab / Kanji + Section Core Playbook
  if (dayInWeek === 1) {
    const topic = topicForSection(vocabSec, weekNumber);
    const qType = vocabSec.questionTypes[(weekNumber - 1) % Math.max(1, vocabSec.questionTypes.length)];
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Materi ${vocabMod.label}: ${topic}`,
        detail: `Pelajari target 15–20 item baru dan catat kolokasi/konteks pemakaiannya dalam kalimat resmi.`,
        estimatedMinutes: 20,
        skillTag: 'vocab',
        actionLabel: 'Pelajari Kosakata',
        actionTarget: { kind: 'view', view: vocabMod.view },
        requirement: {
          kind: 'study-visit',
          label: 'Buka & pelajari modul kosakata lalu tandai selesai',
        },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title: `Bedah Tipe Soal: ${qType ? `${qType.code} · ${qType.title}` : vocabSec.officialName}`,
        detail: `Pelajari langkah cepat (${qType?.idealSecPerItem ?? vocabSec.idealSecPerQuestion} dtk/soal) dan tandai minimal ${playbookTargetCount} tipe soal "Dipahami".`,
        estimatedMinutes: 12,
        skillTag: 'blueprint',
        actionLabel: 'Buka Playbook Soal',
        actionTarget: { kind: 'guide', subTab: 'sections', sectionId: vocabSec.id },
        requirement: {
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
        title: `Drilling Terfokus: ${qType?.title ?? vocabSec.officialName} (Min. 75%)`,
        detail: `Kerjakan sesi latihan komponen sesuai pola ${qType?.code ?? 'seksi inti'} dan capai akurasi minimal 75%.`,
        estimatedMinutes: 15,
        skillTag: 'vocab',
        actionLabel: 'Mulai Drilling',
        actionTarget: {
          kind: 'exam-tab',
          tab: 'drilling',
          sectionId: qType?.drillSectionId,
          subTypeId: qType?.drillSubTypeId,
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
        title: 'Review SRS Harian (Jaga Retensi)',
        detail: 'Selesaikan ulasan SRS yang jatuh tempo hari ini agar kosakata hari sebelumnya tidak lupa.',
        estimatedMinutes: 10,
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
    return {
      dayNumber,
      weekNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'study',
      title: `Kosakata Inti & Strategi ${qType?.code ?? vocabSec.officialName}`,
      objective: `Memperluas kosakata aktif dan lulus latihan ${qType?.title ?? vocabSec.officialName} minimal 75%.`,
      totalMinutes: 57,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 2 of week (Tue): Grammar / Structure / Qawaid
  if (dayInWeek === 2) {
    const topic = topicForSection(grammarSec, weekNumber + 1);
    const formula = formulaForSection(grammarSec, weekNumber);
    const qType =
      grammarSec.questionTypes[weekNumber % Math.max(1, grammarSec.questionTypes.length)];
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Materi ${grammarMod.label}: ${topic}`,
        detail: `Pahami aturan struktur, sambungan bentuk, dan contoh kontras: "${formula}".`,
        estimatedMinutes: 20,
        skillTag: 'grammar',
        actionLabel: 'Buka Modul Grammar',
        actionTarget: { kind: 'view', view: grammarMod.view },
        requirement: {
          kind: 'study-visit',
          label: 'Buka & pelajari modul Grammar lalu tandai selesai',
        },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title: `Bedah Pola Jebakan: ${qType ? `${qType.code} · ${qType.title}` : grammarSec.officialName}`,
        detail: `Pelajari langkah identifikasi pola dan tandai minimal ${playbookTargetCount} tipe soal Dipahami.`,
        estimatedMinutes: 12,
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
        title: `Drilling Grammar & Struktur (Min. 75%)`,
        detail: `Latih kecepatan identifikasi pola tata bahasa dengan target akurasi minimal 75%.`,
        estimatedMinutes: 15,
        skillTag: 'grammar',
        actionLabel: 'Mulai Drilling Grammar',
        actionTarget: {
          kind: 'exam-tab',
          tab: 'drilling',
          sectionId: qType?.drillSectionId,
          subTypeId: qType?.drillSubTypeId,
        },
        requirement: {
          kind: 'drilling-score',
          minScorePct: 75,
          label: 'Wajib lulus Drilling Grammar minimal 75%',
        },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-p2`,
        group: 'practice',
        title: 'Latihan Pace Metronome (10 Nomor Cepat)',
        detail: 'Uji disiplin waktu agar tidak terjebak terlalu lama pada satu nomor struktur yang rumit.',
        estimatedMinutes: 8,
        skillTag: 'pacing',
        actionLabel: 'Jalankan Metronome',
        actionTarget: { kind: 'guide', subTab: 'pacing' },
        requirement: {
          kind: 'study-visit',
          label: 'Jalankan Pace Metronome lalu tandai selesai',
        },
      },
    ];
    return {
      dayNumber,
      weekNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'study',
      title: `Tata Bahasa, Rumus Cepat & Drilling ${qType?.code ?? 'Struktur'}`,
      objective:
        'Menguasai pola struktur resmi ujian dan lulus Drilling Grammar minimal 75%.',
      totalMinutes: 55,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 3 of week (Wed): Reading / Dokkai / Qira'ah
  if (dayInWeek === 3) {
    const topic = topicForSection(readingSec, weekNumber);
    const qType =
      readingSec.questionTypes[(weekNumber - 1) % Math.max(1, readingSec.questionTypes.length)];
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Materi ${readingMod.label}: ${topic}`,
        detail: `Latih teknik baca pertanyaan terlebih dulu, scanning kata kunci, dan membedakan ide pokok vs detail jebakan.`,
        estimatedMinutes: 20,
        skillTag: 'reading',
        actionLabel: 'Buka Modul Reading',
        actionTarget: { kind: 'view', view: readingMod.view },
        requirement: {
          kind: 'study-visit',
          label: 'Pelajari wacana Reading lalu tandai selesai',
        },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title: `Strategi Tipe Soal: ${qType ? `${qType.code} · ${qType.title}` : readingSec.officialName}`,
        detail: `Tinjau contoh soal reading dan tandai minimal ${playbookTargetCount} tipe soal sebagai "Dipahami".`,
        estimatedMinutes: 12,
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
        title: `Drilling Wacana ${readingSec.officialName} (Min. 75%)`,
        detail: `Kerjakan set wacana dengan disiplin waktu ${readingSec.idealSecPerQuestion} detik/soal dan capai akurasi minimal 75%.`,
        estimatedMinutes: 20,
        skillTag: 'reading',
        actionLabel: 'Mulai Drilling Reading',
        actionTarget: {
          kind: 'exam-tab',
          tab: 'drilling',
          sectionId: qType?.drillSectionId,
          subTypeId: qType?.drillSubTypeId,
        },
        requirement: {
          kind: 'drilling-score',
          minScorePct: 75,
          label: 'Wajib lulus Drilling Reading minimal 75%',
        },
      },
    ];
    return {
      dayNumber,
      weekNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'practice',
      title: `Reading Cepat (${readingSec.officialName}) & Eliminasi Distraktor`,
      objective:
        'Meningkatkan kecepatan baca pemahaman dan lulus Drilling Reading dengan skor ≥ 75%.',
      totalMinutes: 52,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 4 of week (Thu): Listening / Choukai / Istima'
  if (dayInWeek === 4) {
    const topic = topicForSection(listeningSec, weekNumber);
    const qType =
      listeningSec.questionTypes[(weekNumber - 1) % Math.max(1, listeningSec.questionTypes.length)];
    const studyTasks: DailyStudyTask[] = [
      {
        id: `${guide.variantId}-d${dayNumber}-s1`,
        group: 'study',
        title: `Materi ${listeningMod.label}: ${topic}`,
        detail: `Latih telinga menangkap inti pembicara, intonasi revisi/pengecualian, dan kata transisi penting pada audio satu kali putar.`,
        estimatedMinutes: 18,
        skillTag: 'listening',
        actionLabel: 'Buka Modul Listening',
        actionTarget: { kind: 'view', view: listeningMod.view },
        requirement: {
          kind: 'study-visit',
          label: 'Pelajari modul Listening lalu tandai selesai',
        },
      },
      {
        id: `${guide.variantId}-d${dayNumber}-s2`,
        group: 'study',
        title: `Playbook Audio: ${qType ? `${qType.code} · ${qType.title}` : listeningSec.officialName}`,
        detail: `Pelajari pola jebakan audio dan tandai minimal ${playbookTargetCount} tipe soal Dipahami.`,
        estimatedMinutes: 10,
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
        title: `Drilling Audio ${listeningSec.officialName} (Min. 75%)`,
        detail:
          'Latih konsentrasi penuh layaknya ruang ujian: dengarkan 1x, pilih jawaban, dan capai akurasi minimal 75%.',
        estimatedMinutes: 20,
        skillTag: 'listening',
        actionLabel: 'Mulai Drilling Listening',
        actionTarget: {
          kind: 'exam-tab',
          tab: 'drilling',
          sectionId: qType?.drillSectionId,
          subTypeId: qType?.drillSubTypeId,
        },
        requirement: {
          kind: 'drilling-score',
          minScorePct: 75,
          label: 'Wajib lulus Drilling Listening minimal 75%',
        },
      },
    ];
    return {
      dayNumber,
      weekNumber,
      phaseNumber: phase.phase,
      phaseTitle: phase.title,
      dayKind: 'practice',
      title: `Listening Fokus Penuh (${listeningSec.officialName}) & Catatan Cepat`,
      objective:
        'Melatih daya tangkap audio satu kali putar dan lulus Drilling Listening minimal 75%.',
      totalMinutes: 48,
      studyTasks,
      practiceTasks,
    };
  }

  // Day 5 of week (Fri): Production (Writing/Speaking) OR Intensive Pacing & Weakness Drilling
  const targetQt = qtEntry.qType;
  const targetSec = prodMod.hasProductiveExam ? prodSec : qtEntry.section;
  const studyTasks: DailyStudyTask[] = prodMod.hasProductiveExam
    ? [
        {
          id: `${guide.variantId}-d${dayNumber}-s1`,
          group: 'study',
          title: `Bedah Rubrik & Kerangka ${prodSec.officialName}`,
          detail: `Pelajari struktur respons standar: "${formulaForSection(prodSec, weekNumber)}" dan rubrik penilaian resmi.`,
          estimatedMinutes: 15,
          skillTag: prodMod.skillTag,
          actionLabel: 'Buka Panduan Rubrik',
          actionTarget: { kind: 'guide', subTab: 'sections', sectionId: prodSec.id },
          requirement: {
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
          estimatedMinutes: 10,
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
          estimatedMinutes: 15,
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
          title: `Latihan Aktif: ${prodMod.label}`,
          detail:
            'Perkuat daya ingat aktif melalui latihan menulis/pengucapan atau simulasi konteks kalimat.',
          estimatedMinutes: 15,
          skillTag: prodMod.skillTag,
          actionLabel: 'Buka Modul Aktif',
          actionTarget: { kind: 'view', view: prodMod.view },
          requirement: {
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
          title: `Praktik Produksi di ${prodMod.label}`,
          detail:
            'Selesaikan 1 tugas Writing atau Speaking berbatas waktu beserta penilaian rubrik di Studio AI.',
          estimatedMinutes: 25,
          skillTag: prodMod.skillTag,
          actionLabel: 'Buka Studio AI',
          actionTarget: { kind: 'view', view: prodMod.view },
          requirement: {
            kind: 'studio-activity',
            minItems: 1,
            label: 'Wajib selesaikan 1 sesi Studio Writing/Speaking',
          },
        },
      ]
    : [
        {
          id: `${guide.variantId}-d${dayNumber}-p1`,
          group: 'practice',
          title: `Drilling Kecepatan (${targetSec.officialName} · Min. 75%)`,
          detail: `Kerjakan sesi drilling dengan target ≤ ${targetQt.idealSecPerItem} detik/soal dan akurasi minimal 75%.`,
          estimatedMinutes: 20,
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
      ];

  const totalMinutes = [...studyTasks, ...practiceTasks].reduce(
    (acc, t) => acc + t.estimatedMinutes,
    0
  );

  return {
    dayNumber,
    weekNumber,
    phaseNumber: phase.phase,
    phaseTitle: phase.title,
    dayKind: 'practice',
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

const PLAN_CACHE: Partial<Record<ExamVariantId, DailyStudyPlan>> = {};

export function getDailyStudyPlan(variantId: ExamVariantId): DailyStudyPlan {
  const cached = PLAN_CACHE[variantId];
  if (cached) return cached;

  const guide = getExamGuideBlueprint(variantId);
  const totalDays = DAILY_PROGRAM_DAYS_MAP[variantId] ?? 30;
  const phases = buildPhases(totalDays);
  const allQuestionTypes = getAllQuestionTypes(guide);

  const days: DailyStudyDay[] = [];
  for (let dayNum = 1; dayNum <= totalDays; dayNum += 1) {
    const phase = getPhaseForDay(phases, dayNum);
    if (dayNum === 1) {
      days.push(createDayOne(guide, phase));
    } else if (dayNum >= totalDays - 1) {
      days.push(createFinalPrepDay(guide, dayNum, totalDays, phase));
    } else {
      days.push(buildRegularDay(guide, dayNum, phase, allQuestionTypes));
    }
  }

  const avgMinutesPerDay = Math.round(
    days.reduce((acc, d) => acc + d.totalMinutes, 0) / Math.max(1, days.length)
  );

  const plan: DailyStudyPlan = {
    variantId,
    language: guide.language,
    totalDays,
    avgMinutesPerDay,
    phases,
    days,
  };

  PLAN_CACHE[variantId] = plan;
  return plan;
}

export interface DailyPlanComputedStats {
  activeDay: number;
  completedDaysCount: number;
  totalDays: number;
  completionPct: number;
  remainingDays: number;
  daysUntilExam: number | null;
  recommendedPace: 'normal' | 'intensive';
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

export function isWaitingForNextCalendarDay(
  progress: DailyPlanUserProgress | undefined,
  nowTs: number
): boolean {
  if (!progress?.lastCompletedDayDate) return false;
  const todayStr = getTodayDateStr(nowTs);
  // If user already completed a day today, next day unlocks tomorrow (next local calendar date)
  return progress.lastCompletedDayDate >= todayStr;
}

export function computeDailyPlanStats(
  plan: DailyStudyPlan,
  progress?: DailyPlanUserProgress,
  nowTs: number = Date.now()
): DailyPlanComputedStats {
  const completedSet = new Set(progress?.completedDays ?? []);
  const activeDay = Math.min(plan.totalDays, Math.max(1, progress?.activeDay ?? 1));
  const completedDaysCount = completedSet.size;
  const completionPct = Math.round((completedDaysCount / Math.max(1, plan.totalDays)) * 100);
  const remainingDays = Math.max(0, plan.totalDays - completedDaysCount);

  let daysUntilExam: number | null = null;
  if (progress?.targetExamDate) {
    const targetMs = new Date(`${progress.targetExamDate}T00:00:00`).getTime();
    if (!Number.isNaN(targetMs)) {
      const today = new Date(nowTs);
      today.setHours(0, 0, 0, 0);
      daysUntilExam = Math.ceil((targetMs - today.getTime()) / (24 * 60 * 60 * 1000));
    }
  }

  const recommendedPace: 'normal' | 'intensive' =
    daysUntilExam !== null && daysUntilExam > 0 && daysUntilExam < remainingDays
      ? 'intensive'
      : progress?.paceMode ?? 'normal';

  const waitingTomorrow =
    completedDaysCount < plan.totalDays && isWaitingForNextCalendarDay(progress, nowTs);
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

  // Already-completed historical days always remain verified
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
  // For Day 1, accept attempts from today or earlier; for Day 2+, accept attempts since day was unlocked (or today)
  const rawUnlockTs = progress?.dayUnlockedAt?.[dayNumber];
  const sessionCutoffMs =
    dayNumber === 1
      ? 0
      : rawUnlockTs !== undefined
      ? Math.min(rawUnlockTs - 60_000, todayStartMs)
      : todayStartMs;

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

  // Default: 'study-visit' — Must open the study module first, then confirm completion (or auto-verify via real activity today)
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
    // Edge case: earlier day wasn't marked done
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
