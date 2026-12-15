import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  driveCheckAudioKeys,
  driveGetAudioBundle,
  drivePutAudioBundle,
  getDriveBridgeConfig,
  synthesizeDialogueEdgeNeural,
  synthesizeDialogueGeminiTts,
  type ServerAudioEngine,
  type ServerDialogueCueInput,
  type ServerSpeakerRole,
} from './server/dialogueTts';
import {
  buildQuestionAuditPrompt,
  buildVerifiedQuestionGenPrompt,
  parseQuestionsJsonResilient,
  sanitizeAndVerifyGeneratedQuestions,
  sanitizeQuestionAuditResponse,
  type QuestionAuditInput,
  type QuestionComplaintCategory,
} from './src/utils/aiQuestionValidator';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function createAiClientFromKey(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getAiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY belum terpasang di server. Silakan cek pengaturan Secrets di AI Studio.'
    );
  }
  return createAiClientFromKey(apiKey);
}

interface SupabaseServerConfig {
  url: string;
  publicKey: string;
  serviceKey: string;
}

function getSupabaseServerConfig(): SupabaseServerConfig {
  return {
    url: (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim(),
    publicKey: (
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      ''
    ).trim(),
    serviceKey: (
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.supabase_service_role_key ||
      ''
    ).trim(),
  };
}

function getSupabaseServiceClient(): SupabaseClient | null {
  const cfg = getSupabaseServerConfig();
  if (!cfg.url || !cfg.serviceKey) return null;
  return createClient(cfg.url, cfg.serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function extractBearerToken(req: Request): string {
  const authHeader = String(req.headers.authorization || '');
  return authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
}

interface VerifiedUser {
  id: string;
  email: string;
  role: 'user' | 'admin';
  isSuspended: boolean;
}

async function verifySupabaseBearerUser(
  req: Request
): Promise<
  | { ok: true; user: VerifiedUser; bearerToken: string }
  | { ok: false; status: number; code: string; error: string }
> {
  const bearerToken = extractBearerToken(req);
  if (!bearerToken) {
    return {
      ok: false,
      status: 401,
      code: 'AUTH_REQUIRED',
      error: 'Silakan masuk ke akun Anda terlebih dahulu untuk menggunakan AI Agent pribadi.',
    };
  }

  const cfg = getSupabaseServerConfig();
  if (!cfg.url || (!cfg.publicKey && !cfg.serviceKey)) {
    return {
      ok: false,
      status: 503,
      code: 'SUPABASE_NOT_CONFIGURED',
      error: 'Konfigurasi Supabase di server belum lengkap.',
    };
  }

  const verifier = createClient(cfg.url, cfg.serviceKey || cfg.publicKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: cfg.serviceKey
      ? undefined
      : { headers: { Authorization: `Bearer ${bearerToken}` } },
  });

  const { data: authData, error: authErr } = await verifier.auth.getUser(bearerToken);
  if (authErr || !authData?.user) {
    return {
      ok: false,
      status: 401,
      code: 'AUTH_INVALID',
      error: 'Sesi akun Anda tidak valid atau telah kedaluwarsa. Silakan masuk ulang.',
    };
  }

  let role: 'user' | 'admin' = 'user';
  let isSuspended = false;
  try {
    const { data: prof } = await verifier
      .from('profiles')
      .select('role, is_suspended')
      .eq('id', authData.user.id)
      .maybeSingle();
    if (prof) {
      role = prof.role === 'admin' ? 'admin' : 'user';
      isSuspended = Boolean(prof.is_suspended);
    }
  } catch {
    // Ignore if profiles table is not yet initialized
  }

  if (isSuspended) {
    return {
      ok: false,
      status: 403,
      code: 'ACCOUNT_SUSPENDED',
      error: 'Akun Anda sedang ditangguhkan oleh Administrator.',
    };
  }

  return {
    ok: true,
    bearerToken,
    user: {
      id: authData.user.id,
      email: authData.user.email || '',
      role,
      isSuspended,
    },
  };
}

function isMissingRelationError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    err.code === '42883' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table') ||
    msg.includes('could not find the function')
  );
}

function getEncryptionSecret(): string {
  return (
    process.env.AI_CREDENTIAL_ENCRYPTION_KEY ||
    process.env.ai_credential_encryption_key ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.supabase_service_role_key ||
    ''
  ).trim();
}

function getEncryptionSecretsToTry(): string[] {
  return [
    (process.env.AI_CREDENTIAL_ENCRYPTION_KEY || '').trim(),
    (process.env.ai_credential_encryption_key || '').trim(),
    (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
    (process.env.supabase_service_role_key || '').trim(),
  ].filter((s, idx, arr) => Boolean(s) && arr.indexOf(s) === idx);
}

function isSelfHostKeyLinkingEnabled(): boolean {
  const flag = (process.env.ENABLE_SELF_HOST_KEY_LINKING || '').trim().toLowerCase();
  if (flag === 'false' || flag === '0') return false;
  return Boolean(getEncryptionSecret());
}

function encryptAccountApiKey(plaintext: string): string | null {
  const secret = getEncryptionSecret();
  const clean = plaintext.trim();
  if (!secret || !clean) return null;
  const keyBuf = crypto.createHash('sha256').update(secret).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', keyBuf, iv);
  const encrypted = Buffer.concat([cipher.update(clean, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

function decryptAccountApiKey(rawEncrypted: string): string | null {
  if (!rawEncrypted.startsWith('v1:')) return null;
  const parts = rawEncrypted.split(':');
  if (parts.length !== 4) return null;
  const iv = Buffer.from(parts[1], 'base64');
  const tag = Buffer.from(parts[2], 'base64');
  const ciphertext = Buffer.from(parts[3], 'base64');
  for (const secret of getEncryptionSecretsToTry()) {
    try {
      const keyBuf = crypto.createHash('sha256').update(secret).digest();
      const decipher = crypto.createDecipheriv('aes-256-gcm', keyBuf, iv);
      decipher.setAuthTag(tag);
      const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
      if (decrypted.trim()) return decrypted.trim();
    } catch {
      // Try next secret candidate
    }
  }
  return null;
}

const MAX_ACCOUNT_API_KEYS = 10;
const KEY_COOLDOWN_MS = 90_000;
const keyCooldownUntil = new Map<string, number>();

interface AccountKeyEntry {
  id: string;
  label: string;
  apiKey: string;
  maskedKey: string;
  enabled: boolean;
  addedAt: string;
}

interface AccountKeySummary {
  id: string;
  label: string;
  maskedKey: string;
  enabled: boolean;
  isPrimary: boolean;
  addedAt: string;
  coolingDownUntil?: number;
}

function maskApiKey(rawKey: string): string {
  const clean = rawKey.trim();
  if (clean.length <= 8) return '••••';
  return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
}

function parseDecryptedKeyring(rawPlaintext: string, fallbackLabel = 'Gemini Pribadi'): AccountKeyEntry[] {
  const trimmed = rawPlaintext.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { version?: number; keys?: Partial<AccountKeyEntry>[] };
      if (parsed && Array.isArray(parsed.keys)) {
        return parsed.keys
          .map((item, idx) => {
            const apiKey = typeof item?.apiKey === 'string' ? item.apiKey.trim() : '';
            if (!apiKey) return null;
            return {
              id: typeof item?.id === 'string' && item.id.trim() ? item.id.trim() : `k_${idx + 1}`,
              label:
                typeof item?.label === 'string' && item.label.trim()
                  ? item.label.trim().slice(0, 60)
                  : `Kunci #${idx + 1}`,
              apiKey,
              maskedKey:
                typeof item?.maskedKey === 'string' && item.maskedKey.trim()
                  ? item.maskedKey.trim()
                  : maskApiKey(apiKey),
              enabled: item?.enabled !== false,
              addedAt:
                typeof item?.addedAt === 'string' && item.addedAt.trim()
                  ? item.addedAt.trim()
                  : new Date().toISOString(),
            } as AccountKeyEntry;
          })
          .filter((x): x is AccountKeyEntry => Boolean(x))
          .slice(0, MAX_ACCOUNT_API_KEYS);
      }
    } catch {
      // Fall through to legacy single-key format
    }
  }
  return [
    {
      id: 'k_primary',
      label: fallbackLabel || 'Gemini Pribadi',
      apiKey: trimmed,
      maskedKey: maskApiKey(trimmed),
      enabled: true,
      addedAt: new Date().toISOString(),
    },
  ];
}

function serializeKeyring(keys: AccountKeyEntry[]): string {
  return JSON.stringify({
    version: 2,
    keys: keys.slice(0, MAX_ACCOUNT_API_KEYS),
  });
}

function summarizeKeyring(keys: AccountKeyEntry[]): {
  keyLabel: string;
  activeKeyCount: number;
  summaries: AccountKeySummary[];
} {
  const now = Date.now();
  const summaries: AccountKeySummary[] = keys.map((k, idx) => {
    const cd = keyCooldownUntil.get(k.id);
    return {
      id: k.id,
      label: k.label,
      maskedKey: k.maskedKey || maskApiKey(k.apiKey),
      enabled: k.enabled,
      isPrimary: idx === 0,
      addedAt: k.addedAt,
      coolingDownUntil: cd && cd > now ? cd : undefined,
    };
  });
  const active = keys.filter((k) => k.enabled);
  const primary = active[0] ?? keys[0];
  const keyLabel = primary
    ? active.length > 1
      ? `${primary.label} (+${active.length - 1} cadangan)`
      : primary.label
    : '';
  return {
    keyLabel,
    activeKeyCount: active.length,
    summaries,
  };
}

function isKeyQuotaOrRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  return (
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('503') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable')
  );
}

function isKeyInvalidAuthError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  return (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('401') ||
    lower.includes('403') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated')
  );
}

const credentialRateBuckets = new Map<string, number[]>();
const CREDENTIAL_RATE_WINDOW_MS = 15 * 60 * 1000;
const CREDENTIAL_RATE_MAX = 10;

function checkCredentialRateLimit(userId: string): boolean {
  const now = Date.now();
  const recent = (credentialRateBuckets.get(userId) ?? []).filter(
    (ts) => now - ts < CREDENTIAL_RATE_WINDOW_MS
  );
  if (recent.length >= CREDENTIAL_RATE_MAX) {
    credentialRateBuckets.set(userId, recent);
    return false;
  }
  recent.push(now);
  credentialRateBuckets.set(userId, recent);
  return true;
}

async function verifyGeminiApiKeyLive(apiKey: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {
      method: 'GET',
      headers: {
        'x-goog-api-key': apiKey,
        'User-Agent': 'aistudio-build',
      },
    });
    if (res.ok || res.status === 429) {
      return { ok: true };
    }
    const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    const msg = String(data?.error?.message || `HTTP ${res.status}`);
    const lower = msg.toLowerCase();
    if (
      res.status === 400 ||
      res.status === 401 ||
      res.status === 403 ||
      lower.includes('api_key_invalid') ||
      lower.includes('api key not valid') ||
      lower.includes('permission_denied') ||
      lower.includes('unauthenticated')
    ) {
      return {
        ok: false,
        error:
          'Gemini API Key tidak valid atau belum aktif. Pastikan Anda menyalin seluruh kunci dari Google AI Studio (aistudio.google.com/apikey).',
      };
    }
    return {
      ok: false,
      error: `Gagal menguji koneksi ke Google Gemini (${msg}). Coba beberapa saat lagi.`,
    };
  } catch {
    return {
      ok: false,
      error: 'Gagal menghubungi server Google Gemini untuk memverifikasi API key. Periksa koneksi internet.',
    };
  }
}

interface AccountAgentProfileRecord {
  mentorName: string;
  coachingStyle: 'friendly' | 'examiner' | 'step-by-step';
  targetGoal: string;
  customInstructions: string;
  personalizeWithProgress: boolean;
}

interface DailyUsageRecord {
  usageDate: string;
  tutorCount: number;
  writingCount: number;
  speakingCount: number;
  explainCount: number;
  totalCount: number;
  lastUsedAt: string | null;
}

type AiUsageFeature = 'tutor' | 'writing' | 'speaking' | 'explain';

function getUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyDailyUsage(usageDate = getUtcDateKey()): DailyUsageRecord {
  return {
    usageDate,
    tutorCount: 0,
    writingCount: 0,
    speakingCount: 0,
    explainCount: 0,
    totalCount: 0,
    lastUsedAt: null,
  };
}

const memoryDailyUsage = new Map<string, DailyUsageRecord>();

async function resolvePerAccountKeyPool(userId: string): Promise<
  | {
      ok: true;
      keys: AccountKeyEntry[];
      keyLabel: string;
      activeKeyCount: number;
      summaries: AccountKeySummary[];
      schemaReady: true;
    }
  | {
      ok: false;
      status: number;
      code: string;
      error: string;
      schemaReady: boolean;
      serverReady: boolean;
      keys?: AccountKeySummary[];
    }
> {
  const serviceClient = getSupabaseServiceClient();
  if (!serviceClient) {
    return {
      ok: false,
      status: 503,
      code: 'SERVER_SUPABASE_NOT_READY',
      schemaReady: false,
      serverReady: false,
      error:
        'Server belum memiliki kunci akses Supabase (supabase_service_role_key) untuk membaca kredensial AI per akun.',
    };
  }

  const { data: cred, error: credErr } = await serviceClient
    .from('user_ai_credentials')
    .select('gemini_api_key, encrypted_api_key, vault_secret_name, key_label, is_active')
    .eq('user_id', userId)
    .maybeSingle();

  if (credErr) {
    if (isMissingRelationError(credErr)) {
      return {
        ok: false,
        status: 503,
        code: 'SCHEMA_NOT_READY',
        schemaReady: false,
        serverReady: true,
        error:
          'Tabel user_ai_credentials belum tersedia di Supabase. Jalankan ulang file supabase/schema.sql di Supabase SQL Editor.',
      };
    }
    return {
      ok: false,
      status: 500,
      code: 'CREDENTIAL_LOOKUP_ERROR',
      schemaReady: true,
      serverReady: true,
      error: 'Gagal memeriksa status koneksi AI akun di server.',
    };
  }

  if (!cred || cred.is_active === false) {
    return {
      ok: false,
      status: 403,
      code: 'ACCOUNT_AI_NOT_LINKED',
      schemaReady: true,
      serverReady: true,
      error:
        'Koneksi AI untuk akun ini belum tertaut. Tautkan minimal satu Gemini API Key pada menu Pengaturan.',
      keys: [],
    };
  }

  const fallbackLabel =
    typeof cred.key_label === 'string' && cred.key_label.trim()
      ? cred.key_label.trim()
      : 'AI Akun Pribadi';
  let resolvedRaw = '';
  const vaultName = typeof cred.vault_secret_name === 'string' ? cred.vault_secret_name.trim() : '';
  if (vaultName) {
    const { data: vaultSecret } = await serviceClient.rpc('get_user_vault_secret', {
      p_secret_name: vaultName,
    });
    if (typeof vaultSecret === 'string' && vaultSecret.trim()) {
      resolvedRaw = vaultSecret.trim();
    }
  }

  if (!resolvedRaw && typeof cred.encrypted_api_key === 'string' && cred.encrypted_api_key.trim()) {
    const decrypted = decryptAccountApiKey(cred.encrypted_api_key.trim());
    if (decrypted) resolvedRaw = decrypted;
  }

  if (!resolvedRaw && typeof cred.gemini_api_key === 'string' && cred.gemini_api_key.trim()) {
    resolvedRaw = cred.gemini_api_key.trim();
  }

  const keys = parseDecryptedKeyring(resolvedRaw, fallbackLabel);
  if (keys.length === 0) {
    return {
      ok: false,
      status: 403,
      code: 'ACCOUNT_AI_NOT_LINKED',
      schemaReady: true,
      serverReady: true,
      error:
        'Koneksi AI untuk akun ini belum memiliki kunci Gemini aktif. Tambahkan kunci Gemini di Pengaturan.',
      keys: [],
    };
  }

  const { keyLabel, activeKeyCount, summaries } = summarizeKeyring(keys);
  return {
    ok: true,
    keys,
    keyLabel,
    activeKeyCount,
    summaries,
    schemaReady: true,
  };
}

