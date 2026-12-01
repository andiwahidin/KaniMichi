import type { SpeakerRole } from '../types/listening';
import type { MultiLangDialogueCue } from './audio';

export type StoredAudioEngine = 'neural-free' | 'gemini-ai';

export interface CachedCueTimelineEntry {
  cueId: string;
  role: SpeakerRole;
  weight?: number;
  startRatio?: number;
  endRatio?: number;
}

export interface CachedDialogueSegment {
  cueId: string;
  role: SpeakerRole;
  audioBase64: string;
  mimeType: string;
  pauseAfterMs: number;
  cueTimeline?: CachedCueTimelineEntry[];
}

export type StoredDialogueSegment = CachedDialogueSegment;

export interface CachedDialogueBundle {
  engine: StoredAudioEngine;
  mimeType: string;
  segments: CachedDialogueSegment[];
  totalBytes: number;
  baseRate?: number;
}

export interface CachedDialogueRecord extends CachedDialogueBundle {
  cacheKey: string;
  createdAt: number;
  lastAccessedAt: number;
}

export interface DialogueCacheStats {
  count: number;
  totalBytes: number;
  geminiCount: number;
  neuralCount: number;
}

const DB_NAME = 'leksika-dialogue-audio-v1';
const STORE_NAME = 'dialogues';
const DB_VERSION = 1;
const MAX_CACHE_BYTES = 100 * 1024 * 1024; // 100 MB LRU cap
const MAX_CACHE_ITEMS = 600;

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'cacheKey' });
          store.createIndex('lastAccessedAt', 'lastAccessedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

/**
 * Pure-JS fallback hash (64-bit FNV-1a pair) when crypto.subtle is unavailable
 * (e.g. insecure http:// LAN previews).
 */
function fallbackHashHex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  const h3 = (h1 ^ (h2 >>> 13)) >>> 0;
  const h4 = (Math.imul(h2, 0xc2b2ae35) ^ (h1 >>> 11)) >>> 0;
  return (
    'dlg_' +
    [h1, h2, h3, h4].map((n) => n.toString(16).padStart(8, '0')).join('')
  );
}

/**
 * Engine-agnostic deterministic content hash shared across:
 * - ProctoredExamRunner, ExamDrillingRunner, ListeningHub, LanguageListeningHub
 * - Admin Audio Pre-Synthesis Studio & CLI script
 * - Google Drive Audio Cache & Local IndexedDB
 *
 * Because the hash does NOT include engine name, audio pre-synthesized by Admin
 * using Gemini TTS is automatically served to all students with 0 tokens.
 */
export async function computeDialogueCacheKey(params: {
  cues: MultiLangDialogueCue[];
  defaultLang: string;
  rate: number;
}): Promise<string> {
  const canonical = JSON.stringify({
    v: 1,
    l: params.defaultLang.trim().toLowerCase(),
    r: Math.round(Math.max(0.6, Math.min(1.4, params.rate)) * 20) / 20,
    c: params.cues
      .map((c) => [
        c.role,
        (c.lang || params.defaultLang).trim().toLowerCase(),
        c.rate ? Math.round(c.rate * 20) / 20 : null,
        c.pauseAfterMs ?? 420,
        c.text.trim(),
      ])
      .filter((row) => String(row[4]).length > 0),
  });

  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const bytes = new TextEncoder().encode(canonical);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest))
        .slice(0, 16) // 128-bit collision-free compact key (32 hex chars)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return `dlg_${hex}`;
    }
  } catch {
    // Fall back below
  }

  return fallbackHashHex(canonical);
}

export async function getCachedDialogue(
  cacheKey: string
): Promise<CachedDialogueRecord | null> {
  const db = await openAudioDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(cacheKey);
      req.onsuccess = () => {
        const rec = req.result as CachedDialogueRecord | undefined;
        if (!rec || !Array.isArray(rec.segments) || rec.segments.length === 0) {
          resolve(null);
          return;
        }
        rec.lastAccessedAt = Date.now();
        try {
          store.put(rec);
        } catch {
          // Ignore LRU touch error
        }
        resolve(rec);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function pruneDialogueCacheIfNeeded(db: IDBDatabase): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const all = (req.result as CachedDialogueRecord[]) || [];
        let totalBytes = all.reduce((sum, r) => sum + (r.totalBytes || 0), 0);
        if (all.length <= MAX_CACHE_ITEMS && totalBytes <= MAX_CACHE_BYTES) {
          resolve();
          return;
        }
        all.sort((a, b) => (a.lastAccessedAt || 0) - (b.lastAccessedAt || 0));
        let count = all.length;
        for (const rec of all) {
          if (count <= MAX_CACHE_ITEMS && totalBytes <= MAX_CACHE_BYTES) break;
          store.delete(rec.cacheKey);
          totalBytes -= rec.totalBytes || 0;
          count -= 1;
        }
        resolve();
      };
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function putCachedDialogue(
  cacheKey: string,
  bundle: CachedDialogueBundle
): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;

  const now = Date.now();
  const fullRecord: CachedDialogueRecord = {
    ...bundle,
    cacheKey,
    createdAt: now,
    lastAccessedAt: now,
  };

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(fullRecord);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });

  await pruneDialogueCacheIfNeeded(db);
}

export async function getDialogueCacheStats(): Promise<DialogueCacheStats> {
  const db = await openAudioDb();
  if (!db) return { count: 0, totalBytes: 0, geminiCount: 0, neuralCount: 0 };

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const all = (req.result as CachedDialogueRecord[]) || [];
        let totalBytes = 0;
        let geminiCount = 0;
        let neuralCount = 0;
        for (const r of all) {
          totalBytes += r.totalBytes || 0;
          if (r.engine === 'gemini-ai') geminiCount += 1;
          else neuralCount += 1;
        }
        resolve({ count: all.length, totalBytes, geminiCount, neuralCount });
      };
      req.onerror = () =>
        resolve({ count: 0, totalBytes: 0, geminiCount: 0, neuralCount: 0 });
    } catch {
      resolve({ count: 0, totalBytes: 0, geminiCount: 0, neuralCount: 0 });
    }
  });
}

export async function clearDialogueCache(): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function formatBytesShort(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
