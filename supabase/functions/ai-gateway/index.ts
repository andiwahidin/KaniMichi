// Supabase Edge Function: ai-gateway
// Menggantikan server Node.js sepenuhnya agar aplikasi bisa di-host 100% statis
// di GitHub Pages + Supabase tanpa Render/VPS.
//
// Deploy via Supabase Dashboard (Edge Functions -> Deploy new function -> "ai-gateway")
// atau via CLI:
//   supabase functions deploy ai-gateway --no-verify-jwt

import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TEXT_MODELS = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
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
      // Fallback to single raw key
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
  return { keyLabel, activeKeyCount: active.length, summaries };
}

function getDriveBridgeConfig(): { url: string; secret: string } | null {
  const url = getEnv('GDRIVE_AUDIO_BRIDGE_URL');
  if (!url || !/^https?:\/\//i.test(url)) return null;
  return { url, secret: getEnv('GDRIVE_AUDIO_BRIDGE_SECRET') };
}

async function driveGetAudioBundle(cacheKey: string): Promise<Record<string, unknown> | null> {
  const cfg = getDriveBridgeConfig();
  if (!cfg || !cacheKey) return null;
  try {
    const sep = cfg.url.includes('?') ? '&' : '?';
    const secretParam = cfg.secret ? `&secret=${encodeURIComponent(cfg.secret)}` : '';
    const target = `${cfg.url}${sep}action=get&key=${encodeURIComponent(cacheKey)}${secretParam}`;
    const res = await fetch(target, { method: 'GET', redirect: 'follow' });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      found?: boolean;
      payload?: Record<string, unknown>;
      bundle?: Record<string, unknown>;
    } | null;
    const resolved = data?.payload || data?.bundle;
    if (!data?.found || !resolved || !Array.isArray(resolved.segments) || resolved.segments.length === 0) {
      return null;
    }
    return resolved;
  } catch {
    return null;
  }
}

function diagnoseDriveBridgeResponse(
  url: string,
  status: number,
  contentType: string,
  rawText: string
): string {
  const lowerUrl = url.toLowerCase();
  if (!lowerUrl.includes('script.google.com') || !lowerUrl.includes('/exec')) {
    return 'GDRIVE_AUDIO_BRIDGE_URL harus berupa Web App URL Google Apps Script yang berakhiran /exec (bukan link folder Google Drive atau /dev).';
  }
  const lowerText = rawText.toLowerCase();
  if (
    contentType.includes('text/html') ||
    lowerText.includes('<!doctype html') ||
    lowerText.includes('<html') ||
    lowerText.includes('accounts.google.com') ||
    lowerText.includes('servicelogin')
  ) {
    return 'Google Apps Script mengembalikan halaman HTML/Login. Di Apps Script, klik Deploy -> Manage deployments -> Edit -> pastikan "Execute as: Me" dan "Who has access: Anyone", lalu simpan.';
  }
  return `Google Drive Bridge gagal (HTTP ${status || 'error'}).`;
}

async function driveCheckAudioKeys(keys: string[]): Promise<{
  configured: boolean;
  statuses: Record<string, { exists: boolean; engine?: string; size?: number }>;
  error?: string;
}> {
  const cfg = getDriveBridgeConfig();
  if (!cfg) return { configured: false, statuses: {} };
  if (keys.length === 0) return { configured: true, statuses: {} };
  try {
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify({ action: 'check', secret: cfg.secret, keys: keys.slice(0, 200) }),
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const rawText = await res.text().catch(() => '');
    let data: { ok?: boolean; statuses?: Record<string, { exists: boolean; engine?: string; size?: number }>; error?: string } | null = null;
    try {
      data = rawText.trim() ? JSON.parse(rawText) : null;
    } catch {
      data = null;
    }
    if (!res.ok || !data) {
      return {
        configured: true,
        statuses: {},
        error: diagnoseDriveBridgeResponse(cfg.url, res.status, contentType, rawText),
      };
    }
    if (!data.ok) {
      return {
        configured: true,
        statuses: {},
        error: data.error || 'Google Apps Script menolak permintaan check.',
      };
    }
    return { configured: true, statuses: data.statuses ?? {} };
  } catch (err) {
    return {
      configured: true,
      statuses: {},
      error: err instanceof Error ? err.message : 'Gagal menghubungi Google Drive Bridge.',
    };
  }
}

async function drivePutAudioBundle(
  cacheKey: string,
  bundle: Record<string, unknown>,
  overwrite = false
): Promise<{ ok: boolean; error?: string }> {
  const cfg = getDriveBridgeConfig();
  if (!cfg || !cacheKey) return { ok: false, error: 'GDRIVE_AUDIO_BRIDGE_URL belum diatur.' };
  try {
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify({
        action: 'put',
        secret: cfg.secret,
        key: cacheKey,
        engine: bundle.engine || 'neural-free',
        overwrite,
        payload: bundle,
      }),
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const rawText = await res.text().catch(() => '');
    let data: { ok?: boolean; error?: string } | null = null;
    try {
      data = rawText.trim() ? JSON.parse(rawText) : null;
    } catch {
      data = null;
    }
    if (!res.ok || !data) {
      return { ok: false, error: diagnoseDriveBridgeResponse(cfg.url, res.status, contentType, rawText) };
    }
    if (!data.ok) {
      return { ok: false, error: data.error || 'Google Apps Script gagal menyimpan file audio.' };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal menghubungi Google Drive Bridge saat menyimpan.',
    };
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

function getEnv(name: string): string {
  return (Deno.env.get(name) || '').trim();
}

function getServiceClient(): SupabaseClient | null {
  const url = getEnv('SUPABASE_URL');
  const serviceKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getEncryptionSecret(): string {
  return (
    getEnv('AI_CREDENTIAL_ENCRYPTION_KEY') ||
    getEnv('ai_credential_encryption_key') ||
    getEnv('SUPABASE_SERVICE_ROLE_KEY')
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importAesKey(secret: string): Promise<CryptoKey> {
  const raw = new TextEncoder().encode(secret);
  const hash = await crypto.subtle.digest('SHA-256', raw);
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encryptApiKey(plaintext: string): Promise<string | null> {
  const secret = getEncryptionSecret();
  const clean = plaintext.trim();
  if (!secret || !clean) return null;
  const key = await importAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(clean);
  const cipherWithTag = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded)
  );
  // Web Crypto appends the 16-byte GCM auth tag at the end
  const tagStart = cipherWithTag.length - 16;
  const ciphertext = cipherWithTag.slice(0, tagStart);
  const tag = cipherWithTag.slice(tagStart);
  return `v1:${bytesToBase64(iv)}:${bytesToBase64(tag)}:${bytesToBase64(ciphertext)}`;
}

async function decryptApiKey(rawEncrypted: string): Promise<string | null> {
  if (!rawEncrypted.startsWith('v1:')) return null;
  const parts = rawEncrypted.split(':');
  if (parts.length !== 4) return null;
  const secretsToTry = [
    getEnv('AI_CREDENTIAL_ENCRYPTION_KEY'),
    getEnv('ai_credential_encryption_key'),
    getEnv('SUPABASE_SERVICE_ROLE_KEY'),
  ].filter((s, idx, arr) => Boolean(s) && arr.indexOf(s) === idx);

  const iv = base64ToBytes(parts[1]);
  const tag = base64ToBytes(parts[2]);
  const ciphertext = base64ToBytes(parts[3]);
  const combined = new Uint8Array(ciphertext.length + tag.length);
  combined.set(ciphertext, 0);
  combined.set(tag, ciphertext.length);

  for (const secret of secretsToTry) {
    try {
      const key = await importAesKey(secret);
      const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, combined);
      const text = new TextDecoder().decode(plainBuf).trim();
      if (text) return text;
    } catch {
      // Try next secret candidate
    }
  }
  return null;
}

function isMissingRelationError(err: unknown): boolean {
  const msg = String((err as { message?: string } | null)?.message ?? err ?? '').toLowerCase();
  return (
    msg.includes('does not exist') ||
    msg.includes('could not find the table') ||
    msg.includes('could not find the function')
  );
}

function getUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptyUsage(usageDate = getUtcDateKey()) {
  return {
    usageDate,
    tutorCount: 0,
    writingCount: 0,
    speakingCount: 0,
    explainCount: 0,
    totalCount: 0,
    lastUsedAt: null as string | null,
  };
}

interface VerifiedUser {
  id: string;
  email: string;
  role: 'user' | 'admin';
  isSuspended: boolean;
}

async function verifyBearerUser(
  req: Request,
  serviceClient: SupabaseClient
): Promise<{ ok: true; user: VerifiedUser } | { ok: false; status: number; code: string; error: string }> {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return {
      ok: false,
      status: 401,
      code: 'AUTH_REQUIRED',
      error: 'Silakan masuk ke akun Anda terlebih dahulu untuk menggunakan AI Agent pribadi.',
    };
  }

  const { data: authData, error: authErr } = await serviceClient.auth.getUser(token);
  if (authErr || !authData?.user) {
    return {
      ok: false,
      status: 401,
      code: 'AUTH_INVALID',
      error: 'Sesi akun Anda tidak valid atau telah kedaluwarsa. Silakan masuk ulang.',
    };
  }

  const userId = authData.user.id;
  const email = (authData.user.email || '').toLowerCase();

  let role: 'user' | 'admin' = email === 'ndwahidin@gmail.com' ? 'admin' : 'user';
  let isSuspended = false;

  const { data: profile } = await serviceClient
    .from('profiles')
    .select('role, is_suspended')
    .eq('id', userId)
    .maybeSingle();

  if (profile) {
    if (profile.role === 'admin') role = 'admin';
    if (profile.is_suspended === true) isSuspended = true;
  }

  if (isSuspended) {
    return {
      ok: false,
      status: 403,
      code: 'ACCOUNT_SUSPENDED',
      error: 'Akun ini sedang ditangguhkan oleh Administrator.',
    };
  }

  return { ok: true, user: { id: userId, email, role, isSuspended } };
}

async function resolvePerAccountKeyPool(
  serviceClient: SupabaseClient,
  userId: string
): Promise<
  | { ok: true; keys: AccountKeyEntry[]; keyLabel: string; activeKeyCount: number; summaries: AccountKeySummary[] }
  | { ok: false; status: number; code: string; error: string; schemaReady: boolean; keys?: AccountKeySummary[] }
> {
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
        error:
          'Tabel user_ai_credentials belum tersedia di Supabase. Jalankan supabase/schema.sql di Supabase SQL Editor.',
      };
    }
    return {
      ok: false,
      status: 500,
      code: 'CREDENTIAL_LOOKUP_ERROR',
      schemaReady: true,
      error: 'Gagal memeriksa koneksi AI akun.',
    };
  }

  if (!cred || cred.is_active === false) {
    return {
      ok: false,
      status: 403,
      code: 'ACCOUNT_AI_NOT_LINKED',
      schemaReady: true,
      error: 'Koneksi Gemini API untuk akun ini belum tertaut. Silakan tautkan Gemini API Key pribadi Anda terlebih dahulu.',
      keys: [],
    };
  }

  const fallbackLabel =
    typeof cred.key_label === 'string' && cred.key_label.trim() ? cred.key_label.trim() : 'AI Akun Pribadi';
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
    const decrypted = await decryptApiKey(cred.encrypted_api_key.trim());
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
      error: 'Kunci Gemini akun ini tidak ditemukan atau perlu ditautkan ulang.',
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
  };
}

async function saveAccountKeyPool(
  serviceClient: SupabaseClient,
  userId: string,
  keys: AccountKeyEntry[]
): Promise<{ ok: true; keyLabel: string; activeKeyCount: number; summaries: AccountKeySummary[] } | { ok: false; status: number; error: string }> {
  if (keys.length === 0) {
    const { error } = await serviceClient.from('user_ai_credentials').delete().eq('user_id', userId);
    if (error && !isMissingRelationError(error)) {
      return { ok: false, status: 500, error: 'Gagal memutus koneksi AI akun.' };
    }
    return { ok: true, keyLabel: '', activeKeyCount: 0, summaries: [] };
  }

  const encrypted = await encryptApiKey(serializeKeyring(keys));
  if (!encrypted) {
    return { ok: false, status: 500, error: 'Gagal mengenkripsi kredensial di server.' };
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
    const detail = error.message || '';
    const isMissingColumn =
      detail.toLowerCase().includes('encrypted_api_key') ||
      detail.toLowerCase().includes('column') ||
      error.code === 'PGRST204' ||
      error.code === '42703';
    return {
      ok: false,
      status: 500,
      error: isMissingRelationError(error)
        ? 'Tabel user_ai_credentials belum dibuat di Supabase. Jalankan supabase/schema.sql terlebih dahulu.'
        : isMissingColumn
        ? 'Kolom encrypted_api_key belum ada di tabel user_ai_credentials. Jalankan ulang supabase/schema.sql di SQL Editor Supabase.'
        : `Gagal menyimpan koneksi AI akun: ${detail || 'kesalahan database'}.`,
    };
  }

  return { ok: true, keyLabel, activeKeyCount, summaries };
}

async function executeWithKeyPoolFailover<T>(
  pool: AccountKeyEntry[],
  runner: (apiKey: string, entry: AccountKeyEntry) => Promise<T>
): Promise<{ result: T; usedKeyLabel: string; switchedFrom?: string }> {
  const enabled = pool.filter((k) => k.enabled);
  if (enabled.length === 0) {
    throw Object.assign(
      new Error('Semua Gemini API Key pada akun Anda sedang dinonaktifkan. Aktifkan minimal satu kunci.'),
      { status: 403 }
    );
  }
  const now = Date.now();
  const ordered = [
    ...enabled.filter((k) => (keyCooldownUntil.get(k.id) ?? 0) <= now),
    ...enabled.filter((k) => (keyCooldownUntil.get(k.id) ?? 0) > now),
  ];

  let lastErr: unknown = null;
  let switchedFrom: string | undefined;

  for (let i = 0; i < ordered.length; i += 1) {
    const entry = ordered[i];
    try {
      const result = await runner(entry.apiKey, entry);
      keyCooldownUntil.delete(entry.id);
      return { result, usedKeyLabel: entry.label, switchedFrom };
    } catch (err) {
      lastErr = err;
      const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
      const isQuota = status === 429 || status === 503 || String(err).toLowerCase().includes('429');
      const isAuth = status === 400 || status === 401 || status === 403;
      if (isQuota) {
        keyCooldownUntil.set(entry.id, Date.now() + KEY_COOLDOWN_MS);
      }
      if (ordered.length > 1 && (isQuota || isAuth)) {
        if (!switchedFrom) switchedFrom = entry.label;
        continue;
      }
      throw err;
    }
  }

  throw lastErr ?? Object.assign(new Error('Gagal memanggil layanan Gemini.'), { status: 502 });
}

async function fetchAgentProfile(serviceClient: SupabaseClient, userId: string) {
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
    mentorName: typeof data.mentor_name === 'string' && data.mentor_name.trim() ? data.mentor_name.trim() : 'Tutor AI Pribadi',
    coachingStyle: style as 'friendly' | 'examiner' | 'step-by-step',
    targetGoal: typeof data.target_goal === 'string' ? data.target_goal : '',
    customInstructions: typeof data.custom_instructions === 'string' ? data.custom_instructions : '',
    personalizeWithProgress: data.personalize_with_progress !== false,
  };
}

async function fetchUsageToday(serviceClient: SupabaseClient, userId: string) {
  const today = getUtcDateKey();
  const { data, error } = await serviceClient
    .from('user_ai_usage_daily')
    .select('usage_date, tutor_count, writing_count, speaking_count, explain_count, total_count, last_used_at')
    .eq('user_id', userId)
    .eq('usage_date', today)
    .maybeSingle();
  if (error || !data) return emptyUsage(today);
  return {
    usageDate: String(data.usage_date || today),
    tutorCount: Number(data.tutor_count || 0),
    writingCount: Number(data.writing_count || 0),
    speakingCount: Number(data.speaking_count || 0),
    explainCount: Number(data.explain_count || 0),
    totalCount: Number(data.total_count || 0),
    lastUsedAt: data.last_used_at ? String(data.last_used_at) : null,
  };
}

async function recordUsage(
  serviceClient: SupabaseClient,
  userId: string,
  feature: 'tutor' | 'writing' | 'speaking' | 'explain'
) {
  try {
    const { data, error } = await serviceClient.rpc('increment_user_ai_usage', {
      p_user_id: userId,
      p_feature: feature,
    });
    const row = Array.isArray(data) ? data[0] : data;
    if (!error && row) {
      return {
        usageDate: String(row.usage_date || getUtcDateKey()),
        tutorCount: Number(row.tutor_count || 0),
        writingCount: Number(row.writing_count || 0),
        speakingCount: Number(row.speaking_count || 0),
        explainCount: Number(row.explain_count || 0),
        totalCount: Number(row.total_count || 0),
        lastUsedAt: row.last_used_at ? String(row.last_used_at) : new Date().toISOString(),
      };
    }
  } catch {
    // Non-blocking
  }
  return fetchUsageToday(serviceClient, userId);
}

