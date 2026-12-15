import { getLevelMeta, type CurriculumDataset } from '../data/curriculum';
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
  includeListening?: boolean;
  count?: number;
  avoidPrompts?: string[];
  signal?: AbortSignal;
};

const VALID_GENERATED_VARIANTS = new Set<string>([
  'jlpt-n5',
  'jlpt-n4',
  'jlpt-n3',
  'jlpt-n2',
  'jlpt-n1',
  'toefl-itp',
  'toefl-ibt',
  'ielts',
  'toeic',
  'toafl',
  'topik-1',
  'topik-2',
]);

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
  const { mode, language, sectionId, subTypeId, subTypeLabel } = params;
  const variantId =
    params.variantId ||
    (language === 'ja'
      ? 'jlpt-n5'
      : language === 'ar'
      ? 'toafl'
      : language === 'ko'
      ? 'topik-1'
      : 'toefl-itp');
  const includeListening = params.includeListening !== false;
  const targetCount = Math.max(4, Math.min(8, Number(params.count) || 8));
  const avoidList = (params.avoidPrompts ?? [])
    .slice(0, 5)
    .map((p) => String(p).slice(0, 40))
    .join(' | ');

  const langHint =
    language === 'ja'
      ? 'Jepang JLPT (rank 1=N5..5=N1)'
      : language === 'en'
      ? `Inggris ${variantId.toUpperCase()} (rank 1=A1..5=C1)`
      : language === 'ko'
      ? 'Korea TOPIK I/II Hangul (rank 1=1급..5=5급)'
      : 'Arab Fusha berharakat TOAFL (rank 1=A1..5=C1)';

  const taskLine =
    mode === 'adaptive-pack'
      ? `Buat ${targetCount} soal adaptif lintas rank 1..5 (${includeListening ? '2 soal listening' : 'semua teks'}).`
      : `Buat ${targetCount} soal ${variantId}${sectionId && sectionId !== 'all' ? ` seksi ${sectionId}` : ''}${subTypeId && subTypeId !== 'all' ? ` tipe ${subTypeLabel || subTypeId}` : ''}. ${includeListening ? '1 soal listening.' : 'Semua teks.'}`;

  const topicLine = params.topicContext?.trim()
    ? `FOKUS WAJIB (semua soal HARUS menguji materi/kaidah ini): ${params.topicContext.trim().slice(0, 600)}`
    : '';

  return [
    'MODE JSON RINGKAS: Balas HANYA 1 JSON valid tanpa markdown/teks lain.',
    `Target: ${langHint}. ${taskLine}`,
    topicLine,
    avoidList ? `Hindari: ${avoidList}` : '',
    'Schema: {"q":[{"r":1,"s":"sectionId","st":"subTypeLabel","l":false,"t":"bacaan singkat jika perlu","d":[{"o":"f","x":"dialog"}],"p":"kalimat soal","ps":"instruksi singkat Indonesia","c":["A","B","C","D"],"a":0,"e":"penjelasan 1 kalimat Indonesia"}]}',
    'Aturan: c=4 pilihan unik, a=0..3 bervariasi, e=1 kalimat Indonesia singkat. Jika ada kata/kanji yang digarisbawahi, WAJIB bungkus dengan <u>...</u> di p/t (contoh: <u>今</u>、何時ですか。); untuk rumpang pakai （　　　） atau ______; untuk JLPT ★ pakai ＿＿ ＿＿ ★ ＿＿; untuk error-ID pakai <u>frasa</u> (A)..(D). Jika l:true isi d 2-3 baris (o:"f"|"m"|"n"); jika l:false kosongkan d:[].',
  ]
    .filter(Boolean)
    .join('\n');
}

