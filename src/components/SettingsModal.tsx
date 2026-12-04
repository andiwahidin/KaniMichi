import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Download,
  Upload,
  FastForward,
  RotateCcw,
  Sun,
  Moon,
  Plane,
  Cloud,
  RefreshCw,
  LogOut,
  ShieldCheck,
  User as UserIcon,
  Zap,
  Headphones,
  Volume2,
  Square,
  Loader2,
  KeyRound,
  Plus,
  Trash2,
  Star,
  Power,
  Database,
  ChevronDown,
  ChevronUp,
  Sliders,
} from 'lucide-react';
import { getLevelMeta, LEVEL_TIERS, MAX_LEVEL } from '../data/curriculum';
import { useApp } from '../context/AppContext';
import {
  AiAccountStatus,
  BrowserVoiceOverrides,
  ListeningVoiceEngine,
  SrsMode,
} from '../types/curriculum';
import {
  formatIntervalShort,
  getSrsPolicy,
  resolveSrsMode,
  SRS_MODE_POLICIES,
  SRS_STAGE_NAMES,
} from '../utils/srs';
import {
  buildTwoSpeakerSampleCues,
  formatAudioSourceLabel,
  playHybridDialogue,
  stopHybridDialogue,
  type DialogueAudioSource,
  type HybridDialoguePlaybackHandle,
} from '../utils/hybridDialoguePlayer';
import {
  addAiAccountKey,
  fetchAiAccountStatus,
  manageAiAccountKey,
  unlinkAiAccountKeys,
} from '../lib/aiTutor';
import {
  clearDialogueCache,
  formatBytesShort,
  getDialogueCacheStats,
  type DialogueCacheStats,
} from '../utils/dialogueAudioCache';
import { getAvailableBrowserVoicesForLang } from '../utils/audio';
import { OfflineDownloadManager } from './OfflineDownloadManager';

