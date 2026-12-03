import type { ActiveView } from './curriculum';
import type { ExamVariantId } from './examPackage';
import type { SupportedLanguageId } from './language';

export type ExamSkillCategory =
  | 'vocab'
  | 'grammar'
  | 'reading'
  | 'listening'
  | 'writing'
  | 'speaking';

export type ExamGuideSubTab =
  | 'overview'
  | 'sections'
  | 'pacing'
  | 'scoring-quiz'
  | 'logistics';

export type ExamCenterTab = 'guide' | 'packages' | 'drilling' | 'analytics';

export interface ExamWorkedExample {
  prompt: string;
  choices?: string[];
  correctAnswer: string;
  tacticalBreakdown: string;
}

export interface ExamQuestionTypePlaybook {
  id: string;
  code: string;
  title: string;
  questionCountLabel: string;
  idealSecPerItem: number;
  whatIsTested: string;
  steps: string[];
  commonTraps: string[];
  workedExample: ExamWorkedExample;
  drillSectionId?: string;
  drillSubTypeId?: string;
}

export interface ExamSectionBlueprint {
  id: string;
  order: number;
  officialName: string;
  nativeName?: string;
  skillCategories: ExamSkillCategory[];
  questionCount: number;
  questionCountNote?: string;
  durationMinutes: number;
  idealSecPerQuestion: number;
  scoringMax: number;
  sectionPassMin?: number;
  coreStudyTopics: string[];
  keyFormulasOrFrameworks: string[];
  practiceViewTarget: ActiveView;
  practiceViewLabel: string;
  questionTypes: ExamQuestionTypePlaybook[];
}

export interface ExamScoringCalculatorSection {
  id: string;
  label: string;
  maxRaw: number;
  maxScaled: number;
  minPassScaled?: number;
  unitLabel: string;
}

export interface ExamScoringSystem {
  mode:
    | 'jlpt-irt-180'
    | 'scaled-677'
    | 'ibt-adaptive-2026'
    | 'ielts-band-9'
    | 'toeic-990';
  scaleLabel: string;
  passingRuleSummary: string;
  totalPassMin: number;
  totalMax: number;
  noWrongPenalty: boolean;
  mechanismBullets: string[];
  benchmarks: { scoreRange: string; label: string; usage: string }[];
  calculatorSections: ExamScoringCalculatorSection[];
}

export interface ExamStrategyQuizItem {
  id: string;
  category: 'pacing' | 'distractor' | 'scoring' | 'execution';
  scenario: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamLogisticsInfo {
  deliveryFormats: string[];
  scheduleSummary: string;
  registrationWindow: string;
  indonesiaOrganizers: {
    name: string;
    role: string;
    portalLabel: string;
  }[];
  feesIndonesia: {
    item: string;
    priceIdr: string;
    note?: string;
  }[];
  feesGlobal: {
    region: string;
    price: string;
    note?: string;
  }[];
  testDayRules: string[];
  antiFraudNotice: string;
  checklistItems: {
    id: string;
    phase: 'H-30' | 'H-7' | 'H-1' | 'Hari-H';
    text: string;
  }[];
}

export interface ExamGuideBlueprint {
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  title: string;
  subtitle: string;
  formatVersionLabel: string;
  totalQuestionsLabel: string;
  totalDurationMinutes: number;
  officialOverview: string;
  productiveNote?: string;
  sections: ExamSectionBlueprint[];
  scoring: ExamScoringSystem;
  strategyQuiz: ExamStrategyQuizItem[];
  logistics: ExamLogisticsInfo;
}

export type DailyTaskSkillTag =
  | ExamSkillCategory
  | 'blueprint'
  | 'pacing'
  | 'strategy'
  | 'mock-exam'
  | 'srs-review';

export type DailyTaskActionTarget =
  | { kind: 'view'; view: ActiveView }
  | { kind: 'guide'; subTab: ExamGuideSubTab; sectionId?: string }
  | {
      kind: 'exam-tab';
      tab: ExamCenterTab;
      sectionId?: string;
      subTypeId?: string;
    }
  | { kind: 'readiness' };

export type DailyTaskVerificationKind =
  | 'study-visit'
  | 'guide-playbooks'
  | 'guide-checklist'
  | 'strategy-quiz'
  | 'drilling-score'
  | 'full-exam-score'
  | 'srs-activity'
  | 'studio-activity';

export interface DailyTaskRequirement {
  kind: DailyTaskVerificationKind;
  minScorePct?: number;
  minItems?: number;
  label: string;
}

export interface DailyStudyTask {
  id: string;
  group: 'study' | 'practice';
  title: string;
  detail: string;
  estimatedMinutes: number;
  skillTag: DailyTaskSkillTag;
  actionLabel: string;
  actionTarget: DailyTaskActionTarget;
  requirement: DailyTaskRequirement;
}

export interface DailyTaskEvaluation {
  taskId: string;
  isSatisfied: boolean;
  canManualToggle: boolean;
  isVisited: boolean;
  statusLabel: string;
  achievedScorePct?: number | null;
  requiredScorePct?: number;
  blockedReason?: string;
}

export type DailyDayGateStatus =
  | 'completed'
  | 'active-in-progress'
  | 'active-ready-to-finish'
  | 'waiting-tomorrow'
  | 'locked';

export interface DailyDayGateResult {
  dayNumber: number;
  status: DailyDayGateStatus;
  isAccessible: boolean;
  allRequirementsMet: boolean;
  satisfiedCount: number;
  totalCount: number;
  taskEvaluations: Record<string, DailyTaskEvaluation>;
  unmetReasons: string[];
  unlocksTomorrowAtMs: number | null;
  countdownLabel: string | null;
  completedDate: string | null;
}

export interface DailyStudyDay {
  dayNumber: number;
  weekNumber: number;
  phaseNumber: 1 | 2 | 3 | 4;
  phaseTitle: string;
  dayKind: 'study' | 'practice' | 'evaluation' | 'consolidation';
  title: string;
  objective: string;
  totalMinutes: number;
  studyTasks: DailyStudyTask[];
  practiceTasks: DailyStudyTask[];
}

export interface DailyStudyPhaseSummary {
  phase: 1 | 2 | 3 | 4;
  title: string;
  dayStart: number;
  dayEnd: number;
  focus: string;
}

export interface DailyStudyPlan {
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  totalDays: number;
  avgMinutesPerDay: number;
  phases: DailyStudyPhaseSummary[];
  days: DailyStudyDay[];
}

export interface ExamGuideUserProgress {
  reviewedQuestionTypeIds: string[];
  strategyQuizBestPct: number | null;
  checkedChecklistIds: string[];
  lastStudiedAt: number | null;
}

export interface DailyPlanUserProgress {
  activeDay: number;
  completedDays: number[];
  completedTaskIds: string[];
  visitedTaskIds?: string[];
  completedDayDates?: Record<number, string>;
  lastCompletedDayDate?: string | null;
  dayUnlockedAt?: Record<number, number>;
  paceMode: 'normal' | 'intensive';
  targetExamDate?: string | null;
  lastUpdatedAt: number | null;
}

export interface ExamHubLaunchIntent {
  variantId?: ExamVariantId;
  tab?: ExamCenterTab;
  guideSubTab?: ExamGuideSubTab;
  guideSectionId?: string;
  drillSectionId?: string;
  drillSubTypeId?: string;
}