function sanitizeGeneratedQuestions(
  rawPayload: unknown,
  params: GenerateQuestionsParams
): import('../types/proficiency').AiGeneratedQuestionItem[] {
  const rawQuestions: Record<string, unknown>[] = Array.isArray(rawPayload)
    ? (rawPayload as Record<string, unknown>[])
    : rawPayload && typeof rawPayload === 'object'
    ? Array.isArray((rawPayload as { questions?: unknown }).questions)
      ? ((rawPayload as { questions: Record<string, unknown>[] }).questions)
      : Array.isArray((rawPayload as { q?: unknown }).q)
      ? ((rawPayload as { q: Record<string, unknown>[] }).q)
      : []
    : [];

  const safeLang = params.language;
  const fallbackVariant =
    params.variantId ||
    (safeLang === 'ja'
      ? 'jlpt-n5'
      : safeLang === 'ar'
      ? 'toafl'
      : safeLang === 'ko'
      ? 'topik-1'
      : 'toefl-itp');
  const nowStamp = Date.now();

  const rankToTier = (r: number): import('../types/proficiency').ProficiencyTierCode => {
    if (safeLang === 'ja') {
      return (['N5', 'N4', 'N3', 'N2', 'N1'][Math.max(0, Math.min(4, r - 1))] || 'N5') as import('../types/proficiency').ProficiencyTierCode;
    }
    if (safeLang === 'ko') {
      return (['1급', '2급', '3급', '4급', '5급'][Math.max(0, Math.min(4, r - 1))] || '1급') as import('../types/proficiency').ProficiencyTierCode;
    }
    return (['A1', 'A2', 'B1', 'B2', 'C1'][Math.max(0, Math.min(4, r - 1))] || 'B1') as import('../types/proficiency').ProficiencyTierCode;
  };

  const out: import('../types/proficiency').AiGeneratedQuestionItem[] = [];
  rawQuestions.forEach((q, idx) => {
    if (!q || typeof q !== 'object') return;
    const rawChoices = Array.isArray(q.choices) ? q.choices : Array.isArray(q.c) ? q.c : [];
    const choices = rawChoices.map((c) => String(c ?? '').trim()).filter(Boolean);
    const uniqueChoices = Array.from(new Set(choices));
    const ansIdx = Number(q.answerIndex ?? q.a);
    if (choices.length !== 4 || uniqueChoices.length !== 4) return;
    if (!Number.isInteger(ansIdx) || ansIdx < 0 || ansIdx > 3) return;

    const promptVal = String(q.prompt ?? q.p ?? '').trim();
    const explanationId = String(q.explanationId ?? q.e ?? '').trim();
    if (!promptVal || !explanationId) return;

    const rank = Math.max(1, Math.min(5, Math.round(Number(q.difficultyRank ?? q.r) || 2))) as 1 | 2 | 3 | 4 | 5;
    const rawVar = String(q.variantId ?? fallbackVariant).trim().toLowerCase();
    let resolvedVariant = VALID_GENERATED_VARIANTS.has(rawVar) ? rawVar : fallbackVariant;
    if (safeLang === 'ja' && !resolvedVariant.startsWith('jlpt-')) {
      resolvedVariant = `jlpt-n${6 - rank}`;
    } else if (safeLang === 'ar') {
      resolvedVariant = 'toafl';
    } else if (safeLang === 'ko' && !resolvedVariant.startsWith('topik-')) {
      resolvedVariant = rank <= 2 ? 'topik-1' : 'topik-2';
    } else if (
      safeLang === 'en' &&
      (resolvedVariant.startsWith('jlpt-') ||
        resolvedVariant === 'toafl' ||
        resolvedVariant.startsWith('topik-'))
    ) {
      resolvedVariant = 'toefl-itp';
    }

    const rawDialogueSrc = Array.isArray(q.dialogueLines) ? q.dialogueLines : Array.isArray(q.d) ? q.d : [];
    const rawLines = rawDialogueSrc
      .map((ln: unknown) => {
        if (!ln || typeof ln !== 'object') return null;
        const row = ln as Record<string, unknown>;
        const lineText = String(row.text ?? row.x ?? '').trim();
        if (!lineText) return null;
        const roleRaw = String(row.role ?? row.o ?? 'narrator').toLowerCase();
        const role: 'female' | 'male' | 'narrator' =
          roleRaw === 'female' || roleRaw === 'f'
            ? 'female'
            : roleRaw === 'male' || roleRaw === 'm'
            ? 'male'
            : 'narrator';
        const speaker =
          String(row.speaker ?? '').trim() ||
          (role === 'female' ? 'Woman' : role === 'male' ? 'Man' : 'Narrator');
        return { speaker, role, text: lineText };
      })
      .filter((x): x is { speaker: string; role: 'female' | 'male' | 'narrator'; text: string } => x !== null);

    const isListening = Boolean(q.isListening ?? q.l) && rawLines.length > 0;
    const passageText = String(q.passageText ?? q.t ?? '').trim() || undefined;
    out.push({
      id: `aiq-${safeLang}-${nowStamp}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      language: safeLang,
      variantId: resolvedVariant as import('../types/examPackage').ExamVariantId,
      difficultyRank: rank,
      difficultyTier: rankToTier(rank),
      sectionId: String(q.sectionId ?? q.s ?? (isListening ? 'listening' : params.sectionId || 'general')).trim(),
      sectionTitle: String(q.sectionTitle ?? (isListening ? 'Listening' : 'Pengetahuan Bahasa')).trim(),
      subTypeId: String(q.subTypeId ?? (params.subTypeId || 'ai-mixed')).trim(),
      subTypeLabel: String(q.subTypeLabel ?? q.st ?? (params.subTypeLabel || 'Soal Segar Ujian')).trim(),
      isListening,
      passageTitle: String(q.passageTitle ?? '').trim() || undefined,
      passageText,
      situationId: String(q.situationId ?? '').trim() || undefined,
      dialogueLines: isListening ? rawLines : undefined,
      prompt: promptVal,
      promptSub: String(q.promptSub ?? q.ps ?? '').trim() || undefined,
      choices,
      answerIndex: ansIdx,
      explanationId,
      createdAt: nowStamp,
      origin: params.mode === 'adaptive-pack' ? 'adaptive-placement' : 'drilling-generator',
      timesPracticed: 0,
      timesCorrect: 0,
    });
  });

  return out;
}

let edgeGenerateQuestionsUnsupported = false;

export async function generateExamQuestionsWithUserAi(
  params: GenerateQuestionsParams
): Promise<{
  questions: import('../types/proficiency').AiGeneratedQuestionItem[];
  usedKeyLabel?: string;
  usageToday?: AiDailyUsageSummary;
}> {
  const { signal, ...bodyParams } = params;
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
    return await requestJson<{
      questions: import('../types/proficiency').AiGeneratedQuestionItem[];
      usedKeyLabel?: string;
      usageToday?: AiDailyUsageSummary;
    }>('/api/ai/generate-questions', {
      method: 'POST',
      edgeAction: 'generate-questions',
      timeoutMs: 55_000,
      signal,
      body: bodyParams,
    });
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
