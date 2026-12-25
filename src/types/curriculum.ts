import type { GrammarProgress } from './grammar';
import type { KanaVocabProgress } from './kanaVocab';
import type { ReadingProgress } from './reading';
import type { ListeningProgress } from './listening';
import type { MockExamResult } from './mockExam';
import type { WritingCharProgress } from './writing';
import type { PronunciationProgress } from './pronunciation';
import type {
  ActiveLanguageScope,
  EnglishAccent,
  LangPracticeRecord,
  LangSrsProgress,
  MultiExamResult,
  StudioRubricAttempt,
} from './language';
import type {
  ComponentMasteryStat,
  DrillingSessionRecord,
  FullExamAttemptRecord,
} from './examPackage';
import type {
  ActiveLabSessionRecord,
  DailyMissionRecord,
  DiagnosticAttemptRecord,
  ExamStudyPlan,
} from './readiness';
import type {
  AdaptivePlacementRecord,
  AiGeneratedQuestionItem,
  ProficiencySnapshot,
} from './proficiency';
import type { SupportedLanguageId } from './language';
import type { ExamVariantId } from './examPackage';
import type {
  DailyPlanUserProgress,
  ExamGuideUserProgress,
} from './examGuide';
import type { TopicMasteryProgress } from './skillTopic';
import type {
  SavedGlossaryWord,
  ScriptBootcampProgress,
} from './scriptBootcamp';
import type { TopicDrillProgressRecord } from './topicDrill';
import type {
  CefrLevel,
  FoundationGrammarProgress,
  UsageScope,
} from './foundation';

export type ItemType = 'radical' | 'kanji' | 'vocabulary';

export type SrsStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type SrsCategory =
  | 'locked'
  | 'lesson'
  | 'apprentice'
  | 'guru'
  | 'master'
  | 'enlightened'
  | 'burned';

export type ReadingType = 'onyomi' | 'kunyomi';

export interface ContextSentence {
  jp: string;
  reading: string;
  en: string;
}

export interface CurriculumItem {
  id: string;
  type: ItemType;
  level: number;
  characters: string;
  /** Primary English meaning */
  primaryMeaning: string;
  /** All accepted English meanings */
  acceptedMeanings: string[];
  /** Kanji readings */
  onyomi?: string[];
  kunyomi?: string[];
  /** Which reading type is primarily taught/quizzed for Kanji */
  primaryReadingType?: ReadingType;
  /** Vocabulary readings (hiragana) */
  readings?: string[];
  /** Part of speech for Vocabulary */
  partOfSpeech?: string;
  /** Component radical IDs (for Kanji) or component kanji IDs (for Vocabulary) */
  componentIds?: string[];
  /** Mnemonic story for meaning (English) */
  meaningMnemonic: string;
  /** Mnemonic story for reading (English, for Kanji & Vocab) */
  readingMnemonic?: string;
  /** Stroke count (for Kanji) */
  strokes?: number;
  /** JLPT level (N5=5 .. N1=1) */
  jlpt?: number;
  usageScope?: UsageScope;
  cefrLevel?: CefrLevel;
  examLevelLabel?: string | null;
  frequencyRank?: number;
  /** Example context sentences (for Vocabulary) */
  contextSentences?: ContextSentence[];
}

export interface UserItemProgress {
  itemId: string;
  /** null if locked; 0 if unlocked and in lesson queue; 1..9 for SRS stages */
  srsStage: SrsStage | null;
  unlockedAt: number | null;
  startedAt: number | null;
  /** Epoch ms for next review */
  nextReviewAt: number | null;
  burnedAt: number | null;
  meaningCorrect: number;
  meaningIncorrect: number;
  readingCorrect: number;
  readingIncorrect: number;
  lastReviewedAt: number | null;
  lastIncorrectAt: number | null;
  userSynonyms: string[];
  meaningNote: string;
  readingNote: string;
}

export interface ReviewHistoryEntry {
  date: string; // YYYY-MM-DD
  reviewsCompleted: number;
  correctCount: number;
  lessonsCompleted: number;
  reviewMinutes?: number;
  studyMinutes?: number;
}

export type SrsMode = 'open' | 'fast' | 'standard';

export type AiCoachingStyle = 'friendly' | 'examiner' | 'step-by-step';

export interface AiTutorProfileSettings {
  mentorName?: string;
  coachingStyle: AiCoachingStyle;
  targetGoal: string;
  customInstructions?: string;
  personalizeWithProgress: boolean;
}

