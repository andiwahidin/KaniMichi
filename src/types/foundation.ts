import type { SupportedLanguageId } from './language';

/**
 * Dual-axis taxonomy shared across all 4 languages (JA, EN, AR, KO).
 * Axis 1: usageScope (everyday vs exam relevance)
 * Axis 2: cefrLevel (+ optional examLevelLabel when mapped to JLPT/TOPIK/TOEFL/etc.)
 */
export type UsageScope = 'umum-dasar' | 'umum-dan-ujian' | 'khusus-ujian';

export type CefrLevel = 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type GrammarTier =
  | 'dasar-kalimat'
  | 'komunikasi-harian'
  | 'menengah'
  | 'lanjut-ujian';

export interface DualLabelMeta {
  usageScope: UsageScope;
  cefrLevel: CefrLevel;
  /** Official exam label if applicable, e.g. 'JLPT N5', 'TOPIK I · 1급', 'TOEFL ITP', or null for pure general daily vocab */
  examLevelLabel: string | null;
  /** Lower number = higher everyday frequency taught earlier */
  frequencyRank?: number;
  wordRole?: string;
  literalGloss?: string;
}

export interface FoundationVocabItem extends DualLabelMeta {
  id: string;
  lang: SupportedLanguageId;
  dayHint: number;
  term: string;
  /** Kana reading (JA), IPA (EN), transliteration (AR), or romanization/pronunciation (KO) */
  reading: string;
  /** Optional Latin phonetic/romanization for non-Latin scripts */
  romanization?: string;
  meaningId: string;
  partOfSpeech: string;
  category: string;
  example: string;
  exampleReading?: string;
  exampleTranslationId: string;
  usageNoteId?: string;
}

export interface SentenceBreakdownToken {
  text: string;
  /** e.g. 'Subjek', 'Partikel Topik', 'Objek', 'Predikat', 'Kata Kerja' */
  role: string;
  /** Word-by-word literal gloss so beginners understand native logic */
  literalGloss: string;
}

export interface ContrastPair {
  wrong: string;
  right: string;
  reasonId: string;
}

export interface WordAssemblyExercise {
  id: string;
  promptId: string;
  literalHintId?: string;
  /** Shuffled tokens shown as clickable chips (may include 1-2 distractors if desired, or exact tokens) */
  tokens: string[];
  /** Canonical ordered sequence of tokens */
  answerTokens: string[];
  /** Alternative valid token sequences */
  acceptedSequences?: string[][];
  /** Optional punctuation appended in display preview */
  trailingPunctuation?: string;
  explanationId: string;
}

export interface FillBlankExercise {
  id: string;
  promptId: string;
  sentenceBefore: string;
  sentenceAfter: string;
  translationId: string;
  choices: string[];
  correctIndex: number;
  explanationId: string;
  distractorNoteId?: string;
}

export interface SpotFixExercise {
  id: string;
  promptId: string;
  /** Sentence split into clickable word/segment chips */
  segments: string[];
  /** Index inside `segments` that contains the beginner error */
  errorIndex: number;
  /** Replacement choices including the right fix */
  fixChoices: string[];
  correctFixIndex: number;
  /** Full corrected sentence preview */
  correctedSentence: string;
  translationId: string;
  explanationId: string;
}

export interface FoundationGrammarUnit extends DualLabelMeta {
  id: string;
  lang: SupportedLanguageId;
  order: number;
  dayStart: number;
  grammarTier: GrammarTier;
  title: string;
  nativePattern: string;
  formula: string;
  summaryId: string;
  whyItMattersId: string;
  registerNoteId: string;
  sentenceBreakdown: SentenceBreakdownToken[];
  contrastPair: ContrastPair;
  assembleExercises: WordAssemblyExercise[];
  fillBlankExercises: FillBlankExercise[];
  spotFixExercises: SpotFixExercise[];
}

export interface FoundationGrammarProgress {
  unitId: string;
  lang: SupportedLanguageId;
  conceptStudied: boolean;
  assembleBestPct: number;
  fillBlankBestPct: number;
  spotFixBestPct: number;
  overallBestPct: number;
  attempts: number;
  passed: boolean;
  lastPracticedAt: number;
}

export interface FoundationPackData {
  lang: SupportedLanguageId;
  vocab: FoundationVocabItem[];
  grammarUnits: FoundationGrammarUnit[];
}