async function callGeminiWithFallback(
  apiKey: string,
  payload: Record<string, unknown>,
  models: string[] = TEXT_MODELS,
  perModelTimeoutMs = 24_000
): Promise<{ text: string; model: string }> {
  let lastError = 'Layanan Gemini tidak merespons.';
  let lastStatus = 500;

  for (const model of models) {
    // Strip deprecated sampling params on gemini-4-* and thinkingConfig on flash-lite models
    const reqPayload: Record<string, unknown> = { ...payload };
    if (reqPayload.generationConfig && typeof reqPayload.generationConfig === 'object') {
      const cleanGenCfg = { ...(reqPayload.generationConfig as Record<string, unknown>) };
      if (model.startsWith('gemini-4-')) {
        delete cleanGenCfg.temperature;
        delete cleanGenCfg.topP;
        delete cleanGenCfg.topK;
        delete cleanGenCfg.candidateCount;
      }
      if (model.startsWith('gemini-3.5-flash-lite') || model.startsWith('gemini-3.1-flash-lite')) {
        delete cleanGenCfg.thinkingConfig;
      }
      reqPayload.generationConfig = cleanGenCfg;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), perModelTimeoutMs);
    let res: Response;
    try {
      res = await fetch(`${GEMINI_API_BASE}/${model}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
          'User-Agent': 'aistudio-build',
        },
        body: JSON.stringify(reqPayload),
        signal: controller.signal,
      });
    } catch (fetchErr) {
      clearTimeout(timer);
      const isTimeout =
        fetchErr instanceof Error &&
        (fetchErr.name === 'AbortError' || /abort/i.test(fetchErr.message));
      lastStatus = isTimeout ? 504 : 502;
      lastError = isTimeout
        ? `Model ${model} melewati batas waktu (${Math.round(perModelTimeoutMs / 1000)} detik).`
        : fetchErr instanceof Error
        ? fetchErr.message
        : 'Koneksi ke Google Gemini gagal.';
      continue;
    }
    clearTimeout(timer);

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const parts = data?.candidates?.[0]?.content?.parts;
      const text = Array.isArray(parts)
        ? parts.map((p: { text?: string }) => p.text || '').join('').trim()
        : '';
      return { text, model };
    }

    lastStatus = res.status;
    const msg = String(data?.error?.message || `HTTP ${res.status}`);
    lastError = msg;

    // Invalid API key: stop immediately, no point retrying other models
    if (res.status === 400 && msg.toLowerCase().includes('api key')) {
      throw Object.assign(
        new Error('Gemini API Key akun ini tidak valid atau sudah dicabut. Silakan perbarui kunci Gemini Anda.'),
        { status: 400 }
      );
    }
    if (res.status === 401 || res.status === 403) {
      throw Object.assign(
        new Error('Gemini API Key akun ini ditolak oleh Google AI. Pastikan kunci aktif dan tidak dibatasi domain/IP.'),
        { status: res.status }
      );
    }
  }

  if (lastStatus === 429) {
    throw Object.assign(
      new Error('Kuota Gemini API akun Anda sedang penuh sementara. Tunggu beberapa saat lalu coba lagi.'),
      { status: 429 }
    );
  }
  if (lastStatus === 504) {
    throw Object.assign(
      new Error('Respons Google Gemini terlalu lama (timeout). Silakan coba klik ulang beberapa saat lagi.'),
      { status: 504 }
    );
  }
  throw Object.assign(new Error(`Gagal memanggil Google Gemini: ${lastError}`), { status: lastStatus || 502 });
}

async function synthesizeGeminiDialogueViaRest(
  apiKey: string,
  cues: { id: string; role: string; text: string; lang: string; rate: number; pauseAfterMs: number }[],
  defaultLang: string,
  baseRate: number
) {
  const VOICE_BY_ROLE: Record<string, string> = {
    female: 'Kore',
    male: 'Puck',
    female2: 'Zephyr',
    male2: 'Charon',
    narrator: 'Fenrir',
  };
  const LABEL_BY_ROLE: Record<string, string> = {
    female: 'SpeakerFemale1',
    male: 'SpeakerMale1',
    female2: 'SpeakerFemale2',
    male2: 'SpeakerMale2',
    narrator: 'Narrator',
  };
  const cleanText = (raw: string) =>
    raw
      .replace(/\{([^|{}]+)\|[^|{}]+\}/g, '$1')
      .replace(/([一-龯々ヶ〇]+)《[^》]+》/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();

  // Keep narrator cues in dedicated single-speaker blocks (gemini-3.8-flash-lite-tts)
  // so a 2-speaker dialogue (e.g. female + male) stays intact as a SINGLE gemini-3.8-flash-tts call!
  const groups: typeof cues[] = [];
  let cur: typeof cues = [];
  let roles = new Set<string>();
  let chars = 0;
  for (const cue of cues) {
    const cleaned = cleanText(cue.text);
    if (!cleaned) continue;
    const isNarrator = cue.role === 'narrator';
    const curIsNarrator = cur.length > 0 && roles.size === 1 && roles.has('narrator');
    const crossesNarratorBoundary = cur.length > 0 && isNarrator !== curIsNarrator;
    const wouldExceedRoles = !roles.has(cue.role) && roles.size >= 2;
    const wouldExceedChars = cur.length > 0 && chars + cleaned.length > 1800;
    if (crossesNarratorBoundary || wouldExceedRoles || wouldExceedChars) {
      if (cur.length > 0) groups.push(cur);
      cur = [{ ...cue, text: cleaned }];
      roles = new Set([cue.role]);
      chars = cleaned.length;
    } else {
      cur.push({ ...cue, text: cleaned });
      roles.add(cue.role);
      chars += cleaned.length;
    }
  }
  if (cur.length > 0) groups.push(cur);

  const l = defaultLang.toLowerCase();
  const langGuide = l.startsWith('ja')
    ? 'Speak natural clear Japanese for a JLPT listening exam.'
    : l.startsWith('ar')
    ? 'Speak clear Modern Standard Arabic (Fusha) for a TOAFL listening exam.'
    : l.startsWith('ko')
    ? 'Speak clear Standard Seoul Korean for a TOPIK listening exam.'
    : l.startsWith('en-gb')
    ? 'Speak clear British English for an IELTS listening exam.'
    : l.startsWith('en-au')
    ? 'Speak clear Australian English for an IELTS listening exam.'
    : 'Speak clear natural English for a standardized listening exam.';
  const paceHint =
    baseRate < 0.85
      ? 'Speak at a slightly slower, deliberate pace.'
      : baseRate > 1.05
      ? 'Speak at a brisk, natural exam pace.'
      : 'Speak at a natural conversational pace.';

  const segments: {
    cueId: string;
    role: string;
    audioBase64: string;
    mimeType: string;
    pauseAfterMs: number;
    cueTimeline?: { cueId: string; role: string; weight: number }[];
  }[] = [];

  const wrapPcmBase64IfNeeded = (b64: string, rawMime: string): { audioBase64: string; mimeType: string } => {
    const lowerMime = rawMime.toLowerCase();
    const bytes = base64ToBytes(b64);
    const isRiff =
      bytes.length >= 4 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46;
    if (isRiff || (!lowerMime.includes('pcm') && !lowerMime.includes('l16'))) {
      return { audioBase64: b64, mimeType: rawMime || 'audio/wav' };
    }
    const rateMatch = lowerMime.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
    const wav = new Uint8Array(44 + bytes.length);
    const view = new DataView(wav.buffer);
    const writeStr = (off: number, s: string) => {
      for (let i = 0; i < s.length; i += 1) wav[off + i] = s.charCodeAt(i);
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + bytes.length, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, bytes.length, true);
    wav.set(bytes, 44);
    return { audioBase64: bytesToBase64(wav), mimeType: 'audio/wav' };
  };

  for (const group of groups) {
    const uniqueRoles = Array.from(new Set(group.map((c) => c.role)));
    const isDual = uniqueRoles.length === 2;
    const model = isDual ? 'gemini-3.8-flash-tts' : 'gemini-3.8-flash-lite-tts';
    const styleBase = `${langGuide} ${paceHint}`;

    const parts = isDual
      ? group.map((c) => {
          const speaker = LABEL_BY_ROLE[c.role] || 'Narrator';
          return {
            text: `${speaker}: ${c.text}`,
            speechMetadata: { speaker, style: styleBase },
          };
        })
      : [
          {
            text: group.map((c) => c.text).join(' '),
            speechMetadata: { style: styleBase },
          },
        ];

    const speechConfig = isDual
      ? {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: uniqueRoles.map((r) => ({
              speaker: LABEL_BY_ROLE[r] || 'Narrator',
              voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_BY_ROLE[r] || 'Fenrir' } },
            })),
          },
        }
      : {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: VOICE_BY_ROLE[uniqueRoles[0]] || 'Fenrir' },
          },
        };

    const res = await fetch(`${GEMINI_API_BASE}/${model}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
        'User-Agent': 'aistudio-build',
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig,
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = String(data?.error?.message || `HTTP ${res.status}`);
      throw Object.assign(new Error(`Gemini TTS gagal: ${msg}`), { status: res.status });
    }

    const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const rawBase64 = typeof inline?.data === 'string' ? inline.data : '';
    const rawMime = typeof inline?.mimeType === 'string' && inline.mimeType ? inline.mimeType : 'audio/wav';
    if (!rawBase64) {
      throw Object.assign(new Error('Gemini TTS tidak mengembalikan data audio.'), { status: 502 });
    }

    const normalized = wrapPcmBase64IfNeeded(rawBase64, rawMime);
    const totalChars = group.reduce((s, c) => s + Math.max(4, c.text.length), 0) || 1;
    segments.push({
      cueId: group[0].id,
      role: group[0].role,
      audioBase64: normalized.audioBase64,
      mimeType: normalized.mimeType,
      pauseAfterMs: group[group.length - 1].pauseAfterMs,
      cueTimeline: group.map((c) => ({
        cueId: c.id,
        role: c.role,
        weight: Math.max(4, c.text.length) / totalChars,
      })),
    });
  }

  if (segments.length === 0) {
    throw Object.assign(new Error('Tidak ada segmen dialog yang dapat disintesis.'), { status: 400 });
  }

  const totalBytes = segments.reduce((sum, s) => sum + Math.floor((s.audioBase64.length * 3) / 4), 0);
  return {
    engine: 'gemini-ai',
    mimeType: segments[0]?.mimeType || 'audio/wav',
    segments,
    totalBytes,
  };
}

function formatLearnerContextPrompt(ctx?: Record<string, unknown>): string {
  if (!ctx) return '';
  const lines: string[] = [];
  if (ctx.mentorName) lines.push(`- Nama panggilan Anda sebagai mentor pribadi pelajar: ${ctx.mentorName}`);
  if (ctx.displayName) lines.push(`- Nama pelajar: ${ctx.displayName}`);
  if (ctx.targetGoal) lines.push(`- Target ujian/belajar pribadi: ${ctx.targetGoal}`);
  if (ctx.jlptStage) lines.push(`- Level JLPT saat ini: ${ctx.jlptStage}`);
  if (typeof ctx.streakDays === 'number' && ctx.streakDays > 0) lines.push(`- Streak belajar: ${ctx.streakDays} hari`);
  if (Array.isArray(ctx.weakItems) && ctx.weakItems.length > 0) {
    lines.push(`- Materi SRS yang sering salah: ${ctx.weakItems.slice(0, 8).join('; ')}`);
  }
  if (Array.isArray(ctx.recentExams) && ctx.recentExams.length > 0) {
    lines.push(`- Riwayat nilai simulasi terakhir: ${ctx.recentExams.slice(0, 5).join('; ')}`);
  }
  if (Array.isArray(ctx.recentStudioMemory) && ctx.recentStudioMemory.length > 0) {
    lines.push(`- Memori Studio Menulis/Berbicara:\n  * ${ctx.recentStudioMemory.slice(0, 5).join('\n  * ')}`);
  }
  if (ctx.customInstructions) {
    lines.push(`- Instruksi kebiasaan khusus pelajar: ${String(ctx.customInstructions).slice(0, 500)}`);
  }
  const styleGuide =
    ctx.coachingStyle === 'examiner'
      ? 'Gaya mengajar: PENGUJI RESMI & KETAT (langsung ke inti, standar rubrik resmi).'
      : ctx.coachingStyle === 'step-by-step'
      ? 'Gaya mengajar: BERTAHAP & TERSTRUKTUR (langkah 1-2-3 + contoh singkat).'
      : 'Gaya mengajar: RAMAH, SABAR & MEMOTIVASI.';
  return lines.length > 0
    ? `\n\nPROFIL & MEMORI AKUN PELAJAR:\n${lines.join('\n')}\n${styleGuide}`
    : `\n\nPREFERENSI AKUN PELAJAR:\n${styleGuide}`;
}

function parseJsonSafe<T>(raw: string): T {
  const cleaned = String(raw || '')
    .replace(/^\uFEFF/, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1)) as T;
    }
    throw new Error('JSON respons AI tidak valid.');
  }
}