async function saveAccountKeyPool(
  serviceClient: SupabaseClient,
  userId: string,
  keys: AccountKeyEntry[]
): Promise<{ ok: true; keyLabel: string; activeKeyCount: number; summaries: AccountKeySummary[] } | { ok: false; status: number; code?: string; error: string }> {
  if (keys.length === 0) {
    const { error } = await serviceClient
      .from('user_ai_credentials')
      .delete()
      .eq('user_id', userId);
    if (error && !isMissingRelationError(error)) {
      return { ok: false, status: 500, error: 'Gagal menghapus koneksi AI akun.' };
    }
    return { ok: true, keyLabel: '', activeKeyCount: 0, summaries: [] };
  }

  const serialized = serializeKeyring(keys);
  const encrypted = encryptAccountApiKey(serialized);
  if (!encrypted) {
    return { ok: false, status: 500, error: 'Gagal mengenkripsi kredensial AI di server.' };
  }

  const { keyLabel, activeKeyCount, summaries } = summarizeKeyring(keys);
  const { error } = await serviceClient.from('user_ai_credentials').upsert(
    {
      user_id: userId,
      encrypted_api_key: encrypted,
      gemini_api_key: null,
      vault_secret_name: null,
      key_label: keyLabel || 'Gemini Pribadi',
      is_active: true,
    },
    { onConflict: 'user_id' }
  );

  if (error) {
    if (isMissingRelationError(error)) {
      return {
        ok: false,
        status: 503,
        code: 'SCHEMA_NOT_READY',
        error: 'Tabel user_ai_credentials belum dibuat di Supabase. Jalankan supabase/schema.sql terlebih dahulu.',
      };
    }
    const detail = error.message || '';
    if (detail.toLowerCase().includes('encrypted_api_key') || error.code === 'PGRST204' || error.code === '42703') {
      return {
        ok: false,
        status: 503,
        code: 'SCHEMA_COLUMN_MISSING',
        error: 'Kolom encrypted_api_key belum ada di tabel user_ai_credentials. Jalankan ulang supabase/schema.sql di SQL Editor Supabase.',
      };
    }
    return { ok: false, status: 500, error: `Gagal menyimpan koneksi AI akun ke database: ${detail || 'kesalahan tidak diketahui'}.` };
  }

  return { ok: true, keyLabel, activeKeyCount, summaries };
}

async function executeWithAccountKeyFailover<T>(
  pool: AccountKeyEntry[],
  runner: (ai: GoogleGenAI, entry: AccountKeyEntry) => Promise<T>
): Promise<{ result: T; usedKeyLabel: string; usedKeyId: string; switchedFrom?: string }> {
  const enabledKeys = pool.filter((k) => k.enabled);
  if (enabledKeys.length === 0) {
    throw new Error(
      'Semua Gemini API Key pada akun Anda sedang dinonaktifkan. Aktifkan minimal satu kunci di Pengaturan.'
    );
  }

  const now = Date.now();
  const ready = enabledKeys.filter((k) => (keyCooldownUntil.get(k.id) ?? 0) <= now);
  const cooling = enabledKeys.filter((k) => (keyCooldownUntil.get(k.id) ?? 0) > now);
  const ordered = [...ready, ...cooling];

  let lastErr: unknown = null;
  let firstFailedLabel: string | undefined;

  for (let i = 0; i < ordered.length; i += 1) {
    const entry = ordered[i];
    const ai = createAiClientFromKey(entry.apiKey);
    try {
      const result = await runner(ai, entry);
      keyCooldownUntil.delete(entry.id);
      return {
        result,
        usedKeyLabel: entry.label,
        usedKeyId: entry.id,
        switchedFrom: firstFailedLabel,
      };
    } catch (err) {
      lastErr = err;
      const canFailover =
        ordered.length > 1 && (isKeyQuotaOrRateLimitError(err) || isKeyInvalidAuthError(err));
      if (isKeyQuotaOrRateLimitError(err)) {
        keyCooldownUntil.set(entry.id, Date.now() + KEY_COOLDOWN_MS);
      }
      if (!canFailover) {
        throw err;
      }
      if (!firstFailedLabel) {
        firstFailedLabel = entry.label;
      }
      console.warn(
        `[AI-Pool] Key "${entry.label}" (${entry.maskedKey}) gagal/limit, berpindah ke kunci berikutnya (${i + 2}/${ordered.length}).`
      );
    }
  }

  if (lastErr instanceof Error && isKeyQuotaOrRateLimitError(lastErr) && ordered.length > 1) {
    throw new Error(
      `429 RESOURCE_EXHAUSTED: Semua ${ordered.length} kunci Gemini aktif di akun Anda sedang mencapai batas kuota. Tunggu beberapa menit atau tambahkan kunci cadangan.`
    );
  }
  throw lastErr ?? new Error('Gagal memanggil layanan AI Gemini.');
}

async function fetchAccountAgentProfile(userId: string): Promise<AccountAgentProfileRecord | undefined> {
  const serviceClient = getSupabaseServiceClient();
  if (!serviceClient) return undefined;
  try {
    const { data, error } = await serviceClient
      .from('user_ai_agents')
      .select('mentor_name, coaching_style, target_goal, custom_instructions, personalize_with_progress')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) return undefined;
    const style =
      data.coaching_style === 'examiner' || data.coaching_style === 'step-by-step'
        ? data.coaching_style
        : 'friendly';
    return {
      mentorName: String(data.mentor_name || 'Tutor AI Pribadi').slice(0, 50),
      coachingStyle: style,
      targetGoal: String(data.target_goal || '').slice(0, 120),
      customInstructions: String(data.custom_instructions || '').slice(0, 600),
      personalizeWithProgress: data.personalize_with_progress !== false,
    };
  } catch {
    return undefined;
  }
}

async function fetchAccountUsageToday(userId: string): Promise<DailyUsageRecord> {
  const today = getUtcDateKey();
  const memKey = `${userId}:${today}`;
  const serviceClient = getSupabaseServiceClient();
  if (!serviceClient) {
    return memoryDailyUsage.get(memKey) ?? createEmptyDailyUsage(today);
  }
  try {
    const { data, error } = await serviceClient
      .from('user_ai_usage_daily')
      .select('usage_date, tutor_count, writing_count, speaking_count, explain_count, total_count, last_used_at')
      .eq('user_id', userId)
      .eq('usage_date', today)
      .maybeSingle();
    if (error) {
      return memoryDailyUsage.get(memKey) ?? createEmptyDailyUsage(today);
    }
    if (!data) return createEmptyDailyUsage(today);
    return {
      usageDate: String(data.usage_date || today),
      tutorCount: Number(data.tutor_count || 0),
      writingCount: Number(data.writing_count || 0),
      speakingCount: Number(data.speaking_count || 0),
      explainCount: Number(data.explain_count || 0),
      totalCount: Number(data.total_count || 0),
      lastUsedAt: data.last_used_at ? String(data.last_used_at) : null,
    };
  } catch {
    return memoryDailyUsage.get(memKey) ?? createEmptyDailyUsage(today);
  }
}

async function recordAccountAiUsage(
  userId: string,
  feature: AiUsageFeature
): Promise<DailyUsageRecord> {
  const today = getUtcDateKey();
  const memKey = `${userId}:${today}`;
  const serviceClient = getSupabaseServiceClient();

  if (serviceClient) {
    try {
      const { data, error } = await serviceClient.rpc('increment_user_ai_usage', {
        p_user_id: userId,
        p_feature: feature,
      });
      const row = Array.isArray(data) ? data[0] : data;
      if (!error && row) {
        const mapped: DailyUsageRecord = {
          usageDate: String(row.usage_date || today),
          tutorCount: Number(row.tutor_count || 0),
          writingCount: Number(row.writing_count || 0),
          speakingCount: Number(row.speaking_count || 0),
          explainCount: Number(row.explain_count || 0),
          totalCount: Number(row.total_count || 0),
          lastUsedAt: row.last_used_at ? String(row.last_used_at) : new Date().toISOString(),
        };
        memoryDailyUsage.set(memKey, mapped);
        return mapped;
      }
    } catch {
      // Fall back to non-blocking memory counter below
    }
  }

  const prev = memoryDailyUsage.get(memKey) ?? createEmptyDailyUsage(today);
  const next: DailyUsageRecord = {
    usageDate: today,
    tutorCount: prev.tutorCount + (feature === 'tutor' ? 1 : 0),
    writingCount: prev.writingCount + (feature === 'writing' ? 1 : 0),
    speakingCount: prev.speakingCount + (feature === 'speaking' ? 1 : 0),
    explainCount: prev.explainCount + (feature === 'explain' ? 1 : 0),
    totalCount: prev.totalCount + 1,
    lastUsedAt: new Date().toISOString(),
  };
  memoryDailyUsage.set(memKey, next);
  return next;
}

function isTransientAiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  return (
    lower.includes('429') ||
    lower.includes('503') ||
    lower.includes('500') ||
    lower.includes('resource_exhausted') ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('rate limit') ||
    lower.includes('quota')
  );
}

function isModelFallbackError(err: unknown): boolean {
  if (isTransientAiError(err)) return true;
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  return lower.includes('404') || lower.includes('not_found') || lower.includes('not found');
}

async function generateWithFallback(
  ai: GoogleGenAI,
  options: {
    models: string[];
    contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'];
    config?: Record<string, unknown>;
    retriesPerModel?: number;
    timeoutMs?: number;
  }
) {
  const { models, contents, config = {}, retriesPerModel = 2, timeoutMs } = options;
  let lastErr: unknown = null;

  for (const model of models) {
    // Strip thinkingConfig on lite/transcribe models so fallback runs at maximum speed
    const effectiveConfig = { ...config };
    if (
      model.startsWith('gemini-3.1-flash-lite') ||
      model.startsWith('gemini-3.5-flash-lite') ||
      model.startsWith('gemini-3.5-transcribe')
    ) {
      delete effectiveConfig.thinkingConfig;
    }

    for (let attempt = 0; attempt < retriesPerModel; attempt++) {
      let timer: ReturnType<typeof setTimeout> | null = null;
      try {
        const callPromise = ai.models.generateContent({
          model,
          contents,
          config: Object.keys(effectiveConfig).length > 0 ? effectiveConfig : undefined,
        });
        if (timeoutMs && timeoutMs > 0) {
          const timeoutPromise = new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
              reject(
                new Error(
                  `504 timeout: Model ${model} melewati batas waktu (${Math.round(timeoutMs / 1000)} detik).`
                )
              );
            }, timeoutMs);
          });
          return await Promise.race([callPromise, timeoutPromise]);
        }
        return await callPromise;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`[AI] model=${model} attempt=${attempt + 1} failed:`, msg.slice(0, 300));

        const isTimeoutErr = msg.includes('504 timeout') || /timeout|timed out/i.test(msg);
        if (!isTimeoutErr && !isModelFallbackError(err)) {
          throw err;
        }
        // On timeout or quota (429), immediately switch to next fallback model
        if (isTimeoutErr || msg.includes('429') || msg.toLowerCase().includes('resource_exhausted')) {
          break;
        }
        if (attempt < retriesPerModel - 1) {
          await new Promise((r) => setTimeout(r, 900 * (attempt + 1)));
        }
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
  }

  throw lastErr ?? new Error('Gagal menghubungi layanan AI Gemini.');
}

function handleApiError(res: Response, err: unknown, fallbackMsg: string) {
  const rawMessage = err instanceof Error ? err.message : fallbackMsg;
  const lower = rawMessage.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    res.status(403).json({
      error:
        'Kunci Gemini yang tertaut pada akun ini tidak valid atau belum memiliki izin. Hubungi Administrator untuk memperbarui tautan kunci akun di Supabase.',
    });
    return;
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    res.status(429).json({
      error:
        'Kuota API Gemini pada akun Anda saat ini sedang penuh. Tunggu sebentar lalu coba lagi.',
    });
    return;
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('overloaded')) {
    res.status(503).json({
      error:
        'Server AI Gemini sedang sibuk sementara. Silakan tunggu beberapa detik lalu kirim ulang.',
    });
    return;
  }
  res.status(500).json({ error: rawMessage || fallbackMsg });
}

interface LearnerContextPayload {
  displayName?: string;
  mentorName?: string;
  coachingStyle?: 'friendly' | 'examiner' | 'step-by-step';
  targetGoal?: string;
  customInstructions?: string;
  jlptStage?: string;
  weakItems?: string[];
  recentExams?: string[];
  recentStudioMemory?: string[];
  streakDays?: number;
}

function mergeLearnerContextWithAgent(
  ctx: LearnerContextPayload | undefined,
  agent: AccountAgentProfileRecord | undefined
): LearnerContextPayload | undefined {
  if (!agent) return ctx;
  return {
    ...(ctx ?? {}),
    mentorName: (ctx?.mentorName || agent.mentorName || '').trim() || undefined,
    coachingStyle: ctx?.coachingStyle ?? agent.coachingStyle,
    targetGoal: (ctx?.targetGoal || agent.targetGoal || '').trim() || undefined,
    customInstructions:
      (ctx?.customInstructions || agent.customInstructions || '').trim() || undefined,
  };
}

