import type { SrsStage } from './curriculum';
import type { SpeakerRole } from './listening';
import type { CefrLevel, GrammarTier, UsageScope } from './foundation';

export type SupportedLanguageId = 'ja' | 'en' | 'ar' | 'ko';
export type NonJaLanguageId = Exclude<SupportedLanguageId, 'ja'>;
export type ActiveLanguageScope = 'all' | SupportedLanguageId;

export type ExamTrackId =
  | 'jlpt'
  | 'toefl-itp'
  | 'toefl-ibt'
  | 'ielts'
  | 'toeic'
  | 'toafl'
  | 'topik-1'
  | 'topik-2';

export type EnglishAccent = 'en-US' | 'en-GB';

export type TextDirection = 'ltr' | 'rtl';

export interface ExamTrackDefinition {
  id: ExamTrackId;
  languageId: SupportedLanguageId;
  name: string;
  shortName: string;
  scoreRangeLabel: string;
  sections: string[];
  summary: string;
  passingBenchmarks: { label: string; value: string }[];
}

export interface LanguageDefinition {
  id: string;
  name: string;
  nativeLabel: string;
  shortCode: string;
  direction: TextDirection;
  defaultTtsLocale: string;
  alternateTtsLocales: { code: string; label: string }[];
  accentHex: string;
  accentHoverHex: string;
  accentSoftClass: string;
  accentTextClass: string;
  summary: string;
  examTracks: ExamTrackDefinition[];
  hasWritingSpeakingStudio?: boolean;
  hasHarakatToggle?: boolean;
  isComingSoon?: boolean;
}

export interface LangVocabQuiz {
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanationId: string;
}

export interface LangVocabItem {
  id: string;
  lang: NonJaLanguageId;
  order: number;
  term: string;
  /** Phonetic IPA (English) or Latin transliteration (Arabic) */
  phonetic: string;
  partOfSpeech: string;
  /** Exam tracks or thematic domain (e.g. 'toefl-itp', 'ielts', 'toeic', 'toafl') */
  tracks: string[];
  category: string;
  meaningId: string;
  /** Concise English definition or Arabic Fusha nuance note */
  definition: string;
  /** English collocations or Arabic derivatives/notes */
  collocations?: string[];
  /** Arabic 3-letter root (tsulatsi), e.g. ك-ت-ب */
  root?: string;
  /** Arabic plural form (jamak) */
  plural?: string;
  exampleSentence: string;
  exampleTranslationId: string;
  usageScope?: UsageScope;
  cefrLevel?: CefrLevel;
  examLevelLabel?: string | null;
  frequencyRank?: number;
  quiz: LangVocabQuiz;
}

export interface LangGrammarExample {
  sentence: string;
  transliteration?: string;
  translationId: string;
}

export interface LangGrammarQuiz {
  questionType: 'mcq' | 'error-id' | 'cloze';
  prompt: string;
  sentence: string;
  choices: string[];
  correctIndex: number;
  explanationId: string;
}

export interface LangGrammarItem {
  id: string;
  lang: NonJaLanguageId;
  order: number;
  title: string;
  /** Arabic grammar term or concise English structure label */
  nativeTitle?: string;
  tracks: string[];
  category: string;
  formula: string;
  explanationId: string;
  keyTip: string;
  /** Penjelasan dasar ramah pemula dari nol + analogi sederhana */
  beginnerGuideId?: string;
  /** Jenjang penerapan Pemula -> Menengah -> Mahir & HOTS */
  masteryLevels?: {
    tier: 'Pemula' | 'Menengah' | 'Mahir & HOTS';
    usage: string;
    example: string;
    translationId: string;
  }[];
  /** Anatomi jebakan HOTS yang sering menipu peserta ujian */
  hotsTrap?: {
    trapPattern: string;
    wrongAssumption: string;
    realRule: string;
  };
  usageScope?: UsageScope;
  cefrLevel?: CefrLevel;
  examLevelLabel?: string | null;
  grammarTier?: GrammarTier;
  examples: LangGrammarExample[];
  quiz: LangGrammarQuiz;
}

