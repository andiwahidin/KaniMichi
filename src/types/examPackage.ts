import type { SpeakerRole } from './listening';
import type { SupportedLanguageId } from './language';

export type ExamVariantId =
  | 'jlpt-n5'
  | 'jlpt-n4'
  | 'jlpt-n3'
  | 'jlpt-n2'
  | 'jlpt-n1'
  | 'toefl-itp'
  | 'toefl-ibt'
  | 'ielts'
  | 'toeic'
  | 'toafl'
  | 'topik-1'
  | 'topik-2';

export type ExamQuestionFormat =
  | 'mcq'
  | 'error-id'
  | 'star-order'
  | 'tfng'
  | 'cloze'
  | 'matching'
  | 'short-answer'
  | 'writing'
  | 'speaking';

export interface ExamRubricCriterion {
  id: string;
  name: string;
  description: string;
}

export interface AiProductiveTaskGrade {
  kind: 'writing' | 'speaking';
  overallScore: number;
  maxScore: number;
  scoreLabel: string;
  summaryId: string;
  progressComparisonId?: string;
  transcript?: string;
  criteriaFeedback: {
    criterionId: string;
    criterionName: string;
    score: number;
    commentId: string;
  }[];
  strengthsId?: string[];
  improvementsId?: string[];
  pronunciationAndFluencyId?: string[];
  corrections?: {
    original: string;
    corrected: string;
    reasonId: string;
  }[];
  improvedSample?: string;
  examTipsId?: string;
  evaluatedAt: number;
}

export interface ExamDialogueLine {
  speaker: string;
  role: SpeakerRole;
  text: string;
  translationId?: string;
  localeOverride?: string;
  pauseAfterMs?: number;
  rateOverride?: number;
}

export interface ExamStimulus {
  id: string;
  kind: 'passage' | 'audio' | 'notice' | 'table';
  title: string;
  subtitle?: string;
  /** Numbered paragraphs for reading / passage-grammar / TOEIC Part 6–7 / integrated prompts */
  paragraphs?: string[];
  /** Listening dialogue cues (for Listening / Choukai / Istima' / Speaking & Integrated Writing audio) */
  audioLines?: ExamDialogueLine[];
  /** Optional scene/visual context description (e.g. TOEIC Part 1 photograph description or IELTS chart summary) */
  sceneDescription?: string;
  /** Optional default TTS locale (e.g. 'ja-JP', 'en-US', 'en-GB', 'en-AU', 'en-CA', 'ar-SA') */
  audioLocale?: string;
  /** Optional authentic exam-calibrated speech rate (e.g. 0.78 for JLPT N5 up to 1.10 for JLPT N1) */
  audioRate?: number;
  /** Optional display label for the recording accent (e.g. 'Aksen UK (en-GB)') */
  audioAccentLabel?: string;
  /** Optional display label for official exam tempo */
  audioSpeedLabel?: string;
  /** Optional per-stimulus audio replay override (e.g. TOPIK II No. 1–20 = 1×, No. 21–50 = 2×) */
  maxAudioPlays?: number;
  /** Optional glossary shown only during post-exam review */
  glossary?: { term: string; meaningId: string }[];
}