export const SettingsModal: React.FC = () => {
  const {
    state,
    settingsOpen,
    setSettingsOpen,
    setActiveView,
    openAuthModal,
    updateSettings,
    changeSrsMode,
    toggleVacationMode,
    fastForwardTime,
    forceAllReviewsDue,
    jumpToLevel,
    resetProgress,
    importStateJson,
    isSupabaseEnabled,
    cloudUser,
    userProfile,
    isAdmin,
    cloudSyncing,
    lastCloudSyncAt,
    cloudError,
    signOutCloud,
    syncNow,
  } = useApp();

  const [importText, setImportText] = useState('');
  const [targetLevel, setTargetLevel] = useState<number>(state.currentLevel);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<'fresh' | 'starter' | null>(null);

  // Listening Multi-Speaker Neural Audio Preview State
  const [testLang, setTestLang] = useState<'ja' | 'en' | 'ar' | 'ko'>('en');
  const [isTestingAudio, setIsTestingAudio] = useState(false);
  const [isLoadingTestAudio, setIsLoadingTestAudio] = useState(false);
  const [testAudioSource, setTestAudioSource] = useState<DialogueAudioSource | null>(null);
  const [testAudioError, setTestAudioError] = useState<string | null>(null);
  const [testActiveSpeaker, setTestActiveSpeaker] = useState<string | null>(null);
  const testHandleRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  // Local IndexedDB Dialogue Audio Cache State
  const [cacheStats, setCacheStats] = useState<DialogueCacheStats>({
    count: 0,
    totalBytes: 0,
    geminiCount: 0,
    neuralCount: 0,
  });
  const [clearingCache, setClearingCache] = useState(false);

  // Manual Offline Browser Voice Overrides State
  const [showVoiceOverrides, setShowVoiceOverrides] = useState(false);
  const [overrideLangTab, setOverrideLangTab] = useState<'en' | 'ja' | 'ar' | 'ko'>('en');
  const [browserVoices, setBrowserVoices] = useState<
    Record<'en' | 'ja' | 'ar' | 'ko', SpeechSynthesisVoice[]>
  >({
    en: [],
    ja: [],
    ar: [],
    ko: [],
  });

  // Multi-API-Key Gemini Pool State (Admin & Regular Users)
  const [aiStatus, setAiStatus] = useState<AiAccountStatus | null>(null);
  const [loadingAiStatus, setLoadingAiStatus] = useState(false);
  const [showAddKeyForm, setShowAddKeyForm] = useState(false);
  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const [busyKeyId, setBusyKeyId] = useState<string | null>(null);
  const [keyError, setKeyError] = useState<string | null>(null);

  const refreshCacheStats = useCallback(async () => {
    const stats = await getDialogueCacheStats();
    setCacheStats(stats);
  }, []);

  const refreshAiPoolStatus = useCallback(async () => {
    if (!isSupabaseEnabled || !cloudUser) {
      setAiStatus(null);
      return;
    }
    setLoadingAiStatus(true);
    try {
      const status = await fetchAiAccountStatus();
      setAiStatus(status);
      setKeyError(null);
    } catch {
      // Keep quiet if backend/edge not configured yet
    } finally {
      setLoadingAiStatus(false);
    }
  }, [isSupabaseEnabled, cloudUser]);

  useEffect(() => {
    if (!settingsOpen) {
      if (testHandleRef.current) {
        testHandleRef.current.cancel();
        testHandleRef.current = null;
      }
      setIsTestingAudio(false);
      setIsLoadingTestAudio(false);
      setTestActiveSpeaker(null);
      setTestAudioError(null);
      return;
    }

    void refreshCacheStats();
    void refreshAiPoolStatus();

    const loadVoices = () => {
      setBrowserVoices({
        en: getAvailableBrowserVoicesForLang('en'),
        ja: getAvailableBrowserVoicesForLang('ja'),
        ar: getAvailableBrowserVoicesForLang('ar'),
        ko: getAvailableBrowserVoicesForLang('ko'),
      });
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      };
    }
  }, [settingsOpen, refreshCacheStats, refreshAiPoolStatus]);

  if (!settingsOpen) return null;

  const voiceEngine: ListeningVoiceEngine = state.settings.listeningVoiceEngine ?? 'neural-free';
  const prefetchEnabled = state.settings.listeningPrefetchNext !== false;
  const voiceOverrides: BrowserVoiceOverrides = state.settings.browserVoiceOverrides ?? {};
  const keyPool = aiStatus?.keys ?? [];
  const activeKeyCount = aiStatus?.activeKeyCount ?? 0;

  const handleAddApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedKey = newKeyValue.trim();
    if (!cleanedKey) {
      setKeyError('Masukkan Gemini API key yang valid (dimulai dengan AIza...).');
      return;
    }
    setSavingKey(true);
    setKeyError(null);
    try {
      const res = await addAiAccountKey({
        apiKey: cleanedKey,
        keyLabel: newKeyLabel.trim() || undefined,
      });
      setAiStatus((prev) =>
        prev
          ? {
              ...prev,
              isLinked: res.isLinked,
              keyLabel: res.keyLabel,
              activeKeyCount: res.activeKeyCount,
              keys: res.keys,
            }
          : prev
      );
      setNewKeyLabel('');
      setNewKeyValue('');
      setShowAddKeyForm(false);
      notify(`API key berhasil terverifikasi & ditambahkan (${res.activeKeyCount} kunci aktif).`);
    } catch (err) {
      setKeyError(err instanceof Error ? err.message : 'Gagal memverifikasi API key.');
    } finally {
      setSavingKey(false);
    }
  };

  const handleManageApiKey = async (
    keyId: string,
    operation: 'set-primary' | 'toggle-enabled' | 'remove'
  ) => {
    setBusyKeyId(keyId);
    setKeyError(null);
    try {
      const res = await manageAiAccountKey({ keyId, operation });
      setAiStatus((prev) =>
        prev
          ? {
              ...prev,
              isLinked: res.isLinked,
              keyLabel: res.keyLabel,
              activeKeyCount: res.activeKeyCount,
              keys: res.keys,
            }
          : prev
      );
      notify(
        operation === 'set-primary'
          ? 'Kunci utama Gemini diperbarui.'
          : operation === 'toggle-enabled'
          ? 'Status aktif kunci diperbarui.'
          : 'API key berhasil dihapus dari pool.'
      );
    } catch (err) {
      setKeyError(err instanceof Error ? err.message : 'Gagal memperbarui pool kunci.');
    } finally {
      setBusyKeyId(null);
    }
  };

  const handleUnlinkAllKeys = async () => {
    setBusyKeyId('__all__');
    setKeyError(null);
    try {
      const res = await unlinkAiAccountKeys();
      setAiStatus((prev) =>
        prev
          ? {
              ...prev,
              isLinked: res.isLinked,
              keyLabel: res.keyLabel,
              activeKeyCount: res.activeKeyCount,
              keys: res.keys,
            }
          : prev
      );
      notify('Seluruh API key Gemini pada akun ini telah diputuskan.');
    } catch (err) {
      setKeyError(err instanceof Error ? err.message : 'Gagal memutus semua kunci.');
    } finally {
      setBusyKeyId(null);
    }
  };

  const handleClearAudioCache = async () => {
    setClearingCache(true);
    try {
      await clearDialogueCache();
      await refreshCacheStats();
      notify('Cache audio Listening lokal berhasil dibersihkan.');
    } finally {
      setClearingCache(false);
    }
  };

  const handleVoiceOverrideChange = (
    lang: 'en' | 'ja' | 'ar' | 'ko',
    slot: 'female' | 'male' | 'narrator',
    value: string
  ) => {
    const nextLangOverrides = { ...(voiceOverrides[lang] ?? {}) };
    if (value) {
      nextLangOverrides[slot] = value;
    } else {
      delete nextLangOverrides[slot];
    }
    updateSettings({
      browserVoiceOverrides: {
        ...voiceOverrides,
        [lang]: nextLangOverrides,
      },
    });
  };

  const handleTestTwoSpeakers = () => {
    if (isTestingAudio || isLoadingTestAudio) {
      testHandleRef.current?.cancel();
      testHandleRef.current = null;
      stopHybridDialogue();
      setIsTestingAudio(false);
      setIsLoadingTestAudio(false);
      setTestActiveSpeaker(null);
      return;
    }

    const { cues, defaultLang } = buildTwoSpeakerSampleCues(
      testLang,
      state.settings.englishAccent ?? 'en-US'
    );
    setIsTestingAudio(true);
    setTestAudioSource(null);
    setTestAudioError(null);
    setTestActiveSpeaker(null);

    testHandleRef.current = playHybridDialogue(cues, {
      defaultLang,
      rate: 0.96,
      engine: voiceEngine,
      onLoadingChange: (loading) => setIsLoadingTestAudio(loading),
      onSourceResolved: (src, errMsg) => {
        setTestAudioSource(src);
        setTestAudioError(errMsg ?? null);
        void refreshCacheStats();
      },
      onCueStart: (_id, _idx, role) => {
        setTestActiveSpeaker(role === 'female' ? 'Pembicara Wanita' : 'Pembicara Pria');
      },
      onComplete: () => {
        testHandleRef.current = null;
        setIsTestingAudio(false);
        setIsLoadingTestAudio(false);
        setTestActiveSpeaker(null);
        void refreshCacheStats();
      },
      onError: () => {
        testHandleRef.current = null;
        setIsTestingAudio(false);
        setIsLoadingTestAudio(false);
        setTestActiveSpeaker(null);
      },
    });
  };

  const notify = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leksika-backup-lv${state.currentLevel}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('File cadangan progres berhasil diunduh.');
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const res = importStateJson(importText);
    if (res.ok) {
      setImportText('');
      notify('Progres berhasil dipulihkan dari JSON.');
    } else {
      notify(res.error ?? 'Gagal mengimpor data.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan & Simulasi SRS"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSettingsOpen(false);
      }}
    >
      <div className="w-full max-w-xl bg-white dark:bg-[#161A22] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Pengaturan &amp; Kontrol SRS
          </h2>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Tutup pengaturan"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {feedback && (
            <div className="px-4 py-2.5 rounded-lg bg-[#0284C7]/10 text-[#0284C7] dark:text-sky-300 font-medium">
              {feedback}
            </div>
          )}

          {/* Supabase Account & Cloud Sync */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#0284C7]" />
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Akun &amp; Sinkronisasi Cloud (Supabase)
              </h3>
            </div>

            {!isSupabaseEnabled ? (
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                <p className="text-slate-800 dark:text-slate-200 font-medium">
                  Mode Penyimpanan Lokal Aktif
                </p>
                <p>
                  Progres belajarmu tersimpan otomatis di browser ini. Atur{' '}
                  <code className="font-mono-num text-[11px] px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">
                    VITE_SUPABASE_URL
                  </code>{' '}
                  dan{' '}
                  <code className="font-mono-num text-[11px] px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">
                    VITE_SUPABASE_PUBLISHABLE_KEY
                  </code>{' '}
                  untuk mengaktifkan akun User &amp; Admin.
                </p>
              </div>
            ) : cloudUser ? (
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {isAdmin ? 'Administrator' : 'Pelajar (User)'}
                  </div>
                  <div className="font-medium text-slate-900 dark:text-white truncate">
                    {userProfile?.displayName || cloudUser.email}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {cloudUser.email}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {cloudSyncing
                      ? 'Menyinkronkan progres ke Supabase...'
                      : lastCloudSyncAt
                      ? `Terakhir sinkron: ${new Date(lastCloudSyncAt).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}`
                      : 'Sinkronisasi otomatis aktif'}
                  </div>
                </div>
                {cloudError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {cloudError}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setActiveView('profile');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    Profil Saya
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        setActiveView('admin');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#7C3AED] text-white hover:bg-[#6D28D9] cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Panel Admin
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={cloudSyncing}
                    onClick={async () => {
                      const res = await syncNow();
                      if (res.message) notify(res.message);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${cloudSyncing ? 'animate-spin' : ''}`} />
                    Sinkronkan
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOutCloud();
                      notify('Berhasil keluar dari akun.');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Keluar
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Masuk dengan akun yang telah didaftarkan Admin untuk menyinkronkan progres SRS dan Tutor AI ke Supabase.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      openAuthModal();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0284C7] text-white hover:bg-[#0369A1] cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    Masuk Akun
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Multi-API-Key Gemini Failover Pool (Admin & Regular Users) */}
          {isSupabaseEnabled && cloudUser && (
            <section className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#0284C7]" />
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Pool Multi-API-Key Gemini (Failover Otomatis)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Tambahkan hingga 10 Gemini API key terenkripsi (AES-256) pada akun {isAdmin ? 'Admin' : 'Anda'}. Jika satu kunci mencapai batas kuota (HTTP 429), sistem otomatis berpindah ke kunci aktif berikutnya di seluruh fitur AI &amp; Listening Studio.
                  </p>
                </div>
                {loadingAiStatus && (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400 shrink-0 mt-0.5" />
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-slate-600 dark:text-slate-300 font-mono-num tabular-nums">
                    <strong className="text-slate-900 dark:text-white">{activeKeyCount}</strong> kunci aktif ·{' '}
                    {keyPool.length}/10 slot terisi
                    {isAdmin && aiStatus && (
                      <>
                        {' '}· Drive:{' '}
                        <span
                          className={
                            aiStatus.driveCacheConfigured
                              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                              : 'text-amber-600 dark:text-amber-400 font-semibold'
                          }
                        >
                          {aiStatus.driveCacheConfigured ? 'Terhubung' : 'Belum diatur'}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {keyPool.length < 10 && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddKeyForm((v) => !v);
                          setKeyError(null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah Kunci
                      </button>
                    )}
                    {keyPool.length > 0 && (
                      <button
                        type="button"
                        disabled={busyKeyId === '__all__'}
                        onClick={() => void handleUnlinkAllKeys()}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg border border-rose-300 dark:border-rose-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-50 cursor-pointer"
                      >
                        Putuskan Semua
                      </button>
                    )}
                  </div>
                </div>

                {keyError && (
                  <div className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-lg px-3 py-2">
                    {keyError}
                  </div>
                )}

                {showAddKeyForm && (
                  <form
                    onSubmit={(e) => void handleAddApiKey(e)}
                    className="p-3 rounded-lg bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-700 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={newKeyLabel}
                        onChange={(e) => setNewKeyLabel(e.target.value)}
                        placeholder="Label kunci (mis. Pro Utama / Cadangan 1)"
                        maxLength={40}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F1115] text-slate-900 dark:text-white"
                      />
                      <input
                        type="password"
                        value={newKeyValue}
                        onChange={(e) => setNewKeyValue(e.target.value)}
                        placeholder="Tempel Gemini API Key (AIza...)"
                        autoComplete="off"
                        className="w-full px-3 py-2 text-xs font-mono-num rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F1115] text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Kunci dienkripsi server-side sebelum disimpan.
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddKeyForm(false);
                            setKeyError(null);
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={savingKey || !newKeyValue.trim()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                        >
                          {savingKey && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          {savingKey ? 'Memverifikasi...' : 'Simpan & Uji Kunci'}
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {keyPool.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Belum ada kunci pribadi tertaut. Tambahkan 1 atau lebih Gemini API key agar Tutor AI, Writing/Speaking, dan suara Gemini Studio tetap berjalan tanpa henti walau satu kuota habis.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200/80 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22]">
                    {keyPool.map((k) => {
                      const inCooldown =
                        typeof k.coolingDownUntil === 'number' && k.coolingDownUntil > Date.now();
                      const cooldownSecs = inCooldown
                        ? Math.max(1, Math.ceil((k.coolingDownUntil! - Date.now()) / 1000))
                        : 0;
                      const isBusy = busyKeyId === k.id;
                      return (
                        <div
                          key={k.id}
                          className="px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                              <span className="truncate">{k.label}</span>
                              {k.isPrimary && (
                                <span className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-400">
                                  · Utama
                                </span>
                              )}
                              {!k.enabled && (
                                <span className="text-[11px] font-medium text-slate-400">
                                  · Jeda
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono-num tabular-nums text-slate-500 dark:text-slate-400">
                              {k.maskedKey}
                              {inCooldown && (
                                <span className="text-amber-600 dark:text-amber-400">
                                  {' '}· Cooldown 429 ({cooldownSecs} dtk)
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {!k.isPrimary && k.enabled && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleManageApiKey(k.id, 'set-primary')}
                                title="Jadikan Kunci Utama"
                                className="inline-flex items-center gap-1 px-2 py-1 min-h-[30px] text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                              >
                                <Star className="w-3 h-3" />
                                Utama
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleManageApiKey(k.id, 'toggle-enabled')}
                              title={k.enabled ? 'Jedakan kunci' : 'Aktifkan kembali'}
                              className={`inline-flex items-center gap-1 px-2 py-1 min-h-[30px] text-[11px] font-medium rounded-md border disabled:opacity-50 cursor-pointer ${
                                k.enabled
                                  ? 'border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Power className="w-3 h-3" />
                              {k.enabled ? 'Aktif' : 'Nonaktif'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleManageApiKey(k.id, 'remove')}
                              aria-label={`Hapus kunci ${k.label}`}
                              className="p-1.5 min-h-[30px] rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SRS Pace & Unlock Policy */}
          <section className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
            {(() => {
              const activeMode = resolveSrsMode(state.settings);
              const activePolicy = getSrsPolicy(activeMode);
              const modes: SrsMode[] = ['open', 'fast', 'standard'];
              const stageRows: { stage: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; short: string }[] = [
                { stage: 1, short: 'App I' },
                { stage: 2, short: 'App II' },
                { stage: 3, short: 'App III' },
                { stage: 4, short: 'App IV' },
                { stage: 5, short: 'Guru I' },
                { stage: 6, short: 'Guru II' },
                { stage: 7, short: 'Master' },
                { stage: 8, short: 'Enlight.' },
              ];
              return (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-[#0284C7]" />
                        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                          Kecepatan &amp; Aturan Pembukaan SRS
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Berlaku serempak untuk Kurikulum Jepang, Grammar/Kana JLPT, serta Kosakata &amp; Grammar Bahasa Inggris dan Arab.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    {modes.map((m) => {
                      const p = SRS_MODE_POLICIES[m];
                      const isActive = activeMode === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            if (m === activeMode) return;
                            const res = changeSrsMode(m);
                            const details: string[] = [];
                            if (res.newlyUnlockedCount > 0) {
                              details.push(`${res.newlyUnlockedCount} pelajaran baru terbuka`);
                            }
                            if (res.rescheduledCount > 0) {
                              details.push(`${res.rescheduledCount} jadwal review disesuaikan`);
                            }
                            if (res.leveledUpTo) {
                              details.push(`naik ke Level ${res.leveledUpTo}`);
                            }
                            notify(
                              details.length > 0
                                ? `Mode SRS diubah ke ${p.label}: ${details.join(', ')}.`
                                : `Mode SRS aktif diubah ke ${p.label}.`
                            );
                          }}
                          className={`min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            isActive
                              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activePolicy.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        Buka Kanji/Kosakata:{' '}
                        <strong className="text-slate-800 dark:text-slate-200">
                          {activePolicy.unlockDepStage === 1
                            ? 'Setelah Lesson'
                            : SRS_STAGE_NAMES[activePolicy.unlockDepStage]}
                        </strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Naik Level Otomatis:{' '}
                        <strong className="text-slate-800 dark:text-slate-200">
                          90% Kanji {SRS_STAGE_NAMES[activePolicy.levelUpKanjiStage]}
                        </strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1 border-t border-slate-200/80 dark:border-slate-800">
                      {stageRows.map((row) => (
                        <div
                          key={row.stage}
                          className="text-center py-1.5 px-1 rounded bg-white dark:bg-[#161A22] border border-slate-200/70 dark:border-slate-800"
                        >
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {row.short}
                          </div>
                          <div className="font-mono-num tabular-nums text-[11px] font-bold text-slate-900 dark:text-white mt-0.5 whitespace-nowrap">
                            {formatIntervalShort(activePolicy.intervalsMs[row.stage])}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              );
            })()}
          </section>

          {/* Study Preferences */}
          <section className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Preferensi Belajar
            </h3>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Ukuran Batch Pelajaran
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Jumlah item per sesi sebelum kuis pelajaran dimulai
                </div>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                {([3, 5, 7] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => updateSettings({ lessonBatchSize: size })}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md font-mono-num transition-colors cursor-pointer ${
                      state.settings.lessonBatchSize === size
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Putar Audio Otomatis
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Otomatis melafalkan bacaan Jepang setelah jawaban bacaan benar
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSettings({ autoplayAudio: !state.settings.autoplayAudio })
                }
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  state.settings.autoplayAudio
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {state.settings.autoplayAudio ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Aksen Audio Bahasa Inggris (TTS)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Pilih aksen default untuk Kosakata, Listening, dan Studio Writing/Speaking
                </div>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                {(
                  [
                    { id: 'en-US', label: 'Amerika (US)' },
                    { id: 'en-GB', label: 'Britania (UK)' },
                  ] as const
                ).map((acc) => {
                  const active = (state.settings.englishAccent ?? 'en-US') === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => updateSettings({ englishAccent: acc.id })}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {acc.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Tampilkan Harakat Arab (Fusha)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Aktifkan harakat penuh untuk latihan Mufradat/Qawaid/Qira’ah, atau nonaktifkan untuk mode teks gundul TOAFL
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    arabicShowHarakat: state.settings.arabicShowHarakat === false,
                  })
                }
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  state.settings.arabicShowHarakat !== false
                    ? 'bg-[#059669] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {state.settings.arabicShowHarakat !== false ? 'Harakat Penuh' : 'Teks Gundul'}
              </button>
            </div>

            {/* Multi-Speaker Hybrid Listening Voice */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Suara Listening Multi-Pembicara (Hemat Token)
                  </h4>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Leksika otomatis memeriksa cache perangkat dan arsip Google Drive terlebih dahulu (0 token) sebelum menyintesis suara baru. Audio yang sudah diputar tersimpan lokal agar pemutaran ulang instan dan hemat kuota.
                </p>
              </div>

              {/* 3-Way Listening Engine Selector */}
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-1 p-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                  {(
                    [
                      { id: 'neural-free', label: 'Neural (0 Token)' },
                      { id: 'browser', label: 'Browser Offline' },
                      { id: 'gemini-ai', label: 'Gemini AI Studio' },
                    ] as const
                  ).map((opt) => {
                    const active = voiceEngine === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSettings({ listeningVoiceEngine: opt.id })}
                        className={`min-h-[36px] px-2 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#0284C7] text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {voiceEngine === 'neural-free'
                    ? 'Disarankan: memakai arsip Gemini Google Drive jika tersedia, atau suara Neural multi-pembicara gratis (0 token Gemini).'
                    : voiceEngine === 'browser'
                    ? 'Sepenuhnya offline memakai suara bawaan perangkat (0 kuota internet, 0 token Gemini).'
                    : 'Memakai arsip lokal/Drive jika sudah ada, atau menyintesis dialog 2 pembicara kualitas studio via Pool Multi-API-Key Gemini Anda.'}
                </p>
              </div>

              {/* Prefetch Next Question Toggle */}
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Siapkan Audio Soal Berikutnya Otomatis
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Prefetch soal berikutnya di latar belakang dan simpan di cache lokal agar jeda minimal
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateSettings({ listeningPrefetchNext: !prefetchEnabled })}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    prefetchEnabled
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {prefetchEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>

              {/* Local IndexedDB Audio Cache Stats & Clear */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Database className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono-num tabular-nums">
                    Cache Lokal: <strong className="text-slate-900 dark:text-white">{cacheStats.count}</strong> klip ·{' '}
                    {formatBytesShort(cacheStats.totalBytes)}
                    {cacheStats.geminiCount > 0 && ` (${cacheStats.geminiCount} Studio)`}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={clearingCache || cacheStats.count === 0}
                  onClick={() => void handleClearAudioCache()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] text-[11px] font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  {clearingCache ? 'Membersihkan...' : 'Bersihkan Cache'}
                </button>
              </div>

              {/* Collapsible Manual Browser Voice Overrides (Offline Fallback) */}
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowVoiceOverrides((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-slate-400" />
                    Pilihan Suara Perangkat (Fallback Offline)
                  </span>
                  {showVoiceOverrides ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {showVoiceOverrides && (
                  <div className="p-3 rounded-lg bg-white dark:bg-[#161A22] border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'en', label: 'Inggris' },
                          { id: 'ja', label: 'Jepang' },
                          { id: 'ar', label: 'Arab' },
                          { id: 'ko', label: 'Korea' },
                        ] as const
                      ).map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setOverrideLangTab(l.id)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                            overrideLangTab === l.id
                              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {l.label} ({browserVoices[l.id].length})
                        </button>
                      ))}
                    </div>

                    {browserVoices[overrideLangTab].length === 0 ? (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Browser ini belum mendeteksi paket suara lokal untuk bahasa tersebut. Anda tetap bisa memakai mode Neural (0 Token) atau Gemini Studio saat online.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(
                          [
                            { slot: 'female', label: 'Suara Wanita' },
                            { slot: 'male', label: 'Suara Pria' },
                            { slot: 'narrator', label: 'Narator' },
                          ] as const
                        ).map((roleItem) => {
                          const selectedVal = voiceOverrides[overrideLangTab]?.[roleItem.slot] ?? '';
                          return (
                            <label key={roleItem.slot} className="block space-y-1">
                              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                {roleItem.label}
                              </span>
                              <select
                                value={selectedVal}
                                onChange={(e) =>
                                  handleVoiceOverrideChange(
                                    overrideLangTab,
                                    roleItem.slot,
                                    e.target.value
                                  )
                                }
                                className="w-full px-2 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F1115] text-slate-900 dark:text-white truncate"
                              >
                                <option value="">Otomatis (Disarankan)</option>
                                {browserVoices[overrideLangTab].map((v) => (
                                  <option key={v.voiceURI} value={v.voiceURI}>
                                    {v.name} ({v.lang})
                                  </option>
                                ))}
                              </select>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 2-Speaker Live Voice Preview */}
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 p-0.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg">
                    {(
                      [
                        { id: 'en', label: 'Inggris' },
                        { id: 'ja', label: 'Jepang' },
                        { id: 'ar', label: 'Arab' },
                        { id: 'ko', label: 'Korea' },
                      ] as const
                    ).map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setTestLang(l.id)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                          testLang === l.id
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleTestTwoSpeakers}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      isTestingAudio
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                    }`}
                  >
                    {isLoadingTestAudio ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isTestingAudio ? (
                      <Square className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    {isLoadingTestAudio
                      ? 'Menyiapkan...'
                      : isTestingAudio
                      ? 'Hentikan Uji'
                      : 'Uji Dialog 2 Pembicara'}
                  </button>
                </div>

                {(testActiveSpeaker || testAudioSource) && (
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    {testActiveSpeaker && (
                      <span className="font-semibold text-[#0284C7] dark:text-sky-300">
                        Aktif: {testActiveSpeaker}
                      </span>
                    )}
                    {testActiveSpeaker && testAudioSource && <span aria-hidden="true">·</span>}
                    {testAudioSource && <span>{formatAudioSourceLabel(testAudioSource)}</span>}
                  </div>
                )}

                {testAudioError && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    {testAudioError}
                  </p>
                )}
              </div>
            </div>

            <OfflineDownloadManager />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Lanjut Otomatis (Jawaban Benar)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Jeda sebelum otomatis pindah ke soal berikutnya tanpa tekan Enter
                </div>
              </div>
              <div className="grid grid-cols-4 sm:inline-flex w-full sm:w-auto items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                {(
                  [
                    { ms: 1000, label: '1 dtk' },
                    { ms: 1500, label: '1.5 dtk' },
                    { ms: 2500, label: '2.5 dtk' },
                    { ms: 0, label: 'Manual' },
                  ] as const
                ).map((opt) => {
                  const activeMs = state.settings.autoAdvanceDelayMs ?? 1500;
                  return (
                    <button
                      key={opt.ms}
                      type="button"
                      onClick={() => updateSettings({ autoAdvanceDelayMs: opt.ms })}
                      className={`px-2 sm:px-2.5 py-2 sm:py-1.5 text-xs font-semibold text-center rounded-md font-mono-num transition-colors cursor-pointer whitespace-nowrap ${
                        activeMs === opt.ms
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Soal Listening Kosakata (Dengarkan &amp; Tulis)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Sertakan soal dikte audio saat kuis pelajaran, review, dan latihan kosakata
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    includeVocabListeningQuiz:
                      state.settings.includeVocabListeningQuiz === false,
                  })
                }
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  state.settings.includeVocabListeningQuiz !== false
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {state.settings.includeVocabListeningQuiz !== false ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Soal Pronunciation Kosakata (Ucap &amp; Pitch)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Sertakan soal pelafalan mikrofon atau pilih pola pitch accent saat kuis kosakata
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    includeVocabPronunciationQuiz:
                      state.settings.includeVocabPronunciationQuiz === false,
                  })
                }
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  state.settings.includeVocabPronunciationQuiz !== false
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {state.settings.includeVocabPronunciationQuiz !== false ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Tema Tampilan
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Pilih mode terang (kertas washi) atau mode gelap malam hari
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateSettings({ darkMode: !state.settings.darkMode })}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {state.settings.darkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5" /> Mode Terang
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" /> Mode Gelap
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Mode Libur (Vacation Mode)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Bekukan seluruh jadwal review SRS agar tumpukan tidak bertambah
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  toggleVacationMode();
                  notify(
                    state.settings.vacationMode
                      ? 'Mode Libur dinonaktifkan. Jadwal SRS dilanjutkan.'
                      : 'Mode Libur diaktifkan. Semua timer SRS dibekukan.'
                  );
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  state.settings.vacationMode
                    ? 'bg-amber-600 text-white'
                    : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Plane className="w-3.5 h-3.5" />
                {state.settings.vacationMode ? 'Sedang Libur' : 'Aktifkan'}
              </button>
            </div>
          </section>

          {/* Time Simulation & JLPT Level Selector */}
          <section className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Simulasi Waktu &amp; Pilih Tingkat JLPT (N5–N1)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Percepat jadwal review SRS atau langsung mulai dari tingkat JLPT N5 hingga N1 sesuai kemampuanmu saat ini.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  fastForwardTime(4);
                  notify('Jadwal SRS dimajukan +4 jam.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" />
                Majukan +4 Jam
              </button>
              <button
                type="button"
                onClick={() => {
                  fastForwardTime(24);
                  notify('Jadwal SRS dimajukan +1 hari.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" />
                Majukan +1 Hari
              </button>
              <button
                type="button"
                onClick={() => {
                  forceAllReviewsDue();
                  notify('Seluruh item aktif sekarang siap di-review!');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#0284C7]/10 text-[#0284C7] dark:text-sky-300 hover:bg-[#0284C7]/20 cursor-pointer"
              >
                Siapkan Semua Review
              </button>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {LEVEL_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setTargetLevel(tier.startLevel)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                      targetLevel >= tier.startLevel && targetLevel <= tier.endLevel
                        ? 'border-[#0284C7] bg-[#0284C7]/10 text-[#0284C7]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {tier.name}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  Buka hingga:
                </label>
                <select
                  value={targetLevel}
                  onChange={(e) => setTargetLevel(Number(e.target.value))}
                  className="px-2.5 py-1.5 text-xs font-mono-num rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1115] text-slate-900 dark:text-white"
                >
                  {Array.from({ length: MAX_LEVEL }, (_, i) => i + 1).map((lvl) => {
                    const meta = getLevelMeta(lvl);
                    return (
                      <option key={lvl} value={lvl}>
                        {meta.jlpt} · Bab {meta.unitInTier} ({meta.tier})
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    jumpToLevel(targetLevel);
                    const m = getLevelMeta(targetLevel);
                    notify(`Berhasil membuka hingga ${m.title}.`);
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  Terapkan Tingkat
                </button>
              </div>
            </div>
          </section>

          {/* Backup & Reset */}
          <section className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Cadangkan &amp; Reset Progres
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor Progres (JSON)
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset('fresh')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-rose-300 dark:border-rose-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Mulai dari Nol (JLPT N5)
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset('starter')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Muat Ulang Data Awal
              </button>
            </div>

            {confirmReset && (
              <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-rose-800 dark:text-rose-200 font-medium">
                  {confirmReset === 'fresh'
                    ? 'Yakin ingin menghapus seluruh progres dan mulai dari Level 1 kosong?'
                    : 'Muat ulang ke data latihan awal Level 1?'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(null)}
                    className="px-3 py-1 text-xs font-medium rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetProgress(confirmReset);
                      setConfirmReset(null);
                      setSettingsOpen(false);
                    }}
                    className="px-3 py-1 text-xs font-semibold rounded bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                  >
                    Ya, Reset
                  </button>
                </div>
              </div>
            )}

            <div className="pt-1 space-y-2">
              <label className="block text-xs text-slate-500 dark:text-slate-400">
                Pulihkan dari JSON (tempel isi file cadangan):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='{"currentLevel": 1, ...}'
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1115] text-slate-900 dark:text-white font-mono-num"
                />
                <button
                  type="button"
                  onClick={handleImport}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Impor
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
