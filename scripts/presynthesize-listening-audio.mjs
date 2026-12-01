#!/usr/bin/env node
/**
 * Leksika — CLI Batch Pre-Synthesis for Multi-Speaker Listening Audio
 * ----------------------------------------------------------------------------
 * Synthesizes Listening dialogues directly into developer Google Drive Archive
 * (via Apps Script Web App Bridge) WITHOUT running any test in the browser.
 *
 * Usage examples:
 *   node scripts/presynthesize-listening-audio.mjs --package jlpt-n5-pack-1 --engine gemini-ai --limit 10
 *   node scripts/presynthesize-listening-audio.mjs --package all --engine neural-free --limit 25
 *   node scripts/presynthesize-listening-audio.mjs --package toefl-itp-pack-1 --engine gemini-ai --overwrite
 *
 * Required environment variables:
 *   GDRIVE_AUDIO_BRIDGE_URL     = https://script.google.com/macros/s/.../exec
 *   GDRIVE_AUDIO_BRIDGE_SECRET  = <secret>
 * For --engine gemini-ai:
 *   GEMINI_API_KEYS             = key1,key2,key3   (or single GEMINI_API_KEY)
 * For --engine neural-free:
 *   No Gemini API key required (0 tokens, calls local Express server or Edge).
 *   Optionally set LEKSIKA_API_BASE=http://localhost:3000 (default).
 */

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

function parseArgs(argv) {
  const out = {
    packageId: '',
    engine: 'gemini-ai',
    limit: 10,
    overwrite: false,
    apiBase: (process.env.LEKSIKA_API_BASE || 'http://localhost:3000').replace(/\/+$/, ''),
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--package' && argv[i + 1]) out.packageId = argv[++i];
    else if (a === '--engine' && argv[i + 1]) out.engine = argv[++i];
    else if (a === '--limit' && argv[i + 1]) out.limit = Number(argv[++i]) || 0;
    else if (a === '--overwrite') out.overwrite = true;
    else if (a === '--api-base' && argv[i + 1]) out.apiBase = argv[++i].replace(/\/+$/, '');
  }
  return out;
}

function getExamProfile(variantId, subTypeId) {
  const table = {
    'jlpt-n5': { defaultLocale: 'ja-JP', baseRate: subTypeId === 'choukai-quick' ? 0.83 : 0.78, narratorRate: 0.76, turnPauseMs: subTypeId === 'choukai-quick' ? 480 : 580, beforeQuestionPauseMs: 780, optionPauseMs: 650 },
    'jlpt-n4': { defaultLocale: 'ja-JP', baseRate: subTypeId === 'choukai-quick' ? 0.89 : 0.85, narratorRate: 0.83, turnPauseMs: subTypeId === 'choukai-quick' ? 440 : 500, beforeQuestionPauseMs: 700, optionPauseMs: 620 },
    'jlpt-n3': { defaultLocale: 'ja-JP', baseRate: subTypeId === 'choukai-quick' ? 0.98 : 0.94, narratorRate: 0.91, turnPauseMs: subTypeId === 'choukai-quick' ? 380 : 420, beforeQuestionPauseMs: 620, optionPauseMs: 560 },
    'jlpt-n2': { defaultLocale: 'ja-JP', baseRate: subTypeId === 'choukai-quick' ? 1.07 : 1.03, narratorRate: 0.98, turnPauseMs: subTypeId === 'choukai-quick' ? 320 : 350, beforeQuestionPauseMs: 540, optionPauseMs: 520 },
    'jlpt-n1': { defaultLocale: 'ja-JP', baseRate: subTypeId === 'choukai-quick' ? 1.14 : 1.1, narratorRate: 1.04, turnPauseMs: subTypeId === 'choukai-quick' ? 280 : 300, beforeQuestionPauseMs: 480, optionPauseMs: 480 },
    'toefl-itp': { defaultLocale: 'en-US', baseRate: subTypeId === 'listening-part-a' ? 0.95 : subTypeId === 'listening-part-b' ? 0.97 : 0.96, narratorRate: 0.93, turnPauseMs: 430, beforeQuestionPauseMs: 600, optionPauseMs: 550 },
    'toefl-ibt': { defaultLocale: 'en-US', baseRate: subTypeId === 'ibt-listen-convo' ? 1.04 : 1.01, narratorRate: 0.98, turnPauseMs: 340, beforeQuestionPauseMs: 540, optionPauseMs: 500 },
    ielts: { defaultLocale: 'en-GB', baseRate: subTypeId === 'ielts-listen-p1' ? 0.96 : subTypeId === 'ielts-listen-p2' ? 0.97 : subTypeId === 'ielts-listen-p3' ? 1.01 : 1.0, narratorRate: 0.95, turnPauseMs: 400, beforeQuestionPauseMs: 580, optionPauseMs: 540 },
    toeic: { defaultLocale: 'en-US', baseRate: subTypeId === 'toeic-part1' ? 0.94 : subTypeId === 'toeic-part2' ? 1.0 : subTypeId === 'toeic-part3' ? 1.04 : 1.01, narratorRate: 0.95, turnPauseMs: subTypeId === 'toeic-part1' ? 680 : 360, beforeQuestionPauseMs: 560, optionPauseMs: 680 },
    toafl: { defaultLocale: 'ar-SA', baseRate: subTypeId === 'toafl-hiwar-qashir' ? 0.88 : subTypeId === 'toafl-hiwar-thawil' ? 0.91 : 0.93, narratorRate: 0.87, turnPauseMs: 480, beforeQuestionPauseMs: 680, optionPauseMs: 600 },
  };
  return table[variantId] || table['toefl-itp'];
}

