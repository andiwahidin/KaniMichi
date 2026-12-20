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
    | 'toeic-990'
    | 'topik-200'
    | 'topik-300';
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
  | 'script'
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
  | {
      kind: 'topic';
      topicId: string;
      initialStage?: 'concept' | 'example' | 'tips' | 'practice';
    }
  | {
      kind: 'script-bootcamp';
      language: SupportedLanguageId;
      unitId: string;
    }
  | { kind: 'readiness' };

export type DailyTaskVerificationKind =
  | 'study-visit'
  | 'script-bootcamp'
  | 'topic-lesson'
  | 'topic-practice'
  | 'guide-playbooks'
  | 'guide-checklist'
  | 'strategy-quiz'
  | 'drilling-score'
  | 'full-exam-score'
  | 'srs-activity'
  | 'vocab-quota'
  | 'studio-activity';

export interface DailyTaskRequirement {
  kind: DailyTaskVerificationKind;
  topicId?: string;
  scriptUnitId?: string;
  minScorePct?: number;
  minItems?: number;
  vocabDueQuota?: number;
  vocabNewQuota?: number;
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

export type DailyPaceMode = 'relaxed' | 'normal' | 'intensive';

export type ScheduleFeasibilityStatus =
  | 'on-track'
  | 'tight'
  | 'overload'
  | 'no-date'
  | 'exam-passed';

export interface DailyPlanRedistributionNotice {
  detectedDate: string;
  missedDaysCount: number;
  previousMinutesPerDay: number;
  adjustedMinutesPerDay: number;
  adjustedNewWordsPerDay: number;
  recoveryModeActive: boolean;
  message: string;
}

export interface DailyVocabQuotaSnapshot {
  language: SupportedLanguageId;
  variantId: ExamVariantId;
  vocabGoal: number;
  vocabUnitLabel: string;
  startedCount: number;
  masteredCount: number;
  dueCount: number;
  dueQuotaToday: number;
  dueDoneToday: number;
  newQuotaToday: number;
  newDoneToday: number;
  recoveryModeActive: boolean;
  estimatedMinutes: number;
  onTrackDeltaPct: number;
  isQuotaMet: boolean;
  progressPct: number;
  remainingVocab: number;
}

export interface AdaptiveScheduleSnapshot {
  hasTargetExamDate: boolean;
  targetExamDate: string | null;
  daysUntilExam: number | null;
  remainingPlanDays: number;
  standardMinutesPerDay: number;
  targetMinutesPerDay: number;
  rawRequiredMinutesPerDay: number;
  feasibility: ScheduleFeasibilityStatus;
  feasibilityLabel: string;
  feasibilityHint: string;
  missedDaysCount: number;
  isBehindSchedule: boolean;
  daysBehindCount: number;
  canUseCatchUpToday: boolean;
  catchUpUsedToday: boolean;
  effectiveTotalDays: number;
  recommendedExamDateStr: string;
  phaseAllocations: { phase: number; title: string; days: number }[];
  vocabQuota: DailyVocabQuotaSnapshot;
  redistributionNotice: DailyPlanRedistributionNotice | null;
}

export interface DailyStudyDay {
  dayNumber: number;
  monthNumber: number;
  weekNumber: number;
  phaseNumber: number;
  phaseTitle: string;
  dayKind: 'study' | 'practice' | 'evaluation' | 'consolidation';
  title: string;
  objective: string;
  totalMinutes: number;
  /** Optional cumulative milestone note (e.g. "Target Kanji #21-30 · Review SRS 15 mnt") */
  milestoneNote?: string;
  studyTasks: DailyStudyTask[];
  practiceTasks: DailyStudyTask[];
}

export interface DailyStudyPhaseSummary {
  phase: number;
  title: string;
  dayStart: number;
  dayEnd: number;
  focus: string;
  milestoneBadge?: string;
  canSkipToNextPhase?: boolean;
}

export interface DailyStudyPlan {
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  paceMode: DailyPaceMode;
  standardTotalDays: number;
  totalDays: number;
  totalMonthsLabel: string;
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
  /** Phases passed via verified Placement Skip (>= 80%) */
  skippedPhaseNumbers?: number[];
  paceMode: DailyPaceMode;
  targetExamDate?: string | null;
  /** Last calendar date (YYYY-MM-DD) the user interacted with this program */
  lastActiveDate?: string | null;
  /** Allows at most +1 verified catch-up day per calendar date when behind schedule */
  catchUpModeEnabled?: boolean;
  /** Counts extra catch-up days completed per calendar date (YYYY-MM-DD) */
  extraDaysCompletedByDate?: Record<string, number>;
  /** Last redistribution date dismissed by the user (YYYY-MM-DD) */
  dismissedRedistributionDate?: string | null;
  /** Latest missed-day redistribution snapshot */
  lastRedistribution?: DailyPlanRedistributionNotice | null;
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
