import { getLevelMeta, type CurriculumDataset } from '../data/curriculum';
import {
  buildQuestionAuditPrompt,
  buildVerifiedQuestionGenPrompt,
  resolveSubtypeFormatRule,
  sanitizeAndVerifyGeneratedQuestions,
  sanitizeQuestionAuditResponse,
  type QuestionAuditInput,
  type QuestionAuditVerdict,
  type QuestionComplaintCategory,
  type RepairedAiQuestionPayload,
} from '../utils/aiQuestionValidator';

export type {
  QuestionAuditInput,
  QuestionAuditVerdict,
  QuestionComplaintCategory,
  RepairedAiQuestionPayload,
};
import { supabase } from './supabase';
import type {
  AdminAiUsageSummary,
  AiAccountKeySummary,
  AiAccountStatus,
  AiCoachingStyle,
  AiDailyUsageSummary,
  AiTutorProfileSettings,
  UserProfile,
  UserState,
} from '../types/curriculum';

export interface AiTutorMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt?: number;
}

export interface AiLearnerContext {
  displayName?: string;
  mentorName?: string;
  coachingStyle?: AiCoachingStyle;
  targetGoal?: string;
  customInstructions?: string;
  jlptStage?: string;
  weakItems?: string[];
  recentExams?: string[];
  recentStudioMemory?: string[];
  streakDays?: number;
}

export interface AiCriterionFeedback {
  criterionId: string;
  criterionName: string;
  score: number;
  commentId: string;
}

export interface AiTextCorrection {
  original: string;
  corrected: string;
  reasonId: string;
}

export interface AiWritingEvaluation {
  overallScore: number;
  maxScore: number;
  scoreLabel: string;
  summaryId: string;
  progressComparisonId?: string;
  criteriaFeedback: AiCriterionFeedback[];
  strengthsId: string[];
  improvementsId: string[];
  corrections: AiTextCorrection[];
  improvedSample: string;
  examTipsId: string;
  usageToday?: AiDailyUsageSummary;
}

export interface AiSpeakingEvaluation {
  transcript: string;
  overallScore: number;
  maxScore: number;
  scoreLabel: string;
  summaryId: string;
  progressComparisonId?: string;
  criteriaFeedback: AiCriterionFeedback[];
  pronunciationAndFluencyId: string[];
  grammarAndVocabFixes: AiTextCorrection[];
  naturalPhrasingSample: string;
  confidenceTipId: string;
  usageToday?: AiDailyUsageSummary;
}

export interface AiExplanationResult {
  translationId: string;
  explanationId: string;
  keyPointsId: string[];
  examTipId: string;
  usageToday?: AiDailyUsageSummary;
}

export class AiApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'AiApiError';
    this.status = status;
    this.code = code;
  }
}

export const DEFAULT_AI_TUTOR_PROFILE: AiTutorProfileSettings = {
  mentorName: 'Tutor AI Pribadi',
  coachingStyle: 'friendly',
  targetGoal: '',
  customInstructions: '',
  personalizeWithProgress: true,
};

export function resolveAiTutorProfile(
  profile?: Partial<AiTutorProfileSettings>
): AiTutorProfileSettings {
  return {
    mentorName: profile?.mentorName?.trim() || DEFAULT_AI_TUTOR_PROFILE.mentorName,
    coachingStyle: profile?.coachingStyle ?? DEFAULT_AI_TUTOR_PROFILE.coachingStyle,
    targetGoal: profile?.targetGoal ?? DEFAULT_AI_TUTOR_PROFILE.targetGoal,
    customInstructions:
      profile?.customInstructions ?? DEFAULT_AI_TUTOR_PROFILE.customInstructions,
    personalizeWithProgress:
      profile?.personalizeWithProgress ?? DEFAULT_AI_TUTOR_PROFILE.personalizeWithProgress,
  };
}

// Live event bus so daily usage counter refreshes immediately across Tutor & Studio panels
const usageListeners = new Set<(usage: AiDailyUsageSummary) => void>();