export interface AiDailyUsageSummary {
  usageDate: string;
  tutorCount: number;
  writingCount: number;
  speakingCount: number;
  explainCount: number;
  totalCount: number;
  lastUsedAt: string | null;
}

export interface AiAccountKeySummary {
  id: string;
  label: string;
  maskedKey: string;
  enabled: boolean;
  isPrimary: boolean;
  addedAt: string;
  coolingDownUntil?: number;
}

export interface AiAccountStatus {
  authenticated: boolean;
  isLinked: boolean;
  keyLabel: string;
  keys?: AiAccountKeySummary[];
  activeKeyCount?: number;
  driveCacheConfigured?: boolean;
  selfHostKeyLinkingEnabled?: boolean;
  schemaReady: boolean;
  serverReady: boolean;
  reason?: string;
  agentProfile?: AiTutorProfileSettings;
  usageToday: AiDailyUsageSummary;
}

export type ListeningVoiceEngine = 'neural-free' | 'browser' | 'gemini-ai';

export type BrowserVoiceOverrides = Partial<
  Record<'ja' | 'en' | 'ar' | 'ko', Partial<Record<'female' | 'male' | 'narrator', string>>>
>;

export interface AdminUserAiSummary {
  isLinked: boolean;
  keyLabel: string;
  callsToday: number;
  calls30d: number;
  lastUsedAt: string | null;
}

export interface AdminAiUsageSummary {
  totalLinkedAccounts: number;
  totalCallsToday: number;
  totalCalls30d: number;
  schemaReady: boolean;
  byUserId: Record<string, AdminUserAiSummary>;
}

export interface AiSavedChatMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt?: number;
}

export interface UserSettings {
  lessonBatchSize: 3 | 5 | 7;
  autoplayAudio: boolean;
  darkMode: boolean;
  vacationMode: boolean;
  vacationStartedAt: number | null;
  dailyReviewGoal: number;
  autoAdvanceDelayMs?: 0 | 1000 | 1500 | 2500;
  includeVocabListeningQuiz?: boolean;
  includeVocabPronunciationQuiz?: boolean;
  /** SRS pace & unlock policy: 'open' (default Buka Bebas), 'fast' (Cepat), 'standard' (WaniKani klasik) */
  srsMode?: SrsMode;
  /** Active language workspace scope in Leksika header */
  activeLanguage?: ActiveLanguageScope;
  /** Preferred English TTS accent for Listening & Vocab */
  englishAccent?: EnglishAccent;
  /** Show Arabic harakat (diacritics) by default in study views */
  arabicShowHarakat?: boolean;
  /** Listening multi-speaker voice engine mode: default 'neural-free' (0 token Gemini) */
  listeningVoiceEngine?: ListeningVoiceEngine;
  /** Automatically prefetch next Listening question audio in background */
  listeningPrefetchNext?: boolean;
  /** Optional manual OS/browser voiceURI overrides per language & gender for offline fallback */
  browserVoiceOverrides?: BrowserVoiceOverrides;
  /** Per-account AI Tutor coaching preferences (synced via Supabase without code) */
  aiTutorProfile?: AiTutorProfileSettings;
}

