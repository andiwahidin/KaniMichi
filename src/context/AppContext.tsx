import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import {
  fetchAnnouncements,
  fetchCloudSrsState,
  fetchCurriculumOverrides,
  fetchOrCreateUserProfile,
  handleNativeOAuthCallbackUrl,
  isSupabaseConfigured,
  NATIVE_OAUTH_REDIRECT_URL,
  saveCloudSrsState,
  supabase,
  updateOwnDisplayName,
  updateOwnPassword,
} from '../lib/supabase';
import {
  CurriculumDataset,
  loadCurriculumDataset,
  MAX_LEVEL,
} from '../data/curriculum';
import {
  ActiveView,
  AiSavedChatMessage,
  Announcement,
  CurriculumItem,
  CurriculumOverride,
  ExtraStudyMode,
  ReviewHistoryEntry,
  SrsMode,
  SrsStage,
  UserProfile,
  UserSettings,
  UserState,
} from '../types/curriculum';
import type { GrammarProgress } from '../types/grammar';
import type { KanaVocabProgress } from '../types/kanaVocab';
import type { ReadingProgress } from '../types/reading';
import type { ListeningProgress } from '../types/listening';
import type { MockExamResult } from '../types/mockExam';
import type {
  ComponentMasteryStat,
  DrillingSessionRecord,
  ExamVariantId,
  FullExamAttemptRecord,
} from '../types/examPackage';
import type { WritingCharProgress } from '../types/writing';
import type {
  PronunciationProgress,
  PronunciationTargetWord,
} from '../types/pronunciation';
import type {
  ActiveLanguageScope,
  ExamTrackId,
  LangPracticeRecord,
  LangSrsProgress,
  MultiExamResult,
  NonJaLanguageId,
  StudioRubricAttempt,
  SupportedLanguageId,
} from '../types/language';
import type {
  TopicDrillLaunchIntent,
  TopicDrillProgressRecord,
} from '../types/topicDrill';
import type {
  ActiveLabSessionRecord,
  DailyMissionRecord,
  DiagnosticAttemptRecord,
  ExamStudyPlan,
  ReadinessLaunchIntent,
} from '../types/readiness';
import type {
  AdaptivePlacementRecord,
  AiGeneratedQuestionItem,
  ProficiencySnapshot,
  ProficiencySnapshotSource,
} from '../types/proficiency';
import type {
  DailyPaceMode,
  DailyPlanUserProgress,
  ExamGuideSubTab,
  ExamGuideUserProgress,
  ExamHubLaunchIntent,
} from '../types/examGuide';
import type {
  GlossaryEntry,
  SavedGlossaryWord,
  ScriptBootcampLaunchIntent,
  ScriptBootcampProgress,
} from '../types/scriptBootcamp';
import type {
  SkillTopicDomain,
  SkillTopicLaunchIntent,
  TopicLessonStageId,
  TopicMasteryProgress,
} from '../types/skillTopic';
import type { FoundationGrammarProgress } from '../types/foundation';
import { getSkillTopicById } from '../data/skillTopics';
import { getDailyStudyPlan } from '../data/dailyCurriculumEngine';
import {
  buildProficiencySnapshot,
  computeLiveProficiencyReport,
  upsertProficiencySnapshot,
} from '../utils/proficiencyEngine';
import {
  advanceToNextLevelIfEligible,
  calculateNextReviewAt,
  calculateNextSrsStage,
  createEmptyProgress,
  createFreshLevel1State,
  createStarterState,
  DEFAULT_SRS_MODE,
  getAvailableReviews,
  getLessonQueue,
  getTodayDateStr,
  reconcileUnlocksAndLevelUp,
  rescheduleStateForSrsMode,
  resolveSrsMode,
} from '../utils/srs';
import { setBrowserVoiceOverrides } from '../utils/audio';
import { setHybridListeningPreferences } from '../utils/hybridDialoguePlayer';

const STORAGE_KEY = 'kanimichi_srs_state_v2';

export interface ReviewOutcome {
  itemId: string;
  previousStage: SrsStage;
  newStage: SrsStage;
  meaningErrors: number;
  readingErrors: number;
  newlyUnlockedIds: string[];
  leveledUpTo: number | null;
}

