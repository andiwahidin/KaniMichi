import type { CurriculumDataset } from '../data/curriculum';
import { getExamVariantMeta } from '../data/examPackageLoader';
import type { UserState } from '../types/curriculum';
import type {
  ExamPackageManifestItem,
  ExamVariantId,
} from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type {
  AdaptiveDailyMission,
  DailyMinutesOption,
  DiagnosticAttemptRecord,
  ExamStudyPlan,
  PassReadinessReport,
  ReadinessStatusTier,
  RemediationQueueItem,
  SectionReadinessMetric,
  StudyPhaseId,
} from '../types/readiness';
import { getTodayDateStr } from './srs';

export interface ExamScoringBenchmark {
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  minScore: number;
  maxScore: number;
  defaultTargetScore: number;
  passingScore: number;
  /** Minimum accuracy (%) needed to hit default passing score */
  passingAccuracyPct: number;
  hasSectionalCutoff: boolean;
  /** Minimum section accuracy (%) to safely clear sectional cutoff */
  sectionCutoffMinPct: number;
  /** Recommended average seconds per question */
  targetSecPerQuestion: number;
  targetOptions: { score: number; label: string }[];
  formatScore: (score: number) => string;
  accuracyToScore: (accuracyPct: number) => number;
  scoreToRequiredAccuracy: (targetScore: number) => number;
}

const makeJlptBenchmark = (
  variantId: ExamVariantId,
  passingScore: number,
  defaultTargetScore: number
): ExamScoringBenchmark => ({
  variantId,
  language: 'ja',
  minScore: 0,
  maxScore: 180,
  defaultTargetScore,
  passingScore,
  passingAccuracyPct: Math.round((passingScore / 180) * 100),
  hasSectionalCutoff: true,
  sectionCutoffMinPct: 38, // Official 19/60 ≈ 31.7%, safety margin 38%
  targetSecPerQuestion: 48,
  targetOptions: [
    { score: passingScore, label: `Lulus Standar (${passingScore}/180)` },
    { score: Math.min(180, passingScore + 25), label: `Lulus Aman (${Math.min(180, passingScore + 25)}/180)` },
    { score: Math.min(180, passingScore + 50), label: `Skor Tinggi (${Math.min(180, passingScore + 50)}/180)` },
  ],
  formatScore: (s) => `${Math.round(s)} / 180`,
  accuracyToScore: (pct) => Math.round((Math.max(0, Math.min(100, pct)) / 100) * 180),
  scoreToRequiredAccuracy: (t) => Math.max(40, Math.min(96, Math.round((t / 180) * 100))),
});

