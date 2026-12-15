import type { CurriculumDataset } from '../data/curriculum';
import type { UserState } from '../types/curriculum';
import type {
  ExamPackageQuestion,
  ExamSectionSpec,
  ExamSectionSubTypeMeta,
  ExamStimulus,
  ExamVariantId,
  FullExamPackage,
} from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type {
  AdaptivePlacementRecord,
  AiGeneratedQuestionItem,
  CefrTierCode,
  DecaySimulationResult,
  DecayState,
  ExamScoreEstimate,
  JapaneseTierCode,
  KoreanTierCode,
  LiveProficiencyReport,
  ProficiencySnapshot,
  ProficiencySnapshotSource,
  ProficiencyTierCode,
  SkillRetentionMetric,
  TierMilestone,
  TrajectoryChartPoint,
} from '../types/proficiency';
import { getTodayDateStr } from './srs';

// ---------------------------------------------------------------------------
// 1. Official Tier Milestones (Continuous 0–1000 Index)
// ---------------------------------------------------------------------------

export const JA_MILESTONES: TierMilestone[] = [
  { code: 'Pra-N5', label: 'Pra-JLPT N5', minIndex: 0, maxIndex: 149 },
  { code: 'N5', label: 'JLPT N5', minIndex: 150, maxIndex: 319 },
  { code: 'N4', label: 'JLPT N4', minIndex: 320, maxIndex: 499 },
  { code: 'N3', label: 'JLPT N3', minIndex: 500, maxIndex: 679 },
  { code: 'N2', label: 'JLPT N2', minIndex: 680, maxIndex: 849 },
  { code: 'N1', label: 'JLPT N1', minIndex: 850, maxIndex: 1000 },
];

export const CEFR_MILESTONES: TierMilestone[] = [
  { code: 'A1', label: 'CEFR A1 · Pemula', minIndex: 0, maxIndex: 169 },
  { code: 'A2', label: 'CEFR A2 · Dasar', minIndex: 170, maxIndex: 339 },
  { code: 'B1', label: 'CEFR B1 · Menengah', minIndex: 340, maxIndex: 519 },
  { code: 'B2', label: 'CEFR B2 · Menengah Atas', minIndex: 520, maxIndex: 699 },
  { code: 'C1', label: 'CEFR C1 · Mahir', minIndex: 700, maxIndex: 859 },
  { code: 'C2', label: 'CEFR C2 · Fasih', minIndex: 860, maxIndex: 1000 },
];

export const KO_MILESTONES: TierMilestone[] = [
  { code: 'Pra-1급', label: 'Pra-TOPIK 1급 · Hangul', minIndex: 0, maxIndex: 139 },
  { code: '1급', label: 'TOPIK I · 1급 (Pemula)', minIndex: 140, maxIndex: 279 },
  { code: '2급', label: 'TOPIK I · 2급 (Dasar)', minIndex: 280, maxIndex: 439 },
  { code: '3급', label: 'TOPIK II · 3급 (Menengah 1)', minIndex: 440, maxIndex: 589 },
  { code: '4급', label: 'TOPIK II · 4급 (Menengah 2)', minIndex: 590, maxIndex: 729 },
  { code: '5급', label: 'TOPIK II · 5급 (Mahir 1)', minIndex: 730, maxIndex: 869 },
  { code: '6급', label: 'TOPIK II · 6급 (Mahir 2)', minIndex: 870, maxIndex: 1000 },
];

export function getMilestonesForLanguage(language: SupportedLanguageId): TierMilestone[] {
  if (language === 'ja') return JA_MILESTONES;
  if (language === 'ko') return KO_MILESTONES;
  return CEFR_MILESTONES;
}

export function resolveTierFromIndex(
  language: SupportedLanguageId,
  index: number
): {
  current: TierMilestone;
  next: TierMilestone | null;
  progressInTierPct: number;
  pointsToNextTier: number;
} {
  const clamped = Math.max(0, Math.min(1000, Math.round(index)));
  const milestones = getMilestonesForLanguage(language);
  let idx = milestones.findIndex((m) => clamped >= m.minIndex && clamped <= m.maxIndex);
  if (idx < 0) idx = milestones.length - 1;

  const current = milestones[idx];
  const next = idx < milestones.length - 1 ? milestones[idx + 1] : null;
  const span = Math.max(1, current.maxIndex - current.minIndex + 1);
  const progressInTierPct = Math.max(
    0,
    Math.min(100, Math.round(((clamped - current.minIndex) / span) * 100))
  );
  const pointsToNextTier = next ? Math.max(0, next.minIndex - clamped) : 0;

  return { current, next, progressInTierPct, pointsToNextTier };
}

export function difficultyRankToIndexCenter(
  language: SupportedLanguageId,
  rank: 1 | 2 | 3 | 4 | 5
): number {
  if (language === 'ja') {
    const centers: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 235, // N5
      2: 410, // N4
      3: 590, // N3
      4: 765, // N2
      5: 920, // N1
    };
    return centers[rank];
  }
  if (language === 'ko') {
    const centers: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 210, // 1급
      2: 360, // 2급
      3: 515, // 3급
      4: 660, // 4급
      5: 860, // 5급-6급
    };
    return centers[rank];
  }
  const centers: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 185, // A1/A2
    2: 360, // A2/B1
    3: 545, // B1/B2
    4: 735, // B2/C1
    5: 905, // C1/C2
  };
  return centers[rank];
}

export function difficultyRankToTierCode(
  language: SupportedLanguageId,
  rank: 1 | 2 | 3 | 4 | 5
): ProficiencyTierCode {
  if (language === 'ja') {
    const map: Record<1 | 2 | 3 | 4 | 5, JapaneseTierCode> = {
      1: 'N5',
      2: 'N4',
      3: 'N3',
      4: 'N2',
      5: 'N1',
    };
    return map[rank];
  }
  if (language === 'ko') {
    const map: Record<1 | 2 | 3 | 4 | 5, KoreanTierCode> = {
      1: '1급',
      2: '2급',
      3: '3급',
      4: '4급',
      5: '6급',
    };
    return map[rank];
  }
  const map: Record<1 | 2 | 3 | 4 | 5, CefrTierCode> = {
    1: 'A1',
    2: 'A2',
    3: 'B1',
    4: 'B2',
    5: 'C1',
  };
  return map[rank];
}

// ---------------------------------------------------------------------------
// 2. Index -> Official Exam Score Conversions
// ---------------------------------------------------------------------------

interface JlptTierSpec {
  variantId: ExamVariantId;
  code: JapaneseTierCode;
  minIndex: number;
  passIndex: number;
  maxIndex: number;
  passScore: number;
}

const JLPT_SPECS: JlptTierSpec[] = [
  { variantId: 'jlpt-n5', code: 'N5', minIndex: 0, passIndex: 150, maxIndex: 340, passScore: 80 },
  { variantId: 'jlpt-n4', code: 'N4', minIndex: 150, passIndex: 320, maxIndex: 520, passScore: 90 },
  { variantId: 'jlpt-n3', code: 'N3', minIndex: 320, passIndex: 500, maxIndex: 700, passScore: 95 },
  { variantId: 'jlpt-n2', code: 'N2', minIndex: 500, passIndex: 680, maxIndex: 870, passScore: 90 },
  { variantId: 'jlpt-n1', code: 'N1', minIndex: 680, passIndex: 850, maxIndex: 1000, passScore: 100 },
];

