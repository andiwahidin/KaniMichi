import type { ExamVariantId } from './examPackage';
import type { SupportedLanguageId } from './language';

export type ReadinessSubTab =
  | 'proficiency'
  | 'placement'
  | 'roadmap'
  | 'diagnostic'
  | 'active-lab';

export type ReadinessStatusTier = 'ready' | 'close' | 'cutoff-risk' | 'foundation';

export type StudyPhaseId = 'foundation' | 'weakness' | 'speed-traps' | 'pre-exam';

export type DailyMinutesOption = 15 | 30 | 45 | 60;

export interface ExamStudyPlan {
  language: SupportedLanguageId;
  variantId: ExamVariantId;
  targetScore: number;
  targetScoreLabel: string;
  /** Target exam date in YYYY-MM-DD format */
  examDate: string;
  dailyMinutes: DailyMinutesOption;
  createdAt: number;
  updatedAt: number;
}

export interface DiagnosticSectionResult {
  sectionId: string;
  sectionTitle: string;
  correct: number;
  total: number;
  accuracyPct: number;
  avgTimeSec: number;
  cutoffRisk: 'safe' | 'borderline' | 'critical';
}

export interface DiagnosticAttemptRecord {
  id: string;
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  completedAt: number;
  totalQuestions: number;
  totalCorrect: number;
  accuracyPct: number;
  estimatedScaledScore: number;
  estimatedScaledLabel: string;
  passProbabilityPct: number;
  avgTimePerQuestionSec: number;
  sections: DiagnosticSectionResult[];
  weakSubTypeIds: string[];
  wrongQuestionIds: string[];
}

export interface ActiveLabSessionRecord {
  id: string;
  mode: 'cloze' | 'trap';
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  categoryLabel: string;
  completedAt: number;
  correct: number;
  total: number;
  accuracyPct: number;
  elapsedSec: number;
  retriedFixedCount: number;
}

export interface DailyMissionRecord {
  date: string; // YYYY-MM-DD
  completedIds: string[];
}

export interface AdaptiveDailyMission {
  id: string;
  title: string;
  subtitle: string;
  estimatedMin: number;
  category: 'srs' | 'remediation' | 'active-lab' | 'skills' | 'diagnostic';
  autoCompleted: boolean;
  progressLabel: string;
  ctaLabel: string;
  actionType:
    | 'go-srs'
    | 'go-grammar'
    | 'go-reading'
    | 'go-listening'
    | 'go-exam-drill'
    | 'open-diagnostic'
    | 'open-cloze'
    | 'open-trap';
  targetSectionId?: string;
  targetSubTypeId?: string;
}

export interface SectionReadinessMetric {
  sectionId: string;
  sectionTitle: string;
  accuracyPct: number | null;
  attempts: number;
  cutoffMinPct: number;
  cutoffStatus: 'safe' | 'borderline' | 'critical' | 'untested';
  wrongQueueCount: number;
  weakestSubTypeId?: string;
  weakestSubTypeLabel?: string;
}

export interface RemediationQueueItem {
  key: string;
  sectionId: string;
  sectionTitle: string;
  subTypeId: string;
  subTypeLabel: string;
  accuracyPct: number;
  attempts: number;
  wrongCount: number;
  priority: 'critical' | 'high' | 'medium';
}

export interface PassReadinessReport {
  variantId: ExamVariantId;
  language: SupportedLanguageId;
  passProbabilityPct: number;
  statusTier: ReadinessStatusTier;
  statusLabel: string;
  statusSummary: string;
  estimatedScaledScore: number;
  estimatedScaledLabel: string;
  targetScore: number;
  targetScoreLabel: string;
  passingBenchmarkLabel: string;
  hasSectionalCutoff: boolean;
  daysUntilExam: number;
  studyPhase: StudyPhaseId;
  studyPhaseLabel: string;
  studyPhaseFocus: string;
  /** Transparent 4-pillar breakdown (0-100) */
  pillars: {
    examMasteryPct: number;
    cutoffSafetyPct: number;
    foundationCoveragePct: number;
    consistencyAndPacePct: number;
  };
  hasDiagnosticBaseline: boolean;
  latestDiagnostic: DiagnosticAttemptRecord | null;
  previousDiagnostic: DiagnosticAttemptRecord | null;
  sectionMetrics: SectionReadinessMetric[];
  bottleneckSection: SectionReadinessMetric | null;
  remediationQueue: RemediationQueueItem[];
  dailyMissions: AdaptiveDailyMission[];
  totalWrongQueueCount: number;
}

export interface ReadinessLaunchIntent {
  tab?: ReadinessSubTab;
  language?: SupportedLanguageId;
  variantId?: ExamVariantId;
  activeLabMode?: 'cloze' | 'trap';
  autoStartDiagnostic?: boolean;
  autoStartPlacement?: boolean;
}