export interface LangReadingQuestion {
  id: string;
  questionType: 'mcq' | 'tfng' | 'inference' | 'vocab' | 'detail';
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanationId: string;
}

export interface LangReadingPassage {
  id: string;
  lang: NonJaLanguageId;
  order: number;
  title: string;
  tracks: string[];
  genre: string;
  recommendedMinutes: number;
  paragraphs: string[];
  vocabularyGlossary?: { term: string; meaningId: string }[];
  questions: LangReadingQuestion[];
}

export interface LangListeningLine {
  speaker: string;
  role: SpeakerRole;
  text: string;
  translationId: string;
  localeOverride?: string;
}

export interface LangListeningTrack {
  id: string;
  lang: NonJaLanguageId;
  order: number;
  title: string;
  tracks: string[];
  formatLabel: string;
  introText: string;
  lines: LangListeningLine[];
  questionPrompt: string;
  choices: string[];
  correctIndex: number;
  explanationId: string;
}

export interface StudioRubricLevel {
  score: number;
  label: string;
  descriptor: string;
}

export interface StudioRubricCriterion {
  id: string;
  name: string;
  description: string;
  levels: StudioRubricLevel[];
}

export interface StudioPromptItem {
  id: string;
  lang: SupportedLanguageId;
  order: number;
  examTrack: StudioExamTrack;
  skill: 'writing' | 'speaking';
  taskLabel: string;
  title: string;
  isFreeTopic?: boolean;
  prepSec: number;
  durationSec: number;
  minWords?: number;
  promptBody: string;
  readingExcerpt?: string;
  audioBriefText?: string;
  bulletHints: string[];
  modelAnswer: string;
  modelScoreLabel: string;
  keyExpressions: { phrase: string; noteId: string }[];
  rubricCriteria: StudioRubricCriterion[];
}

export interface LangSrsProgress {
  itemId: string;
  lang: NonJaLanguageId;
  kind: 'vocab' | 'grammar';
  srsStage: SrsStage;
  startedAt: number;
  nextReviewAt: number | null;
  burnedAt: number | null;
  correctCount: number;
  incorrectCount: number;
  lastReviewedAt: number | null;
}

export interface LangPracticeRecord {
  itemId: string;
  lang: NonJaLanguageId;
  kind: 'reading' | 'listening';
  attempts: number;
  bestScore: number;
  totalQuestions: number;
  lastScore: number;
  bestTimeSec: number | null;
  passed: boolean;
  lastAttemptAt: number;
}

export type StudioExamTrack = 'ielts' | 'toefl-ibt' | 'jlpt' | 'toafl' | 'topik-2' | 'free-practice';

export interface StudioRubricAttempt {
  id: string;
  promptId: string;
  language?: SupportedLanguageId;
  examTrack: StudioExamTrack;
  skill: 'writing' | 'speaking';
  title: string;
  isFreeTopic?: boolean;
  aiEvaluated?: boolean;
  criteriaScores: Record<string, number>;
  overallScore: number;
  maxScore: number;
  scoreLabel: string;
  wordCount?: number;
  elapsedSec: number;
  completedAt: number;
  /** Compact AI Agent memory persisted per account */
  summaryId?: string;
  keyImprovements?: string[];
  sampleCorrections?: { original: string; corrected: string }[];
}

export interface MultiExamSectionResult {
  id: string;
  label: string;
  correct: number;
  total: number;
  scaledScore: number;
  scaledMax: number;
}

export interface MultiExamResult {
  id: string;
  lang: NonJaLanguageId;
  examTrack: Exclude<ExamTrackId, 'jlpt'>;
  examName: string;
  mode: 'quick' | 'standard';
  sections: MultiExamSectionResult[];
  totalCorrect: number;
  totalQuestions: number;
  scaledTotal: number;
  scaledLabel: string;
  benchmarkLabel: string;
  passed: boolean;
  elapsedSec: number;
  completedAt: number;
}
