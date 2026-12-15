import type { ExamVariantId } from './examPackage';
import type { SupportedLanguageId } from './language';

export type JapaneseTierCode = 'Pra-N5' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type CefrTierCode = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type KoreanTierCode = 'Pra-1급' | '1급' | '2급' | '3급' | '4급' | '5급' | '6급';
export type ProficiencyTierCode = JapaneseTierCode | CefrTierCode | KoreanTierCode;

export type DecayState = 'fresh' | 'drifting' | 'declining';

export type ProficiencySnapshotSource =
  | 'auto-daily'
  | 'study-session'
  | 'exam'
  | 'adaptive-placement';

export interface ProficiencySnapshot {
  /** YYYY-MM-DD */
  date: string;
  recordedAt: number;
  /** Continuous proficiency rating 0–1000 */
  proficiencyIndex: number;
  tierCode: ProficiencyTierCode;
  primaryScore: number;
  primaryScoreLabel: string;
  memoryRetentionPct: number;
  decayState: DecayState;
  source: ProficiencySnapshotSource;
}

export interface ExamScoreEstimate {
  variantId: ExamVariantId;
  examLabel: string;
  score: number;
  scoreLabel: string;
  passingLabel: string;
  passingThreshold: number;
  isPassing: boolean;
  /** Sub-score range hint or official band interpretation */
  bandNote: string;
}

export interface SkillRetentionMetric {
  id: 'vocab' | 'grammar' | 'reading' | 'listening';
  label: string;
  scorePct: number;
  retentionPct: number;
  decayPenaltyPct: number;
  daysSinceActive: number | null;
  status: DecayState;
  actionView:
    | 'review'
    | 'grammar'
    | 'reading'
    | 'listening'
    | 'lang-vocab'
    | 'lang-grammar'
    | 'lang-reading'
    | 'lang-listening';
}

export interface TierMilestone {
  code: ProficiencyTierCode;
  label: string;
  minIndex: number;
  maxIndex: number;
}

export interface LiveProficiencyReport {
  language: SupportedLanguageId;
  /** Live proficiency index (0–1000) after real-time Ebbinghaus decay */
  currentIndex: number;
  /** Raw index before recent inactivity decay penalty */
  rawIndexBeforeDecay: number;
  /** Highest recorded index from history/calibration */
  peakIndex: number;
  /** Net change vs 7 days ago (positive = rising, negative = declining) */
  delta7d: number;
  tierCode: ProficiencyTierCode;
  tierLabel: string;
  nextTierCode: ProficiencyTierCode | null;
  progressInTierPct: number;
  pointsToNextTier: number;
  milestones: TierMilestone[];
  /** Primary displayed score (e.g. JLPT N4: 118/180, TOEFL ITP 540/677, TOAFL 495/677) */
  primaryExam: ExamScoreEstimate;
  /** All synced exam scale projections for this language */
  examEstimates: ExamScoreEstimate[];
  /** Weighted active memory retrievability across learned SRS items (0–100) */
  memoryRetentionPct: number;
  /** Days since last meaningful practice in this language */
  daysSinceLastPractice: number | null;
  /** Current inactivity penalty deducted from index */
  decayPenaltyPoints: number;
  decayState: DecayState;
  decayStateLabel: string;
  decayExplanationId: string;
  vacationModeActive: boolean;
  confidencePct: number;
  confidenceLabel: 'Rendah' | 'Sedang' | 'Tinggi';
  hasCalibrationAnchor: boolean;
  lastCalibratedAt: number | null;
  skillRetentions: SkillRetentionMetric[];
  weakestSkill: SkillRetentionMetric | null;
  aiBankCount: number;
}

export interface TrajectoryChartPoint {
  key: string;
  label: string;
  dayOffset: number;
  isFuture: boolean;
  actualIndex: number | null;
  actualScore: number | null;
  vacuumIndex: number | null;
  vacuumScore: number | null;
  routineIndex: number | null;
  routineScore: number | null;
  tierCode: ProficiencyTierCode;
}

export interface DecaySimulationResult {
  daysVacuum: number;
  routineMinutesPerDay: 15 | 30 | 45;
  nowIndex: number;
  nowTierCode: ProficiencyTierCode;
  nowScore: number;
  nowScoreLabel: string;
  projectedVacuumIndex: number;
  projectedVacuumTierCode: ProficiencyTierCode;
  projectedVacuumScore: number;
  projectedVacuumScoreLabel: string;
  vacuumDeltaIndex: number;
  willDropTier: boolean;
  projectedRoutineIndex: number;
  projectedRoutineTierCode: ProficiencyTierCode;
  projectedRoutineScore: number;
  projectedRoutineScoreLabel: string;
  routineDeltaIndex: number;
  recoveryDaysNeeded: number;
  series: TrajectoryChartPoint[];
}

export interface AiGeneratedDialogueLine {
  speaker: string;
  role: 'female' | 'male' | 'narrator';
  text: string;
}

export interface AiGeneratedQuestionItem {
  id: string;
  language: SupportedLanguageId;
  variantId: ExamVariantId;
  /** Difficulty rank 1 (easiest: N5/A1) .. 5 (hardest: N1/C1-C2) */
  difficultyRank: 1 | 2 | 3 | 4 | 5;
  difficultyTier: ProficiencyTierCode;
  sectionId: string;
  sectionTitle: string;
  subTypeId: string;
  subTypeLabel: string;
  isListening: boolean;
  /** Optional short reading passage or context text */
  passageTitle?: string;
  passageText?: string;
  /** Structured dialogue lines for Neural multilingual TTS (0 Gemini TTS tokens) */
  dialogueLines?: AiGeneratedDialogueLine[];
  situationId?: string;
  prompt: string;
  promptSub?: string;
  choices: string[];
  answerIndex: number;
  explanationId: string;
  createdAt: number;
  origin: 'adaptive-placement' | 'drilling-generator' | 'topic-drilling';
  /** Stable catalog topic key (e.g. skill:..., grammar:ja:..., guide:jlpt-n5:...) */
  drillTopicKey?: string;
  /** Verified canonical exam format (fill-blank | underlined | error-id | star-order | comprehension | listening) */
  canonicalFormat?: string;
  timesPracticed: number;
  timesCorrect: number;
}

export interface AdaptivePlacementTraceStep {
  questionIndex: number;
  difficultyRank: 1 | 2 | 3 | 4 | 5;
  difficultyTier: ProficiencyTierCode;
  sectionId: string;
  isListening: boolean;
  isCorrect: boolean;
  elapsedSec: number;
}

export interface AdaptivePlacementRecord {
  id: string;
  language: SupportedLanguageId;
  completedAt: number;
  questionSource: 'ai-fresh' | 'offline-bank';
  questionCount: number;
  correctCount: number;
  accuracyPct: number;
  estimatedIndex: number;
  estimatedTierCode: ProficiencyTierCode;
  estimatedScoreLabel: string;
  confidencePct: number;
  beforeIndex: number;
  beforeTierCode: ProficiencyTierCode;
  savedToBankCount: number;
  skillBreakdown: {
    vocabPct: number;
    grammarPct: number;
    readingPct: number;
    listeningPct: number;
  };
  difficultyTrace: AdaptivePlacementTraceStep[];
}