interface AppContextValue {
  dataset: CurriculumDataset;
  state: UserState;
  now: number;
  activeLanguage: ActiveLanguageScope;
  setActiveLanguage: (lang: ActiveLanguageScope, targetView?: ActiveView) => void;
  activeExamTrack: ExamTrackId | null;
  setActiveExamTrack: (track: ExamTrackId | null) => void;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  selectedItemId: string | null;
  openItemDetail: (itemId: string) => void;
  closeItemDetail: () => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  extraStudyMode: ExtraStudyMode;
  startExtraStudy: (mode: ExtraStudyMode) => void;
  lessonQueue: CurriculumItem[];
  availableReviews: CurriculumItem[];
  completeLessonBatch: (itemIds: string[]) => {
    newlyUnlockedIds: string[];
    leveledUpTo: number | null;
  };
  submitItemReview: (
    itemId: string,
    meaningErrors: number,
    readingErrors: number
  ) => ReviewOutcome;
  updateUserNotes: (
    itemId: string,
    updates: { userSynonyms?: string[]; meaningNote?: string; readingNote?: string }
  ) => void;
  resurrectBurnedItem: (itemId: string) => void;
  completeGrammarLessons: (grammarIds: string[]) => void;
  submitGrammarReview: (
    grammarId: string,
    hadMistake: boolean
  ) => { previousStage: SrsStage; newStage: SrsStage };
  resurrectGrammarItem: (grammarId: string) => void;
  completeKanaVocabLessons: (itemIds: string[]) => void;
  submitKanaVocabReview: (
    itemId: string,
    hadMistake: boolean
  ) => { previousStage: SrsStage; newStage: SrsStage };
  resurrectKanaVocabItem: (itemId: string) => void;
  recordReadingAttempt: (
    passageId: string,
    correctCount: number,
    totalQuestions: number,
    elapsedSec: number
  ) => void;
  recordListeningAttempt: (
    trackId: string,
    isCorrect: boolean,
    listenCount: number
  ) => void;
  recordMockExamResult: (result: MockExamResult) => void;
  writingTargetChar: string | null;
  openWritingPractice: (char?: string) => void;
  recordWritingPractice: (
    char: string,
    score: number,
    passedRecall: boolean
  ) => void;
  pronunciationTarget: PronunciationTargetWord | null;
  openPronunciationPractice: (target?: PronunciationTargetWord) => void;
  clearPronunciationTarget: () => void;
  recordPronunciationAttempt: (
    kind: 'ear' | 'speak',
    isCorrect: boolean,
    pairId?: string
  ) => void;
  completeLangSrsLessons: (
    lang: NonJaLanguageId,
    kind: 'vocab' | 'grammar',
    itemIds: string[]
  ) => void;
  submitLangSrsReview: (
    itemId: string,
    lang: NonJaLanguageId,
    kind: 'vocab' | 'grammar',
    hadMistake: boolean
  ) => { previousStage: SrsStage; newStage: SrsStage };
  resurrectLangSrsItem: (itemId: string) => void;
  recordLangPractice: (
    itemId: string,
    lang: NonJaLanguageId,
    kind: 'reading' | 'listening',
    correctCount: number,
    totalQuestions: number,
    elapsedSec: number
  ) => void;
  recordStudioAttempt: (attempt: StudioRubricAttempt) => void;
  recordMultiExamResult: (result: MultiExamResult) => void;
  recordFullExamAttempt: (
    attempt: FullExamAttemptRecord,
    itemOutcomes: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => void;
  updateFullExamAttempt: (
    attempt: FullExamAttemptRecord,
    additionalOutcomes?: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => void;
  recordExamDrillingSession: (
    session: DrillingSessionRecord,
    itemOutcomes: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => void;
  readinessLaunchIntent: ReadinessLaunchIntent | null;
  openReadinessCenter: (intent?: ReadinessLaunchIntent, targetLang?: ActiveLanguageScope) => void;
  clearReadinessLaunchIntent: () => void;
  examHubLaunchIntent: ExamHubLaunchIntent | null;
  openExamHubWithIntent: (
    intent: ExamHubLaunchIntent,
    targetLang?: SupportedLanguageId
  ) => void;
  openExamGuide: (
    variantId?: ExamVariantId,
    subTab?: ExamGuideSubTab,
    sectionId?: string,
    targetLang?: SupportedLanguageId
  ) => void;
  clearExamHubLaunchIntent: () => void;
  toggleGuideQuestionTypeReviewed: (variantId: ExamVariantId, qTypeId: string) => void;
  recordGuideStrategyQuizScore: (variantId: ExamVariantId, pct: number) => void;
  toggleGuideChecklistItem: (variantId: ExamVariantId, itemId: string) => void;
  toggleDailyTaskDone: (variantId: ExamVariantId, taskId: string) => void;
  markDailyTaskVisited: (variantId: ExamVariantId, taskId: string) => void;
  setDailyActiveDay: (variantId: ExamVariantId, dayNumber: number) => void;
  completeDailyDayAndAdvance: (
    variantId: ExamVariantId,
    dayNumber: number,
    taskIdsToMarkDone?: string[]
  ) => void;
  updateDailyPlanPrefs: (
    variantId: ExamVariantId,
    prefs: Partial<
      Pick<
        DailyPlanUserProgress,
        | 'paceMode'
        | 'targetExamDate'
        | 'catchUpModeEnabled'
        | 'dismissedRedistributionDate'
        | 'lastActiveDate'
        | 'lastRedistribution'
      >
    >
  ) => void;
  vocabSessionLaunchIntent: {
    lang: SupportedLanguageId;
    mode: 'mixed' | 'review' | 'lesson';
    targetDue?: number;
    targetNew?: number;
    ts: number;
  } | null;
  openVocabSession: (
    lang: SupportedLanguageId,
    mode: 'mixed' | 'review' | 'lesson',
    targetDue?: number,
    targetNew?: number
  ) => void;
  clearVocabSessionLaunchIntent: () => void;
  skipDailyPhasesUpTo: (
    variantId: ExamVariantId,
    targetPhaseNumber: number,
    targetStartDay: number
  ) => void;
  scriptBootcampLaunchIntent: ScriptBootcampLaunchIntent | null;
  openScriptBootcamp: (language: SupportedLanguageId, unitId?: string) => void;
  clearScriptBootcampLaunchIntent: () => void;
  recordScriptBootcampScore: (unitId: string, pct: number, passMinPct: number) => void;
  sentenceLabLaunchIntent: { lang: SupportedLanguageId; unitId?: string; ts: number } | null;
  openSentenceLab: (lang: SupportedLanguageId, unitId?: string) => void;
  clearSentenceLabLaunchIntent: () => void;
  recordFoundationGrammarProgress: (payload: {
    unitId: string;
    lang: SupportedLanguageId;
    mode?: 'concept' | 'assemble' | 'fill' | 'fix';
    scorePct?: number;
  }) => void;
  toggleSavedGlossaryWord: (entry: GlossaryEntry) => void;
  skillTopicLaunchIntent: SkillTopicLaunchIntent | null;
  openSkillTopic: (topicId: string, initialStage?: TopicLessonStageId) => void;
  clearSkillTopicLaunchIntent: () => void;
  recordTopicStageVisited: (topicId: string, stage: TopicLessonStageId) => void;
  completeTopicLesson: (topicId: string) => void;
  recordTopicPracticeScore: (topicId: string, pct: number, passMinPct: number) => void;
  topicDrillLaunchIntent: TopicDrillLaunchIntent | null;
  openTopicDrill: (intent?: TopicDrillLaunchIntent) => void;
  clearTopicDrillLaunchIntent: () => void;
  recordTopicDrillSession: (payload: {
    drillTopicKey: string;
    variantId: ExamVariantId;
    sectionId: string;
    sectionTitle: string;
    subTypeId: string;
    subTypeLabel: string;
    outcomes: { questionId: string; correct: boolean; elapsedSec: number }[];
    newlyGeneratedItems?: AiGeneratedQuestionItem[];
  }) => void;
  clearAiQuestionBankForTopic: (drillTopicKey: string) => void;
  saveExamStudyPlan: (plan: ExamStudyPlan) => void;
  recordDiagnosticAttempt: (
    attempt: DiagnosticAttemptRecord,
    itemOutcomes: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => void;
  recordActiveLabSession: (
    session: ActiveLabSessionRecord,
    itemOutcomes?: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => void;
  toggleDailyMissionDone: (date: string, missionId: string) => void;
  recordAdaptivePlacement: (
    record: AdaptivePlacementRecord,
    newAiQuestions?: AiGeneratedQuestionItem[]
  ) => void;
  addAiQuestionsToBank: (items: AiGeneratedQuestionItem[]) => number;
  updateAiQuestionInBank: (
    questionId: string,
    patch: Partial<AiGeneratedQuestionItem>
  ) => void;
  removeAiQuestionFromBank: (questionId: string) => void;
  clearAiQuestionBankForVariant: (variantId: ExamVariantId) => void;
  recordProficiencySnapshotNow: (
    language: SupportedLanguageId,
    source?: ProficiencySnapshotSource
  ) => void;
  updateAiTutorHistory: (messages: AiSavedChatMessage[]) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  changeSrsMode: (mode: SrsMode) => {
    newlyUnlockedCount: number;
    rescheduledCount: number;
    leveledUpTo: number | null;
  };
  advanceNextLevelEarly: () => { ok: boolean; newLevel?: number };
  toggleVacationMode: () => void;
  fastForwardTime: (hours: number) => void;
  forceAllReviewsDue: () => void;
  jumpToLevel: (targetLevel: number) => void;
  resetProgress: (mode: 'fresh' | 'starter') => void;
  importStateJson: (jsonStr: string) => { ok: boolean; error?: string };
  dismissLevelUpBanner: () => void;
  isSupabaseEnabled: boolean;
  cloudUser: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  schemaNeedsUpdate: boolean;
  cloudSyncing: boolean;
  lastCloudSyncAt: number | null;
  cloudError: string | null;
  announcements: Announcement[];
  curriculumOverrides: Record<string, CurriculumOverride>;
  refreshAnnouncements: () => Promise<void>;
  refreshCurriculumOverrides: () => Promise<void>;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message?: string }>;
  signInWithGoogle: () => Promise<{ ok: boolean; message?: string }>;
  signOutCloud: () => Promise<void>;
  syncNow: () => Promise<{ ok: boolean; message?: string }>;
  updateProfileName: (newName: string) => Promise<{ ok: boolean; message?: string }>;
  changePassword: (newPassword: string) => Promise<{ ok: boolean; message?: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadSavedState(dataset: CurriculumDataset): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserState;
      if (parsed && typeof parsed.currentLevel === 'number' && parsed.progress) {
        // Automatic one-time migration for saves created before srsMode existed:
        // adopt DEFAULT_SRS_MODE ('open'), tighten pending intervals, and unlock eligible items.
        if (!parsed.settings?.srsMode) {
          return rescheduleStateForSrsMode(parsed, dataset, DEFAULT_SRS_MODE).nextState;
        }
        return reconcileUnlocksAndLevelUp(parsed, dataset).nextState;
      }
    }
  } catch {
    // Fallback to starter state
  }
  return createStarterState(dataset);
}

function mergeRecordByRecency<T>(
  remote: Record<string, T> | undefined,
  local: Record<string, T> | undefined,
  scoreFn: (entry: T) => number
): { merged: Record<string, T>; localContributed: boolean } {
  const result: Record<string, T> = { ...(remote ?? {}) };
  let localContributed = false;

  for (const [key, localVal] of Object.entries(local ?? {})) {
    const remoteVal = result[key];
    if (!remoteVal || scoreFn(localVal) > scoreFn(remoteVal)) {
      result[key] = localVal;
      localContributed = true;
    }
  }

  return { merged: result, localContributed };
}

function mergeCloudAndLocalModules(
  remote: UserState,
  local: UserState | null
): { merged: UserState; needsCloudPush: boolean } {
  if (!local) {
    return { merged: remote, needsCloudPush: false };
  }

  let needsCloudPush = false;

  // Merge core JA SRS item progress so local/offline items are never wiped when logging in on another device
  const jaProgress = mergeRecordByRecency(
    remote.progress,
    local.progress,
    (p) =>
      (p.lastReviewedAt ?? p.startedAt ?? p.unlockedAt ?? 0) +
      (p.srsStage ?? 0) * 1000 +
      (p.meaningCorrect + p.meaningIncorrect + p.readingCorrect + p.readingIncorrect) * 10
  );
  if (jaProgress.localContributed) needsCloudPush = true;

  // Merge review history by calendar date keeping max counts per day
  const historyMap = new Map<string, ReviewHistoryEntry>();
  for (const h of remote.history ?? []) {
    historyMap.set(h.date, h);
  }
  for (const h of local.history ?? []) {
    const existing = historyMap.get(h.date);
    if (!existing) {
      historyMap.set(h.date, h);
      needsCloudPush = true;
    } else {
      const reviewsCompleted = Math.max(existing.reviewsCompleted, h.reviewsCompleted);
      const correctCount = Math.max(existing.correctCount, h.correctCount);
      const lessonsCompleted = Math.max(existing.lessonsCompleted, h.lessonsCompleted);
      const reviewMinutes = Math.max(existing.reviewMinutes ?? 0, h.reviewMinutes ?? 0) || undefined;
      const studyMinutes = Math.max(existing.studyMinutes ?? 0, h.studyMinutes ?? 0) || undefined;
      if (
        reviewsCompleted > existing.reviewsCompleted ||
        correctCount > existing.correctCount ||
        lessonsCompleted > existing.lessonsCompleted ||
        (reviewMinutes ?? 0) > (existing.reviewMinutes ?? 0) ||
        (studyMinutes ?? 0) > (existing.studyMinutes ?? 0)
      ) {
        historyMap.set(h.date, {
          date: h.date,
          reviewsCompleted,
          correctCount,
          lessonsCompleted,
          reviewMinutes,
          studyMinutes,
        });
        needsCloudPush = true;
      }
    }
  }
  const mergedHistory = Array.from(historyMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const currentLevel = Math.max(remote.currentLevel ?? 1, local.currentLevel ?? 1);
  if (currentLevel > (remote.currentLevel ?? 1)) needsCloudPush = true;
  const totalReviewsDone = Math.max(remote.totalReviewsDone ?? 0, local.totalReviewsDone ?? 0);
  if (totalReviewsDone > (remote.totalReviewsDone ?? 0)) needsCloudPush = true;
  const lastActiveDate =
    [remote.lastActiveDate, local.lastActiveDate]
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop() ?? null;
  if (lastActiveDate && lastActiveDate !== remote.lastActiveDate) needsCloudPush = true;
  const streakDays = Math.max(remote.streakDays ?? 0, local.streakDays ?? 0);
  if (streakDays > (remote.streakDays ?? 0)) needsCloudPush = true;

  const grammar = mergeRecordByRecency(
    remote.grammarProgress,
    local.grammarProgress,
    (g) =>
      (g.lastReviewedAt ?? g.startedAt ?? 0) +
      g.srsStage * 1000 +
      (g.correctCount + g.incorrectCount) * 10
  );
  if (grammar.localContributed) needsCloudPush = true;

  const kanaVocab = mergeRecordByRecency(
    remote.kanaVocabProgress,
    local.kanaVocabProgress,
    (k) =>
      (k.lastReviewedAt ?? k.startedAt ?? 0) +
      k.srsStage * 1000 +
      (k.correctCount + k.incorrectCount) * 10
  );
  if (kanaVocab.localContributed) needsCloudPush = true;

  const reading = mergeRecordByRecency(
    remote.readingProgress,
    local.readingProgress,
    (r) => (r.lastAttemptAt ?? 0) + r.attempts * 1000
  );
  if (reading.localContributed) needsCloudPush = true;

  const listening = mergeRecordByRecency(
    remote.listeningProgress,
    local.listeningProgress,
    (l) => (l.lastAttemptAt ?? 0) + l.attempts * 1000
  );
  if (listening.localContributed) needsCloudPush = true;

  const writing = mergeRecordByRecency(
    remote.writingProgress,
    local.writingProgress,
    (w) => (w.lastPracticedAt ?? 0) + w.attempts * 1000
  );
  if (writing.localContributed) needsCloudPush = true;

  const examMap = new Map<string, MockExamResult>();
  for (const item of remote.mockExamHistory ?? []) {
    examMap.set(item.id, item);
  }
  for (const item of local.mockExamHistory ?? []) {
    if (!examMap.has(item.id)) {
      examMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const mockExamHistory = Array.from(examMap.values())
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 30);

  let pronunciationProgress = remote.pronunciationProgress;
  if (local.pronunciationProgress) {
    const r = remote.pronunciationProgress;
    const l = local.pronunciationProgress;
    const rTotal = (r?.earQuizAttempts ?? 0) + (r?.speakingAttempts ?? 0);
    const lTotal = (l.earQuizAttempts ?? 0) + (l.speakingAttempts ?? 0);
    const mergedPracticed = Array.from(
      new Set([...(r?.practicedPairIds ?? []), ...(l.practicedPairIds ?? [])])
    );
    if (
      !r ||
      lTotal > rTotal ||
      mergedPracticed.length > (r.practicedPairIds?.length ?? 0)
    ) {
      pronunciationProgress = {
        earQuizAttempts: Math.max(r?.earQuizAttempts ?? 0, l.earQuizAttempts ?? 0),
        earQuizCorrect: Math.max(r?.earQuizCorrect ?? 0, l.earQuizCorrect ?? 0),
        speakingAttempts: Math.max(r?.speakingAttempts ?? 0, l.speakingAttempts ?? 0),
        speakingMatched: Math.max(r?.speakingMatched ?? 0, l.speakingMatched ?? 0),
        practicedPairIds: mergedPracticed,
        lastPracticedAt:
          Math.max(r?.lastPracticedAt ?? 0, l.lastPracticedAt ?? 0) || null,
      };
      needsCloudPush = true;
    }
  }

  const langSrs = mergeRecordByRecency(
    remote.langSrsProgress,
    local.langSrsProgress,
    (l) =>
      (l.lastReviewedAt ?? l.startedAt ?? 0) +
      l.srsStage * 1000 +
      (l.correctCount + l.incorrectCount) * 10
  );
  if (langSrs.localContributed) needsCloudPush = true;

  const langPractice = mergeRecordByRecency(
    remote.langPracticeProgress,
    local.langPracticeProgress,
    (p) => (p.lastAttemptAt ?? 0) + p.attempts * 1000
  );
  if (langPractice.localContributed) needsCloudPush = true;

  const studioMap = new Map<string, StudioRubricAttempt>();
  for (const item of remote.langStudioHistory ?? []) studioMap.set(item.id, item);
  for (const item of local.langStudioHistory ?? []) {
    if (!studioMap.has(item.id)) {
      studioMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const langStudioHistory = Array.from(studioMap.values())
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 50);

  const multiExamMap = new Map<string, MultiExamResult>();
  for (const item of remote.langMockExamHistory ?? []) multiExamMap.set(item.id, item);
  for (const item of local.langMockExamHistory ?? []) {
    if (!multiExamMap.has(item.id)) {
      multiExamMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const langMockExamHistory = Array.from(multiExamMap.values())
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 50);

  const remoteChat = remote.aiTutorHistory ?? [];
  const localChat = local.aiTutorHistory ?? [];
  const remoteLastTs = remoteChat[remoteChat.length - 1]?.createdAt ?? 0;
  const localLastTs = localChat[localChat.length - 1]?.createdAt ?? 0;
  let aiTutorHistory = remoteChat;
  if (localChat.length > 0 && (remoteChat.length === 0 || localLastTs > remoteLastTs)) {
    aiTutorHistory = localChat.slice(-40);
    needsCloudPush = true;
  }

  let mergedSettings = { ...remote.settings };
  if (!mergedSettings.aiTutorProfile && local.settings?.aiTutorProfile) {
    mergedSettings.aiTutorProfile = local.settings.aiTutorProfile;
    needsCloudPush = true;
  }
  if (!mergedSettings.browserVoiceOverrides && local.settings?.browserVoiceOverrides) {
    mergedSettings.browserVoiceOverrides = local.settings.browserVoiceOverrides;
    needsCloudPush = true;
  }

  const fullExamMap = new Map<string, FullExamAttemptRecord>();
  for (const item of remote.fullExamAttempts ?? []) fullExamMap.set(item.id, item);
  for (const item of local.fullExamAttempts ?? []) {
    if (!fullExamMap.has(item.id)) {
      fullExamMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const fullExamAttempts = Array.from(fullExamMap.values())
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 60);

  const examCompStats = mergeRecordByRecency(
    remote.examComponentStats,
    local.examComponentStats,
    (s) => s.attempts * 10000 + (s.lastPracticedAt ?? 0) / 1000
  );
  if (examCompStats.localContributed) needsCloudPush = true;

  const drillingMap = new Map<string, DrillingSessionRecord>();
  for (const item of remote.examDrillingHistory ?? []) drillingMap.set(item.id, item);
  for (const item of local.examDrillingHistory ?? []) {
    if (!drillingMap.has(item.id)) {
      drillingMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const examDrillingHistory = Array.from(drillingMap.values())
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 80);

  const examWrongQuestionIds: Record<string, string[]> = {
    ...(remote.examWrongQuestionIds ?? {}),
  };
  for (const [vid, localIds] of Object.entries(local.examWrongQuestionIds ?? {})) {
    const mergedSet = Array.from(new Set([...(examWrongQuestionIds[vid] ?? []), ...localIds])).slice(-250);
    if (mergedSet.length > (examWrongQuestionIds[vid]?.length ?? 0)) {
      examWrongQuestionIds[vid] = mergedSet;
      needsCloudPush = true;
    }
  }

  const examStudyPlans: Partial<Record<SupportedLanguageId, ExamStudyPlan>> = {
    ...(remote.examStudyPlans ?? {}),
  };
  for (const langKey of ['ja', 'en', 'ar', 'ko'] as SupportedLanguageId[]) {
    const lp = local.examStudyPlans?.[langKey];
    const rp = examStudyPlans[langKey];
    if (lp && (!rp || lp.updatedAt > rp.updatedAt)) {
      examStudyPlans[langKey] = lp;
      needsCloudPush = true;
    }
  }

  const diagMap = new Map<string, DiagnosticAttemptRecord>();
  for (const item of remote.diagnosticHistory ?? []) diagMap.set(item.id, item);
  for (const item of local.diagnosticHistory ?? []) {
    if (!diagMap.has(item.id)) {
      diagMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const diagnosticHistory = Array.from(diagMap.values())
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 60);

  const activeLabMap = new Map<string, ActiveLabSessionRecord>();
  for (const item of remote.activeLabHistory ?? []) activeLabMap.set(item.id, item);
  for (const item of local.activeLabHistory ?? []) {
    if (!activeLabMap.has(item.id)) {
      activeLabMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const activeLabHistory = Array.from(activeLabMap.values())
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 100);

  const dailyMissionProgress: Record<string, DailyMissionRecord> = {
    ...(remote.dailyMissionProgress ?? {}),
  };
  for (const [dateKey, localRec] of Object.entries(local.dailyMissionProgress ?? {})) {
    const existingIds = dailyMissionProgress[dateKey]?.completedIds ?? [];
    const mergedIds = Array.from(new Set([...existingIds, ...(localRec.completedIds ?? [])]));
    if (mergedIds.length > existingIds.length) {
      dailyMissionProgress[dateKey] = { date: dateKey, completedIds: mergedIds };
      needsCloudPush = true;
    }
  }

  const examGuideProgress: Partial<Record<ExamVariantId, ExamGuideUserProgress>> = {
    ...(remote.examGuideProgress ?? {}),
  };
  for (const [variantKey, localGuide] of Object.entries(local.examGuideProgress ?? {}) as [
    ExamVariantId,
    ExamGuideUserProgress | undefined,
  ][]) {
    if (!localGuide) continue;
    const remoteGuide = examGuideProgress[variantKey];
    if (!remoteGuide) {
      examGuideProgress[variantKey] = localGuide;
      needsCloudPush = true;
    } else {
      const reviewed = Array.from(
        new Set([...remoteGuide.reviewedQuestionTypeIds, ...localGuide.reviewedQuestionTypeIds])
      );
      const checked = Array.from(
        new Set([...remoteGuide.checkedChecklistIds, ...localGuide.checkedChecklistIds])
      );
      const bestQuiz =
        remoteGuide.strategyQuizBestPct === null && localGuide.strategyQuizBestPct === null
          ? null
          : Math.max(
              remoteGuide.strategyQuizBestPct ?? 0,
              localGuide.strategyQuizBestPct ?? 0
            );
      if (
        reviewed.length > remoteGuide.reviewedQuestionTypeIds.length ||
        checked.length > remoteGuide.checkedChecklistIds.length ||
        (bestQuiz ?? -1) > (remoteGuide.strategyQuizBestPct ?? -1)
      ) {
        examGuideProgress[variantKey] = {
          reviewedQuestionTypeIds: reviewed,
          checkedChecklistIds: checked,
          strategyQuizBestPct: bestQuiz,
          lastStudiedAt: Math.max(remoteGuide.lastStudiedAt ?? 0, localGuide.lastStudiedAt ?? 0) || null,
        };
        needsCloudPush = true;
      }
    }
  }

  const dailyPlanProgress: Partial<Record<ExamVariantId, DailyPlanUserProgress>> = {
    ...(remote.dailyPlanProgress ?? {}),
  };
  for (const [variantKey, localPlan] of Object.entries(local.dailyPlanProgress ?? {}) as [
    ExamVariantId,
    DailyPlanUserProgress | undefined,
  ][]) {
    if (!localPlan) continue;
    const remotePlan = dailyPlanProgress[variantKey];
    if (!remotePlan) {
      dailyPlanProgress[variantKey] = localPlan;
      needsCloudPush = true;
    } else {
      const completedDays = Array.from(
        new Set([...remotePlan.completedDays, ...localPlan.completedDays])
      ).sort((a, b) => a - b);
      const completedTaskIds = Array.from(
        new Set([...remotePlan.completedTaskIds, ...localPlan.completedTaskIds])
      );
      const visitedTaskIds = Array.from(
        new Set([...(remotePlan.visitedTaskIds ?? []), ...(localPlan.visitedTaskIds ?? [])])
      );
      const completedDayDates: Record<number, string> = {
        ...(remotePlan.completedDayDates ?? {}),
        ...(localPlan.completedDayDates ?? {}),
      };
      const dayUnlockedAt: Record<number, number> = {
        ...(remotePlan.dayUnlockedAt ?? {}),
        ...(localPlan.dayUnlockedAt ?? {}),
      };
      const lastCompletedDayDate =
        [remotePlan.lastCompletedDayDate, localPlan.lastCompletedDayDate]
          .filter((d): d is string => Boolean(d))
          .sort()
          .pop() ?? null;
      const localNewer = (localPlan.lastUpdatedAt ?? 0) > (remotePlan.lastUpdatedAt ?? 0);
      if (
        completedDays.length > remotePlan.completedDays.length ||
        completedTaskIds.length > remotePlan.completedTaskIds.length ||
        visitedTaskIds.length > (remotePlan.visitedTaskIds?.length ?? 0) ||
        localNewer
      ) {
        dailyPlanProgress[variantKey] = {
          activeDay: localNewer ? localPlan.activeDay : Math.max(remotePlan.activeDay, localPlan.activeDay),
          completedDays,
          completedTaskIds,
          visitedTaskIds,
          completedDayDates,
          lastCompletedDayDate,
          dayUnlockedAt,
          paceMode: localNewer ? localPlan.paceMode : remotePlan.paceMode,
          targetExamDate: localNewer
            ? localPlan.targetExamDate ?? remotePlan.targetExamDate
            : remotePlan.targetExamDate ?? localPlan.targetExamDate,
          lastActiveDate:
            [remotePlan.lastActiveDate, localPlan.lastActiveDate]
              .filter((d): d is string => Boolean(d))
              .sort()
              .pop() ?? null,
          catchUpModeEnabled: localNewer
            ? localPlan.catchUpModeEnabled ?? remotePlan.catchUpModeEnabled
            : remotePlan.catchUpModeEnabled ?? localPlan.catchUpModeEnabled,
          extraDaysCompletedByDate: {
            ...(remotePlan.extraDaysCompletedByDate ?? {}),
            ...(localPlan.extraDaysCompletedByDate ?? {}),
          },
          dismissedRedistributionDate:
            [remotePlan.dismissedRedistributionDate, localPlan.dismissedRedistributionDate]
              .filter((d): d is string => Boolean(d))
              .sort()
              .pop() ?? null,
          lastRedistribution: localNewer
            ? localPlan.lastRedistribution ?? remotePlan.lastRedistribution
            : remotePlan.lastRedistribution ?? localPlan.lastRedistribution,
          skippedPhaseNumbers: Array.from(
            new Set([
              ...(remotePlan.skippedPhaseNumbers ?? []),
              ...(localPlan.skippedPhaseNumbers ?? []),
            ])
          ).sort((a, b) => a - b),
          lastUpdatedAt: Math.max(remotePlan.lastUpdatedAt ?? 0, localPlan.lastUpdatedAt ?? 0) || null,
        };
        needsCloudPush = true;
      }
    }
  }

  const topicMasteryProgress: Record<string, TopicMasteryProgress> = {
    ...(remote.topicMasteryProgress ?? {}),
  };
  for (const [topicId, localTopic] of Object.entries(local.topicMasteryProgress ?? {})) {
    const remoteTopic = topicMasteryProgress[topicId];
    if (!remoteTopic) {
      topicMasteryProgress[topicId] = localTopic;
      needsCloudPush = true;
    } else {
      const visitedStages = Array.from(
        new Set<TopicLessonStageId>([
          ...(remoteTopic.visitedStages ?? []),
          ...(localTopic.visitedStages ?? []),
        ])
      );
      const comprehensionCheckPassed =
        Boolean(remoteTopic.comprehensionCheckPassed) ||
        Boolean(localTopic.comprehensionCheckPassed);
      const lessonCompletedAt =
        remoteTopic.lessonCompletedAt && localTopic.lessonCompletedAt
          ? Math.min(remoteTopic.lessonCompletedAt, localTopic.lessonCompletedAt)
          : remoteTopic.lessonCompletedAt ?? localTopic.lessonCompletedAt ?? null;
      const practiceAttempts = Math.max(
        remoteTopic.practiceAttempts ?? 0,
        localTopic.practiceAttempts ?? 0
      );
      const bestPracticePct =
        remoteTopic.bestPracticePct === null && localTopic.bestPracticePct === null
          ? null
          : Math.max(remoteTopic.bestPracticePct ?? 0, localTopic.bestPracticePct ?? 0);
      const localNewer = (localTopic.lastUpdatedAt ?? 0) > (remoteTopic.lastUpdatedAt ?? 0);
      const lastPracticePct = localNewer
        ? localTopic.lastPracticePct ?? remoteTopic.lastPracticePct
        : remoteTopic.lastPracticePct ?? localTopic.lastPracticePct;
      const masteredAt =
        remoteTopic.masteredAt && localTopic.masteredAt
          ? Math.min(remoteTopic.masteredAt, localTopic.masteredAt)
          : remoteTopic.masteredAt ?? localTopic.masteredAt ?? null;
      if (
        visitedStages.length > (remoteTopic.visitedStages?.length ?? 0) ||
        (comprehensionCheckPassed && !remoteTopic.comprehensionCheckPassed) ||
        (lessonCompletedAt !== null && remoteTopic.lessonCompletedAt === null) ||
        practiceAttempts > (remoteTopic.practiceAttempts ?? 0) ||
        (bestPracticePct ?? -1) > (remoteTopic.bestPracticePct ?? -1) ||
        (masteredAt !== null && remoteTopic.masteredAt === null) ||
        localNewer
      ) {
        topicMasteryProgress[topicId] = {
          topicId,
          visitedStages,
          comprehensionCheckPassed,
          lessonCompletedAt,
          practiceAttempts,
          bestPracticePct,
          lastPracticePct,
          masteredAt,
          lastUpdatedAt: Math.max(remoteTopic.lastUpdatedAt ?? 0, localTopic.lastUpdatedAt ?? 0),
        };
        needsCloudPush = true;
      }
    }
  }

  const topicDrillProgress: Record<string, TopicDrillProgressRecord> = {
    ...(remote.topicDrillProgress ?? {}),
  };
  for (const [key, localRec] of Object.entries(local.topicDrillProgress ?? {})) {
    const remoteRec = topicDrillProgress[key];
    if (!remoteRec) {
      topicDrillProgress[key] = localRec;
      needsCloudPush = true;
    } else {
      const localNewer = (localRec.lastDrilledAt ?? 0) > (remoteRec.lastDrilledAt ?? 0);
      const attempts = Math.max(remoteRec.attempts ?? 0, localRec.attempts ?? 0);
      const totalAnswered = Math.max(remoteRec.totalAnswered ?? 0, localRec.totalAnswered ?? 0);
      const totalCorrect = Math.max(remoteRec.totalCorrect ?? 0, localRec.totalCorrect ?? 0);
      const bestScorePct =
        remoteRec.bestScorePct === null && localRec.bestScorePct === null
          ? null
          : Math.max(remoteRec.bestScorePct ?? 0, localRec.bestScorePct ?? 0);
      const masteredAt =
        remoteRec.masteredAt && localRec.masteredAt
          ? Math.min(remoteRec.masteredAt, localRec.masteredAt)
          : remoteRec.masteredAt ?? localRec.masteredAt ?? null;
      if (
        localNewer ||
        attempts > (remoteRec.attempts ?? 0) ||
        (bestScorePct ?? -1) > (remoteRec.bestScorePct ?? -1) ||
        (masteredAt !== null && remoteRec.masteredAt === null)
      ) {
        topicDrillProgress[key] = {
          drillTopicKey: key,
          attempts,
          totalAnswered,
          totalCorrect,
          bestScorePct,
          lastScorePct: localNewer
            ? localRec.lastScorePct ?? remoteRec.lastScorePct
            : remoteRec.lastScorePct ?? localRec.lastScorePct,
          avgSecPerQuestion: localNewer
            ? localRec.avgSecPerQuestion ?? remoteRec.avgSecPerQuestion
            : remoteRec.avgSecPerQuestion ?? localRec.avgSecPerQuestion,
          wrongQuestionIds: localNewer
            ? localRec.wrongQuestionIds ?? []
            : remoteRec.wrongQuestionIds ?? [],
          masteredAt,
          lastDrilledAt: Math.max(remoteRec.lastDrilledAt ?? 0, localRec.lastDrilledAt ?? 0),
        };
        needsCloudPush = true;
      }
    }
  }

  const scriptBootcampProgress: Record<string, ScriptBootcampProgress> = {
    ...(remote.scriptBootcampProgress ?? {}),
  };
  for (const [unitId, localUnit] of Object.entries(local.scriptBootcampProgress ?? {})) {
    const remoteUnit = scriptBootcampProgress[unitId];
    if (!remoteUnit) {
      scriptBootcampProgress[unitId] = localUnit;
      needsCloudPush = true;
    } else {
      const bestScorePct =
        remoteUnit.bestScorePct === null && localUnit.bestScorePct === null
          ? null
          : Math.max(remoteUnit.bestScorePct ?? 0, localUnit.bestScorePct ?? 0);
      const attempts = Math.max(remoteUnit.attempts ?? 0, localUnit.attempts ?? 0);
      const completedAt =
        remoteUnit.completedAt && localUnit.completedAt
          ? Math.min(remoteUnit.completedAt, localUnit.completedAt)
          : remoteUnit.completedAt ?? localUnit.completedAt ?? null;
      if (
        (bestScorePct ?? -1) > (remoteUnit.bestScorePct ?? -1) ||
        attempts > (remoteUnit.attempts ?? 0) ||
        (completedAt !== null && remoteUnit.completedAt === null)
      ) {
        scriptBootcampProgress[unitId] = {
          unitId,
          bestScorePct,
          attempts,
          completedAt,
          lastUpdatedAt: Math.max(remoteUnit.lastUpdatedAt ?? 0, localUnit.lastUpdatedAt ?? 0),
        };
        needsCloudPush = true;
      }
    }
  }

  const foundationGrammar = mergeRecordByRecency(
    remote.foundationGrammarProgress,
    local.foundationGrammarProgress,
    (f) => (f.lastPracticedAt ?? 0) + f.overallBestPct * 10 + f.attempts * 5
  );
  if (foundationGrammar.localContributed) needsCloudPush = true;

  const savedGlossaryMap = new Map<string, SavedGlossaryWord>();
  for (const w of remote.savedGlossaryWords ?? []) {
    savedGlossaryMap.set(w.id, w);
  }
  for (const w of local.savedGlossaryWords ?? []) {
    if (!savedGlossaryMap.has(w.id)) {
      savedGlossaryMap.set(w.id, w);
      needsCloudPush = true;
    }
  }
  const savedGlossaryWords = Array.from(savedGlossaryMap.values()).sort(
    (a, b) => b.savedAt - a.savedAt
  );

  // Merge proficiencyHistory per language by date (latest recordedAt wins)
  const proficiencyHistory: Partial<Record<SupportedLanguageId, ProficiencySnapshot[]>> = {};
  for (const langKey of ['ja', 'en', 'ar', 'ko'] as SupportedLanguageId[]) {
    const snapMap = new Map<string, ProficiencySnapshot>();
    for (const s of remote.proficiencyHistory?.[langKey] ?? []) snapMap.set(s.date, s);
    for (const s of local.proficiencyHistory?.[langKey] ?? []) {
      const existing = snapMap.get(s.date);
      if (!existing || s.recordedAt > existing.recordedAt) {
        snapMap.set(s.date, s);
        needsCloudPush = true;
      }
    }
    const arr = Array.from(snapMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-90);
    if (arr.length > 0) proficiencyHistory[langKey] = arr;
  }

  // Merge adaptivePlacementHistory by id
  const placementMap = new Map<string, AdaptivePlacementRecord>();
  for (const item of remote.adaptivePlacementHistory ?? []) placementMap.set(item.id, item);
  for (const item of local.adaptivePlacementHistory ?? []) {
    if (!placementMap.has(item.id)) {
      placementMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const adaptivePlacementHistory = Array.from(placementMap.values())
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 40);

  // Merge aiQuestionBank by id (keeping latest 150)
  const aiBankMap = new Map<string, AiGeneratedQuestionItem>();
  for (const item of remote.aiQuestionBank ?? []) aiBankMap.set(item.id, item);
  for (const item of local.aiQuestionBank ?? []) {
    const existing = aiBankMap.get(item.id);
    if (!existing || item.timesPracticed > existing.timesPracticed) {
      aiBankMap.set(item.id, item);
      needsCloudPush = true;
    }
  }
  const aiQuestionBank = Array.from(aiBankMap.values())
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 150);

  return {
    merged: {
      ...remote,
      currentLevel,
      progress: jaProgress.merged,
      history: mergedHistory,
      streakDays,
      lastActiveDate,
      totalReviewsDone,
      settings: mergedSettings,
      grammarProgress: grammar.merged,
      kanaVocabProgress: kanaVocab.merged,
      readingProgress: reading.merged,
      listeningProgress: listening.merged,
      writingProgress: writing.merged,
      mockExamHistory,
      pronunciationProgress,
      langSrsProgress: langSrs.merged,
      langPracticeProgress: langPractice.merged,
      langStudioHistory,
      langMockExamHistory,
      fullExamAttempts,
      examComponentStats: examCompStats.merged,
      examDrillingHistory,
      examWrongQuestionIds,
      examStudyPlans,
      diagnosticHistory,
      activeLabHistory,
      dailyMissionProgress,
      proficiencyHistory,
      adaptivePlacementHistory,
      aiQuestionBank,
      examGuideProgress,
      dailyPlanProgress,
      topicMasteryProgress,
      topicDrillProgress,
      scriptBootcampProgress,
      foundationGrammarProgress: foundationGrammar.merged,
      savedGlossaryWords,
      aiTutorHistory,
    },
    needsCloudPush,
  };
}

function applyCurriculumOverrides(
  base: CurriculumDataset,
  overrides: Record<string, CurriculumOverride>
): CurriculumDataset {
  const keys = Object.keys(overrides);
  if (keys.length === 0) return base;

  const byId: Record<string, CurriculumItem> = { ...base.byId };
  let changed = false;

  for (const itemId of keys) {
    const ov = overrides[itemId];
    const orig = byId[itemId];
    if (!orig) continue;
    changed = true;
    const nextPrimary = ov.primaryMeaning?.trim() || orig.primaryMeaning;
    const accepted = nextPrimary
      ? Array.from(new Set([nextPrimary.toLowerCase(), ...orig.acceptedMeanings]))
      : orig.acceptedMeanings;

    byId[itemId] = {
      ...orig,
      primaryMeaning: nextPrimary,
      acceptedMeanings: accepted,
      meaningMnemonic: ov.meaningMnemonic?.trim() || orig.meaningMnemonic,
      readingMnemonic: ov.readingMnemonic?.trim() || orig.readingMnemonic,
    };
  }

  if (!changed) return base;

  const items = base.items.map((item) => byId[item.id] ?? item);
  const byLevel: Record<number, CurriculumItem[]> = {};
  for (const [lvl, list] of Object.entries(base.byLevel)) {
    byLevel[Number(lvl)] = list.map((item) => byId[item.id] ?? item);
  }
  const byType: CurriculumDataset['byType'] = {
    radical: base.byType.radical.map((item) => byId[item.id] ?? item),
    kanji: base.byType.kanji.map((item) => byId[item.id] ?? item),
    vocabulary: base.byType.vocabulary.map((item) => byId[item.id] ?? item),
  };

  return {
    ...base,
    items,
    byId,
    byLevel,
    byType,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [baseDataset, setBaseDataset] = useState<CurriculumDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [state, setState] = useState<UserState | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [activeExamTrack, setActiveExamTrack] = useState<ExamTrackId | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [extraStudyMode, setExtraStudyMode] = useState<ExtraStudyMode>('recent-mistakes');
  const [writingTargetChar, setWritingTargetChar] = useState<string | null>(null);
  const [pronunciationTarget, setPronunciationTarget] =
    useState<PronunciationTargetWord | null>(null);
  const [readinessLaunchIntent, setReadinessLaunchIntent] =
    useState<ReadinessLaunchIntent | null>(null);
  const [examHubLaunchIntent, setExamHubLaunchIntent] =
    useState<ExamHubLaunchIntent | null>(null);
  const [skillTopicLaunchIntent, setSkillTopicLaunchIntent] =
    useState<SkillTopicLaunchIntent | null>(null);
  const [topicDrillLaunchIntent, setTopicDrillLaunchIntent] =
    useState<TopicDrillLaunchIntent | null>(null);
  const [scriptBootcampLaunchIntent, setScriptBootcampLaunchIntent] =
    useState<ScriptBootcampLaunchIntent | null>(null);
  const [vocabSessionLaunchIntent, setVocabSessionLaunchIntent] = useState<{
    lang: SupportedLanguageId;
    mode: 'mixed' | 'review' | 'lesson';
    targetDue?: number;
    targetNew?: number;
    ts: number;
  } | null>(null);
  const [sentenceLabLaunchIntent, setSentenceLabLaunchIntent] = useState<{
    lang: SupportedLanguageId;
    unitId?: string;
    ts: number;
  } | null>(null);

  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [schemaNeedsUpdate, setSchemaNeedsUpdate] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<number | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [curriculumOverrides, setCurriculumOverrides] = useState<
    Record<string, CurriculumOverride>
  >({});

  const stateRef = useRef<UserState | null>(null);
  const skipNextCloudSaveRef = useRef(false);
  const cloudHydratedUserRef = useRef<string | null>(null);
  const hasPendingCloudSaveRef = useRef(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const dataset = useMemo(
    () => (baseDataset ? applyCurriculumOverrides(baseDataset, curriculumOverrides) : null),
    [baseDataset, curriculumOverrides]
  );

  const isAdmin = Boolean(userProfile?.role === 'admin' && !userProfile.isSuspended);

  const refreshAnnouncements = useCallback(async () => {
    if (!supabase) return;
    try {
      const list = await fetchAnnouncements(false);
      setAnnouncements(list);
    } catch {
      // Ignore quietly if table not provisioned yet
    }
  }, []);

  const refreshCurriculumOverrides = useCallback(async () => {
    if (!supabase) return;
    try {
      const overrides = await fetchCurriculumOverrides();
      setCurriculumOverrides(overrides);
    } catch {
      // Ignore quietly if table not provisioned yet
    }
  }, []);

  // Load 60-level curriculum dataset once on startup
  useEffect(() => {
    let active = true;
    loadCurriculumDataset()
      .then((ds) => {
        if (!active) return;
        setBaseDataset(ds);
        setState(loadSavedState(ds));
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat data kurikulum.');
      });
    return () => {
      active = false;
    };
  }, []);

  // Load global announcements & admin curriculum overrides on startup when Supabase is enabled
  useEffect(() => {
    if (!supabase) return;
    void refreshAnnouncements();
    void refreshCurriculumOverrides();
  }, [refreshAnnouncements, refreshCurriculumOverrides]);

  // Persist sparse user state to localStorage
  useEffect(() => {
    if (!state) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Sync dark mode class on <html>
  useEffect(() => {
    if (!state) return;
    const root = document.documentElement;
    if (state.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state?.settings.darkMode]);

  // Sync listening multi-speaker preferences and manual browser voice overrides
  useEffect(() => {
    if (!state) return;
    setHybridListeningPreferences({
      engine: state.settings.listeningVoiceEngine ?? 'neural-free',
      prefetchNext: state.settings.listeningPrefetchNext !== false,
    });
    setBrowserVoiceOverrides(state.settings.browserVoiceOverrides);
  }, [
    state?.settings.listeningVoiceEngine,
    state?.settings.listeningPrefetchNext,
    state?.settings.browserVoiceOverrides,
  ]);

  // Refresh clock every 30s so scheduled reviews arrive automatically
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Subscribe to Supabase Auth session when configured
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setCloudUser(data.session?.user ?? null);
      })
      .catch(() => {
        // Ignore offline session check failure
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setCloudUser(nextUser);
      if (nextUser) {
        setAuthModalOpen(false);
        setCloudError(null);
      } else {
        cloudHydratedUserRef.current = null;
        setUserProfile(null);
        setSchemaNeedsUpdate(false);
        setLastCloudSyncAt(null);
        setCloudError(null);
      }
    });

    // Listen for Android deep-link return from Google OAuth (com.kanimichi.app://login-callback)
    let removeUrlListener: (() => Promise<void>) | null = null;
    if (Capacitor.isNativePlatform()) {
      const processUrl = async (url?: string | null) => {
        if (!url || !url.startsWith('com.kanimichi.app://')) return;
        const result = await handleNativeOAuthCallbackUrl(url);
        if (!active) return;
        if (result.ok) {
          setAuthModalOpen(false);
          setCloudError(null);
        } else if (result.error) {
          setCloudError(result.error);
        }
      };

      CapacitorApp.getLaunchUrl()
        .then((launch) => processUrl(launch?.url))
        .catch(() => {
          // Ignore launch URL lookup error
        });

      CapacitorApp.addListener('appUrlOpen', ({ url }) => {
        void processUrl(url);
      }).then((handle) => {
        if (!active) {
          void handle.remove();
        } else {
          removeUrlListener = () => handle.remove();
        }
      });
    }

    return () => {
      active = false;
      subscription.unsubscribe();
      if (removeUrlListener) {
        void removeUrlListener();
      }
    };
  }, []);

  // Fetch user profile (role & display name) whenever cloudUser changes
  useEffect(() => {
    if (!supabase || !cloudUser) return;
    let active = true;
    const meta = cloudUser.user_metadata ?? {};
    const metaName =
      (typeof meta.display_name === 'string' && meta.display_name) ||
      (typeof meta.full_name === 'string' && meta.full_name) ||
      (typeof meta.name === 'string' && meta.name) ||
      undefined;

    fetchOrCreateUserProfile(cloudUser.id, cloudUser.email ?? '', metaName)
      .then(({ profile, schemaMissing }) => {
        if (!active) return;
        setSchemaNeedsUpdate(schemaMissing);
        if (profile) {
          if (profile.isSuspended) {
            void supabase?.auth.signOut();
            setCloudError('Akun ini sedang ditangguhkan oleh Admin.');
            return;
          }
          setUserProfile(profile);
        } else {
          setUserProfile({
            id: cloudUser.id,
            email: cloudUser.email ?? '',
            displayName: metaName || (cloudUser.email ?? 'Pelajar').split('@')[0],
            role: 'user',
            isSuspended: false,
            createdAt: cloudUser.created_at ?? new Date().toISOString(),
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setUserProfile({
          id: cloudUser.id,
          email: cloudUser.email ?? '',
          displayName: metaName || (cloudUser.email ?? 'Pelajar').split('@')[0],
          role: 'user',
          isSuspended: false,
          createdAt: cloudUser.created_at ?? new Date().toISOString(),
        });
      });

    return () => {
      active = false;
    };
  }, [cloudUser]);

  // Redirect away from admin view if user logs out or loses admin role
  useEffect(() => {
    if (activeView === 'admin' && !isAdmin && !cloudSyncing && (!cloudUser || userProfile)) {
      setActiveView('dashboard');
    }
    if (activeView === 'profile' && !cloudUser) {
      setActiveView('dashboard');
    }
  }, [activeView, isAdmin, cloudUser, userProfile, cloudSyncing]);

  // Initial cloud hydration or seed when user signs in
  useEffect(() => {
    if (!supabase || !cloudUser || !baseDataset || !stateRef.current) return;
    if (cloudHydratedUserRef.current === cloudUser.id) return;

    let active = true;
    const userId = cloudUser.id;
    setCloudSyncing(true);
    setCloudError(null);

    fetchCloudSrsState(userId)
      .then(async (remoteState) => {
        if (!active) return;
        if (remoteState) {
          const { merged, needsCloudPush } = mergeCloudAndLocalModules(
            remoteState,
            stateRef.current
          );
          const reconciled = reconcileUnlocksAndLevelUp(merged, baseDataset).nextState;
          skipNextCloudSaveRef.current = true;
          setState(reconciled);
          if (needsCloudPush) {
            await saveCloudSrsState(userId, reconciled);
          }
        } else if (stateRef.current) {
          await saveCloudSrsState(userId, stateRef.current);
        }
        if (!active) return;
        cloudHydratedUserRef.current = userId;
        setLastCloudSyncAt(Date.now());
      })
      .catch((err) => {
        if (!active) return;
        setCloudError(
          err instanceof Error ? err.message : 'Gagal menyinkronkan data dari Supabase.'
        );
      })
      .finally(() => {
        if (active) setCloudSyncing(false);
      });

    return () => {
      active = false;
    };
  }, [cloudUser, baseDataset, Boolean(state)]);

  // Debounced auto-save to Supabase whenever local state updates (plus immediate flush on tab hide/reload)
  useEffect(() => {
    if (!supabase || !cloudUser || !state) return;
    if (cloudHydratedUserRef.current !== cloudUser.id) return;

    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }

    const userId = cloudUser.id;
    const snapshot = state;
    hasPendingCloudSaveRef.current = true;

    const timer = window.setTimeout(() => {
      hasPendingCloudSaveRef.current = false;
      setCloudSyncing(true);
      saveCloudSrsState(userId, snapshot)
        .then(() => {
          setLastCloudSyncAt(Date.now());
          setCloudError(null);
        })
        .catch((err) => {
          setCloudError(
            err instanceof Error ? err.message : 'Gagal menyimpan progres ke Supabase.'
          );
        })
        .finally(() => {
          setCloudSyncing(false);
        });
    }, 400);

    return () => window.clearTimeout(timer);
  }, [cloudUser, state]);

  useEffect(() => {
    if (!supabase || !cloudUser) return;
    const userId = cloudUser.id;
    const flushNow = () => {
      if (
        !hasPendingCloudSaveRef.current ||
        cloudHydratedUserRef.current !== userId ||
        !stateRef.current
      ) {
        return;
      }
      hasPendingCloudSaveRef.current = false;
      void saveCloudSrsState(userId, stateRef.current);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushNow();
      }
    };
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [cloudUser]);

  const lessonQueue = useMemo(
    () => (state && dataset ? getLessonQueue(state, dataset) : []),
    [state, dataset]
  );

  const availableReviews = useMemo(
    () => (state && dataset ? getAvailableReviews(state, dataset, now) : []),
    [state, dataset, now]
  );

  const recordProficiencySnapshotNow = useCallback(
    (language: SupportedLanguageId, source: ProficiencySnapshotSource = 'study-session') => {
      const ts = Date.now();
      setState((prev) => {
        if (!prev || !dataset) return prev;
        const report = computeLiveProficiencyReport({
          state: prev,
          dataset,
          language,
          nowTs: ts,
        });
        const snap = buildProficiencySnapshot(report, source, ts);
        const nextLangHist = upsertProficiencySnapshot(prev.proficiencyHistory?.[language], snap);
        return {
          ...prev,
          proficiencyHistory: {
            ...(prev.proficiencyHistory ?? {}),
            [language]: nextLangHist,
          },
        };
      });
    },
    [dataset]
  );

  // Auto-record today's real-time proficiency snapshot once per calendar day per language
  const snapshotAutoDateRef = useRef<string | null>(null);
  useEffect(() => {
    if (!state || !dataset) return;
    const today = getTodayDateStr(now);
    const langs: SupportedLanguageId[] = ['ja', 'en', 'ar', 'ko'];
    const missingAny = langs.some(
      (l) => !(state.proficiencyHistory?.[l] ?? []).some((s) => s.date === today)
    );
    if (!missingAny && snapshotAutoDateRef.current === today) return;
    snapshotAutoDateRef.current = today;

    if (!missingAny) return;
    setState((prev) => {
      if (!prev) return prev;
      const nextHist = { ...(prev.proficiencyHistory ?? {}) };
      let changed = false;
      for (const l of langs) {
        const already = (nextHist[l] ?? []).some((s) => s.date === today);
        if (already) continue;
        const report = computeLiveProficiencyReport({
          state: prev,
          dataset,
          language: l,
          nowTs: now,
        });
        nextHist[l] = upsertProficiencySnapshot(
          nextHist[l],
          buildProficiencySnapshot(report, 'auto-daily', now)
        );
        changed = true;
      }
      return changed ? { ...prev, proficiencyHistory: nextHist } : prev;
    });
  }, [state, dataset, now]);

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] text-slate-900 p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h1 className="font-display text-xl font-bold">Gagal Memuat Kurikulum JLPT N5–N1</h1>
          <p className="text-sm text-slate-600">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!dataset || !state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#0F1115] text-slate-900 dark:text-slate-100 p-6">
        <div className="text-center space-y-2">
          <div className="font-display text-2xl font-extrabold tracking-tight">Leksika</div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Menyiapkan platform belajar multibahasa (JLPT · TOEFL · IELTS · TOEIC · TOAFL)...
          </p>
        </div>
      </div>
    );
  }

  const activeLanguage: ActiveLanguageScope = state.settings.activeLanguage ?? 'all';

  const setActiveLanguage = (lang: ActiveLanguageScope, targetView?: ActiveView) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              activeLanguage: lang,
            },
          }
        : prev
    );
    if (targetView) {
      setActiveView(targetView);
    } else if (lang === 'all' || lang === 'ja') {
      setActiveView('dashboard');
    } else {
      setActiveView('lang-home');
    }
  };

  const updateHistoryAndStreak = (
    prev: UserState,
    deltaReviews: number,
    deltaCorrect: number,
    deltaLessons: number,
    timestamp: number,
    deltaReviewMinutes?: number,
    deltaStudyMinutes?: number
  ): Pick<UserState, 'history' | 'streakDays' | 'lastActiveDate' | 'totalReviewsDone'> => {
    const today = getTodayDateStr(timestamp);
    const history = [...prev.history];
    const idx = history.findIndex((h) => h.date === today);
    const addReviewMin =
      deltaReviewMinutes !== undefined ? deltaReviewMinutes : deltaReviews * 0.55;
    const addStudyMin =
      deltaStudyMinutes !== undefined ? deltaStudyMinutes : deltaLessons * 1.8;

    if (idx >= 0) {
      const existing = history[idx];
      const baseReviewMin =
        existing.reviewMinutes ?? existing.reviewsCompleted * 0.55;
      const baseStudyMin =
        existing.studyMinutes ?? existing.lessonsCompleted * 1.8;
      history[idx] = {
        ...existing,
        reviewsCompleted: existing.reviewsCompleted + deltaReviews,
        correctCount: existing.correctCount + deltaCorrect,
        lessonsCompleted: existing.lessonsCompleted + deltaLessons,
        reviewMinutes: Math.round((baseReviewMin + addReviewMin) * 10) / 10,
        studyMinutes: Math.round((baseStudyMin + addStudyMin) * 10) / 10,
      };
    } else {
      history.push({
        date: today,
        reviewsCompleted: deltaReviews,
        correctCount: deltaCorrect,
        lessonsCompleted: deltaLessons,
        reviewMinutes: Math.round(addReviewMin * 10) / 10,
        studyMinutes: Math.round(addStudyMin * 10) / 10,
      });
    }

    let streakDays = prev.streakDays;
    if (prev.lastActiveDate !== today) {
      const yesterday = getTodayDateStr(timestamp - 24 * 60 * 60 * 1000);
      streakDays = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1;
    }

    return {
      history: history.slice(-30),
      streakDays,
      lastActiveDate: today,
      totalReviewsDone: prev.totalReviewsDone + deltaReviews,
    };
  };

  const completeLessonBatch = (
    itemIds: string[]
  ): { newlyUnlockedIds: string[]; leveledUpTo: number | null } => {
    const ts = Date.now();
    setNow(ts);
    const applyBatch = (prev: UserState) => {
      const mode = resolveSrsMode(prev.settings);
      const progress = { ...prev.progress };
      for (const id of itemIds) {
        const existing = progress[id];
        if (!existing || existing.srsStage !== 0) continue;
        progress[id] = {
          ...existing,
          srsStage: 1,
          startedAt: ts,
          nextReviewAt: calculateNextReviewAt(1, ts, mode),
        };
      }
      const activity = updateHistoryAndStreak(prev, 0, 0, itemIds.length, ts);
      return reconcileUnlocksAndLevelUp(
        {
          ...prev,
          ...activity,
          progress,
        },
        dataset,
        ts
      );
    };

    const preview = applyBatch(state);
    setState((prev) => (prev ? applyBatch(prev).nextState : prev));
    return {
      newlyUnlockedIds: preview.newlyUnlockedIds,
      leveledUpTo: preview.leveledUpTo,
    };
  };

  const submitItemReview = (
    itemId: string,
    meaningErrors: number,
    readingErrors: number
  ): ReviewOutcome => {
    const ts = Date.now();
    setNow(ts);

    let outcome: ReviewOutcome = {
      itemId,
      previousStage: 1,
      newStage: 1,
      meaningErrors,
      readingErrors,
      newlyUnlockedIds: [],
      leveledUpTo: null,
    };

    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.progress[itemId];
      if (!existing || existing.srsStage === null || existing.srsStage === 0) {
        return prev;
      }

      const mode = resolveSrsMode(prev.settings);
      const prevStage = existing.srsStage;
      const totalErrors = meaningErrors + readingErrors;
      const newStage = calculateNextSrsStage(prevStage, totalErrors);
      const nextReviewAt = calculateNextReviewAt(newStage, ts, mode);

      const updatedProgress = {
        ...prev.progress,
        [itemId]: {
          ...existing,
          srsStage: newStage,
          nextReviewAt,
          burnedAt: newStage === 9 ? ts : null,
          meaningCorrect: existing.meaningCorrect + (meaningErrors === 0 ? 1 : 0),
          meaningIncorrect: existing.meaningIncorrect + meaningErrors,
          readingCorrect: existing.readingCorrect + (readingErrors === 0 ? 1 : 0),
          readingIncorrect: existing.readingIncorrect + readingErrors,
          lastReviewedAt: ts,
          lastIncorrectAt: totalErrors > 0 ? ts : existing.lastIncorrectAt,
        },
      };

      const activity = updateHistoryAndStreak(
        prev,
        1,
        totalErrors === 0 ? 1 : 0,
        0,
        ts
      );

      const reconciled = reconcileUnlocksAndLevelUp(
        {
          ...prev,
          ...activity,
          progress: updatedProgress,
        },
        dataset,
        ts
      );

      outcome = {
        itemId,
        previousStage: prevStage,
        newStage,
        meaningErrors,
        readingErrors,
        newlyUnlockedIds: reconciled.newlyUnlockedIds,
        leveledUpTo: reconciled.leveledUpTo,
      };

      return reconciled.nextState;
    });

    return outcome;
  };

  const updateUserNotes = (
    itemId: string,
    updates: { userSynonyms?: string[]; meaningNote?: string; readingNote?: string }
  ) => {
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.progress[itemId] ?? createEmptyProgress(itemId);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [itemId]: {
            ...existing,
            userSynonyms: updates.userSynonyms ?? existing.userSynonyms,
            meaningNote: updates.meaningNote ?? existing.meaningNote,
            readingNote: updates.readingNote ?? existing.readingNote,
          },
        },
      };
    });
  };

  const resurrectBurnedItem = (itemId: string) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.progress[itemId];
      if (!existing || existing.srsStage !== 9) return prev;
      const mode = resolveSrsMode(prev.settings);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [itemId]: {
            ...existing,
            srsStage: 1,
            burnedAt: null,
            nextReviewAt: calculateNextReviewAt(1, ts, mode),
          },
        },
      };
    });
  };

  const completeGrammarLessons = (grammarIds: string[]) => {
    if (grammarIds.length === 0) return;
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const mode = resolveSrsMode(prev.settings);
      const gp: Record<string, GrammarProgress> = { ...(prev.grammarProgress ?? {}) };
      let addedCount = 0;
      for (const id of grammarIds) {
        const existing = gp[id];
        if (existing && existing.srsStage >= 1) continue;
        gp[id] = {
          grammarId: id,
          srsStage: 1,
          startedAt: ts,
          nextReviewAt: calculateNextReviewAt(1, ts, mode),
          burnedAt: null,
          correctCount: existing?.correctCount ?? 0,
          incorrectCount: existing?.incorrectCount ?? 0,
          lastReviewedAt: existing?.lastReviewedAt ?? null,
        };
        addedCount += 1;
      }
      const activity = updateHistoryAndStreak(prev, 0, 0, addedCount, ts);
      return {
        ...prev,
        ...activity,
        grammarProgress: gp,
      };
    });
  };

  const submitGrammarReview = (
    grammarId: string,
    hadMistake: boolean
  ): { previousStage: SrsStage; newStage: SrsStage } => {
    const ts = Date.now();
    setNow(ts);
    let result: { previousStage: SrsStage; newStage: SrsStage } = {
      previousStage: 1,
      newStage: hadMistake ? 1 : 2,
    };

    setState((prev) => {
      if (!prev) return prev;
      const mode = resolveSrsMode(prev.settings);
      const existing = prev.grammarProgress?.[grammarId];
      const prevStage: SrsStage =
        existing && existing.srsStage >= 1 ? existing.srsStage : 1;
      const newStage = calculateNextSrsStage(prevStage, hadMistake ? 1 : 0);
      const nextReviewAt = calculateNextReviewAt(newStage, ts, mode);

      result = { previousStage: prevStage, newStage };

      const updated: GrammarProgress = {
        grammarId,
        srsStage: newStage,
        startedAt: existing?.startedAt ?? ts,
        nextReviewAt,
        burnedAt: newStage === 9 ? ts : null,
        correctCount: (existing?.correctCount ?? 0) + (hadMistake ? 0 : 1),
        incorrectCount: (existing?.incorrectCount ?? 0) + (hadMistake ? 1 : 0),
        lastReviewedAt: ts,
      };

      const activity = updateHistoryAndStreak(
        prev,
        1,
        hadMistake ? 0 : 1,
        0,
        ts
      );

      return {
        ...prev,
        ...activity,
        grammarProgress: {
          ...(prev.grammarProgress ?? {}),
          [grammarId]: updated,
        },
      };
    });

    return result;
  };

  const resurrectGrammarItem = (grammarId: string) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.grammarProgress?.[grammarId];
      if (!existing || existing.srsStage !== 9) return prev;
      const mode = resolveSrsMode(prev.settings);
      return {
        ...prev,
        grammarProgress: {
          ...(prev.grammarProgress ?? {}),
          [grammarId]: {
            ...existing,
            srsStage: 1,
            burnedAt: null,
            nextReviewAt: calculateNextReviewAt(1, ts, mode),
          },
        },
      };
    });
  };

  const completeKanaVocabLessons = (itemIds: string[]) => {
    if (itemIds.length === 0) return;
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const mode = resolveSrsMode(prev.settings);
      const kp: Record<string, KanaVocabProgress> = { ...(prev.kanaVocabProgress ?? {}) };
      let addedCount = 0;
      for (const id of itemIds) {
        const existing = kp[id];
        if (existing && existing.srsStage >= 1) continue;
        kp[id] = {
          itemId: id,
          srsStage: 1,
          startedAt: ts,
          nextReviewAt: calculateNextReviewAt(1, ts, mode),
          burnedAt: null,
          correctCount: existing?.correctCount ?? 0,
          incorrectCount: existing?.incorrectCount ?? 0,
          lastReviewedAt: existing?.lastReviewedAt ?? null,
        };
        addedCount += 1;
      }
      const activity = updateHistoryAndStreak(prev, 0, 0, addedCount, ts);
      return {
        ...prev,
        ...activity,
        kanaVocabProgress: kp,
      };
    });
  };

  const submitKanaVocabReview = (
    itemId: string,
    hadMistake: boolean
  ): { previousStage: SrsStage; newStage: SrsStage } => {
    const ts = Date.now();
    setNow(ts);
    let result: { previousStage: SrsStage; newStage: SrsStage } = {
      previousStage: 1,
      newStage: hadMistake ? 1 : 2,
    };

    setState((prev) => {
      if (!prev) return prev;
      const mode = resolveSrsMode(prev.settings);
      const existing = prev.kanaVocabProgress?.[itemId];
      const prevStage: SrsStage =
        existing && existing.srsStage >= 1 ? existing.srsStage : 1;
      const newStage = calculateNextSrsStage(prevStage, hadMistake ? 1 : 0);
      const nextReviewAt = calculateNextReviewAt(newStage, ts, mode);

      result = { previousStage: prevStage, newStage };

      const updated: KanaVocabProgress = {
        itemId,
        srsStage: newStage,
        startedAt: existing?.startedAt ?? ts,
        nextReviewAt,
        burnedAt: newStage === 9 ? ts : null,
        correctCount: (existing?.correctCount ?? 0) + (hadMistake ? 0 : 1),
        incorrectCount: (existing?.incorrectCount ?? 0) + (hadMistake ? 1 : 0),
        lastReviewedAt: ts,
      };

      const activity = updateHistoryAndStreak(
        prev,
        1,
        hadMistake ? 0 : 1,
        0,
        ts
      );

      return {
        ...prev,
        ...activity,
        kanaVocabProgress: {
          ...(prev.kanaVocabProgress ?? {}),
          [itemId]: updated,
        },
      };
    });

    return result;
  };

  const resurrectKanaVocabItem = (itemId: string) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.kanaVocabProgress?.[itemId];
      if (!existing || existing.srsStage !== 9) return prev;
      const mode = resolveSrsMode(prev.settings);
      return {
        ...prev,
        kanaVocabProgress: {
          ...(prev.kanaVocabProgress ?? {}),
          [itemId]: {
            ...existing,
            srsStage: 1,
            burnedAt: null,
            nextReviewAt: calculateNextReviewAt(1, ts, mode),
          },
        },
      };
    });
  };

  const recordReadingAttempt = (
    passageId: string,
    correctCount: number,
    totalQuestions: number,
    elapsedSec: number
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.readingProgress?.[passageId];
      const nextBestScore = existing
        ? Math.max(existing.bestScore, correctCount)
        : correctCount;
      const nextBestTime =
        existing && existing.bestTimeSec !== null
          ? correctCount >= existing.bestScore
            ? Math.min(existing.bestTimeSec, elapsedSec)
            : existing.bestTimeSec
          : elapsedSec;

      const updated: ReadingProgress = {
        passageId,
        attempts: (existing?.attempts ?? 0) + 1,
        bestScore: nextBestScore,
        totalQuestions,
        lastScore: correctCount,
        bestTimeSec: nextBestTime,
        completedAt:
          existing?.completedAt ??
          (correctCount >= Math.ceil(totalQuestions * 0.6) ? ts : null),
        lastAttemptAt: ts,
      };

      const activity = updateHistoryAndStreak(
        prev,
        totalQuestions,
        correctCount,
        0,
        ts,
        0,
        Math.max(1, Math.round((elapsedSec / 60) * 10) / 10)
      );

      return {
        ...prev,
        ...activity,
        readingProgress: {
          ...(prev.readingProgress ?? {}),
          [passageId]: updated,
        },
      };
    });
  };

  const recordListeningAttempt = (
    trackId: string,
    isCorrect: boolean,
    listenCount: number
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.listeningProgress?.[trackId];
      const updated: ListeningProgress = {
        trackId,
        attempts: (existing?.attempts ?? 0) + 1,
        correctAttempts: (existing?.correctAttempts ?? 0) + (isCorrect ? 1 : 0),
        passed: (existing?.passed ?? false) || isCorrect,
        passedFirstListen:
          (existing?.passedFirstListen ?? false) || (isCorrect && listenCount <= 1),
        lastAttemptAt: ts,
      };

      const activity = updateHistoryAndStreak(
        prev,
        1,
        isCorrect ? 1 : 0,
        0,
        ts,
        0,
        Math.max(1, Math.round(listenCount * 0.8 * 10) / 10)
      );

      return {
        ...prev,
        ...activity,
        listeningProgress: {
          ...(prev.listeningProgress ?? {}),
          [trackId]: updated,
        },
      };
    });
  };

  const recordMockExamResult = (result: MockExamResult) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existingHistory = prev.mockExamHistory ?? [];
      const nextHistory = [result, ...existingHistory].slice(0, 50);
      const activity = updateHistoryAndStreak(
        prev,
        result.totalQuestions,
        result.totalCorrect,
        0,
        ts,
        Math.max(1, Math.round((result.elapsedSec / 60) * 10) / 10),
        0
      );
      return {
        ...prev,
        ...activity,
        mockExamHistory: nextHistory,
      };
    });
  };

  const openWritingPractice = (char?: string) => {
    setWritingTargetChar(char ?? null);
    setSelectedItemId(null);
    setActiveView('writing');
  };

  const openPronunciationPractice = (target?: PronunciationTargetWord) => {
    setPronunciationTarget(target ?? null);
    setSelectedItemId(null);
    setActiveView('pronunciation');
  };

  const clearPronunciationTarget = () => {
    setPronunciationTarget(null);
  };

  const recordWritingPractice = (
    char: string,
    score: number,
    passedRecall: boolean
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.writingProgress?.[char];
      const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
      const updated: WritingCharProgress = {
        char,
        attempts: (existing?.attempts ?? 0) + 1,
        bestScore: Math.max(existing?.bestScore ?? 0, clampedScore),
        recallPassed: (existing?.recallPassed ?? false) || passedRecall,
        lastPracticedAt: ts,
      };
      const activity = updateHistoryAndStreak(
        prev,
        1,
        clampedScore >= 65 ? 1 : 0,
        0,
        ts,
        0,
        1
      );
      return {
        ...prev,
        ...activity,
        writingProgress: {
          ...(prev.writingProgress ?? {}),
          [char]: updated,
        },
      };
    });
  };

  const recordPronunciationAttempt = (
    kind: 'ear' | 'speak',
    isCorrect: boolean,
    pairId?: string
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing: PronunciationProgress = prev.pronunciationProgress ?? {
        earQuizAttempts: 0,
        earQuizCorrect: 0,
        speakingAttempts: 0,
        speakingMatched: 0,
        practicedPairIds: [],
        lastPracticedAt: null,
      };
      const nextPairIds =
        pairId && !existing.practicedPairIds.includes(pairId)
          ? [...existing.practicedPairIds, pairId]
          : existing.practicedPairIds;

      const updated: PronunciationProgress = {
        earQuizAttempts: existing.earQuizAttempts + (kind === 'ear' ? 1 : 0),
        earQuizCorrect:
          existing.earQuizCorrect + (kind === 'ear' && isCorrect ? 1 : 0),
        speakingAttempts: existing.speakingAttempts + (kind === 'speak' ? 1 : 0),
        speakingMatched:
          existing.speakingMatched + (kind === 'speak' && isCorrect ? 1 : 0),
        practicedPairIds: nextPairIds,
        lastPracticedAt: ts,
      };

      const activity = updateHistoryAndStreak(
        prev,
        1,
        isCorrect ? 1 : 0,
        0,
        ts,
        0,
        0.8
      );

      return {
        ...prev,
        ...activity,
        pronunciationProgress: updated,
      };
    });
  };

  const completeLangSrsLessons = (
    lang: NonJaLanguageId,
    kind: 'vocab' | 'grammar',
    itemIds: string[]
  ) => {
    if (itemIds.length === 0) return;
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const mode = resolveSrsMode(prev.settings);
      const lp: Record<string, LangSrsProgress> = { ...(prev.langSrsProgress ?? {}) };
      let addedCount = 0;
      for (const id of itemIds) {
        const existing = lp[id];
        if (existing && existing.srsStage >= 1) continue;
        lp[id] = {
          itemId: id,
          lang,
          kind,
          srsStage: 1,
          startedAt: ts,
          nextReviewAt: calculateNextReviewAt(1, ts, mode),
          burnedAt: null,
          correctCount: existing?.correctCount ?? 0,
          incorrectCount: existing?.incorrectCount ?? 0,
          lastReviewedAt: existing?.lastReviewedAt ?? null,
        };
        addedCount += 1;
      }
      const activity = updateHistoryAndStreak(prev, 0, 0, addedCount, ts);
      return {
        ...prev,
        ...activity,
        langSrsProgress: lp,
      };
    });
  };

  const submitLangSrsReview = (
    itemId: string,
    lang: NonJaLanguageId,
    kind: 'vocab' | 'grammar',
    hadMistake: boolean
  ): { previousStage: SrsStage; newStage: SrsStage } => {
    const ts = Date.now();
    setNow(ts);
    let result: { previousStage: SrsStage; newStage: SrsStage } = {
      previousStage: 1,
      newStage: hadMistake ? 1 : 2,
    };

    setState((prev) => {
      if (!prev) return prev;
      const mode = resolveSrsMode(prev.settings);
      const existing = prev.langSrsProgress?.[itemId];
      const prevStage: SrsStage =
        existing && existing.srsStage >= 1 ? existing.srsStage : 1;
      const newStage = calculateNextSrsStage(prevStage, hadMistake ? 1 : 0);
      const nextReviewAt = calculateNextReviewAt(newStage, ts, mode);
      result = { previousStage: prevStage, newStage };

      const updated: LangSrsProgress = {
        itemId,
        lang,
        kind,
        srsStage: newStage,
        startedAt: existing?.startedAt ?? ts,
        nextReviewAt,
        burnedAt: newStage === 9 ? ts : null,
        correctCount: (existing?.correctCount ?? 0) + (hadMistake ? 0 : 1),
        incorrectCount: (existing?.incorrectCount ?? 0) + (hadMistake ? 1 : 0),
        lastReviewedAt: ts,
      };

      const activity = updateHistoryAndStreak(prev, 1, hadMistake ? 0 : 1, 0, ts);
      return {
        ...prev,
        ...activity,
        langSrsProgress: {
          ...(prev.langSrsProgress ?? {}),
          [itemId]: updated,
        },
      };
    });

    return result;
  };

  const resurrectLangSrsItem = (itemId: string) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.langSrsProgress?.[itemId];
      if (!existing || existing.srsStage !== 9) return prev;
      const mode = resolveSrsMode(prev.settings);
      return {
        ...prev,
        langSrsProgress: {
          ...(prev.langSrsProgress ?? {}),
          [itemId]: {
            ...existing,
            srsStage: 1,
            burnedAt: null,
            nextReviewAt: calculateNextReviewAt(1, ts, mode),
          },
        },
      };
    });
  };

  const recordLangPractice = (
    itemId: string,
    lang: NonJaLanguageId,
    kind: 'reading' | 'listening',
    correctCount: number,
    totalQuestions: number,
    elapsedSec: number
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.langPracticeProgress?.[itemId];
      const passedNow = correctCount >= Math.ceil(totalQuestions * 0.6);
      const updated: LangPracticeRecord = {
        itemId,
        lang,
        kind,
        attempts: (existing?.attempts ?? 0) + 1,
        bestScore: existing ? Math.max(existing.bestScore, correctCount) : correctCount,
        totalQuestions,
        lastScore: correctCount,
        bestTimeSec:
          existing && existing.bestTimeSec !== null
            ? correctCount >= existing.bestScore
              ? Math.min(existing.bestTimeSec, elapsedSec)
              : existing.bestTimeSec
            : elapsedSec,
        passed: (existing?.passed ?? false) || passedNow,
        lastAttemptAt: ts,
      };
      const activity = updateHistoryAndStreak(
        prev,
        totalQuestions,
        correctCount,
        0,
        ts,
        0,
        Math.max(1, Math.round((elapsedSec / 60) * 10) / 10)
      );
      return {
        ...prev,
        ...activity,
        langPracticeProgress: {
          ...(prev.langPracticeProgress ?? {}),
          [itemId]: updated,
        },
      };
    });
  };

  const recordStudioAttempt = (attempt: StudioRubricAttempt) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const historyList = [attempt, ...(prev.langStudioHistory ?? [])].slice(0, 50);
      const activity = updateHistoryAndStreak(
        prev,
        1,
        1,
        0,
        ts,
        0,
        Math.max(1, Math.round((attempt.elapsedSec / 60) * 10) / 10)
      );
      return {
        ...prev,
        ...activity,
        langStudioHistory: historyList,
      };
    });
  };

  const recordMultiExamResult = (result: MultiExamResult) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const historyList = [result, ...(prev.langMockExamHistory ?? [])].slice(0, 50);
      const activity = updateHistoryAndStreak(
        prev,
        result.totalQuestions,
        result.totalCorrect,
        0,
        ts,
        Math.max(1, Math.round((result.elapsedSec / 60) * 10) / 10),
        0
      );
      return {
        ...prev,
        ...activity,
        langMockExamHistory: historyList,
      };
    });
  };

  const applyComponentOutcomes = (
    prev: UserState,
    variantId: ExamVariantId,
    language: SupportedLanguageId,
    ts: number,
    itemOutcomes: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ): {
    examComponentStats: Record<string, ComponentMasteryStat>;
    examWrongQuestionIds: Record<string, string[]>;
  } => {
    const nextStats: Record<string, ComponentMasteryStat> = { ...(prev.examComponentStats ?? {}) };
    const wrongSet = new Set<string>(prev.examWrongQuestionIds?.[variantId] ?? []);

    for (const o of itemOutcomes) {
      const key = `${variantId}::${o.subTypeId}`;
      const existing = nextStats[key] ?? {
        key,
        variantId,
        language,
        sectionId: o.sectionId,
        sectionTitle: o.sectionTitle,
        subTypeId: o.subTypeId,
        subTypeLabel: o.subTypeLabel,
        attempts: 0,
        correct: 0,
        totalTimeSec: 0,
        recentOutcomes: [],
        lastPracticedAt: ts,
      };
      nextStats[key] = {
        ...existing,
        sectionId: o.sectionId,
        sectionTitle: o.sectionTitle,
        subTypeLabel: o.subTypeLabel,
        attempts: existing.attempts + 1,
        correct: existing.correct + (o.correct ? 1 : 0),
        totalTimeSec: existing.totalTimeSec + Math.max(0, o.timeSec ?? 0),
        recentOutcomes: [...existing.recentOutcomes, o.correct].slice(-20),
        lastPracticedAt: ts,
      };

      if (o.correct) {
        wrongSet.delete(o.questionId);
      } else {
        wrongSet.add(o.questionId);
      }
    }

    return {
      examComponentStats: nextStats,
      examWrongQuestionIds: {
        ...(prev.examWrongQuestionIds ?? {}),
        [variantId]: Array.from(wrongSet).slice(-250),
      },
    };
  };

  const recordFullExamAttempt = (
    attempt: FullExamAttemptRecord,
    itemOutcomes: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const fullExamAttempts = [attempt, ...(prev.fullExamAttempts ?? [])].slice(0, 60);
      const { examComponentStats, examWrongQuestionIds } = applyComponentOutcomes(
        prev,
        attempt.variantId,
        attempt.language,
        ts,
        itemOutcomes
      );
      const activity = updateHistoryAndStreak(
        prev,
        attempt.totalQuestions,
        attempt.totalCorrect,
        0,
        ts,
        Math.max(1, Math.round((attempt.elapsedSec / 60) * 10) / 10),
        0
      );
      return {
        ...prev,
        ...activity,
        fullExamAttempts,
        examComponentStats,
        examWrongQuestionIds,
      };
    });
  };

  const updateFullExamAttempt = (
    attempt: FullExamAttemptRecord,
    additionalOutcomes?: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existingList = prev.fullExamAttempts ?? [];
      const found = existingList.some((a) => a.id === attempt.id);
      const fullExamAttempts = found
        ? existingList.map((a) => (a.id === attempt.id ? attempt : a))
        : [attempt, ...existingList].slice(0, 60);

      if (additionalOutcomes && additionalOutcomes.length > 0) {
        const { examComponentStats, examWrongQuestionIds } = applyComponentOutcomes(
          prev,
          attempt.variantId,
          attempt.language,
          ts,
          additionalOutcomes
        );
        return {
          ...prev,
          fullExamAttempts,
          examComponentStats,
          examWrongQuestionIds,
        };
      }
      return {
        ...prev,
        fullExamAttempts,
      };
    });
  };

  const recordExamDrillingSession = (
    session: DrillingSessionRecord,
    itemOutcomes: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const examDrillingHistory = [session, ...(prev.examDrillingHistory ?? [])].slice(0, 80);
      const { examComponentStats, examWrongQuestionIds } = applyComponentOutcomes(
        prev,
        session.variantId,
        session.language,
        ts,
        itemOutcomes
      );
      const activity = updateHistoryAndStreak(
        prev,
        session.total,
        session.correct,
        0,
        ts,
        Math.max(1, Math.round((session.elapsedSec / 60) * 10) / 10),
        0
      );
      return {
        ...prev,
        ...activity,
        examDrillingHistory,
        examComponentStats,
        examWrongQuestionIds,
      };
    });
  };

  const openReadinessCenter = (
    intent?: ReadinessLaunchIntent,
    targetLang?: ActiveLanguageScope
  ) => {
    setReadinessLaunchIntent(intent ?? null);
    if (targetLang && targetLang !== activeLanguage) {
      setActiveLanguage(targetLang, 'readiness');
    } else {
      setActiveView('readiness');
    }
  };

  const clearReadinessLaunchIntent = () => {
    setReadinessLaunchIntent(null);
  };

  const openExamHubWithIntent = (
    intent: ExamHubLaunchIntent,
    targetLang?: SupportedLanguageId
  ) => {
    setExamHubLaunchIntent(intent);
    const resolvedLang: SupportedLanguageId =
      targetLang ??
      (intent.variantId?.startsWith('jlpt-')
        ? 'ja'
        : intent.variantId === 'toafl'
        ? 'ar'
        : intent.variantId?.startsWith('topik-')
        ? 'ko'
        : intent.variantId
        ? 'en'
        : activeLanguage === 'all'
        ? 'ja'
        : activeLanguage);
    const examView: ActiveView = resolvedLang === 'ja' ? 'mock-exam' : 'lang-exam';
    if (resolvedLang !== activeLanguage) {
      setActiveLanguage(resolvedLang, examView);
    } else {
      setActiveView(examView);
    }
  };

  const openExamGuide = (
    variantId?: ExamVariantId,
    subTab?: ExamGuideSubTab,
    sectionId?: string,
    targetLang?: SupportedLanguageId
  ) => {
    setExamHubLaunchIntent({
      variantId,
      tab: 'guide',
      guideSubTab: subTab,
      guideSectionId: sectionId,
    });
    const resolvedLang: SupportedLanguageId | undefined =
      targetLang ??
      (variantId?.startsWith('jlpt-')
        ? 'ja'
        : variantId === 'toafl'
        ? 'ar'
        : variantId?.startsWith('topik-')
        ? 'ko'
        : variantId
        ? 'en'
        : undefined);
    if (resolvedLang && resolvedLang !== activeLanguage) {
      setActiveLanguage(resolvedLang, 'exam-guide');
    } else {
      setActiveView('exam-guide');
    }
  };

  const clearExamHubLaunchIntent = () => {
    setExamHubLaunchIntent(null);
  };

  const toggleGuideQuestionTypeReviewed = (variantId: ExamVariantId, qTypeId: string) => {
    const ts = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const existing: ExamGuideUserProgress = prev.examGuideProgress?.[variantId] ?? {
        reviewedQuestionTypeIds: [],
        strategyQuizBestPct: null,
        checkedChecklistIds: [],
        lastStudiedAt: null,
      };
      const has = existing.reviewedQuestionTypeIds.includes(qTypeId);
      const nextReviewed = has
        ? existing.reviewedQuestionTypeIds.filter((id) => id !== qTypeId)
        : [...existing.reviewedQuestionTypeIds, qTypeId];
      return {
        ...prev,
        examGuideProgress: {
          ...(prev.examGuideProgress ?? {}),
          [variantId]: {
            ...existing,
            reviewedQuestionTypeIds: nextReviewed,
            lastStudiedAt: ts,
          },
        },
      };
    });
  };

  const recordGuideStrategyQuizScore = (variantId: ExamVariantId, pct: number) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing: ExamGuideUserProgress = prev.examGuideProgress?.[variantId] ?? {
        reviewedQuestionTypeIds: [],
        strategyQuizBestPct: null,
        checkedChecklistIds: [],
        lastStudiedAt: null,
      };
      const best =
        existing.strategyQuizBestPct === null
          ? pct
          : Math.max(existing.strategyQuizBestPct, pct);
      return {
        ...prev,
        examGuideProgress: {
          ...(prev.examGuideProgress ?? {}),
          [variantId]: {
            ...existing,
            strategyQuizBestPct: best,
            lastStudiedAt: ts,
          },
        },
      };
    });
  };

  const toggleGuideChecklistItem = (variantId: ExamVariantId, itemId: string) => {
    const ts = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const existing: ExamGuideUserProgress = prev.examGuideProgress?.[variantId] ?? {
        reviewedQuestionTypeIds: [],
        strategyQuizBestPct: null,
        checkedChecklistIds: [],
        lastStudiedAt: null,
      };
      const has = existing.checkedChecklistIds.includes(itemId);
      const nextChecked = has
        ? existing.checkedChecklistIds.filter((id) => id !== itemId)
        : [...existing.checkedChecklistIds, itemId];
      return {
        ...prev,
        examGuideProgress: {
          ...(prev.examGuideProgress ?? {}),
          [variantId]: {
            ...existing,
            checkedChecklistIds: nextChecked,
            lastStudiedAt: ts,
          },
        },
      };
    });
  };

  const toggleDailyTaskDone = (variantId: ExamVariantId, taskId: string) => {
    const ts = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const existing: DailyPlanUserProgress = prev.dailyPlanProgress?.[variantId] ?? {
        activeDay: 1,
        completedDays: [],
        completedTaskIds: [],
        paceMode: 'normal',
        targetExamDate: null,
        lastUpdatedAt: null,
      };
      const has = existing.completedTaskIds.includes(taskId);
      const nextTasks = has
        ? existing.completedTaskIds.filter((id) => id !== taskId)
        : [...existing.completedTaskIds, taskId];
      return {
        ...prev,
        dailyPlanProgress: {
          ...(prev.dailyPlanProgress ?? {}),
          [variantId]: {
            ...existing,
            completedTaskIds: nextTasks,
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const markDailyTaskVisited = (variantId: ExamVariantId, taskId: string) => {
    const ts = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const existing: DailyPlanUserProgress = prev.dailyPlanProgress?.[variantId] ?? {
        activeDay: 1,
        completedDays: [],
        completedTaskIds: [],
        visitedTaskIds: [],
        completedDayDates: {},
        lastCompletedDayDate: null,
        dayUnlockedAt: { 1: ts },
        paceMode: 'normal',
        targetExamDate: null,
        lastUpdatedAt: null,
      };
      const prevVisited = existing.visitedTaskIds ?? [];
      if (prevVisited.includes(taskId)) return prev;
      return {
        ...prev,
        dailyPlanProgress: {
          ...(prev.dailyPlanProgress ?? {}),
          [variantId]: {
            ...existing,
            visitedTaskIds: [...prevVisited, taskId],
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const setDailyActiveDay = (variantId: ExamVariantId, dayNumber: number) => {
    const ts = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const existing: DailyPlanUserProgress = prev.dailyPlanProgress?.[variantId] ?? {
        activeDay: 1,
        completedDays: [],
        completedTaskIds: [],
        visitedTaskIds: [],
        completedDayDates: {},
        lastCompletedDayDate: null,
        dayUnlockedAt: { 1: ts },
        paceMode: 'normal',
        targetExamDate: null,
        lastUpdatedAt: null,
      };
      const plan = getDailyStudyPlan(variantId, existing.paceMode ?? 'normal');
      const clamped = Math.min(plan.totalDays, Math.max(1, Math.round(dayNumber)));
      const maxUnlockedDay = Math.min(plan.totalDays, Math.max(1, existing.activeDay));
      const safeDay = Math.min(clamped, maxUnlockedDay);
      return {
        ...prev,
        dailyPlanProgress: {
          ...(prev.dailyPlanProgress ?? {}),
          [variantId]: {
            ...existing,
            activeDay: safeDay,
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const completeDailyDayAndAdvance = (
    variantId: ExamVariantId,
    dayNumber: number,
    taskIdsToMarkDone: string[] = []
  ) => {
    const ts = Date.now();
    const todayStr = getTodayDateStr(ts);
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing: DailyPlanUserProgress = prev.dailyPlanProgress?.[variantId] ?? {
        activeDay: 1,
        completedDays: [],
        completedTaskIds: [],
        visitedTaskIds: [],
        completedDayDates: {},
        lastCompletedDayDate: null,
        dayUnlockedAt: { 1: ts },
        paceMode: 'normal',
        targetExamDate: null,
        lastUpdatedAt: null,
      };
      const plan = getDailyStudyPlan(variantId, existing.paceMode ?? 'normal');
      const clampedDay = Math.min(plan.totalDays, Math.max(1, Math.round(dayNumber)));
      const nextDay = Math.min(plan.totalDays, clampedDay + 1);
      const completedDays = Array.from(new Set([...existing.completedDays, clampedDay])).sort(
        (a, b) => a - b
      );
      const completedTaskIds = Array.from(
        new Set([...existing.completedTaskIds, ...taskIdsToMarkDone])
      );
      const visitedTaskIds = Array.from(
        new Set([...(existing.visitedTaskIds ?? []), ...taskIdsToMarkDone])
      );
      const completedDayDates: Record<number, string> = {
        ...(existing.completedDayDates ?? {}),
        [clampedDay]: todayStr,
      };
      const dayUnlockedAt: Record<number, number> = {
        ...(existing.dayUnlockedAt ?? { 1: ts }),
        [nextDay]: existing.dayUnlockedAt?.[nextDay] ?? ts,
      };
      const isExtraCatchUpDay = existing.lastCompletedDayDate === todayStr;
      const prevExtraMap = existing.extraDaysCompletedByDate ?? {};
      const nextExtraMap = isExtraCatchUpDay
        ? { ...prevExtraMap, [todayStr]: (prevExtraMap[todayStr] ?? 0) + 1 }
        : prevExtraMap;
      const activity = updateHistoryAndStreak(prev, 1, 1, 0, ts, 0, 15);
      return {
        ...prev,
        ...activity,
        dailyPlanProgress: {
          ...(prev.dailyPlanProgress ?? {}),
          [variantId]: {
            ...existing,
            activeDay: Math.max(existing.activeDay, nextDay),
            completedDays,
            completedTaskIds,
            visitedTaskIds,
            completedDayDates,
            lastCompletedDayDate: todayStr,
            lastActiveDate: todayStr,
            catchUpModeEnabled: false,
            extraDaysCompletedByDate: nextExtraMap,
            dayUnlockedAt,
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const skipDailyPhasesUpTo = (
    variantId: ExamVariantId,
    targetPhaseNumber: number,
    targetStartDay: number
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing: DailyPlanUserProgress = prev.dailyPlanProgress?.[variantId] ?? {
        activeDay: 1,
        completedDays: [],
        completedTaskIds: [],
        visitedTaskIds: [],
        completedDayDates: {},
        lastCompletedDayDate: null,
        dayUnlockedAt: { 1: ts },
        paceMode: 'normal',
        targetExamDate: null,
        skippedPhaseNumbers: [],
        lastUpdatedAt: null,
      };
      const plan = getDailyStudyPlan(variantId, existing.paceMode ?? 'normal');
      const safeStart = Math.min(plan.totalDays, Math.max(1, Math.round(targetStartDay)));
      const skippedDays: number[] = [];
      const nextCompletedDayDates: Record<number, string> = {
        ...(existing.completedDayDates ?? {}),
      };
      for (let d = 1; d < safeStart; d += 1) {
        skippedDays.push(d);
        if (!nextCompletedDayDates[d]) {
          nextCompletedDayDates[d] = 'placement-skip';
        }
      }
      const completedDays = Array.from(
        new Set([...existing.completedDays, ...skippedDays])
      ).sort((a, b) => a - b);
      const skippedPhasesToAdd: number[] = [];
      for (let p = 0; p < targetPhaseNumber; p += 1) {
        skippedPhasesToAdd.push(p);
      }
      const skippedPhaseNumbers = Array.from(
        new Set([...(existing.skippedPhaseNumbers ?? []), ...skippedPhasesToAdd])
      ).sort((a, b) => a - b);

      return {
        ...prev,
        dailyPlanProgress: {
          ...(prev.dailyPlanProgress ?? {}),
          [variantId]: {
            ...existing,
            activeDay: Math.max(existing.activeDay, safeStart),
            completedDays,
            completedDayDates: nextCompletedDayDates,
            // Do not force wait-until-tomorrow after a verified placement skip!
            lastCompletedDayDate:
              existing.lastCompletedDayDate === getTodayDateStr(ts)
                ? existing.lastCompletedDayDate
                : 'placement-skip',
            dayUnlockedAt: {
              ...(existing.dayUnlockedAt ?? { 1: ts }),
              [safeStart]: ts,
            },
            skippedPhaseNumbers,
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const openScriptBootcamp = (language: SupportedLanguageId, unitId?: string) => {
    setScriptBootcampLaunchIntent({ language, unitId });
    if (language !== activeLanguage) {
      setActiveLanguage(language, 'script-bootcamp');
    } else {
      setActiveView('script-bootcamp');
    }
  };

  const clearScriptBootcampLaunchIntent = () => {
    setScriptBootcampLaunchIntent(null);
  };

  const recordScriptBootcampScore = (
    unitId: string,
    pct: number,
    passMinPct: number
  ) => {
    const ts = Date.now();
    const clampedPct = Math.max(0, Math.min(100, Math.round(pct)));
    const passed = clampedPct >= passMinPct;
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing: ScriptBootcampProgress = prev.scriptBootcampProgress?.[unitId] ?? {
        unitId,
        bestScorePct: null,
        attempts: 0,
        completedAt: null,
        lastUpdatedAt: ts,
      };
      const bestScorePct =
        existing.bestScorePct === null
          ? clampedPct
          : Math.max(existing.bestScorePct, clampedPct);
      const activity = updateHistoryAndStreak(prev, 1, passed ? 1 : 0, passed ? 0 : 1, ts, 0, 12);
      return {
        ...prev,
        ...activity,
        scriptBootcampProgress: {
          ...(prev.scriptBootcampProgress ?? {}),
          [unitId]: {
            ...existing,
            bestScorePct,
            attempts: existing.attempts + 1,
            completedAt: passed ? existing.completedAt ?? ts : existing.completedAt,
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const toggleSavedGlossaryWord = (entry: GlossaryEntry) => {
    const ts = Date.now();
    const wordId = `${entry.language}:${entry.term.trim().toLowerCase()}`;
    setState((prev) => {
      if (!prev) return prev;
      const list = prev.savedGlossaryWords ?? [];
      const exists = list.some((w) => w.id === wordId);
      const nextList: SavedGlossaryWord[] = exists
        ? list.filter((w) => w.id !== wordId)
        : [
            {
              id: wordId,
              language: entry.language,
              term: entry.term,
              reading: entry.reading,
              meaningId: entry.meaningId,
              rootOrBreakdown: entry.rootOrBreakdown,
              savedAt: ts,
            },
            ...list,
          ].slice(0, 300);
      return {
        ...prev,
        savedGlossaryWords: nextList,
      };
    });
  };

  const resolveViewForSkillTopic = (
    language: SupportedLanguageId,
    skill: SkillTopicDomain
  ): ActiveView => {
    if (skill === 'studio') return 'lang-studio';
    if (language === 'ja') {
      if (skill === 'reading') return 'reading';
      if (skill === 'listening') return 'listening';
      if (skill === 'grammar') return 'grammar';
      return 'kana-vocab';
    }
    if (skill === 'reading') return 'lang-reading';
    if (skill === 'listening') return 'lang-listening';
    if (skill === 'grammar') return 'lang-grammar';
    return 'lang-vocab';
  };

  const openSkillTopic = (topicId: string, initialStage?: TopicLessonStageId) => {
    const topic = getSkillTopicById(topicId);
    if (!topic) return;
    const targetView = resolveViewForSkillTopic(topic.language, topic.skill);
    setSkillTopicLaunchIntent({
      language: topic.language,
      skill: topic.skill,
      topicId: topic.id,
      initialStage,
    });
    if (topic.language !== activeLanguage) {
      setActiveLanguage(topic.language, targetView);
    } else {
      setActiveView(targetView);
    }
  };

  const clearSkillTopicLaunchIntent = () => {
    setSkillTopicLaunchIntent(null);
  };

  const recordTopicStageVisited = (topicId: string, stage: TopicLessonStageId) => {
    const ts = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const existing: TopicMasteryProgress = prev.topicMasteryProgress?.[topicId] ?? {
        topicId,
        visitedStages: [],
        comprehensionCheckPassed: false,
        lessonCompletedAt: null,
        practiceAttempts: 0,
        bestPracticePct: null,
        lastPracticePct: null,
        masteredAt: null,
        lastUpdatedAt: ts,
      };
      if (existing.visitedStages.includes(stage)) return prev;
      return {
        ...prev,
        topicMasteryProgress: {
          ...(prev.topicMasteryProgress ?? {}),
          [topicId]: {
            ...existing,
            visitedStages: [...existing.visitedStages, stage],
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const completeTopicLesson = (topicId: string) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing: TopicMasteryProgress = prev.topicMasteryProgress?.[topicId] ?? {
        topicId,
        visitedStages: [],
        comprehensionCheckPassed: false,
        lessonCompletedAt: null,
        practiceAttempts: 0,
        bestPracticePct: null,
        lastPracticePct: null,
        masteredAt: null,
        lastUpdatedAt: ts,
      };
      const visitedStages = Array.from(
        new Set<TopicLessonStageId>([
          ...existing.visitedStages,
          'concept',
          'example',
          'tips',
        ])
      );
      const activity = updateHistoryAndStreak(prev, 1, 1, 0, ts, 0, 10);
      return {
        ...prev,
        ...activity,
        topicMasteryProgress: {
          ...(prev.topicMasteryProgress ?? {}),
          [topicId]: {
            ...existing,
            visitedStages,
            comprehensionCheckPassed: true,
            lessonCompletedAt: existing.lessonCompletedAt ?? ts,
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const recordTopicPracticeScore = (
    topicId: string,
    pct: number,
    passMinPct: number
  ) => {
    const ts = Date.now();
    const clampedPct = Math.max(0, Math.min(100, Math.round(pct)));
    const passed = clampedPct >= passMinPct;
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing: TopicMasteryProgress = prev.topicMasteryProgress?.[topicId] ?? {
        topicId,
        visitedStages: ['concept', 'example', 'tips', 'practice'],
        comprehensionCheckPassed: true,
        lessonCompletedAt: ts,
        practiceAttempts: 0,
        bestPracticePct: null,
        lastPracticePct: null,
        masteredAt: null,
        lastUpdatedAt: ts,
      };
      const bestPracticePct =
        existing.bestPracticePct === null
          ? clampedPct
          : Math.max(existing.bestPracticePct, clampedPct);
      const visitedStages = Array.from(
        new Set<TopicLessonStageId>([...existing.visitedStages, 'practice'])
      );
      const activity = updateHistoryAndStreak(prev, 1, passed ? 1 : 0, passed ? 0 : 1, ts, 0, 15);
      return {
        ...prev,
        ...activity,
        topicMasteryProgress: {
          ...(prev.topicMasteryProgress ?? {}),
          [topicId]: {
            ...existing,
            visitedStages,
            comprehensionCheckPassed: true,
            lessonCompletedAt: existing.lessonCompletedAt ?? ts,
            practiceAttempts: existing.practiceAttempts + 1,
            bestPracticePct,
            lastPracticePct: clampedPct,
            masteredAt: passed ? existing.masteredAt ?? ts : existing.masteredAt,
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const openTopicDrill = (intent?: TopicDrillLaunchIntent) => {
    if (intent?.language && activeLanguage !== 'all' && activeLanguage !== intent.language) {
      setActiveLanguage(intent.language);
    }
    setTopicDrillLaunchIntent(intent ?? null);
    setActiveView('topic-drill');
  };

  const clearTopicDrillLaunchIntent = () => {
    setTopicDrillLaunchIntent(null);
  };

  const updateDailyPlanPrefs = (
    variantId: ExamVariantId,
    prefs: Partial<
      Pick<
        DailyPlanUserProgress,
        | 'paceMode'
        | 'targetExamDate'
        | 'catchUpModeEnabled'
        | 'dismissedRedistributionDate'
        | 'lastActiveDate'
        | 'lastRedistribution'
      >
    >
  ) => {
    const ts = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const existing: DailyPlanUserProgress = prev.dailyPlanProgress?.[variantId] ?? {
        activeDay: 1,
        completedDays: [],
        completedTaskIds: [],
        paceMode: 'normal',
        targetExamDate: null,
        lastUpdatedAt: null,
      };
      const nextPace: DailyPaceMode = prefs.paceMode ?? existing.paceMode ?? 'normal';
      const nextPlan = getDailyStudyPlan(variantId, nextPace);
      const clampedActiveDay = Math.min(nextPlan.totalDays, Math.max(1, existing.activeDay));
      return {
        ...prev,
        dailyPlanProgress: {
          ...(prev.dailyPlanProgress ?? {}),
          [variantId]: {
            ...existing,
            ...prefs,
            paceMode: nextPace,
            activeDay: clampedActiveDay,
            lastUpdatedAt: ts,
          },
        },
      };
    });
  };

  const openVocabSession = (
    lang: SupportedLanguageId,
    mode: 'mixed' | 'review' | 'lesson',
    targetDue?: number,
    targetNew?: number
  ) => {
    setVocabSessionLaunchIntent({ lang, mode, targetDue, targetNew, ts: Date.now() });
    if (lang === 'ja') {
      const targetView: ActiveView = mode === 'lesson' ? 'lesson' : 'review';
      if (activeLanguage !== 'ja') {
        setActiveLanguage('ja', targetView);
      } else {
        setActiveView(targetView);
      }
    } else {
      if (activeLanguage !== lang) {
        setActiveLanguage(lang, 'lang-vocab');
      } else {
        setActiveView('lang-vocab');
      }
    }
  };

  const clearVocabSessionLaunchIntent = () => {
    setVocabSessionLaunchIntent(null);
  };

  const openSentenceLab = (lang: SupportedLanguageId, unitId?: string) => {
    setSentenceLabLaunchIntent({ lang, unitId, ts: Date.now() });
    if (activeLanguage !== lang) {
      setActiveLanguage(lang, 'sentence-lab');
    } else {
      setActiveView('sentence-lab');
    }
  };

  const clearSentenceLabLaunchIntent = () => {
    setSentenceLabLaunchIntent(null);
  };

  const recordFoundationGrammarProgress = (payload: {
    unitId: string;
    lang: SupportedLanguageId;
    mode?: 'concept' | 'assemble' | 'fill' | 'fix';
    scorePct?: number;
  }) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const existing: FoundationGrammarProgress = prev.foundationGrammarProgress?.[payload.unitId] ?? {
        unitId: payload.unitId,
        lang: payload.lang,
        conceptStudied: false,
        assembleBestPct: 0,
        fillBlankBestPct: 0,
        spotFixBestPct: 0,
        overallBestPct: 0,
        attempts: 0,
        passed: false,
        lastPracticedAt: ts,
      };
      const pct = payload.scorePct !== undefined ? Math.max(0, Math.min(100, Math.round(payload.scorePct))) : undefined;
      const conceptStudied = existing.conceptStudied || payload.mode === 'concept';
      const assembleBestPct =
        payload.mode === 'assemble' && pct !== undefined
          ? Math.max(existing.assembleBestPct, pct)
          : existing.assembleBestPct;
      const fillBlankBestPct =
        payload.mode === 'fill' && pct !== undefined
          ? Math.max(existing.fillBlankBestPct, pct)
          : existing.fillBlankBestPct;
      const spotFixBestPct =
        payload.mode === 'fix' && pct !== undefined
          ? Math.max(existing.spotFixBestPct, pct)
          : existing.spotFixBestPct;
      const scores = [assembleBestPct, fillBlankBestPct, spotFixBestPct].filter((s) => s > 0);
      const overallBestPct = Math.max(
        existing.overallBestPct,
        scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
        pct ?? 0
      );
      const next: FoundationGrammarProgress = {
        ...existing,
        conceptStudied,
        assembleBestPct,
        fillBlankBestPct,
        spotFixBestPct,
        overallBestPct,
        attempts: existing.attempts + (payload.mode && payload.mode !== 'concept' ? 1 : 0),
        passed: existing.passed || overallBestPct >= 75,
        lastPracticedAt: ts,
      };
      return {
        ...prev,
        foundationGrammarProgress: {
          ...(prev.foundationGrammarProgress ?? {}),
          [payload.unitId]: next,
        },
      };
    });
  };

  const saveExamStudyPlan = (plan: ExamStudyPlan) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        examStudyPlans: {
          ...(prev.examStudyPlans ?? {}),
          [plan.language]: {
            ...plan,
            updatedAt: ts,
            createdAt: prev.examStudyPlans?.[plan.language]?.createdAt ?? ts,
          },
        },
      };
    });
  };

  const recordDiagnosticAttempt = (
    attempt: DiagnosticAttemptRecord,
    itemOutcomes: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const diagnosticHistory = [attempt, ...(prev.diagnosticHistory ?? [])].slice(0, 60);
      const { examComponentStats, examWrongQuestionIds } = applyComponentOutcomes(
        prev,
        attempt.variantId,
        attempt.language,
        ts,
        itemOutcomes
      );
      const activity = updateHistoryAndStreak(
        prev,
        attempt.totalQuestions,
        attempt.totalCorrect,
        0,
        ts,
        Math.max(1, Math.round(((attempt.avgTimePerQuestionSec * attempt.totalQuestions) / 60) * 10) / 10),
        0
      );
      return {
        ...prev,
        ...activity,
        diagnosticHistory,
        examComponentStats,
        examWrongQuestionIds,
      };
    });
  };

  const recordActiveLabSession = (
    session: ActiveLabSessionRecord,
    itemOutcomes?: {
      questionId: string;
      sectionId: string;
      sectionTitle: string;
      subTypeId: string;
      subTypeLabel: string;
      correct: boolean;
      timeSec?: number;
    }[]
  ) => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const activeLabHistory = [session, ...(prev.activeLabHistory ?? [])].slice(0, 100);
      const activity = updateHistoryAndStreak(
        prev,
        session.total,
        session.correct,
        0,
        ts,
        Math.max(1, Math.round((session.elapsedSec / 60) * 10) / 10),
        0
      );
      if (itemOutcomes && itemOutcomes.length > 0) {
        const { examComponentStats, examWrongQuestionIds } = applyComponentOutcomes(
          prev,
          session.variantId,
          session.language,
          ts,
          itemOutcomes
        );
        return {
          ...prev,
          ...activity,
          activeLabHistory,
          examComponentStats,
          examWrongQuestionIds,
        };
      }
      return {
        ...prev,
        ...activity,
        activeLabHistory,
      };
    });
  };

  const toggleDailyMissionDone = (date: string, missionId: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const prevRec = prev.dailyMissionProgress?.[date];
      const existing = prevRec?.completedIds ?? [];
      const exists = existing.includes(missionId);
      const nextIds = exists
        ? existing.filter((id) => id !== missionId)
        : [...existing, missionId];
      // Keep only the most recent 21 days of mission records
      const nextMap: Record<string, DailyMissionRecord> = {
        ...(prev.dailyMissionProgress ?? {}),
        [date]: { date, completedIds: nextIds },
      };
      const sortedDates = Object.keys(nextMap).sort().slice(-21);
      const trimmed: Record<string, DailyMissionRecord> = {};
      for (const d of sortedDates) trimmed[d] = nextMap[d];
      return {
        ...prev,
        dailyMissionProgress: trimmed,
      };
    });
  };

  // Deduplicate & append AI-generated questions into the permanent user bank (max 300/lang)
  const mergeAiQuestionsIntoBank = (
    existing: AiGeneratedQuestionItem[] | undefined,
    incoming: AiGeneratedQuestionItem[]
  ): { merged: AiGeneratedQuestionItem[]; addedCount: number } => {
    const prevList = existing ?? [];
    const seenPrompts = new Set(
      prevList.map((q) => `${q.language}:${q.prompt.trim().toLowerCase()}`)
    );
    const uniqueNew: AiGeneratedQuestionItem[] = [];
    for (const q of incoming) {
      const key = `${q.language}:${q.prompt.trim().toLowerCase()}`;
      if (seenPrompts.has(key)) continue;
      seenPrompts.add(key);
      uniqueNew.push(q);
    }
    if (uniqueNew.length === 0) {
      return { merged: prevList, addedCount: 0 };
    }
    const combined = [...uniqueNew, ...prevList];
    // Cap per topic to 40 most recent items and per language to 400 to keep storage & cloud sync lightweight
    const countsByLang: Record<string, number> = {};
    const countsByTopic: Record<string, number> = {};
    const capped = combined.filter((q) => {
      if (q.drillTopicKey) {
        countsByTopic[q.drillTopicKey] = (countsByTopic[q.drillTopicKey] ?? 0) + 1;
        if (countsByTopic[q.drillTopicKey] > 40) return false;
      }
      countsByLang[q.language] = (countsByLang[q.language] ?? 0) + 1;
      return countsByLang[q.language] <= 400;
    });
    return { merged: capped, addedCount: uniqueNew.length };
  };

  const addAiQuestionsToBank = (items: AiGeneratedQuestionItem[]): number => {
    if (!items || items.length === 0) return 0;
    let added = 0;
    setState((prev) => {
      if (!prev) return prev;
      const { merged, addedCount } = mergeAiQuestionsIntoBank(prev.aiQuestionBank, items);
      added = addedCount;
      if (addedCount === 0) return prev;
      return {
        ...prev,
        aiQuestionBank: merged,
      };
    });
    return added || items.length;
  };

  const pruneQuestionFromWrongLists = (
    progressMap: Record<string, TopicDrillProgressRecord> | undefined,
    questionId: string
  ): Record<string, TopicDrillProgressRecord> | undefined => {
    if (!progressMap) return progressMap;
    let changed = false;
    const nextMap: Record<string, TopicDrillProgressRecord> = {};
    for (const [key, rec] of Object.entries(progressMap)) {
      if (rec.wrongQuestionIds && rec.wrongQuestionIds.includes(questionId)) {
        changed = true;
        nextMap[key] = {
          ...rec,
          wrongQuestionIds: rec.wrongQuestionIds.filter((id) => id !== questionId),
        };
      } else {
        nextMap[key] = rec;
      }
    }
    return changed ? nextMap : progressMap;
  };

  const updateAiQuestionInBank = (
    questionId: string,
    patch: Partial<AiGeneratedQuestionItem>
  ) => {
    setState((prev) => {
      if (!prev) return prev;
      const bank = prev.aiQuestionBank ?? [];
      const found = bank.some((q) => q.id === questionId);
      const nextBank = found
        ? bank.map((q) => (q.id === questionId ? { ...q, ...patch } : q))
        : bank;
      const nextDrillProgress = pruneQuestionFromWrongLists(prev.topicDrillProgress, questionId);
      if (!found && nextDrillProgress === prev.topicDrillProgress) return prev;
      return {
        ...prev,
        aiQuestionBank: nextBank,
        topicDrillProgress: nextDrillProgress,
      };
    });
  };

  const removeAiQuestionFromBank = (questionId: string) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        aiQuestionBank: (prev.aiQuestionBank ?? []).filter((q) => q.id !== questionId),
        topicDrillProgress: pruneQuestionFromWrongLists(prev.topicDrillProgress, questionId),
      };
    });
  };

  const clearAiQuestionBankForVariant = (variantId: ExamVariantId) => {
    setState((prev) => {
      if (!prev || !prev.aiQuestionBank) return prev;
      return {
        ...prev,
        aiQuestionBank: prev.aiQuestionBank.filter((q) => q.variantId !== variantId),
      };
    });
  };

  const clearAiQuestionBankForTopic = (drillTopicKey: string) => {
    setState((prev) => {
      if (!prev || !prev.aiQuestionBank) return prev;
      return {
        ...prev,
        aiQuestionBank: prev.aiQuestionBank.filter((q) => q.drillTopicKey !== drillTopicKey),
      };
    });
  };

  const recordTopicDrillSession = (payload: {
    drillTopicKey: string;
    variantId: ExamVariantId;
    sectionId: string;
    sectionTitle: string;
    subTypeId: string;
    subTypeLabel: string;
    outcomes: { questionId: string; correct: boolean; elapsedSec: number }[];
    newlyGeneratedItems?: AiGeneratedQuestionItem[];
  }) => {
    const ts = Date.now();
    const {
      drillTopicKey,
      variantId,
      sectionId,
      sectionTitle,
      subTypeId,
      subTypeLabel,
      outcomes,
      newlyGeneratedItems = [],
    } = payload;
    if (outcomes.length === 0) return;
    const correctCount = outcomes.filter((o) => o.correct).length;
    const scorePct = Math.round((correctCount / outcomes.length) * 100);
    const totalSec = outcomes.reduce((acc, o) => acc + Math.max(1, o.elapsedSec), 0);
    const sessionAvgSec = Math.round(totalSec / outcomes.length);

    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const { merged: bankWithNew } =
        newlyGeneratedItems.length > 0
          ? mergeAiQuestionsIntoBank(prev.aiQuestionBank, newlyGeneratedItems)
          : { merged: prev.aiQuestionBank ?? [] };

      const outcomeByQid = new Map(outcomes.map((o) => [o.questionId, o]));
      const updatedBank = bankWithNew.map((q) => {
        const out = outcomeByQid.get(q.id);
        if (!out) return q;
        return {
          ...q,
          timesPracticed: (q.timesPracticed ?? 0) + 1,
          timesCorrect: (q.timesCorrect ?? 0) + (out.correct ? 1 : 0),
        };
      });

      const prevRec = prev.topicDrillProgress?.[drillTopicKey];
      const nextWrongSet = new Set<string>(prevRec?.wrongQuestionIds ?? []);
      for (const o of outcomes) {
        if (o.correct) nextWrongSet.delete(o.questionId);
        else nextWrongSet.add(o.questionId);
      }

      const prevAnswered = prevRec?.totalAnswered ?? 0;
      const nextAnswered = prevAnswered + outcomes.length;
      const nextCorrect = (prevRec?.totalCorrect ?? 0) + correctCount;
      const nextAvgSec =
        prevRec?.avgSecPerQuestion && prevAnswered > 0
          ? Math.round(
              (prevRec.avgSecPerQuestion * prevAnswered + totalSec) / Math.max(1, nextAnswered)
            )
          : sessionAvgSec;
      const nextBestPct =
        prevRec?.bestScorePct === null || prevRec?.bestScorePct === undefined
          ? scorePct
          : Math.max(prevRec.bestScorePct, scorePct);
      const achievedMastery = scorePct >= 80 && outcomes.length >= 5;

      const nextTopicDrillProgress: Record<string, TopicDrillProgressRecord> = {
        ...(prev.topicDrillProgress ?? {}),
        [drillTopicKey]: {
          drillTopicKey,
          attempts: (prevRec?.attempts ?? 0) + 1,
          totalAnswered: nextAnswered,
          totalCorrect: nextCorrect,
          bestScorePct: nextBestPct,
          lastScorePct: scorePct,
          avgSecPerQuestion: nextAvgSec,
          wrongQuestionIds: Array.from(nextWrongSet).slice(-40),
          masteredAt: achievedMastery ? prevRec?.masteredAt ?? ts : prevRec?.masteredAt ?? null,
          lastDrilledAt: ts,
        },
      };

      // Also sync examComponentStats so Weakness Analytics reflects topic drilling
      const compLanguage: SupportedLanguageId = variantId.startsWith('jlpt')
        ? 'ja'
        : variantId === 'toafl'
        ? 'ar'
        : variantId.startsWith('topik')
        ? 'ko'
        : 'en';
      const compKey = `${variantId}::${subTypeId}`;
      const prevComp = prev.examComponentStats?.[compKey];
      const compAttempts = (prevComp?.attempts ?? 0) + outcomes.length;
      const compCorrect = (prevComp?.correct ?? 0) + correctCount;
      const nextRecentOutcomes = [
        ...(prevComp?.recentOutcomes ?? []),
        ...outcomes.map((o) => o.correct),
      ].slice(-20);
      const nextExamComponentStats: Record<string, ComponentMasteryStat> = {
        ...(prev.examComponentStats ?? {}),
        [compKey]: {
          key: compKey,
          variantId,
          language: compLanguage,
          sectionId,
          sectionTitle,
          subTypeId,
          subTypeLabel,
          attempts: compAttempts,
          correct: compCorrect,
          totalTimeSec: (prevComp?.totalTimeSec ?? 0) + totalSec,
          recentOutcomes: nextRecentOutcomes,
          lastPracticedAt: ts,
        },
      };

      const activity = updateHistoryAndStreak(
        prev,
        outcomes.length,
        correctCount,
        outcomes.length - correctCount,
        ts,
        0,
        15
      );

      return {
        ...prev,
        ...activity,
        aiQuestionBank: updatedBank,
        topicDrillProgress: nextTopicDrillProgress,
        examComponentStats: nextExamComponentStats,
      };
    });
  };

  const recordAdaptivePlacement = (
    record: AdaptivePlacementRecord,
    newAiQuestions: AiGeneratedQuestionItem[] = []
  ) => {
    const ts = record.completedAt || Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const { merged } =
        newAiQuestions.length > 0
          ? mergeAiQuestionsIntoBank(prev.aiQuestionBank, newAiQuestions)
          : { merged: prev.aiQuestionBank ?? [] };

      const nextPlacements = [record, ...(prev.adaptivePlacementHistory ?? [])].slice(0, 40);
      const interimState: UserState = {
        ...prev,
        adaptivePlacementHistory: nextPlacements,
        aiQuestionBank: merged,
      };
      const liveReport = dataset
        ? computeLiveProficiencyReport({
            state: interimState,
            dataset,
            language: record.language,
            nowTs: ts,
          })
        : null;
      const nextProficiencyHistory = liveReport
        ? {
            ...(prev.proficiencyHistory ?? {}),
            [record.language]: upsertProficiencySnapshot(
              prev.proficiencyHistory?.[record.language],
              buildProficiencySnapshot(liveReport, 'adaptive-placement', ts)
            ),
          }
        : prev.proficiencyHistory;

      return {
        ...interimState,
        proficiencyHistory: nextProficiencyHistory,
      };
    });
  };

  const updateAiTutorHistory = (messages: AiSavedChatMessage[]) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            aiTutorHistory: messages.slice(-40),
          }
        : prev
    );
  };

  const updateSettings = (partial: Partial<UserSettings>) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              ...partial,
            },
          }
        : prev
    );
  };

  const changeSrsMode = (
    mode: SrsMode
  ): {
    newlyUnlockedCount: number;
    rescheduledCount: number;
    leveledUpTo: number | null;
  } => {
    const ts = Date.now();
    setNow(ts);
    const preview = rescheduleStateForSrsMode(state, dataset, mode, ts);
    setState((prev) =>
      prev ? rescheduleStateForSrsMode(prev, dataset, mode, ts).nextState : prev
    );
    return {
      newlyUnlockedCount: preview.newlyUnlockedIds.length,
      rescheduledCount: preview.rescheduledCount,
      leveledUpTo: preview.leveledUpTo,
    };
  };

  const advanceNextLevelEarly = (): { ok: boolean; newLevel?: number } => {
    const ts = Date.now();
    setNow(ts);
    const preview = advanceToNextLevelIfEligible(state, dataset, ts);
    if (!preview.ok) return { ok: false };
    setState((prev) =>
      prev ? advanceToNextLevelIfEligible(prev, dataset, ts).nextState : prev
    );
    return { ok: true, newLevel: preview.newLevel };
  };

  const toggleVacationMode = () => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      if (!prev.settings.vacationMode) {
        return {
          ...prev,
          settings: {
            ...prev.settings,
            vacationMode: true,
            vacationStartedAt: ts,
          },
        };
      }
      const pausedDuration = prev.settings.vacationStartedAt
        ? Math.max(0, ts - prev.settings.vacationStartedAt)
        : 0;
      const progress = { ...prev.progress };
      for (const [id, p] of Object.entries(progress)) {
        if (p.nextReviewAt !== null) {
          progress[id] = {
            ...p,
            nextReviewAt: p.nextReviewAt + pausedDuration,
          };
        }
      }
      const grammarProgress = prev.grammarProgress
        ? { ...prev.grammarProgress }
        : undefined;
      if (grammarProgress) {
        for (const [id, p] of Object.entries(grammarProgress)) {
          if (p.nextReviewAt !== null) {
            grammarProgress[id] = {
              ...p,
              nextReviewAt: p.nextReviewAt + pausedDuration,
            };
          }
        }
      }
      const kanaVocabProgress = prev.kanaVocabProgress
        ? { ...prev.kanaVocabProgress }
        : undefined;
      if (kanaVocabProgress) {
        for (const [id, p] of Object.entries(kanaVocabProgress)) {
          if (p.nextReviewAt !== null) {
            kanaVocabProgress[id] = {
              ...p,
              nextReviewAt: p.nextReviewAt + pausedDuration,
            };
          }
        }
      }
      const langSrsProgress = prev.langSrsProgress
        ? { ...prev.langSrsProgress }
        : undefined;
      if (langSrsProgress) {
        for (const [id, p] of Object.entries(langSrsProgress)) {
          if (p.nextReviewAt !== null) {
            langSrsProgress[id] = {
              ...p,
              nextReviewAt: p.nextReviewAt + pausedDuration,
            };
          }
        }
      }
      return {
        ...prev,
        progress,
        grammarProgress,
        kanaVocabProgress,
        langSrsProgress,
        settings: {
          ...prev.settings,
          vacationMode: false,
          vacationStartedAt: null,
        },
      };
    });
  };

  const fastForwardTime = (hours: number) => {
    const shiftMs = hours * 60 * 60 * 1000;
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const progress = { ...prev.progress };
      for (const [id, p] of Object.entries(progress)) {
        if (p.nextReviewAt !== null) {
          progress[id] = {
            ...p,
            nextReviewAt: p.nextReviewAt - shiftMs,
          };
        }
      }
      const grammarProgress = prev.grammarProgress
        ? { ...prev.grammarProgress }
        : undefined;
      if (grammarProgress) {
        for (const [id, p] of Object.entries(grammarProgress)) {
          if (p.nextReviewAt !== null) {
            grammarProgress[id] = {
              ...p,
              nextReviewAt: p.nextReviewAt - shiftMs,
            };
          }
        }
      }
      const kanaVocabProgress = prev.kanaVocabProgress
        ? { ...prev.kanaVocabProgress }
        : undefined;
      if (kanaVocabProgress) {
        for (const [id, p] of Object.entries(kanaVocabProgress)) {
          if (p.nextReviewAt !== null) {
            kanaVocabProgress[id] = {
              ...p,
              nextReviewAt: p.nextReviewAt - shiftMs,
            };
          }
        }
      }
      const langSrsProgress = prev.langSrsProgress
        ? { ...prev.langSrsProgress }
        : undefined;
      if (langSrsProgress) {
        for (const [id, p] of Object.entries(langSrsProgress)) {
          if (p.nextReviewAt !== null) {
            langSrsProgress[id] = {
              ...p,
              nextReviewAt: p.nextReviewAt - shiftMs,
            };
          }
        }
      }
      return { ...prev, progress, grammarProgress, kanaVocabProgress, langSrsProgress };
    });
  };

  const forceAllReviewsDue = () => {
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const progress = { ...prev.progress };
      for (const [id, p] of Object.entries(progress)) {
        if (p.srsStage !== null && p.srsStage >= 1 && p.srsStage <= 8) {
          progress[id] = {
            ...p,
            nextReviewAt: ts - 60000,
          };
        }
      }
      const grammarProgress = prev.grammarProgress
        ? { ...prev.grammarProgress }
        : undefined;
      if (grammarProgress) {
        for (const [id, p] of Object.entries(grammarProgress)) {
          if (p.srsStage >= 1 && p.srsStage <= 8) {
            grammarProgress[id] = {
              ...p,
              nextReviewAt: ts - 60000,
            };
          }
        }
      }
      const kanaVocabProgress = prev.kanaVocabProgress
        ? { ...prev.kanaVocabProgress }
        : undefined;
      if (kanaVocabProgress) {
        for (const [id, p] of Object.entries(kanaVocabProgress)) {
          if (p.srsStage >= 1 && p.srsStage <= 8) {
            kanaVocabProgress[id] = {
              ...p,
              nextReviewAt: ts - 60000,
            };
          }
        }
      }
      const langSrsProgress = prev.langSrsProgress
        ? { ...prev.langSrsProgress }
        : undefined;
      if (langSrsProgress) {
        for (const [id, p] of Object.entries(langSrsProgress)) {
          if (p.srsStage >= 1 && p.srsStage <= 8) {
            langSrsProgress[id] = {
              ...p,
              nextReviewAt: ts - 60000,
            };
          }
        }
      }
      return { ...prev, progress, grammarProgress, kanaVocabProgress, langSrsProgress };
    });
  };

  const jumpToLevel = (targetLevel: number) => {
    const clamped = Math.min(MAX_LEVEL, Math.max(1, Math.floor(targetLevel)));
    const ts = Date.now();
    setNow(ts);
    setState((prev) => {
      if (!prev) return prev;
      const mode = resolveSrsMode(prev.settings);
      const progress = { ...prev.progress };
      for (let lvl = 1; lvl < clamped; lvl++) {
        for (const item of dataset.byLevel[lvl] ?? []) {
          if (item.type === 'radical' || item.type === 'kanji') {
            const existing = progress[item.id] ?? createEmptyProgress(item.id);
            if ((existing.srsStage ?? -1) < 5) {
              progress[item.id] = {
                ...existing,
                srsStage: 5,
                unlockedAt: existing.unlockedAt ?? ts,
                startedAt: existing.startedAt ?? ts,
                nextReviewAt: calculateNextReviewAt(5, ts, mode),
              };
            }
          }
        }
      }
      const next: UserState = {
        ...prev,
        currentLevel: clamped,
        progress,
        levelUpNotification: null,
      };
      return reconcileUnlocksAndLevelUp(next, dataset, ts).nextState;
    });
  };

  const resetProgress = (mode: 'fresh' | 'starter') => {
    const ts = Date.now();
    setNow(ts);
    const next =
      mode === 'fresh'
        ? createFreshLevel1State(dataset, ts)
        : createStarterState(dataset, ts);
    setState({
      ...next,
      settings: {
        ...next.settings,
        darkMode: state.settings.darkMode,
        srsMode: resolveSrsMode(state.settings),
      },
    });
    setActiveView('dashboard');
  };

  const importStateJson = (jsonStr: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonStr) as UserState;
      if (!parsed || typeof parsed.currentLevel !== 'number' || !parsed.progress) {
        return { ok: false, error: 'Format file cadangan tidak valid.' };
      }
      const reconciled = !parsed.settings?.srsMode
        ? rescheduleStateForSrsMode(parsed, dataset, DEFAULT_SRS_MODE).nextState
        : reconcileUnlocksAndLevelUp(parsed, dataset).nextState;
      setState(reconciled);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Gagal membaca JSON. Pastikan isi file valid.' };
    }
  };

  const dismissLevelUpBanner = () => {
    setState((prev) => (prev ? { ...prev, levelUpNotification: null } : prev));
  };

  const openItemDetail = (itemId: string) => setSelectedItemId(itemId);
  const closeItemDetail = () => setSelectedItemId(null);

  const openAuthModal = () => {
    setAuthModalOpen(true);
  };
  const closeAuthModal = () => setAuthModalOpen(false);

  const startExtraStudy = (mode: ExtraStudyMode) => {
    setExtraStudyMode(mode);
    setActiveView('extra-study');
  };

  const mapAuthError = (msg: string): string => {
    const lower = msg.toLowerCase();
    if (lower.includes('invalid login credentials')) {
      return 'Email atau kata sandi tidak cocok.';
    }
    if (lower.includes('email not confirmed')) {
      return 'Email belum dikonfirmasi. Periksa kotak masuk emailmu atau matikan Confirm Email di Supabase.';
    }
    if (lower.includes('user already registered')) {
      return 'Email ini sudah terdaftar. Silakan masuk.';
    }
    if (lower.includes('password should be at least')) {
      return 'Kata sandi minimal 6 karakter.';
    }
    if (lower.includes('provider is not enabled')) {
      return 'Login Google belum diaktifkan di Supabase. Aktifkan provider Google di Supabase -> Authentication -> Providers.';
    }
    return msg;
  };

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; message?: string }> => {
    if (!supabase) {
      return { ok: false, message: 'Supabase belum dikonfigurasi pada environment.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.user) {
      return { ok: false, message: mapAuthError(error?.message ?? 'Gagal masuk.') };
    }

    const { profile, schemaMissing } = await fetchOrCreateUserProfile(
      data.user.id,
      data.user.email ?? email.trim()
    );
    setSchemaNeedsUpdate(schemaMissing);

    if (profile?.isSuspended) {
      await supabase.auth.signOut();
      return {
        ok: false,
        message: 'Akun ini sedang ditangguhkan oleh Admin. Hubungi pengelola untuk informasi lebih lanjut.',
      };
    }

    if (profile) {
      setUserProfile(profile);
    }
    setAuthModalOpen(false);
    return {
      ok: true,
      message:
        profile?.role === 'admin'
          ? 'Berhasil masuk sebagai Administrator.'
          : 'Berhasil masuk. Menarik progres cloud...',
    };
  };

  const signInWithGoogle = async (): Promise<{ ok: boolean; message?: string }> => {
    if (!supabase) {
      return { ok: false, message: 'Supabase belum dikonfigurasi pada environment.' };
    }

    if (Capacitor.isNativePlatform()) {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: NATIVE_OAUTH_REDIRECT_URL,
          skipBrowserRedirect: true,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (error || !data?.url) {
        return {
          ok: false,
          message: mapAuthError(error?.message || 'Gagal membuat tautan login Google.'),
        };
      }
      try {
        await Browser.open({ url: data.url, presentationStyle: 'popover' });
        return {
          ok: true,
          message: 'Selesaikan login Google — Anda akan otomatis kembali ke Leksika.',
        };
      } catch (err) {
        return {
          ok: false,
          message:
            err instanceof Error
              ? err.message
              : 'Gagal membuka jendela login Google di perangkat.',
        };
      }
    }

    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });
    if (error) {
      return { ok: false, message: mapAuthError(error.message) };
    }
    return { ok: true, message: 'Mengalihkan ke halaman login Google...' };
  };

  const signOutCloud = async () => {
    if (!supabase) return;
    // Flush any pending debounced cloud write BEFORE signing out so recent progress is never lost
    if (
      cloudUser &&
      cloudHydratedUserRef.current === cloudUser.id &&
      hasPendingCloudSaveRef.current &&
      stateRef.current
    ) {
      hasPendingCloudSaveRef.current = false;
      try {
        await saveCloudSrsState(cloudUser.id, stateRef.current);
      } catch {
        // Proceed with sign-out even if network is temporarily offline
      }
    }
    await supabase.auth.signOut();
    cloudHydratedUserRef.current = null;
    setCloudUser(null);
    setUserProfile(null);
    setLastCloudSyncAt(null);
    setCloudError(null);
    if (activeView === 'admin' || activeView === 'profile') {
      setActiveView('dashboard');
    }
  };

  const syncNow = async (): Promise<{ ok: boolean; message?: string }> => {
    if (!supabase || !cloudUser) {
      return { ok: false, message: 'Masuk terlebih dahulu untuk sinkronisasi cloud.' };
    }
    setCloudSyncing(true);
    setCloudError(null);
    try {
      // Pull & merge remote state first so clicking Sync on a fresh device NEVER overwrites cloud data
      const remoteState = await fetchCloudSrsState(cloudUser.id);
      let stateToSave = stateRef.current ?? state;
      if (remoteState) {
        const { merged } = mergeCloudAndLocalModules(remoteState, stateToSave);
        stateToSave = baseDataset
          ? reconcileUnlocksAndLevelUp(merged, baseDataset).nextState
          : merged;
        skipNextCloudSaveRef.current = true;
        setState(stateToSave);
      }
      if (stateToSave) {
        hasPendingCloudSaveRef.current = false;
        await saveCloudSrsState(cloudUser.id, stateToSave);
      }
      cloudHydratedUserRef.current = cloudUser.id;
      setLastCloudSyncAt(Date.now());
      return { ok: true, message: 'Seluruh progres berhasil disinkronkan dua arah dengan Supabase.' };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal menyinkronkan ke Supabase.';
      setCloudError(msg);
      return { ok: false, message: msg };
    } finally {
      setCloudSyncing(false);
    }
  };

  const updateProfileName = async (
    newName: string
  ): Promise<{ ok: boolean; message?: string }> => {
    if (!cloudUser) return { ok: false, message: 'Belum masuk akun.' };
    const trimmed = newName.trim();
    if (trimmed.length < 2) {
      return { ok: false, message: 'Nama tampilan minimal 2 karakter.' };
    }
    try {
      await updateOwnDisplayName(cloudUser.id, trimmed);
      setUserProfile((prev) => (prev ? { ...prev, displayName: trimmed } : prev));
      return { ok: true, message: 'Nama profil berhasil diperbarui.' };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal memperbarui nama profil.',
      };
    }
  };

  const changePassword = async (
    newPassword: string
  ): Promise<{ ok: boolean; message?: string }> => {
    if (newPassword.length < 6) {
      return { ok: false, message: 'Kata sandi baru minimal 6 karakter.' };
    }
    try {
      await updateOwnPassword(newPassword);
      return { ok: true, message: 'Kata sandi berhasil diperbarui.' };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal mengubah kata sandi.',
      };
    }
  };

  return (
    <AppContext.Provider
      value={{
        dataset,
        state,
        now,
        activeLanguage,
        setActiveLanguage,
        activeExamTrack,
        setActiveExamTrack,
        activeView,
        setActiveView,
        selectedItemId,
        openItemDetail,
        closeItemDetail,
        settingsOpen,
        setSettingsOpen,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        extraStudyMode,
        startExtraStudy,
        lessonQueue,
        availableReviews,
        completeLessonBatch,
        submitItemReview,
        updateUserNotes,
        resurrectBurnedItem,
        completeGrammarLessons,
        submitGrammarReview,
        resurrectGrammarItem,
        completeKanaVocabLessons,
        submitKanaVocabReview,
        resurrectKanaVocabItem,
        recordReadingAttempt,
        recordListeningAttempt,
        recordMockExamResult,
        writingTargetChar,
        openWritingPractice,
        recordWritingPractice,
        pronunciationTarget,
        openPronunciationPractice,
        clearPronunciationTarget,
        recordPronunciationAttempt,
        completeLangSrsLessons,
        submitLangSrsReview,
        resurrectLangSrsItem,
        recordLangPractice,
        recordStudioAttempt,
        recordMultiExamResult,
        recordFullExamAttempt,
        updateFullExamAttempt,
        recordExamDrillingSession,
        readinessLaunchIntent,
        openReadinessCenter,
        clearReadinessLaunchIntent,
        examHubLaunchIntent,
        openExamHubWithIntent,
        openExamGuide,
        clearExamHubLaunchIntent,
        toggleGuideQuestionTypeReviewed,
        recordGuideStrategyQuizScore,
        toggleGuideChecklistItem,
        toggleDailyTaskDone,
        markDailyTaskVisited,
        setDailyActiveDay,
        completeDailyDayAndAdvance,
        updateDailyPlanPrefs,
        vocabSessionLaunchIntent,
        openVocabSession,
        clearVocabSessionLaunchIntent,
        skipDailyPhasesUpTo,
        scriptBootcampLaunchIntent,
        openScriptBootcamp,
        clearScriptBootcampLaunchIntent,
        recordScriptBootcampScore,
        sentenceLabLaunchIntent,
        openSentenceLab,
        clearSentenceLabLaunchIntent,
        recordFoundationGrammarProgress,
        toggleSavedGlossaryWord,
        skillTopicLaunchIntent,
        openSkillTopic,
        clearSkillTopicLaunchIntent,
        recordTopicStageVisited,
        completeTopicLesson,
        recordTopicPracticeScore,
        topicDrillLaunchIntent,
        openTopicDrill,
        clearTopicDrillLaunchIntent,
        recordTopicDrillSession,
        clearAiQuestionBankForTopic,
        saveExamStudyPlan,
        recordDiagnosticAttempt,
        recordActiveLabSession,
        toggleDailyMissionDone,
        recordAdaptivePlacement,
        addAiQuestionsToBank,
        updateAiQuestionInBank,
        removeAiQuestionFromBank,
        clearAiQuestionBankForVariant,
        recordProficiencySnapshotNow,
        updateAiTutorHistory,
        updateSettings,
        changeSrsMode,
        advanceNextLevelEarly,
        toggleVacationMode,
        fastForwardTime,
        forceAllReviewsDue,
        jumpToLevel,
        resetProgress,
        importStateJson,
        dismissLevelUpBanner,
        isSupabaseEnabled: isSupabaseConfigured,
        cloudUser,
        userProfile,
        isAdmin,
        schemaNeedsUpdate,
        cloudSyncing,
        lastCloudSyncAt,
        cloudError,
        announcements,
        curriculumOverrides,
        refreshAnnouncements,
        refreshCurriculumOverrides,
        signInWithEmail,
        signInWithGoogle,
        signOutCloud,
        syncNow,
        updateProfileName,
        changePassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
