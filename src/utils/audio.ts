import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { BrowserVoiceOverrides, CurriculumItem } from '../types/curriculum';
import type { SpeakerRole } from '../types/listening';
import { stripFuriganaMarkup } from '../data/reading';

export interface NativeAndroidTtsEngineInfo {
  name: string;
  label: string;
}

export interface NativeAndroidTtsStatus {
  ready: boolean;
  hasJapaneseVoice: boolean;
  hasOfflineJapaneseVoice: boolean;
  offlineVoiceCount?: number;
  onlineVoiceCount?: number;
  engine?: string;
  engineLabel?: string;
  engines?: NativeAndroidTtsEngineInfo[];
  selectedVoiceName?: string;
  lastError?: string;
}

interface NativeTtsPluginInterface {
  speak(options: {
    text: string;
    lang?: string;
    rate?: number;
    pitch?: number;
  }): Promise<{
    spoken: boolean;
    engine?: string;
    voice?: string;
    errorCode?: number;
    reason?: string;
  }>;
  stop(): Promise<void>;
  getStatus(): Promise<NativeAndroidTtsStatus>;
  setEngine(options: { engine: string }): Promise<NativeAndroidTtsStatus & { switched?: boolean }>;
  openInstallVoiceData(options?: { mode?: 'settings' | 'install' }): Promise<void>;
}

export interface OfflineAudioPlayResult {
  played: boolean;
  source?: 'cache' | 'downloaded';
  bytes?: number;
  reason?: string;
}

export interface OfflineAudioStorageStats {
  totalFiles: number;
  totalBytes: number;
  isOnline: boolean;
}

export interface OfflineAudioCountResult {
  totalCount: number;
  cachedCount: number;
  cachedBytes: number;
}

export interface OfflineAudioBatchProgress {
  packId: string;
  completed: number;
  total: number;
  downloadedNew: number;
  skippedExisting: number;
  failed: number;
  bytesAdded: number;
  currentText: string;
}

export interface OfflineAudioBatchResult extends Omit<OfflineAudioBatchProgress, 'currentText'> {
  cancelled: boolean;
}

interface OfflineAudioPluginInterface {
  play(options: {
    text: string;
    rate?: number;
    pitch?: number;
    allowNetwork?: boolean;
  }): Promise<OfflineAudioPlayResult>;
  stop(): Promise<void>;
  getStorageStats(): Promise<OfflineAudioStorageStats>;
  countCached(options: { texts: string[] }): Promise<OfflineAudioCountResult>;
  downloadBatch(options: { packId: string; texts: string[] }): Promise<OfflineAudioBatchResult>;
  cancelDownload(): Promise<void>;
  clearTexts(options: { texts: string[] }): Promise<{ deletedFiles: number; deletedBytes: number }>;
  clearAll(): Promise<{ deletedFiles: number; deletedBytes: number }>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (progress: OfflineAudioBatchProgress) => void
  ): Promise<PluginListenerHandle>;
}

const NativeTts = registerPlugin<NativeTtsPluginInterface>('NativeTts');
const OfflineAudio = registerPlugin<OfflineAudioPluginInterface>('OfflineAudio');

