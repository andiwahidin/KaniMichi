import type { SupportedLanguageId } from './language';

export interface ScriptCharacterCard {
  symbol: string;
  name: string;
  pronunciation: string;
  /** Arabic 4 positional forms when language === 'ar' */
  arabicForms?: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
    connectsLeft: boolean;
  };
  exampleWord: string;
  exampleReading: string;
  exampleMeaningId: string;
  tip: string;
}

export interface ScriptQuizQuestion {
  id: string;
  prompt: string;
  stimulus?: string;
  /** Optional audio text to pronounce for listening recognition */
  audioText?: string;
  choices: string[];
  correctIndex: number;
  explanationId: string;
}

export interface ScriptBootcampUnit {
  id: string;
  language: SupportedLanguageId;
  order: number;
  code: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  passMinPct: number;
  conceptNotes: string[];
  characters: ScriptCharacterCard[];
  quiz: ScriptQuizQuestion[];
}

export interface ScriptBootcampProgress {
  unitId: string;
  bestScorePct: number | null;
  attempts: number;
  completedAt: number | null;
  lastUpdatedAt: number;
}

export interface ScriptBootcampLaunchIntent {
  language: SupportedLanguageId;
  unitId?: string;
}

export interface GlossaryEntry {
  term: string;
  language: SupportedLanguageId;
  reading?: string;
  meaningId: string;
  partOfSpeech?: string;
  rootOrBreakdown?: string;
  exampleNote?: string;
}

export interface SavedGlossaryWord {
  id: string;
  language: SupportedLanguageId;
  term: string;
  reading?: string;
  meaningId: string;
  rootOrBreakdown?: string;
  savedAt: number;
}

export interface SentenceBreakdownItem {
  original: string;
  chunks: string;
  translationId: string;
}

export interface PhaseSkipQuestion {
  id: string;
  prompt: string;
  stimulus?: string;
  choices: string[];
  correctIndex: number;
  explanationId: string;
}

export interface PhaseSkipDiagnostic {
  targetPhaseNumber: number;
  targetStartDay: number;
  title: string;
  description: string;
  passMinPct: number;
  questions: PhaseSkipQuestion[];
}
