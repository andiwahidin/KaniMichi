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
  | 'toafl';

export type ExamQuestionFormat =
  | 'mcq'
  | 'error-id'
  | 'star-order'
  | 'tfng'
  | 'cloze'
  | 'matching'
  | 'short-answer';

export interface ExamDialogueLine {
  speaker: string;
  role: SpeakerRole;
  text: string;
  translationId?: string;
  localeOverride?: string;
}

export interface ExamStimulus {
  id: string;
  kind: 'passage' | 'audio' | 'notice' | 'table';
  title: string;
  subtitle?: string;
  /** Numbered paragraphs for reading / passage-grammar / TOEIC Part 6–7 */
  paragraphs?: string[];
  /** Listening dialogue cues (for Listening / Choukai / Istima') */
  audioLines?: ExamDialogueLine[];
  /** Optional scene/visual context description (e.g. TOEIC Part 1 photograph description) */
  sceneDescription?: string;
  /** Optional default TTS locale (e.g. 'ja-JP', 'en-US', 'en-GB', 'ar-SA') */
  audioLocale?: string;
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
  /** Official proctored rule: 1 play per listening stimulus */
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
}

export interface ExamPackageManifestItem {
  id: string;
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  packageNumber: number;
  title: string;
  subtitle: string;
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
  /** Question ID -> chosen option index (or string for short-answer) */
  answers: Record<string, number | string>;
  flaggedIds: string[];
  /** Stimulus ID or Question ID -> completed audio play count */
  audioPlayCounts: Record<string, number>;
  /** Section IDs permanently locked after completion / timeout */
  lockedSectionIds: string[];
  /** Whether user is currently on the inter-section transition screen */
  awaitingNextSection: boolean;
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
  benchmarkLabel: string;
  passed: boolean;
  failedByCutoff?: boolean;
  sections: FullExamSectionScore[];
  subTypes: FullExamSubTypeBreakdown[];
  /** Persisted answers for post-exam review reopening */
  answers: Record<string, number | string>;
  flaggedIds?: string[];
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
