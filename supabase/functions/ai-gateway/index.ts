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
const TEXT_MODELS = ['gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-2.5-flash-lite'];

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

async function resolvePerAccountKey(
  serviceClient: SupabaseClient,
  userId: string
): Promise<
  | { ok: true; apiKey: string; keyLabel: string }
  | { ok: false; status: number; code: string; error: string; schemaReady: boolean }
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
    };
  }

  let resolvedKey = '';
  const vaultName = typeof cred.vault_secret_name === 'string' ? cred.vault_secret_name.trim() : '';
  if (vaultName) {
    const { data: vaultSecret } = await serviceClient.rpc('get_user_vault_secret', {
      p_secret_name: vaultName,
    });
    if (typeof vaultSecret === 'string' && vaultSecret.trim()) {
      resolvedKey = vaultSecret.trim();
    }
  }

  if (!resolvedKey && typeof cred.encrypted_api_key === 'string' && cred.encrypted_api_key.trim()) {
    const decrypted = await decryptApiKey(cred.encrypted_api_key.trim());
    if (decrypted) resolvedKey = decrypted;
  }

  if (!resolvedKey && typeof cred.gemini_api_key === 'string' && cred.gemini_api_key.trim()) {
    resolvedKey = cred.gemini_api_key.trim();
  }

  if (!resolvedKey) {
    return {
      ok: false,
      status: 403,
      code: 'ACCOUNT_AI_NOT_LINKED',
      schemaReady: true,
      error: 'Kunci Gemini akun ini tidak ditemukan atau perlu ditautkan ulang.',
    };
  }

  return {
    ok: true,
    apiKey: resolvedKey,
    keyLabel: typeof cred.key_label === 'string' && cred.key_label.trim() ? cred.key_label.trim() : 'AI Akun Pribadi',
  };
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
  models: string[] = TEXT_MODELS
): Promise<{ text: string; model: string }> {
  let lastError = 'Layanan Gemini tidak merespons.';
  let lastStatus = 500;

  for (const model of models) {
    const res = await fetch(`${GEMINI_API_BASE}/${model}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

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
  throw Object.assign(new Error(`Gagal memanggil Google Gemini: ${lastError}`), { status: lastStatus || 502 });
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
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  return JSON.parse(cleaned) as T;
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
      const auth = await verifyBearerUser(req, serviceClient);
      if (!auth.ok) {
        return jsonResponse({
          authenticated: false,
          isLinked: false,
          keyLabel: '',
          schemaReady: true,
          serverReady: true,
          reason: auth.error,
          usageToday: emptyUsage(),
        });
      }

      const [cred, agentProfile, usageToday] = await Promise.all([
        resolvePerAccountKey(serviceClient, auth.user.id),
        fetchAgentProfile(serviceClient, auth.user.id),
        fetchUsageToday(serviceClient, auth.user.id),
      ]);

      return jsonResponse({
        authenticated: true,
        isLinked: cred.ok,
        keyLabel: cred.ok ? cred.keyLabel : '',
        schemaReady: cred.ok ? true : cred.schemaReady,
        serverReady: true,
        reason: cred.ok ? undefined : cred.error,
        agentProfile,
        usageToday,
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
    // 3. link-credential (Enkripsi AES-256-GCM + Uji Kunci Langsung)
    // -----------------------------------------------------------------------
    if (action === 'link-credential') {
      const rawKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
      const keyLabel =
        (typeof body.keyLabel === 'string' ? body.keyLabel.trim().slice(0, 60) : '') || 'Gemini Pribadi';

      if (rawKey.length < 20 || rawKey.length > 256 || !/^[\x21-\x7E]+$/.test(rawKey)) {
        return jsonResponse(
          { code: 'INVALID_KEY_FORMAT', error: 'Format Gemini API Key tidak valid. Pastikan tidak ada spasi.' },
          400
        );
      }

      // Verifikasi langsung ke Google Gemini sebelum disimpan
      if (body.skipVerify !== true) {
        try {
          await callGeminiWithFallback(
            rawKey,
            {
              contents: [{ role: 'user', parts: [{ text: 'Balas: OK' }] }],
              generationConfig: { maxOutputTokens: 4 },
            },
            ['gemini-2.5-flash-lite', 'gemini-2.5-flash']
          );
        } catch (err) {
          const status = (err as { status?: number })?.status;
          // 429 berarti key valid namun kuota sementara penuh — tetap izinkan simpan
          if (status !== 429) {
            return jsonResponse(
              {
                code: 'KEY_VERIFICATION_FAILED',
                error:
                  err instanceof Error
                    ? err.message
                    : 'Gemini API Key tidak valid. Pastikan disalin penuh dari aistudio.google.com/apikey.',
              },
              400
            );
          }
        }
      }

      const encrypted = await encryptApiKey(rawKey);
      if (!encrypted) {
        return jsonResponse({ error: 'Gagal mengenkripsi kredensial di server.' }, 500);
      }

      const { error } = await serviceClient.from('user_ai_credentials').upsert(
        {
          user_id: auth.user.id,
          encrypted_api_key: encrypted,
          gemini_api_key: null,
          vault_secret_name: null,
          key_label: keyLabel,
          is_active: true,
        },
        { onConflict: 'user_id' }
      );
      if (error) {
        return jsonResponse(
          {
            error: isMissingRelationError(error)
              ? 'Tabel user_ai_credentials belum dibuat di Supabase. Jalankan supabase/schema.sql terlebih dahulu.'
              : 'Gagal menyimpan koneksi AI akun.',
          },
          500
        );
      }

      return jsonResponse({ ok: true, isLinked: true, keyLabel, encrypted: true });
    }

    // -----------------------------------------------------------------------
    // 4. unlink-credential
    // -----------------------------------------------------------------------
    if (action === 'unlink-credential') {
      const { error } = await serviceClient
        .from('user_ai_credentials')
        .delete()
        .eq('user_id', auth.user.id);
      if (error && !isMissingRelationError(error)) {
        return jsonResponse({ error: 'Gagal memutus koneksi AI akun.' }, 500);
      }
      return jsonResponse({ ok: true, isLinked: false });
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
    // Action AI Interaktif — Wajib Kunci Gemini Milik Akun Sendiri
    // -----------------------------------------------------------------------
    const cred = await resolvePerAccountKey(serviceClient, auth.user.id);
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
          : 'Bahasa Jepang, Inggris, dan Arab';

      const systemText = [
        `Anda adalah "${learnerContext.mentorName || 'Tutor AI Pribadi'}", mentor bahasa ahli untuk pelajar Indonesia yang sedang belajar ${langLabel}${examTarget ? ` dengan fokus ${examTarget}` : ''}.`,
        'WAJIB menjawab dalam Bahasa Indonesia yang jelas, ramah, terstruktur, dan mudah dipahami.',
        'Sertakan romaji/furigana untuk contoh Jepang, harakat untuk contoh Arab, serta terjemahan Bahasa Indonesia.',
        formatLearnerContextPrompt(learnerContext),
        evaluationContext ? `\n\nKONTEKS HASIL EVALUASI:\n${evaluationContext.slice(0, 3500)}` : '',
      ].join('');

      const contents = messages.slice(-14).map((m: { role?: string; content?: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '').slice(0, 4000) }],
      }));

      const { text } = await callGeminiWithFallback(cred.apiKey, {
        systemInstruction: { parts: [{ text: systemText }] },
        contents,
        generationConfig: { temperature: 0.7 },
      });

      const usageToday = await recordUsage(serviceClient, auth.user.id, 'tutor');
      return jsonResponse({ reply: text || 'Maaf, tutor belum bisa memberikan jawaban.', usageToday });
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

      const { text } = await callGeminiWithFallback(cred.apiKey, {
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json',
        },
      });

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

      const { text } = await callGeminiWithFallback(cred.apiKey, {
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json',
        },
      });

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
        `Terjemahkan dan jelaskan materi ${language.toUpperCase()} (${contextType}) berikut dalam Bahasa Indonesia yang mudah dipahami.`,
        `Teks/Soal:\n${content.slice(0, 4000)}`,
        choices.length > 0 ? `Pilihan:\n${choices.map((c, i) => `${i + 1}. ${c}`).join('\n')}` : '',
        correctAnswer ? `Jawaban benar: ${correctAnswer}` : '',
        userAnswer ? `Jawaban pelajar: ${userAnswer}` : '',
        existingNote ? `Catatan tambahan: ${existingNote}` : '',
        'Kembalikan HANYA JSON valid: { "translationId": string, "explanationId": string, "keyPointsId": string[], "examTipId": string }.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const { text } = await callGeminiWithFallback(cred.apiKey, {
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json',
        },
      });

      const parsed = parseJsonSafe<Record<string, unknown>>(text);
      const usageToday = await recordUsage(serviceClient, auth.user.id, 'explain');
      return jsonResponse({ ...parsed, usageToday });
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