export function mapIndexToJlptScore(index: number, variantId: ExamVariantId): ExamScoreEstimate {
  const spec = JLPT_SPECS.find((s) => s.variantId === variantId) ?? JLPT_SPECS[0];
  const clamped = Math.max(0, Math.min(1000, index));

  let score: number;
  if (clamped <= spec.minIndex) {
    score = Math.max(0, Math.round((clamped / Math.max(1, spec.minIndex)) * 42));
  } else if (clamped <= spec.passIndex) {
    const ratio = (clamped - spec.minIndex) / Math.max(1, spec.passIndex - spec.minIndex);
    score = Math.round(42 + ratio * (spec.passScore - 42));
  } else if (clamped <= spec.maxIndex) {
    const ratio = (clamped - spec.passIndex) / Math.max(1, spec.maxIndex - spec.passIndex);
    score = Math.round(spec.passScore + ratio * (162 - spec.passScore));
  } else {
    const extra = Math.min(1, (clamped - spec.maxIndex) / 150);
    score = Math.round(162 + extra * 18);
  }

  score = Math.max(0, Math.min(180, score));
  const isPassing = score >= spec.passScore;

  return {
    variantId: spec.variantId,
    examLabel: `JLPT ${spec.code}`,
    score,
    scoreLabel: `${score} / 180`,
    passingLabel: `Min. lulus ${spec.passScore}/180`,
    passingThreshold: spec.passScore,
    isPassing,
    bandNote: isPassing
      ? score >= spec.passScore + 35
        ? 'Zona Lulus Kuat'
        : 'Zona Lulus'
      : `Butuh +${spec.passScore - score} poin`,
  };
}

export function mapIndexToExamEstimates(
  language: SupportedLanguageId,
  index: number,
  preferredVariantId?: ExamVariantId
): { primary: ExamScoreEstimate; all: ExamScoreEstimate[] } {
  const clamped = Math.max(0, Math.min(1000, index));

  if (language === 'ja') {
    const all = JLPT_SPECS.map((s) => mapIndexToJlptScore(clamped, s.variantId));
    const { current } = resolveTierFromIndex('ja', clamped);
    const autoVariant: ExamVariantId =
      current.code === 'Pra-N5' || current.code === 'N5'
        ? 'jlpt-n5'
        : current.code === 'N4'
          ? 'jlpt-n4'
          : current.code === 'N3'
            ? 'jlpt-n3'
            : current.code === 'N2'
              ? 'jlpt-n2'
              : 'jlpt-n1';
    const targetVariant =
      preferredVariantId && preferredVariantId.startsWith('jlpt-')
        ? preferredVariantId
        : autoVariant;
    const primary = all.find((e) => e.variantId === targetVariant) ?? all[0];
    return { primary, all };
  }

  if (language === 'en') {
    const ratio = clamped / 1000;
    const itp = Math.round(310 + ratio * 367);
    const ibt = Math.round(ratio * 120);
    const ielts = Math.round((3.0 + ratio * 6.0) * 2) / 2;
    const toeic = Math.round((10 + ratio * 980) / 5) * 5;

    const all: ExamScoreEstimate[] = [
      {
        variantId: 'toefl-itp',
        examLabel: 'TOEFL ITP',
        score: itp,
        scoreLabel: `${itp} / 677`,
        passingLabel: 'Standar 500+',
        passingThreshold: 500,
        isPassing: itp >= 500,
        bandNote: itp >= 550 ? 'Siap Beasiswa / S2' : itp >= 500 ? 'Standar S1 Terpenuhi' : 'Tahap Penguatan',
      },
      {
        variantId: 'toefl-ibt',
        examLabel: 'TOEFL iBT',
        score: ibt,
        scoreLabel: `${ibt} / 120`,
        passingLabel: 'Standar 80+',
        passingThreshold: 80,
        isPassing: ibt >= 80,
        bandNote: ibt >= 95 ? 'Kompetitif Global' : ibt >= 80 ? 'Standar Internasional' : 'Tahap Penguatan',
      },
      {
        variantId: 'ielts',
        examLabel: 'IELTS',
        score: ielts,
        scoreLabel: `Band ${ielts.toFixed(1)}`,
        passingLabel: 'Standar 6.0+',
        passingThreshold: 6.0,
        isPassing: ielts >= 6.0,
        bandNote: ielts >= 7.0 ? 'Good / Very Good User' : ielts >= 6.0 ? 'Competent User' : 'Modest User',
      },
      {
        variantId: 'toeic',
        examLabel: 'TOEIC',
        score: toeic,
        scoreLabel: `${toeic} / 990`,
        passingLabel: 'Standar 650+',
        passingThreshold: 650,
        isPassing: toeic >= 650,
        bandNote: toeic >= 785 ? 'Working Proficiency Plus' : toeic >= 650 ? 'Profesional Menengah' : 'Dasar Kerja',
      },
    ];

    const primary =
      (preferredVariantId ? all.find((e) => e.variantId === preferredVariantId) : null) ?? all[0];
    return { primary, all };
  }

  if (language === 'ko') {
    const topik1Score = Math.max(0, Math.min(200, Math.round((Math.min(clamped, 500) / 500) * 200)));
    const topik2Score = Math.max(0, Math.min(300, Math.round((clamped / 1000) * 300)));
    const all: ExamScoreEstimate[] = [
      {
        variantId: 'topik-1',
        examLabel: 'TOPIK I',
        score: topik1Score,
        scoreLabel: `${topik1Score} / 200`,
        passingLabel: '1급 ≥ 80 · 2급 ≥ 140',
        passingThreshold: 80,
        isPassing: topik1Score >= 80,
        bandNote:
          topik1Score >= 140
            ? 'Lulus TOPIK 2급'
            : topik1Score >= 80
            ? 'Lulus TOPIK 1급'
            : `Butuh +${80 - topik1Score} poin ke 1급`,
      },
      {
        variantId: 'topik-2',
        examLabel: 'TOPIK II',
        score: topik2Score,
        scoreLabel: `${topik2Score} / 300`,
        passingLabel: '3급 ≥ 120 · 4급 ≥ 150 · 6급 ≥ 230',
        passingThreshold: 120,
        isPassing: topik2Score >= 120,
        bandNote:
          topik2Score >= 230
            ? 'Lulus TOPIK 6급 (Mahir)'
            : topik2Score >= 190
            ? 'Lulus TOPIK 5급'
            : topik2Score >= 150
            ? 'Lulus TOPIK 4급 (Beasiswa S1/S2)'
            : topik2Score >= 120
            ? 'Lulus TOPIK 3급'
            : `Butuh +${120 - topik2Score} poin ke 3급`,
      },
    ];
    const autoVariant: ExamVariantId = clamped >= 440 ? 'topik-2' : 'topik-1';
    const targetVariant =
      preferredVariantId === 'topik-1' || preferredVariantId === 'topik-2'
        ? preferredVariantId
        : autoVariant;
    const primary = all.find((e) => e.variantId === targetVariant) ?? all[0];
    return { primary, all };
  }

  // Arabic -> TOAFL
  const ratio = clamped / 1000;
  const toafl = Math.round(310 + ratio * 367);
  const estimate: ExamScoreEstimate = {
    variantId: 'toafl',
    examLabel: 'TOAFL',
    score: toafl,
    scoreLabel: `${toafl} / 677`,
    passingLabel: 'Standar 450+',
    passingThreshold: 450,
    isPassing: toafl >= 450,
    bandNote: toafl >= 525 ? 'Mutaqaddim / S2' : toafl >= 450 ? 'Mutawassith / Lulus S1' : 'Mubtadi\'',
  };
  return { primary: estimate, all: [estimate] };
}

export function mapIndexToMetricValue(
  language: SupportedLanguageId,
  index: number,
  variantId?: ExamVariantId
): { score: number; label: string; passingThreshold: number } {
  const { primary } = mapIndexToExamEstimates(language, index, variantId);
  return {
    score: primary.score,
    label: primary.scoreLabel,
    passingThreshold: primary.passingThreshold,
  };
}