export function emitAiUsageUpdated(usage?: AiDailyUsageSummary | null) {
  if (!usage) return;
  for (const fn of usageListeners) {
    try {
      fn(usage);
    } catch {
      // Ignore subscriber error
    }
  }
}

export function subscribeAiUsageUpdated(
  listener: (usage: AiDailyUsageSummary) => void
): () => void {
  usageListeners.add(listener);
  return () => {
    usageListeners.delete(listener);
  };
}

export function buildLearnerContext(
  state: UserState,
  dataset: CurriculumDataset | null,
  userProfile: UserProfile | null
): AiLearnerContext {
  const aiProfile = resolveAiTutorProfile(state.settings.aiTutorProfile);
  const ctx: AiLearnerContext = {
    displayName: userProfile?.displayName || undefined,
    mentorName: aiProfile.mentorName?.trim() || undefined,
    coachingStyle: aiProfile.coachingStyle,
    targetGoal: aiProfile.targetGoal.trim() || undefined,
    customInstructions: aiProfile.customInstructions?.trim() || undefined,
  };

  if (!aiProfile.personalizeWithProgress) {
    return ctx;
  }

  const levelMeta = getLevelMeta(state.currentLevel);
  ctx.jlptStage = `${levelMeta.jlpt} · Bab ${levelMeta.unitInTier}/${levelMeta.totalUnitsInTier}`;
  ctx.streakDays = state.streakDays;

  // Gather top weak SRS items in Japanese (highest mistakes or low accuracy)
  const weakList: { label: string; score: number }[] = [];
  if (dataset) {
    for (const p of Object.values(state.progress)) {
      const mistakes = p.meaningIncorrect + p.readingIncorrect;
      const total = mistakes + p.meaningCorrect + p.readingCorrect;
      if (mistakes >= 2 && total >= 2) {
        const item = dataset.byId[p.itemId];
        if (item) {
          const acc = Math.round(((total - mistakes) / total) * 100);
          weakList.push({
            label: `${item.characters} (${item.primaryMeaning}, salah ${mistakes}x, akurasi ${acc}%)`,
            score: mistakes * 100 - acc,
          });
        }
      }
    }
  }

  // Add weak English/Arabic SRS items if present
  for (const lp of Object.values(state.langSrsProgress ?? {})) {
    if (lp.incorrectCount >= 2) {
      weakList.push({
        label: `[${lp.lang.toUpperCase()} ${lp.kind}] ${lp.itemId} (salah ${lp.incorrectCount}x)`,
        score: lp.incorrectCount * 90,
      });
    }
  }

  weakList.sort((a, b) => b.score - a.score);
  if (weakList.length > 0) {
    ctx.weakItems = weakList.slice(0, 8).map((w) => w.label);
  }

  // Gather recent mock exam scores across JLPT, TOEFL, IELTS, TOEIC, TOAFL
  const recentExams: string[] = [];
  for (const m of (state.mockExamHistory ?? []).slice(0, 3)) {
    recentExams.push(
      `JLPT ${m.jlpt}: ${m.totalScore}/180 (${m.passed ? 'Lulus' : 'Perlu Latihan'})`
    );
  }
  for (const e of (state.langMockExamHistory ?? []).slice(0, 4)) {
    recentExams.push(`${e.examTrack.toUpperCase()}: ${e.scaledLabel}`);
  }
  if (recentExams.length > 0) {
    ctx.recentExams = recentExams;
  }

  // Gather personal Writing & Speaking AI Agent memory (scores + recurring mistakes)
  const studioMemory: string[] = [];
  for (const attempt of (state.langStudioHistory ?? []).slice(0, 5)) {
    const langTag = (attempt.language ?? 'en').toUpperCase();
    const skillTag = attempt.skill === 'writing' ? 'Writing' : 'Speaking';
    const improvements =
      attempt.keyImprovements && attempt.keyImprovements.length > 0
        ? ` | Fokus perbaikan: ${attempt.keyImprovements.slice(0, 2).join('; ')}`
        : '';
    studioMemory.push(
      `[${langTag} ${skillTag} · ${attempt.examTrack.toUpperCase()}] "${attempt.title}" -> ${attempt.scoreLabel}${improvements}`
    );
  }
  if (studioMemory.length > 0) {
    ctx.recentStudioMemory = studioMemory;
  }

  return ctx;
}