export const EXAM_BENCHMARKS: Record<ExamVariantId, ExamScoringBenchmark> = {
  'jlpt-n5': makeJlptBenchmark('jlpt-n5', 80, 105),
  'jlpt-n4': makeJlptBenchmark('jlpt-n4', 90, 115),
  'jlpt-n3': makeJlptBenchmark('jlpt-n3', 95, 120),
  'jlpt-n2': makeJlptBenchmark('jlpt-n2', 90, 115),
  'jlpt-n1': makeJlptBenchmark('jlpt-n1', 100, 125),
  'toefl-itp': {
    variantId: 'toefl-itp',
    language: 'en',
    minScore: 310,
    maxScore: 677,
    defaultTargetScore: 550,
    passingScore: 500,
    passingAccuracyPct: 65,
    hasSectionalCutoff: false,
    sectionCutoffMinPct: 50,
    targetSecPerQuestion: 42,
    targetOptions: [
      { score: 500, label: 'Target 500 (S1 / Standar)' },
      { score: 550, label: 'Target 550 (S2 / Beasiswa)' },
      { score: 600, label: 'Target 600+ (Unggul)' },
    ],
    formatScore: (s) => `${Math.round(s)} / 677`,
    accuracyToScore: (pct) => Math.round(310 + (Math.max(0, Math.min(100, pct)) / 100) * 367),
    scoreToRequiredAccuracy: (t) => Math.max(45, Math.min(96, Math.round(((t - 310) / 367) * 100))),
  },
  'toefl-ibt': {
    variantId: 'toefl-ibt',
    language: 'en',
    minScore: 0,
    maxScore: 120,
    defaultTargetScore: 90,
    passingScore: 80,
    passingAccuracyPct: 67,
    hasSectionalCutoff: true,
    sectionCutoffMinPct: 55,
    targetSecPerQuestion: 55,
    targetOptions: [
      { score: 80, label: 'Target 80 / 120 (Dasar)' },
      { score: 90, label: 'Target 90 / 120 (Beasiswa)' },
      { score: 105, label: 'Target 105 / 120 (Top Univ)' },
    ],
    formatScore: (s) => `${Math.round(s)} / 120`,
    accuracyToScore: (pct) => Math.round((Math.max(0, Math.min(100, pct)) / 100) * 120),
    scoreToRequiredAccuracy: (t) => Math.max(45, Math.min(96, Math.round((t / 120) * 100))),
  },
  ielts: {
    variantId: 'ielts',
    language: 'en',
    minScore: 0,
    maxScore: 9,
    defaultTargetScore: 6.5,
    passingScore: 6.0,
    passingAccuracyPct: 67,
    hasSectionalCutoff: true,
    sectionCutoffMinPct: 55,
    targetSecPerQuestion: 60,
    targetOptions: [
      { score: 6.0, label: 'Band 6.0 (Standar)' },
      { score: 6.5, label: 'Band 6.5 (Beasiswa / S2)' },
      { score: 7.5, label: 'Band 7.5 (Kompetitif)' },
    ],
    formatScore: (s) => `Band ${(Math.round(s * 2) / 2).toFixed(1)}`,
    accuracyToScore: (pct) => {
      const clamped = Math.max(0, Math.min(100, pct));
      const raw = 3.0 + (clamped / 100) * 6.0;
      return Math.round(raw * 2) / 2;
    },
    scoreToRequiredAccuracy: (t) => Math.max(45, Math.min(96, Math.round(((t - 3.0) / 6.0) * 100))),
  },
  toeic: {
    variantId: 'toeic',
    language: 'en',
    minScore: 10,
    maxScore: 990,
    defaultTargetScore: 785,
    passingScore: 650,
    passingAccuracyPct: 66,
    hasSectionalCutoff: false,
    sectionCutoffMinPct: 50,
    targetSecPerQuestion: 36,
    targetOptions: [
      { score: 650, label: 'Target 650 (Menengah)' },
      { score: 785, label: 'Target 785 (Profesional)' },
      { score: 900, label: 'Target 900 (Mahir)' },
    ],
    formatScore: (s) => `${Math.round(s / 5) * 5} / 990`,
    accuracyToScore: (pct) => Math.round((10 + (Math.max(0, Math.min(100, pct)) / 100) * 980) / 5) * 5,
    scoreToRequiredAccuracy: (t) => Math.max(45, Math.min(96, Math.round(((t - 10) / 980) * 100))),
  },
  toafl: {
    variantId: 'toafl',
    language: 'ar',
    minScore: 310,
    maxScore: 677,
    defaultTargetScore: 500,
    passingScore: 450,
    passingAccuracyPct: 55,
    hasSectionalCutoff: false,
    sectionCutoffMinPct: 45,
    targetSecPerQuestion: 45,
    targetOptions: [
      { score: 450, label: 'Target 450 (S1 / Standar)' },
      { score: 500, label: 'Target 500 (S2 / Beasiswa)' },
      { score: 575, label: 'Target 575+ (Unggul)' },
    ],
    formatScore: (s) => `${Math.round(s)} / 677`,
    accuracyToScore: (pct) => Math.round(310 + (Math.max(0, Math.min(100, pct)) / 100) * 367),
    scoreToRequiredAccuracy: (t) => Math.max(40, Math.min(96, Math.round(((t - 310) / 367) * 100))),
  },
  'topik-1': {
    variantId: 'topik-1',
    language: 'ko',
    minScore: 0,
    maxScore: 200,
    defaultTargetScore: 140,
    passingScore: 80,
    passingAccuracyPct: 70,
    hasSectionalCutoff: false,
    sectionCutoffMinPct: 40,
    targetSecPerQuestion: 55,
    targetOptions: [
      { score: 80, label: 'Target 1급 (≥ 80 / 200)' },
      { score: 140, label: 'Target 2급 (≥ 140 / 200)' },
      { score: 170, label: 'Skor Unggul (170+ / 200)' },
    ],
    formatScore: (s) => `${Math.round(s)} / 200`,
    accuracyToScore: (pct) => Math.round((Math.max(0, Math.min(100, pct)) / 100) * 200),
    scoreToRequiredAccuracy: (t) => Math.max(40, Math.min(96, Math.round((t / 200) * 100))),
  },
  'topik-2': {
    variantId: 'topik-2',
    language: 'ko',
    minScore: 0,
    maxScore: 300,
    defaultTargetScore: 150,
    passingScore: 120,
    passingAccuracyPct: 50,
    hasSectionalCutoff: false,
    sectionCutoffMinPct: 40,
    targetSecPerQuestion: 65,
    targetOptions: [
      { score: 120, label: 'Target 3급 (≥ 120 / 300)' },
      { score: 150, label: 'Target 4급 (≥ 150 / 300 · S1/S2)' },
      { score: 190, label: 'Target 5급 (≥ 190 / 300)' },
      { score: 230, label: 'Target 6급 (≥ 230 / 300 · Mahir)' },
    ],
    formatScore: (s) => `${Math.round(s)} / 300`,
    accuracyToScore: (pct) => Math.round((Math.max(0, Math.min(100, pct)) / 100) * 300),
    scoreToRequiredAccuracy: (t) => Math.max(40, Math.min(96, Math.round((t / 300) * 100))),
  },
};

