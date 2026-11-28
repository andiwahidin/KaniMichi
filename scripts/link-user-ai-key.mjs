#!/usr/bin/env node
/**
 * Wizard Interaktif Penautan Gemini API Key Per Akun (Tanpa SQL!)
 * Jalankan:
 *   npm run link-ai-key
 *   npm run link-ai-key -- --unlink
 */

import 'dotenv/config';
import crypto from 'crypto';
import readline from 'readline';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

const isUnlinkMode = process.argv.includes('--unlink');

const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
const serviceKey = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.supabase_service_role_key ||
  ''
).trim();
const encryptionSecret = (
  process.env.AI_CREDENTIAL_ENCRYPTION_KEY ||
  process.env.ai_credential_encryption_key ||
  ''
).trim();

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function askSecret(question) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    stdout.write(question);
    if (!stdin.isTTY) {
      const rl = readline.createInterface({ input: stdin, output: stdout });
      rl.question('', (ans) => {
        rl.close();
        resolve(ans.trim());
      });
      return;
    }

    let value = '';
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    const onData = (ch) => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener('data', onData);
        stdout.write('\n');
        resolve(value.trim());
      } else if (ch === '\u0003') {
        stdin.setRawMode(false);
        stdout.write('\nDibatalkan.\n');
        process.exit(1);
      } else if (ch === '\u007f' || ch === '\b') {
        if (value.length > 0) {
          value = value.slice(0, -1);
          stdout.write('\b \b');
        }
      } else {
        value += ch;
        stdout.write('*');
      }
    };

    stdin.on('data', onData);
  });
}

function encryptKey(plaintext, secret) {
  const keyBuf = crypto.createHash('sha256').update(secret).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', keyBuf, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

async function main() {
  console.log('\n=== Wizard Penautan Gemini API Per Akun (Leksika) ===\n');

  if (!supabaseUrl || !serviceKey) {
    console.error(
      'ERROR: Pastikan VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sudah terisi di file .env Anda.'
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const email = (await ask('1. Masukkan email akun pengguna: ')).toLowerCase();
  if (!email || !email.includes('@')) {
    console.error('Email tidak valid.');
    process.exit(1);
  }

  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('id, email, display_name')
    .ilike('email', email)
    .maybeSingle();

  if (profileErr || !profile) {
    console.error(
      `Akun dengan email "${email}" tidak ditemukan di tabel profiles. Pastikan akun sudah terdaftar & login minimal sekali.`
    );
    process.exit(1);
  }

  console.log(`   Akun ditemukan: ${profile.display_name || profile.email} (${profile.id})\n`);

  if (isUnlinkMode) {
    const confirm = (await ask('Yakin ingin memutus koneksi Gemini API akun ini? (y/n): ')).toLowerCase();
    if (confirm !== 'y') {
      console.log('Dibatalkan.');
      process.exit(0);
    }
    const { error } = await supabase.from('user_ai_credentials').delete().eq('user_id', profile.id);
    if (error) {
      console.error('Gagal memutus koneksi:', error.message);
      process.exit(1);
    }
    console.log('\nBerhasil! Koneksi Gemini API untuk akun tersebut sudah diputus.\n');
    process.exit(0);
  }

  const keyLabel = (await ask('2. Label kunci (Enter untuk "Gemini Pribadi"): ')) || 'Gemini Pribadi';
  const apiKey = await askSecret('3. Tempel Gemini API Key akun tersebut (input disembunyikan): ');

  if (!apiKey || apiKey.length < 20) {
    console.error('\nFormat Gemini API Key tidak valid.');
    process.exit(1);
  }

  process.stdout.write('\nMenguji koneksi kunci ke Google Gemini... ');
  try {
    const ai = new GoogleGenAI({ apiKey });
    await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: 'Balas: OK',
      config: { maxOutputTokens: 4 },
    });
    console.log('VALID!');
  } catch (err) {
    const msg = String(err?.message || err).toLowerCase();
    if (msg.includes('429') || msg.includes('quota') || msg.includes('resource_exhausted')) {
      console.log('VALID (terdeteksi kuota sibuk sementara).');
    } else {
      console.log('GAGAL.');
      console.error('Kunci ditolak oleh Google Gemini. Pastikan kunci disalin penuh dari aistudio.google.com/apikey.');
      process.exit(1);
    }
  }

  let payload;
  if (encryptionSecret) {
    payload = {
      user_id: profile.id,
      encrypted_api_key: encryptKey(apiKey, encryptionSecret),
      gemini_api_key: null,
      vault_secret_name: null,
      key_label: keyLabel.slice(0, 60),
      is_active: true,
    };
  } else {
    console.log(
      'Catatan: AI_CREDENTIAL_ENCRYPTION_KEY belum diatur di .env, menyimpan ke kolom standar (disarankan mengisi AI_CREDENTIAL_ENCRYPTION_KEY agar terenkripsi AES-256-GCM).'
    );
    payload = {
      user_id: profile.id,
      gemini_api_key: apiKey,
      encrypted_api_key: null,
      vault_secret_name: null,
      key_label: keyLabel.slice(0, 60),
      is_active: true,
    };
  }

  const { error: upsertErr } = await supabase
    .from('user_ai_credentials')
    .upsert(payload, { onConflict: 'user_id' });

  if (upsertErr) {
    console.error('Gagal menyimpan ke Supabase:', upsertErr.message);
    process.exit(1);
  }

  console.log(
    `\nBerhasil! Akun ${profile.email} sekarang aktif memakai Gemini API sendiri${
      encryptionSecret ? ' (terenkripsi AES-256-GCM)' : ''
    }.\n`
  );
}

main().catch((err) => {
  console.error('Terjadi kesalahan:', err?.message || err);
  process.exit(1);
});