function buildExamCues(stimulus, variantId, subTypeId, fallbackLocale) {
  const profile = getExamProfile(variantId, subTypeId);
  const resolvedLocale = stimulus.audioLocale || fallbackLocale || profile.defaultLocale;
  const effectiveRate = stimulus.audioRate || profile.baseRate;
  const lines = stimulus.audioLines || [];
  const cues = [];

  lines.forEach((line, idx) => {
    const isNarrator = line.role === 'narrator' || line.speaker === 'Narrator' || line.speaker === 'Question';
    const isQuestionPrompt = line.speaker === 'Question';
    const nextIsQuestion = lines[idx + 1]?.speaker === 'Question';
    const cueLang = line.localeOverride || resolvedLocale;
    const lineRate = line.rateOverride || (isNarrator ? Math.min(effectiveRate, profile.narratorRate) : effectiveRate);
    const pauseAfterMs =
      line.pauseAfterMs ??
      (nextIsQuestion
        ? profile.beforeQuestionPauseMs
        : isQuestionPrompt
        ? 350
        : isNarrator && idx === 0
        ? Math.max(profile.turnPauseMs, 560)
        : profile.turnPauseMs);

    cues.push({
      id: String(idx),
      role: line.role,
      text: line.text,
      lang: cueLang,
      rate: lineRate,
      pauseAfterMs,
    });
  });

  return { cues, resolvedLocale, effectiveRate };
}

function computeCacheKey({ cues, defaultLang, rate }) {
  const canonical = JSON.stringify({
    v: 1,
    l: String(defaultLang || 'en-US').trim().toLowerCase(),
    r: Math.round(Math.max(0.6, Math.min(1.4, rate)) * 20) / 20,
    c: cues
      .map((c) => [
        c.role,
        String(c.lang || defaultLang).trim().toLowerCase(),
        c.rate ? Math.round(c.rate * 20) / 20 : null,
        c.pauseAfterMs ?? 420,
        String(c.text || '').trim(),
      ])
      .filter((row) => String(row[4]).length > 0),
  });
  const hex = crypto.createHash('sha256').update(canonical).digest('hex').slice(0, 32);
  return `dlg_${hex}`;
}

function pcmToWavBase64(pcmBase64, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const pcm = Buffer.from(pcmBase64, 'base64');
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]).toString('base64');
}

const GEMINI_VOICE_BY_ROLE = {
  female: 'Kore',
  male: 'Puck',
  female2: 'Aoede',
  male2: 'Charon',
  narrator: 'Fenrir',
};