function getEdgeGatewayConfig(): { enabled: boolean; url: string; publishableKey: string } {
  const env =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
      : {};
  const supabaseUrl = (env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const publishableKey = (
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const explicitUrl = (env.VITE_AI_GATEWAY_URL || '').trim();
  const explicitMode = (env.VITE_AI_GATEWAY_MODE || '').trim().toLowerCase();
  const isGithubPages =
    typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('.github.io') ||
      window.location.protocol === 'capacitor:' ||
      window.location.protocol === 'file:');

  const url = explicitUrl || (supabaseUrl ? `${supabaseUrl}/functions/v1/ai-gateway` : '');
  const enabled = Boolean(url) && (explicitMode === 'edge' || Boolean(explicitUrl) || isGithubPages);
  return { enabled, url, publishableKey };
}

async function getAuthHeaders(extraApikey?: string): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (extraApikey) {
    headers.apikey = extraApikey;
  }
  if (supabase) {
    try {
      const sessionResult = await Promise.race([
        supabase.auth.getSession(),
        new Promise<{ data: { session: null } }>((resolve) =>
          setTimeout(() => resolve({ data: { session: null } }), 5000)
        ),
      ]);
      const token = sessionResult.data.session?.access_token;
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore session read error; backend will return 401 cleanly
    }
  }
  return headers;
}

let autoPreferEdgeGateway = false;

function createTimeoutSignal(
  timeoutMs: number,
  externalSignal?: AbortSignal
): {
  signal: AbortSignal;
  isTimedOut: () => boolean;
  cleanup: () => void;
} {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    isTimedOut: () => timedOut,
    cleanup: () => {
      clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    },
  };
}

async function callEdgeGatewayJson<T>(
  edge: ReturnType<typeof getEdgeGatewayConfig>,
  edgeAction: string,
  body?: Record<string, unknown>,
  opts?: { timeoutMs?: number; signal?: AbortSignal }
): Promise<T> {
  const headers = await getAuthHeaders(edge.publishableKey);
  const timeoutMs = opts?.timeoutMs ?? 45_000;
  const startedAt = Date.now();
  const guard = createTimeoutSignal(timeoutMs, opts?.signal);
  let res: Response;
  try {
    res = await fetch(edge.url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: edgeAction, ...(body ?? {}) }),
      signal: guard.signal,
    });
  } catch {
    guard.cleanup();
    if (opts?.signal?.aborted) {
      throw new AiApiError('Permintaan AI dibatalkan.', 499, 'REQUEST_ABORTED');
    }
    const elapsedMs = Date.now() - startedAt;
    if (guard.isTimedOut() || elapsedMs >= 15_000) {
      throw new AiApiError(
        'Permintaan ke Supabase ai-gateway melewati batas waktu (timeout). Pastikan versi terbaru supabase/functions/ai-gateway/index.ts sudah di-deploy lalu coba klik lagi.',
        504,
        'EDGE_GATEWAY_TIMEOUT'
      );
    }
    throw new AiApiError(
      'Tidak dapat terhubung ke Edge Function "ai-gateway" di Supabase. Periksa koneksi internet atau status deploy fungsi ai-gateway di Supabase Dashboard.',
      503,
      'EDGE_GATEWAY_UNREACHABLE'
    );
  }
  guard.cleanup();
  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    message?: string;
    code?: string;
    usageToday?: AiDailyUsageSummary;
  };
  if (!res.ok) {
    if (res.status === 404) {
      throw new AiApiError(
        'Edge Function "ai-gateway" belum ditemukan di proyek Supabase Anda. Deploy fungsi bernama "ai-gateway" di Supabase Dashboard -> Edge Functions.',
        404,
        'EDGE_FUNCTION_NOT_FOUND'
      );
    }
    throw new AiApiError(
      data.error || data.message || `Permintaan ke Supabase ai-gateway gagal (HTTP ${res.status}).`,
      res.status,
      data.code
    );
  }
  if (data.usageToday) {
    emitAiUsageUpdated(data.usageToday);
  }
  return data;
}

