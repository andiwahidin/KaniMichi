import type { ExamVariantId } from './examPackage';
import type { SupportedLanguageId } from './language';

export type SkillTopicDomain =
  | 'reading'
  | 'listening'
  | 'grammar'
  | 'vocab'
  | 'studio'; // Writing & Speaking Studio

export type TopicLessonStageId = 'concept' | 'example' | 'tips' | 'practice';

export interface TopicDialogueLine {
  speaker: string;
  role: 'female' | 'male' | 'narrator';
  text: string;
  translationId?: string;
}

export interface TopicWorkedExample {
  title: string;
  /** Reading passage, grammar sentence, vocab context, or writing/speaking prompt */
  stimulusText?: string;
  stimulusTranslationId?: string;
  /** Optional multi-speaker dialogue for Listening worked examples (playable with neural TTS) */
  dialogueLines?: TopicDialogueLine[];
  questionPrompt: string;
  choices?: string[];
  correctAnswerLabel: string;
  /** Step-by-step walkthrough (revealed progressively or all at once) */
  walkthroughSteps: {
    stepTitle: string;
    detail: string;
  }[];
  /** Why each distractor fails (or rubric breakdown for Writing/Speaking) */
  distractorAnalysis: string[];
  /** Optional annotated model response for Writing & Speaking topics */
  modelResponse?: string;
}

export interface TopicComprehensionCheckItem {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicPracticeQuestion {
  id: string;
  stimulusText?: string;
  stimulusTranslationId?: string;
  dialogueLines?: TopicDialogueLine[];
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanationId: string;
  /** Optional model outline when topic is productive (Writing/Speaking) */
  rubricChecklist?: string[];
}

export interface SkillTopicUnit {
  id: string;
  language: SupportedLanguageId;
  skill: SkillTopicDomain;
  /** Optional sub-skill label (e.g. 'Writing' vs 'Speaking' inside studio) */
  subSkillLabel?: string;
  examTags: ExamVariantId[];
  order: number;
  code: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  targetSecPerItem: number;
  /** Minimum score % to master this topic (75 for objective, 65 for Writing/Speaking) */
  passMinPct: number;
  isProductive?: boolean;

  // Stage 1: Materi Konsep & Pola Inti
  concept: {
    overview: string;
    whatExaminersTest: string;
    beginnerFoundation?: {
      intuition: string;
      analogy?: string;
      stepByStepSteps: string[];
    };
    masteryLadder?: {
      level: 'Pemula' | 'Menengah' | 'Mahir & HOTS';
      focus: string;
      sample: string;
      breakdown: string;
    }[];
    corePoints: { heading: string; detail: string }[];
    formulasOrTemplates: string[];
    signalWords: { term: string; meaning: string }[];
  };

  // Stage 2: Contoh Soal & Bedah Langkah Pengerjaan
  workedExample: TopicWorkedExample;

  // Stage 3: Tips, Trik, Jebakan Umum & Cek Pemahaman
  tipsAndTraps: {
    timeSavingTips: string[];
    commonTraps: string[];
    hotsBreakdown?: {
      trapName: string;
      baitPattern: string;
      whyItTraps: string;
      counterStrategy: string;
      miniCasePrompt?: string;
      miniCaseResolution?: string;
    }[];
    comprehensionCheck: TopicComprehensionCheckItem[];
  };

  // Stage 4: Latihan Terarah Khusus Tipe Soal yang Sama
  practice: {
    instructions: string;
    questions: TopicPracticeQuestion[];
    /** Optional deep-link into Exam Drilling for even more items of this exact type */
    drillVariantId?: ExamVariantId;
    drillSectionId?: string;
    drillSubTypeId?: string;
  };
}

export interface TopicMasteryProgress {
  topicId: string;
  visitedStages: TopicLessonStageId[];
  comprehensionCheckPassed: boolean;
  lessonCompletedAt: number | null;
  practiceAttempts: number;
  bestPracticePct: number | null;
  lastPracticePct: number | null;
  masteredAt: number | null;
  lastUpdatedAt: number;
}

export interface SkillTopicLaunchIntent {
  language: SupportedLanguageId;
  skill: SkillTopicDomain;
  topicId?: string;
  initialStage?: TopicLessonStageId;
}