async function synthesizeWithGeminiKeyPool(clip, keyPool) {
  const uniqueRoles = Array.from(new Set(clip.cues.map((c) => c.role)));
  const useMultiSpeaker = uniqueRoles.length === 2;
  const speakerNames = {
    female: 'SpeakerA',
    male: 'SpeakerB',
    female2: 'SpeakerC',
    male2: 'SpeakerD',
    narrator: 'Narrator',
  };

  let lastErr = null;
  for (let kIdx = 0; kIdx < keyPool.length; kIdx += 1) {
    const keyObj = keyPool[kIdx];
    if (keyObj.coolingDownUntil && keyObj.coolingDownUntil > Date.now()) continue;

    try {
      const segments = [];
      let totalBytes = 0;

      if (useMultiSpeaker) {
        const scriptLines = clip.cues.map((c) => `${speakerNames[c.role] || 'SpeakerA'}: ${c.text.trim()}`);
        const totalChars = clip.cues.reduce((s, c) => s + Math.max(1, c.text.trim().length), 0);
        let cursor = 0;
        const cueTimeline = clip.cues.map((c) => {
          const w = Math.max(1, c.text.trim().length) / totalChars;
          const entry = { cueId: c.id, role: c.role, startRatio: cursor, endRatio: Math.min(1, cursor + w) };
          cursor += w;
          return entry;
        });

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key=${encodeURIComponent(keyObj.key)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'aistudio-build' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Read this official ${clip.defaultLang} listening test dialogue naturally at ${clip.rate.toFixed(2)}x pace:\n\n${scriptLines.join('\n')}`,
                    },
                  ],
                },
              ],
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  multiSpeakerVoiceConfig: {
                    speakerVoiceConfigs: uniqueRoles.map((role) => ({
                      speaker: speakerNames[role] || 'SpeakerA',
                      voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: GEMINI_VOICE_BY_ROLE[role] || 'Kore' },
                      },
                    })),
                  },
                },
              },
            }),
          }
        );

        if (res.status === 429) {
          keyObj.coolingDownUntil = Date.now() + 90_000;
          throw new Error(`HTTP 429 on ${keyObj.label}`);
        }
        if (!res.ok) {
          throw new Error(`Gemini TTS HTTP ${res.status}: ${(await res.text()).slice(0, 180)}`);
        }
        const json = await res.json();
        const inline = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (!inline?.data) throw new Error('Gemini TTS returned empty audio');
        const wavB64 = pcmToWavBase64(inline.data);
        totalBytes += Math.floor((wavB64.length * 3) / 4);
        segments.push({
          cueId: clip.cues[0].id,
          role: clip.cues[0].role,
          audioBase64: wavB64,
          mimeType: 'audio/wav',
          pauseAfterMs: 300,
          cueTimeline,
        });
      } else {
        for (const cue of clip.cues) {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent?key=${encodeURIComponent(keyObj.key)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'User-Agent': 'aistudio-build' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: cue.text.trim() }] }],
                generationConfig: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: GEMINI_VOICE_BY_ROLE[cue.role] || 'Fenrir' },
                    },
                  },
                },
              }),
            }
          );
          if (res.status === 429) {
            keyObj.coolingDownUntil = Date.now() + 90_000;
            throw new Error(`HTTP 429 on ${keyObj.label}`);
          }
          if (!res.ok) {
            throw new Error(`Gemini TTS HTTP ${res.status}: ${(await res.text()).slice(0, 180)}`);
          }
          const json = await res.json();
          const inline = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          if (!inline?.data) throw new Error('Gemini TTS returned empty audio');
          const wavB64 = pcmToWavBase64(inline.data);
          totalBytes += Math.floor((wavB64.length * 3) / 4);
          segments.push({
            cueId: cue.id,
            role: cue.role,
            audioBase64: wavB64,
            mimeType: 'audio/wav',
            pauseAfterMs: cue.pauseAfterMs ?? 420,
          });
        }
      }

      return {
        engine: 'gemini-ai',
        mimeType: 'audio/wav',
        segments,
        totalBytes,
        baseRate: clip.rate,
        usedKeyLabel: keyObj.label,
      };
    } catch (err) {
      lastErr = err;
      if (String(err?.message || '').includes('429')) {
        console.warn(`  [Failover] ${keyObj.label} kena 429, mencoba kunci berikutnya...`);
        continue;
      }
      throw err;
    }
  }

  throw lastErr || new Error('Semua Gemini API key sedang cooldown 429.');
}

async function driveCheck(bridgeUrl, bridgeSecret, keys) {
  const res = await fetch(bridgeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'check', secret: bridgeSecret, keys }),
  });
  const data = await res.json().catch(() => ({}));
  return data.statuses || {};
}

async function drivePut(bridgeUrl, bridgeSecret, key, payload, overwrite) {
  const res = await fetch(bridgeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'put', secret: bridgeSecret, key, overwrite, payload }),
  });
  const data = await res.json().catch(() => ({}));
  return Boolean(data.ok);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const bridgeUrl = (process.env.GDRIVE_AUDIO_BRIDGE_URL || '').trim();
  const bridgeSecret = (process.env.GDRIVE_AUDIO_BRIDGE_SECRET || '').trim();

  if (!bridgeUrl) {
    console.error('Error: GDRIVE_AUDIO_BRIDGE_URL wajib diatur di environment.');
    process.exit(1);
  }

  const rawKeys = (process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const keyPool = rawKeys.map((key, idx) => ({
    label: `CLI Key #${idx + 1}`,
    key,
    coolingDownUntil: 0,
  }));

  if (args.engine === 'gemini-ai' && keyPool.length === 0) {
    console.error('Error: GEMINI_API_KEYS atau GEMINI_API_KEY wajib diatur untuk --engine gemini-ai.');
    process.exit(1);
  }

  const baseDir = path.resolve(process.cwd(), 'public/data/exam-packages');
  const manifestRaw = await fs.readFile(path.join(baseDir, 'manifest.json'), 'utf8');
  const manifest = JSON.parse(manifestRaw);
  const packages =
    !args.packageId || args.packageId === 'all'
      ? manifest.packages
      : manifest.packages.filter((p) => p.id === args.packageId || p.variantId === args.packageId);

  if (packages.length === 0) {
    console.error(`Paket "${args.packageId}" tidak ditemukan di manifest.json.`);
    process.exit(1);
  }

  const allClips = [];
  const seenKeys = new Set();

  for (const meta of packages) {
    const pkg = JSON.parse(await fs.readFile(path.join(baseDir, meta.file), 'utf8'));
    const fallbackLocale = pkg.language === 'ja' ? 'ja-JP' : pkg.language === 'ar' ? 'ar-SA' : 'en-US';
    for (const sec of pkg.sections || []) {
      const stimMap = new Map((sec.stimuli || []).map((s) => [s.id, s]));
      const seenStim = new Set();
      for (const q of sec.questions || []) {
        if (!q.stimulusId || seenStim.has(q.stimulusId)) continue;
        const stim = stimMap.get(q.stimulusId);
        if (!stim?.audioLines?.length) continue;
        seenStim.add(q.stimulusId);

        const { cues, resolvedLocale, effectiveRate } = buildExamCues(stim, pkg.variantId, q.subTypeId, fallbackLocale);
        if (!cues.length) continue;
        const cacheKey = computeCacheKey({ cues, defaultLang: resolvedLocale, rate: effectiveRate });
        if (seenKeys.has(cacheKey)) continue;
        seenKeys.add(cacheKey);
        allClips.push({
          pkgId: pkg.id,
          title: stim.title || q.subTypeLabel || q.id,
          cacheKey,
          defaultLang: resolvedLocale,
          rate: effectiveRate,
          cues,
        });
      }
    }
  }

  console.log(`Ditemukan ${allClips.length} klip dialog unik. Mengecek arsip Google Drive...`);
  const statuses = await driveCheck(bridgeUrl, bridgeSecret, allClips.map((c) => c.cacheKey));
  const pending = allClips.filter((c) => {
    const st = statuses[c.cacheKey];
    if (!st?.exists) return true;
    if (args.overwrite && args.engine === 'gemini-ai' && st.engine !== 'gemini-ai') return true;
    return false;
  });

  const queue = args.limit > 0 ? pending.slice(0, args.limit) : pending;
  console.log(
    `Sudah di Drive: ${allClips.length - pending.length} · Akan disintesis sesi ini: ${queue.length} (engine: ${args.engine})`
  );

  let okCount = 0;
  for (let i = 0; i < queue.length; i += 1) {
    const clip = queue[i];
    process.stdout.write(`[${i + 1}/${queue.length}] ${clip.pkgId} · ${clip.title} ... `);
    try {
      let bundle;
      if (args.engine === 'gemini-ai') {
        bundle = await synthesizeWithGeminiKeyPool(clip, keyPool);
        await drivePut(bridgeUrl, bridgeSecret, clip.cacheKey, bundle, args.overwrite);
      } else {
        const res = await fetch(`${args.apiBase}/api/tts/dialogue`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            defaultLang: clip.defaultLang,
            rate: clip.rate,
            cacheKey: clip.cacheKey,
            engine: 'neural-free',
            forceRegenerate: true,
            overwriteDrive: args.overwrite,
            cues: clip.cues,
          }),
        });
        bundle = await res.json();
        if (!res.ok) throw new Error(bundle.error || `HTTP ${res.status}`);
      }
      okCount += 1;
      console.log(`OK (${Math.round((bundle.totalBytes || 0) / 1024)} KB${bundle.usedKeyLabel ? `, ${bundle.usedKeyLabel}` : ''})`);
      await new Promise((r) => setTimeout(r, args.engine === 'gemini-ai' ? 1200 : 350));
    } catch (err) {
      console.log(`GAGAL: ${err.message}`);
      if (String(err.message).includes('cooldown 429')) {
        console.warn('Semua kunci sedang cooldown 429. Jalankan ulang perintah ini nanti untuk melanjutkan otomatis.');
        break;
      }
    }
  }

  console.log(`Selesai. Berhasil disimpan ke Google Drive: ${okCount}/${queue.length} klip.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