async function requestJson<T>(
  url: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: Record<string, unknown>;
    edgeAction?: string;
    timeoutMs?: number;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const edge = getEdgeGatewayConfig();
  const canFallbackToEdge = Boolean(edge.url && options.edgeAction);
  const useEdge = (edge.enabled || autoPreferEdgeGateway) && Boolean(options.edgeAction);

  if (useEdge && options.edgeAction) {
    return callEdgeGatewayJson<T>(edge, options.edgeAction, options.body, {
      timeoutMs: options.timeoutMs,
      signal: options.signal,
    });
  }

  const headers = await getAuthHeaders(undefined);
  const guard = createTimeoutSignal(options.timeoutMs ?? 45_000, options.signal);
  let res: Response;
  try {
    res = await fetch(url, {
      method: options.method ?? 'POST',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: guard.signal,
    });
  } catch {
    guard.cleanup();
    if (options.signal?.aborted) {
      throw new AiApiError('Permintaan AI dibatalkan.', 499, 'REQUEST_ABORTED');
    }
    if (guard.isTimedOut()) {
      throw new AiApiError(
        'Permintaan AI melewati batas waktu (timeout). Silakan coba klik lagi beberapa saat.',
        504,
        'REQUEST_TIMEOUT'
      );
    }
    throw new AiApiError('Gagal terhubung ke server AI. Periksa koneksi internet Anda.', 503, 'NETWORK_ERROR');
  }
  guard.cleanup();
  const rawText = await res.text().catch(() => '');
  let isJson = false;
  let data = {} as T & {
    error?: string;
    message?: string;
    code?: string;
    serverReady?: boolean;
    usageToday?: AiDailyUsageSummary;
  };
  try {
    if (rawText.trim()) {
      const parsed = JSON.parse(rawText);
      if (parsed && typeof parsed === 'object') {
        data = parsed as typeof data;
        isJson = true;
      }
    }
  } catch {
    isJson = false;
  }

  // If local Express preview/static host lacks Supabase service key or returned SPA HTML/404, automatically route to Supabase Edge Function `ai-gateway`
  const shouldFallbackToEdge =
    !isJson ||
    res.status === 404 ||
    res.status === 405 ||
    (res.status === 503 &&
      (data.code === 'SERVER_SUPABASE_NOT_READY' || data.code === 'SUPABASE_NOT_CONFIGURED')) ||
    (res.ok && options.edgeAction === 'account-status' && data.serverReady === false);

  if (canFallbackToEdge && options.edgeAction && shouldFallbackToEdge) {
    try {
      const edgeRes = await callEdgeGatewayJson<T>(edge, options.edgeAction, options.body, {
        timeoutMs: options.timeoutMs,
        signal: options.signal,
      });
      autoPreferEdgeGateway = true;
      return edgeRes;
    } catch (edgeErr) {
      // For read-only account-status, return local result if Edge Function isn't deployed yet
      if (res.ok && isJson && options.edgeAction === 'account-status') {
        return data;
      }
      throw edgeErr;
    }
  }

  if (!res.ok || !isJson) {
    throw new AiApiError(
      data.error || data.message || `Permintaan AI gagal (HTTP ${res.status}).`,
      res.status,
      data.code
    );
  }
  if (data.usageToday) {
    emitAiUsageUpdated(data.usageToday);
  }
  return data;
}

export async function fetchAiAccountStatus(): Promise<AiAccountStatus> {
  return requestJson<AiAccountStatus>('/api/ai/account-status', {
    method: 'GET',
    edgeAction: 'account-status',
  });
}

export async function saveAiAgentProfile(
  profile: AiTutorProfileSettings
): Promise<{ ok: boolean; agentProfile: AiTutorProfileSettings }> {
  return requestJson<{ ok: boolean; agentProfile: AiTutorProfileSettings }>(
    '/api/ai/agent-profile',
    {
      method: 'PUT',
      edgeAction: 'save-agent-profile',
      body: {
        mentorName: profile.mentorName ?? 'Tutor AI Pribadi',
        coachingStyle: profile.coachingStyle,
        targetGoal: profile.targetGoal,
        customInstructions: profile.customInstructions ?? '',
        personalizeWithProgress: profile.personalizeWithProgress,
      },
    }
  );
}