export function getDefaultVariantForLanguage(
  language: SupportedLanguageId,
  currentLevel = 1
): ExamVariantId {
  if (language === 'ja') {
    if (currentLevel <= 6) return 'jlpt-n5';
    if (currentLevel <= 14) return 'jlpt-n4';
    if (currentLevel <= 26) return 'jlpt-n3';
    if (currentLevel <= 38) return 'jlpt-n2';
    return 'jlpt-n1';
  }
  if (language === 'ar') return 'toafl';
  if (language === 'ko') return 'topik-1';
  return 'toefl-itp';
}

export function getDefaultExamDateStr(daysAhead = 60): string {
  const d = new Date(Date.now() + daysAhead * 86_400_000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function resolveStudyPlanForLanguage(
  state: UserState,
  language: SupportedLanguageId,
  overrideVariantId?: ExamVariantId
): ExamStudyPlan {
  const saved = state.examStudyPlans?.[language];
  const variantId =
    overrideVariantId ??
    saved?.variantId ??
    getDefaultVariantForLanguage(language, state.currentLevel);
  const bench = EXAM_BENCHMARKS[variantId];

  if (saved && saved.variantId === variantId) {
    return saved;
  }

  return {
    language,
    variantId,
    targetScore: bench.defaultTargetScore,
    targetScoreLabel: bench.formatScore(bench.defaultTargetScore),
    examDate: saved?.examDate || getDefaultExamDateStr(60),
    dailyMinutes: (saved?.dailyMinutes ?? 30) as DailyMinutesOption,
    createdAt: saved?.createdAt ?? Date.now(),
    updatedAt: saved?.updatedAt ?? Date.now(),
  };
}

export function computeDaysUntilExam(examDateStr: string, nowTs = Date.now()): number {
  const parsed = new Date(`${examDateStr}T00:00:00`).getTime();
  if (!Number.isFinite(parsed)) return 60;
  const diffDays = Math.ceil((parsed - nowTs) / 86_400_000);
  return Math.max(0, diffDays);
}

export function determineStudyPhase(daysUntilExam: number): {
  id: StudyPhaseId;
  label: string;
  focus: string;
} {
  if (daysUntilExam <= 7) {
    return {
      id: 'pre-exam',
      label: 'Fase 4 · Pemantapan Pra-Ujian',
      focus: 'Tuntaskan antrean soal salah, jaga ritme waktu, dan lakukan 1 simulasi penuh atau diagnostik akhir.',
    };
  }
  if (daysUntilExam <= 20) {
    return {
      id: 'speed-traps',
      label: 'Fase 3 · Kecepatan & Jebakan Soal',
      focus: 'Kuasai pola pengecoh khas ujian di Lab Jebakan Soal dan tingkatkan kecepatan baca & dengar.',
    };
  }
  if (daysUntilExam <= 45) {
    return {
      id: 'weakness',
      label: 'Fase 2 · Tutup Celah Kelemahan',
      focus: 'Prioritaskan seksi dengan akurasi terendah agar aman dari ambang batas minimum (cutoff).',
    };
  }
  return {
    id: 'foundation',
    label: 'Fase 1 · Penguatan Fondasi Aktif',
    focus: 'Bangun fondasi kosakata, tata bahasa, dan pemahaman kalimat kontekstual secara konsisten setiap hari.',
  };
}

function getJlptLevelRange(variantId: ExamVariantId): [number, number] {
  switch (variantId) {
    case 'jlpt-n5':
      return [1, 6];
    case 'jlpt-n4':
      return [7, 14];
    case 'jlpt-n3':
      return [15, 26];
    case 'jlpt-n2':
      return [27, 38];
    case 'jlpt-n1':
      return [39, 60];
    default:
      return [1, 6];
  }
}

function computeFoundationCoverage(
  state: UserState,
  dataset: CurriculumDataset | null,
  variantId: ExamVariantId,
  language: SupportedLanguageId
): number {
  if (language === 'ja') {
    const [minLvl, maxLvl] = getJlptLevelRange(variantId);
    let totalTargetItems = 0;
    let learnedItems = 0;
    let guruPlusItems = 0;

    if (dataset) {
      for (let lvl = minLvl; lvl <= maxLvl; lvl += 1) {
        const list = dataset.byLevel[lvl] ?? [];
        totalTargetItems += list.length;
        for (const it of list) {
          const prog = state.progress[it.id];
          if (prog && prog.srsStage !== null && prog.srsStage >= 1) {
            learnedItems += 1;
            if (prog.srsStage >= 5) guruPlusItems += 1;
          }
        }
      }
    }

    const srsCoverage =
      totalTargetItems > 0
        ? Math.min(100, Math.round(((learnedItems * 0.7 + guruPlusItems * 0.3) / totalTargetItems) * 100))
        : 0;

    const grammarCount = Object.values(state.grammarProgress ?? {}).filter(
      (g) => g.srsStage >= 1
    ).length;
    const grammarCoverage = Math.min(100, Math.round((grammarCount / 40) * 100));

    return Math.round(srsCoverage * 0.7 + grammarCoverage * 0.3);
  }

  // English / Arabic foundation from langSrsProgress & langPracticeProgress
  const langItems = Object.values(state.langSrsProgress ?? {}).filter((p) => p.lang === language);
  const learned = langItems.filter((p) => p.srsStage >= 1).length;
  const stable = langItems.filter((p) => p.srsStage >= 4).length;
  const practiceDone = Object.values(state.langPracticeProgress ?? {}).filter(
    (p) => p.lang === language && p.attempts > 0
  ).length;

  const srsScore = Math.min(100, Math.round(((learned * 0.7 + stable * 0.3) / 60) * 100));
  const practiceScore = Math.min(100, Math.round((practiceDone / 12) * 100));
  return Math.round(srsScore * 0.65 + practiceScore * 0.35);
}

function computeConsistencyAndPace(
  state: UserState,
  latestDiagnostic: DiagnosticAttemptRecord | null,
  bench: ExamScoringBenchmark
): number {
  const today = new Date();
  const activeDates = new Set<string>();
  let recent7Reviews = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(today.getTime() - i * 86_400_000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const entry = state.history.find((h) => h.date === key);
    if (entry && (entry.reviewsCompleted > 0 || entry.lessonsCompleted > 0)) {
      activeDates.add(key);
      recent7Reviews += entry.reviewsCompleted + entry.lessonsCompleted;
    }
  }
  const activeDaysPct = Math.round((activeDates.size / 7) * 100);
  const streakBonus = Math.min(100, state.streakDays * 14);
  const volumeScore = Math.min(100, Math.round((recent7Reviews / 60) * 100));
  const consistencyScore = Math.round(activeDaysPct * 0.45 + streakBonus * 0.25 + volumeScore * 0.3);

  if (!latestDiagnostic || latestDiagnostic.avgTimePerQuestionSec <= 0) {
    return consistencyScore;
  }

  const ratio = latestDiagnostic.avgTimePerQuestionSec / bench.targetSecPerQuestion;
  const paceScore =
    ratio <= 1.05 ? 100 : ratio <= 1.3 ? 82 : ratio <= 1.6 ? 64 : 45;
  return Math.round(consistencyScore * 0.6 + paceScore * 0.4);
}

/**
 * Hitung probabilitas kelulusan (0–99%) secara transparan dari 4 pilar terukur.
 */
export function calculatePassProbabilityFromPillars(
  examMasteryPct: number,
  requiredAccuracyPct: number,
  cutoffSafetyPct: number,
  foundationCoveragePct: number,
  consistencyAndPacePct: number,
  hasTestedExamData: boolean
): number {
  // Normalize exam mastery relative to the student's target passing accuracy
  const relativeMastery = Math.max(
    0,
    Math.min(100, Math.round(50 + ((examMasteryPct - requiredAccuracyPct) / Math.max(25, 100 - requiredAccuracyPct)) * 45))
  );

  const weighted =
    relativeMastery * 0.45 +
    cutoffSafetyPct * 0.25 +
    foundationCoveragePct * 0.2 +
    consistencyAndPacePct * 0.1;

  // Cap upper bound slightly if user has never taken a diagnostic or full mock yet
  const capped = hasTestedExamData ? weighted : Math.min(62, weighted);
  return Math.max(5, Math.min(98, Math.round(capped)));
}

export function computePassReadinessReport(params: {
  state: UserState;
  dataset: CurriculumDataset | null;
  language: SupportedLanguageId;
  manifestItems: ExamPackageManifestItem[];
  overrideVariantId?: ExamVariantId;
  nowTs?: number;
}): PassReadinessReport {
  const { state, dataset, language, manifestItems, overrideVariantId, nowTs = Date.now() } = params;
  const plan = resolveStudyPlanForLanguage(state, language, overrideVariantId);
  const variantId = plan.variantId;
  const bench = EXAM_BENCHMARKS[variantId];
  const variantMeta = getExamVariantMeta(variantId);
  const daysUntilExam = computeDaysUntilExam(plan.examDate, nowTs);
  const phase = determineStudyPhase(daysUntilExam);
  const requiredAccuracyPct = bench.scoreToRequiredAccuracy(plan.targetScore);

  const variantDiags = (state.diagnosticHistory ?? [])
    .filter((d) => d.variantId === variantId)
    .sort((a, b) => b.completedAt - a.completedAt);
  const latestDiagnostic = variantDiags[0] ?? null;
  const previousDiagnostic = variantDiags[1] ?? null;

  const variantFullAttempts = (state.fullExamAttempts ?? [])
    .filter((a) => a.variantId === variantId)
    .sort((a, b) => b.completedAt - a.completedAt);

  // Build section skeleton from manifest items for this variant
  const sectionMap = new Map<
    string,
    {
      sectionId: string;
      sectionTitle: string;
      attempts: number;
      correct: number;
      weakestSubTypeId?: string;
      weakestSubTypeLabel?: string;
      weakestSubTypeAcc: number;
    }
  >();

  const variantManifests = manifestItems.filter((m) => m.variantId === variantId);
  for (const pkg of variantManifests) {
    for (const sec of pkg.sections ?? []) {
      if (sec.sectionKind === 'writing' || sec.sectionKind === 'speaking') continue;
      if (!sectionMap.has(sec.id)) {
        sectionMap.set(sec.id, {
          sectionId: sec.id,
          sectionTitle: sec.title,
          attempts: 0,
          correct: 0,
          weakestSubTypeAcc: 101,
        });
      }
    }
  }

  // Merge component stats into sectionMap and build Remediation Queue
  const remediationQueue: RemediationQueueItem[] = [];
  const prefix = `${variantId}::`;
  let totalCompAttempts = 0;
  let totalCompCorrect = 0;

  for (const [key, stat] of Object.entries(state.examComponentStats ?? {})) {
    if (!key.startsWith(prefix)) continue;
    totalCompAttempts += stat.attempts;
    totalCompCorrect += stat.correct;

    const acc = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
    const secEntry = sectionMap.get(stat.sectionId) ?? {
      sectionId: stat.sectionId,
      sectionTitle: stat.sectionTitle,
      attempts: 0,
      correct: 0,
      weakestSubTypeAcc: 101,
    };
    secEntry.attempts += stat.attempts;
    secEntry.correct += stat.correct;
    if (acc < secEntry.weakestSubTypeAcc) {
      secEntry.weakestSubTypeAcc = acc;
      secEntry.weakestSubTypeId = stat.subTypeId;
      secEntry.weakestSubTypeLabel = stat.subTypeLabel;
    }
    sectionMap.set(stat.sectionId, secEntry);

    if (acc < 82) {
      const wrongCount = Math.max(0, stat.attempts - stat.correct);
      remediationQueue.push({
        key,
        sectionId: stat.sectionId,
        sectionTitle: stat.sectionTitle,
        subTypeId: stat.subTypeId,
        subTypeLabel: stat.subTypeLabel,
        accuracyPct: acc,
        attempts: stat.attempts,
        wrongCount,
        priority: acc < 55 ? 'critical' : acc < 72 ? 'high' : 'medium',
      });
    }
  }

  remediationQueue.sort((a, b) => {
    const pRank = { critical: 0, high: 1, medium: 2 };
    if (pRank[a.priority] !== pRank[b.priority]) return pRank[a.priority] - pRank[b.priority];
    return a.accuracyPct - b.accuracyPct;
  });

  // Also fall back to latestDiagnostic section stats if examComponentStats is empty for a section
  if (latestDiagnostic) {
    for (const ds of latestDiagnostic.sections) {
      const existing = sectionMap.get(ds.sectionId);
      if (!existing) {
        sectionMap.set(ds.sectionId, {
          sectionId: ds.sectionId,
          sectionTitle: ds.sectionTitle,
          attempts: ds.total,
          correct: ds.correct,
          weakestSubTypeAcc: ds.accuracyPct,
        });
      } else if (existing.attempts === 0) {
        existing.attempts = ds.total;
        existing.correct = ds.correct;
      }
    }
  }

  const totalWrongQueueCount = (state.examWrongQuestionIds?.[variantId] ?? []).length;

  const sectionMetrics: SectionReadinessMetric[] = Array.from(sectionMap.values()).map((s) => {
    const acc = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : null;
    let cutoffStatus: SectionReadinessMetric['cutoffStatus'] = 'untested';
    if (acc !== null) {
      if (acc < bench.sectionCutoffMinPct) cutoffStatus = 'critical';
      else if (acc < bench.sectionCutoffMinPct + 14) cutoffStatus = 'borderline';
      else cutoffStatus = 'safe';
    }
    return {
      sectionId: s.sectionId,
      sectionTitle: s.sectionTitle,
      accuracyPct: acc,
      attempts: s.attempts,
      cutoffMinPct: bench.sectionCutoffMinPct,
      cutoffStatus,
      wrongQueueCount: Math.max(0, s.attempts - s.correct),
      weakestSubTypeId: s.weakestSubTypeId,
      weakestSubTypeLabel: s.weakestSubTypeLabel,
    };
  });

  // Determine overall exam mastery %
  const testedSections = sectionMetrics.filter((s) => s.accuracyPct !== null);
  const hasTestedExamData = totalCompAttempts > 0 || Boolean(latestDiagnostic) || variantFullAttempts.length > 0;
  const foundationCoveragePct = computeFoundationCoverage(state, dataset, variantId, language);
  const consistencyAndPacePct = computeConsistencyAndPace(state, latestDiagnostic, bench);

  const latestFullAcc =
    variantFullAttempts[0] && variantFullAttempts[0].totalQuestions > 0
      ? Math.round((variantFullAttempts[0].totalCorrect / variantFullAttempts[0].totalQuestions) * 100)
      : null;

  let examMasteryPct = 0;
  if (totalCompAttempts > 0) {
    const compAcc = Math.round((totalCompCorrect / totalCompAttempts) * 100);
    if (latestDiagnostic && latestFullAcc !== null) {
      examMasteryPct = Math.round(
        compAcc * 0.45 + latestDiagnostic.accuracyPct * 0.25 + latestFullAcc * 0.3
      );
    } else if (latestDiagnostic) {
      examMasteryPct = Math.round(compAcc * 0.6 + latestDiagnostic.accuracyPct * 0.4);
    } else if (latestFullAcc !== null) {
      examMasteryPct = Math.round(compAcc * 0.55 + latestFullAcc * 0.45);
    } else {
      examMasteryPct = compAcc;
    }
  } else if (latestDiagnostic) {
    examMasteryPct = latestDiagnostic.accuracyPct;
  } else if (latestFullAcc !== null) {
    examMasteryPct = latestFullAcc;
  } else {
    // Baseline estimate from foundation coverage before first diagnostic
    examMasteryPct = Math.round(28 + foundationCoveragePct * 0.42);
  }

  // Cutoff safety pillar
  let cutoffSafetyPct = 50;
  let bottleneckSection: SectionReadinessMetric | null = null;
  if (testedSections.length > 0) {
    const sortedByAcc = [...testedSections].sort(
      (a, b) => (a.accuracyPct ?? 100) - (b.accuracyPct ?? 100)
    );
    bottleneckSection = sortedByAcc[0];
    const minSecAcc = bottleneckSection.accuracyPct ?? 0;
    const criticalCount = testedSections.filter((s) => s.cutoffStatus === 'critical').length;
    const borderlineCount = testedSections.filter((s) => s.cutoffStatus === 'borderline').length;
    if (criticalCount > 0) {
      cutoffSafetyPct = Math.max(10, Math.min(44, Math.round((minSecAcc / bench.sectionCutoffMinPct) * 42)));
    } else if (borderlineCount > 0) {
      cutoffSafetyPct = Math.max(55, Math.min(78, Math.round(55 + (minSecAcc - bench.sectionCutoffMinPct) * 1.4)));
    } else {
      cutoffSafetyPct = Math.min(100, Math.round(80 + Math.min(20, (minSecAcc - bench.sectionCutoffMinPct) * 0.6)));
    }
  } else {
    cutoffSafetyPct = Math.min(60, Math.round(35 + foundationCoveragePct * 0.3));
  }

  const passProbabilityPct = calculatePassProbabilityFromPillars(
    examMasteryPct,
    requiredAccuracyPct,
    cutoffSafetyPct,
    foundationCoveragePct,
    consistencyAndPacePct,
    hasTestedExamData
  );

  const hasCriticalCutoff = testedSections.some((s) => s.cutoffStatus === 'critical');
  let statusTier: ReadinessStatusTier;
  let statusLabel: string;
  let statusSummary: string;

  if (hasCriticalCutoff) {
    statusTier = 'cutoff-risk';
    statusLabel = 'Rawan Nilai Minimum Seksi';
    statusSummary = `Seksi "${bottleneckSection?.sectionTitle}" masih di bawah ambang aman (${bottleneckSection?.accuracyPct}% < ${bench.sectionCutoffMinPct}%). Perbaiki seksi ini terlebih dahulu agar tidak gugur cutoff.`;
  } else if (passProbabilityPct >= 78 && hasTestedExamData) {
    statusTier = 'ready';
    statusLabel = 'Siap Lulus Target';
    statusSummary = `Akurasi dan keseimbangan tiap seksi sudah melampaui standar ${variantMeta.label}. Pertahankan ritme latihan dan simulasi waktu penuh.`;
  } else if (passProbabilityPct >= 58) {
    statusTier = 'close';
    statusLabel = 'Mendekati Target Lulus';
    statusSummary = hasTestedExamData
      ? `Fondasi sudah terbentuk. Fokus menuntaskan antrean kelemahan & Lab Jebakan Soal untuk menembus peluang lulus di atas 80%.`
      : `Lakukan 1 Tes Diagnostik Cepat (12 soal) agar sistem dapat memetakan kelemahan spesifik per seksi secara akurat.`;
  } else {
    statusTier = 'foundation';
    statusLabel = 'Perlu Penguatan Fondasi';
    statusSummary = hasTestedExamData
      ? `Perkuat pemahaman kosakata/tata bahasa dalam konteks kalimat aktif dan kerjakan perbaikan sub-tipe kritis setiap hari.`
      : `Mulai dari Tes Diagnostik Cepat untuk mengukur posisi awal, lalu ikuti misi harian sesuai fase persiapan Anda.`;
  }

  const estimatedScaledScore = bench.accuracyToScore(examMasteryPct);
  const estimatedScaledLabel = bench.formatScore(estimatedScaledScore);

  // Build 4 Adaptive Daily Missions with auto-detection of today's activity
  const todayStr = getTodayDateStr(nowTs);
  const manualDoneSet = new Set(state.dailyMissionProgress?.[todayStr]?.completedIds ?? []);
  const todayHistory = state.history.find((h) => h.date === todayStr);
  const todaySrsCount = (todayHistory?.reviewsCompleted ?? 0) + (todayHistory?.lessonsCompleted ?? 0);
  const todayStart = new Date(`${todayStr}T00:00:00`).getTime();
  const todayDiagDone = (state.diagnosticHistory ?? []).some(
    (d) => d.variantId === variantId && d.completedAt >= todayStart
  );
  const todayClozeDone = (state.activeLabHistory ?? []).some(
    (s) => s.language === language && s.mode === 'cloze' && s.completedAt >= todayStart
  );
  const todayTrapDone = (state.activeLabHistory ?? []).some(
    (s) => s.language === language && s.mode === 'trap' && s.completedAt >= todayStart
  );
  const todayDrillDone = (state.examDrillingHistory ?? []).some(
    (d) => d.variantId === variantId && d.completedAt >= todayStart
  );

  const srsTargetCount = plan.dailyMinutes <= 15 ? 10 : plan.dailyMinutes <= 30 ? 15 : 25;
  const topRem = remediationQueue[0];
  const dailyMissions: AdaptiveDailyMission[] = [];

  // Mission 1: Diagnostic if never done, else Targeted Remediation Drill
  if (!latestDiagnostic) {
    dailyMissions.push({
      id: `diag-${variantId}`,
      title: `Tes Diagnostik Awal ${variantMeta.shortLabel}`,
      subtitle: '12 soal lintas seksi (~10 menit) untuk memetakan kekuatan, kelemahan, dan peluang lulus awal.',
      estimatedMin: 10,
      category: 'diagnostic',
      autoCompleted: todayDiagDone || manualDoneSet.has(`diag-${variantId}`),
      progressLabel: todayDiagDone ? 'Selesai hari ini' : 'Belum diuji',
      ctaLabel: 'Mulai Diagnostik',
      actionType: 'open-diagnostic',
    });
  } else if (topRem) {
    dailyMissions.push({
      id: `rem-${topRem.subTypeId}`,
      title: `Perbaiki Kelemahan: ${topRem.subTypeLabel}`,
      subtitle: `Akurasi saat ini ${topRem.accuracyPct}% di seksi ${topRem.sectionTitle}. Latihan mikro 5–8 soal untuk menutup celah skor.`,
      estimatedMin: 8,
      category: 'remediation',
      autoCompleted: todayDrillDone || todayTrapDone || manualDoneSet.has(`rem-${topRem.subTypeId}`),
      progressLabel: todayDrillDone || todayTrapDone ? 'Latihan tuntas' : `${topRem.accuracyPct}% akurasi`,
      ctaLabel: 'Latih Sekarang',
      actionType: 'go-exam-drill',
      targetSectionId: topRem.sectionId,
      targetSubTypeId: topRem.subTypeId,
    });
  } else {
    dailyMissions.push({
      id: `diag-recheck-${variantId}`,
      title: `Cek Progres Diagnostik ${variantMeta.shortLabel}`,
      subtitle: 'Uji ulang 12 soal lintas seksi untuk mengukur kenaikan peluang lulus terbaru.',
      estimatedMin: 10,
      category: 'diagnostic',
      autoCompleted: todayDiagDone || manualDoneSet.has(`diag-recheck-${variantId}`),
      progressLabel: todayDiagDone ? 'Selesai' : 'Siap diuji',
      ctaLabel: 'Uji Ulang',
      actionType: 'open-diagnostic',
    });
  }

  // Mission 2: Active Comprehension — Contextual Cloze
  dailyMissions.push({
    id: `cloze-${language}`,
    title: 'Lab Lengkapi Kalimat Kontekstual',
    subtitle: 'Ubah hafalan kata pasif menjadi pemahaman konteks kalimat aktif dengan petunjuk makna & audio.',
    estimatedMin: plan.dailyMinutes <= 15 ? 5 : 8,
    category: 'active-lab',
    autoCompleted: todayClozeDone || manualDoneSet.has(`cloze-${language}`),
    progressLabel: todayClozeDone ? '1+ sesi selesai' : '0/1 sesi hari ini',
    ctaLabel: 'Buka Lab Kalimat',
    actionType: 'open-cloze',
  });

  // Mission 3: Exam Trap & Distractor Contrast Lab
  dailyMissions.push({
    id: `trap-${variantId}`,
    title: `Bedah Jebakan Soal ${variantMeta.shortLabel}`,
    subtitle: 'Latih ketelitian membedakan jawaban tepat vs pilihan pengecoh yang sering menjatuhkan skor ujian.',
    estimatedMin: plan.dailyMinutes <= 15 ? 5 : 10,
    category: 'active-lab',
    autoCompleted: todayTrapDone || manualDoneSet.has(`trap-${variantId}`),
    progressLabel: todayTrapDone ? '1+ sesi selesai' : '0/1 sesi hari ini',
    ctaLabel: 'Buka Lab Jebakan',
    actionType: 'open-trap',
  });

  // Mission 4: Core SRS / Foundation Review
  dailyMissions.push({
    id: `srs-${language}`,
    title: `Jaga Retensi SRS (${srsTargetCount} butir)`,
    subtitle:
      language === 'ja'
        ? 'Selesaikan ulasan atau pelajaran kanji, kosakata, dan tata bahasa agar memori jangka panjang stabil.'
        : language === 'en'
        ? 'Latih kosakata akademik dan grammar SRS agar kecepatan membaca soal meningkat.'
        : language === 'ko'
        ? 'Ulangi kosakata 어휘 & pola 문법 TOPIK agar cepat memahami bacaan dan audio Korea.'
        : 'Ulangi mufradat & qawaid TOAFL agar cepat mengenali struktur kalimat Fusha.',
    estimatedMin: Math.max(5, Math.round(plan.dailyMinutes * 0.3)),
    category: 'srs',
    autoCompleted: todaySrsCount >= srsTargetCount || manualDoneSet.has(`srs-${language}`),
    progressLabel: `${Math.min(todaySrsCount, srsTargetCount)}/${srsTargetCount} selesai`,
    ctaLabel: 'Buka Latihan SRS',
    actionType: 'go-srs',
  });

  return {
    variantId,
    language,
    passProbabilityPct,
    statusTier,
    statusLabel,
    statusSummary,
    estimatedScaledScore,
    estimatedScaledLabel,
    targetScore: plan.targetScore,
    targetScoreLabel: plan.targetScoreLabel,
    passingBenchmarkLabel: variantMeta.targetScoreLabel,
    hasSectionalCutoff: bench.hasSectionalCutoff,
    daysUntilExam,
    studyPhase: phase.id,
    studyPhaseLabel: phase.label,
    studyPhaseFocus: phase.focus,
    pillars: {
      examMasteryPct,
      cutoffSafetyPct,
      foundationCoveragePct,
      consistencyAndPacePct,
    },
    hasDiagnosticBaseline: Boolean(latestDiagnostic),
    latestDiagnostic,
    previousDiagnostic,
    sectionMetrics,
    bottleneckSection,
    remediationQueue: remediationQueue.slice(0, 6),
    dailyMissions,
    totalWrongQueueCount,
  };
}

/**
 * Simulasi interaktif "Bagaimana Jika": hitung proyeksi peluang lulus saat siswa menaikkan akurasi satu seksi.
 */
export function simulateWhatIfSectionBoost(
  report: PassReadinessReport,
  sectionId: string,
  boostPct: number
): {
  projectedPassProbabilityPct: number;
  deltaPct: number;
  projectedScaledLabel: string;
  clearsCutoffRisk: boolean;
} {
  const bench = EXAM_BENCHMARKS[report.variantId];
  const requiredAccuracyPct = bench.scoreToRequiredAccuracy(report.targetScore);

  const simulatedSections = report.sectionMetrics.map((s) => {
    const base = s.accuracyPct ?? report.pillars.examMasteryPct;
    const boosted = s.sectionId === sectionId ? Math.min(100, base + boostPct) : base;
    return { ...s, simAcc: boosted };
  });

  const avgSimMastery =
    simulatedSections.length > 0
      ? Math.round(
          simulatedSections.reduce((sum, s) => sum + s.simAcc, 0) / simulatedSections.length
        )
      : Math.min(100, report.pillars.examMasteryPct + boostPct);

  const minSimAcc =
    simulatedSections.length > 0
      ? Math.min(...simulatedSections.map((s) => s.simAcc))
      : avgSimMastery;

  const clearsCutoffRisk = minSimAcc >= bench.sectionCutoffMinPct;
  const simCutoffSafety = clearsCutoffRisk
    ? Math.min(100, Math.round(78 + Math.min(22, (minSimAcc - bench.sectionCutoffMinPct) * 0.7)))
    : Math.max(12, Math.round((minSimAcc / bench.sectionCutoffMinPct) * 44));

  const projectedPassProbabilityPct = calculatePassProbabilityFromPillars(
    avgSimMastery,
    requiredAccuracyPct,
    simCutoffSafety,
    report.pillars.foundationCoveragePct,
    report.pillars.consistencyAndPacePct,
    true
  );

  return {
    projectedPassProbabilityPct,
    deltaPct: projectedPassProbabilityPct - report.passProbabilityPct,
    projectedScaledLabel: bench.formatScore(bench.accuracyToScore(avgSimMastery)),
    clearsCutoffRisk,
  };
}