export function isNativeAndroidTts(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function isOfflineAudioPackSupported(): boolean {
  return isNativeAndroidTts();
}

export async function getOfflineAudioStorageStats(): Promise<OfflineAudioStorageStats | null> {
  if (!isOfflineAudioPackSupported()) return null;
  try {
    return await OfflineAudio.getStorageStats();
  } catch {
    return null;
  }
}

export async function countOfflineCachedTexts(
  texts: string[]
): Promise<OfflineAudioCountResult | null> {
  if (!isOfflineAudioPackSupported()) return null;
  try {
    return await OfflineAudio.countCached({ texts });
  } catch {
    return null;
  }
}

export async function downloadOfflineAudioBatch(
  packId: string,
  texts: string[]
): Promise<OfflineAudioBatchResult | null> {
  if (!isOfflineAudioPackSupported()) return null;
  try {
    return await OfflineAudio.downloadBatch({ packId, texts });
  } catch {
    return null;
  }
}

export async function cancelOfflineAudioDownload(): Promise<void> {
  if (!isOfflineAudioPackSupported()) return;
  try {
    await OfflineAudio.cancelDownload();
  } catch {
    // Ignore
  }
}

export async function clearOfflineAudioTexts(
  texts: string[]
): Promise<{ deletedFiles: number; deletedBytes: number } | null> {
  if (!isOfflineAudioPackSupported()) return null;
  try {
    return await OfflineAudio.clearTexts({ texts });
  } catch {
    return null;
  }
}

export async function clearAllOfflineAudio(): Promise<{
  deletedFiles: number;
  deletedBytes: number;
} | null> {
  if (!isOfflineAudioPackSupported()) return null;
  try {
    return await OfflineAudio.clearAll();
  } catch {
    return null;
  }
}

export async function subscribeOfflineAudioProgress(
  listener: (progress: OfflineAudioBatchProgress) => void
): Promise<() => void> {
  if (!isOfflineAudioPackSupported()) return () => {};
  try {
    const handle = await OfflineAudio.addListener('downloadProgress', listener);
    return () => {
      void handle.remove();
    };
  } catch {
    return () => {};
  }
}

export async function testOfflineAudio(
  text = 'こんにちは'
): Promise<OfflineAudioPlayResult | null> {
  if (!isOfflineAudioPackSupported()) return null;
  try {
    return await OfflineAudio.play({
      text: stripFuriganaMarkup(text).trim(),
      rate: 0.94,
      pitch: 1.0,
      allowNetwork: true,
    });
  } catch (err) {
    return {
      played: false,
      reason: err instanceof Error ? err.message : 'Gagal memutar audio offline.',
    };
  }
}

export async function getNativeAndroidTtsStatus(): Promise<NativeAndroidTtsStatus | null> {
  if (!isNativeAndroidTts()) return null;
  try {
    return await NativeTts.getStatus();
  } catch {
    return null;
  }
}

export async function setNativeAndroidTtsEngine(
  engine: string
): Promise<NativeAndroidTtsStatus | null> {
  if (!isNativeAndroidTts()) return null;
  try {
    return await NativeTts.setEngine({ engine });
  } catch {
    return null;
  }
}

export async function testNativeAndroidTts(
  text = 'こんにちは'
): Promise<{
  spoken: boolean;
  engine?: string;
  voice?: string;
  errorCode?: number;
  reason?: string;
} | null> {
  if (!isNativeAndroidTts()) return null;
  try {
    return await NativeTts.speak({ text, lang: 'ja-JP', rate: 0.92, pitch: 1.0 });
  } catch (err) {
    return {
      spoken: false,
      reason: err instanceof Error ? err.message : 'Gagal memutar suara TTS.',
    };
  }
}

export async function openNativeAndroidTtsInstall(
  mode: 'settings' | 'install' = 'settings'
): Promise<void> {
  if (!isNativeAndroidTts()) return;
  try {
    await NativeTts.openInstallVoiceData({ mode });
  } catch {
    // Ignore if activity unavailable
  }
}

/**
 * Strip dictionary annotation markers (such as `^` kan'yō-on prefixes) so TTS
 * and reading comparisons always receive clean hiragana/katakana.
 */
export function sanitizeKanaReading(reading: string): string {
  return reading.replace(/[\^.\-・\s]/g, '').trim();
}

function normalizeKanaForMatch(text: string): string {
  return sanitizeKanaReading(text).replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

const PURE_KANA_RE = /^[\u3040-\u30ffー]+$/;
const HAS_KANJI_RE = /[\u4e00-\u9faf々ヶ〇]/;

export interface VerifiedItemPronunciation {
  /** Primary canonical kana reading displayed and tested in the session */
  testedReading: string;
  /** All sanitized kana readings accepted by the validator for the tested mode */
  acceptedReadings: string[];
  /** Exact verified kana string passed to Web Speech API */
  ttsText: string;
  /** Label describing which reading mode is active */
  readingTypeLabel: "Kosakata" | "On'yomi" | "Kun'yomi";
  /** True only when ttsText is pure kana and strictly matches acceptedReadings */
  isVerified: boolean;
  /** Diagnostic reason if verification flagged an anomaly */
  mismatchReason: string | null;
}

export interface TtsVerificationResult {
  matched: boolean;
  safeTtsText: string | null;
  testedReading: string | null;
  reason: string | null;
}

/**
 * Single source of truth for resolving and verifying a CurriculumItem's
 * pronunciation data (tested reading, accepted readings, and TTS kana mapping).
 */
export function resolveVerifiedItemPronunciation(
  item: CurriculumItem
): VerifiedItemPronunciation | null {
  if (item.type === 'radical') return null;

  let rawList: string[] = [];
  let readingTypeLabel: VerifiedItemPronunciation['readingTypeLabel'] = 'Kosakata';

  if (item.type === 'vocabulary') {
    rawList = item.readings ?? [];
    readingTypeLabel = 'Kosakata';
  } else {
    const isKun = item.primaryReadingType === 'kunyomi';
    const primaryList = isKun ? item.kunyomi ?? [] : item.onyomi ?? [];
    const fallbackList = isKun ? item.onyomi ?? [] : item.kunyomi ?? [];
    if (primaryList.length > 0) {
      rawList = primaryList;
      readingTypeLabel = isKun ? "Kun'yomi" : "On'yomi";
    } else {
      rawList = fallbackList;
      readingTypeLabel = isKun ? "On'yomi" : "Kun'yomi";
    }
  }

  const acceptedReadings = Array.from(
    new Set(rawList.map(sanitizeKanaReading).filter(Boolean))
  );

  if (acceptedReadings.length === 0) {
    return null;
  }

  const testedReading = acceptedReadings[0];
  const normalizedTested = normalizeKanaForMatch(testedReading);
  const normalizedAccepted = acceptedReadings.map(normalizeKanaForMatch);

  let mismatchReason: string | null = null;
  if (HAS_KANJI_RE.test(testedReading)) {
    mismatchReason = `Tested reading "${testedReading}" contains kanji characters.`;
  } else if (!PURE_KANA_RE.test(testedReading)) {
    mismatchReason = `Tested reading "${testedReading}" contains non-kana characters.`;
  } else if (!normalizedAccepted.includes(normalizedTested)) {
    mismatchReason = `Tested reading "${testedReading}" is not present in accepted readings.`;
  }

  return {
    testedReading,
    acceptedReadings,
    ttsText: testedReading,
    readingTypeLabel,
    isVerified: mismatchReason === null,
    mismatchReason,
  };
}

/**
 * Verification step that confirms a candidate TTS string matches the specific
 * reading being tested for `item` (and contains no ambiguous kanji). If a
 * mismatch is detected, it automatically resolves to the verified kana reading.
 */
export function verifyTtsReadingMatch(
  candidateTtsText: string | null | undefined,
  item: CurriculumItem
): TtsVerificationResult {
  const verified = resolveVerifiedItemPronunciation(item);
  if (!verified) {
    return {
      matched: false,
      safeTtsText: null,
      testedReading: null,
      reason: `No speakable pronunciation available for ${item.type} "${item.characters}".`,
    };
  }

  const cleanedCandidate = candidateTtsText
    ? sanitizeKanaReading(candidateTtsText)
    : '';
  const normCandidate = normalizeKanaForMatch(cleanedCandidate);
  const normAccepted = verified.acceptedReadings.map(normalizeKanaForMatch);

  const hasKanji = HAS_KANJI_RE.test(cleanedCandidate);
  const isPureKana = PURE_KANA_RE.test(cleanedCandidate);
  const inAccepted = normAccepted.includes(normCandidate);

  if (cleanedCandidate && !hasKanji && isPureKana && inAccepted) {
    return {
      matched: true,
      safeTtsText: cleanedCandidate,
      testedReading: verified.testedReading,
      reason: null,
    };
  }

  const reason = !cleanedCandidate
    ? `Empty TTS text for "${item.characters}"; fell back to "${verified.ttsText}".`
    : hasKanji
    ? `Blocked ambiguous kanji TTS "${cleanedCandidate}" for "${item.characters}"; remapped to "${verified.ttsText}".`
    : `TTS "${cleanedCandidate}" does not match tested reading "${verified.testedReading}" (${verified.readingTypeLabel}); remapped to "${verified.ttsText}".`;

  return {
    matched: false,
    safeTtsText: verified.ttsText,
    testedReading: verified.testedReading,
    reason,
  };
}

/**
 * Return the unambiguous Japanese kana text to pronounce via Web Speech API for
 * a CurriculumItem. Always prefers the verified canonical kana reading (never bare kanji).
 */
export function getItemSpeechText(item: CurriculumItem): string | null {
  return resolveVerifiedItemPronunciation(item)?.ttsText ?? null;
}

/**
 * Verify that the TTS payload matches the exact tested reading for `item`,
 * auto-remediating any mismatch, and speak the verified Japanese kana.
 */
export function speakVerifiedItem(
  item: CurriculumItem,
  rate = 0.92,
  role: SpeakerRole = 'narrator',
  onEnd?: () => void,
  candidateOverride?: string | null
): TtsVerificationResult {
  const verification = verifyTtsReadingMatch(
    candidateOverride ?? getItemSpeechText(item),
    item
  );
  if (!verification.matched && verification.reason && import.meta.env.DEV) {
    console.warn(`[KaniMichi TTS Verification] ${verification.reason}`);
  }
  if (verification.safeTtsText) {
    speakJapanese(verification.safeTtsText, rate, role, onEnd);
  } else {
    onEnd?.();
  }
  return verification;
}

const FEMALE_VOICE_HINTS = [
  'female', 'woman', 'kyoko', 'haruka', 'nanami', 'sayaka', 'ayumi', 'o-ren', 'mizuki', 'mayu', 'shiori', 'aoi',
  'samantha', 'karen', 'moira', 'serena', 'martha', 'victoria', 'allison', 'ava', 'susan', 'tessa', 'fiona',
  'aria', 'jenny', 'sonia', 'libby', 'natasha', 'clara', 'zira', 'hazel', 'catherine', 'linda', 'emma', 'michelle',
  'ana', 'steffan-f', 'maisie', 'freya', 'sara', 'chloe', 'emily',
  'laila', 'zariyah', 'salma', 'mariam', 'rana', 'amira', 'fatima', 'hoda', 'amina', 'nour', 'layla',
  'yuna', 'sora', 'sunhi', 'sun-hi', 'seoyeon', 'jimin', 'ji-min', 'heami', 'soonbok', 'yujin',
];

const MALE_VOICE_HINTS = [
  'male', 'man', 'otoya', 'ichiro', 'keita', 'daichi', 'naoki', 'takumi', 'hattori', 'kenji',
  'daniel', 'alex', 'arthur', 'oliver', 'gordon', 'fred', 'tom', 'lee', 'aaron', 'nicky', 'brian', 'andrew',
  'guy', 'ryan', 'william', 'liam', 'david', 'george', 'mark', 'james', 'richard', 'christopher', 'thomas', 'eric',
  'steffan', 'roger', 'davis', 'tony', 'jason', 'brandon', 'alfie', 'mitchell',
  'maged', 'tarik', 'hamed', 'shakir', 'naayf', 'bassel', 'hamdan', 'omar', 'jamal', 'fahed', 'salman',
  'injoon', 'in-joon', 'hyunsu', 'bongjin', 'gookmin', 'minsu', 'min-su',
];

function scoreVoiceQuality(v: SpeechSynthesisVoice, targetLocale?: string): number {
  const name = v.name.toLowerCase();
  const lang = v.lang.toLowerCase();
  let score = 0;
  if (targetLocale) {
    const norm = targetLocale.toLowerCase();
    if (lang === norm) score += 50;
    else if (lang.startsWith(norm.split('-')[0])) score += 20;
  }
  if (/natural|neural|online|premium|enhanced|siri/.test(name)) score += 35;
  else if (/google/.test(name)) score += 28;
  else if (/microsoft|apple|kyoko|otoya|samantha|daniel|karen|maged|laila|yuna|sunhi|injoon/.test(name)) score += 20;
  if (v.localService) score += 4;
  if (/compact|espeak|festival|eloquence/.test(name)) score -= 25;
  return score;
}

function classifyVoiceGender(v: SpeechSynthesisVoice): 'female' | 'male' | 'unknown' {
  const name = v.name.toLowerCase();
  // Check explicit 'female' before 'male' because 'female' contains 'male'
  if (FEMALE_VOICE_HINTS.some((h) => name.includes(h))) return 'female';
  if (MALE_VOICE_HINTS.some((h) => name.includes(h))) return 'male';
  return 'unknown';
}

function normalizeTtsText(text: string, lang: string): string {
  const lower = lang.toLowerCase();
  if (lower.startsWith('ja')) {
    return stripFuriganaMarkup(text)
      .replace(/[（(]\s*[　\s]+\s*[）)]/g, '、')
      .replace(/_{2,}/g, '、')
      .trim();
  }
  if (lower.startsWith('ar')) {
    // Keep Arabic harakat (tashkil) intact so Fusha i'rab endings are pronounced accurately!
    return text
      .replace(/_{2,}/g, '، ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (lower.startsWith('ko')) {
    return text
      .replace(/\(\s*\)/g, ', ')
      .replace(/_{2,}/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  // English: clean blanks and awkward written notation for natural speech
  return text
    .replace(/_{2,}/g, ' blank ')
    .replace(/\b([A-D]):\s+/g, '$1. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickJapaneseVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'));
  return jaVoices.sort((a, b) => scoreVoiceQuality(b, 'ja-JP') - scoreVoiceQuality(a, 'ja-JP'));
}

let activeBrowserVoiceOverrides: BrowserVoiceOverrides = {};

export function setBrowserVoiceOverrides(overrides?: BrowserVoiceOverrides): void {
  activeBrowserVoiceOverrides = overrides ? { ...overrides } : {};
}

export function getAvailableBrowserVoicesForLang(
  lang: 'ja' | 'en' | 'ar' | 'ko'
): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  const targetLocale =
    lang === 'ja' ? 'ja-JP' : lang === 'ar' ? 'ar-SA' : lang === 'ko' ? 'ko-KR' : 'en-US';
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith(lang))
    .sort((a, b) => scoreVoiceQuality(b, targetLocale) - scoreVoiceQuality(a, targetLocale));
}

function getLangFamilyFromLocale(locale?: string): 'ja' | 'en' | 'ar' | 'ko' {
  const norm = (locale || 'en-US').toLowerCase();
  if (norm.startsWith('ja')) return 'ja';
  if (norm.startsWith('ar')) return 'ar';
  if (norm.startsWith('ko')) return 'ko';
  return 'en';
}

function resolveManualVoiceOverride(
  role: SpeakerRole,
  voices: SpeechSynthesisVoice[],
  langFamily?: 'ja' | 'en' | 'ar' | 'ko'
): SpeechSynthesisVoice | undefined {
  if (!langFamily || voices.length === 0) return undefined;
  const overrides = activeBrowserVoiceOverrides[langFamily];
  if (!overrides) return undefined;
  const slot: 'female' | 'male' | 'narrator' =
    role === 'female' || role === 'female2'
      ? 'female'
      : role === 'male' || role === 'male2'
      ? 'male'
      : 'narrator';
  const targetUri = overrides[slot];
  if (!targetUri) return undefined;
  return voices.find((v) => v.voiceURI === targetUri || v.name === targetUri);
}

function getVoiceAndPitch(
  role: SpeakerRole,
  voices: SpeechSynthesisVoice[],
  langFamily?: 'ja' | 'en' | 'ar' | 'ko'
): { voice?: SpeechSynthesisVoice; pitch: number } {
  if (voices.length === 0) {
    switch (role) {
      case 'female':
        return { pitch: 1.06 };
      case 'male':
        return { pitch: 0.91 };
      case 'female2':
        return { pitch: 1.11 };
      case 'male2':
        return { pitch: 0.86 };
      case 'narrator':
      default:
        return { pitch: 1.0 };
    }
  }

  const manualVoice = resolveManualVoiceOverride(role, voices, langFamily);
  if (manualVoice) {
    if (role === 'female2') return { voice: manualVoice, pitch: 1.06 };
    if (role === 'male2') return { voice: manualVoice, pitch: 0.92 };
    return { voice: manualVoice, pitch: 1.0 };
  }

  const females = voices.filter((v) => classifyVoiceGender(v) === 'female');
  const males = voices.filter((v) => classifyVoiceGender(v) === 'male');
  const primary = voices[0];

  const pickFemale = (idx: number) =>
    females[idx] ?? females[0] ?? voices[idx % voices.length] ?? primary;
  const pickMale = (idx: number) =>
    males[idx] ??
    males[0] ??
    voices.find((v) => v !== females[0]) ??
    primary;

  switch (role) {
    case 'female': {
      const voice = pickFemale(0);
      const isNaturalMatch = females.includes(voice);
      return { voice, pitch: isNaturalMatch ? 1.01 : 1.08 };
    }
    case 'male': {
      const voice = pickMale(0);
      const isNaturalMatch = males.includes(voice);
      return { voice, pitch: isNaturalMatch ? 0.98 : 0.89 };
    }
    case 'female2': {
      const voice = pickFemale(1);
      const isDistinct = females.length > 1;
      return { voice, pitch: isDistinct ? 1.03 : 1.12 };
    }
    case 'male2': {
      const voice = pickMale(1);
      const isDistinct = males.length > 1;
      return { voice, pitch: isDistinct ? 0.95 : 0.84 };
    }
    case 'narrator':
    default:
      return { voice: primary, pitch: 1.0 };
  }
}

const activeAudioSources = new Set<string>();
const audioListeners = new Set<() => void>();
let audioPlayingSnapshot = false;

function emitAudioState(): void {
  const next = activeAudioSources.size > 0;
  if (next === audioPlayingSnapshot) return;
  audioPlayingSnapshot = next;
  audioListeners.forEach((listener) => listener());
}

/**
 * Register or unregister an active audio playback source (TTS, pitch melody, dialogue).
 * Used by quiz auto-advance timers so they wait until audio finishes playing.
 */
export function setExternalAudioPlaying(sourceId: string, playing: boolean): void {
  if (playing) {
    activeAudioSources.add(sourceId);
  } else {
    activeAudioSources.delete(sourceId);
  }
  emitAudioState();
}

export function isAudioPlaying(): boolean {
  return audioPlayingSnapshot;
}

export function subscribeAudioPlaying(listener: () => void): () => void {
  audioListeners.add(listener);
  return () => {
    audioListeners.delete(listener);
  };
}

let speechToken = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speechStartTimer: number | null = null;
let speechPollTimer: number | null = null;
let speechWatchdogTimer: number | null = null;

function clearSpeechMonitors(): void {
  if (speechStartTimer !== null) {
    window.clearTimeout(speechStartTimer);
    speechStartTimer = null;
  }
  if (speechPollTimer !== null) {
    window.clearInterval(speechPollTimer);
    speechPollTimer = null;
  }
  if (speechWatchdogTimer !== null) {
    window.clearTimeout(speechWatchdogTimer);
    speechWatchdogTimer = null;
  }
}

/**
 * Stop any ongoing Japanese speech synthesis playback.
 */
export function stopSpeech(): void {
  speechToken += 1;
  activeUtterance = null;
  clearSpeechMonitors();
  setExternalAudioPlaying('tts', false);
  if (isNativeAndroidTts()) {
    void OfflineAudio.stop().catch(() => {
      // Ignore native stop errors
    });
    void NativeTts.stop().catch(() => {
      // Ignore native stop errors
    });
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors in restricted environments
  }
}

function getMediaPitchForRole(role: SpeakerRole): number {
  switch (role) {
    case 'female':
      return 1.06;
    case 'male':
      return 0.9;
    case 'female2':
      return 1.12;
    case 'male2':
      return 0.85;
    case 'narrator':
    default:
      return 1.0;
  }
}

/**
 * Speak a single Japanese utterance.
 * Inside the Android APK:
 *   1. Plays downloaded local MP3 immediately via hardware MediaPlayer (100% offline, immune to Android TTS bugs).
 *   2. If not downloaded yet and online, automatically downloads & caches the MP3 permanently on device then plays it.
 *   3. Falls back to native Android TextToSpeech only when offline and not yet downloaded.
 * On web browsers: uses Web Speech API (ja-JP).
 */
export function speakJapanese(
  text: string,
  rate = 0.92,
  role: SpeakerRole = 'narrator',
  onEnd?: () => void
): void {
  const clean = stripFuriganaMarkup(text).trim();
  if (!clean) {
    onEnd?.();
    return;
  }

  if (isNativeAndroidTts()) {
    speechToken += 1;
    const myToken = speechToken;
    clearSpeechMonitors();
    setExternalAudioPlaying('tts', true);

    const safeRate = Math.max(0.5, Math.min(2, rate));
    const mediaPitch = getMediaPitchForRole(role);
    const { pitch: ttsPitch } = getVoiceAndPitch(role, []);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (myToken === speechToken) {
        clearSpeechMonitors();
        setExternalAudioPlaying('tts', false);
      }
      onEnd?.();
    };

    const estimatedMs = Math.max(1500, Math.round((clean.length * 240) / safeRate) + 1800);
    speechWatchdogTimer = window.setTimeout(
      finish,
      Math.min(45000, Math.max(9000, estimatedMs * 2))
    );

    OfflineAudio.play({ text: clean, rate: safeRate, pitch: mediaPitch, allowNetwork: true })
      .then((res) => {
        if (myToken !== speechToken) {
          finish();
          return;
        }
        if (res.played || res.reason === 'interrupted') {
          finish();
          return;
        }
        // Only fall back to Android system TTS if offline & clip is not downloaded yet
        return NativeTts.speak({ text: clean, lang: 'ja-JP', rate: safeRate, pitch: ttsPitch })
          .then(() => finish())
          .catch(() => finish());
      })
      .catch(() => {
        if (myToken !== speechToken) {
          finish();
          return;
        }
        void NativeTts.speak({ text: clean, lang: 'ja-JP', rate: safeRate, pitch: ttsPitch })
          .then(() => finish())
          .catch(() => finish());
      });
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  speechToken += 1;
  const myToken = speechToken;
  clearSpeechMonitors();

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    if (myToken === speechToken) {
      activeUtterance = null;
      clearSpeechMonitors();
      setExternalAudioPlaying('tts', false);
    }
    onEnd?.();
  };

  try {
    const synth = window.speechSynthesis;
    const wasSpeaking = synth.speaking || synth.pending;
    synth.cancel();
    // Mark audio playing synchronously so quiz auto-advance timers pause immediately
    setExternalAudioPlaying('tts', true);

    const safeRate = Math.max(0.5, Math.min(2, rate));
    const estimatedMs = Math.max(
      900,
      Math.round((clean.length * 195) / safeRate) + 450
    );

    const startSpeaking = () => {
      if (myToken !== speechToken) return;
      try {
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = 'ja-JP';
        utterance.rate = safeRate;

        const jaVoices = pickJapaneseVoices();
        const { voice, pitch } = getVoiceAndPitch(role, jaVoices, 'ja');
        utterance.pitch = pitch;
        if (voice) {
          utterance.voice = voice;
        }

        // Keep strong module reference to prevent Chromium/Android GC from dropping onend
        activeUtterance = utterance;

        let hasStarted = false;
        let quietTicks = 0;
        const startedAt = Date.now();

        utterance.onstart = () => {
          if (myToken !== speechToken) return;
          hasStarted = true;
          quietTicks = 0;
        };
        utterance.onend = () => {
          if (myToken !== speechToken) return;
          finish();
        };
        utterance.onerror = (ev) => {
          if (myToken !== speechToken) return;
          // Ignore stale cancellation errors if another utterance replaced us
          if (ev.error === 'interrupted' || ev.error === 'canceled') {
            finish();
            return;
          }
          finish();
        };

        // Mobile-safe fallback monitor in case browser silently drops utterance.onend
        speechPollTimer = window.setInterval(() => {
          if (myToken !== speechToken) {
            clearSpeechMonitors();
            return;
          }
          const elapsed = Date.now() - startedAt;
          const isQuiet = !synth.speaking && !synth.pending;

          if (isQuiet) {
            quietTicks += 1;
          } else {
            quietTicks = 0;
            hasStarted = true;
          }

          if (hasStarted && quietTicks >= 3 && elapsed >= Math.min(1000, estimatedMs * 0.45)) {
            finish();
          } else if (!hasStarted && quietTicks >= 3 && elapsed >= Math.max(2600, estimatedMs)) {
            finish();
          }
        }, 250);

        const maxDurationMs = Math.min(
          35000,
          Math.max(6000, Math.round(estimatedMs * 2.2) + 3000)
        );
        speechWatchdogTimer = window.setTimeout(finish, maxDurationMs);

        synth.speak(utterance);
      } catch {
        finish();
      }
    };

    // On Chromium/Android, brief pause after cancel() avoids dropping the next utterance
    if (wasSpeaking) {
      speechStartTimer = window.setTimeout(() => {
        speechStartTimer = null;
        startSpeaking();
      }, 60);
    } else {
      startSpeaking();
    }
  } catch {
    finish();
  }
}

export interface DialogueCue {
  id: string;
  role: SpeakerRole;
  text: string;
  rate?: number;
  pauseAfterMs?: number;
}

/**
 * Sequentially play a multi-speaker Japanese dialogue with natural pauses, per-cue rate calibration,
 * and speaker pitch/voice differentiation.
 * Returns a cancel function that immediately stops playback and prevents subsequent cues.
 */
export function playDialogueSequence(
  cues: DialogueCue[],
  options: {
    rate?: number;
    onCueStart?: (cueId: string, index: number) => void;
    onComplete?: () => void;
    onError?: () => void;
  } = {}
): () => void {
  if (cues.length === 0) {
    options.onComplete?.();
    return () => {};
  }

  if (isNativeAndroidTts()) {
    let cancelled = false;
    let timerId: number | null = null;
    const baseRate = Math.max(0.5, Math.min(2, options.rate ?? 0.94));

    const cancel = () => {
      cancelled = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      setExternalAudioPlaying('dialogue', false);
      stopSpeech();
    };

    stopSpeech();
    setExternalAudioPlaying('dialogue', true);

    const speakAtNative = (idx: number) => {
      if (cancelled) return;
      if (idx >= cues.length) {
        setExternalAudioPlaying('dialogue', false);
        options.onComplete?.();
        return;
      }

      const cue = cues[idx];
      options.onCueStart?.(cue.id, idx);
      const clean = normalizeTtsText(cue.text, 'ja-JP');
      const cueRate = Math.max(0.5, Math.min(2, cue.rate ?? baseRate));
      const mediaPitch = getMediaPitchForRole(cue.role);
      const { pitch: ttsPitch } = getVoiceAndPitch(cue.role, []);

      const nextStep = () => {
        if (cancelled) return;
        const pause = cue.pauseAfterMs ?? 380;
        timerId = window.setTimeout(() => {
          timerId = null;
          speakAtNative(idx + 1);
        }, pause);
      };

      if (!clean) {
        nextStep();
        return;
      }

      OfflineAudio.play({ text: clean, rate: cueRate, pitch: mediaPitch, allowNetwork: true })
        .then((res) => {
          if (cancelled) return;
          if (res.played || res.reason === 'interrupted') {
            nextStep();
            return;
          }
          return NativeTts.speak({ text: clean, lang: 'ja-JP', rate: cueRate, pitch: ttsPitch })
            .then(() => nextStep())
            .catch(() => nextStep());
        })
        .catch(() => {
          if (cancelled) return;
          void NativeTts.speak({ text: clean, lang: 'ja-JP', rate: cueRate, pitch: ttsPitch })
            .then(() => nextStep())
            .catch(() => nextStep());
        });
    };

    speakAtNative(0);
    return cancel;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onComplete?.();
    return () => {};
  }

  let cancelled = false;
  let timerId: number | null = null;
  const baseRate = Math.max(0.5, Math.min(2, options.rate ?? 0.94));
  const jaVoices = pickJapaneseVoices();

  const cancel = () => {
    cancelled = true;
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    setExternalAudioPlaying('dialogue', false);
    stopSpeech();
  };

  stopSpeech();
  setExternalAudioPlaying('dialogue', true);

  const speakAt = (idx: number) => {
    if (cancelled) return;
    if (idx >= cues.length) {
      activeUtterance = null;
      setExternalAudioPlaying('dialogue', false);
      options.onComplete?.();
      return;
    }

    const cue = cues[idx];
    options.onCueStart?.(cue.id, idx);

    try {
      const clean = normalizeTtsText(cue.text, 'ja-JP');
      const cueRate = Math.max(0.5, Math.min(2, cue.rate ?? baseRate));
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'ja-JP';
      utterance.rate = cueRate;

      const { voice, pitch } = getVoiceAndPitch(cue.role, jaVoices, 'ja');
      utterance.pitch = pitch;
      if (voice) {
        utterance.voice = voice;
      }

      activeUtterance = utterance;

      const nextStep = () => {
        if (cancelled) return;
        const pause = cue.pauseAfterMs ?? 380;
        timerId = window.setTimeout(() => {
          timerId = null;
          speakAt(idx + 1);
        }, pause);
      };

      utterance.onend = nextStep;
      utterance.onerror = (ev) => {
        if (cancelled) return;
        // 'interrupted' / 'canceled' happen when user stops manually
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        nextStep();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      if (!cancelled) {
        activeUtterance = null;
        setExternalAudioPlaying('dialogue', false);
        options.onError?.();
      }
    }
  };

  speakAt(0);
  return cancel;
}

export function isSpeechSupported(): boolean {
  return (
    isNativeAndroidTts() ||
    (typeof window !== 'undefined' && 'speechSynthesis' in window)
  );
}

// ---------------------------------------------------------------------------
// Multi-Language Speech Synthesis (en-US, en-GB, ar-SA, ja-JP, extensible)
// ---------------------------------------------------------------------------

function pickVoicesForLang(lang: string): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  const norm = lang.toLowerCase();
  const base = norm.split('-')[0];

  const exact = voices.filter((v) => v.lang.toLowerCase() === norm);
  const family = voices.filter(
    (v) => v.lang.toLowerCase().startsWith(base) && v.lang.toLowerCase() !== norm
  );
  const combined = [...exact, ...family];
  return combined.sort((a, b) => scoreVoiceQuality(b, lang) - scoreVoiceQuality(a, lang));
}

/**
 * Speak text in any supported language locale (ja-JP, en-US, en-GB, en-AU, en-CA, ar-SA, etc.).
 * Automatically routes Japanese through speakJapanese() so Android offline MP3 packs remain active.
 */
export function speakText(
  text: string,
  lang = 'en-US',
  rate = 0.94,
  role: SpeakerRole = 'narrator',
  onEnd?: () => void
): void {
  const clean = normalizeTtsText(text, lang);
  if (!clean) {
    onEnd?.();
    return;
  }

  if (lang.toLowerCase().startsWith('ja')) {
    speakJapanese(clean, rate, role, onEnd);
    return;
  }

  if (isNativeAndroidTts()) {
    speechToken += 1;
    const myToken = speechToken;
    clearSpeechMonitors();
    setExternalAudioPlaying('tts', true);

    const safeRate = Math.max(0.5, Math.min(2, rate));
    const { pitch } = getVoiceAndPitch(role, []);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (myToken === speechToken) {
        clearSpeechMonitors();
        setExternalAudioPlaying('tts', false);
      }
      onEnd?.();
    };

    const estimatedMs = Math.max(1500, Math.round((clean.length * 95) / safeRate) + 1800);
    speechWatchdogTimer = window.setTimeout(
      finish,
      Math.min(45000, Math.max(8000, estimatedMs * 2))
    );

    NativeTts.speak({ text: clean, lang, rate: safeRate, pitch })
      .then(() => finish())
      .catch(() => finish());
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  speechToken += 1;
  const myToken = speechToken;
  clearSpeechMonitors();

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    if (myToken === speechToken) {
      activeUtterance = null;
      clearSpeechMonitors();
      setExternalAudioPlaying('tts', false);
    }
    onEnd?.();
  };

  try {
    const synth = window.speechSynthesis;
    const wasSpeaking = synth.speaking || synth.pending;
    synth.cancel();
    setExternalAudioPlaying('tts', true);

    const safeRate = Math.max(0.5, Math.min(2, rate));
    const estimatedMs = Math.max(900, Math.round((clean.length * 80) / safeRate) + 600);

    const startSpeaking = () => {
      if (myToken !== speechToken) return;
      try {
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = lang;
        utterance.rate = safeRate;

        const voices = pickVoicesForLang(lang);
        const { voice, pitch } = getVoiceAndPitch(role, voices, getLangFamilyFromLocale(lang));
        utterance.pitch = pitch;
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang || lang;
        }

        activeUtterance = utterance;
        let hasStarted = false;
        let quietTicks = 0;
        const startedAt = Date.now();

        utterance.onstart = () => {
          if (myToken !== speechToken) return;
          hasStarted = true;
          quietTicks = 0;
        };
        utterance.onend = () => {
          if (myToken !== speechToken) return;
          finish();
        };
        utterance.onerror = () => {
          if (myToken !== speechToken) return;
          finish();
        };

        speechPollTimer = window.setInterval(() => {
          if (myToken !== speechToken) {
            clearSpeechMonitors();
            return;
          }
          const elapsed = Date.now() - startedAt;
          const isQuiet = !synth.speaking && !synth.pending;
          if (isQuiet) {
            quietTicks += 1;
          } else {
            quietTicks = 0;
            hasStarted = true;
          }
          if (hasStarted && quietTicks >= 3 && elapsed >= Math.min(1000, estimatedMs * 0.45)) {
            finish();
          } else if (!hasStarted && quietTicks >= 3 && elapsed >= Math.max(2800, estimatedMs)) {
            finish();
          }
        }, 250);

        speechWatchdogTimer = window.setTimeout(
          finish,
          Math.min(45000, Math.max(7000, Math.round(estimatedMs * 2.2) + 3000))
        );

        synth.speak(utterance);
      } catch {
        finish();
      }
    };

    if (wasSpeaking) {
      speechStartTimer = window.setTimeout(() => {
        speechStartTimer = null;
        startSpeaking();
      }, 60);
    } else {
      startSpeaking();
    }
  } catch {
    finish();
  }
}