export async function fetchAdminAiUsageSummary(): Promise<AdminAiUsageSummary> {
  return requestJson<AdminAiUsageSummary>('/api/admin/ai-usage-summary', {
    method: 'GET',
    edgeAction: 'admin-usage-summary',
  });
}

export interface AiKeyPoolMutationResponse {
  ok: boolean;
  isLinked: boolean;
  keyLabel: string;
  activeKeyCount: number;
  keys: AiAccountKeySummary[];
  encrypted?: boolean;
}

export async function addAiAccountKey(params: {
  apiKey: string;
  keyLabel?: string;
  skipVerify?: boolean;
}): Promise<AiKeyPoolMutationResponse> {
  return requestJson<AiKeyPoolMutationResponse>('/api/ai/account-credential', {
    method: 'PUT',
    edgeAction: 'link-credential',
    body: {
      apiKey: params.apiKey,
      keyLabel: params.keyLabel,
      skipVerify: params.skipVerify === true,
    },
  });
}

export async function manageAiAccountKey(params: {
  keyId: string;
  operation: 'set-primary' | 'toggle-enabled' | 'remove' | 'rename';
  label?: string;
}): Promise<AiKeyPoolMutationResponse> {
  return requestJson<AiKeyPoolMutationResponse>('/api/ai/account-credential', {
    method: 'PATCH',
    edgeAction: 'manage-credential',
    body: {
      keyId: params.keyId,
      operation: params.operation,
      label: params.label,
    },
  });
}

export async function unlinkAiAccountKeys(keyId?: string): Promise<AiKeyPoolMutationResponse> {
  return requestJson<AiKeyPoolMutationResponse>('/api/ai/account-credential', {
    method: 'DELETE',
    edgeAction: 'unlink-credential',
    body: keyId ? { keyId } : undefined,
  });
}

export async function askAiTutor(params: {
  language: string;
  examTarget?: string;
  messages: AiTutorMessage[];
  learnerContext?: AiLearnerContext;
  evaluationContext?: string;
}): Promise<{ reply: string; usageToday?: AiDailyUsageSummary }> {
  return requestJson<{ reply: string; usageToday?: AiDailyUsageSummary }>('/api/ai/tutor', {
    method: 'POST',
    edgeAction: 'tutor',
    body: params,
  });
}

export async function evaluateWritingWithAi(params: {
  language: 'en' | 'ja' | 'ar' | 'ko';
  examTrack: string;
  taskTitle: string;
  promptBody: string;
  readingExcerpt?: string;
  minWords?: number;
  userEssay: string;
  rubricCriteria: { id: string; name: string; description: string }[];
  learnerContext?: AiLearnerContext;
}): Promise<AiWritingEvaluation> {
  return requestJson<AiWritingEvaluation>('/api/ai/evaluate-writing', {
    method: 'POST',
    edgeAction: 'evaluate-writing',
    body: params,
  });
}

export async function evaluateSpeakingWithAi(params: {
  language: 'en' | 'ja' | 'ar' | 'ko';
  examTrack: string;
  taskTitle: string;
  promptBody: string;
  audioBase64?: string;
  audioMimeType?: string;
  transcriptText?: string;
  rubricCriteria: { id: string; name: string; description: string }[];
  learnerContext?: AiLearnerContext;
}): Promise<AiSpeakingEvaluation> {
  return requestJson<AiSpeakingEvaluation>('/api/ai/evaluate-speaking', {
    method: 'POST',
    edgeAction: 'evaluate-speaking',
    body: params,
  });
}

export async function explainWithAi(params: {
  language: string;
  contextType: string;
  content: string;
  choices?: string[];
  correctAnswer?: string;
  userAnswer?: string;
  existingNote?: string;
}): Promise<AiExplanationResult> {
  return requestJson<AiExplanationResult>('/api/ai/explain', {
    method: 'POST',
    edgeAction: 'explain',
    body: params,
  });
}

