import type { ActiveView } from './curriculum';
import type { ExamVariantId } from './examPackage';
import type { SupportedLanguageId } from './language';
import type { AiGeneratedDialogueLine } from './proficiency';
import type { CanonicalQuestionFormat } from '../utils/aiQuestionValidator';

export type TopicDrillSourceKind = 'skill-topic' | 'grammar-point' | 'exam-guide-type';

export type TopicDrillSkill = 'vocab' | 'grammar' | 'reading' | 'listening';

export type TopicDrillMode = 'relaxed' | 'timed';

export type TopicDrillQuestionSource =
  | 'official-bank'
  | 'saved-bank'
  | 'wrong-only'
  | 'ai-fresh'
  | 'mixed';

export interface TopicDrillReferenceExample {
  title?: string;
  prompt: string;
  promptSub?: string;
  passageText?: string;
  dialogueLines?: AiGeneratedDialogueLine[];
  choices?: string[];
  correctAnswer?: string;
  breakdown?: string;
}

export interface TopicDrillBlueprint {
  canonicalFormat: CanonicalQuestionFormat;
  subTypeId: string;
  subTypeLabel: string;
  sectionId: string;
  sectionLabel: string;
  formatLabel: string;
  formatSummary: string;
  officialRubricExample: string;
  formulaOrRules: string[];
  topicFocusSummary: string;
  referenceExample: TopicDrillReferenceExample;
  includeListening: boolean;
}

export interface TopicDrillCatalogEntry {
  drillTopicKey: string;
  sourceKind: TopicDrillSourceKind;
  sourceId: string;
  language: SupportedLanguageId;
  variantId: ExamVariantId;
  examVariants: ExamVariantId[];
  skill: TopicDrillSkill;
  code: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  targetSecPerItem: number;
  blueprint: TopicDrillBlueprint;
}

export interface TopicDrillProgressRecord {
  drillTopicKey: string;
  attempts: number;
  totalAnswered: number;
  totalCorrect: number;
  bestScorePct: number | null;
  lastScorePct: number | null;
  avgSecPerQuestion: number | null;
  /** IDs of AiGeneratedQuestionItem currently missed and queued for targeted retry */
  wrongQuestionIds: string[];
  masteredAt: number | null;
  lastDrilledAt: number;
}

export interface TopicDrillLaunchIntent {
  drillTopicKey?: string;
  language?: SupportedLanguageId;
  sourceFilter?: TopicDrillSourceKind | 'all';
  returnView?: ActiveView;
  returnLabel?: string;
  autoStartMode?: TopicDrillMode;
}