// ---------------------------------------------------------------------------
// 3. Ebbinghaus Retrievability & Balanced Time-Decay (3–7 Day Grace Window)
// ---------------------------------------------------------------------------

/** Memory stability S (days) per SRS stage 1..9 */
const SRS_STABILITY_DAYS: Record<number, number> = {
  1: 1.5,
  2: 3.0,
  3: 6.0,
  4: 12.0,
  5: 24.0,
  6: 48.0,
  7: 95.0,
  8: 185.0,
  9: 380.0,
};

export function computeItemRetrievability(
  srsStage: number,
  lastReviewedAt: number | null,
  nowTs: number
): number {
  if (srsStage <= 0) return 0;
  const stability = SRS_STABILITY_DAYS[Math.min(9, Math.max(1, srsStage))] ?? 12;
  if (!lastReviewedAt || lastReviewedAt <= 0) {
    // Fallback heuristic if item lacks timestamp
    return srsStage >= 5 ? 0.85 : 0.72;
  }
  const elapsedDays = Math.max(0, (nowTs - lastReviewedAt) / 86_400_000);
  return Math.exp(-elapsedDays / stability);
}

/**
 * Balanced inactivity decay multiplier:
 * - Days 0..3: Grace period (no decay penalty -> 1.0)
 * - Days 4..7: Gentle soft drift (~1.1%/day of decayable band)
 * - Days 8..60+: Asymptotic exponential decay toward long-term memory floor (38%..48%)
 */
export function computeBalancedDecayMultiplier(
  daysInactive: number,
  longTermFloor = 0.42
): { multiplier: number; state: DecayState } {
  if (!Number.isFinite(daysInactive) || daysInactive <= 3) {
    return { multiplier: 1, state: 'fresh' };
  }
  const floor = Math.max(0.35, Math.min(0.55, longTermFloor));
  const decayable = 1 - floor;

  if (daysInactive <= 7) {
    // Gentle drift between day 4 and day 7 (max ~4.8% drop by day 7)
    const pastGrace = daysInactive - 3;
    const drop = Math.min(0.055, pastGrace * 0.012);
    return {
      multiplier: Math.max(floor, 1 - drop),
      state: 'drifting',
    };
  }

  // Beyond day 7: smooth asymptotic curve starting from day 7 level
  const day7Mult = 1 - 4 * 0.012; // ~0.952
  const extraDays = daysInactive - 7;
  const remainingAboveFloor = Math.max(0, day7Mult - floor);
  const multiplier = floor + remainingAboveFloor * Math.exp(-extraDays / 26);

  return {
    multiplier: Math.max(floor, Math.min(1, multiplier)),
    state: 'declining',
  };
}

function examAttemptToIndex(
  language: SupportedLanguageId,
  variantId: ExamVariantId,
  accuracyPct: number
): number {
  const acc = Math.max(0, Math.min(100, accuracyPct));
  if (language === 'ja') {
    const spec = JLPT_SPECS.find((s) => s.variantId === variantId) ?? JLPT_SPECS[0];
    const passAcc = (spec.passScore / 180) * 100;
    if (acc >= passAcc) {
      const ratio = (acc - passAcc) / Math.max(1, 100 - passAcc);
      return Math.round(spec.passIndex + ratio * (spec.maxIndex - spec.passIndex));
    }
    const ratio = acc / Math.max(1, passAcc);
    return Math.round(spec.minIndex + ratio * (spec.passIndex - spec.minIndex));
  }
  if (language === 'ko') {
    if (variantId === 'topik-1') {
      return Math.round(Math.max(40, Math.min(480, acc * 4.6)));
    }
    return Math.round(Math.max(120, Math.min(980, acc * 9.6)));
  }
  // English & Arabic scaled linearly with realistic CEFR mapping
  return Math.round(Math.max(40, Math.min(980, acc * 9.6)));
}

// ---------------------------------------------------------------------------
// 4. Master Real-Time Live Proficiency Computation
// ---------------------------------------------------------------------------