type GenerateQuestionsParams = {
  mode: 'adaptive-pack' | 'drilling-batch';
  language: 'ja' | 'en' | 'ar' | 'ko';
  variantId?: string;
  sectionId?: string;
  subTypeId?: string;
  subTypeLabel?: string;
  topicContext?: string;
  drillTopicKey?: string;
  strictFormat?: 'fill-blank' | 'underlined' | 'error-id' | 'star-order' | 'comprehension' | 'listening';
  blueprintExample?: {
    prompt: string;
    promptSub?: string;
    passageText?: string;
    dialogueLines?: { speaker: string; role: string; text: string }[];
    choices?: string[];
    correctAnswer?: string;
  };
  includeListening?: boolean;
  count?: number;
  avoidPrompts?: string[];
  signal?: AbortSignal;
};

function extractJsonPayloadFromText(rawText: string): unknown {
  const cleaned = rawText
    .replace(/^\uFEFF/, '')
    .replace(/```(?:json)?\s*/gi, '')
    .replace(/```/g, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Try extracting the outermost JSON object or array
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    try {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    } catch {
      // Continue to array check
    }
  }

  const firstBracket = cleaned.indexOf('[');
  const lastBracket = cleaned.lastIndexOf(']');
  if (firstBracket >= 0 && lastBracket > firstBracket) {
    try {
      return JSON.parse(cleaned.slice(firstBracket, lastBracket + 1));
    } catch {
      return null;
    }
  }
  return null;
}

function buildCompactQuestionGenPrompt(params: GenerateQuestionsParams): string {
  const targetCount = Math.max(1, Math.min(16, Number(params.count) || 8));
  const requestCount = Math.min(16, targetCount + (targetCount <= 8 ? 2 : 1));
  const basePrompt = buildVerifiedQuestionGenPrompt(
    {
      mode: params.mode,
      language: params.language,
      variantId: params.variantId,
      sectionId: params.sectionId,
      subTypeId: params.subTypeId,
      subTypeLabel: params.subTypeLabel,
      topicContext: params.topicContext,
      drillTopicKey: params.drillTopicKey,
      strictFormat: params.strictFormat,
      blueprintExample: params.blueprintExample,
      includeListening: params.includeListening,
      count: targetCount,
      avoidPrompts: params.avoidPrompts,
    },
    requestCount
  );
  return `${basePrompt}\n\nPENTING: Balas HANYA 1 JSON valid tanpa markdown/teks lain dengan format:\n{"questions":[{"variantId":"string","difficultyRank":1,"difficultyTier":"string","sectionId":"string","sectionTitle":"string","subTypeId":"string","subTypeLabel":"string","questionFormat":"fill-blank","isListening":false,"passageTitle":"","passageText":"","situationId":"","dialogueLines":[],"completedSentence":"...","prompt":"...","promptSub":"...","correctAnswer":"...","distractors":["d1","d2","d3"],"choices":[],"starOrderedParts":[],"starSlotIndex":0,"explanationId":"..."}]}`;
}

function sanitizeGeneratedQuestions(
  rawPayload: unknown,
  params: GenerateQuestionsParams
): import('../types/proficiency').AiGeneratedQuestionItem[] {
  return sanitizeAndVerifyGeneratedQuestions(rawPayload, {
    mode: params.mode,
    language: params.language,
    variantId: params.variantId,
    sectionId: params.sectionId,
    subTypeId: params.subTypeId,
    subTypeLabel: params.subTypeLabel,
    topicContext: params.topicContext,
    drillTopicKey: params.drillTopicKey,
    strictFormat: params.strictFormat,
    blueprintExample: params.blueprintExample,
    includeListening: params.includeListening,
    count: params.count,
    avoidPrompts: params.avoidPrompts,
  });
}