function formatLearnerContextPrompt(ctx?: LearnerContextPayload): string {
  if (!ctx || typeof ctx !== 'object') return '';
  const lines: string[] = [];
  if (ctx.mentorName) {
    lines.push(`- Nama panggilan kamu (AI Agent milik akun ini): ${String(ctx.mentorName).slice(0, 50)}`);
  }
  if (ctx.displayName) {
    lines.push(`- Nama pelajar: ${String(ctx.displayName).slice(0, 60)}`);
  }
  if (ctx.targetGoal) {
    lines.push(`- Target pribadi pelajar: ${String(ctx.targetGoal).slice(0, 120)}`);
  }
  if (ctx.customInstructions) {
    lines.push(
      `- Instruksi kebiasaan khusus dari pelajar (ikuti secara konsisten): ${String(ctx.customInstructions).slice(0, 600)}`
    );
  }
  if (ctx.jlptStage) {
    lines.push(`- Posisi belajar Bahasa Jepang saat ini: ${String(ctx.jlptStage).slice(0, 60)}`);
  }
  if (typeof ctx.streakDays === 'number' && ctx.streakDays > 0) {
    lines.push(`- Konsistensi streak belajar: ${ctx.streakDays} hari`);
  }
  if (Array.isArray(ctx.recentExams) && ctx.recentExams.length > 0) {
    lines.push(
      `- Riwayat skor simulasi terakhir: ${ctx.recentExams
        .slice(0, 5)
        .map((s) => String(s).slice(0, 80))
        .join('; ')}`
    );
  }
  if (Array.isArray(ctx.recentStudioMemory) && ctx.recentStudioMemory.length > 0) {
    lines.push(
      `- Memori riwayat Writing & Speaking akun ini (bandingkan perkembangan & perhatikan pola kesalahan berulang):\n  ${ctx.recentStudioMemory
        .slice(0, 5)
        .map((s) => `• ${String(s).slice(0, 220)}`)
        .join('\n  ')}`
    );
  }
  if (Array.isArray(ctx.weakItems) && ctx.weakItems.length > 0) {
    lines.push(
      `- Materi SRS yang masih sering salah / rawan lupa: ${ctx.weakItems
        .slice(0, 8)
        .map((s) => String(s).slice(0, 90))
        .join(', ')}`
    );
  }

  const styleGuide =
    ctx.coachingStyle === 'examiner'
      ? 'Gaya mengajar pilihan pelajar: TEGAS & OBJEKTIF ala Penguji Resmi (langsung tunjukkan celah kesalahan, beri standar skor ketat, tetap suportif).'
      : ctx.coachingStyle === 'step-by-step'
      ? 'Gaya mengajar pilihan pelajar: SUPER DETAIL LANGKAH-DEMI-LANGKAH (uraikan pelan-pelan dari konsep paling dasar dengan analogi sederhana).'
      : 'Gaya mengajar pilihan pelajar: RAMAH, SABAR & MEMOTIVASI (hangat, membesarkan hati, bahasa sehari-hari yang ringan).';

  if (lines.length === 0) {
    return `\n\nPREFERENSI AKUN PELAJAR:\n${styleGuide}`;
  }

  return `\n\nPROFIL & MEMORI AKUN PELAJAR (gunakan secara alami untuk mempersonalisasi penilaian, perbandingan progres, & latihan):\n${lines.join('\n')}\n${styleGuide}`;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const cfg = getSupabaseServerConfig();
    res.json({
      ok: true,
      perAccountAiMode: true,
      hasSupabaseServiceKey: Boolean(cfg.url && cfg.serviceKey),
      hasEncryptionKey: Boolean(getEncryptionSecret()),
      selfHostKeyLinkingEnabled: isSelfHostKeyLinkingEnabled(),
    });
  });

  // ---------------------------------------------------------------------------
  // 0a. GET /api/ai/account-status — Status Read-Only Koneksi AI & Aktivitas Hari Ini
  // ---------------------------------------------------------------------------
  app.get('/api/ai/account-status', async (req: Request, res: Response) => {
    try {
      const driveCacheConfigured = getDriveBridgeConfig().configured;
      const selfHostKeyLinkingEnabled = isSelfHostKeyLinkingEnabled();
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(200).json({
          authenticated: false,
          isLinked: false,
          keyLabel: '',
          keys: [],
          activeKeyCount: 0,
          driveCacheConfigured,
          selfHostKeyLinkingEnabled,
          schemaReady: true,
          serverReady: Boolean(getSupabaseServiceClient()),
          reason: auth.error,
          usageToday: createEmptyDailyUsage(),
        });
        return;
      }

      const [credResult, agentProfile, usageToday] = await Promise.all([
        resolvePerAccountKeyPool(auth.user.id),
        fetchAccountAgentProfile(auth.user.id),
        fetchAccountUsageToday(auth.user.id),
      ]);

      if (!credResult.ok) {
        res.json({
          authenticated: true,
          isLinked: false,
          keyLabel: '',
          keys: credResult.keys ?? [],
          activeKeyCount: 0,
          driveCacheConfigured,
          selfHostKeyLinkingEnabled,
          schemaReady: credResult.schemaReady,
          serverReady: credResult.serverReady,
          reason: credResult.error,
          agentProfile,
          usageToday,
        });
        return;
      }

      res.json({
        authenticated: true,
        isLinked: credResult.activeKeyCount > 0,
        keyLabel: credResult.keyLabel,
        keys: credResult.summaries,
        activeKeyCount: credResult.activeKeyCount,
        driveCacheConfigured,
        selfHostKeyLinkingEnabled,
        schemaReady: true,
        serverReady: true,
        agentProfile,
        usageToday,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memuat status AI akun.',
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 0b. PUT /api/ai/agent-profile — Simpan Profil & Instruksi Khusus AI Agent Pribadi
  // ---------------------------------------------------------------------------
  app.put('/api/ai/agent-profile', async (req: Request, res: Response) => {
    try {
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      const body = (req.body ?? {}) as Partial<AccountAgentProfileRecord>;
      const mentorName = String(body.mentorName || 'Tutor AI Pribadi').trim().slice(0, 50) || 'Tutor AI Pribadi';
      const coachingStyle =
        body.coachingStyle === 'examiner' || body.coachingStyle === 'step-by-step'
          ? body.coachingStyle
          : 'friendly';
      const targetGoal = String(body.targetGoal || '').trim().slice(0, 120);
      const customInstructions = String(body.customInstructions || '').trim().slice(0, 600);
      const personalizeWithProgress = body.personalizeWithProgress !== false;

      const serviceClient = getSupabaseServiceClient();
      if (serviceClient) {
        const { error } = await serviceClient.from('user_ai_agents').upsert(
          {
            user_id: auth.user.id,
            mentor_name: mentorName,
            coaching_style: coachingStyle,
            target_goal: targetGoal,
            custom_instructions: customInstructions,
            personalize_with_progress: personalizeWithProgress,
          },
          { onConflict: 'user_id' }
        );
        if (error && !isMissingRelationError(error)) {
          res.status(500).json({ error: 'Gagal menyimpan profil AI Agent ke database.' });
          return;
        }
      }

      res.json({
        ok: true,
        agentProfile: {
          mentorName,
          coachingStyle,
          targetGoal,
          customInstructions,
          personalizeWithProgress,
        },
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan profil AI Agent.',
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 0b-2. PUT / PATCH / DELETE /api/ai/account-credential — Pool Multi-API-Key Gemini
  // Mendukung hingga 10 kunci terenkripsi AES-256-GCM per akun (Admin maupun Pengguna)
  // dengan failover otomatis saat 429/limit.
  // ---------------------------------------------------------------------------
  app.put('/api/ai/account-credential', async (req: Request, res: Response) => {
    try {
      if (!isSelfHostKeyLinkingEnabled()) {
        res.status(403).json({
          code: 'SELF_HOST_MODE_REQUIRED',
          error:
            'Penautan kunci mandiri via API sedang dinonaktifkan oleh konfigurasi server.',
        });
        return;
      }

      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      if (!checkCredentialRateLimit(auth.user.id)) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          error: 'Terlalu banyak percobaan pembaruan koneksi AI. Tunggu beberapa menit lalu coba lagi.',
        });
        return;
      }

      const serviceClient = getSupabaseServiceClient();
      if (!serviceClient) {
        res.status(503).json({
          code: 'SERVER_SUPABASE_NOT_READY',
          error: 'Server belum memiliki SUPABASE_SERVICE_ROLE_KEY untuk menyimpan koneksi AI.',
        });
        return;
      }

      const body = (req.body ?? {}) as {
        apiKey?: unknown;
        keyLabel?: unknown;
        skipVerify?: unknown;
        replaceAll?: unknown;
      };
      const rawKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
      const skipVerify = body.skipVerify === true;
      const replaceAll = body.replaceAll === true;

      if (rawKey.length < 20 || rawKey.length > 256 || !/^[\x21-\x7E]+$/.test(rawKey)) {
        res.status(400).json({
          code: 'INVALID_KEY_FORMAT',
          error: 'Format Gemini API Key tidak valid. Pastikan tidak ada spasi atau teks tambahan.',
        });
        return;
      }

      const existing = await resolvePerAccountKeyPool(auth.user.id);
      const currentKeys: AccountKeyEntry[] = !replaceAll && existing.ok ? [...existing.keys] : [];

      if (currentKeys.some((k) => k.apiKey === rawKey)) {
        res.status(409).json({
          code: 'DUPLICATE_KEY',
          error: 'Gemini API Key tersebut sudah terdaftar di pool akun Anda.',
        });
        return;
      }

      if (currentKeys.length >= MAX_ACCOUNT_API_KEYS) {
        res.status(400).json({
          code: 'KEY_POOL_FULL',
          error: `Maksimal ${MAX_ACCOUNT_API_KEYS} kunci Gemini per akun. Hapus salah satu kunci lama terlebih dahulu.`,
        });
        return;
      }

      const keyLabel =
        (typeof body.keyLabel === 'string' ? body.keyLabel.trim().slice(0, 60) : '') ||
        (currentKeys.length === 0 ? 'Kunci Utama' : `Kunci Cadangan #${currentKeys.length}`);

      if (!skipVerify) {
        const verification = await verifyGeminiApiKeyLive(rawKey);
        if (!verification.ok) {
          res.status(400).json({
            code: 'KEY_VERIFICATION_FAILED',
            error: verification.error,
          });
          return;
        }
      }

      const newEntry: AccountKeyEntry = {
        id: `k_${crypto.randomBytes(5).toString('hex')}`,
        label: keyLabel,
        apiKey: rawKey,
        maskedKey: maskApiKey(rawKey),
        enabled: true,
        addedAt: new Date().toISOString(),
      };
      currentKeys.push(newEntry);

      const saved = await saveAccountKeyPool(serviceClient, auth.user.id, currentKeys);
      if (!saved.ok) {
        res.status(saved.status).json({ code: saved.code, error: saved.error });
        return;
      }

      res.json({
        ok: true,
        isLinked: saved.activeKeyCount > 0,
        keyLabel: saved.keyLabel,
        activeKeyCount: saved.activeKeyCount,
        keys: saved.summaries,
        encrypted: true,
      });
    } catch {
      res.status(500).json({
        error: 'Terjadi kesalahan saat menautkan koneksi AI akun.',
      });
    }
  });

  app.patch('/api/ai/account-credential', async (req: Request, res: Response) => {
    try {
      if (!isSelfHostKeyLinkingEnabled()) {
        res.status(403).json({
          code: 'SELF_HOST_MODE_REQUIRED',
          error: 'Pengelolaan pool kunci mandiri sedang dinonaktifkan oleh server.',
        });
        return;
      }

      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      const serviceClient = getSupabaseServiceClient();
      if (!serviceClient) {
        res.status(503).json({ error: 'Server belum terhubung ke Supabase service role.' });
        return;
      }

      const existing = await resolvePerAccountKeyPool(auth.user.id);
      if (!existing.ok) {
        res.status(existing.status).json({ error: existing.error, code: existing.code });
        return;
      }

      const body = (req.body ?? {}) as {
        keyId?: unknown;
        operation?: unknown;
        label?: unknown;
      };
      const keyId = typeof body.keyId === 'string' ? body.keyId.trim() : '';
      const operation = typeof body.operation === 'string' ? body.operation.trim() : '';
      const idx = existing.keys.findIndex((k) => k.id === keyId);
      if (idx === -1) {
        res.status(404).json({ error: 'Kunci API tidak ditemukan pada pool akun Anda.' });
        return;
      }

      const nextKeys = [...existing.keys];
      if (operation === 'set-primary') {
        const [target] = nextKeys.splice(idx, 1);
        target.enabled = true;
        nextKeys.unshift(target);
      } else if (operation === 'toggle-enabled') {
        nextKeys[idx] = { ...nextKeys[idx], enabled: !nextKeys[idx].enabled };
        keyCooldownUntil.delete(nextKeys[idx].id);
      } else if (operation === 'rename') {
        const cleanLabel = typeof body.label === 'string' ? body.label.trim().slice(0, 60) : '';
        if (!cleanLabel) {
          res.status(400).json({ error: 'Label kunci tidak boleh kosong.' });
          return;
        }
        nextKeys[idx] = { ...nextKeys[idx], label: cleanLabel };
      } else if (operation === 'remove') {
        keyCooldownUntil.delete(nextKeys[idx].id);
        nextKeys.splice(idx, 1);
      } else {
        res.status(400).json({ error: 'Operasi pengelolaan kunci tidak dikenali.' });
        return;
      }

      const saved = await saveAccountKeyPool(serviceClient, auth.user.id, nextKeys);
      if (!saved.ok) {
        res.status(saved.status).json({ code: saved.code, error: saved.error });
        return;
      }

      res.json({
        ok: true,
        isLinked: saved.activeKeyCount > 0,
        keyLabel: saved.keyLabel,
        activeKeyCount: saved.activeKeyCount,
        keys: saved.summaries,
      });
    } catch {
      res.status(500).json({ error: 'Gagal memperbarui pool kunci AI akun.' });
    }
  });

  app.delete('/api/ai/account-credential', async (req: Request, res: Response) => {
    try {
      if (!isSelfHostKeyLinkingEnabled()) {
        res.status(403).json({
          code: 'SELF_HOST_MODE_REQUIRED',
          error: 'Penghapusan koneksi mandiri via API sedang dinonaktifkan oleh server.',
        });
        return;
      }

      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      if (!checkCredentialRateLimit(auth.user.id)) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          error: 'Terlalu banyak permintaan. Tunggu beberapa menit lalu coba lagi.',
        });
        return;
      }

      const serviceClient = getSupabaseServiceClient();
      if (!serviceClient) {
        res.status(503).json({ error: 'Server belum terhubung ke Supabase service role.' });
        return;
      }

      const keyId =
        (typeof (req.body as { keyId?: unknown } | undefined)?.keyId === 'string'
          ? String((req.body as { keyId?: string }).keyId).trim()
          : '') ||
        (typeof req.query?.keyId === 'string' ? req.query.keyId.trim() : '');

      if (keyId) {
        const existing = await resolvePerAccountKeyPool(auth.user.id);
        if (existing.ok) {
          const remaining = existing.keys.filter((k) => k.id !== keyId);
          keyCooldownUntil.delete(keyId);
          const saved = await saveAccountKeyPool(serviceClient, auth.user.id, remaining);
          if (!saved.ok) {
            res.status(saved.status).json({ error: saved.error });
            return;
          }
          res.json({
            ok: true,
            isLinked: saved.activeKeyCount > 0,
            keyLabel: saved.keyLabel,
            activeKeyCount: saved.activeKeyCount,
            keys: saved.summaries,
          });
          return;
        }
      }

      const { error } = await serviceClient
        .from('user_ai_credentials')
        .delete()
        .eq('user_id', auth.user.id);

      if (error && !isMissingRelationError(error)) {
        res.status(500).json({ error: 'Gagal memutus koneksi AI akun.' });
        return;
      }

      res.json({ ok: true, isLinked: false, keyLabel: '', activeKeyCount: 0, keys: [] });
    } catch {
      res.status(500).json({ error: 'Terjadi kesalahan saat memutus koneksi AI akun.' });
    }
  });

  // ---------------------------------------------------------------------------
  // 0c. GET /api/admin/ai-usage-summary — Monitoring Read-Only Status & Aktivitas AI (Admin)
  // ---------------------------------------------------------------------------
  app.get('/api/admin/ai-usage-summary', async (req: Request, res: Response) => {
    try {
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }
      if (auth.user.role !== 'admin') {
        res.status(403).json({ error: 'Akses khusus Administrator.' });
        return;
      }

      const serviceClient = getSupabaseServiceClient();
      if (!serviceClient) {
        res.json({
          totalLinkedAccounts: 0,
          totalCallsToday: 0,
          totalCalls30d: 0,
          schemaReady: false,
          byUserId: {},
        });
        return;
      }

      const today = getUtcDateKey();
      const d30 = new Date();
      d30.setUTCDate(d30.getUTCDate() - 30);
      const since30d = d30.toISOString().slice(0, 10);

      const [{ data: creds, error: credErr }, { data: usageRows, error: usageErr }] =
        await Promise.all([
          serviceClient
            .from('user_ai_credentials')
            .select('user_id, key_label, is_active, gemini_api_key, encrypted_api_key, vault_secret_name'),
          serviceClient
            .from('user_ai_usage_daily')
            .select('user_id, usage_date, total_count, last_used_at')
            .gte('usage_date', since30d),
        ]);

      if (isMissingRelationError(credErr) || isMissingRelationError(usageErr)) {
        res.json({
          totalLinkedAccounts: 0,
          totalCallsToday: 0,
          totalCalls30d: 0,
          schemaReady: false,
          byUserId: {},
        });
        return;
      }

      const byUserId: Record<
        string,
        {
          isLinked: boolean;
          keyLabel: string;
          callsToday: number;
          calls30d: number;
          lastUsedAt: string | null;
        }
      > = {};

      let totalLinkedAccounts = 0;
      for (const row of creds ?? []) {
        const hasAnySecret = Boolean(
          row.is_active !== false &&
            ((typeof row.gemini_api_key === 'string' && row.gemini_api_key.trim()) ||
              (typeof row.encrypted_api_key === 'string' && row.encrypted_api_key.trim()) ||
              (typeof row.vault_secret_name === 'string' && row.vault_secret_name.trim()))
        );
        if (hasAnySecret) totalLinkedAccounts += 1;
        byUserId[row.user_id] = {
          isLinked: hasAnySecret,
          keyLabel: typeof row.key_label === 'string' ? row.key_label : '',
          callsToday: 0,
          calls30d: 0,
          lastUsedAt: null,
        };
      }

      let totalCallsToday = 0;
      let totalCalls30d = 0;
      for (const row of usageRows ?? []) {
        const uid = String(row.user_id);
        const cnt = Number(row.total_count || 0);
        const dateStr = String(row.usage_date || '');
        const lastUsed = row.last_used_at ? String(row.last_used_at) : null;
        if (!byUserId[uid]) {
          byUserId[uid] = {
            isLinked: false,
            keyLabel: '',
            callsToday: 0,
            calls30d: 0,
            lastUsedAt: null,
          };
        }
        byUserId[uid].calls30d += cnt;
        totalCalls30d += cnt;
        if (dateStr === today) {
          byUserId[uid].callsToday += cnt;
          totalCallsToday += cnt;
        }
        if (lastUsed && (!byUserId[uid].lastUsedAt || lastUsed > byUserId[uid].lastUsedAt!)) {
          byUserId[uid].lastUsedAt = lastUsed;
        }
      }

      res.json({
        totalLinkedAccounts,
        totalCallsToday,
        totalCalls30d,
        schemaReady: true,
        byUserId,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memuat ringkasan aktivitas AI Admin.',
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 1. POST /api/ai/tutor — Tutor AI Multibahasa Interaktif (Kunci Per Akun)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/tutor', async (req: Request, res: Response) => {
    try {
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      const cred = await resolvePerAccountKeyPool(auth.user.id);
      if (!cred.ok) {
        res.status(cred.status).json({ error: cred.error, code: cred.code });
        return;
      }

      const {
        language = 'all',
        examTarget = '',
        messages = [],
        learnerContext,
        evaluationContext = '',
      } = req.body as {
        language?: string;
        examTarget?: string;
        messages?: { role: 'user' | 'assistant'; content: string }[];
        learnerContext?: LearnerContextPayload;
        evaluationContext?: string;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Pesan pertanyaan tidak boleh kosong.' });
        return;
      }

      const savedAgent = await fetchAccountAgentProfile(auth.user.id);
      const mergedContext = mergeLearnerContextWithAgent(learnerContext, savedAgent);

      const langContext =
        language === 'ja'
          ? 'Bahasa Jepang (JLPT N5 hingga N1: Kanji, Kosakata, Tata Bahasa, Dokkai, Chōkai, Sakubun/Writing, Kaiwa/Speaking)'
          : language === 'en'
          ? 'Bahasa Inggris (TOEFL ITP, TOEFL iBT, IELTS Academic, TOEIC: Vocabulary, Grammar, Reading, Listening, Writing, Speaking)'
          : language === 'ar'
          ? 'Bahasa Arab Fusha (TOAFL UIN/PTKIN: Mufradat, Nahwu & Shorof, Tarakib, Qira’ah, Istima’, Insya’/Writing, Muhadatsah/Speaking)'
          : language === 'ko'
          ? 'Bahasa Korea (TOPIK I 1–2급 & TOPIK II 3–6급: Hangul, Kosakata 어휘, Tata Bahasa 문법, 읽기 Reading, 듣기 Listening, 쓰기 Writing No. 51–54, 말하기 Speaking)'
          : 'Multibahasa (Bahasa Jepang JLPT N5–N1, Bahasa Inggris TOEFL/IELTS/TOEIC, Bahasa Arab TOAFL, Bahasa Korea TOPIK I & II)';

      const personalBlock = formatLearnerContextPrompt(mergedContext);
      const evalBlock = String(evaluationContext || '').trim()
        ? `\n\nKONTEKS HASIL EVALUASI WRITING/SPEAKING YANG SEDANG DIDISKUSIKAN:\n${String(evaluationContext).slice(0, 5000)}\nGunakan konteks evaluasi di atas secara langsung untuk menjawab pertanyaan lanjutan pelajar tentang skor, koreksi kalimat, pelafalan, atau revisi paragraf.`
        : '';

      const systemInstruction = `Kamu adalah AI Agent Tutor & Pemeriksa Bahasa Pribadi di platform Leksika yang sabar, terstruktur, dan ahli membantu pelajar Indonesia benar-benar paham materi dan yakin lulus ujian kemampuan bahasa.

Konteks aktif pelajar: ${langContext}${examTarget ? ` · Target ujian: ${examTarget}` : ''}.${personalBlock}${evalBlock}

ATURAN WAJIB:
1. SELALU jawab dalam Bahasa Indonesia yang alami, hangat, jelas, dan mudah dipahami (jangan gunakan istilah rumit tanpa penjelasan sederhana).
2. Jika menampilkan contoh bahasa Jepang, sertakan furigana/cara baca hiragana + terjemahan Bahasa Indonesia yang akurat.
3. Jika menampilkan contoh bahasa Arab, sertakan harakat lengkap + transliterasi Latin + terjemahan Bahasa Indonesia yang akurat.
4. Jika menampilkan contoh bahasa Korea, sertakan aksara Hangul + romanisasi (Revised Romanization) + terjemahan Bahasa Indonesia yang akurat.
5. Jika menampilkan contoh bahasa Inggris, sertakan terjemahan Bahasa Indonesia dan jelaskan nuansa pemakaiannya di ujian TOEFL/IELTS/TOEIC.
6. Gunakan struktur ringkas dan rapi: (a) Inti Jawaban / Rumus Mudah, (b) Contoh Kontekstual + Terjemahan Indonesia, (c) Jebakan Umum di Ujian & Tips Lulus, dan (d) 1 Pertanyaan Latihan Singkat jika relevan.
7. Panjang jawaban ideal 120–320 kata kecuali pelajar meminta penjelasan panjang atau revisi esai lengkap.`;

      const recentHistory = messages.slice(-12).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '').slice(0, 4000) }],
      }));

      const { result: response, usedKeyLabel } = await executeWithAccountKeyFailover(
        cred.keys,
        (ai) =>
          generateWithFallback(ai, {
            models: ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
            contents: recentHistory,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          })
      );

      const usageToday = await recordAccountAiUsage(auth.user.id, 'tutor');
      res.json({
        reply: (response.text ?? '').trim() || 'Maaf, Tutor AI belum dapat menyusun jawaban. Silakan coba lagi.',
        usedKeyLabel,
        usageToday,
      });
    } catch (err) {
      handleApiError(res, err, 'Gagal menghubungi Tutor AI.');
    }
  });

  // ---------------------------------------------------------------------------
  // 2. POST /api/ai/evaluate-writing — Pemeriksa Esai & Tulisan AI Terstruktur
  // ---------------------------------------------------------------------------
  app.post('/api/ai/evaluate-writing', async (req: Request, res: Response) => {
    try {
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      const cred = await resolvePerAccountKeyPool(auth.user.id);
      if (!cred.ok) {
        res.status(cred.status).json({ error: cred.error, code: cred.code });
        return;
      }

      const {
        language = 'en',
        examTrack = 'ielts',
        taskTitle = '',
        promptBody = '',
        readingExcerpt = '',
        minWords = 0,
        userEssay = '',
        rubricCriteria = [],
        learnerContext,
      } = req.body as {
        language?: 'en' | 'ja' | 'ar' | 'ko';
        examTrack?: string;
        taskTitle?: string;
        promptBody?: string;
        readingExcerpt?: string;
        minWords?: number;
        userEssay?: string;
        rubricCriteria?: { id: string; name: string; description: string }[];
        learnerContext?: LearnerContextPayload;
      };

      const cleanedEssay = String(userEssay || '').trim();
      if (cleanedEssay.length < 15) {
        res.status(400).json({
          error: 'Tuliskan jawaban terlebih dahulu (minimal beberapa kalimat) agar Tutor AI dapat menilai secara akurat.',
        });
        return;
      }

      const savedAgent = await fetchAccountAgentProfile(auth.user.id);
      const mergedContext = mergeLearnerContextWithAgent(learnerContext, savedAgent);

      const isIelts = examTrack === 'ielts';
      const isToeflIbt = examTrack === 'toefl-ibt';
      const maxScore = isIelts ? 9 : isToeflIbt ? 30 : 100;

      const rubricDesc =
        rubricCriteria.length > 0
          ? rubricCriteria.map((c) => `- id: "${c.id}", nama: "${c.name}" (${c.description})`).join('\n')
          : '- id: "task", nama: "Kesesuaian Tugas"\n- id: "coherence", nama: "Alur & Koherensi"\n- id: "lexical", nama: "Kosakata"\n- id: "grammar", nama: "Tata Bahasa"';

      const scoringGuide = isIelts
        ? 'Gunakan skala resmi IELTS Band 0.0 sampai 9.0 dengan kelipatan 0.5 (mis. 6.0, 6.5, 7.0). Skor tiap kriteria juga dalam skala 0.0–9.0.'
        : isToeflIbt
        ? 'Gunakan skala resmi TOEFL iBT 0 sampai 30 untuk overallScore, dan skala 1 sampai 5 untuk skor tiap kriteria rubrik.'
        : 'Gunakan skala 0 sampai 100 untuk overallScore (mis. 78/100) dan skala 1 sampai 10 untuk tiap kriteria.';

      const languageSpecificGuide =
        language === 'ja'
          ? 'Bahasa target adalah BAHASA JEPANG (Sakubun / JLPT). Evaluasi ketepatan partikel (助詞), penggunaan kanji/kana, kesesuaian gaya bahasa (丁寧語 desu/masu atau 普通形), serta kealamian ungkapan. Pada improvedSample dan koreksi, sertakan bacaan hiragana dalam tanda kurung untuk kanji yang agak sulit.'
          : language === 'ar'
          ? 'Bahasa target adalah BAHASA ARAB FUSHA (Insya’ / TOAFL). Evaluasi ketepatan Nahwu (I’rab), Shorof, kesesuaian mudzakkar/muannats, dan pilihan uslub/kosakata Fusha. Pada improvedSample dan bagian corrected, WAJIB sertakan harakat lengkap agar pelajar Indonesia mudah membacanya.'
          : language === 'ko'
          ? 'Bahasa target adalah BAHASA KOREA (TOPIK II 쓰기 / Menulis No. 51–54). Evaluasi penyelesaian tugas, struktur paragraf akademik, ketepatan partikel (은/는, 이/가, 을/를), konsistensi ragam tulis formal (-(으)ㄴ/는다), ejaan Hangul (맞춤법), dan spasi (띄어쓰기). Berikan contoh perbaikan Hangul yang alami.'
          : 'Bahasa target adalah BAHASA INGGRIS (IELTS / TOEFL iBT / Akademik). Evaluasi kejelasan argumen, kohesi antar paragraf, variasi kosakata akademik, dan akurasi tata bahasa.';

      const personalBlock = formatLearnerContextPrompt(mergedContext);
      const hasPriorStudio =
        Array.isArray(mergedContext?.recentStudioMemory) &&
        mergedContext.recentStudioMemory.length > 0;

      const systemInstruction = `Kamu adalah AI Agent Penguji Resmi Writing (${examTrack.toUpperCase()}) sekaligus Mentor Bahasa Pribadi yang menjelaskan SEMUA umpan balik, alasan koreksi, perbandingan progres, dan saran dalam Bahasa Indonesia yang sangat jelas, ramah, dan mudah dipahami.
${scoringGuide}
${languageSpecificGuide}
Berikan penilaian objektif sesuai kualitas tulisan nyata pelajar (jangan melebih-lebihkan skor jika masih banyak kesalahan, tetapi selalu beri arahan perbaikan yang membangun dan konkret agar pelajar tahu persis cara menaikkan skornya).${personalBlock}`;

      const userPrompt = `Evaluasi jawaban Writing berikut:
Bahasa target: ${language.toUpperCase()} · Jalur ujian: ${examTrack.toUpperCase()}
Judul tugas: ${taskTitle}
Instruksi soal:
${promptBody}
${readingExcerpt ? `\nKutipan bacaan referensi:\n${readingExcerpt}` : ''}
${minWords ? `\nTarget minimal kata: ${minWords} kata` : ''}

Kriteria rubrik yang wajib dinilai (gunakan persis id yang diberikan):
${rubricDesc}

=== JAWABAN PELAJAR ===
${cleanedEssay}
=== AKHIR JAWABAN ===

Instruksi khusus field "progressComparisonId":
${
  hasPriorStudio
    ? 'Bandingkan tulisan ini secara singkat (2–3 kalimat) dengan riwayat Writing/Speaking sebelumnya di profil akun pelajar: sebutkan aspek yang sudah membaik DAN pola kesalahan yang masih berulang.'
    : 'Karena ini salah satu latihan Writing pertama yang tercatat di memori AI Agent akun ini, tuliskan 2 kalimat catatan baseline awal yang menjadi titik acuan latihan berikutnya.'
}

Berikan hasil evaluasi JSON yang lengkap dalam Bahasa Indonesia untuk seluruh penjelasan, komentar, kelebihan, kekurangan, dan alasan koreksi. Untuk field "improvedSample", tuliskan versi peningkatan dari tulisan pelajar dalam bahasa target (${language.toUpperCase()}) yang setara skor tinggi sambil mempertahankan ide utama pelajar.`;

      const { result: response } = await executeWithAccountKeyFailover(cred.keys, (ai) =>
        generateWithFallback(ai, {
          models: ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
          contents: userPrompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overallScore: { type: Type.NUMBER, description: 'Skor keseluruhan numerik sesuai skala ujian.' },
                maxScore: { type: Type.NUMBER, description: 'Skor maksimal skala ujian.' },
                scoreLabel: { type: Type.STRING, description: 'Label singkat kategori nilai (mis. Competent User / Baik).' },
                summaryId: { type: Type.STRING, description: 'Ringkasan evaluasi keseluruhan tulisan dalam 2-3 kalimat Bahasa Indonesia.' },
                progressComparisonId: { type: Type.STRING, description: 'Perbandingan perkembangan dengan latihan sebelumnya (atau catatan baseline awal) dalam 2-3 kalimat Bahasa Indonesia.' },
                criteriaFeedback: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      criterionId: { type: Type.STRING },
                      criterionName: { type: Type.STRING },
                      score: { type: Type.NUMBER },
                      commentId: { type: Type.STRING, description: 'Komentar penilaian kriteria ini dalam Bahasa Indonesia.' },
                    },
                    required: ['criterionId', 'criterionName', 'score', 'commentId'],
                  },
                },
                strengthsId: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Daftar 2-3 kelebihan tulisan dalam Bahasa Indonesia.',
                },
                improvementsId: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Daftar 2-3 area perbaikan utama dalam Bahasa Indonesia.',
                },
                corrections: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING, description: 'Kutipan kalimat asli pelajar yang perlu diperbaiki.' },
                      corrected: { type: Type.STRING, description: 'Versi kalimat yang sudah diperbaiki dalam bahasa target.' },
                      reasonId: { type: Type.STRING, description: 'Alasan perbaikan dalam Bahasa Indonesia yang jelas.' },
                    },
                    required: ['original', 'corrected', 'reasonId'],
                  },
                },
                improvedSample: { type: Type.STRING, description: 'Contoh versi revisi tulisan yang lebih alami dan bernilai tinggi dalam bahasa target.' },
                examTipsId: { type: Type.STRING, description: 'Tips praktis ujian dalam Bahasa Indonesia.' },
              },
              required: [
                'overallScore',
                'maxScore',
                'scoreLabel',
                'summaryId',
                'progressComparisonId',
                'criteriaFeedback',
                'strengthsId',
                'improvementsId',
                'corrections',
                'improvedSample',
                'examTipsId',
              ],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      parsed.maxScore = maxScore;
      parsed.usageToday = await recordAccountAiUsage(auth.user.id, 'writing');
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err, 'Gagal menilai esai dengan AI.');
    }
  });

  // ---------------------------------------------------------------------------
  // 3. POST /api/ai/evaluate-speaking — Transkripsi Audio + Pemeriksa Speaking AI (Kunci Per Akun)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/evaluate-speaking', async (req: Request, res: Response) => {
    try {
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      const cred = await resolvePerAccountKeyPool(auth.user.id);
      if (!cred.ok) {
        res.status(cred.status).json({ error: cred.error, code: cred.code });
        return;
      }

      const {
        language = 'en',
        examTrack = 'ielts',
        taskTitle = '',
        promptBody = '',
        audioBase64 = '',
        audioMimeType = 'audio/webm',
        transcriptText = '',
        rubricCriteria = [],
        learnerContext,
      } = req.body as {
        language?: 'en' | 'ja' | 'ar' | 'ko';
        examTrack?: string;
        taskTitle?: string;
        promptBody?: string;
        audioBase64?: string;
        audioMimeType?: string;
        transcriptText?: string;
        rubricCriteria?: { id: string; name: string; description: string }[];
        learnerContext?: LearnerContextPayload;
      };

      const hasAudio = Boolean(audioBase64 && audioBase64.length > 50);
      const manualTranscript = String(transcriptText || '').trim();

      if (!hasAudio && manualTranscript.length < 10) {
        res.status(400).json({
          error:
            'Rekam suara Anda terlebih dahulu atau ketik transkrip/jawaban lisan Anda agar Tutor AI dapat memeriksanya.',
        });
        return;
      }

      const savedAgent = await fetchAccountAgentProfile(auth.user.id);
      const mergedContext = mergeLearnerContextWithAgent(learnerContext, savedAgent);

      let finalTranscript = manualTranscript;

      // Step A: Transcribe uploaded browser audio via gemini-3.5-transcribe (with multimodal + multi-key failover)
      if (hasAudio) {
        const cleanBase64 = audioBase64.includes(',')
          ? audioBase64.split(',')[1]
          : audioBase64;
        const { result: transcribeResp } = await executeWithAccountKeyFailover(cred.keys, (ai) =>
          generateWithFallback(ai, {
            models: ['gemini-3.5-transcribe', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: audioMimeType || 'audio/webm',
                    data: cleanBase64,
                  },
                },
                {
                  text: `Transkripsikan rekaman suara ini secara akurat apa adanya (termasuk jeda atau pengulangan bila ada) dalam bahasa ${language.toUpperCase()}. Kembalikan hanya teks transkripnya saja tanpa komentar tambahan.`,
                },
              ],
            },
          })
        );
        const transcribed = (transcribeResp.text ?? '').trim();
        if (transcribed) {
          finalTranscript = transcribed;
        }
      }

      if (!finalTranscript) {
        res.status(400).json({
          error:
            'Audio terlalu pelan atau tidak terdengar kata yang jelas. Coba rekam ulang di tempat yang lebih tenang atau tuliskan teks jawaban lisan Anda.',
        });
        return;
      }

      // Step B: Evaluate speaking performance with official rubric & Indonesian coaching
      const isIelts = examTrack === 'ielts';
      const isToeflIbt = examTrack === 'toefl-ibt';
      const maxScore = isIelts ? 9 : isToeflIbt ? 30 : 100;

      const rubricDesc =
        rubricCriteria.length > 0
          ? rubricCriteria.map((c) => `- id: "${c.id}", nama: "${c.name}" (${c.description})`).join('\n')
          : '- id: "fluency", nama: "Kelancaran & Koherensi"\n- id: "lexical", nama: "Kosakata"\n- id: "grammar", nama: "Tata Bahasa"\n- id: "pronunciation", nama: "Kejelasan & Intonasi"';

      const scoringGuide = isIelts
        ? 'Skala resmi IELTS Speaking Band 0.0–9.0 (kelipatan 0.5) untuk overallScore dan setiap kriteria.'
        : isToeflIbt
        ? 'Skala resmi TOEFL iBT Speaking 0–30 untuk overallScore dan 1–5 untuk setiap kriteria.'
        : 'Skala 0–100 untuk overallScore dan 1–10 untuk setiap kriteria.';

      const speakingLangGuide =
        language === 'ja'
          ? 'Bahasa target adalah BAHASA JEPANG (Kaiwa / Percakapan JLPT). Nilai kealamian intonasi/kelancaran, ketepatan partikel & kesopanan (desu/masu atau keigo sesuai konteks), serta berikan furigana/hiragana untuk kata sulit di naturalPhrasingSample.'
          : language === 'ar'
          ? 'Bahasa target adalah BAHASA ARAB FUSHA (Muhadatsah / TOAFL). Nilai kejelasan makharijul huruf dari transkrip, kelancaran, ketepatan I’rab/tata bahasa lisan, dan WAJIB beri harakat lengkap pada naturalPhrasingSample serta koreksi.'
          : language === 'ko'
          ? 'Bahasa target adalah BAHASA KOREA (말하기 / Percakapan TOPIK). Nilai kelancaran, ketepatan tingkat tutur (존댓말 -아요/어요 atau -습니다), partikel, serta catatan pelafalan batchim (받침) dan konsonan ganda. Sertakan Hangul + romanisasi ringkas pada naturalPhrasingSample.'
          : 'Bahasa target adalah BAHASA INGGRIS (IELTS / TOEFL iBT / Percakapan). Nilai kelancaran, koherensi, variasi kosakata alami, tata bahasa lisan, dan saran pengucapan.';

      const hasPriorStudio =
        Array.isArray(mergedContext?.recentStudioMemory) &&
        mergedContext.recentStudioMemory.length > 0;

      const personalBlock = formatLearnerContextPrompt(mergedContext);
      const evalPrompt = `Kamu adalah AI Agent Penguji Speaking Resmi (${examTrack.toUpperCase()}) sekaligus Mentor Bahasa Pribadi untuk pelajar Indonesia.
${scoringGuide}
${speakingLangGuide}${personalBlock}

Evaluasi jawaban Speaking berikut:
Bahasa target: ${language.toUpperCase()}
Judul tugas: ${taskTitle}
Instruksi soal:
${promptBody}

Sumber input: ${hasAudio ? 'Audio rekaman suara pelajar (telah ditranskripsikan)' : 'Transkrip teks jawaban lisan pelajar'}
=== TRANSKRIP JAWABAN PELAJAR ===
${finalTranscript}
=== AKHIR TRANSKRIP ===

Kriteria rubrik (gunakan persis id yang diberikan):
${rubricDesc}

Instruksi khusus field "progressComparisonId":
${
  hasPriorStudio
    ? 'Bandingkan performa Speaking ini secara singkat (2–3 kalimat) dengan riwayat latihan Writing/Speaking akun pelajar sebelumnya: sebutkan peningkatan yang terlihat dan kesalahan yang masih perlu dilatih ulang.'
    : 'Karena ini salah satu latihan Speaking pertama yang tersimpan di memori AI Agent akun ini, tuliskan 2 kalimat catatan awal (baseline) sebagai patokan peningkatan sesi berikutnya.'
}

Berikan seluruh penjelasan, komentar, catatan pelafalan/kelancaran, perbandingan progres, dan alasan perbaikan dalam Bahasa Indonesia yang sangat jelas dan aplikatif. Sertakan "naturalPhrasingSample" dalam bahasa target (${language.toUpperCase()}) sebagai contoh jawaban lisan yang alami dan bernilai tinggi.`;

      const { result: evalResp } = await executeWithAccountKeyFailover(cred.keys, (ai) =>
        generateWithFallback(ai, {
          models: ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
          contents: evalPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                transcript: { type: Type.STRING, description: 'Transkrip jawaban lisan pelajar.' },
                overallScore: { type: Type.NUMBER, description: 'Skor keseluruhan numerik sesuai skala ujian.' },
                maxScore: { type: Type.NUMBER, description: 'Skor maksimal skala ujian.' },
                scoreLabel: { type: Type.STRING, description: 'Label singkat kategori nilai.' },
                summaryId: { type: Type.STRING, description: 'Ringkasan evaluasi performa Speaking dalam 2-3 kalimat Bahasa Indonesia (BUKAN kode ID).' },
                progressComparisonId: { type: Type.STRING, description: 'Perbandingan perkembangan dengan sesi sebelumnya (atau catatan baseline awal) dalam 2-3 kalimat Bahasa Indonesia.' },
                criteriaFeedback: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      criterionId: { type: Type.STRING },
                      criterionName: { type: Type.STRING },
                      score: { type: Type.NUMBER },
                      commentId: { type: Type.STRING, description: 'Komentar penilaian kriteria ini dalam Bahasa Indonesia.' },
                    },
                    required: ['criterionId', 'criterionName', 'score', 'commentId'],
                  },
                },
                pronunciationAndFluencyId: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Daftar 2-3 catatan pelafalan, intonasi, dan kelancaran dalam Bahasa Indonesia.',
                },
                grammarAndVocabFixes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING, description: 'Frasa asli pelajar.' },
                      corrected: { type: Type.STRING, description: 'Versi frasa yang lebih tepat dan alami dalam bahasa target.' },
                      reasonId: { type: Type.STRING, description: 'Penjelasan perbaikan dalam Bahasa Indonesia.' },
                    },
                    required: ['original', 'corrected', 'reasonId'],
                  },
                },
                naturalPhrasingSample: { type: Type.STRING, description: 'Contoh jawaban lisan yang alami dan bernilai tinggi dalam bahasa target.' },
                confidenceTipId: { type: Type.STRING, description: 'Tips singkat meningkatkan kelancaran dan percaya diri dalam Bahasa Indonesia.' },
              },
              required: [
                'transcript',
                'overallScore',
                'maxScore',
                'scoreLabel',
                'summaryId',
                'progressComparisonId',
                'criteriaFeedback',
                'pronunciationAndFluencyId',
                'grammarAndVocabFixes',
                'naturalPhrasingSample',
                'confidenceTipId',
              ],
            },
          },
        })
      );

      const parsed = JSON.parse((evalResp.text ?? '{}').trim());
      parsed.transcript = finalTranscript;
      parsed.maxScore = maxScore;
      parsed.usageToday = await recordAccountAiUsage(auth.user.id, 'speaking');
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err, 'Gagal menilai Speaking dengan AI.');
    }
  });

  // ---------------------------------------------------------------------------
  // 4. POST /api/ai/explain — Penerjemah & Penjelas Soal Instan Bahasa Indonesia (Kunci Per Akun)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/explain', async (req: Request, res: Response) => {
    try {
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      const cred = await resolvePerAccountKeyPool(auth.user.id);
      if (!cred.ok) {
        res.status(cred.status).json({ error: cred.error, code: cred.code });
        return;
      }

      const {
        language = 'ja',
        contextType = 'question',
        content = '',
        choices = [],
        correctAnswer = '',
        userAnswer = '',
        existingNote = '',
      } = req.body as {
        language?: string;
        contextType?: string;
        content?: string;
        choices?: string[];
        correctAnswer?: string;
        userAnswer?: string;
        existingNote?: string;
      };

      if (!String(content || '').trim()) {
        res.status(400).json({ error: 'Konten materi yang akan dijelaskan tidak ditemukan.' });
        return;
      }

      const prompt = `Kamu adalah Tutor Bahasa senior untuk pelajar Indonesia.
Tugasmu: Terjemahkan dan jelaskan soal/materi bahasa berikut dalam Bahasa Indonesia yang akurat, jernih, dan langsung menjawab inti soal.

ATURAN WAJIB:
1. "translationId": WAJIB menerjemahkan kalimat/wacana bahasa target (${language.toUpperCase()}) yang sebenarnya secara alami ke Bahasa Indonesia (jika soal berbentuk rumpang atau susun kata ★, tuliskan dulu kalimat lengkapnya dengan jawaban benar lalu terjemahannya). JANGAN hanya menyalin rumus atau penjelasan tata bahasa ke field translationId!
2. "explanationId": Jelaskan secara spesifik mengapa "${correctAnswer || 'jawaban benar'}" adalah satu-satunya pilihan yang tepat secara tata bahasa/kosakata/konteks pada soal ini.${userAnswer && correctAnswer && userAnswer !== correctAnswer ? ` Jelaskan singkat juga mengapa pilihan pelajar ("${userAnswer}") kurang tepat.` : ''}
3. "keyPointsId": 2–3 poin ringkas kosakata/pola tata bahasa kunci yang muncul di soal ini (sertakan bacaan/romaji untuk Jepang/Korea atau harakat untuk Arab bila relevan).
4. "examTipId": 1 tips taktis singkat agar pelajar cepat mengenali pola serupa saat ujian.

Bahasa materi: ${language.toUpperCase()}
Jenis materi: ${contextType}
Isi soal / teks target:
${content}
${choices.length > 0 ? `\nPilihan jawaban:\n${choices.map((c, i) => `${i + 1}. ${c}`).join('\n')}` : ''}
${correctAnswer ? `\nJawaban benar: ${correctAnswer}` : ''}
${userAnswer ? `\nJawaban pelajar: ${userAnswer}` : ''}
${existingNote ? `\nKonteks topik & catatan singkat: ${existingNote}` : ''}`;

      const { result: response } = await executeWithAccountKeyFailover(cred.keys, (ai) =>
        generateWithFallback(ai, {
          models: ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'],
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                translationId: {
                  type: Type.STRING,
                  description:
                    'Terjemahan Bahasa Indonesia yang akurat dan natural dari kalimat/wacana bahasa target pada soal (bukan deskripsi rumus).',
                },
                explanationId: {
                  type: Type.STRING,
                  description:
                    'Penjelasan jelas mengapa jawaban benar tersebut tepat pada soal ini dan mengapa opsi salah tidak cocok.',
                },
                keyPointsId: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2-3 poin ringkas kosakata/tata bahasa kunci dari soal ini.',
                },
                examTipId: {
                  type: Type.STRING,
                  description: '1 tips praktis agar tidak terjebak di soal ujian serupa.',
                },
              },
              required: ['translationId', 'explanationId', 'keyPointsId', 'examTipId'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      parsed.usageToday = await recordAccountAiUsage(auth.user.id, 'explain');
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err, 'Gagal memuat penjelasan Tutor AI.');
    }
  });

  // ---------------------------------------------------------------------------
  // 4a. POST /api/ai/generate-questions — Generator Soal Ujian Segar (STRICT USER KEY ONLY)
  // ---------------------------------------------------------------------------
  app.post('/api/ai/generate-questions', async (req: Request, res: Response) => {
    try {
      // STRICT USER-KEY ISOLATION: Never falls back to developer's GEMINI_API_KEY
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      const cred = await resolvePerAccountKeyPool(auth.user.id);
      if (!cred.ok) {
        res.status(cred.status).json({ error: cred.error, code: cred.code });
        return;
      }

      const {
        mode = 'adaptive-pack',
        language = 'ja',
        variantId = 'jlpt-n5',
        subTypeId = '',
        subTypeLabel = '',
        sectionId = '',
        topicContext = '',
        drillTopicKey = '',
        strictFormat,
        blueprintExample,
        includeListening = true,
        count = mode === 'adaptive-pack' ? 15 : 8,
        avoidPrompts = [],
      } = req.body as {
        mode?: 'adaptive-pack' | 'drilling-batch';
        language?: 'ja' | 'en' | 'ar' | 'ko';
        variantId?: string;
        subTypeId?: string;
        subTypeLabel?: string;
        sectionId?: string;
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
      };

      const safeLang: 'ja' | 'en' | 'ar' | 'ko' =
        language === 'en' || language === 'ar' || language === 'ko' ? language : 'ja';
      const targetCount = Math.max(
        1,
        Math.min(16, Number(count) || (mode === 'adaptive-pack' ? 15 : 8))
      );
      const validStrictFormats = new Set([
        'fill-blank',
        'underlined',
        'error-id',
        'star-order',
        'comprehension',
        'listening',
      ]);
      const safeStrictFormat =
        strictFormat && validStrictFormats.has(strictFormat) ? strictFormat : undefined;

      const genSpec = {
        mode: (mode === 'adaptive-pack' ? 'adaptive-pack' : 'drilling-batch') as
          | 'adaptive-pack'
          | 'drilling-batch',
        language: safeLang,
        variantId,
        sectionId,
        subTypeId,
        subTypeLabel,
        topicContext: String(topicContext || '').trim().slice(0, 1600),
        drillTopicKey: String(drillTopicKey || '').trim().slice(0, 140) || undefined,
        strictFormat: safeStrictFormat,
        blueprintExample:
          blueprintExample && typeof blueprintExample.prompt === 'string' && blueprintExample.prompt.trim()
            ? blueprintExample
            : undefined,
        includeListening: includeListening !== false,
        count: targetCount,
        avoidPrompts: Array.isArray(avoidPrompts) ? avoidPrompts : [],
      };

      const questionResponseSchema = {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                variantId: { type: Type.STRING },
                difficultyRank: { type: Type.INTEGER },
                difficultyTier: { type: Type.STRING },
                sectionId: { type: Type.STRING },
                sectionTitle: { type: Type.STRING },
                subTypeId: { type: Type.STRING },
                subTypeLabel: { type: Type.STRING },
                questionFormat: {
                  type: Type.STRING,
                  description:
                    'fill-blank | underlined | error-id | star-order | comprehension | listening',
                },
                isListening: { type: Type.BOOLEAN },
                passageTitle: { type: Type.STRING },
                passageText: { type: Type.STRING },
                situationId: { type: Type.STRING },
                dialogueLines: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      speaker: { type: Type.STRING },
                      role: { type: Type.STRING },
                      text: { type: Type.STRING },
                    },
                    required: ['speaker', 'role', 'text'],
                  },
                },
                completedSentence: {
                  type: Type.STRING,
                  description:
                    'Kalimat lengkap yang 100% gramatikal dengan jawaban benar terisi (untuk verifikasi internal).',
                },
                prompt: { type: Type.STRING },
                promptSub: { type: Type.STRING },
                correctAnswer: {
                  type: Type.STRING,
                  description: 'Teks PERSIS satu-satunya jawaban yang mutlak benar.',
                },
                distractors: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    'Tepat 3 pilihan pengecoh yang unik & salah (untuk fill-blank, underlined, comprehension, listening).',
                },
                choices: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    'Wajib 4 item berurutan (A)..(D) HANYA untuk format error-id.',
                },
                starOrderedParts: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    'HANYA untuk format star-order: 4 potongan frasa unik dalam urutan kalimat yang benar [slot1..slot4].',
                },
                starSlotIndex: {
                  type: Type.INTEGER,
                  description: 'HANYA untuk format star-order: indeks posisi ★ (0, 1, 2, atau 3).',
                },
                explanationId: {
                  type: Type.STRING,
                  description:
                    'Penjelasan Bahasa Indonesia (2 kalimat) yang menerjemahkan kalimat lengkap dan menyebut correctAnswer (tanpa menyebut huruf/nomor pilihan kecuali error-id).',
                },
              },
              required: [
                'variantId',
                'difficultyRank',
                'difficultyTier',
                'sectionId',
                'sectionTitle',
                'subTypeId',
                'subTypeLabel',
                'questionFormat',
                'isListening',
                'completedSentence',
                'prompt',
                'correctAnswer',
                'explanationId',
              ],
            },
          },
        },
        required: ['questions'],
      };

      const startedAt = Date.now();
      const runGenerationRound = async (
        roundSpec: typeof genSpec,
        roundRequestCount: number,
        roundTimeoutMs: number
      ) => {
        const roundPrompt = buildVerifiedQuestionGenPrompt(roundSpec, roundRequestCount);
        return executeWithAccountKeyFailover(cred.keys, (ai) =>
          generateWithFallback(ai, {
            models: ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'],
            contents: roundPrompt,
            retriesPerModel: 1,
            timeoutMs: roundTimeoutMs,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
              responseMimeType: 'application/json',
              responseSchema: questionResponseSchema,
            },
          })
        );
      };

      const firstRequestCount = Math.min(
        15,
        targetCount <= 5 ? targetCount + 1 : targetCount
      );
      const { result: response, usedKeyLabel } = await runGenerationRound(
        genSpec,
        firstRequestCount,
        38_000
      );

      const raw = parseQuestionsJsonResilient(response.text ?? '');
      let sanitized = sanitizeAndVerifyGeneratedQuestions(raw, genSpec);

      // Smart bounded top-up retry: only run if 0 items passed OR less than 60% passed with enough time budget left
      const elapsedMs = Date.now() - startedAt;
      const needsTopUp =
        sanitized.length === 0 ||
        (sanitized.length < Math.ceil(targetCount * 0.6) && targetCount <= 12 && elapsedMs < 22_000);
      if (needsTopUp) {
        try {
          const deficit = Math.max(1, targetCount - sanitized.length);
          const topUpSpec = {
            ...genSpec,
            count: deficit,
            avoidPrompts: [
              ...genSpec.avoidPrompts,
              ...sanitized.map((q) => q.prompt),
            ].slice(0, 16),
          };
          const { result: topUpRes } = await runGenerationRound(
            topUpSpec,
            Math.min(8, deficit + 1),
            22_000
          );
          const topUpRaw = parseQuestionsJsonResilient(topUpRes.text ?? '');
          const extra = sanitizeAndVerifyGeneratedQuestions(topUpRaw, topUpSpec);
          sanitized = [...sanitized, ...extra].slice(0, targetCount);
        } catch {
          // Keep verified items from Round 1 if top-up fails
        }
      }

      if (sanitized.length === 0) {
        res.status(502).json({
          error: 'AI belum menghasilkan soal yang lolos validasi format resmi. Silakan coba lagi.',
        });
        return;
      }

      const usageToday = await recordAccountAiUsage(auth.user.id, 'explain');
      res.json({
        questions: sanitized,
        usedKeyLabel,
        usageToday,
      });
    } catch (err) {
      handleApiError(res, err, 'Gagal membuat soal segar dengan Gemini API akun Anda.');
    }
  });

  // ---------------------------------------------------------------------------
  // 4a-2. POST /api/ai/review-question — Auditor Komplain & Perbaikan Soal AI
  // ---------------------------------------------------------------------------
  app.post('/api/ai/review-question', async (req: Request, res: Response) => {
    try {
      const auth = await verifySupabaseBearerUser(req);
      if (!auth.ok) {
        res.status(auth.status).json({ error: auth.error, code: auth.code });
        return;
      }

      const cred = await resolvePerAccountKeyPool(auth.user.id);
      if (!cred.ok) {
        res.status(cred.status).json({ error: cred.error, code: cred.code });
        return;
      }

      const body = req.body as Partial<QuestionAuditInput>;
      const rawLang = String(body.language || 'en');
      const safeLang: 'ja' | 'en' | 'ar' | 'ko' =
        rawLang === 'ja' || rawLang === 'ar' || rawLang === 'ko' ? rawLang : 'en';

      const q = body.question;
      if (
        !q ||
        typeof q !== 'object' ||
        !String(q.prompt || '').trim() ||
        !Array.isArray(q.choices) ||
        q.choices.length < 2
      ) {
        res.status(400).json({ error: 'Data soal yang akan diperiksa ulang tidak lengkap.' });
        return;
      }

      const validCats = new Set<QuestionComplaintCategory>([
        'all-correct-or-no-error',
        'wrong-answer-key',
        'multiple-correct-answers',
        'wrong-format-or-instruction',
        'ambiguous-or-unnatural',
        'other',
      ]);
      const complaintCategory: QuestionComplaintCategory = validCats.has(
        body.complaintCategory as QuestionComplaintCategory
      )
        ? (body.complaintCategory as QuestionComplaintCategory)
        : 'other';

      const auditInput: QuestionAuditInput = {
        language: safeLang,
        examContext: String(body.examContext || '').trim().slice(0, 200) || undefined,
        expectedFormat: String(body.expectedFormat || '').trim().slice(0, 60) || undefined,
        complaintCategory,
        complaintNote: String(body.complaintNote || '').trim().slice(0, 600) || undefined,
        userSelectedIndex:
          typeof body.userSelectedIndex === 'number' ? body.userSelectedIndex : null,
        question: {
          prompt: String(q.prompt || '').trim(),
          promptSub: String(q.promptSub || '').trim() || undefined,
          passageTitle: String(q.passageTitle || '').trim() || undefined,
          passageText: String(q.passageText || '').trim() || undefined,
          dialogueLines: Array.isArray(q.dialogueLines) ? q.dialogueLines.slice(0, 8) : undefined,
          choices: q.choices.map((c) => String(c ?? '').trim()).slice(0, 4),
          answerIndex: Number.isInteger(q.answerIndex) ? Number(q.answerIndex) : 0,
          explanationId: String(q.explanationId || '').trim(),
          canonicalFormat: String(q.canonicalFormat || '').trim() || undefined,
        },
      };

      const prompt = buildQuestionAuditPrompt(auditInput);

      const { result: response, usedKeyLabel } = await executeWithAccountKeyFailover(
        cred.keys,
        (ai) =>
          generateWithFallback(ai, {
            models: ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'],
            contents: prompt,
            retriesPerModel: 1,
            timeoutMs: 35_000,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  verdict: {
                    type: Type.STRING,
                    description: 'confirmed-flawed | answer-key-corrected | question-valid',
                  },
                  verdictTitleId: {
                    type: Type.STRING,
                    description: 'Judul singkat keputusan audit dalam Bahasa Indonesia.',
                  },
                  auditSummaryId: {
                    type: Type.STRING,
                    description:
                      'Analisis audit tata bahasa 2-4 kalimat Bahasa Indonesia yang objektif dan jujur.',
                  },
                  specificIssuesId: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Daftar 1-4 temuan konkret per opsi atau bukti validasi.',
                  },
                  repairedQuestion: {
                    type: Type.OBJECT,
                    description:
                      'Wajib diisi lengkap jika verdict adalah confirmed-flawed atau answer-key-corrected.',
                    properties: {
                      prompt: { type: Type.STRING },
                      promptSub: { type: Type.STRING },
                      passageText: { type: Type.STRING },
                      choices: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      answerIndex: { type: Type.INTEGER },
                      explanationId: { type: Type.STRING },
                      canonicalFormat: { type: Type.STRING },
                    },
                  },
                },
                required: ['verdict', 'verdictTitleId', 'auditSummaryId', 'specificIssuesId'],
              },
            },
          })
      );

      const parsedRaw = JSON.parse((response.text ?? '{}').trim());
      const sanitized = sanitizeQuestionAuditResponse(parsedRaw, auditInput.question);
      if (!sanitized) {
        res.status(502).json({
          error: 'Auditor AI belum mengembalikan hasil pemeriksaan yang lengkap. Coba kirim ulang.',
        });
        return;
      }

      const usageToday = await recordAccountAiUsage(auth.user.id, 'explain');
      res.json({
        ...sanitized,
        usedKeyLabel,
        usageToday,
      });
    } catch (err) {
      handleApiError(res, err, 'Gagal memeriksa ulang soal dengan Auditor AI.');
    }
  });

  // ---------------------------------------------------------------------------
  // 4b. POST /api/ai/translate-batch — Penerjemah Otomatis Bahasa Indonesia (Cached)
  // ---------------------------------------------------------------------------
  const serverTranslationCache = new Map<string, string>();
  const RUNTIME_TRANSLATION_CACHE_PATH = path.resolve(
    __dirname,
    'data',
    'translation-cache.json'
  );
  try {
    if (fs.existsSync(RUNTIME_TRANSLATION_CACHE_PATH)) {
      const raw = JSON.parse(
        fs.readFileSync(RUNTIME_TRANSLATION_CACHE_PATH, 'utf8')
      ) as Record<string, string>;
      if (raw && typeof raw === 'object') {
        for (const [k, v] of Object.entries(raw)) {
          if (typeof v === 'string' && v.trim()) serverTranslationCache.set(k, v.trim());
        }
      }
    }
  } catch {
    // Ignore missing/corrupt cache
  }
  let translationSaveTimer: ReturnType<typeof setTimeout> | null = null;
  function scheduleSaveTranslationCache() {
    if (translationSaveTimer) return;
    translationSaveTimer = setTimeout(() => {
      translationSaveTimer = null;
      try {
        const dir = path.dirname(RUNTIME_TRANSLATION_CACHE_PATH);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        const obj: Record<string, string> = {};
        for (const [k, v] of serverTranslationCache.entries()) obj[k] = v;
        fs.writeFileSync(RUNTIME_TRANSLATION_CACHE_PATH, JSON.stringify(obj), 'utf8');
      } catch {
        // Ignore read-only fs
      }
    }, 1500);
  }

  app.post('/api/ai/translate-batch', async (req: Request, res: Response) => {
    try {
      const { entries = [] } = req.body as {
        entries?: { text: string; hint?: string }[];
      };

      if (!Array.isArray(entries) || entries.length === 0) {
        res.json({ translations: {} });
        return;
      }

      const cleaned = entries
        .slice(0, 60)
        .map((e) => ({
          text: String(e?.text || '').trim().slice(0, 600),
          hint: e?.hint ? String(e.hint).trim().slice(0, 80) : '',
        }))
        .filter((e) => e.text.length > 0);

      const result: Record<string, string> = {};
      const missing: { idx: number; text: string; hint: string }[] = [];
      const seenMissing = new Set<string>();

      for (const item of cleaned) {
        const cached = serverTranslationCache.get(item.text);
        if (cached) {
          result[item.text] = cached;
        } else if (!seenMissing.has(item.text)) {
          seenMissing.add(item.text);
          missing.push({ idx: missing.length, text: item.text, hint: item.hint });
        }
      }

      if (missing.length === 0) {
        res.json({ translations: result });
        return;
      }

      const lines = missing
        .map((m) => `[${m.idx}]${m.hint ? ` (${m.hint})` : ''}: ${m.text}`)
        .join('\n');

      const prompt = `Terjemahkan daftar arti kosakata, frasa, penjelasan tata bahasa, atau kalimat terjemahan bahasa Inggris berikut ke dalam BAHASA INDONESIA yang alami, ringkas, dan akurat untuk pelajar bahasa Jepang/JLPT di Indonesia.

ATURAN:
1. Jika input berupa arti singkat kanji/radikal/kosakata (1–5 kata), berikan padanan Bahasa Indonesia yang ringkas & natural (Title Case jika input Title Case, mis. "Mountain" -> "Gunung", "To Enter" -> "Masuk", "Rice Paddy" -> "Sawah").
2. Jika input berupa kalimat lengkap atau penjelasan tata bahasa, terjemahkan utuh dengan Bahasa Indonesia yang luwes dan mudah dipahami.
3. Pertahankan istilah Jepang (kanji/kana/romaji seperti は, が, ～次第) apa adanya di dalam kalimat.
4. Kembalikan JSON array sesuai indeks [idx] persis sebanyak input.

DAFTAR INPUT:
${lines}`;

      const runTranslate = async (aiClient: GoogleGenAI) =>
        generateWithFallback(aiClient, {
          models: ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      idx: { type: Type.INTEGER },
                      id: { type: Type.STRING },
                    },
                    required: ['idx', 'id'],
                  },
                },
              },
              required: ['items'],
            },
          },
        });

      let response: Awaited<ReturnType<typeof runTranslate>>;
      const hasServerKey = Boolean((process.env.GEMINI_API_KEY || '').trim());
      const authHeader = String(req.headers.authorization || '').trim();
      if (authHeader.startsWith('Bearer ')) {
        const auth = await verifySupabaseBearerUser(req);
        if (auth.ok) {
          const pool = await resolvePerAccountKeyPool(auth.user.id);
          if (pool.ok) {
            const out = await executeWithAccountKeyFailover(pool.keys, (aiClient) => runTranslate(aiClient));
            response = out.result;
          } else if (hasServerKey) {
            response = await runTranslate(getAiClient());
          } else {
            res.status(pool.status).json({ error: pool.error, code: pool.code });
            return;
          }
        } else if (hasServerKey) {
          response = await runTranslate(getAiClient());
        } else {
          res.status(auth.status).json({ error: auth.error, code: auth.code });
          return;
        }
      } else if (hasServerKey) {
        response = await runTranslate(getAiClient());
      } else {
        res.status(503).json({
          error: 'Kunci AI server belum tersedia. Mengalihkan ke Supabase ai-gateway.',
          code: 'SERVER_SUPABASE_NOT_READY',
        });
        return;
      }

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        items?: { idx: number; id: string }[];
      };

      let addedAny = false;
      for (const row of parsed.items ?? []) {
        const target = missing[row.idx];
        const translated = String(row.id || '').trim();
        if (target && translated) {
          result[target.text] = translated;
          if (serverTranslationCache.size > 20000) {
            const firstKey = serverTranslationCache.keys().next().value;
            if (firstKey) serverTranslationCache.delete(firstKey);
          }
          serverTranslationCache.set(target.text, translated);
          addedAny = true;
        }
      }

      if (addedAny) {
        scheduleSaveTranslationCache();
      }

      res.json({ translations: result });
    } catch (err) {
      handleApiError(res, err, 'Gagal menerjemahkan materi ke Bahasa Indonesia.');
    }
  });

  // ---------------------------------------------------------------------------
  // 4c. POST /api/ai/enrich-vocab — Verifikasi Arti Bahasa Indonesia + Contoh Kalimat Sesuai Arti
  // ---------------------------------------------------------------------------
  interface VocabEnrichmentRecord {
    meaningId: string;
    synonymsId: string[];
    sentences: { jp: string; reading: string; id: string }[];
  }

  const vocabEnrichmentCache = new Map<string, VocabEnrichmentRecord>();
  const STATIC_VOCAB_ENRICHMENT_PATH = path.resolve(
    __dirname,
    'public',
    'data',
    'ja-vocab-enrichment.json'
  );
  const RUNTIME_VOCAB_ENRICHMENT_PATH = path.resolve(
    __dirname,
    'data',
    'vocab-enrichment-cache.json'
  );

  function loadVocabEnrichmentFile(filePath: string) {
    try {
      if (!fs.existsSync(filePath)) return;
      const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<
        string,
        VocabEnrichmentRecord
      >;
      if (raw && typeof raw === 'object') {
        for (const [id, rec] of Object.entries(raw)) {
          if (
            rec &&
            typeof rec.meaningId === 'string' &&
            rec.meaningId.trim() &&
            Array.isArray(rec.sentences) &&
            rec.sentences.length > 0
          ) {
            vocabEnrichmentCache.set(id, rec);
          }
        }
      }
    } catch {
      // Ignore corrupt or missing cache file
    }
  }

  loadVocabEnrichmentFile(STATIC_VOCAB_ENRICHMENT_PATH);
  loadVocabEnrichmentFile(RUNTIME_VOCAB_ENRICHMENT_PATH);

  let vocabCacheSaveTimer: ReturnType<typeof setTimeout> | null = null;
  function scheduleSaveVocabEnrichmentCache() {
    if (vocabCacheSaveTimer) return;
    vocabCacheSaveTimer = setTimeout(() => {
      vocabCacheSaveTimer = null;
      try {
        const dir = path.dirname(RUNTIME_VOCAB_ENRICHMENT_PATH);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        const obj: Record<string, VocabEnrichmentRecord> = {};
        for (const [k, v] of vocabEnrichmentCache.entries()) {
          obj[k] = v;
        }
        fs.writeFileSync(RUNTIME_VOCAB_ENRICHMENT_PATH, JSON.stringify(obj), 'utf8');
      } catch {
        // Ignore read-only filesystem errors in production
      }
    }, 1500);
  }

  app.post('/api/ai/enrich-vocab', async (req: Request, res: Response) => {
    try {
      const { items = [] } = req.body as {
        items?: {
          id: string;
          characters: string;
          reading?: string;
          partOfSpeech?: string;
          rawMeaning?: string;
        }[];
      };

      if (!Array.isArray(items) || items.length === 0) {
        res.json({ enriched: {} });
        return;
      }

      const cleaned = items
        .slice(0, 16)
        .map((it) => ({
          id: String(it?.id || '').trim().slice(0, 64),
          characters: String(it?.characters || '').trim().slice(0, 40),
          reading: String(it?.reading || '').trim().slice(0, 60),
          partOfSpeech: String(it?.partOfSpeech || '').trim().slice(0, 50),
          rawMeaning: String(it?.rawMeaning || '').trim().slice(0, 120),
        }))
        .filter((it) => it.id && it.characters);

      const enriched: Record<string, VocabEnrichmentRecord> = {};
      const missing: typeof cleaned = [];
      const seen = new Set<string>();

      for (const it of cleaned) {
        const cached = vocabEnrichmentCache.get(it.id);
        if (cached) {
          enriched[it.id] = cached;
        } else if (!seen.has(it.id)) {
          seen.add(it.id);
          missing.push(it);
        }
      }

      if (missing.length === 0) {
        res.json({ enriched });
        return;
      }

      const inputLines = missing
        .map(
          (m) =>
            `- id="${m.id}" | kata="${m.characters}" | bacaan="${m.reading || '-'}" | kelas="${m.partOfSpeech || '-'}" | referensi="${m.rawMeaning || '-'}"`
        )
        .join('\n');

      const prompt = `Anda adalah leksikografer kamus Jepang–Indonesia profesional untuk pelajar JLPT.
Untuk setiap kosakata Bahasa Jepang di bawah ini, berikan:
1. "meaningId": Arti Bahasa Indonesia yang PALING TEPAT, alami, dan sesuai dengan kata Jepang, bacaan, dan kelas katanya (singkat, 1–4 kata, Title Case, mis. "Pintu Masuk", "Masuk", "Jumlah Penduduk", "Tenaga / Kekuatan"). Jangan menerjemahkan kaku atau salah konteks.
2. "synonymsId": 1–4 sinonim Bahasa Indonesia yang alami dan sah untuk jawaban kuis (huruf kecil, tanpa bahasa Inggris).
3. "sentences": TEPAT 3 contoh kalimat Bahasa Jepang yang alami, wajar, dan beragam konteks (sopan sehari-hari, percakapan alami, dan konteks praktis):
   - "jp": Kalimat Jepang alami yang WAJIB menggunakan kata tersebut (atau konjugasi alaminya untuk kata kerja/kata sifat) dengan makna yang 100% sesuai "meaningId" dan kelas katanya.
   - "reading": Bacaan lengkap seluruh kalimat dalam hiragana/katakana (tanpa kanji sama sekali), konsisten dengan bacaan kosakata target.
   - "id": Terjemahan Bahasa Indonesia yang akurat, luwes, dan jelas memperlihatkan makna "meaningId" tersebut.

DAFTAR KOSAKATA:
${inputLines}`;

      const runEnrich = async (aiClient: GoogleGenAI) =>
        generateWithFallback(aiClient, {
          models: ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      meaningId: { type: Type.STRING },
                      synonymsId: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      sentences: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            jp: { type: Type.STRING },
                            reading: { type: Type.STRING },
                            id: { type: Type.STRING },
                          },
                          required: ['jp', 'reading', 'id'],
                        },
                      },
                    },
                    required: ['id', 'meaningId', 'synonymsId', 'sentences'],
                  },
                },
              },
              required: ['items'],
            },
          },
        });

      let response: Awaited<ReturnType<typeof runEnrich>>;
      const hasServerKey = Boolean((process.env.GEMINI_API_KEY || '').trim());
      const authHeader = String(req.headers.authorization || '').trim();
      if (authHeader.startsWith('Bearer ')) {
        const auth = await verifySupabaseBearerUser(req);
        if (auth.ok) {
          const pool = await resolvePerAccountKeyPool(auth.user.id);
          if (pool.ok) {
            const out = await executeWithAccountKeyFailover(pool.keys, (aiClient) => runEnrich(aiClient));
            response = out.result;
          } else if (hasServerKey) {
            response = await runEnrich(getAiClient());
          } else {
            res.status(pool.status).json({ error: pool.error, code: pool.code });
            return;
          }
        } else if (hasServerKey) {
          response = await runEnrich(getAiClient());
        } else {
          res.status(auth.status).json({ error: auth.error, code: auth.code });
          return;
        }
      } else if (hasServerKey) {
        response = await runEnrich(getAiClient());
      } else {
        res.status(503).json({
          error: 'Kunci AI server belum tersedia. Mengalihkan ke Supabase ai-gateway.',
          code: 'SERVER_SUPABASE_NOT_READY',
        });
        return;
      }

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        items?: {
          id: string;
          meaningId: string;
          synonymsId?: string[];
          sentences?: { jp: string; reading: string; id: string }[];
        }[];
      };

      const validIds = new Set(missing.map((m) => m.id));
      let addedAny = false;
      for (const row of parsed.items ?? []) {
        const id = String(row.id || '').trim();
        const meaningId = String(row.meaningId || '').trim();
        if (!id || !validIds.has(id) || !meaningId) continue;

        const synonymsId = Array.isArray(row.synonymsId)
          ? row.synonymsId.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 4)
          : [];
        const sentences = Array.isArray(row.sentences)
          ? row.sentences
              .map((s) => ({
                jp: String(s?.jp || '').trim(),
                reading: String(s?.reading || '').trim(),
                id: String(s?.id || '').trim(),
              }))
              .filter((s) => s.jp && s.reading && s.id)
              .slice(0, 3)
          : [];

        if (sentences.length === 0) continue;

        const record: VocabEnrichmentRecord = { meaningId, synonymsId, sentences };
        vocabEnrichmentCache.set(id, record);
        enriched[id] = record;
        addedAny = true;
      }

      if (addedAny) {
        scheduleSaveVocabEnrichmentCache();
      }

      res.json({ enriched });
    } catch (err) {
      handleApiError(res, err, 'Gagal memuat arti dan contoh kalimat kosakata.');
    }
  });

  // ---------------------------------------------------------------------------
  // 5. POST /api/admin/create-user — Pendaftaran Pengguna Khusus Admin
  // ---------------------------------------------------------------------------
  app.post('/api/admin/create-user', async (req: Request, res: Response) => {
    try {
      const authHeader = String(req.headers.authorization || '');
      const bearerToken = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';

      if (!bearerToken) {
        res.status(401).json({ error: 'Sesi autentikasi Admin tidak ditemukan.' });
        return;
      }

      const supabaseUrl = (
        process.env.SUPABASE_URL ||
        process.env.VITE_SUPABASE_URL ||
        ''
      ).trim();
      const supabasePublicKey = (
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        process.env.VITE_SUPABASE_ANON_KEY ||
        ''
      ).trim();
      const supabaseServiceKey = (
        process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.supabase_service_role_key ||
        ''
      ).trim();

      if (!supabaseUrl || (!supabasePublicKey && !supabaseServiceKey)) {
        res.status(503).json({
          error: 'Konfigurasi Supabase di server belum lengkap.',
        });
        return;
      }

      const verifierClient = createClient(
        supabaseUrl,
        supabaseServiceKey || supabasePublicKey,
        {
          auth: { persistSession: false, autoRefreshToken: false },
          global: supabaseServiceKey
            ? undefined
            : { headers: { Authorization: `Bearer ${bearerToken}` } },
        }
      );

      // Verify JWT directly with Supabase Auth
      const { data: callerAuth, error: authErr } = await verifierClient.auth.getUser(
        bearerToken
      );
      if (authErr || !callerAuth?.user) {
        res.status(401).json({
          error: 'Sesi Admin tidak valid atau telah kedaluwarsa. Silakan masuk ulang.',
        });
        return;
      }

      // Verify caller holds an active admin role in public.profiles
      const { data: callerProfile, error: profErr } = await verifierClient
        .from('profiles')
        .select('role, is_suspended')
        .eq('id', callerAuth.user.id)
        .maybeSingle();

      if (
        profErr ||
        !callerProfile ||
        callerProfile.role !== 'admin' ||
        callerProfile.is_suspended === true
      ) {
        res.status(403).json({
          error: 'Akses ditolak. Hanya akun Administrator aktif yang dapat mendaftarkan pengguna.',
        });
        return;
      }

      const {
        email: rawEmail = '',
        password: rawPassword = '',
        displayName: rawDisplayName = '',
        role: rawRole = 'user',
        initialLevel: rawLevel = 1,
      } = req.body as {
        email?: string;
        password?: string;
        displayName?: string;
        role?: string;
        initialLevel?: number;
      };

      const email = String(rawEmail).trim().toLowerCase();
      const password = String(rawPassword);
      const displayName = String(rawDisplayName).trim();
      const role: 'user' | 'admin' = rawRole === 'admin' ? 'admin' : 'user';
      const initialLevel = Math.min(60, Math.max(1, Math.floor(Number(rawLevel) || 1)));

      if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Format alamat email tidak valid.' });
        return;
      }
      if (password.length < 6 || password.length > 128) {
        res.status(400).json({ error: 'Kata sandi harus terdiri dari 6 hingga 128 karakter.' });
        return;
      }
      if (displayName.length < 2 || displayName.length > 60) {
        res.status(400).json({ error: 'Nama tampilan harus terdiri dari 2 hingga 60 karakter.' });
        return;
      }

      let createdUserId = '';
      let emailConfirmed = false;

      if (supabaseServiceKey) {
        const serviceClient = createClient(supabaseUrl, supabaseServiceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });

        const { data: created, error: createErr } =
          await serviceClient.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
              display_name: displayName,
              created_by_admin: callerAuth.user.id,
            },
          });

        if (createErr || !created?.user) {
          const msg = (createErr?.message || '').toLowerCase();
          if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
            res.status(409).json({ error: 'Email tersebut sudah terdaftar sebelumnya.' });
            return;
          }
          res.status(400).json({
            error: createErr?.message || 'Gagal mendaftarkan pengguna baru di Supabase.',
          });
          return;
        }

        createdUserId = created.user.id;
        emailConfirmed = true;

        await serviceClient.from('profiles').upsert(
          {
            id: createdUserId,
            email,
            display_name: displayName,
            role,
            is_suspended: false,
          },
          { onConflict: 'id' }
        );

        await serviceClient.from('user_srs_state').upsert(
          {
            user_id: createdUserId,
            current_level: initialLevel,
          },
          { onConflict: 'user_id' }
        );
      } else {
        // Fallback using a stateless server-side client so the Admin's session is never affected
        const statelessAnon = createClient(supabaseUrl, supabasePublicKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });

        const { data: signedUp, error: signUpErr } = await statelessAnon.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
              created_by_admin: callerAuth.user.id,
            },
          },
        });

        if (signUpErr || !signedUp?.user) {
          const msg = (signUpErr?.message || '').toLowerCase();
          if (msg.includes('signups not allowed')) {
            res.status(400).json({
              error:
                'Pendaftaran publik di Supabase sudah dimatikan. Tambahkan secret supabase_service_role_key di Settings > Secrets agar Admin dapat membuat akun langsung dari panel ini.',
            });
            return;
          }
          if (msg.includes('already') || msg.includes('registered')) {
            res.status(409).json({ error: 'Email tersebut sudah terdaftar sebelumnya.' });
            return;
          }
          res.status(400).json({
            error: signUpErr?.message || 'Gagal mendaftarkan pengguna baru.',
          });
          return;
        }

        createdUserId = signedUp.user.id;
        emailConfirmed = Boolean(signedUp.session);

        // Apply requested role & starting level under verified Admin RLS session
        if (role === 'admin') {
          await verifierClient
            .from('profiles')
            .update({ role: 'admin', display_name: displayName })
            .eq('id', createdUserId);
        }
        if (initialLevel > 1) {
          await verifierClient.from('user_srs_state').upsert(
            {
              user_id: createdUserId,
              current_level: initialLevel,
            },
            { onConflict: 'user_id' }
          );
        }
      }

      res.status(201).json({
        ok: true,
        emailConfirmed,
        user: {
          id: createdUserId,
          email,
          displayName,
          role,
          currentLevel: initialLevel,
        },
        message: emailConfirmed
          ? `Akun ${displayName} (${email}) berhasil didaftarkan dan langsung aktif untuk login.`
          : `Akun ${displayName} (${email}) berhasil didaftarkan. Pengguna perlu mengonfirmasi emailnya sebelum login (atau tambahkan secret supabase_service_role_key di Settings > Secrets agar langsung aktif tanpa verifikasi email).`,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memproses pendaftaran pengguna.',
      });
    }
  });

  // =========================================================================
  // Multi-Speaker Dialogue TTS (Drive Archive + 0-Token Edge Neural + Gemini 3.8 TTS)
  // =========================================================================
  const VALID_SPEAKER_ROLES = new Set<ServerSpeakerRole>([
    'female',
    'male',
    'female2',
    'male2',
    'narrator',
  ]);

  app.post('/api/tts/drive-check', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as { keys?: unknown };
      const keys = Array.isArray(body.keys)
        ? body.keys
            .map((k) => String(k ?? '').trim())
            .filter((k) => /^[a-zA-Z0-9_-]{8,80}$/.test(k))
            .slice(0, 200)
        : [];
      const result = await driveCheckAudioKeys(keys);
      res.setHeader('Cache-Control', 'no-store');
      res.json(result);
    } catch (err) {
      res.status(502).json({
        configured: getDriveBridgeConfig().configured,
        statuses: {},
        error: err instanceof Error ? err.message : 'Gagal memeriksa arsip Google Drive.',
      });
    }
  });

  app.post('/api/tts/dialogue', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const defaultLang =
        typeof body.defaultLang === 'string' && body.defaultLang.trim()
          ? body.defaultLang.trim()
          : 'en-US';
      const baseRate = Number.isFinite(Number(body.rate))
        ? Math.max(0.6, Math.min(1.4, Number(body.rate)))
        : 0.95;
      const cacheKey =
        typeof body.cacheKey === 'string' && /^[a-zA-Z0-9_-]{8,80}$/.test(body.cacheKey.trim())
          ? body.cacheKey.trim()
          : '';
      const requestedEngine: ServerAudioEngine =
        body.engine === 'gemini-ai' ? 'gemini-ai' : 'neural-free';
      const forceRegenerate = body.forceRegenerate === true;
      const overwriteDrive = body.overwriteDrive === true;

      const rawCues = Array.isArray(body.cues) ? body.cues : [];
      if (rawCues.length === 0 || rawCues.length > 40) {
        res.status(400).json({ error: 'Daftar kalimat dialog tidak valid (1–40 baris).' });
        return;
      }

      const cues: ServerDialogueCueInput[] = rawCues
        .map((item, idx) => {
          const obj = (item ?? {}) as Record<string, unknown>;
          const rawRole = String(obj.role ?? 'narrator') as ServerSpeakerRole;
          const role: ServerSpeakerRole = VALID_SPEAKER_ROLES.has(rawRole)
            ? rawRole
            : 'narrator';
          const text = String(obj.text ?? '').trim().slice(0, 1200);
          return {
            id: String(obj.id ?? idx),
            role,
            text,
            lang: typeof obj.lang === 'string' && obj.lang.trim() ? obj.lang.trim() : undefined,
            rate: Number.isFinite(Number(obj.rate)) ? Number(obj.rate) : undefined,
            pauseAfterMs: Number.isFinite(Number(obj.pauseAfterMs))
              ? Math.max(120, Math.min(2500, Number(obj.pauseAfterMs)))
              : 420,
          };
        })
        .filter((c) => c.text.length > 0);

      if (cues.length === 0) {
        res.status(400).json({ error: 'Teks dialog kosong.' });
        return;
      }

      // Layer 0B: Check developer Google Drive archive first (0 tokens for all students)
      if (cacheKey && !forceRegenerate && getDriveBridgeConfig().configured) {
        const archived = await driveGetAudioBundle(cacheKey);
        if (archived && archived.segments.length > 0) {
          // If student explicitly asks for Gemini AI while archive is only neural-free and forceRegenerate is false,
          // still serve the archived audio unless requestedEngine === 'gemini-ai' AND caller passed preferGeminiOverNeuralArchive
          const shouldUpgrade =
            requestedEngine === 'gemini-ai' &&
            archived.engine !== 'gemini-ai' &&
            body.upgradeNeuralArchive === true;
          if (!shouldUpgrade) {
            res.setHeader('Cache-Control', 'no-store');
            res.json({
              ...archived,
              storageSource: 'gdrive',
            });
            return;
          }
        }
      }

      // Layer 2: Gemini 3.8 Multi-Speaker TTS (uses caller's encrypted Multi-API-Key pool)
      if (requestedEngine === 'gemini-ai') {
        const auth = await verifySupabaseBearerUser(req);
        if (!auth.ok) {
          res.status(auth.status).json({ error: auth.error, code: auth.code });
          return;
        }
        const cred = await resolvePerAccountKeyPool(auth.user.id);
        if (!cred.ok) {
          res.status(cred.status).json({ error: cred.error, code: cred.code });
          return;
        }

        const {
          result: bundle,
          usedKeyLabel,
          switchedFrom,
        } = await executeWithAccountKeyFailover(cred.keys, (ai) =>
          synthesizeDialogueGeminiTts({
            ai,
            cues,
            defaultLang,
            baseRate,
          })
        );

        let savedToDrive = false;
        if (cacheKey && getDriveBridgeConfig().configured) {
          if (forceRegenerate) {
            savedToDrive = await drivePutAudioBundle(cacheKey, bundle, true);
          } else {
            void drivePutAudioBundle(cacheKey, bundle, true);
          }
        }

        res.setHeader('Cache-Control', 'no-store');
        res.json({
          ...bundle,
          storageSource: 'synthesized',
          savedToDrive,
          usedKeyLabel,
          switchedFrom,
        });
        return;
      }

      // Layer 1 (Default): Edge Neural Multi-Speaker TTS (0 Gemini tokens)
      const bundle = await synthesizeDialogueEdgeNeural({
        cues,
        defaultLang,
        baseRate,
      });

      let savedToDrive = false;
      if (cacheKey && getDriveBridgeConfig().configured) {
        if (forceRegenerate) {
          savedToDrive = await drivePutAudioBundle(cacheKey, bundle, overwriteDrive);
        } else {
          // Never overwrite an existing Gemini Studio recording during passive student playback
          void drivePutAudioBundle(cacheKey, bundle, false);
        }
      }

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ...bundle,
        storageSource: 'synthesized',
        savedToDrive,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal menyintesis suara multi-pembicara.';
      const lower = msg.toLowerCase();
      if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
        res.status(429).json({ error: msg, code: 'GEMINI_QUOTA_EXHAUSTED' });
        return;
      }
      res.status(502).json({ error: msg, code: 'TTS_SYNTHESIS_FAILED' });
    }
  });

  const httpServer = http.createServer(app);

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR !== 'true' ? { server: httpServer } : false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Leksika server running at http://0.0.0.0:${PORT}`);
  });
}

void createApp();