export function computeLiveProficiencyReport(params: {
  state: UserState;
  dataset: CurriculumDataset;
  language: SupportedLanguageId;
  nowTs?: number;
  preferredVariantId?: ExamVariantId;
}): LiveProficiencyReport {
  const { state, dataset, language, nowTs = Date.now(), preferredVariantId } = params;
  const vacationModeActive = Boolean(state.settings.vacationMode);

  // --- A. Collect timestamps of last activity per skill & overall ---
  let lastOverallTs = 0;
  const skillLastTs: Record<'vocab' | 'grammar' | 'reading' | 'listening', number> = {
    vocab: 0,
    grammar: 0,
    reading: 0,
    listening: 0,
  };

  const bumpTs = (skill: keyof typeof skillLastTs, ts: number | null | undefined) => {
    if (!ts || ts <= 0) return;
    if (ts > skillLastTs[skill]) skillLastTs[skill] = ts;
    if (ts > lastOverallTs) lastOverallTs = ts;
  };

  // --- B. Compute SRS Active Retrievability & Foundation Score ---
  let srsRetentionSum = 0;
  let srsLearnedCount = 0;
  let srsBurnedOrMasterCount = 0;
  let srsCorrect = 0;
  let srsIncorrect = 0;
  let foundationIndex = 65; // Honest beginner floor

  let vocabSkillRaw = 0;
  let grammarSkillRaw = 0;
  let readingSkillRaw = 0;
  let listeningSkillRaw = 0;

  if (language === 'ja') {
    const levelWeights: Record<number, number> = { 5: 1, 4: 1.4, 3: 2.0, 2: 2.6, 1: 3.3 };
    let weightedMastery = 0;
    const itemById = dataset.byId;

    for (const [id, p] of Object.entries(state.progress)) {
      if (p.srsStage === null || p.srsStage < 1) continue;
      srsLearnedCount += 1;
      if (p.srsStage >= 7) srsBurnedOrMasterCount += 1;
      const r = computeItemRetrievability(p.srsStage, p.lastReviewedAt, nowTs);
      srsRetentionSum += r;
      srsCorrect += (p.meaningCorrect ?? 0) + (p.readingCorrect ?? 0);
      srsIncorrect += (p.meaningIncorrect ?? 0) + (p.readingIncorrect ?? 0);
      bumpTs('vocab', p.lastReviewedAt ?? p.startedAt);

      const meta = itemById[id];
      const jlpt = meta?.jlpt ?? (meta ? (meta.level <= 6 ? 5 : meta.level <= 14 ? 4 : meta.level <= 26 ? 3 : meta.level <= 38 ? 2 : 1) : 5);
      const stageFactor = Math.min(1, p.srsStage / 6);
      weightedMastery += r * stageFactor * (levelWeights[jlpt] ?? 1);
    }

    // Grammar & Kana-Vocab SRS
    let grLearned = 0;
    let grRetSum = 0;
    for (const g of Object.values(state.grammarProgress ?? {})) {
      if (g.srsStage < 1) continue;
      grLearned += 1;
      const r = computeItemRetrievability(g.srsStage, g.lastReviewedAt, nowTs);
      grRetSum += r;
      srsCorrect += g.correctCount ?? 0;
      srsIncorrect += g.incorrectCount ?? 0;
      bumpTs('grammar', g.lastReviewedAt ?? g.startedAt);
    }
    for (const kv of Object.values(state.kanaVocabProgress ?? {})) {
      if (kv.srsStage < 1) continue;
      srsLearnedCount += 1;
      const r = computeItemRetrievability(kv.srsStage, kv.lastReviewedAt, nowTs);
      srsRetentionSum += r;
      srsCorrect += kv.correctCount ?? 0;
      srsIncorrect += kv.incorrectCount ?? 0;
      bumpTs('vocab', kv.lastReviewedAt ?? kv.startedAt);
    }

    // Reading & Listening Practice
    let rdTotal = 0;
    let rdAccSum = 0;
    for (const rd of Object.values(state.readingProgress ?? {})) {
      if (rd.attempts > 0) {
        rdTotal += 1;
        rdAccSum += (rd.bestScore / Math.max(1, rd.totalQuestions)) * 100;
        bumpTs('reading', rd.lastAttemptAt);
      }
    }
    let lsTotal = 0;
    let lsCorrect = 0;
    for (const ls of Object.values(state.listeningProgress ?? {})) {
      if (ls.attempts > 0) {
        lsTotal += 1;
        lsCorrect += ls.correctAttempts > 0 || ls.passed ? 1 : 0;
        bumpTs('listening', ls.lastAttemptAt);
      }
    }

    // Map curriculum progress + live retrievability into 0..1000 foundation index
    const levelAnchor =
      state.currentLevel <= 6
        ? 95 + ((state.currentLevel - 1) / 5) * 165
        : state.currentLevel <= 14
          ? 275 + ((state.currentLevel - 7) / 7) * 185
          : state.currentLevel <= 26
            ? 470 + ((state.currentLevel - 15) / 11) * 185
            : state.currentLevel <= 38
              ? 665 + ((state.currentLevel - 27) / 11) * 165
              : 840 + ((state.currentLevel - 39) / 21) * 140;

    const avgRet = srsLearnedCount > 0 ? srsRetentionSum / srsLearnedCount : 0.7;
    const masteryBoost = Math.min(260, Math.sqrt(weightedMastery) * 9.5 + grLearned * 1.4);
    foundationIndex = Math.min(960, Math.round(levelAnchor * (0.58 + 0.42 * avgRet) + masteryBoost * 0.35));

    vocabSkillRaw = srsLearnedCount > 0 ? Math.min(100, Math.round(avgRet * 82 + Math.min(18, srsLearnedCount / 8))) : 30;
    grammarSkillRaw = grLearned > 0 ? Math.min(100, Math.round((grRetSum / grLearned) * 78 + Math.min(22, grLearned * 0.8))) : 28;
    readingSkillRaw = rdTotal > 0 ? Math.round(rdAccSum / rdTotal) : Math.max(25, Math.round(vocabSkillRaw * 0.72));
    listeningSkillRaw = lsTotal > 0 ? Math.round((lsCorrect / lsTotal) * 100) : Math.max(25, Math.round(vocabSkillRaw * 0.68));
  } else {
    // English or Arabic
    let grLearned = 0;
    let grRetSum = 0;
    for (const p of Object.values(state.langSrsProgress ?? {})) {
      if (p.lang !== language || p.srsStage < 1) continue;
      const r = computeItemRetrievability(p.srsStage, p.lastReviewedAt, nowTs);
      srsLearnedCount += 1;
      srsRetentionSum += r;
      if (p.srsStage >= 7) srsBurnedOrMasterCount += 1;
      srsCorrect += p.correctCount ?? 0;
      srsIncorrect += p.incorrectCount ?? 0;
      if (p.kind === 'grammar') {
        grLearned += 1;
        grRetSum += r;
        bumpTs('grammar', p.lastReviewedAt ?? p.startedAt);
      } else {
        bumpTs('vocab', p.lastReviewedAt ?? p.startedAt);
      }
    }

    let rdCount = 0;
    let rdAcc = 0;
    let lsCount = 0;
    let lsAcc = 0;
    for (const pr of Object.values(state.langPracticeProgress ?? {})) {
      if (pr.lang !== language || pr.attempts <= 0) continue;
      const pct = (pr.bestScore / Math.max(1, pr.totalQuestions)) * 100;
      if (pr.kind === 'reading') {
        rdCount += 1;
        rdAcc += pct;
        bumpTs('reading', pr.lastAttemptAt);
      } else if (pr.kind === 'listening') {
        lsCount += 1;
        lsAcc += pct;
        bumpTs('listening', pr.lastAttemptAt);
      }
    }

    const avgRet = srsLearnedCount > 0 ? srsRetentionSum / srsLearnedCount : 0.65;
    const practiceBreadth = Math.min(1, (srsLearnedCount + rdCount * 4 + lsCount * 4) / 140);
    foundationIndex = Math.round(115 + practiceBreadth * 480 * (0.55 + 0.45 * avgRet));

    vocabSkillRaw = srsLearnedCount > 0 ? Math.min(100, Math.round(avgRet * 80 + Math.min(20, srsLearnedCount / 4))) : 32;
    grammarSkillRaw = grLearned > 0 ? Math.min(100, Math.round((grRetSum / grLearned) * 80 + Math.min(20, grLearned * 1.2))) : 30;
    readingSkillRaw = rdCount > 0 ? Math.round(rdAcc / rdCount) : Math.max(28, Math.round(vocabSkillRaw * 0.75));
    listeningSkillRaw = lsCount > 0 ? Math.round(lsAcc / lsCount) : Math.max(28, Math.round(vocabSkillRaw * 0.7));
  }

  // --- C. Collect Time-Decayed Exam, Diagnostic & Adaptive Placement Anchors ---
  interface WeightedAnchor {
    index: number;
    weight: number;
    timestamp: number;
  }
  const anchors: WeightedAnchor[] = [];

  // 1. Full Exam Package attempts
  for (const att of state.fullExamAttempts ?? []) {
    if (att.language !== language) continue;
    bumpTs('reading', att.completedAt);
    bumpTs('listening', att.completedAt);
    const ageDays = Math.max(0, (nowTs - att.completedAt) / 86_400_000);
    const freshness = Math.exp(-ageDays / 45);
    const attPct = (att.totalCorrect / Math.max(1, att.totalQuestions)) * 100;
    anchors.push({
      index: examAttemptToIndex(language, att.variantId, attPct),
      weight: 2.8 * freshness,
      timestamp: att.completedAt,
    });
  }

  // 2. Dynamic Mock Exams
  if (language === 'ja') {
    for (const m of state.mockExamHistory ?? []) {
      bumpTs('vocab', m.completedAt);
      bumpTs('grammar', m.completedAt);
      const variantId = `jlpt-n${m.jlpt}` as ExamVariantId;
      const ageDays = Math.max(0, (nowTs - m.completedAt) / 86_400_000);
      const freshness = Math.exp(-ageDays / 42);
      anchors.push({
        index: examAttemptToIndex('ja', variantId, (m.totalScore / 180) * 100),
        weight: 2.2 * freshness,
        timestamp: m.completedAt,
      });
    }
  } else {
    for (const m of state.langMockExamHistory ?? []) {
      if (m.lang !== language) continue;
      bumpTs('reading', m.completedAt);
      const ageDays = Math.max(0, (nowTs - m.completedAt) / 86_400_000);
      const freshness = Math.exp(-ageDays / 42);
      const mockPct = (m.totalCorrect / Math.max(1, m.totalQuestions)) * 100;
      anchors.push({
        index: examAttemptToIndex(language, m.examTrack as ExamVariantId, mockPct),
        weight: 2.2 * freshness,
        timestamp: m.completedAt,
      });
    }
  }

  // 3. Quick Diagnostic attempts
  for (const diag of state.diagnosticHistory ?? []) {
    if (diag.language !== language) continue;
    bumpTs('grammar', diag.completedAt);
    const ageDays = Math.max(0, (nowTs - diag.completedAt) / 86_400_000);
    const freshness = Math.exp(-ageDays / 35);
    anchors.push({
      index: examAttemptToIndex(language, diag.variantId, diag.accuracyPct),
      weight: 2.0 * freshness,
      timestamp: diag.completedAt,
    });
  }

  // 4. Adaptive Placement Calibration records (highest calibration trust)
  const langPlacements: AdaptivePlacementRecord[] = (state.adaptivePlacementHistory ?? [])
    .filter((p) => p.language === language)
    .sort((a, b) => b.completedAt - a.completedAt);

  for (const pl of langPlacements.slice(0, 3)) {
    bumpTs('vocab', pl.completedAt);
    bumpTs('grammar', pl.completedAt);
    bumpTs('reading', pl.completedAt);
    bumpTs('listening', pl.completedAt);
    const ageDays = Math.max(0, (nowTs - pl.completedAt) / 86_400_000);
    const freshness = Math.exp(-ageDays / 35);
    anchors.push({
      index: pl.estimatedIndex,
      weight: 3.6 * freshness,
      timestamp: pl.completedAt,
    });
  }

  // 5. Recent Drilling & Active Lab touches
  for (const dr of state.examDrillingHistory ?? []) {
    const isMatch =
      (language === 'ja' && dr.variantId.startsWith('jlpt-')) ||
      (language === 'ar' && dr.variantId === 'toafl') ||
      (language === 'ko' && dr.variantId.startsWith('topik-')) ||
      (language === 'en' &&
        !dr.variantId.startsWith('jlpt-') &&
        !dr.variantId.startsWith('topik-') &&
        dr.variantId !== 'toafl');
    if (!isMatch) continue;
    bumpTs('grammar', dr.completedAt);
  }
  for (const lab of state.activeLabHistory ?? []) {
    if (lab.language !== language) continue;
    bumpTs('vocab', lab.completedAt);
  }

  // Also check global history for JA reviews
  if (language === 'ja' && state.history.length > 0 && lastOverallTs === 0) {
    const lastDay = state.history[state.history.length - 1]?.date;
    if (lastDay) {
      const parsed = new Date(`${lastDay}T12:00:00`).getTime();
      if (Number.isFinite(parsed)) lastOverallTs = parsed;
    }
  }

  // Blend foundation + weighted exam/calibration anchors
  let blendedRawIndex = foundationIndex;
  const totalAnchorWeight = anchors.reduce((sum, a) => sum + a.weight, 0);
  if (totalAnchorWeight > 0) {
    const anchorAvg = anchors.reduce((sum, a) => sum + a.index * a.weight, 0) / totalAnchorWeight;
    const foundationWeight = srsLearnedCount > 0 ? 1.6 : 0.35;
    blendedRawIndex = Math.round(
      (foundationIndex * foundationWeight + anchorAvg * totalAnchorWeight) /
        (foundationWeight + totalAnchorWeight)
    );
  }

  // Recent accuracy momentum modifier (-45 to +45 pts)
  const totalSrsAttempts = srsCorrect + srsIncorrect;
  if (totalSrsAttempts >= 10) {
    const acc = srsCorrect / totalSrsAttempts;
    const momentum = Math.round((acc - 0.72) * 140);
    blendedRawIndex = Math.max(20, Math.min(990, blendedRawIndex + Math.max(-45, Math.min(45, momentum))));
  }

  // If latest placement calibration exists, refine skill scores with it
  const latestPlacement = langPlacements[0] ?? null;
  if (latestPlacement) {
    vocabSkillRaw = Math.round(vocabSkillRaw * 0.45 + latestPlacement.skillBreakdown.vocabPct * 0.55);
    grammarSkillRaw = Math.round(grammarSkillRaw * 0.45 + latestPlacement.skillBreakdown.grammarPct * 0.55);
    readingSkillRaw = Math.round(readingSkillRaw * 0.45 + latestPlacement.skillBreakdown.readingPct * 0.55);
    listeningSkillRaw = Math.round(listeningSkillRaw * 0.45 + latestPlacement.skillBreakdown.listeningPct * 0.55);
  }

  // --- D. Apply Balanced Inactivity Time-Decay (3–7 Day Grace Window) ---
  const daysSinceLastPractice =
    lastOverallTs > 0 ? Math.max(0, Math.floor((nowTs - lastOverallTs) / 86_400_000)) : null;

  const masteredRatio = srsLearnedCount > 0 ? srsBurnedOrMasterCount / srsLearnedCount : 0;
  const longTermFloor = 0.4 + masteredRatio * 0.1; // 40%..50% floor
  const { multiplier, state: decayState } = computeBalancedDecayMultiplier(
    daysSinceLastPractice ?? 0,
    longTermFloor
  );

  const currentIndex = Math.max(15, Math.min(1000, Math.round(blendedRawIndex * multiplier)));
  const decayPenaltyPoints = Math.max(0, blendedRawIndex - currentIndex);

  const memoryRetentionPct =
    srsLearnedCount > 0
      ? Math.max(
          10,
          Math.min(100, Math.round((srsRetentionSum / srsLearnedCount) * 100 * (0.4 + 0.6 * multiplier)))
        )
      : latestPlacement
        ? Math.max(15, Math.min(100, Math.round(92 * multiplier)))
        : 0;

  // --- E. Historical Delta 7d & Peak ---
  const historyList = (state.proficiencyHistory?.[language] ?? []).slice().sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const peakFromHist = historyList.reduce((max, s) => Math.max(max, s.proficiencyIndex), 0);
  const peakIndex = Math.max(peakFromHist, blendedRawIndex, currentIndex);

  let delta7d = 0;
  if (historyList.length > 0) {
    const target7dTs = nowTs - 7 * 86_400_000;
    // Closest snapshot <= 7 days ago, or earliest snapshot available
    let baseline = historyList[0];
    for (const snap of historyList) {
      if (snap.recordedAt <= target7dTs) baseline = snap;
    }
    delta7d = currentIndex - baseline.proficiencyIndex;
  } else if (decayPenaltyPoints > 0) {
    delta7d = -decayPenaltyPoints;
  }

  // --- F. Per-Skill Retention Breakdown ---
  const buildSkill = (
    id: SkillRetentionMetric['id'],
    label: string,
    baseScore: number,
    actionView: SkillRetentionMetric['actionView']
  ): SkillRetentionMetric => {
    const ts = skillLastTs[id];
    const days = ts > 0 ? Math.max(0, Math.floor((nowTs - ts) / 86_400_000)) : daysSinceLastPractice;
    const skillDecay = computeBalancedDecayMultiplier(days ?? 0, 0.45);
    const liveScore = Math.max(10, Math.min(100, Math.round(baseScore * skillDecay.multiplier)));
    const retentionPct =
      days === null ? 0 : Math.max(12, Math.min(100, Math.round(100 * skillDecay.multiplier)));
    return {
      id,
      label,
      scorePct: liveScore,
      retentionPct,
      decayPenaltyPct: Math.max(0, baseScore - liveScore),
      daysSinceActive: days,
      status: days === null ? 'fresh' : skillDecay.state,
      actionView,
    };
  };

  const skillRetentions: SkillRetentionMetric[] =
    language === 'ja'
      ? [
          buildSkill('vocab', 'Kanji & Kosakata', vocabSkillRaw, 'review'),
          buildSkill('grammar', 'Tata Bahasa (Bunpō)', grammarSkillRaw, 'grammar'),
          buildSkill('reading', 'Membaca (Dokkai)', readingSkillRaw, 'reading'),
          buildSkill('listening', 'Menyimak (Chōkai)', listeningSkillRaw, 'listening'),
        ]
      : language === 'en'
        ? [
            buildSkill('vocab', 'Academic & Business Vocab', vocabSkillRaw, 'lang-vocab'),
            buildSkill('grammar', 'Grammar & Structure', grammarSkillRaw, 'lang-grammar'),
            buildSkill('reading', 'Reading Comprehension', readingSkillRaw, 'lang-reading'),
            buildSkill('listening', 'Listening Comprehension', listeningSkillRaw, 'lang-listening'),
          ]
        : language === 'ko'
          ? [
              buildSkill('vocab', 'Kosakata TOPIK (어휘)', vocabSkillRaw, 'lang-vocab'),
              buildSkill('grammar', 'Tata Bahasa (문법)', grammarSkillRaw, 'lang-grammar'),
              buildSkill('reading', 'Membaca (읽기)', readingSkillRaw, 'lang-reading'),
              buildSkill('listening', 'Menyimak (듣기)', listeningSkillRaw, 'lang-listening'),
            ]
          : [
              buildSkill('vocab', 'Mufradat (Kosakata)', vocabSkillRaw, 'lang-vocab'),
              buildSkill('grammar', 'Tarakib & Qawaid', grammarSkillRaw, 'lang-grammar'),
              buildSkill('reading', 'Fahmul Maqru\' (Membaca)', readingSkillRaw, 'lang-reading'),
              buildSkill('listening', 'Istima\' (Menyimak)', listeningSkillRaw, 'lang-listening'),
            ];

  const weakestSkill =
    skillRetentions
      .slice()
      .sort((a, b) => a.scorePct - b.scorePct || b.decayPenaltyPct - a.decayPenaltyPct)[0] ?? null;

  // --- G. Tier, Exam Projections & Confidence ---
  const { current: tier, next: nextTier, progressInTierPct, pointsToNextTier } =
    resolveTierFromIndex(language, currentIndex);
  const { primary: primaryExam, all: examEstimates } = mapIndexToExamEstimates(
    language,
    currentIndex,
    preferredVariantId
  );

  const evidencePoints =
    Math.min(35, srsLearnedCount * 0.6) +
    Math.min(35, totalAnchorWeight * 11) +
    (latestPlacement ? 28 : 0);
  const confidencePct = Math.max(18, Math.min(98, Math.round(evidencePoints)));
  const confidenceLabel =
    confidencePct >= 70 ? 'Tinggi' : confidencePct >= 42 ? 'Sedang' : 'Rendah';

  const decayStateLabel =
    decayState === 'fresh'
      ? 'Segar & Stabil'
      : decayState === 'drifting'
        ? 'Mulai Meluruh'
        : 'Menurun Signifikan';

  const decayExplanationId =
    daysSinceLastPractice === null
      ? 'Belum ada riwayat latihan di bahasa ini. Jalankan Kalibrasi Adaptif agar estimasi awal akurat.'
      : decayState === 'fresh'
        ? daysSinceLastPractice === 0
          ? 'Aktif hari ini. Retensi memori berada di zona optimal tanpa penalti peluruhan.'
          : `Terakhir berlatih ${daysSinceLastPractice} hari lalu (masih dalam masa tenggang 0–3 hari stabil).`
        : decayState === 'drifting'
          ? `${daysSinceLastPractice} hari tanpa latihan — peluruhan halus aktif (-${decayPenaltyPoints} poin indeks). Selesaikan 1 sesi ulasan untuk memulihkan penuh.`
          : `${daysSinceLastPractice} hari tidak aktif — skor meluruh -${decayPenaltyPoints} poin karena efek kurva lupa. ${
              vacationModeActive ? 'Mode Liburan membekukan jadwal SRS, namun daya ingat alami tetap menurun. ' : ''
            }Lakukan review atau Kalibrasi Adaptif untuk memulihkan level.`;

  const aiBankCount = (state.aiQuestionBank ?? []).filter((q) => q.language === language).length;

  return {
    language,
    currentIndex,
    rawIndexBeforeDecay: blendedRawIndex,
    peakIndex,
    delta7d,
    tierCode: tier.code,
    tierLabel: tier.label,
    nextTierCode: nextTier?.code ?? null,
    progressInTierPct,
    pointsToNextTier,
    milestones: getMilestonesForLanguage(language),
    primaryExam,
    examEstimates,
    memoryRetentionPct,
    daysSinceLastPractice,
    decayPenaltyPoints,
    decayState,
    decayStateLabel,
    decayExplanationId,
    vacationModeActive,
    confidencePct,
    confidenceLabel,
    hasCalibrationAnchor: Boolean(latestPlacement),
    lastCalibratedAt: latestPlacement?.completedAt ?? null,
    skillRetentions,
    weakestSkill,
    aiBankCount,
  };
}