function filterValidClientQuestions(
  items: import('../types/proficiency').AiGeneratedQuestionItem[],
  params: GenerateQuestionsParams
): import('../types/proficiency').AiGeneratedQuestionItem[] {
  const rule = resolveSubtypeFormatRule(
    params.language,
    params.subTypeId,
    params.sectionId,
    params.includeListening !== false
  );
  const strictFmt = params.strictFormat;
  const tagged = items.map((q) => ({
    ...q,
    drillTopicKey: q.drillTopicKey || params.drillTopicKey || undefined,
    canonicalFormat: q.canonicalFormat || strictFmt || rule?.canonicalFormat || undefined,
    origin: params.drillTopicKey ? ('topic-drilling' as const) : q.origin,
  }));
  const filtered = tagged.filter((q) => {
    if (!q || !q.prompt || !Array.isArray(q.choices) || q.choices.length !== 4) return false;
    if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex > 3) return false;
    if (new Set(q.choices.map((c) => c.trim().toLowerCase())).size !== 4) return false;
    const isStar = q.prompt.includes('★');
    if ((strictFmt && strictFmt !== 'star-order') || rule?.forbidStar) {
      if (isStar) return false;
    }
    if (strictFmt === 'star-order' || rule?.requireStar) {
      if (!isStar) return false;
    }
    if (strictFmt === 'listening' || rule?.requireListening) {
      if (!q.isListening) return false;
    }
    if (params.includeListening === false && q.isListening) return false;
    if (rule?.kanjiReadingMode && /[\u4E00-\u9FFF]/.test(q.choices[q.answerIndex] || '')) {
      return false;
    }
    return true;
  });
  return filtered.length > 0 ? filtered : tagged;
}

let edgeGenerateQuestionsUnsupported = false;

export async function generateExamQuestionsWithUserAi(
  params: GenerateQuestionsParams
): Promise<{
  questions: import('../types/proficiency').AiGeneratedQuestionItem[];
  usedKeyLabel?: string;
  usageToday?: AiDailyUsageSummary;
}> {
  const { signal, ...rawBodyParams } = params;
  const subtypeRule = resolveSubtypeFormatRule(
    params.language,
    params.subTypeId,
    params.sectionId,
    params.includeListening !== false
  );
  const ref = rawBodyParams.blueprintExample;
  const compactExampleHint =
    ref && ref.prompt
      ? `CONTOH FORMAT ASLI MATERI (TIRU PERSIS STRUKTURNYA): ${ref.prompt.slice(0, 220)}${
          ref.choices?.length ? ` | Opsi: ${ref.choices.slice(0, 4).join(' / ')}` : ''
        }`
      : '';
  const enrichedTopicContext = [
    rawBodyParams.topicContext?.trim() || '',
    subtypeRule ? `ATURAN FORMAT WAJIB: ${subtypeRule.formatInstruction}` : '',
    compactExampleHint,
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 1600);
  const bodyParams = {
    ...rawBodyParams,
    topicContext: enrichedTopicContext || undefined,
  };

  const runViaTutorFallback = async () => {
    const prompt = buildCompactQuestionGenPrompt(params);
    const tutorRes = await requestJson<{
      reply: string;
      usedKeyLabel?: string;
      usageToday?: AiDailyUsageSummary;
    }>('/api/ai/tutor', {
      method: 'POST',
      edgeAction: 'tutor',
      timeoutMs: 55_000,
      signal,
      body: {
        language: params.language,
        examTarget: params.variantId,
        messages: [{ role: 'user', content: prompt }],
      },
    });
    const parsed = extractJsonPayloadFromText(tutorRes.reply || '');
    const sanitized = sanitizeGeneratedQuestions(parsed, params);
    if (sanitized.length === 0) {
      throw new AiApiError(
        'AI belum mengembalikan format soal yang valid. Silakan coba klik ulang.',
        502,
        'AI_QUESTION_PARSE_FAILED'
      );
    }
    return {
      questions: sanitized,
      usedKeyLabel: tutorRes.usedKeyLabel,
      usageToday: tutorRes.usageToday,
    };
  };

  if (edgeGenerateQuestionsUnsupported) {
    return runViaTutorFallback();
  }

  try {
    const res = await requestJson<{
      questions: import('../types/proficiency').AiGeneratedQuestionItem[];
      usedKeyLabel?: string;
      usageToday?: AiDailyUsageSummary;
    }>('/api/ai/generate-questions', {
      method: 'POST',
      edgeAction: 'generate-questions',
      timeoutMs: 60_000,
      signal,
      body: bodyParams,
    });
    return {
      ...res,
      questions: filterValidClientQuestions(res.questions ?? [], params),
    };
  } catch (err) {
    const isUnknownEdgeAction =
      err instanceof AiApiError &&
      err.status === 400 &&
      /action tidak dikenali/i.test(err.message);
    if (isUnknownEdgeAction) {
      edgeGenerateQuestionsUnsupported = true;
      return runViaTutorFallback();
    }
    throw err;
  }
}