export interface UserState {
  currentLevel: number;
  progress: Record<string, UserItemProgress>;
  grammarProgress?: Record<string, GrammarProgress>;
  kanaVocabProgress?: Record<string, KanaVocabProgress>;
  readingProgress?: Record<string, ReadingProgress>;
  listeningProgress?: Record<string, ListeningProgress>;
  mockExamHistory?: MockExamResult[];
  writingProgress?: Record<string, WritingCharProgress>;
  pronunciationProgress?: PronunciationProgress;
  /** Unified multi-language SRS progress for English, Arabic, and future languages */
  langSrsProgress?: Record<string, LangSrsProgress>;
  /** Unified multi-language Reading & Listening completion records */
  langPracticeProgress?: Record<string, LangPracticeRecord>;
  /** Self-assessment rubric history from Writing & Speaking Studio */
  langStudioHistory?: StudioRubricAttempt[];
  /** Official scaled mock exam results (TOEFL ITP/iBT, IELTS, TOEIC, TOAFL) */
  langMockExamHistory?: MultiExamResult[];
  /** Full-length official-spec exam package attempts across JLPT/TOEFL/IELTS/TOEIC/TOAFL */
  fullExamAttempts?: FullExamAttemptRecord[];
  /** Aggregated per-sub-type mastery stats feeding weakness analytics & drilling recommendations */
  examComponentStats?: Record<string, ComponentMasteryStat>;
  /** Focused component drilling session logs */
  examDrillingHistory?: DrillingSessionRecord[];
  /** Question IDs answered incorrectly per exam variant (for targeted error drilling) */
  examWrongQuestionIds?: Record<string, string[]>;
  /** Target exam study plans per language (JLPT, TOEFL/IELTS/TOEIC, TOAFL) */
  examStudyPlans?: Partial<Record<SupportedLanguageId, ExamStudyPlan>>;
  /** Historical quick diagnostic placement test results */
  diagnosticHistory?: DiagnosticAttemptRecord[];
  /** Active Comprehension Lab (Contextual Cloze & Exam Trap Lab) session records */
  activeLabHistory?: ActiveLabSessionRecord[];
  /** Daily roadmap mission manual/auto completion records keyed by YYYY-MM-DD */
  dailyMissionProgress?: Record<string, DailyMissionRecord>;
  /** Daily real-time proficiency snapshots per language (max 180 days/lang) */
  proficiencyHistory?: Partial<Record<SupportedLanguageId, ProficiencySnapshot[]>>;
  /** Adaptive placement calibration attempts across JA / EN / AR */
  adaptivePlacementHistory?: AdaptivePlacementRecord[];
  /** Permanent user-owned AI-generated exam-grade question bank for Drilling & Calibration */
  aiQuestionBank?: AiGeneratedQuestionItem[];
  /** Per-account AI Tutor conversation memory synced to cloud */
  aiTutorHistory?: AiSavedChatMessage[];
  /** Per-exam variant blueprint mastery, strategy quiz score, and test-day checklist progress */
  examGuideProgress?: Partial<Record<ExamVariantId, ExamGuideUserProgress>>;
  /** Per-exam variant Day 1..N daily study plan progress */
  dailyPlanProgress?: Partial<Record<ExamVariantId, DailyPlanUserProgress>>;
  /** Per-topic 4-stage lesson completion & targeted practice mastery across all 3 languages */
  topicMasteryProgress?: Record<string, TopicMasteryProgress>;
  /** Per-topic AI Blueprint Drilling progress, accuracy, pace, and missed-question retry queue */
  topicDrillProgress?: Record<string, TopicDrillProgressRecord>;
  /** Per-unit Script & Foundation Bootcamp completion (JA Kana, AR Hijaiyah, EN Phonics/Syntax) */
  scriptBootcampProgress?: Record<string, ScriptBootcampProgress>;
  /** Per-unit Foundation Grammar & 3-Mode Sentence-Building Lab progress across all 4 languages */
  foundationGrammarProgress?: Record<string, FoundationGrammarProgress>;
  /** Words bookmarked by user via Interactive Click-to-Define Word Glossary */
  savedGlossaryWords?: SavedGlossaryWord[];
  history: ReviewHistoryEntry[];
  settings: UserSettings;
  streakDays: number;
  lastActiveDate: string | null;
  totalReviewsDone: number;
  levelUpNotification: number | null;
}

export type ActiveView =
  | 'dashboard'
  | 'readiness'
  | 'levels'
  | 'radicals'
  | 'kanji'
  | 'vocabulary'
  | 'kana-vocab'
  | 'grammar'
  | 'reading'
  | 'listening'
  | 'writing'
  | 'pronunciation'
  | 'mock-exam'
  | 'lesson'
  | 'review'
  | 'extra-study'
  | 'lang-home'
  | 'lang-vocab'
  | 'lang-grammar'
  | 'lang-reading'
  | 'lang-listening'
  | 'lang-studio'
  | 'lang-exam'
  | 'exam-guide'
  | 'material-bank'
  | 'topic-drill'
  | 'script-bootcamp'
  | 'roadmap'
  | 'sentence-lab'
  | 'profile'
  | 'admin';

export type ExtraStudyMode = 'recent-mistakes' | 'recently-learned' | 'burned-items';

export type UserRole = 'user' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  isSuspended: boolean;
  createdAt: string;
}

export type AnnouncementCategory = 'info' | 'update' | 'event';

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  isActive: boolean;
  createdAt: string;
}

export interface CurriculumOverride {
  itemId: string;
  primaryMeaning: string | null;
  meaningMnemonic: string | null;
  readingMnemonic: string | null;
  updatedAt: string;
}

export interface AdminUserRecord extends UserProfile {
  currentLevel: number;
  streakDays: number;
  totalReviewsDone: number;
  lastActiveDate: string | null;
  srsUpdatedAt: string | null;
}