function parseQuestionsJsonResilient(raw: string): { questions: Record<string, unknown>[] } {
  const cleaned = String(raw || '')
    .replace(/^\uFEFF/, '')
    .replace(/```(?:json)?\s*/gi, '')
    .replace(/```/g, '')
    .trim();
  if (!cleaned) return { questions: [] };

  const extractArr = (parsed: unknown): Record<string, unknown>[] | null => {
    if (Array.isArray(parsed)) return parsed as Record<string, unknown>[];
    if (parsed && typeof parsed === 'object') {
      const o = parsed as { questions?: unknown; q?: unknown };
      if (Array.isArray(o.questions)) return o.questions as Record<string, unknown>[];
      if (Array.isArray(o.q)) return o.q as Record<string, unknown>[];
    }
    return null;
  };

  try {
    const direct = extractArr(JSON.parse(cleaned));
    if (direct) return { questions: direct };
  } catch {
    // Fall through
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    try {
      const sliced = extractArr(JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)));
      if (sliced) return { questions: sliced };
    } catch {
      // Fall through to salvage
    }
  }

  const qKeyIdx = cleaned.indexOf('"questions"');
  const arrStart = qKeyIdx >= 0 ? cleaned.indexOf('[', qKeyIdx) : cleaned.indexOf('[');
  if (arrStart < 0) return { questions: [] };

  const salvaged: Record<string, unknown>[] = [];
  let inString = false;
  let escapeNext = false;
  let depth = 0;
  let objStart = -1;

  for (let i = arrStart + 1; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === '{') {
      if (depth === 0) objStart = i;
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0 && objStart >= 0) {
        try {
          const obj = JSON.parse(cleaned.slice(objStart, i + 1));
          if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
            salvaged.push(obj as Record<string, unknown>);
          }
        } catch {
          // Skip malformed object
        }
        objStart = -1;
      }
    } else if (ch === ']' && depth === 0) {
      break;
    }
  }

  return { questions: salvaged };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Gunakan metode POST.' }, 405);
  }

  const serviceClient = getServiceClient();
  if (!serviceClient) {
    return jsonResponse(
      { error: 'Konfigurasi SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY tidak tersedia di Edge Function.' },
      503
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Body JSON tidak valid.' }, 400);
  }

  const action = String(body.action || '').trim();

  try {
    // -----------------------------------------------------------------------
    // 1. account-status
    // -----------------------------------------------------------------------
    if (action === 'account-status') {
      const driveCacheConfigured = Boolean(getDriveBridgeConfig());
      const auth = await verifyBearerUser(req, serviceClient);
      if (!auth.ok) {
        return jsonResponse({
          authenticated: false,
          isLinked: false,
          keyLabel: '',
          keys: [],
          activeKeyCount: 0,
          driveCacheConfigured,
          selfHostKeyLinkingEnabled: true,
          schemaReady: true,
          serverReady: true,
          reason: auth.error,
          usageToday: emptyUsage(),
        });
      }

      const [cred, agentProfile, usageToday] = await Promise.all([
        resolvePerAccountKeyPool(serviceClient, auth.user.id),
        fetchAgentProfile(serviceClient, auth.user.id),
        fetchUsageToday(serviceClient, auth.user.id),
      ]);

      return jsonResponse({
        authenticated: true,
        isLinked: cred.ok && cred.activeKeyCount > 0,
        keyLabel: cred.ok ? cred.keyLabel : '',
        keys: cred.ok ? cred.summaries : cred.keys ?? [],
        activeKeyCount: cred.ok ? cred.activeKeyCount : 0,
        driveCacheConfigured,
        selfHostKeyLinkingEnabled: true,
        schemaReady: cred.ok ? true : cred.schemaReady,
        serverReady: true,
        reason: cred.ok ? undefined : cred.error,
        agentProfile,
        usageToday,
      });
    }

    // -----------------------------------------------------------------------
    // 1A. drive-check (Cek status arsip audio Google Drive secara batch)
    // -----------------------------------------------------------------------
    if (action === 'drive-check') {
      const keys = Array.isArray(body.keys)
        ? body.keys
            .map((k) => String(k ?? '').trim())
            .filter((k) => /^[a-zA-Z0-9_-]{8,80}$/.test(k))
            .slice(0, 200)
        : [];
      const result = await driveCheckAudioKeys(keys);
      return jsonResponse(result);
    }

    // -----------------------------------------------------------------------
    // 1A-2. drive-put (Simpan bundel audio hasil sintesis Admin ke Google Drive)
    // -----------------------------------------------------------------------
    if (action === 'drive-put') {
      const auth = await verifyBearerUser(req, serviceClient);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error, code: auth.code }, auth.status);
      }
      if (auth.user.role !== 'admin') {
        return jsonResponse({ error: 'Hanya Admin yang dapat mengunggah arsip audio ke Google Drive.' }, 403);
      }
      const cacheKey =
        typeof body.cacheKey === 'string' && /^[a-zA-Z0-9_-]{8,80}$/.test(body.cacheKey.trim())
          ? body.cacheKey.trim()
          : '';
      const bundle = body.bundle && typeof body.bundle === 'object' ? (body.bundle as Record<string, unknown>) : null;
      if (!cacheKey || !bundle || !Array.isArray(bundle.segments) || bundle.segments.length === 0) {
        return jsonResponse({ error: 'Payload bundel audio tidak valid.' }, 400);
      }
      if (!getDriveBridgeConfig()) {
        return jsonResponse({ ok: false, savedToDrive: false, error: 'Google Drive Bridge belum dikonfigurasi di Supabase Secrets.' }, 200);
      }
      const putRes = await drivePutAudioBundle(cacheKey, bundle, body.overwrite === true);
      return jsonResponse({ ok: putRes.ok, savedToDrive: putRes.ok, driveError: putRes.error });
    }

    // -----------------------------------------------------------------------
    // 1B. dialogue-tts (Google Drive Archive -> Edge Neural 0 Token / Gemini 3.8 TTS)
    // -----------------------------------------------------------------------
    if (action === 'dialogue-tts') {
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
      const requestedEngine = body.engine === 'gemini-ai' ? 'gemini-ai' : 'neural-free';
      const forceRegenerate = body.forceRegenerate === true;
      const overwriteDrive = body.overwriteDrive === true;

      const rawCues = Array.isArray(body.cues) ? body.cues : [];
      if (rawCues.length === 0 || rawCues.length > 40) {
        return jsonResponse({ error: 'Daftar kalimat dialog tidak valid.' }, 400);
      }

      const cues = rawCues
        .map((c: Record<string, unknown>, idx: number) => ({
          id: String(c?.id ?? idx),
          role: String(c?.role ?? 'narrator'),
          text: String(c?.text ?? '').trim().slice(0, 1200),
          lang: typeof c?.lang === 'string' && c.lang.trim() ? c.lang.trim() : defaultLang,
          rate: Number.isFinite(Number(c?.rate)) ? Number(c.rate) : baseRate,
          pauseAfterMs: Number.isFinite(Number(c?.pauseAfterMs))
            ? Math.max(120, Math.min(2500, Number(c.pauseAfterMs)))
            : 420,
        }))
        .filter((c: { text: string }) => c.text.length > 0);

      if (cues.length === 0) {
        return jsonResponse({ error: 'Teks dialog kosong.' }, 400);
      }

      // Layer 0B: Cek arsip Google Drive terlebih dahulu (0 token untuk semua siswa)
      if (cacheKey && !forceRegenerate && getDriveBridgeConfig()) {
        const archived = await driveGetAudioBundle(cacheKey);
        if (archived) {
          const shouldUpgrade =
            requestedEngine === 'gemini-ai' &&
            archived.engine !== 'gemini-ai' &&
            body.upgradeNeuralArchive === true;
          if (!shouldUpgrade) {
            return jsonResponse({ ...archived, storageSource: 'gdrive' });
          }
        }
      }

      // Layer 2: Gemini 3.8 Multi-Speaker TTS (menggunakan Multi-API-Key Pool milik akun pemanggil)
      if (requestedEngine === 'gemini-ai') {
        const auth = await verifyBearerUser(req, serviceClient);
        if (!auth.ok) {
          return jsonResponse({ error: auth.error, code: auth.code }, auth.status);
        }
        const cred = await resolvePerAccountKeyPool(serviceClient, auth.user.id);
        if (!cred.ok) {
          return jsonResponse({ error: cred.error, code: cred.code }, cred.status);
        }

        const {
          result: bundle,
          usedKeyLabel,
          switchedFrom,
        } = await executeWithKeyPoolFailover(cred.keys, (apiKey) =>
          synthesizeGeminiDialogueViaRest(apiKey, cues, defaultLang, baseRate)
        );

        let savedToDrive = false;
        let driveError: string | undefined;
        if (cacheKey && getDriveBridgeConfig()) {
          const putRes = await drivePutAudioBundle(cacheKey, bundle as Record<string, unknown>, true);
          savedToDrive = putRes.ok;
          driveError = putRes.error;
        }

        return jsonResponse({
          ...bundle,
          storageSource: 'synthesized',
          savedToDrive,
          driveError,
          usedKeyLabel,
          switchedFrom,
        });
      }

      // Suara Neural Multi-Pembicara (Edge Neural, 0 Token Gemini)
      const TRUSTED = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
      const CHROMIUM_VER = '143.0.3650.75';
      const resolveEdgeVoice = (loc: string, role: string) => {
        const l = loc.toLowerCase();
        if (l.startsWith('ja')) {
          if (role === 'female') return { v: 'ja-JP-NanamiNeural', xl: 'ja-JP', p: '+0Hz' };
          if (role === 'female2') return { v: 'ja-JP-NanamiNeural', xl: 'ja-JP', p: '+14Hz' };
          if (role === 'male2') return { v: 'ja-JP-KeitaNeural', xl: 'ja-JP', p: '-12Hz' };
          return { v: 'ja-JP-KeitaNeural', xl: 'ja-JP', p: role === 'narrator' ? '-4Hz' : '+0Hz' };
        }
        if (l.startsWith('ar')) {
          if (role === 'female') return { v: 'ar-SA-ZariyahNeural', xl: 'ar-SA', p: '+0Hz' };
          if (role === 'female2') return { v: 'ar-AE-FatimaNeural', xl: 'ar-AE', p: '+0Hz' };
          if (role === 'male2') return { v: 'ar-AE-HamdanNeural', xl: 'ar-AE', p: '+0Hz' };
          return { v: 'ar-SA-HamedNeural', xl: 'ar-SA', p: role === 'narrator' ? '-2Hz' : '+0Hz' };
        }
        if (l.startsWith('ko')) {
          if (role === 'female') return { v: 'ko-KR-SunHiNeural', xl: 'ko-KR', p: '+0Hz' };
          if (role === 'female2') return { v: 'ko-KR-SunHiNeural', xl: 'ko-KR', p: '+12Hz' };
          if (role === 'male2') return { v: 'ko-KR-InJoonNeural', xl: 'ko-KR', p: '-10Hz' };
          return { v: 'ko-KR-InJoonNeural', xl: 'ko-KR', p: role === 'narrator' ? '-3Hz' : '+0Hz' };
        }
        if (l.startsWith('en-gb')) {
          if (role === 'female') return { v: 'en-GB-SoniaNeural', xl: 'en-GB', p: '+0Hz' };
          if (role === 'female2') return { v: 'en-GB-LibbyNeural', xl: 'en-GB', p: '+0Hz' };
          if (role === 'male2') return { v: 'en-GB-ThomasNeural', xl: 'en-GB', p: '+0Hz' };
          return { v: 'en-GB-RyanNeural', xl: 'en-GB', p: '+0Hz' };
        }
        if (l.startsWith('en-au')) {
          if (role === 'female' || role === 'female2') return { v: 'en-AU-NatashaNeural', xl: 'en-AU', p: role === 'female2' ? '+10Hz' : '+0Hz' };
          return { v: 'en-AU-WilliamNeural', xl: 'en-AU', p: role === 'male2' ? '-10Hz' : '+0Hz' };
        }
        if (l.startsWith('en-ca')) {
          if (role === 'female' || role === 'female2') return { v: 'en-CA-ClaraNeural', xl: 'en-CA', p: role === 'female2' ? '+10Hz' : '+0Hz' };
          return { v: 'en-CA-LiamNeural', xl: 'en-CA', p: role === 'male2' ? '-10Hz' : '+0Hz' };
        }
        if (role === 'female') return { v: 'en-US-AriaNeural', xl: 'en-US', p: '+0Hz' };
        if (role === 'female2') return { v: 'en-US-JennyNeural', xl: 'en-US', p: '+0Hz' };
        if (role === 'male') return { v: 'en-US-GuyNeural', xl: 'en-US', p: '+0Hz' };
        if (role === 'male2') return { v: 'en-US-ChristopherNeural', xl: 'en-US', p: '+0Hz' };
        return { v: 'en-US-AndrewNeural', xl: 'en-US', p: '+0Hz' };
      };

      const makeSecMsGecV2 = (): string => {
        const SHA256_INIT = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
        const SHA256_ST = [0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a, 0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2];
        const SHA256_SCH = [0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba, 0xa622ee8c, 0xd1dd9491, 0xc0dd25a0, 0xf9e70ab6, 0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33, 0xd258b060, 0x72766564];
        const K = [
          0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
          0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
          0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
          0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
          0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
          0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
          0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
          0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
        ];
        const ADJ = 0xc9dc06a7;
        const KB = [...K.slice(0, 14), ADJ, ...K.slice(15)];
        const COEFFS: [number, number][] = [
          [0xe82e91b1, 0xb32700d0], [0x44de24c6, 0x88dff51d], [0x3beb65bc, 0x29514038], [0xc89c5933, 0xb328cbdf],
          [0x8d1ec211, 0xd405b4d5], [0x314ef5d5, 0x26e55f3c], [0xe92491b1, 0x607801c6], [0xf0a5b9d5, 0x82b2c1fb],
          [0x06064cf3, 0xfa51a3da], [0xda79fa60, 0x207cc464], [0xbed20560, 0x3c3c74f3], [0x89f9c9f8, 0xd2d14b61],
          [0x35fa38c6, 0xbb04a2c1], [0xcb49e3c6, 0xc5626167],
        ];
        const rotr = (v: number, b: number) => ((v >>> b) | (v << (32 - b))) >>> 0;
        const rol16 = (v: number) => ((v << 16) | (v >>> 16)) >>> 0;
        const s0 = (v: number) => (rotr(v, 7) ^ rotr(v, 18) ^ (v >>> 3)) >>> 0;
        const s1 = (v: number) => (rotr(v, 17) ^ rotr(v, 19) ^ (v >>> 10)) >>> 0;
        const S0 = (v: number) => (rotr(v, 2) ^ rotr(v, 13) ^ rotr(v, 22)) >>> 0;
        const S1 = (v: number) => (rotr(v, 6) ^ rotr(v, 11) ^ rotr(v, 25)) >>> 0;
        const expand = (w: number[], start = 16) => {
          for (let i = start; i < 64; i++) w[i] = (s1(w[i - 2]) + w[i - 7] + s0(w[i - 15]) + w[i - 16]) >>> 0;
        };
        const rounds = (st: number[], w: number[], first = 0) => {
          let [a, b, c, d, e, f, g, h] = st;
          const kc = first === 14 ? KB : K;
          for (let i = first; i < 64; i++) {
            const t1 = (h + S1(e) + ((g ^ (e & (f ^ g))) >>> 0) + kc[i] + w[i]) >>> 0;
            const t2 = (S0(a) + (((a & b) | (c & (a | b))) >>> 0)) >>> 0;
            h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
          }
          return [a, b, c, d, e, f, g, h];
        };

        let ticksSec = Math.floor(Date.now() / 1000 + 11644473600);
        ticksSec -= ticksSec % 300;
        const data = new TextEncoder().encode(`${(BigInt(ticksSec) * 10000000n).toString()}${TRUSTED}`);

        const wInit = new Array<number>(64).fill(0);
        wInit[14] = ((data[0] << 16) | (data[1] << 8) | data[2]) >>> 0;
        wInit[15] = ((data[3] << 24) | (data[4] << 16) | (data[5] << 8) | data[6]) >>> 0;
        for (let i = 16; i < 30; i++) {
          let v = SHA256_SCH[i - 16];
          if (i - 2 >= 14) v = (v + (i === 16 ? (s1(wInit[i - 2]) ^ 0x000b92c0) >>> 0 : s1(wInit[i - 2]))) >>> 0;
          if (i - 7 >= 14) v = (v + wInit[i - 7]) >>> 0;
          if (i - 15 >= 14) v = (v + (i === 29 ? (s0(wInit[i - 15]) ^ 0x059c0b80) >>> 0 : s0(wInit[i - 15]))) >>> 0;
          wInit[i] = v >>> 0;
        }
        wInit[30] = (s1(wInit[28]) + wInit[23] + s0(wInit[15]) + wInit[14] + ADJ - K[14]) >>> 0;
        expand(wInit, 31);
        const wWork = rounds(SHA256_ST, wInit, 14);
        let st = SHA256_INIT.map((x, idx) => (x + wWork[idx]) >>> 0);

        const totalLen = 57 + data.length;
        const tail = data.subarray(7);
        const padZ = (((55 - totalLen) % 64) + 64) % 64;
        const padded = new Uint8Array(tail.length + 1 + padZ + 8);
        padded.set(tail, 0);
        padded[tail.length] = 0x80;
        const pdv = new DataView(padded.buffer);
        pdv.setBigUint64(padded.length - 8, BigInt(totalLen) * 8n, false);
        for (let off = 0; off < padded.length; off += 64) {
          const w = new Array<number>(64).fill(0);
          for (let i = 0; i < 16; i++) w[i] = pdv.getUint32(off + i * 4, false);
          expand(w, 16);
          const wk = rounds(st, w, 0);
          st = st.map((x, idx) => (x + wk[idx]) >>> 0);
        }
        const digest = new Uint8Array(32);
        const ddv = new DataView(digest.buffer);
        for (let i = 0; i < 8; i++) ddv.setUint32(i * 4, st[i], false);

        const keyA = (ddv.getUint32(0, true) | 1) >>> 0;
        const keyB = (ddv.getUint32(4, true) | 1) >>> 0;
        const fA = Math.imul(keyA, 0x82893933) >>> 0;
        const fB = Math.imul(keyB, 0x82893933) >>> 0;
        const terms: number[] = [];
        const offsets: number[] = [];
        for (let i = 0; i < COEFFS.length; i++) {
          terms.push(Math.imul(COEFFS[i][0], i % 2 === 0 ? fA : fB) >>> 0);
          offsets.push(COEFFS[i][1] >>> 0);
        }
        const pref = new Uint8Array(1 + data.length);
        pref.set(data, 1);
        const pad4 = (4 - (pref.length % 4)) % 4;
        const prefPad = new Uint8Array(pref.length + pad4);
        prefPad.set(pref, 0);
        const prefDv = new DataView(prefPad.buffer);
        const dw: number[] = [];
        for (let i = 0; i < prefPad.length; i += 4) dw.push(prefDv.getUint32(i, true));
        if (dw.length % 2 === 1) dw.push(0);
        for (let i = 0; i < dw.length; i++) {
          let tm = Math.imul(dw[i], i % 2 === 0 ? keyA : keyB) >>> 0;
          let of = Math.imul(rol16(dw[i]), i % 2 === 0 ? 0xef0569fb : 0xc31713db) >>> 0;
          if (i === 0) {
            tm = (tm + (Math.imul(0xf2f90b1a, fA) >>> 0)) >>> 0;
            of = (of + 0x0b1a0000) >>> 0;
          }
          terms.push(tm >>> 0);
          offsets.push(of >>> 0);
        }
        let swapAcc = 0, swapLast = 0, csState = 0, acc = 0;
        for (let i = 0; i < terms.length; i += 2) {
          const x = terms[i], y = terms[i + 1];
          let t = rol16((offsets[i] + x) >>> 0);
          let q = Math.imul(t, 0x76f50f34) >>> 0;
          swapAcc = (swapAcc + (((Math.imul(rol16(q), 0xc3efea97) >>> 0) + q) >>> 0)) >>> 0;
          t = rol16((offsets[i + 1] + y) >>> 0);
          q = Math.imul(t, 0x1881ce3c) >>> 0;
          swapLast = ((Math.imul(rol16(q), 0x35bd1ec9) >>> 0) + q) >>> 0;
          swapAcc = (swapAcc + swapLast) >>> 0;
          csState = ((Math.imul(csState, keyA) >>> 0) + x) >>> 0;
          csState = Math.imul(rol16(csState), 0xcf98b111) >>> 0;
          csState = Math.imul(rol16(csState), 0x87085b9f) >>> 0;
          csState = Math.imul(rol16(csState), 0x12ceb96d) >>> 0;
          csState = Math.imul(rol16(csState), 0x257e1d83) >>> 0;
          acc = (acc + csState) >>> 0;
          t = ((Math.imul(csState, keyB) >>> 0) + y) >>> 0;
          t = Math.imul(rol16(t), 0xa27416f5) >>> 0;
          t = Math.imul(rol16(t), 0xd38396ff) >>> 0;
          csState = Math.imul(rol16(Math.imul(rol16(t), 0x7c932b89) >>> 0), 0xbfa49f69) >>> 0;
          acc = (acc + csState) >>> 0;
        }
        const csBytes = new Uint8Array(8);
        const csdv = new DataView(csBytes.buffer);
        csdv.setUint32(0, (swapLast ^ csState) >>> 0, true);
        csdv.setUint32(4, (swapAcc ^ acc) >>> 0, true);
        const toHex = (b: Uint8Array) => Array.from(b).map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
        return `${toHex(csBytes)}-${toHex(digest)}`;
      };

      const escXml = (s: string) =>
        s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

      const synthEdgeCue = async (cue: { id: string; role: string; text: string; lang: string; rate: number; pauseAfterMs: number }) => {
        const clean = cue.text
          .replace(/\{([^|{}]+)\|[^|{}]+\}/g, '$1')
          .replace(/([一-龯々ヶ〇]+)《[^》]+》/g, '$1')
          .trim();
        const choice = resolveEdgeVoice(cue.lang, cue.role);
        const pct = Math.round((Math.max(0.6, Math.min(1.4, cue.rate)) - 1) * 100);
        const ssmlRate = pct >= 0 ? `+${pct}%` : `${pct}%`;
        const reqId = crypto.randomUUID().replace(/-/g, '');
        const gec = makeSecMsGecV2();
        const wssUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED}&Sec-MS-GEC=${gec}&Sec-MS-GEC-Version=2-${CHROMIUM_VER}&ConnectionId=${reqId}`;

        const mp3Bytes = await new Promise<Uint8Array>((resolve, reject) => {
          const chunks: Uint8Array[] = [];
          const ws = new WebSocket(wssUrl);
          ws.binaryType = 'arraybuffer';
          const timer = setTimeout(() => {
            try { ws.close(); } catch {}
            reject(new Error('Edge Neural TTS timeout'));
          }, 16000);
          ws.onopen = () => {
            const ts = new Date().toUTCString();
            ws.send(
              `X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
                JSON.stringify({
                  context: {
                    synthesis: {
                      audio: {
                        metadataoptions: { sentenceBoundaryEnabled: 'false', wordBoundaryEnabled: 'false' },
                        outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
                      },
                    },
                  },
                }) +
                '\r\n'
            );
            const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${choice.xl}'><voice name='${choice.v}'><prosody pitch='${choice.p}' rate='${ssmlRate}' volume='+0%'>${escXml(clean)}</prosody></voice></speak>`;
            ws.send(`X-RequestId:${reqId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}\r\nPath:ssml\r\n\r\n${ssml}`);
          };
          ws.onmessage = (ev) => {
            if (typeof ev.data === 'string') {
              if (ev.data.includes('Path:turn.end')) {
                clearTimeout(timer);
                ws.close();
                const total = chunks.reduce((a, c) => a + c.length, 0);
                const merged = new Uint8Array(total);
                let off = 0;
                for (const c of chunks) {
                  merged.set(c, off);
                  off += c.length;
                }
                resolve(merged);
              }
            } else if (ev.data instanceof ArrayBuffer) {
              const view = new DataView(ev.data);
              const headerLen = view.getUint16(0);
              if (ev.data.byteLength > headerLen + 2) {
                chunks.push(new Uint8Array(ev.data, headerLen + 2));
              }
            }
          };
          ws.onerror = () => {
            clearTimeout(timer);
            reject(
              Object.assign(
                new Error(
                  'Supabase Edge Function tidak mendukung koneksi WebSocket Edge Neural. Gunakan mode "Gemini 3.8 Studio" di Pra-Sintesis Audio (berjalan langsung di Supabase + simpan ke Drive), atau jalankan mode Edge Neural dari server Node/Express.'
                ),
                { status: 502 }
              )
            );
          };
        });

        return {
          cueId: cue.id,
          role: cue.role,
          audioBase64: bytesToBase64(mp3Bytes),
          mimeType: 'audio/mpeg',
          pauseAfterMs: cue.pauseAfterMs,
        };
      };

      const segments = [];
      for (const cue of cues) {
        segments.push(await synthEdgeCue(cue));
      }
      const totalBytes = segments.reduce((sum, s) => sum + Math.floor((s.audioBase64.length * 3) / 4), 0);
      const bundle = {
        engine: 'neural-free',
        mimeType: 'audio/mpeg',
        segments,
        totalBytes,
      };
      let savedToDrive = false;
      let driveError: string | undefined;
      if (cacheKey && getDriveBridgeConfig()) {
        const putRes = await drivePutAudioBundle(cacheKey, bundle, forceRegenerate ? overwriteDrive : false);
        savedToDrive = putRes.ok;
        driveError = putRes.error;
      }
      return jsonResponse({
        ...bundle,
        storageSource: 'synthesized',
        savedToDrive,
        driveError,
      });
    }

    // Semua action lain wajib login
    const auth = await verifyBearerUser(req, serviceClient);
    if (!auth.ok) {
      return jsonResponse({ error: auth.error, code: auth.code }, auth.status);
    }

    // -----------------------------------------------------------------------
    // 2. save-agent-profile
    // -----------------------------------------------------------------------
    if (action === 'save-agent-profile') {
      const mentorName = String(body.mentorName || 'Tutor AI Pribadi').trim().slice(0, 50) || 'Tutor AI Pribadi';
      const coachingStyle =
        body.coachingStyle === 'examiner' || body.coachingStyle === 'step-by-step'
          ? body.coachingStyle
          : 'friendly';
      const targetGoal = String(body.targetGoal || '').trim().slice(0, 120);
      const customInstructions = String(body.customInstructions || '').trim().slice(0, 600);
      const personalizeWithProgress = body.personalizeWithProgress !== false;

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
        return jsonResponse({ error: 'Gagal menyimpan profil AI Agent ke database.' }, 500);
      }

      return jsonResponse({
        ok: true,
        agentProfile: {
          mentorName,
          coachingStyle,
          targetGoal,
          customInstructions,
          personalizeWithProgress,
        },
      });
    }

    // -----------------------------------------------------------------------
    // 3. link-credential (Tambah kunci ke Pool Multi-Key terenkripsi AES-256-GCM)
    // -----------------------------------------------------------------------
    if (action === 'link-credential') {
      const rawKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
      const replaceAll = body.replaceAll === true;

      if (rawKey.length < 20 || rawKey.length > 256 || !/^[\x21-\x7E]+$/.test(rawKey)) {
        return jsonResponse(
          { code: 'INVALID_KEY_FORMAT', error: 'Format Gemini API Key tidak valid. Pastikan tidak ada spasi.' },
          400
        );
      }

      const existing = await resolvePerAccountKeyPool(serviceClient, auth.user.id);
      const currentKeys: AccountKeyEntry[] = !replaceAll && existing.ok ? [...existing.keys] : [];

      if (currentKeys.some((k) => k.apiKey === rawKey)) {
        return jsonResponse(
          { code: 'DUPLICATE_KEY', error: 'Gemini API Key tersebut sudah terdaftar di pool akun Anda.' },
          409
        );
      }
      if (currentKeys.length >= MAX_ACCOUNT_API_KEYS) {
        return jsonResponse(
          { code: 'KEY_POOL_FULL', error: `Maksimal ${MAX_ACCOUNT_API_KEYS} kunci Gemini per akun.` },
          400
        );
      }

      const keyLabel =
        (typeof body.keyLabel === 'string' ? body.keyLabel.trim().slice(0, 60) : '') ||
        (currentKeys.length === 0 ? 'Kunci Utama' : `Kunci Cadangan #${currentKeys.length}`);

      // Verifikasi langsung ke Google Gemini (0 token) sebelum disimpan
      if (body.skipVerify !== true) {
        try {
          const checkRes = await fetch(`${GEMINI_API_BASE}?pageSize=1`, {
            method: 'GET',
            headers: {
              'x-goog-api-key': rawKey,
              'User-Agent': 'aistudio-build',
            },
          });
          if (!checkRes.ok && checkRes.status !== 429) {
            const errJson = (await checkRes.json().catch(() => ({}))) as { error?: { message?: string } };
            const errMsg = errJson?.error?.message || `HTTP ${checkRes.status}`;
            return jsonResponse(
              {
                code: 'KEY_VERIFICATION_FAILED',
                error:
                  checkRes.status === 400 || checkRes.status === 401 || checkRes.status === 403
                    ? 'Gemini API Key tidak valid atau belum aktif. Pastikan disalin penuh dari aistudio.google.com/apikey.'
                    : `Gagal memverifikasi kunci ke Google Gemini (${errMsg}).`,
              },
              400
            );
          }
        } catch {
          return jsonResponse(
            {
              code: 'KEY_VERIFICATION_FAILED',
              error: 'Gagal menghubungi Google Gemini untuk memverifikasi API key.',
            },
            400
          );
        }
      }

      currentKeys.push({
        id: `k_${crypto.randomUUID().slice(0, 10)}`,
        label: keyLabel,
        apiKey: rawKey,
        maskedKey: maskApiKey(rawKey),
        enabled: true,
        addedAt: new Date().toISOString(),
      });

      const saved = await saveAccountKeyPool(serviceClient, auth.user.id, currentKeys);
      if (!saved.ok) {
        return jsonResponse({ error: saved.error }, saved.status);
      }

      return jsonResponse({
        ok: true,
        isLinked: saved.activeKeyCount > 0,
        keyLabel: saved.keyLabel,
        activeKeyCount: saved.activeKeyCount,
        keys: saved.summaries,
        encrypted: true,
      });
    }

    // -----------------------------------------------------------------------
    // 3B. manage-credential (set-primary / toggle-enabled / rename / remove)
    // -----------------------------------------------------------------------
    if (action === 'manage-credential') {
      const existing = await resolvePerAccountKeyPool(serviceClient, auth.user.id);
      if (!existing.ok) {
        return jsonResponse({ error: existing.error, code: existing.code }, existing.status);
      }
      const keyId = typeof body.keyId === 'string' ? body.keyId.trim() : '';
      const operation = typeof body.operation === 'string' ? body.operation.trim() : '';
      const idx = existing.keys.findIndex((k) => k.id === keyId);
      if (idx === -1) {
        return jsonResponse({ error: 'Kunci API tidak ditemukan.' }, 404);
      }

      const nextKeys = [...existing.keys];
      if (operation === 'set-primary') {
        const [target] = nextKeys.splice(idx, 1);
        target.enabled = true;
        nextKeys.unshift(target);
      } else if (operation === 'toggle-enabled') {
        nextKeys[idx] = { ...nextKeys[idx], enabled: !nextKeys[idx].enabled };
        keyCooldownUntil.delete(keyId);
      } else if (operation === 'rename') {
        const cleanLabel = typeof body.label === 'string' ? body.label.trim().slice(0, 60) : '';
        if (!cleanLabel) return jsonResponse({ error: 'Label tidak boleh kosong.' }, 400);
        nextKeys[idx] = { ...nextKeys[idx], label: cleanLabel };
      } else if (operation === 'remove') {
        keyCooldownUntil.delete(keyId);
        nextKeys.splice(idx, 1);
      } else {
        return jsonResponse({ error: 'Operasi pengelolaan kunci tidak dikenali.' }, 400);
      }

      const saved = await saveAccountKeyPool(serviceClient, auth.user.id, nextKeys);
      if (!saved.ok) {
        return jsonResponse({ error: saved.error }, saved.status);
      }

      return jsonResponse({
        ok: true,
        isLinked: saved.activeKeyCount > 0,
        keyLabel: saved.keyLabel,
        activeKeyCount: saved.activeKeyCount,
        keys: saved.summaries,
      });
    }

    // -----------------------------------------------------------------------
    // 4. unlink-credential (hapus satu keyId atau seluruh pool)
    // -----------------------------------------------------------------------
    if (action === 'unlink-credential') {
      const keyId = typeof body.keyId === 'string' ? body.keyId.trim() : '';
      if (keyId) {
        const existing = await resolvePerAccountKeyPool(serviceClient, auth.user.id);
        if (existing.ok) {
          const remaining = existing.keys.filter((k) => k.id !== keyId);
          keyCooldownUntil.delete(keyId);
          const saved = await saveAccountKeyPool(serviceClient, auth.user.id, remaining);
          if (!saved.ok) return jsonResponse({ error: saved.error }, saved.status);
          return jsonResponse({
            ok: true,
            isLinked: saved.activeKeyCount > 0,
            keyLabel: saved.keyLabel,
            activeKeyCount: saved.activeKeyCount,
            keys: saved.summaries,
          });
        }
      }

      const { error } = await serviceClient
        .from('user_ai_credentials')
        .delete()
        .eq('user_id', auth.user.id);
      if (error && !isMissingRelationError(error)) {
        return jsonResponse({ error: 'Gagal memutus koneksi AI akun.' }, 500);
      }
      return jsonResponse({ ok: true, isLinked: false, keyLabel: '', activeKeyCount: 0, keys: [] });
    }

    // -----------------------------------------------------------------------
    // 5. admin-usage-summary (Khusus Admin)
    // -----------------------------------------------------------------------
    if (action === 'admin-usage-summary') {
      if (auth.user.role !== 'admin') {
        return jsonResponse({ error: 'Akses khusus Administrator.' }, 403);
      }
      const today = getUtcDateKey();
      const d30 = new Date();
      d30.setUTCDate(d30.getUTCDate() - 30);
      const since30d = d30.toISOString().slice(0, 10);

      const [{ data: creds, error: credErr }, { data: usageRows, error: usageErr }] = await Promise.all([
        serviceClient
          .from('user_ai_credentials')
          .select('user_id, key_label, is_active, gemini_api_key, encrypted_api_key, vault_secret_name'),
        serviceClient
          .from('user_ai_usage_daily')
          .select('user_id, usage_date, total_count, last_used_at')
          .gte('usage_date', since30d),
      ]);

      if (isMissingRelationError(credErr) || isMissingRelationError(usageErr)) {
        return jsonResponse({
          totalLinkedAccounts: 0,
          totalCallsToday: 0,
          totalCalls30d: 0,
          schemaReady: false,
          byUserId: {},
        });
      }

      const byUserId: Record<
        string,
        { isLinked: boolean; keyLabel: string; callsToday: number; calls30d: number; lastUsedAt: string | null }
      > = {};
      let totalLinkedAccounts = 0;
      for (const row of creds ?? []) {
        const linked = Boolean(
          row.is_active !== false &&
            ((typeof row.gemini_api_key === 'string' && row.gemini_api_key.trim()) ||
              (typeof row.encrypted_api_key === 'string' && row.encrypted_api_key.trim()) ||
              (typeof row.vault_secret_name === 'string' && row.vault_secret_name.trim()))
        );
        if (linked) totalLinkedAccounts += 1;
        byUserId[row.user_id] = {
          isLinked: linked,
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
        if (!byUserId[uid]) {
          byUserId[uid] = { isLinked: false, keyLabel: '', callsToday: 0, calls30d: 0, lastUsedAt: null };
        }
        byUserId[uid].calls30d += cnt;
        totalCalls30d += cnt;
        if (String(row.usage_date) === today) {
          byUserId[uid].callsToday += cnt;
          totalCallsToday += cnt;
        }
        const lastUsed = row.last_used_at ? String(row.last_used_at) : null;
        if (lastUsed && (!byUserId[uid].lastUsedAt || lastUsed > byUserId[uid].lastUsedAt!)) {
          byUserId[uid].lastUsedAt = lastUsed;
        }
      }

      return jsonResponse({
        totalLinkedAccounts,
        totalCallsToday,
        totalCalls30d,
        schemaReady: true,
        byUserId,
      });
    }

    // -----------------------------------------------------------------------
    // 6. admin-create-user (Khusus Admin — pengganti /api/admin/create-user)
    // -----------------------------------------------------------------------
    if (action === 'admin-create-user') {
      if (auth.user.role !== 'admin') {
        return jsonResponse({ error: 'Akses ditolak. Hanya Administrator yang dapat mendaftarkan akun baru.' }, 403);
      }
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const displayName = String(body.displayName || '').trim() || email.split('@')[0] || 'Pelajar';
      const role = body.role === 'admin' ? 'admin' : 'user';
      const initialLevel = Math.min(60, Math.max(1, Number(body.initialLevel) || 1));

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse({ error: 'Format alamat email tidak valid.' }, 400);
      }
      if (password.length < 6) {
        return jsonResponse({ error: 'Kata sandi minimal 6 karakter.' }, 400);
      }

      const { data: created, error: createErr } = await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: displayName },
      });
      if (createErr || !created?.user) {
        return jsonResponse({ error: createErr?.message || 'Gagal membuat akun pengguna baru.' }, 400);
      }

      const createdUserId = created.user.id;
      await serviceClient.from('profiles').upsert(
        { id: createdUserId, email, display_name: displayName, role, is_suspended: false },
        { onConflict: 'id' }
      );
      if (initialLevel > 1) {
        await serviceClient
          .from('user_srs_state')
          .upsert({ user_id: createdUserId, current_level: initialLevel }, { onConflict: 'user_id' });
      }

      return jsonResponse(
        {
          ok: true,
          emailConfirmed: true,
          user: { id: createdUserId, email, displayName, role, currentLevel: initialLevel },
          message: `Akun ${displayName} (${email}) berhasil didaftarkan dan langsung aktif untuk login.`,
        },
        201
      );
    }

    // -----------------------------------------------------------------------
    // Action AI Interaktif — Wajib Pool Kunci Gemini Milik Akun Sendiri
    // -----------------------------------------------------------------------
    const cred = await resolvePerAccountKeyPool(serviceClient, auth.user.id);
    if (!cred.ok) {
      return jsonResponse({ error: cred.error, code: cred.code }, cred.status);
    }

    const savedProfile = await fetchAgentProfile(serviceClient, auth.user.id);
    const learnerContext = {
      ...(typeof body.learnerContext === 'object' && body.learnerContext ? (body.learnerContext as Record<string, unknown>) : {}),
      ...(savedProfile
        ? {
            mentorName: (body.learnerContext as Record<string, unknown> | undefined)?.mentorName || savedProfile.mentorName,
            coachingStyle:
              (body.learnerContext as Record<string, unknown> | undefined)?.coachingStyle || savedProfile.coachingStyle,
            targetGoal: (body.learnerContext as Record<string, unknown> | undefined)?.targetGoal || savedProfile.targetGoal,
            customInstructions:
              (body.learnerContext as Record<string, unknown> | undefined)?.customInstructions ||
              savedProfile.customInstructions,
          }
        : {}),
    };

    // -----------------------------------------------------------------------
    // 7. tutor
    // -----------------------------------------------------------------------
    if (action === 'tutor') {
      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (messages.length === 0) {
        return jsonResponse({ error: 'Pesan tidak boleh kosong.' }, 400);
      }
      const language = String(body.language || 'all');
      const examTarget = body.examTarget ? String(body.examTarget) : '';
      const evaluationContext = body.evaluationContext ? String(body.evaluationContext) : '';

      const langLabel =
        language === 'ja'
          ? 'Bahasa Jepang (JLPT N5–N1)'
          : language === 'en'
          ? 'Bahasa Inggris (TOEFL iBT, IELTS, TOEIC)'
          : language === 'ar'
          ? 'Bahasa Arab (TOAFL, Nahwu & Sharaf)'
          : language === 'ko'
          ? 'Bahasa Korea (TOPIK I & II, Hangul, 어휘/문법, 쓰기)'
          : 'Bahasa Jepang, Inggris, Arab, dan Korea';

      const systemText = [
        `Anda adalah "${learnerContext.mentorName || 'Tutor AI Pribadi'}", mentor bahasa ahli untuk pelajar Indonesia yang sedang belajar ${langLabel}${examTarget ? ` dengan fokus ${examTarget}` : ''}.`,
        'WAJIB menjawab dalam Bahasa Indonesia yang jelas, ramah, terstruktur, dan mudah dipahami.',
        'Sertakan romaji/furigana untuk contoh Jepang, harakat untuk contoh Arab, romanisasi Hangul untuk contoh Korea, serta terjemahan Bahasa Indonesia.',
        formatLearnerContextPrompt(learnerContext),
        evaluationContext ? `\n\nKONTEKS HASIL EVALUASI:\n${evaluationContext.slice(0, 3500)}` : '',
      ].join('');

      const contents = messages.slice(-14).map((m: { role?: string; content?: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '').slice(0, 4000) }],
      }));

      const {
        result: { text },
        usedKeyLabel,
      } = await executeWithKeyPoolFailover(cred.keys, (apiKey) =>
        callGeminiWithFallback(apiKey, {
          systemInstruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig: { temperature: 0.7 },
        })
      );

      const usageToday = await recordUsage(serviceClient, auth.user.id, 'tutor');
      return jsonResponse({
        reply: text || 'Maaf, tutor belum bisa memberikan jawaban.',
        usedKeyLabel,
        usageToday,
      });
    }

    // -----------------------------------------------------------------------
    // 8. evaluate-writing
    // -----------------------------------------------------------------------
    if (action === 'evaluate-writing') {
      const userEssay = String(body.userEssay || '').trim();
      if (userEssay.length < 10) {
        return jsonResponse({ error: 'Tulisan terlalu singkat. Tulis minimal beberapa kalimat terlebih dahulu.' }, 400);
      }
      const language = String(body.language || 'en');
      const examTrack = String(body.examTrack || 'ielts');
      const taskTitle = String(body.taskTitle || '');
      const promptBody = String(body.promptBody || '');
      const readingExcerpt = body.readingExcerpt ? String(body.readingExcerpt) : '';
      const rubricCriteria = Array.isArray(body.rubricCriteria) ? body.rubricCriteria : [];

      const scaleInfo =
        examTrack === 'ielts'
          ? 'Gunakan skala IELTS Band 0.0–9.0 (maxScore: 9, kelipatan 0.5).'
          : examTrack === 'toefl' || examTrack === 'toefl-ibt'
          ? 'Gunakan skala TOEFL iBT Writing 0–30 (maxScore: 30, bilangan bulat).'
          : 'Gunakan skala 0–100 (maxScore: 100).';

      const rubricDesc = rubricCriteria
        .map((c: { id?: string; name?: string; description?: string }) => `- ${c.id} (${c.name}): ${c.description}`)
        .join('\n');

      const promptText = [
        `Evaluasi tulisan (${language.toUpperCase()} · ${examTrack.toUpperCase()}) berikut secara objektif.`,
        scaleInfo,
        `Judul Tugas: ${taskTitle}`,
        `Instruksi Soal: ${promptBody}`,
        readingExcerpt ? `Teks Bacaan:\n${readingExcerpt}` : '',
        rubricDesc ? `Rubrik:\n${rubricDesc}` : '',
        `TULISAN PELAJAR:\n"""\n${userEssay.slice(0, 6000)}\n"""`,
        'SEMUA komentar, ringkasan, kekuatan, saran, alasan koreksi, dan tips WAJIB dalam Bahasa Indonesia.',
        'Kembalikan HANYA JSON valid dengan struktur: { "overallScore": number, "maxScore": number, "scoreLabel": string, "summaryId": string, "progressComparisonId": string, "criteriaFeedback": [{ "criterionId": string, "criterionName": string, "score": number, "commentId": string }], "strengthsId": string[], "improvementsId": string[], "corrections": [{ "original": string, "corrected": string, "reasonId": string }], "improvedSample": string, "examTipsId": string }.',
        formatLearnerContextPrompt(learnerContext),
      ]
        .filter(Boolean)
        .join('\n\n');

      const {
        result: { text },
      } = await executeWithKeyPoolFailover(cred.keys, (apiKey) =>
        callGeminiWithFallback(apiKey, {
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json',
          },
        })
      );

      const parsed = parseJsonSafe<Record<string, unknown>>(text);
      const usageToday = await recordUsage(serviceClient, auth.user.id, 'writing');
      return jsonResponse({ ...parsed, usageToday });
    }

    // -----------------------------------------------------------------------
    // 9. evaluate-speaking
    // -----------------------------------------------------------------------
    if (action === 'evaluate-speaking') {
      const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const audioMimeType = typeof body.audioMimeType === 'string' ? body.audioMimeType.trim() : 'audio/webm';
      const transcriptText = typeof body.transcriptText === 'string' ? body.transcriptText.trim() : '';

      if (!audioBase64 && transcriptText.length < 5) {
        return jsonResponse({ error: 'Rekam suara atau ketik jawaban speaking terlebih dahulu.' }, 400);
      }

      const language = String(body.language || 'en');
      const examTrack = String(body.examTrack || 'ielts');
      const taskTitle = String(body.taskTitle || '');
      const promptBody = String(body.promptBody || '');
      const rubricCriteria = Array.isArray(body.rubricCriteria) ? body.rubricCriteria : [];
      const rubricDesc = rubricCriteria
        .map((c: { id?: string; name?: string; description?: string }) => `- ${c.id} (${c.name}): ${c.description}`)
        .join('\n');

      const speakScaleInfo =
        examTrack === 'ielts'
          ? 'Gunakan skala IELTS Speaking Band 0.0–9.0 (maxScore: 9, kelipatan 0.5).'
          : examTrack === 'toefl' || examTrack === 'toefl-ibt'
          ? 'Gunakan skala TOEFL iBT Speaking 0–30 (maxScore: 30, bilangan bulat).'
          : 'Gunakan skala 0–100 (maxScore: 100).';

      const parts: Record<string, unknown>[] = [];
      if (audioBase64) {
        const pureBase64 = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
        parts.push({
          inlineData: {
            mimeType: audioMimeType || 'audio/webm',
            data: pureBase64,
          },
        });
      }

      const instruction = [
        `Evaluasi jawaban Speaking (${language.toUpperCase()} · ${examTrack.toUpperCase()}).`,
        speakScaleInfo,
        `Judul Tugas: ${taskTitle}`,
        `Prompt: ${promptBody}`,
        rubricDesc ? `Rubrik:\n${rubricDesc}` : '',
        transcriptText ? `Transkrip tambahan: "${transcriptText.slice(0, 4000)}"` : '',
        'SEMUA ringkasan, komentar, catatan pelafalan, alasan koreksi, dan tips WAJIB dalam Bahasa Indonesia.',
        'Kembalikan HANYA JSON valid dengan struktur: { "transcript": string, "overallScore": number, "maxScore": number, "scoreLabel": string, "summaryId": string, "progressComparisonId": string, "criteriaFeedback": [{ "criterionId": string, "criterionName": string, "score": number, "commentId": string }], "pronunciationAndFluencyId": string[], "grammarAndVocabFixes": [{ "original": string, "corrected": string, "reasonId": string }], "naturalPhrasingSample": string, "confidenceTipId": string }.',
        formatLearnerContextPrompt(learnerContext),
      ]
        .filter(Boolean)
        .join('\n\n');

      parts.push({ text: instruction });

      const {
        result: { text },
      } = await executeWithKeyPoolFailover(cred.keys, (apiKey) =>
        callGeminiWithFallback(apiKey, {
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json',
          },
        })
      );

      const parsed = parseJsonSafe<Record<string, unknown>>(text);
      const usageToday = await recordUsage(serviceClient, auth.user.id, 'speaking');
      return jsonResponse({ ...parsed, usageToday });
    }

    // -----------------------------------------------------------------------
    // 10. explain
    // -----------------------------------------------------------------------
    if (action === 'explain') {
      const content = String(body.content || '').trim();
      if (!content) {
        return jsonResponse({ error: 'Konten soal atau teks kosong.' }, 400);
      }
      const language = String(body.language || 'ja');
      const contextType = String(body.contextType || 'Materi Bahasa');
      const choices = Array.isArray(body.choices) ? body.choices : [];
      const correctAnswer = body.correctAnswer ? String(body.correctAnswer) : '';
      const userAnswer = body.userAnswer ? String(body.userAnswer) : '';
      const existingNote = body.existingNote ? String(body.existingNote) : '';

      const promptText = [
        `Kamu adalah Tutor Bahasa senior untuk pelajar Indonesia. Terjemahkan dan jelaskan soal/materi ${language.toUpperCase()} (${contextType}) berikut dalam Bahasa Indonesia yang akurat, jernih, dan langsung menjawab inti soal.`,
        'ATURAN WAJIB:\n1. "translationId": WAJIB menerjemahkan kalimat/wacana bahasa target yang sebenarnya ke Bahasa Indonesia (jika berbentuk rumpang atau susun kata ★, tuliskan kalimat lengkap dengan jawaban benar lalu terjemahannya). JANGAN hanya menyalin rumus atau deskripsi pola!\n2. "explanationId": Jelaskan secara spesifik mengapa jawaban benar adalah satu-satunya pilihan yang tepat untuk soal ini, dan jika jawaban pelajar berbeda, jelaskan singkat mengapa pilihan pelajar kurang tepat.\n3. "keyPointsId": 2-3 poin ringkas kosakata/tata bahasa kunci di soal ini.\n4. "examTipId": 1 tips taktis singkat untuk ujian.',
        `Teks/Soal:\n${content.slice(0, 4000)}`,
        choices.length > 0 ? `Pilihan:\n${choices.map((c, i) => `${i + 1}. ${c}`).join('\n')}` : '',
        correctAnswer ? `Jawaban benar: ${correctAnswer}` : '',
        userAnswer ? `Jawaban pelajar: ${userAnswer}` : '',
        existingNote ? `Konteks topik & catatan singkat: ${existingNote}` : '',
        'Kembalikan HANYA JSON valid: { "translationId": string, "explanationId": string, "keyPointsId": string[], "examTipId": string }.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const {
        result: { text },
      } = await executeWithKeyPoolFailover(cred.keys, (apiKey) =>
        callGeminiWithFallback(apiKey, {
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: {
            thinkingConfig: { thinkingLevel: 'LOW' },
            responseMimeType: 'application/json',
          },
        })
      );

      const parsed = parseJsonSafe<Record<string, unknown>>(text);
      const usageToday = await recordUsage(serviceClient, auth.user.id, 'explain');
      return jsonResponse({ ...parsed, usageToday });
    }

    // -----------------------------------------------------------------------
    // 11. translate-batch (Terjemahan Batch Bahasa Indonesia untuk Materi JLPT)
    // -----------------------------------------------------------------------
    if (action === 'translate-batch') {
      const rawEntries = Array.isArray(body.entries) ? body.entries : [];
      if (rawEntries.length === 0) {
        return jsonResponse({ translations: {} });
      }
      const cleaned = rawEntries
        .slice(0, 60)
        .map((e: { text?: unknown; hint?: unknown }) => ({
          text: String(e?.text || '').trim().slice(0, 600),
          hint: e?.hint ? String(e.hint).trim().slice(0, 80) : '',
        }))
        .filter((e) => e.text.length > 0);

      if (cleaned.length === 0) {
        return jsonResponse({ translations: {} });
      }

      const lines = cleaned
        .map((m, idx) => `[${idx}]${m.hint ? ` (${m.hint})` : ''}: ${m.text}`)
        .join('\n');

      const promptText = `Terjemahkan daftar arti kosakata, radikal, kanji, penjelasan tata bahasa, atau kalimat bahasa Inggris berikut ke dalam BAHASA INDONESIA yang alami, akurat, dan tepat konteks untuk pelajar Bahasa Jepang / JLPT di Indonesia.

ATURAN:
1. Jika input berupa arti singkat radikal/kanji/kosakata (1–5 kata), berikan padanan Bahasa Indonesia yang ringkas, tepat konteks, dan alami dalam Title Case (mis. "Mountain" -> "Gunung", "To Enter" -> "Masuk", "Rice Paddy" -> "Sawah", "Down-train" -> "Kereta Arah Luar Kota / Turunan"). Hindari terjemahan kaku atau terlalu literal.
2. Jika input berupa kalimat lengkap atau penjelasan tata bahasa, terjemahkan utuh dengan Bahasa Indonesia yang luwes dan mudah dipahami.
3. Pertahankan teks Jepang (kanji/kana) apa adanya bila ada di dalam kalimat.
4. Kembalikan HANYA JSON valid: { "items": [{ "idx": number, "id": string }] } sebanyak jumlah input.

DAFTAR INPUT:
${lines}`;

      const {
        result: { text },
      } = await executeWithKeyPoolFailover(cred.keys, (apiKey) =>
        callGeminiWithFallback(
          apiKey,
          {
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            generationConfig: {
              responseMimeType: 'application/json',
            },
          },
          ['gemini-3.1-flash-lite', 'gemini-4-hydrogen']
        )
      );

      const parsed = parseJsonSafe<{ items?: { idx?: number; id?: string }[] }>(text);
      const translations: Record<string, string> = {};
      for (const row of parsed.items ?? []) {
        const idx = typeof row.idx === 'number' ? row.idx : Number(row.idx);
        const target = Number.isInteger(idx) ? cleaned[idx] : undefined;
        const translated = String(row.id || '').trim();
        if (target && translated) {
          translations[target.text] = translated;
        }
      }
      return jsonResponse({ translations });
    }

    // -----------------------------------------------------------------------
    // 12. enrich-vocab (Arti Bahasa Indonesia Akurat + 3 Contoh Kalimat Alami)
    // -----------------------------------------------------------------------
    if (action === 'enrich-vocab') {
      const rawItems = Array.isArray(body.items) ? body.items : [];
      if (rawItems.length === 0) {
        return jsonResponse({ enriched: {} });
      }

      const cleaned = rawItems
        .slice(0, 12)
        .map((it: { id?: unknown; characters?: unknown; reading?: unknown; partOfSpeech?: unknown; rawMeaning?: unknown }) => ({
          id: String(it?.id || '').trim().slice(0, 64),
          characters: String(it?.characters || '').trim().slice(0, 40),
          reading: String(it?.reading || '').trim().slice(0, 60),
          partOfSpeech: String(it?.partOfSpeech || '').trim().slice(0, 50),
          rawMeaning: String(it?.rawMeaning || '').trim().slice(0, 120),
        }))
        .filter((it) => it.id && it.characters);

      if (cleaned.length === 0) {
        return jsonResponse({ enriched: {} });
      }

      const inputLines = cleaned
        .map(
          (m) =>
            `- id="${m.id}" | kata="${m.characters}" | bacaan="${m.reading || '-'}" | kelas="${m.partOfSpeech || '-'}" | referensi="${m.rawMeaning || '-'}"`
        )
        .join('\n');

      const promptText = `Anda adalah leksikografer kamus Jepang–Indonesia profesional untuk pelajar JLPT di Indonesia.
Untuk setiap kosakata Bahasa Jepang di bawah ini, berikan:
1. "meaningId": Arti Bahasa Indonesia yang PALING TEPAT, alami, dan sesuai kata Jepang, bacaan, dan kelas katanya (singkat 1–4 kata, Title Case, mis. "Pintu Masuk", "Kereta Arah Luar Kota", "Mengerahkan Tenaga"). Jangan menerjemahkan secara literal atau kaku.
2. "synonymsId": 1–4 sinonim Bahasa Indonesia yang alami dan sah untuk jawaban kuis (huruf kecil, tanpa bahasa Inggris).
3. "sentences": TEPAT 3 contoh kalimat Bahasa Jepang yang beragam konteks (mis. sopan sehari-hari, percakapan alami, dan konteks praktis/kerja/sekolah):
   - "jp": Kalimat Jepang alami yang WAJIB menggunakan kata tersebut (atau konjugasi alaminya) dengan makna yang 100% sesuai "meaningId" dan kelas katanya.
   - "reading": Bacaan lengkap seluruh kalimat dalam hiragana/katakana (TANPA kanji sama sekali), konsisten dengan bacaan kosakata target.
   - "id": Terjemahan Bahasa Indonesia yang akurat, luwes, dan jelas memperlihatkan makna "meaningId".

Kembalikan HANYA JSON valid dengan struktur:
{ "items": [{ "id": string, "meaningId": string, "synonymsId": string[], "sentences": [{ "jp": string, "reading": string, "id": string }] }] }

DAFTAR KOSAKATA:
${inputLines}`;

      const {
        result: { text },
      } = await executeWithKeyPoolFailover(cred.keys, (apiKey) =>
        callGeminiWithFallback(
          apiKey,
          {
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            generationConfig: {
              responseMimeType: 'application/json',
            },
          },
          ['gemini-3.1-flash-lite', 'gemini-4-hydrogen']
        )
      );

      const parsed = parseJsonSafe<{
        items?: {
          id?: string;
          meaningId?: string;
          synonymsId?: string[];
          sentences?: { jp?: string; reading?: string; id?: string }[];
        }[];
      }>(text);

      const validIds = new Set(cleaned.map((m) => m.id));
      const enriched: Record<
        string,
        { meaningId: string; synonymsId: string[]; sentences: { jp: string; reading: string; id: string }[] }
      > = {};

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
        enriched[id] = { meaningId, synonymsId, sentences };
      }

      return jsonResponse({ enriched });
    }

    // -----------------------------------------------------------------------
    // 13. generate-questions (Soal Segar Adaptif & Drilling Bank AI Pribadi)
    // -----------------------------------------------------------------------
    if (action === 'generate-questions') {
      const mode = body.mode === 'adaptive-pack' ? 'adaptive-pack' : 'drilling-batch';
      const rawLang = String(body.language || 'ja');
      const safeLang: 'ja' | 'en' | 'ar' | 'ko' =
        rawLang === 'en' || rawLang === 'ar' || rawLang === 'ko' ? rawLang : 'ja';
      const variantId = String(
        body.variantId ||
          (safeLang === 'ja'
            ? 'jlpt-n5'
            : safeLang === 'ar'
            ? 'toafl'
            : safeLang === 'ko'
            ? 'topik-1'
            : 'toefl-itp')
      );
      const subTypeId = String(body.subTypeId || '').trim();
      const subTypeLabel = String(body.subTypeLabel || '').trim();
      const sectionId = String(body.sectionId || '').trim();
      const topicContext = String(body.topicContext || '').trim().slice(0, 1600);
      const drillTopicKey = String(body.drillTopicKey || '').trim().slice(0, 140) || undefined;
      const rawStrictFormat = String(body.strictFormat || '').trim().toLowerCase();
      const validStrictFormats = new Set([
        'fill-blank',
        'underlined',
        'error-id',
        'star-order',
        'comprehension',
        'listening',
      ]);
      const strictFormat = validStrictFormats.has(rawStrictFormat) ? rawStrictFormat : undefined;
      const refExample =
        body.blueprintExample &&
        typeof body.blueprintExample === 'object' &&
        typeof (body.blueprintExample as { prompt?: unknown }).prompt === 'string'
          ? (body.blueprintExample as {
              prompt: string;
              promptSub?: string;
              passageText?: string;
              dialogueLines?: { speaker: string; role: string; text: string }[];
              choices?: string[];
              correctAnswer?: string;
            })
          : null;
      const includeListening = body.includeListening !== false;
      const targetCount = Math.max(
        1,
        Math.min(16, Number(body.count) || (mode === 'adaptive-pack' ? 15 : 8))
      );
      const requestCount = Math.min(15, targetCount <= 5 ? targetCount + 1 : targetCount);
      const avoidPrompts = Array.isArray(body.avoidPrompts) ? body.avoidPrompts : [];
      const topicBlock = topicContext
        ? `\nFOKUS MATERI / KAIDAH WAJIB (SELURUH soal WAJIB menguji kaidah/pola/topik spesifik ini — JANGAN melenceng ke topik lain):\n${topicContext}\n`
        : '';
      const blueprintBlock =
        refExample && refExample.prompt.trim()
          ? `\nCONTOH FORMAT RUJUKAN ASLI MATERI (WAJIB TIRU PERSIS 1:1 STRUKTUR, MARKUP <u>/BLANK/★/(A)-(D), DAN GAYA OPSINYA — BUAT KALIMAT BARU, JANGAN MENYALIN KALIMAT CONTOH):\n${
              refExample.passageText
                ? `- Contoh Wacana: ${String(refExample.passageText).slice(0, 420)}\n`
                : ''
            }${
              Array.isArray(refExample.dialogueLines) && refExample.dialogueLines.length > 0
                ? `- Contoh Dialog:\n${refExample.dialogueLines
                    .slice(0, 5)
                    .map((l) => `  ${l.speaker}: ${l.text}`)
                    .join('\n')}\n`
                : ''
            }- Contoh Soal: ${String(refExample.prompt).slice(0, 380)}\n${
              refExample.promptSub
                ? `- Contoh Instruksi: ${String(refExample.promptSub).slice(0, 200)}\n`
                : ''
            }${
              Array.isArray(refExample.choices) && refExample.choices.length > 0
                ? `- Contoh Pilihan: ${refExample.choices.slice(0, 4).join(' | ')}\n`
                : ''
            }${
              refExample.correctAnswer
                ? `- Contoh Jawaban Benar: ${String(refExample.correctAnswer).slice(0, 120)}\n`
                : ''
            }`
          : '';

      const stLow = subTypeId.toLowerCase();
      const secLow = sectionId.toLowerCase();
      type EdgeRule = {
        instruction: string;
        requireBlank?: boolean;
        requireUnderline?: boolean;
        requireStar?: boolean;
        requireErrorMarkers?: boolean;
        requirePassage?: boolean;
        requireListening?: boolean;
        forbidStar?: boolean;
        kanjiReadingMode?: boolean;
        kanjiWritingMode?: boolean;
      };
      const resolveEdgeRule = (): EdgeRule | null => {
        if (stLow === 'moji-kanji-read') {
          return {
            requireUnderline: true,
            forbidStar: true,
            kanjiReadingMode: true,
            instruction:
              'TIPE WAJIB: JLPT Cara Baca Kanji (漢字読み). Buat kalimat Jepang alami dengan TEPAT 1 kata kanji dibungkus <u>...</u>. promptSub: "Pilihlah cara baca kanji yang digarisbawahi." correctAnswer & 3 distractors WAJIB seluruhnya HIRAGANA. DILARANG membuat soal rumpang atau susun kata ★.',
          };
        }
        if (stLow === 'moji-kanji-write') {
          return {
            requireUnderline: true,
            forbidStar: true,
            kanjiWritingMode: true,
            instruction:
              'TIPE WAJIB: JLPT Penulisan Kanji (表記). Buat kalimat Jepang alami dengan TEPAT 1 kata hiragana dibungkus <u>...</u>. promptSub: "Pilihlah penulisan kanji yang tepat untuk kata yang digarisbawahi." correctAnswer & 3 distractors berupa penulisan kanji/kana Jepang. DILARANG membuat soal susun kata ★.',
          };
        }
        if (stLow === 'moji-synonym') {
          return {
            requireUnderline: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: JLPT Sinonim & Makna (言い換え類義). Buat kalimat Jepang alami dengan 1 kata/frasa dibungkus <u>...</u>. DILARANG membuat soal susun kata ★.',
          };
        }
        if (stLow === 'moji-context') {
          return {
            requireBlank: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: JLPT Kosakata Kontekstual (文脈規定). Gunakan TEPAT 1 rumpang （　　　） untuk kosakata. DILARANG membuat soal susun kata ★.',
          };
        }
        if (stLow === 'bunpou-star') {
          return {
            requireStar: true,
            instruction:
              'TIPE WAJIB: JLPT Susun Kalimat ★ (文の組み立て). Wajib gunakan TEPAT 4 slot kosong dengan 1 tanda ★. WAJIB isi "starOrderedParts" dengan TEPAT 4 potongan frasa UNIK dalam URUTAN BENAR [slot1, slot2, slot3, slot4] dan "starSlotIndex" (0..3) posisi ★. TIDAK BOLEH ada potongan di starOrderedParts yang sudah muncul di luar 4 slot! "correctAnswer" WAJIB persis sama dengan starOrderedParts[starSlotIndex].',
          };
        }
        if (stLow === 'bunpou-sentence' || stLow === 'bunpou-form') {
          return {
            requireBlank: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: JLPT Tata Bahasa Kalimat (文の文法 — Isian Rumpang). Buat kalimat Jepang alami dengan TEPAT 1 rumpang （　　　） yang menguji partikel/konjugasi/pola tata bahasa target. DILARANG KERAS membuat soal susun kata ★!',
          };
        }
        if (stLow === 'bunpou-passage') {
          return {
            requireBlank: true,
            requirePassage: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: JLPT Tata Bahasa Wacana (文章の文法). Isi passageText paragraf Jepang pendek (2-4 kalimat) dengan rumpang （　　　）. DILARANG membuat soal susun kata ★.',
          };
        }
        if (stLow === 'written-expression' || stLow === 'error-identification' || stLow === 'toafl-error-id') {
          return {
            requireErrorMarkers: true,
            forbidStar: true,
            instruction:
              safeLang === 'ar' || stLow === 'toafl-error-id'
                ? 'TIPE WAJIB: TOAFL Tahlil al-Khatha\' (Error Identification Bahasa Arab Fusha berharakat). Tulis 1 kalimat Arab Fusha berharakat penuh dengan TEPAT 4 segmen bergaris bawah bertanda (A), (B), (C), (D): <u>...</u> (A) ... <u>...</u> (D). WAJIB sengaja sisipkan TEPAT 1 kesalahan nahwu/sharf NYATA pada 1 segmen (3 segmen lain 100% benar — DILARANG kalimat yang 4 bagiannya benar semua!). Isi "completedSentence" dengan versi kalimat yang SUDAH DIBETULKAN. promptSub WAJIB meminta mencari bagian yang SALAH. Isi "choices" persis 4 item berurutan ["(A) ...", "(B) ...", "(C) ...", "(D) ..."] dan "correctAnswer" persis sama dengan 1 item yang SALAH.'
                : 'TIPE WAJIB: TOEFL ITP Written Expression (Error Identification). Tulis 1 kalimat Inggris akademik dengan TEPAT 4 segmen bergaris bawah: <u>...</u> (A) ... <u>...</u> (B) ... <u>...</u> (C) ... <u>...</u> (D). WAJIB sengaja sisipkan TEPAT 1 kesalahan tata bahasa NYATA pada 1 segmen (3 segmen lain 100% benar — DILARANG membuat kalimat yang 4 bagiannya benar semua!). Isi "completedSentence" dengan versi kalimat yang SUDAH DIBETULKAN. promptSub WAJIB meminta mencari bagian yang SALAH (bukan melengkapi kalimat). Isi "choices" persis 4 item berurutan ["(A) ...", "(B) ...", "(C) ...", "(D) ..."] dan "correctAnswer" persis sama dengan item yang SALAH.',
          };
        }
        if (stLow === 'structure-completion' || stLow === 'grammar-completion' || stLow === 'toeic-part5') {
          return {
            requireBlank: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: Melengkapi Kalimat Grammar Bahasa Inggris (Fill-in-the-Blank). Tulis 1 kalimat Inggris autentik dengan TEPAT 1 rumpang ______. Hanya correctAnswer yang 100% gramatikal.',
          };
        }
        if (stLow === 'toeic-part6') {
          return {
            requireBlank: true,
            requirePassage: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: TOEIC Part 6 (Text Completion). Isi passageText memo/email bisnis singkat dengan rumpang ______.',
          };
        }
        if (stLow === 'toafl-ikmal' || stLow === 'tarakib-nahwu' || stLow === 'tarakib-sharf' || stLow === 'mufradat-context') {
          return {
            requireBlank: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: TOAFL Tarakib / Ikmal al-Jumlah (Bahasa Arab Fusha BERHARAKAT LENGKAP). Tulis 1 kalimat Arab Fusha berharakat penuh dengan TEPAT 1 rumpang ______. correctAnswer & 3 distractors WAJIB berharakat lengkap agar perbedaan i\'rab/sharf jelas.',
          };
        }
        if (stLow === 'topik1-r-cloze' || stLow === 'topik2-r-grammar' || stLow === 'topik-vocab-grammar') {
          return {
            requireBlank: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: TOPIK Kosakata & Tata Bahasa Korea (빈칸 채우기 / 문법). Tulis kalimat Hangul alami dengan TEPAT 1 rumpang （　　　）. Hanya correctAnswer yang benar secara tata bahasa/nuansa Korea.',
          };
        }
        if (
          stLow.startsWith('choukai') ||
          stLow.includes('listen') ||
          stLow.startsWith('toeic-part1') ||
          stLow.startsWith('toeic-part2') ||
          stLow.startsWith('toeic-part3') ||
          stLow.startsWith('toeic-part4') ||
          stLow.startsWith('toafl-hiwar') ||
          stLow.startsWith('toafl-muhadharah') ||
          stLow.startsWith('topik1-l-') ||
          stLow.startsWith('topik2-l-') ||
          stLow.includes('istima')
        ) {
          return {
            requireListening: true,
            forbidStar: true,
            instruction:
              'TIPE WAJIB: Listening / Menyimak (isListening: true). WAJIB isi dialogueLines 3-5 baris percakapan alami bahasa target dan prompt pertanyaan yang 100% terjawab oleh dialogueLines.',
          };
        }
        if (
          stLow.startsWith('dokkai') ||
          stLow.includes('reading') ||
          stLow.startsWith('toeic-part7') ||
          stLow.startsWith('topik1-r-detail') ||
          stLow.startsWith('topik2-r-main')
        ) {
          const isVocabRef = stLow.includes('vocab') || stLow.includes('ref');
          return {
            requirePassage: true,
            requireUnderline: isVocabRef,
            forbidStar: true,
            instruction: isVocabRef
              ? 'TIPE WAJIB: Reading Vocabulary/Reference. Isi passageText 3-4 kalimat bahasa target dan bungkus kata yang ditanyakan dengan <u>...</u> di passageText.'
              : 'TIPE WAJIB: Reading Comprehension. Isi passageText 3-4 kalimat autentik bahasa target dan prompt pertanyaan pemahaman yang terjawab 100% oleh passageText.',
          };
        }
        if (secLow && /choukai|chokai|listen|istima|masmu/i.test(secLow)) {
          return {
            requireListening: true,
            forbidStar: true,
            instruction:
              'SEKSI WAJIB: Listening (isListening: true). WAJIB isi dialogueLines 3-5 baris percakapan alami.',
          };
        }
        if (secLow && /structure|tarakib/i.test(secLow)) {
          return {
            forbidStar: true,
            instruction:
              'SEKSI WAJIB: Tata Bahasa / Structure / Tarakib. Gunakan format fill-blank (______) atau Error Identification (A)-(D).',
          };
        }
        return null;
      };

      const baseEdgeRule = resolveEdgeRule();
      const subtypeRule: EdgeRule | null = strictFormat
        ? {
            instruction: baseEdgeRule?.instruction || '',
            requireBlank: strictFormat === 'fill-blank',
            requireUnderline:
              strictFormat === 'underlined' ||
              (strictFormat === 'comprehension' && Boolean(baseEdgeRule?.requireUnderline)),
            requireStar: strictFormat === 'star-order',
            requireErrorMarkers: strictFormat === 'error-id',
            requirePassage:
              strictFormat === 'comprehension' ||
              (strictFormat === 'fill-blank' && Boolean(baseEdgeRule?.requirePassage)),
            requireListening: strictFormat === 'listening',
            forbidStar: strictFormat !== 'star-order',
            kanjiReadingMode: strictFormat === 'underlined' ? baseEdgeRule?.kanjiReadingMode : false,
            kanjiWritingMode: strictFormat === 'underlined' ? baseEdgeRule?.kanjiWritingMode : false,
          }
        : baseEdgeRule;
      const strictFormatLock = strictFormat
        ? `\nKUNCI FORMAT WAJIB: questionFormat untuk SEMUA soal WAJIB "${strictFormat}".\n`
        : '';
      const subtypeBlock = subtypeRule?.instruction
        ? `\nATURAN TIPE SOAL KETAT (WAJIB DIPATUHI 100% UNTUK SEMUA SOAL):\n${subtypeRule.instruction}\n`
        : '\nCATATAN FORMAT: Untuk tata bahasa biasa gunakan isian rumpang （　　　） / ______ atau garis bawah <u>...</u>. HANYA buat soal susun kata ★ jika tipe soal secara eksplisit meminta bunpou-star.\n';

      const langSpec =
        safeLang === 'ja'
          ? `BAHASA JEPANG — STANDAR RESMI JLPT N5–N1:
- difficultyRank 1 = JLPT N5 (variantId: "jlpt-n5", difficultyTier: "N5")
- difficultyRank 2 = JLPT N4 (variantId: "jlpt-n4", difficultyTier: "N4")
- difficultyRank 3 = JLPT N3 (variantId: "jlpt-n3", difficultyTier: "N3")
- difficultyRank 4 = JLPT N2 (variantId: "jlpt-n2", difficultyTier: "N2")
- difficultyRank 5 = JLPT N1 (variantId: "jlpt-n1", difficultyTier: "N1")
- Pastikan kanji, kosakata, dan pola tata bahasa 100% sesuai level target. Gunakan （　　　） untuk rumpang dan <u>...</u> untuk kata yang digarisbawahi.`
          : safeLang === 'en'
          ? `BAHASA INGGRIS — STANDAR RESMI CEFR A1–C1 & ${variantId.toUpperCase()}:
- difficultyRank 1 = A1 ("A1"), 2 = A2 ("A2"), 3 = B1 ("B1"), 4 = B2 ("B2"), 5 = C1 ("C1")
- Gunakan bahasa Inggris akademik/bisnis alami sesuai ujian ${variantId.toUpperCase()}. Gunakan ______ untuk rumpang dan <u>...</u> (A)..(D) untuk Error ID.`
          : safeLang === 'ko'
          ? `BAHASA KOREA — STANDAR RESMI TOPIK I (1–2급) & TOPIK II (3–6급):
- difficultyRank 1 = 1급 (topik-1), 2 = 2급 (topik-1), 3 = 3급 (topik-2), 4 = 4급 (topik-2), 5 = 5급 (topik-2)
- Gunakan Hangul alami sesuai level TOPIK target. Gunakan （　　　） untuk rumpang dan <u>...</u> untuk ungkapan bergaris bawah.`
          : `BAHASA ARAB FUSHA — STANDAR RESMI CEFR A1–C1 & TOAFL:
- difficultyRank 1 = A1 ("A1"), 2 = A2 ("A2"), 3 = B1 ("B1"), 4 = B2 ("B2"), 5 = C1 ("C1") (variantId: "toafl")
- WAJIB Bahasa Arab Fusha BERHARAKAT LENGKAP dan BENAR I'RAB-NYA baik di soal maupun semua opsi! Gunakan ______ untuk rumpang dan <u>...</u> (A)..(D) untuk Tahlil al-Khatha'.`;

      const modeInstructions =
        mode === 'adaptive-pack'
          ? `BUAT PAKET TES PENEMPATAN ADAPTIF berisi TEPAT ${requestCount} soal segar berjenjang lintas 5 tingkat kesulitan (difficultyRank 1..5).${
              includeListening
                ? ' Sertakan 3 soal Listening (questionFormat: "listening", isListening: true) tersebar di rank 1..4.'
                : ' Semua soal berbasis teks (isListening: false).'
            }`
          : `BUAT BATCH SOAL LATIHAN berisi TEPAT ${requestCount} soal segar untuk ujian "${variantId}"${
              sectionId && sectionId !== 'all' ? ` seksi "${sectionId}"` : ''
            }${
              subTypeId && subTypeId !== 'all' ? ` tipe "${subTypeLabel || subTypeId}"` : ''
            }.${
              includeListening && !subtypeRule?.forbidStar && (!subtypeRule || subtypeRule.requireListening)
                ? ' Sertakan soal Listening (isListening: true) dengan dialogueLines jika relevan.'
                : ' Semua soal berbasis teks (isListening: false, dialogueLines: []).'
            }`;

      const buildRoundPrompt = (roundReqCount: number, roundAvoid: unknown[]) => {
        const roundAvoidBlock =
          roundAvoid.length > 0
            ? `\nHINDARI mengulang kalimat/konteks berikut:\n- ${roundAvoid
                .slice(0, 18)
                .map((p: unknown) => String(p).slice(0, 90))
                .join('\n- ')}`
            : '';
        return `Kamu adalah penyusun soal ujian sertifikasi bahasa internasional senior (JLPT / TOEFL / IELTS / TOEIC / TOAFL / TOPIK) yang 100% akurat tanpa pernah salah kunci jawaban.
${modeInstructions.replace(String(requestCount), String(roundReqCount))}

${langSpec}
${strictFormatLock}${subtypeBlock}${blueprintBlock}${topicBlock}${roundAvoidBlock}

PROSEDUR VERIFIKASI WAJIB UNTUK SETIAP SOAL:
1. Tulis "completedSentence" terlebih dahulu: kalimat lengkap yang 100% gramatikal & alami dengan jawaban benar terisi.
2. Dari "completedSentence", buat "prompt" (rumpang （　　　） / ______, atau <u>...</u>, atau 4 slot ★ khusus bunpou-star, atau 4 segmen (A)-(D) khusus error-id).
3. Tentukan "correctAnswer" = SATU-SATUNYA teks jawaban yang mutlak benar.
4. Untuk format selain error-id dan star-order: isi "distractors" dengan TEPAT 3 pengecoh UNIK yang pasti salah & tidak ambigu (server akan mengacak [correctAnswer, ...distractors] secara otomatis).
5. Untuk format "error-id": "prompt" WAJIB memuat <u>...</u> (A) ... <u>...</u> (B) ... <u>...</u> (C) ... <u>...</u> (D) dengan TEPAT 1 kesalahan tata bahasa NYATA (DILARANG keempat bagian benar semua!); "completedSentence" WAJIB kalimat yang SUDAH DIBETULKAN; "promptSub" WAJIB meminta mencari bagian yang SALAH; "choices" WAJIB 4 item berurutan ["(A) ...", "(B) ...", "(C) ...", "(D) ..."]; "correctAnswer" persis sama dengan 1 item yang SALAH.
6. Untuk format "star-order" (HANYA jika bunpou-star): "starOrderedParts" WAJIB tepat 4 potongan frasa unik dalam urutan kalimat benar [slot1..slot4]; "starSlotIndex" 0..3 posisi ★; tidak ada potongan yang sudah muncul di luar 4 slot; "correctAnswer" persis sama dengan starOrderedParts[starSlotIndex].
7. "explanationId" (WAJIB Bahasa Indonesia, 2 kalimat): terjemahan kalimat lengkap + alasan mengapa "correctAnswer" benar (sebut kata/frasa aslinya, JANGAN sebut huruf/nomor pilihan seperti "pilihan A/2" kecuali error-id!).
8. "promptSub": 1 kalimat instruksi singkat Bahasa Indonesia tanpa membocorkan kata yang sudah digarisbawahi.
9. Kembalikan HANYA JSON valid:
{"questions":[{"variantId":"string","difficultyRank":1,"difficultyTier":"string","sectionId":"string","sectionTitle":"string","subTypeId":"string","subTypeLabel":"string","questionFormat":"fill-blank","isListening":false,"passageTitle":"","passageText":"","situationId":"","dialogueLines":[],"completedSentence":"...","prompt":"...","promptSub":"...","correctAnswer":"...","distractors":["d1","d2","d3"],"choices":[],"starOrderedParts":[],"starSlotIndex":0,"explanationId":"..."}]}`;
      };

      const startedAt = Date.now();
      const runEdgeRound = async (
        roundReqCount: number,
        roundAvoid: unknown[],
        roundTimeoutMs: number
      ) =>
        executeWithKeyPoolFailover(cred.keys, (apiKey) =>
          callGeminiWithFallback(
            apiKey,
            {
              contents: [{ role: 'user', parts: [{ text: buildRoundPrompt(roundReqCount, roundAvoid) }] }],
              generationConfig: {
                thinkingConfig: { thinkingLevel: 'MINIMAL' },
                responseMimeType: 'application/json',
              },
            },
            ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'],
            roundTimeoutMs
          )
        );

      const {
        result: { text },
        usedKeyLabel,
      } = await runEdgeRound(requestCount, avoidPrompts, 38_000);

      const raw = parseQuestionsJsonResilient(text);
      const rawQuestions = Array.isArray(raw?.questions) ? raw.questions : [];
      const nowStamp = Date.now();

      const validVariants = new Set([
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

      const rankToTier = (r: number) => {
        if (safeLang === 'ja') {
          return ['N5', 'N4', 'N3', 'N2', 'N1'][Math.max(0, Math.min(4, r - 1))] || 'N5';
        }
        if (safeLang === 'ko') {
          return ['1급', '2급', '3급', '4급', '5급'][Math.max(0, Math.min(4, r - 1))] || '1급';
        }
        return ['A1', 'A2', 'B1', 'B2', 'C1'][Math.max(0, Math.min(4, r - 1))] || 'B1';
      };

      const normCmp = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
      const hasBlank = (s: string) =>
        /（[\s　….]*）|\([\s　….]*\)|_{2,}|＿{2,}|\[[\s　….]*\]|【[\s　….]*】|……|——/.test(s);
      const hasUnderline = (s: string) => /<u>[\s\S]+?<\/u>/i.test(s);
      const normalizeUnderline = (s: string): string => {
        if (hasUnderline(s)) return s;
        if (/__([^_\n]{1,60})__/.test(s)) return s.replace(/__([^_\n]{1,60})__/, '<u>$1</u>');
        if (/\*\*([^*\n]{1,60})\*\*/.test(s)) return s.replace(/\*\*([^*\n]{1,60})\*\*/, '<u>$1</u>');
        if (/【([^】\n]{1,40})】/.test(s)) return s.replace(/【([^】\n]{1,40})】/, '<u>$1</u>');
        if (/「([^」\n]{1,24})」/.test(s)) return s.replace(/「([^」\n]{1,24})」/, '<u>$1</u>');
        return s;
      };
      const extractUl = (s: string) => {
        const m = s.match(/<u>([\s\S]+?)<\/u>/i);
        return m ? m[1].trim() : '';
      };
      const normErrMarkers = (s: string) =>
        s.replace(/\[([A-D])\]/g, '($1)').replace(/（([A-D])）/g, '($1)');
      const hasErrMarkers = (s: string) => {
        const n = normErrMarkers(s);
        return /\(A\)/i.test(n) && /\(B\)/i.test(n) && /\(C\)/i.test(n) && /\(D\)/i.test(n);
      };
      const extractErrChoices = (p: string): string[] => {
        const n = normErrMarkers(p);
        const found: Record<string, string> = {};
        const re = /<u>([\s\S]+?)<\/u>\s*\(([A-D])\)/gi;
        let m: RegExpExecArray | null;
        while ((m = re.exec(n)) !== null) {
          const seg = m[1].trim();
          const letter = m[2].toUpperCase();
          if (seg && !found[letter]) found[letter] = `(${letter}) ${seg}`;
        }
        return found.A && found.B && found.C && found.D ? [found.A, found.B, found.C, found.D] : [];
      };
      const shuffleSeeded = <T,>(arr: T[], seed: number): T[] => {
        const copy = [...arr];
        let s = Math.abs(seed) || 1;
        for (let i = copy.length - 1; i > 0; i -= 1) {
          s = (s * 1664525 + 1013904223) % 4294967296;
          const j = s % (i + 1);
          const tmp = copy[i];
          copy[i] = copy[j];
          copy[j] = tmp;
        }
        return copy;
      };
      const rebuildStarBar = (p: string, starSlotIdx: number): string | null => {
        const bar = [0, 1, 2, 3].map((i) => (i === starSlotIdx ? '★' : '＿＿')).join(' ');
        const pat = /(?:[＿_]{1,}|★|（[\s　]*）|\([\s　]*\))(?:\s*[　 ]*\s*(?:[＿_]{1,}|★|（[\s　]*）|\([\s　]*\))){2,4}/;
        if (pat.test(p)) {
          const matched = p.match(pat)?.[0] || '';
          if (matched.includes('★')) return p.replace(pat, bar);
        }
        if (p.includes('★')) return p.replace(/★/, bar);
        return null;
      };

      const seenPrompts = new Set<string>(
        avoidPrompts
          .map((p: unknown) => normCmp(String(p || '').replace(/<\/?u>/gi, '')))
          .filter(Boolean)
      );
      const sanitized: Record<string, unknown>[] = [];

      const collectVerified = (itemsToCheck: Record<string, unknown>[], stampOffset: number) => {
      for (let idx = 0; idx < itemsToCheck.length; idx += 1) {
        const q = itemsToCheck[idx];
        if (!q || typeof q !== 'object') continue;
        let promptVal = String(q.prompt ?? '').trim();
        let promptSubVal = String(q.promptSub ?? '').trim() || undefined;
        const explanationId = String(q.explanationId ?? '').trim();
        let passageText = String(q.passageText ?? '').trim() || undefined;
        const completedSentence = String(q.completedSentence ?? '').trim();
        if (!promptVal) continue;

        if (subtypeRule?.requireErrorMarkers || hasErrMarkers(promptVal)) {
          promptVal = normErrMarkers(promptVal);
        }

        if (subtypeRule?.requireUnderline) {
          if (passageText && !hasUnderline(passageText) && !hasUnderline(promptVal)) {
            const normP = normalizeUnderline(passageText);
            if (hasUnderline(normP)) passageText = normP;
            else promptVal = normalizeUnderline(promptVal);
          } else if (!hasUnderline(promptVal) && !hasUnderline(passageText || '')) {
            promptVal = normalizeUnderline(promptVal);
          }
        }

        if (subtypeRule?.requirePassage && !passageText && promptVal.includes('\n')) {
          const blocks = promptVal
            .split(/\n{2,}|\n/)
            .map((b) => b.trim())
            .filter(Boolean);
          if (blocks.length >= 2) {
            const lastBlock = blocks[blocks.length - 1];
            const bodyBlocks = blocks.slice(0, -1).join('\n');
            if (bodyBlocks.length >= 30) {
              passageText = bodyBlocks;
              promptVal = lastBlock;
            }
          }
        }

        let rawLines = Array.isArray(q.dialogueLines)
          ? q.dialogueLines
              .map((ln: Record<string, unknown>) => {
                const lineText = String(ln?.text ?? '').trim();
                if (!lineText) return null;
                const roleRaw = String(ln?.role ?? 'narrator').toLowerCase();
                const role = roleRaw === 'female' || roleRaw === 'male' ? roleRaw : 'narrator';
                const speaker =
                  String(ln?.speaker ?? '').trim() ||
                  (role === 'female' ? 'Woman' : role === 'male' ? 'Man' : 'Narrator');
                return { speaker, role, text: lineText };
              })
              .filter(Boolean)
          : [];

        if (subtypeRule?.requireListening && rawLines.length === 0 && passageText) {
          const scriptLines = passageText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
          if (scriptLines.length > 0) {
            rawLines = scriptLines.map((line, lineIdx) => {
              const colonMatch = line.match(/^([^:：]{1,24})[:：]\s*(.+)$/);
              const speaker = colonMatch
                ? colonMatch[1].trim()
                : lineIdx % 2 === 0
                ? 'Speaker A'
                : 'Speaker B';
              const lText = colonMatch ? colonMatch[2].trim() : line;
              const role = /woman|female|girl|女|wanita|perempuan/i.test(speaker)
                ? 'female'
                : /man|male|boy|男|pria|laki/i.test(speaker)
                ? 'male'
                : scriptLines.length === 1
                ? 'narrator'
                : lineIdx % 2 === 0
                ? 'female'
                : 'male';
              return { speaker, role, text: lText };
            });
            passageText = undefined;
          }
        }

        const isListening =
          (Boolean(q.isListening) || Boolean(subtypeRule?.requireListening)) && rawLines.length >= 1;
        const combinedText = `${passageText || ''}\n${promptVal}`;
        const rawFormat = String(q.questionFormat ?? '').trim().toLowerCase();
        const isStarCandidate =
          rawFormat === 'star-order' ||
          promptVal.includes('★') ||
          (Array.isArray(q.starOrderedParts) && q.starOrderedParts.length === 4);

        if (subtypeRule?.forbidStar && isStarCandidate) continue;
        if (subtypeRule?.requireStar && !isStarCandidate) continue;
        if (subtypeRule?.requireListening && !isListening) continue;
        if (!includeListening && isListening) continue;
        if (subtypeRule?.requirePassage && !passageText) continue;
        if (subtypeRule?.requireUnderline && !hasUnderline(combinedText)) continue;
        if (strictFormat === 'fill-blank') {
          if (hasErrMarkers(combinedText)) continue;
          if (!hasBlank(combinedText)) continue;
        } else if (subtypeRule?.requireBlank && !hasBlank(combinedText) && !hasUnderline(combinedText)) {
          continue;
        }
        if (subtypeRule?.requireErrorMarkers && !hasErrMarkers(combinedText)) continue;

        let choices: string[] = [];
        let ansIdx = -1;
        let finalExplanation = explanationId;
        const rawCA = String(q.correctAnswer ?? '').trim();
        const rawDist = Array.isArray(q.distractors)
          ? q.distractors.map((d) => String(d ?? '').trim()).filter(Boolean)
          : [];
        const rawChoices = Array.isArray(q.choices)
          ? q.choices.map((c) => String(c ?? '').trim()).filter(Boolean)
          : [];

        if (isStarCandidate) {
          const orderedParts = Array.isArray(q.starOrderedParts)
            ? q.starOrderedParts.map((p) => String(p ?? '').trim()).filter(Boolean)
            : [];
          const starSlotIdx = Number(q.starSlotIndex);
          if (orderedParts.length !== 4 || new Set(orderedParts.map(normCmp)).size !== 4) continue;
          if (!Number.isInteger(starSlotIdx) || starSlotIdx < 0 || starSlotIdx > 3) continue;
          const rebuilt = rebuildStarBar(promptVal, starSlotIdx);
          if (!rebuilt) continue;
          const outsideBar = rebuilt
            .replace(/(?:[＿_]{1,}|★)(?:\s*[　 ]+\s*(?:[＿_]{1,}|★)){3}/, ' ')
            .trim();
          const dupOutside = orderedParts.some((part) => {
            if (part.length < 2) return false;
            const esc = part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return new RegExp(`(?:^|[\\s　、。])${esc}(?:$|[\\s　、。])`).test(outsideBar);
          });
          if (dupOutside) continue;

          promptVal = rebuilt;
          const starAnswer = orderedParts[starSlotIdx];
          let shuffled = shuffleSeeded(orderedParts, nowStamp + idx * 97 + 13);
          if (shuffled.every((v, i) => v === orderedParts[i])) {
            shuffled = [orderedParts[2], orderedParts[0], orderedParts[3], orderedParts[1]];
          }
          choices = shuffled;
          ansIdx = choices.indexOf(starAnswer);
          if (ansIdx < 0) continue;
          if (!finalExplanation) {
            finalExplanation = `Urutan yang benar: ${orderedParts.join(' → ')} (posisi ★ ditempati oleh 「${starAnswer}」).`;
          } else if (!finalExplanation.includes(starAnswer)) {
            finalExplanation = `Urutan yang benar: ${orderedParts.join(' → ')} (posisi ★ ditempati oleh 「${starAnswer}」). ${finalExplanation}`;
          }
        } else if (rawFormat === 'error-id' || subtypeRule?.requireErrorMarkers || hasErrMarkers(combinedText)) {
          let errChoices = rawChoices;
          if (errChoices.length !== 4) {
            const extracted = extractErrChoices(promptVal);
            if (extracted.length === 4) {
              errChoices = extracted;
            } else if (rawCA && rawDist.length === 3) {
              const orderOf = (s: string) => {
                const lm = s.match(/^\(?([A-D])\)?/i);
                return lm ? lm[1].toUpperCase().charCodeAt(0) : 999;
              };
              errChoices = [rawCA, ...rawDist].sort((a, b) => orderOf(a) - orderOf(b));
            }
          }
          if (errChoices.length !== 4 || new Set(errChoices.map(normCmp)).size !== 4) continue;
          if (completedSentence) {
            const strippedPrompt = promptVal
              .replace(/<\/?u>/gi, '')
              .replace(/\s*\([A-D]\)/gi, '')
              .replace(/\s+([.,!?;:])/g, '$1');
            if (normCmp(strippedPrompt) === normCmp(completedSentence)) continue;
          }
          if (!promptSubVal || /melengkapi|isi\s+bagian|rumpang/i.test(promptSubVal)) {
            promptSubVal =
              safeLang === 'ar'
                ? 'Identifikasi satu bagian bergaris bawah (A), (B), (C), atau (D) yang SALAH secara nahwu/sharf dan harus diperbaiki.'
                : 'Identifikasi satu bagian bergaris bawah (A), (B), (C), atau (D) yang SALAH secara tata bahasa dan harus diperbaiki.';
          }
          choices = errChoices;
          if (rawCA) {
            ansIdx = choices.findIndex((c) => normCmp(c) === normCmp(rawCA));
            if (ansIdx < 0) {
              const lm = rawCA.match(/\(([A-D])\)|^([A-D])(?:\s|$|[.):-])/i);
              if (lm) {
                const letter = (lm[1] || lm[2]).toUpperCase();
                ansIdx = choices.findIndex((c) =>
                  new RegExp(`^\\(?${letter}\\)?(?:\\s|$|[.)])`, 'i').test(c.trim())
                );
              }
            }
            if (ansIdx < 0) {
              const stripPrefix = (s: string) => normCmp(s.replace(/^\(?[A-D]\)?[\s.):-]*/i, ''));
              const cleanCA = stripPrefix(rawCA);
              if (cleanCA) {
                ansIdx = choices.findIndex((c) => stripPrefix(c) === cleanCA);
              }
            }
          } else {
            const legacy = Number(q.answerIndex);
            if (Number.isInteger(legacy) && legacy >= 0 && legacy <= 3) ansIdx = legacy;
          }
          if (ansIdx < 0 || ansIdx > 3) continue;
        } else {
          if (rawCA) {
            const seenOpts = new Set<string>([normCmp(rawCA)]);
            const dists: string[] = [];
            const pool = [...rawDist, ...rawChoices];
            for (const cand of pool) {
              const n = normCmp(cand);
              if (!n || seenOpts.has(n)) continue;
              seenOpts.add(n);
              dists.push(cand);
              if (dists.length === 3) break;
            }
            if (dists.length !== 3) continue;
            choices = shuffleSeeded([rawCA, ...dists], nowStamp + idx * 131 + rawCA.length * 17);
            ansIdx = choices.indexOf(rawCA);
            if (ansIdx < 0) continue;
          } else {
            if (rawChoices.length !== 4 || new Set(rawChoices.map(normCmp)).size !== 4) continue;
            const legacy = Number(q.answerIndex);
            if (!Number.isInteger(legacy) || legacy < 0 || legacy > 3) continue;
            choices = rawChoices;
            ansIdx = legacy;
          }
        }

        const correctText = choices[ansIdx];
        if (!finalExplanation) {
          finalExplanation = `Jawaban yang tepat adalah "${correctText}".`;
        }
        if (subtypeRule?.kanjiReadingMode) {
          if (/[\u4E00-\u9FFF]/.test(correctText)) continue;
          const ul = extractUl(combinedText);
          if (ul && normCmp(ul) === normCmp(correctText)) continue;
        }
        if (subtypeRule?.kanjiWritingMode) {
          const ul = extractUl(combinedText);
          if (ul && normCmp(ul) === normCmp(correctText)) continue;
        }

        const dedupKey = normCmp(promptVal.replace(/<\/?u>/gi, ''));
        if (seenPrompts.has(dedupKey)) continue;
        seenPrompts.add(dedupKey);

        if (
          completedSentence &&
          !isListening &&
          !subtypeRule?.requireErrorMarkers &&
          !finalExplanation.includes(completedSentence) &&
          finalExplanation.length < 220
        ) {
          finalExplanation = `${finalExplanation} (${completedSentence})`;
        }

        const rank = Math.max(1, Math.min(5, Math.round(Number(q.difficultyRank) || 2))) as
          | 1
          | 2
          | 3
          | 4
          | 5;
        const tier = rankToTier(rank);
        const rawVar = String(q.variantId ?? variantId ?? '').trim().toLowerCase();
        let resolvedVariant = validVariants.has(rawVar) ? rawVar : variantId;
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

        sanitized.push({
          id: `aiq-${safeLang}-${nowStamp + stampOffset}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          language: safeLang,
          variantId: resolvedVariant,
          difficultyRank: rank,
          difficultyTier: tier,
          sectionId: String(
            sectionId && sectionId !== 'all'
              ? sectionId
              : q.sectionId ?? (isListening ? 'listening' : 'general')
          ).trim(),
          sectionTitle: String(
            q.sectionTitle ?? (isListening ? 'Listening' : 'Pengetahuan Bahasa')
          ).trim(),
          subTypeId: String(
            subTypeId && subTypeId !== 'all' ? subTypeId : q.subTypeId ?? 'ai-mixed'
          ).trim(),
          subTypeLabel: String(
            q.subTypeLabel ?? (subTypeLabel || 'Soal Segar Ujian')
          ).trim(),
          isListening,
          passageTitle: String(q.passageTitle ?? '').trim() || undefined,
          passageText,
          situationId: String(q.situationId ?? '').trim() || undefined,
          dialogueLines: isListening ? rawLines : undefined,
          prompt: promptVal,
          promptSub: promptSubVal,
          choices,
          answerIndex: ansIdx,
          explanationId: finalExplanation,
          createdAt: nowStamp,
          origin:
            mode === 'adaptive-pack'
              ? 'adaptive-placement'
              : drillTopicKey
              ? 'topic-drilling'
              : 'drilling-generator',
          drillTopicKey,
          canonicalFormat:
            strictFormat ||
            (isStarCandidate
              ? 'star-order'
              : hasErrMarkers(combinedText)
              ? 'error-id'
              : isListening
              ? 'listening'
              : passageText
              ? 'comprehension'
              : hasUnderline(combinedText)
              ? 'underlined'
              : 'fill-blank'),
          timesPracticed: 0,
          timesCorrect: 0,
        });

        if (sanitized.length >= targetCount) break;
      }
      };

      collectVerified(rawQuestions, 0);

      // Smart bounded top-up retry: only run if 0 items passed OR <60% passed with enough time budget left
      const elapsedMs = Date.now() - startedAt;
      const needsTopUp =
        sanitized.length === 0 ||
        (sanitized.length < Math.ceil(targetCount * 0.6) && targetCount <= 12 && elapsedMs < 20_000);
      if (needsTopUp) {
        try {
          const deficit = Math.max(1, targetCount - sanitized.length);
          const nextAvoid = [
            ...avoidPrompts,
            ...sanitized.map((q) => String(q.prompt || '')),
          ].slice(0, 16);
          const topUpRes = await runEdgeRound(Math.min(8, deficit + 1), nextAvoid, 22_000);
          const topUpParsed = parseQuestionsJsonResilient(topUpRes.result.text);
          if (Array.isArray(topUpParsed?.questions) && topUpParsed.questions.length > 0) {
            collectVerified(topUpParsed.questions, 100);
          }
        } catch {
          // Keep verified items from Round 1
        }
      }

      if (sanitized.length === 0) {
        return jsonResponse(
          { error: 'AI belum menghasilkan soal yang lolos validasi format resmi. Silakan coba lagi.' },
          502
        );
      }

      const usageToday = await recordUsage(serviceClient, auth.user.id, 'explain');
      return jsonResponse({
        questions: sanitized,
        usedKeyLabel,
        usageToday,
      });
    }

    // -----------------------------------------------------------------------
    // 14. review-question (Auditor Komplain & Perbaikan Soal AI)
    // -----------------------------------------------------------------------
    if (action === 'review-question') {
      const rawLang = String(body.language || 'en');
      const safeLang: 'ja' | 'en' | 'ar' | 'ko' =
        rawLang === 'ja' || rawLang === 'ar' || rawLang === 'ko' ? rawLang : 'en';
      const q = body.question as Record<string, unknown> | undefined;
      if (
        !q ||
        typeof q !== 'object' ||
        !String(q.prompt || '').trim() ||
        !Array.isArray(q.choices) ||
        q.choices.length < 2
      ) {
        return jsonResponse({ error: 'Data soal yang akan diperiksa ulang tidak lengkap.' }, 400);
      }

      const complaintCategory = String(body.complaintCategory || 'other').trim();
      const complaintNote = String(body.complaintNote || '').trim().slice(0, 600);
      const examContext = String(body.examContext || '').trim().slice(0, 200);
      const expectedFormat = String(body.expectedFormat || q.canonicalFormat || 'auto').trim().slice(0, 60);
      const qChoices = (q.choices as unknown[]).map((c) => String(c ?? '').trim()).slice(0, 4);
      const qAnswerIndex = Number.isInteger(Number(q.answerIndex)) ? Number(q.answerIndex) : 0;
      const userSel = typeof body.userSelectedIndex === 'number' ? body.userSelectedIndex : null;
      const langLabel =
        safeLang === 'ja'
          ? 'Bahasa Jepang (JLPT)'
          : safeLang === 'ar'
          ? 'Bahasa Arab Fusha (TOAFL)'
          : safeLang === 'ko'
          ? 'Bahasa Korea (TOPIK)'
          : 'Bahasa Inggris (TOEFL / IELTS / TOEIC)';

      const complaintMap: Record<string, string> = {
        'all-correct-or-no-error':
          'Soal mencari kesalahan (Error ID), tetapi semua bagian (A–D) justru sudah benar / tidak ada kesalahan nyata',
        'wrong-answer-key': 'Kunci jawaban atau pembahasan AI keliru',
        'multiple-correct-answers': 'Ada lebih dari 1 pilihan jawaban yang sama-sama benar',
        'wrong-format-or-instruction': 'Format soal atau instruksi soal tidak sesuai ujian resmi',
        'ambiguous-or-unnatural': 'Kalimat soal tidak alami, tidak lengkap, atau ambigu',
        other: 'Keluhan lainnya dari pelajar',
      };

      const dialogueLines = Array.isArray(q.dialogueLines)
        ? (q.dialogueLines as { speaker?: string; text?: string }[]).slice(0, 8)
        : [];

      const auditPrompt = `Kamu adalah Chief Exam Auditor (Pemeriksa Kualitas Soal Ujian Bahasa Senior) yang OBJEKTIF, KRITIS, dan 100% JUJUR secara linguistik.
Seorang pelajar mengajukan KOMPLAIN / LAPORAN terhadap soal AI berikut.

TUGAS WAJIBMU:
1. Periksa soal secara independen dari nol sesuai standar resmi ${langLabel}.
2. JANGAN membela soal AI yang cacat! Jika soal memang salah, akui secara lugas. Jika setelah pemeriksaan ketat soal ternyata 100% valid, jelaskan buktinya secara objektif.
3. Periksa khusus:
   - Untuk Error Identification ((A)-(D)): cek SATU PER SATU bagian (A), (B), (C), (D). Jika keempat bagiannya semua benar (tidak ada kesalahan nyata), WAJIB putuskan "confirmed-flawed"!
   - Cek apakah instruksi (promptSub) cocok dengan bentuk soal (contoh cacat: soal Error ID tapi instruksinya menulis "melengkapi kalimat").
   - Cek apakah hanya ada 1 jawaban benar dan explanationId 100% konsisten.
4. Putuskan verdict: "confirmed-flawed" | "answer-key-corrected" | "question-valid".
5. Jika verdict bukan "question-valid", WAJIB sertakan "repairedQuestion" yang 100% valid dalam format "${expectedFormat}" (untuk error-id: WAJIB sisipkan TEPAT 1 kesalahan tata bahasa NYATA pada 1 segmen (A)-(D), 3 segmen lain benar, instruksi pencarian kesalahan yang tepat, 4 pilihan ["(A) ...", "(B) ...", "(C) ...", "(D) ..."], answerIndex tepat pada yang salah, dan explanationId menjelaskan kesalahan + pembetulannya).

DATA SOAL:
- Bahasa & Konteks: ${langLabel}${examContext ? ` · ${examContext}` : ''}
- Format diharapkan: ${expectedFormat}
- Kategori Keluhan: ${complaintMap[complaintCategory] || complaintMap.other}
- Catatan Pelajar: ${complaintNote || '(tidak ada catatan tambahan)'}
- Pilihan Pelajar: ${userSel !== null && qChoices[userSel] ? `[${userSel}] ${qChoices[userSel]}` : 'tidak disebutkan'}
${q.passageText ? `- Wacana:\n${String(q.passageText)}\n` : ''}${
        dialogueLines.length > 0
          ? `- Transkrip Dialog:\n${dialogueLines.map((l) => `  ${l.speaker || ''}: ${l.text || ''}`).join('\n')}\n`
          : ''
      }- Instruksi (promptSub): ${String(q.promptSub || '(kosong)')}
- Teks Soal (prompt): ${String(q.prompt || '')}
- Pilihan:
${qChoices.map((c, i) => `  [${i}] ${c}${i === qAnswerIndex ? ' <-- KUNCI AI SAAT INI' : ''}`).join('\n')}
- Pembahasan AI saat ini: ${String(q.explanationId || '')}

Balas HANYA 1 JSON valid tanpa markdown:
{"verdict":"confirmed-flawed|answer-key-corrected|question-valid","verdictTitleId":"...","auditSummaryId":"...","specificIssuesId":["..."],"repairedQuestion":{"prompt":"...","promptSub":"...","passageText":"","choices":["...","...","...","..."],"answerIndex":0,"explanationId":"...","canonicalFormat":"${expectedFormat}"}}`;

      const {
        result: { text },
        usedKeyLabel,
      } = await executeWithKeyPoolFailover(cred.keys, (apiKey) =>
        callGeminiWithFallback(
          apiKey,
          {
            contents: [{ role: 'user', parts: [{ text: auditPrompt }] }],
            generationConfig: {
              thinkingConfig: { thinkingLevel: 'LOW' },
              responseMimeType: 'application/json',
            },
          },
          ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'],
          35_000
        )
      );

      const parsed = parseJsonSafe<Record<string, unknown>>(text);
      if (!parsed || !String(parsed.auditSummaryId ?? '').trim()) {
        return jsonResponse(
          { error: 'Auditor AI belum mengembalikan hasil pemeriksaan yang lengkap. Coba kirim ulang.' },
          502
        );
      }

      const rawV = String(parsed.verdict ?? '').trim().toLowerCase();
      const verdict =
        rawV === 'confirmed-flawed'
          ? 'confirmed-flawed'
          : rawV === 'answer-key-corrected'
          ? 'answer-key-corrected'
          : 'question-valid';

      const normC = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
      let repairedQuestion: Record<string, unknown> | undefined;
      if (verdict !== 'question-valid' && parsed.repairedQuestion && typeof parsed.repairedQuestion === 'object') {
        const rep = parsed.repairedQuestion as Record<string, unknown>;
        const rp = String(rep.prompt ?? '').trim();
        const rc = Array.isArray(rep.choices)
          ? rep.choices.map((c) => String(c ?? '').trim()).filter(Boolean)
          : [];
        const ra = Number(rep.answerIndex);
        const re = String(rep.explanationId ?? '').trim();
        if (
          rp &&
          re &&
          rc.length === 4 &&
          new Set(rc.map(normC)).size === 4 &&
          Number.isInteger(ra) &&
          ra >= 0 &&
          ra <= 3
        ) {
          repairedQuestion = {
            prompt: rp,
            promptSub: String(rep.promptSub ?? '').trim() || String(q.promptSub ?? '').trim() || undefined,
            passageText: String(rep.passageText ?? '').trim() || String(q.passageText ?? '').trim() || undefined,
            choices: rc,
            answerIndex: ra,
            explanationId: re,
            canonicalFormat: String(rep.canonicalFormat ?? '').trim() || String(q.canonicalFormat ?? '').trim() || undefined,
          };
        }
      }

      const usageToday = await recordUsage(serviceClient, auth.user.id, 'explain');
      return jsonResponse({
        verdict,
        verdictTitleId:
          String(parsed.verdictTitleId ?? '').trim() ||
          (verdict === 'confirmed-flawed'
            ? 'Laporan Dikonfirmasi — Soal AI Bermasalah & Sudah Diperbaiki'
            : verdict === 'answer-key-corrected'
            ? 'Kunci Jawaban Dikoreksi oleh Auditor AI'
            : 'Soal Terverifikasi Valid oleh Auditor AI'),
        auditSummaryId: String(parsed.auditSummaryId ?? '').trim(),
        specificIssuesId: Array.isArray(parsed.specificIssuesId)
          ? parsed.specificIssuesId.map((s) => String(s ?? '').trim()).filter(Boolean).slice(0, 5)
          : [],
        repairedQuestion,
        usedKeyLabel,
        usageToday,
      });
    }

    return jsonResponse({ error: `Action tidak dikenali: ${action}` }, 400);
  } catch (err) {
    const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Terjadi kesalahan pada Supabase Edge Function.' },
      status
    );
  }
});