// ---------------------------------------------------------------------------
// 5. Daily Snapshot Upsert Helper
// ---------------------------------------------------------------------------

export function buildProficiencySnapshot(
  report: LiveProficiencyReport,
  source: ProficiencySnapshotSource,
  nowTs = Date.now()
): ProficiencySnapshot {
  return {
    date: getTodayDateStr(nowTs),
    recordedAt: nowTs,
    proficiencyIndex: report.currentIndex,
    tierCode: report.tierCode,
    primaryScore: report.primaryExam.score,
    primaryScoreLabel: report.primaryExam.scoreLabel,
    memoryRetentionPct: report.memoryRetentionPct,
    decayState: report.decayState,
    source,
  };
}

export function upsertProficiencySnapshot(
  existing: ProficiencySnapshot[] | undefined,
  snapshot: ProficiencySnapshot,
  maxDays = 180
): ProficiencySnapshot[] {
  const list = [...(existing ?? [])];
  const idx = list.findIndex((s) => s.date === snapshot.date);
  if (idx >= 0) {
    list[idx] = snapshot;
  } else {
    list.push(snapshot);
  }
  return list.sort((a, b) => a.date.localeCompare(b.date)).slice(-maxDays);
}

// ---------------------------------------------------------------------------
// 6. Interactive Trajectory & What-If Decay Simulator
// ---------------------------------------------------------------------------