export interface MultiLangDialogueCue {
  id: string;
  role: SpeakerRole;
  text: string;
  lang?: string;
  rate?: number;
  pauseAfterMs?: number;
}

/**
 * Sequentially play a multi-speaker dialogue in any supported language locale
 * (ja-JP, en-US, en-GB, en-AU, en-CA, ar-SA, etc.) with per-cue rate calibration,
 * natural pauses, accent matching, and clean cancellation.
 */
export function playMultiLangDialogue(
  cues: MultiLangDialogueCue[],
  options: {
    defaultLang?: string;
    rate?: number;
    onCueStart?: (cueId: string, index: number) => void;
    onComplete?: () => void;
    onError?: () => void;
  } = {}
): () => void {
  const defaultLang = options.defaultLang ?? 'en-US';
  if (defaultLang.toLowerCase().startsWith('ja')) {
    return playDialogueSequence(cues, options);
  }
  if (cues.length === 0) {
    options.onComplete?.();
    return () => {};
  }

  let cancelled = false;
  let timerId: number | null = null;
  const baseRate = Math.max(0.5, Math.min(2, options.rate ?? 0.94));

  const cancel = () => {
    cancelled = true;
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    setExternalAudioPlaying('dialogue', false);
    stopSpeech();
  };

  stopSpeech();
  setExternalAudioPlaying('dialogue', true);

  const speakAt = (idx: number) => {
    if (cancelled) return;
    if (idx >= cues.length) {
      setExternalAudioPlaying('dialogue', false);
      options.onComplete?.();
      return;
    }

    const cue = cues[idx];
    options.onCueStart?.(cue.id, idx);
    const cueLang = cue.lang || defaultLang;
    const clean = normalizeTtsText(cue.text, cueLang);
    const cueRate = Math.max(0.5, Math.min(2, cue.rate ?? baseRate));

    const nextStep = () => {
      if (cancelled) return;
      const pause = cue.pauseAfterMs ?? 420;
      timerId = window.setTimeout(() => {
        timerId = null;
        speakAt(idx + 1);
      }, pause);
    };

    if (!clean) {
      nextStep();
      return;
    }

    speakText(clean, cueLang, cueRate, cue.role, nextStep);
  };

  speakAt(0);
  return cancel;
}