let edgeReviewQuestionUnsupported = false;

export async function reviewAiQuestionComplaint(
  params: QuestionAuditInput & { signal?: AbortSignal }
): Promise<
  QuestionAuditVerdict & {
    usedKeyLabel?: string;
    usageToday?: AiDailyUsageSummary;
  }
> {
  const { signal, ...bodyParams } = params;

  const runViaTutorFallback = async () => {
    const auditPrompt = `${buildQuestionAuditPrompt(bodyParams)}\n\nPENTING: Balas HANYA 1 JSON valid tanpa markdown/teks lain dengan struktur persis:\n{"verdict":"confirmed-flawed"|"answer-key-corrected"|"question-valid","verdictTitleId":"...","auditSummaryId":"...","specificIssuesId":["..."],"repairedQuestion":{"prompt":"...","promptSub":"...","passageText":"...","choices":["...","...","...","..."],"answerIndex":0,"explanationId":"...","canonicalFormat":"error-id|fill-blank|underlined|star-order|comprehension|listening"}}`;

    const tutorRes = await requestJson<{
      reply: string;
      usedKeyLabel?: string;
      usageToday?: AiDailyUsageSummary;
    }>('/api/ai/tutor', {
      method: 'POST',
      edgeAction: 'tutor',
      timeoutMs: 55_000,
      signal,
      body: {
        language: bodyParams.language,
        examTarget: bodyParams.examContext,
        messages: [{ role: 'user', content: auditPrompt }],
      },
    });
    const parsed = extractJsonPayloadFromText(tutorRes.reply || '');
    const verdict = sanitizeQuestionAuditResponse(parsed, bodyParams.question);
    if (!verdict) {
      throw new AiApiError(
        'Auditor AI belum mengembalikan format hasil pemeriksaan yang valid. Silakan coba klik ulang.',
        502,
        'AI_AUDIT_PARSE_FAILED'
      );
    }
    return {
      ...verdict,
      usedKeyLabel: tutorRes.usedKeyLabel,
      usageToday: tutorRes.usageToday,
    };
  };

  if (edgeReviewQuestionUnsupported) {
    return runViaTutorFallback();
  }

  try {
    const raw = await requestJson<
      QuestionAuditVerdict & {
        usedKeyLabel?: string;
        usageToday?: AiDailyUsageSummary;
      }
    >('/api/ai/review-question', {
      method: 'POST',
      edgeAction: 'review-question',
      timeoutMs: 55_000,
      signal,
      body: bodyParams as unknown as Record<string, unknown>,
    });
    const sanitized = sanitizeQuestionAuditResponse(raw, bodyParams.question);
    if (!sanitized) {
      throw new AiApiError(
        'Auditor AI mengembalikan respons pemeriksaan yang tidak lengkap. Silakan coba lagi.',
        502,
        'AI_AUDIT_PARSE_FAILED'
      );
    }
    return {
      ...sanitized,
      usedKeyLabel: raw.usedKeyLabel,
      usageToday: raw.usageToday,
    };
  } catch (err) {
    const isUnknownEdgeAction =
      err instanceof AiApiError &&
      err.status === 400 &&
      /action tidak dikenali/i.test(err.message);
    if (isUnknownEdgeAction) {
      edgeReviewQuestionUnsupported = true;
      return runViaTutorFallback();
    }
    throw err;
  }
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file rekaman audio.'));
    reader.readAsDataURL(blob);
  });
}