function formatShortDate(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

export function simulateProficiencyTrajectory(params: {
  report: LiveProficiencyReport;
  history: ProficiencySnapshot[];
  historyWindowDays: 14 | 30 | 90;
  daysVacuum: number;
  routineMinutesPerDay: 15 | 30 | 45;
  variantId?: ExamVariantId;
  nowTs?: number;
}): DecaySimulationResult {
  const {
    report,
    history,
    historyWindowDays,
    daysVacuum,
    routineMinutesPerDay,
    variantId,
    nowTs = Date.now(),
  } = params;

  const lang = report.language;
  const activeVariant = variantId ?? report.primaryExam.variantId;
  const nowMetric = mapIndexToMetricValue(lang, report.currentIndex, activeVariant);

  const series: TrajectoryChartPoint[] = [];

  // 1. Historical points inside chosen window
  const cutoffTs = nowTs - historyWindowDays * 86_400_000;
  const filteredHist = history
    .filter((h) => h.recordedAt >= cutoffTs && h.date !== getTodayDateStr(nowTs))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (filteredHist.length === 0) {
    // Provide clean 2-point baseline (7 days ago -> Today) so chart is immediately readable
    const baselineIdx = Math.max(15, Math.min(1000, report.currentIndex - report.delta7d));
    const baseMetric = mapIndexToMetricValue(lang, baselineIdx, activeVariant);
    series.push({
      key: 'hist-base',
      label: formatShortDate(nowTs - 7 * 86_400_000),
      dayOffset: -7,
      isFuture: false,
      actualIndex: baselineIdx,
      actualScore: baseMetric.score,
      vacuumIndex: null,
      vacuumScore: null,
      routineIndex: null,
      routineScore: null,
      tierCode: resolveTierFromIndex(lang, baselineIdx).current.code,
    });
  } else {
    for (const snap of filteredHist) {
      const m = mapIndexToMetricValue(lang, snap.proficiencyIndex, activeVariant);
      const offset = -Math.max(1, Math.round((nowTs - snap.recordedAt) / 86_400_000));
      series.push({
        key: `hist-${snap.date}`,
        label: formatShortDate(snap.recordedAt),
        dayOffset: offset,
        isFuture: false,
        actualIndex: snap.proficiencyIndex,
        actualScore: m.score,
        vacuumIndex: null,
        vacuumScore: null,
        routineIndex: null,
        routineScore: null,
        tierCode: snap.tierCode,
      });
    }
  }

  // Anchor point: Today (connects actual line to both future dashed curves)
  series.push({
    key: 'today',
    label: 'Hari Ini',
    dayOffset: 0,
    isFuture: false,
    actualIndex: report.currentIndex,
    actualScore: nowMetric.score,
    vacuumIndex: report.currentIndex,
    vacuumScore: nowMetric.score,
    routineIndex: report.currentIndex,
    routineScore: nowMetric.score,
    tierCode: report.tierCode,
  });

  // 2. Future projection points
  const horizonDays = Math.max(7, daysVacuum);
  const stepDays = horizonDays <= 14 ? 2 : horizonDays <= 30 ? 5 : 10;
  const baseInactive = report.daysSinceLastPractice ?? 0;
  const dailyGain =
    routineMinutesPerDay === 45 ? 3.2 : routineMinutesPerDay === 30 ? 2.3 : 1.4;

  let finalVacuumIdx = report.currentIndex;
  let finalRoutineIdx = report.currentIndex;

  const sampleDays: number[] = [];
  for (let d = stepDays; d < horizonDays; d += stepDays) {
    sampleDays.push(d);
  }
  if (!sampleDays.includes(horizonDays)) sampleDays.push(horizonDays);

  for (const d of sampleDays) {
    // Vacuum scenario: extend inactivity from current baseline
    const futureMult = computeBalancedDecayMultiplier(baseInactive + d, 0.42).multiplier;
    const vacIdx = Math.max(15, Math.min(1000, Math.round(report.rawIndexBeforeDecay * futureMult)));

    // Routine scenario: recover decay penalty fast in first 5 days + compound realistic growth
    const recoveredPenalty = Math.min(report.decayPenaltyPoints, Math.round((d / 5) * report.decayPenaltyPoints));
    const growthHeadroom = Math.max(0.18, (1000 - report.currentIndex) / 1000);
    const addedGain = Math.round(d * dailyGain * (0.55 + 0.65 * growthHeadroom));
    const rutIdx = Math.min(990, report.currentIndex + recoveredPenalty + addedGain);

    const vacMetric = mapIndexToMetricValue(lang, vacIdx, activeVariant);
    const rutMetric = mapIndexToMetricValue(lang, rutIdx, activeVariant);

    series.push({
      key: `fut-${d}`,
      label: `+${d}h`,
      dayOffset: d,
      isFuture: true,
      actualIndex: null,
      actualScore: null,
      vacuumIndex: vacIdx,
      vacuumScore: vacMetric.score,
      routineIndex: rutIdx,
      routineScore: rutMetric.score,
      tierCode: resolveTierFromIndex(lang, vacIdx).current.code,
    });

    if (d === horizonDays) {
      finalVacuumIdx = vacIdx;
      finalRoutineIdx = rutIdx;
    }
  }

  // Exact values at user's chosen `daysVacuum`
  const exactMult = computeBalancedDecayMultiplier(baseInactive + daysVacuum, 0.42).multiplier;
  const projectedVacuumIndex =
    daysVacuum === 0
      ? report.currentIndex
      : Math.max(15, Math.min(1000, Math.round(report.rawIndexBeforeDecay * exactMult)));
  const projectedVacuumTierCode = resolveTierFromIndex(lang, projectedVacuumIndex).current.code;
  const vacFinalMetric = mapIndexToMetricValue(lang, projectedVacuumIndex, activeVariant);

  const exactRec = Math.min(report.decayPenaltyPoints, Math.round((daysVacuum / 5) * report.decayPenaltyPoints));
  const exactGrowth = Math.round(
    daysVacuum * dailyGain * (0.55 + 0.65 * Math.max(0.18, (1000 - report.currentIndex) / 1000))
  );
  const projectedRoutineIndex =
    daysVacuum === 0 ? report.currentIndex : Math.min(990, report.currentIndex + exactRec + exactGrowth);
  const projectedRoutineTierCode = resolveTierFromIndex(lang, projectedRoutineIndex).current.code;
  const rutFinalMetric = mapIndexToMetricValue(lang, projectedRoutineIndex, activeVariant);

  const vacuumDeltaIndex = projectedVacuumIndex - report.currentIndex;
  const recoveryDaysNeeded =
    vacuumDeltaIndex < 0 ? Math.max(2, Math.ceil(Math.abs(vacuumDeltaIndex) / (dailyGain * 2.4))) : 0;

  return {
    daysVacuum,
    routineMinutesPerDay,
    nowIndex: report.currentIndex,
    nowTierCode: report.tierCode,
    nowScore: nowMetric.score,
    nowScoreLabel: nowMetric.label,
    projectedVacuumIndex: daysVacuum === horizonDays ? finalVacuumIdx : projectedVacuumIndex,
    projectedVacuumTierCode,
    projectedVacuumScore: vacFinalMetric.score,
    projectedVacuumScoreLabel: vacFinalMetric.label,
    vacuumDeltaIndex,
    willDropTier: projectedVacuumTierCode !== report.tierCode,
    projectedRoutineIndex: daysVacuum === horizonDays ? finalRoutineIdx : projectedRoutineIndex,
    projectedRoutineTierCode,
    projectedRoutineScore: rutFinalMetric.score,
    projectedRoutineScoreLabel: rutFinalMetric.label,
    routineDeltaIndex: projectedRoutineIndex - report.currentIndex,
    recoveryDaysNeeded,
    series,
  };
}

// ---------------------------------------------------------------------------
// 7. Convert User's Permanent AI Question Bank -> Virtual FullExamPackage
//    so ExamDrillingRunner drills AI questions seamlessly with Neural TTS!
// ---------------------------------------------------------------------------

function normalizeAiSectionForVariant(
  variantId: ExamVariantId,
  rawSectionId: string,
  rawSubTypeId: string,
  isListening: boolean,
  hasPassage: boolean
): { sectionId: string; sectionTitle: string; isListening: boolean } {
  const hint = `${rawSectionId} ${rawSubTypeId}`.toLowerCase();
  const listenHint =
    isListening ||
    /listen|choukai|chokai|istima|masmu|hiwar|muhadharah|topik\d?-l|part[1-4]/.test(hint);

  if (variantId === 'jlpt-n5' || variantId === 'jlpt-n4' || variantId === 'jlpt-n3') {
    if (listenHint) {
      return { sectionId: 'choukai', sectionTitle: 'Menyimak (Choukai)', isListening: true };
    }
    if (/moji|goi|kanji|vocab|synonym|context/.test(hint) && !/bunpou|dokkai|reading|grammar/.test(hint)) {
      return {
        sectionId: 'moji-goi',
        sectionTitle: 'Pengetahuan Bahasa (Moji・Goi)',
        isListening: false,
      };
    }
    return {
      sectionId: 'bunpou-dokkai',
      sectionTitle: 'Tata Bahasa & Membaca (Bunpou・Dokkai)',
      isListening: false,
    };
  }

  if (variantId === 'jlpt-n2' || variantId === 'jlpt-n1') {
    if (listenHint) {
      return { sectionId: 'choukai', sectionTitle: 'Menyimak (Choukai)', isListening: true };
    }
    return {
      sectionId: 'gengo-dokkai',
      sectionTitle: 'Pengetahuan Bahasa & Membaca (Gengo・Dokkai)',
      isListening: false,
    };
  }

  if (variantId === 'toefl-itp') {
    if (listenHint) {
      return { sectionId: 'listening', sectionTitle: 'Listening Comprehension', isListening: true };
    }
    if (hasPassage || /reading|passage|inference|main|detail|ref/.test(hint)) {
      return { sectionId: 'reading', sectionTitle: 'Reading Comprehension', isListening: false };
    }
    return {
      sectionId: 'structure',
      sectionTitle: 'Structure & Written Expression',
      isListening: false,
    };
  }

  if (variantId === 'toefl-ibt') {
    if (listenHint) {
      return { sectionId: 'ibt-listening', sectionTitle: 'Listening', isListening: true };
    }
    if (/speak/.test(hint)) {
      return { sectionId: 'ibt-speaking', sectionTitle: 'Speaking', isListening: false };
    }
    if (/writ/.test(hint)) {
      return { sectionId: 'ibt-writing', sectionTitle: 'Writing', isListening: false };
    }
    return { sectionId: 'ibt-reading', sectionTitle: 'Reading', isListening: false };
  }

  if (variantId === 'ielts') {
    if (listenHint) {
      return { sectionId: 'ielts-listening', sectionTitle: 'Listening', isListening: true };
    }
    if (/speak/.test(hint)) {
      return { sectionId: 'ielts-speaking', sectionTitle: 'Speaking', isListening: false };
    }
    if (/writ/.test(hint)) {
      return { sectionId: 'ielts-writing', sectionTitle: 'Writing', isListening: false };
    }
    return { sectionId: 'ielts-reading', sectionTitle: 'Reading', isListening: false };
  }

  if (variantId === 'toeic') {
    if (listenHint) {
      return { sectionId: 'toeic-listening', sectionTitle: 'Listening (Parts 1–4)', isListening: true };
    }
    return { sectionId: 'toeic-reading', sectionTitle: 'Reading (Parts 5–7)', isListening: false };
  }

  if (variantId === 'toafl') {
    if (listenHint) {
      return { sectionId: 'fahm-masmu', sectionTitle: "Fahm al-Masmu' (Istima')", isListening: true };
    }
    if (hasPassage || /qiraah|maqru|reading/.test(hint)) {
      return { sectionId: 'fahm-maqru', sectionTitle: "Fahm al-Maqru' (Qira'ah)", isListening: false };
    }
    return { sectionId: 'tarakib', sectionTitle: "Al-Tarakib wa al-Qawa'id", isListening: false };
  }

  if (variantId === 'topik-1') {
    if (listenHint) {
      return { sectionId: 'topik1-listening', sectionTitle: '듣기 (Listening)', isListening: true };
    }
    return { sectionId: 'topik1-reading', sectionTitle: '읽기 (Reading)', isListening: false };
  }

  if (variantId === 'topik-2') {
    if (listenHint) {
      return { sectionId: 'topik2-listening', sectionTitle: '듣기 (Listening)', isListening: true };
    }
    if (/writ|쓰기|-w-/.test(hint)) {
      return { sectionId: 'topik2-writing', sectionTitle: '쓰기 (Writing)', isListening: false };
    }
    return { sectionId: 'topik2-reading', sectionTitle: '읽기 (Reading)', isListening: false };
  }

  return {
    sectionId: rawSectionId || (listenHint ? 'ai-listening' : 'ai-practice'),
    sectionTitle: listenHint ? 'Listening (AI Bank)' : 'Latihan (AI Bank)',
    isListening: listenHint,
  };
}

export function buildVirtualAiBankPackage(
  variantId: ExamVariantId,
  bankItems: AiGeneratedQuestionItem[]
): FullExamPackage | null {
  const matching = bankItems.filter((q) => q.variantId === variantId);
  if (matching.length === 0) return null;

  const lang = matching[0].language;
  const sectionBuckets = new Map<
    string,
    {
      sectionId: string;
      sectionTitle: string;
      isListening: boolean;
      stimuli: ExamStimulus[];
      questions: ExamPackageQuestion[];
      subTypeMap: Map<string, ExamSectionSubTypeMeta>;
    }
  >();

  matching.forEach((item, idx) => {
    const hasPassage = Boolean(item.passageText && item.passageText.trim().length > 0);
    const normalized = normalizeAiSectionForVariant(
      variantId,
      item.sectionId || '',
      item.subTypeId || '',
      Boolean(item.isListening),
      hasPassage
    );
    const bucketKey = normalized.sectionId;
    let bucket = sectionBuckets.get(bucketKey);
    if (!bucket) {
      bucket = {
        sectionId: normalized.sectionId,
        sectionTitle: normalized.sectionTitle,
        isListening: normalized.isListening,
        stimuli: [],
        questions: [],
        subTypeMap: new Map<string, ExamSectionSubTypeMeta>(),
      };
      sectionBuckets.set(bucketKey, bucket);
    }

    let stimulusId: string | undefined;
    if (item.isListening && item.dialogueLines && item.dialogueLines.length > 0) {
      stimulusId = `stim-ai-${item.id}`;
      bucket.stimuli.push({
        id: stimulusId,
        kind: 'audio',
        title: item.situationId || `Dialog AI · ${item.difficultyTier}`,
        sceneDescription: item.situationId,
        audioLocale:
          lang === 'ja'
            ? 'ja-JP'
            : lang === 'ar'
            ? 'ar-SA'
            : lang === 'ko'
            ? 'ko-KR'
            : 'en-US',
        audioLines: item.dialogueLines.map((ln) => ({
          speaker: ln.speaker,
          role: ln.role,
          text: ln.text,
        })),
      });
    } else if (item.passageText && item.passageText.trim().length > 0) {
      stimulusId = `stim-ai-${item.id}`;
      bucket.stimuli.push({
        id: stimulusId,
        kind: 'passage',
        title: item.passageTitle || `Wacana AI · ${item.difficultyTier}`,
        paragraphs: item.passageText
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean),
      });
    }

    const stLabel = `${item.subTypeLabel} · AI`;
    const existingSt = bucket.subTypeMap.get(item.subTypeId);
    if (existingSt) {
      existingSt.count += 1;
    } else {
      bucket.subTypeMap.set(item.subTypeId, {
        id: item.subTypeId,
        label: stLabel,
        count: 1,
      });
    }

    bucket.questions.push({
      id: item.id,
      number: idx + 1,
      sectionId: bucket.sectionId,
      subTypeId: item.subTypeId,
      subTypeLabel: stLabel,
      format: 'mcq',
      stimulusId,
      prompt: item.prompt,
      promptSub: item.promptSub,
      choices: item.choices,
      answerIndex: item.answerIndex,
      explanationId: item.explanationId,
    });
  });

  const sections: ExamSectionSpec[] = Array.from(sectionBuckets.values()).map((b, sIdx) => ({
    id: b.sectionId,
    title: b.sectionTitle,
    order: sIdx + 1,
    timeLimitSec: b.questions.length * 60,
    isListening: b.isListening,
    maxAudioPlays: b.isListening ? 2 : 0,
    instructionsId: 'Soal segar dari Bank Soal AI pribadi Anda.',
    subTypes: Array.from(b.subTypeMap.values()),
    stimuli: b.stimuli,
    questions: b.questions,
  }));

  return {
    id: `ai-bank-${variantId}`,
    variantId,
    language: lang,
    packageNumber: 99,
    title: `Bank Soal AI (${matching.length} Soal)`,
    subtitle: 'Soal segar buatan AI pribadi Anda yang tersimpan permanen',
    difficultyLabel: 'Adaptif · Bank AI',
    officialScaleLabel: 'Bank Soal Pribadi',
    passingBenchmarkLabel: 'Drilling & Pemulihan',
    totalQuestions: matching.length,
    totalDurationSec: matching.length * 60,
    sections,
  };
}