export interface ExamErrorSegment {
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface ExamStarTemplate {
  before: string;
  after: string;
  /** 0-based slot index (0..3) where the star ★ sits */
  starSlotIndex: number;
}

export interface ExamPackageQuestion {
  id: string;
  /** 1-based global question number within the exam package */
  number: number;
  sectionId: string;
  subTypeId: string;
  subTypeLabel: string;
  format: ExamQuestionFormat;
  prompt: string;
  promptSub?: string;
  stimulusId?: string;
  /** For error-id format (TOEFL ITP Written Expression / TOAFL Tahlil al-Khatha') */
  errorSentenceParts?: { text: string; segment?: 'A' | 'B' | 'C' | 'D' }[];
  /** For JLPT ★ sentence composition */
  starTemplate?: ExamStarTemplate;
  choices: string[];
  answerIndex: number;
  /** Optional accepted text answers for IELTS short-answer / completion */
  acceptedAnswers?: string[];
  /** Minimum word target for Writing tasks (e.g. 150 or 250) */
  minWords?: number;
  /** Official recommended time per task in minutes (e.g. 20 min Task 1, 40 min Task 2) */
  recommendedMin?: number;
  /** Official Speaking preparation time in seconds (e.g. 15s, 30s, 60s) */
  prepTimeSec?: number;
  /** Official Speaking response time in seconds (e.g. 45s, 60s, 120s) */
  speakTimeSec?: number;
  /** Weight multiplier for composite section scoring (e.g. IELTS Writing Task 1 = 1, Task 2 = 2) */
  taskWeight?: number;
  /** Official rubric criteria sent to AI evaluator */
  rubricCriteria?: ExamRubricCriterion[];
  /** High-band structural outline / key points shown in Bahasa Indonesia during review */
  sampleOutlineId?: string;
  explanationId: string;
}

export interface ExamSectionSubTypeMeta {
  id: string;
  label: string;
  count: number;
}

export interface ExamSectionSpec {
  id: string;
  order: number;
  title: string;
  nativeTitle?: string;
  timeLimitSec: number;
  isListening: boolean;
  /** Distinguishes objective MCQ/short-answer sections from AI-graded Writing & Speaking sections */
  sectionKind?: 'objective' | 'writing' | 'speaking';
  /** Official proctored rule: 1 play per listening/integrated audio stimulus */
  maxAudioPlays: number;
  instructionsId: string;
  subTypes: ExamSectionSubTypeMeta[];
  stimuli: ExamStimulus[];
  questions: ExamPackageQuestion[];
}

export interface FullExamPackage {
  id: string;
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  packageNumber: number;
  title: string;
  subtitle: string;
  difficultyLabel: string;
  /** Distinguishes exact official full-length exams from supplemental expansion banks */
  packageKind?: 'full-official' | 'expansion-bank';
  totalQuestions: number;
  totalDurationSec: number;
  officialScaleLabel: string;
  passingBenchmarkLabel: string;
  productiveBridgeNote?: string;
  sections: ExamSectionSpec[];
}

export interface ExamPackageManifestSectionSummary {
  id: string;
  title: string;
  questionCount: number;
  durationMin: number;
  isListening: boolean;
  sectionKind?: 'objective' | 'writing' | 'speaking';
}

export interface ExamPackageManifestItem {
  id: string;
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  packageNumber: number;
  title: string;
  subtitle: string;
  packageKind?: 'full-official' | 'expansion-bank';
  totalQuestions: number;
  totalDurationMin: number;
  officialScaleLabel: string;
  passingBenchmarkLabel: string;
  file: string;
  sections: ExamPackageManifestSectionSummary[];
  subTypes: { sectionId: string; sectionTitle: string; id: string; label: string; count: number }[];
}

export interface ExamPackageManifest {
  version: number;
  updatedAt: string;
  packages: ExamPackageManifestItem[];
}

/** Persistent in-progress / paused exam draft stored locally per packageId */
export interface ActiveExamSessionDraft {
  packageId: string;
  variantId: ExamVariantId;
  startedAt: number;
  updatedAt: number;
  currentSectionIndex: number;
  currentQuestionIndex: number;
  /** Exact remaining seconds for the active section */
  sectionRemainingSec: number;
  /** Active elapsed seconds accumulated across sections (excludes paused time) */
  totalElapsedSec: number;
  isPaused: boolean;
  pausedAt: number | null;
  pauseCount: number;
  /** Question ID -> chosen option index (or string for short-answer / writing essay / speaking transcript) */
  answers: Record<string, number | string>;
  flaggedIds: string[];
  /** Stimulus ID or Question ID -> completed audio play count */
  audioPlayCounts: Record<string, number>;
  /** Section IDs permanently locked after completion / timeout */
  lockedSectionIds: string[];
  /** Whether user is currently on the inter-section transition screen */
  awaitingNextSection: boolean;
  /** Optional saved AI evaluations for productive tasks */
  aiEvaluations?: Record<string, AiProductiveTaskGrade>;
}

export interface FullExamSectionScore {
  sectionId: string;
  title: string;
  correct: number;
  total: number;
  scaledScore: number;
  scaledMax: number;
  minPass?: number;
  passed?: boolean;
  isAiGraded?: boolean;
  pendingAiCount?: number;
}

export interface FullExamSubTypeBreakdown {
  sectionId: string;
  sectionTitle: string;
  subTypeId: string;
  subTypeLabel: string;
  correct: number;
  total: number;
}

export interface FullExamAttemptRecord {
  id: string;
  packageId: string;
  packageTitle: string;
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  completedAt: number;
  elapsedSec: number;
  pauseCount: number;
  totalCorrect: number;
  totalQuestions: number;
  scaledTotal: number;
  scaledMax: number;
  scaledLabel: string;
  /** Optional secondary official reference (e.g. TOEFL iBT 2026 1.0–6.0 or JLPT Dec 2025 CEFR) */
  secondaryScaleNote?: string;
  benchmarkLabel: string;
  passed: boolean;
  failedByCutoff?: boolean;
  sections: FullExamSectionScore[];
  subTypes: FullExamSubTypeBreakdown[];
  /** Persisted answers for post-exam review reopening */
  answers: Record<string, number | string>;
  flaggedIds?: string[];
  /** AI rubric grades for Writing and Speaking tasks keyed by question ID */
  aiEvaluations?: Record<string, AiProductiveTaskGrade>;
  /** Count of productive tasks that have not been AI-graded yet */
  pendingAiGradingCount?: number;
}

export interface ComponentMasteryStat {
  key: string; // `${variantId}::${subTypeId}`
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  sectionId: string;
  sectionTitle: string;
  subTypeId: string;
  subTypeLabel: string;
  attempts: number;
  correct: number;
  totalTimeSec: number;
  /** Rolling window of last 20 item outcomes for trend calculation */
  recentOutcomes: boolean[];
  lastPracticedAt: number;
}

export interface DrillingSessionRecord {
  id: string;
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  sectionId: string;
  sectionTitle: string;
  subTypeId: string;
  subTypeLabel: string;
  correct: number;
  total: number;
  elapsedSec: number;
  completedAt: number;
}

export type WeaknessTier = 'critical' | 'needs-work' | 'stable' | 'strong' | 'untested';

export interface SubTypeDiagnosticItem {
  variantId: ExamVariantId;
  sectionId: string;
  sectionTitle: string;
  subTypeId: string;
  subTypeLabel: string;
  attempts: number;
  correct: number;
  accuracyPct: number | null;
  avgSecPerQuestion: number | null;
  trendDeltaPct: number | null;
  tier: WeaknessTier;
  wrongPoolCount: number;
  estimatedScoreImpactLabel: string;
}
