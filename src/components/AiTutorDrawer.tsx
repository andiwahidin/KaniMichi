import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AiApiError,
  askAiTutor,
  buildLearnerContext,
  fetchAiAccountStatus,
  resolveAiTutorProfile,
  saveAiAgentProfile,
  subscribeAiUsageUpdated,
  type AiTutorMessage,
} from '../lib/aiTutor';
import type { AiAccountStatus, AiCoachingStyle } from '../types/curriculum';
import { speakText, stopSpeech } from '../utils/audio';

export const OPEN_AI_TUTOR_EVENT = 'leksika:open-ai-tutor';

export function openAiTutorWithPrompt(prompt?: string, language?: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(OPEN_AI_TUTOR_EVENT, {
      detail: { prompt: prompt ?? '', language },
    })
  );
}

const COACHING_STYLE_OPTIONS: {
  id: AiCoachingStyle;
  label: string;
  desc: string;
}[] = [
  {
    id: 'friendly',
    label: 'Ramah & Sabar',
    desc: 'Bahasa ringan, hangat, dan memotivasi',
  },
  {
    id: 'step-by-step',
    label: 'Detail Bertahap',
    desc: 'Uraian pelan langkah demi langkah dari dasar',
  },
  {
    id: 'examiner',
    label: 'Tegas ala Penguji',
    desc: 'Standar ujian ketat, langsung tunjukkan celah salah',
  },
];

const QUICK_GOAL_PRESETS = [
  'Lulus JLPT N5',
  'Lulus JLPT N4',
  'Lulus JLPT N3',
  'TOEFL ITP 550+',
  'IELTS Band 7.0+',
  'TOEIC 800+',
  'TOAFL 450+',
  'TOPIK I (2급)',
  'TOPIK II (4급+)',
];

const QUICK_PROMPTS: Record<string, { label: string; prompt: string }[]> = {
  ja: [
    {
      label: 'Rencana lulus JLPT N5–N4',
      prompt:
        'Buatkan panduan belajar harian 30 menit agar saya cepat paham dasar Bahasa Jepang dan yakin lulus JLPT N5 lalu N4.',
    },
    {
      label: 'Bedakan partikel は dan が',
      prompt:
        'Jelaskan perbedaan partikel は (wa) dan が (ga) dengan penjelasan paling sederhana dan 4 contoh kalimat + terjemahan Indonesia.',
    },
    {
      label: 'Cara mudah baca Dokkai JLPT',
      prompt:
        'Bagaimana strategi cepat mengerjakan soal Dokkai (membaca) JLPT agar tidak kehabisan waktu?',
    },
    {
      label: 'Latih kalimat JLPT N3',
      prompt:
        'Berikan 1 soal latihan tata bahasa JLPT N3 beserta pilihan gandanya, tunggu jawaban saya sebelum memberi kunci.',
    },
  ],
  en: [
    {
      label: 'Trik tembus TOEFL ITP 550+',
      prompt:
        'Apa 5 pola jebakan paling sering muncul di TOEFL ITP Structure & Written Expression dan cara cepat mengenalinya?',
    },
    {
      label: 'Struktur esai IELTS Band 7.5',
      prompt:
        'Ajarkan kerangka paragraf paling mudah dan aman untuk IELTS Writing Task 2 agar bisa mencapai Band 7.0–7.5.',
    },
    {
      label: 'Tips TOEFL iBT Speaking',
      prompt:
        'Berikan template jawaban 45 detik untuk TOEFL iBT Speaking Task 1 beserta contoh topik dan terjemahannya.',
    },
    {
      label: 'Bedakan Present Perfect vs Past',
      prompt:
        'Jelaskan perbedaan Present Perfect dan Simple Past secara mudah dipahami beserta contoh jebakan soal TOEIC/TOEFL.',
    },
  ],
  ar: [
    {
      label: 'Trik lulus TOAFL 450+',
      prompt:
        'Apa strategi paling efektif untuk menembus skor TOAFL 450+ di bagian Istima’, Tarakib, dan Qira’ah teks gundul?',
    },
    {
      label: 'Cara baca Arab tanpa harakat',
      prompt:
        'Ajarkan langkah praktis membaca teks Arab gundul (tanpa harakat) dengan mengenali posisi Fa’il, Maf’ul Bih, dan Idhafah.',
    },
    {
      label: 'Bedakan Inna dan Kaana',
      prompt:
        'Jelaskan perbedaan kaidah إِنَّ (Inna) dan كَانَ (Kaana) dengan contoh berharakat lengkap, transliterasi, dan terjemahan Indonesia.',
    },
    {
      label: 'Latih Tarakib TOAFL',
      prompt:
        'Berikan 1 soal Tarakib TOAFL pilihan ganda tentang I’rab, lalu tunggu jawaban saya.',
    },
  ],
  ko: [
    {
      label: 'Rencana lulus TOPIK I (2급)',
      prompt:
        'Buatkan panduan belajar harian 30–60 menit dari nol (Hangul, kosakata, tata bahasa) agar saya bisa lulus TOPIK I 2급 dengan mantap.',
    },
    {
      label: 'Bedakan partikel 은/는 dan 이/가',
      prompt:
        'Jelaskan perbedaan partikel 은/는 dan 이/가 dalam Bahasa Korea secara sederhana beserta 4 contoh kalimat Hangul, romanisasi, dan arti Indonesia.',
    },
    {
      label: 'Strategi TOPIK II 쓰기 No. 53–54',
      prompt:
        'Ajarkan struktur kalimat resmi (-(으)ㄴ/는다) dan kerangka paragraf terbaik untuk mengerjakan TOPIK II 쓰기 (Menulis) No. 53 dan No. 54.',
    },
    {
      label: 'Latih Tata Bahasa TOPIK II',
      prompt:
        'Berikan 1 soal pilihan ganda tata bahasa TOPIK II (misalnya -기 때문에 vs -(으)므로 atau -는 반면에), tunggu jawaban saya sebelum memberi pembahasan.',
    },
  ],
  all: [
    {
      label: 'Pilih jalur ujian terbaik',
      prompt:
        'Bantu saya membandingkan JLPT, TOEFL ITP/iBT, IELTS, TOEIC, TOAFL, dan TOPIK I/II serta cara menyusun jadwal belajar yang realistis.',
    },
    {
      label: 'Tips hafal kosakata cepat',
      prompt:
        'Bagaimana cara paling efektif memanfaatkan sistem SRS dan contoh kalimat agar kosakata tidak mudah lupa saat ujian?',
    },
    {
      label: 'Latihan Grammar Jepang',
      prompt:
        'Ajarkan 3 pola tata bahasa wajib JLPT N5 dengan penjelasan mudah dan contoh kalimat.',
    },
    {
      label: 'Latihan Structure TOEFL',
      prompt:
        'Berikan 1 soal TOEFL ITP Structure beserta tips cepat mencari Subject dan Verb utama.',
    },
  ],
};

export const AiTutorDrawer: React.FC = () => {
  const {
    dataset,
    activeLanguage,
    activeExamTrack,
    state,
    cloudUser,
    userProfile,
    isSupabaseEnabled,
    openAuthModal,
    updateSettings,
    updateAiTutorHistory,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [tutorLang, setTutorLang] = useState<string>(activeLanguage);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountStatus, setAccountStatus] = useState<AiAccountStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedOk, setProfileSavedOk] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const messages: AiTutorMessage[] = state.aiTutorHistory ?? [];
  const aiProfile = useMemo(
    () => resolveAiTutorProfile(state.settings.aiTutorProfile),
    [state.settings.aiTutorProfile]
  );

  const learnerContext = useMemo(
    () => buildLearnerContext(state, dataset, userProfile),
    [state, dataset, userProfile]
  );

  const refreshAccountStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const status = await fetchAiAccountStatus();
      setAccountStatus(status);
      if (status.agentProfile) {
        updateSettings({
          aiTutorProfile: {
            ...resolveAiTutorProfile(state.settings.aiTutorProfile),
            ...status.agentProfile,
          },
        });
      }
    } catch {
      // Keep last known status silently
    } finally {
      setStatusLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloudUser?.id]);

  useEffect(() => {
    if (!open) return;
    void refreshAccountStatus();
  }, [open, cloudUser?.id, refreshAccountStatus]);

  useEffect(() => {
    return subscribeAiUsageUpdated((usageToday) => {
      setAccountStatus((prev) => (prev ? { ...prev, usageToday } : prev));
    });
  }, []);

  useEffect(() => {
    setTutorLang(activeLanguage);
  }, [activeLanguage]);

  const sendMessage = async (textOverride?: string, langOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    const targetLang = langOverride ?? tutorLang;
    const nowTs = Date.now();
    const nextMessages: AiTutorMessage[] = [
      ...messages,
      { role: 'user', content: text, createdAt: nowTs },
    ];
    updateAiTutorHistory(nextMessages);
    if (!textOverride) setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await askAiTutor({
        language: targetLang,
        examTarget: activeExamTrack ?? undefined,
        messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        learnerContext,
      });
      updateAiTutorHistory([
        ...nextMessages,
        { role: 'assistant', content: res.reply, createdAt: Date.now() },
      ]);
      if (res.usageToday) {
        setAccountStatus((prev) =>
          prev ? { ...prev, isLinked: true, usageToday: res.usageToday! } : prev
        );
      }
    } catch (err) {
      if (err instanceof AiApiError && err.code === 'ACCOUNT_AI_NOT_LINKED') {
        setAccountStatus((prev) =>
          prev ? { ...prev, isLinked: false, reason: err.message } : prev
        );
      }
      setError(err instanceof Error ? err.message : 'Gagal menghubungi Tutor AI.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<{ prompt?: string; language?: string }>).detail;
      if (detail?.language) setTutorLang(detail.language);
      setOpen(true);
      if (detail?.prompt) {
        void sendMessage(detail.prompt, detail.language || activeLanguage);
      }
    };
    window.addEventListener(OPEN_AI_TUTOR_EVENT, handler);
    return () => window.removeEventListener(OPEN_AI_TUTOR_EVENT, handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLanguage, messages, learnerContext]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, loading, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const updateAiProfile = (partial: Partial<typeof aiProfile>) => {
    updateSettings({
      aiTutorProfile: {
        ...aiProfile,
        ...partial,
      },
    });
    setProfileSavedOk(false);
  };

  const handleSaveProfileToCloud = async () => {
    if (!cloudUser) {
      setProfileSavedOk(true);
      window.setTimeout(() => setProfileSavedOk(false), 2200);
      return;
    }
    setSavingProfile(true);
    try {
      const res = await saveAiAgentProfile(aiProfile);
      updateSettings({ aiTutorProfile: res.agentProfile });
      setProfileSavedOk(true);
      window.setTimeout(() => setProfileSavedOk(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan profil AI Agent.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (!open) return null;

  const isAccountLinked = Boolean(cloudUser && accountStatus?.isLinked);
  const canSendAi = Boolean(cloudUser && (accountStatus === null || accountStatus.isLinked));
  const usageToday = accountStatus?.usageToday;
  const displayMentorName = aiProfile.mentorName?.trim() || 'Tutor AI Pribadi';

  const starters = QUICK_PROMPTS[tutorLang] ?? QUICK_PROMPTS.all;
  const ttsLocale =
    tutorLang === 'ja'
      ? 'ja-JP'
      : tutorLang === 'ar'
      ? 'ar-SA'
      : tutorLang === 'ko'
      ? 'ko-KR'
      : tutorLang === 'en'
      ? state.settings.englishAccent ?? 'en-US'
      : 'id-ID';
  const hasWeakItems = Boolean(learnerContext.weakItems && learnerContext.weakItems.length > 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]">
      <div
        className="flex-1"
        onClick={() => {
          stopSpeech();
          setOpen(false);
        }}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Tutor AI Leksika"
        className="w-full max-w-lg bg-white dark:bg-[#161A22] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                  {displayMentorName}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {cloudUser
                    ? `Akun ${userProfile?.displayName || cloudUser.email}`
                    : 'Masuk akun untuk mengaktifkan AI Agent pribadi'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => void refreshAccountStatus()}
                disabled={statusLoading}
                title="Periksa ulang status AI akun"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer disabled:opacity-40"
              >
                <RefreshCw className={`w-4 h-4 ${statusLoading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setShowPrefs((v) => !v)}
                title="Atur profil AI Agent & instruksi khusus"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  showPrefs
                    ? 'bg-[#0284C7]/10 text-[#0284C7] dark:text-sky-400'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    updateAiTutorHistory([]);
                    setError(null);
                  }}
                  title="Bersihkan percakapan"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setOpen(false);
                }}
                aria-label="Tutup Tutor AI"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Clean unboxed read-only status & daily usage bar (no pills) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600 dark:text-slate-400">
            <span
              className={
                !cloudUser
                  ? 'font-semibold text-slate-500 dark:text-slate-400'
                  : isAccountLinked
                  ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                  : 'font-semibold text-amber-700 dark:text-amber-400'
              }
            >
              {!cloudUser
                ? 'Belum Masuk Akun'
                : statusLoading && !accountStatus
                ? 'Memeriksa Koneksi AI Akun...'
                : isAccountLinked
                ? `${accountStatus?.keyLabel || 'AI Akun Pribadi'} Aktif`
                : 'Koneksi AI Akun Belum Tertaut'}
            </span>
            {cloudUser && usageToday && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  Aktivitas Hari Ini: {usageToday.totalCount} sesi
                </span>
                <span aria-hidden="true">·</span>
                <span>Akses Tanpa Batas</span>
              </>
            )}
          </div>
          {cloudUser && usageToday && usageToday.totalCount > 0 && (
            <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
              Chat {usageToday.tutorCount} · Writing {usageToday.writingCount} · Speaking{' '}
              {usageToday.speakingCount} · Penjelas {usageToday.explainCount}
            </div>
          )}
        </div>

        {/* Collapsible Per-Account AI Personalization Panel */}
        {showPrefs && (
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 space-y-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#0284C7]" />
                Profil AI Agent Pribadi
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={savingProfile}
                  onClick={() => void handleSaveProfileToCloud()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                >
                  {profileSavedOk && <Check className="w-3 h-3" />}
                  {savingProfile
                    ? 'Menyimpan...'
                    : profileSavedOk
                    ? 'Tersimpan'
                    : 'Simpan Profil'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrefs(false)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Nama Panggilan Mentor AI
              </label>
              <input
                type="text"
                value={aiProfile.mentorName ?? ''}
                onChange={(e) => updateAiProfile({ mentorName: e.target.value })}
                placeholder="Contoh: Sensei Leksika / Mentor Pribadi"
                maxLength={50}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1115] text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Gaya Mengajar Tutor AI
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {COACHING_STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateAiProfile({ coachingStyle: opt.id })}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      aiProfile.coachingStyle === opt.id
                        ? 'border-[#0284C7] bg-[#0284C7]/10 text-[#0284C7] dark:text-sky-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="font-bold text-[11px] leading-tight">{opt.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Target Ujian &amp; Skor Pribadi
              </label>
              <input
                type="text"
                value={aiProfile.targetGoal}
                onChange={(e) => updateAiProfile({ targetGoal: e.target.value })}
                placeholder="Contoh: Lulus JLPT N4 dalam 3 bulan / IELTS Band 7.0"
                maxLength={100}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1115] text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              <div className="flex flex-wrap gap-1 pt-0.5">
                {QUICK_GOAL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => updateAiProfile({ targetGoal: preset })}
                    className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161A22] text-[11px] text-slate-600 dark:text-slate-300 hover:border-[#0284C7] cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Instruksi Kebiasaan Khusus Pribadi
              </label>
              <textarea
                rows={2}
                value={aiProfile.customInstructions ?? ''}
                onChange={(e) => updateAiProfile({ customInstructions: e.target.value })}
                placeholder="Contoh: Selalu tampilkan romaji di samping hiragana, dan koreksi partikel terlebih dahulu."
                maxLength={400}
                className="w-full resize-none px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1115] text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-200/80 dark:border-slate-800">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  Personalisasi dari Progres Akun
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tutor otomatis membaca level JLPT, skor ujian, dan item SRS yang sering salah
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateAiProfile({
                    personalizeWithProgress: !aiProfile.personalizeWithProgress,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer ${
                  aiProfile.personalizeWithProgress
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {aiProfile.personalizeWithProgress ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
          </div>
        )}

        {/* Language Focus Switcher */}
        <div className="px-5 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'ja', label: 'Jepang (JLPT N5–N1)' },
            { id: 'en', label: 'Inggris (TOEFL/IELTS/TOEIC)' },
            { id: 'ar', label: 'Arab (TOAFL)' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTutorLang(opt.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                tutorLang === opt.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Account Login Gate or Unlinked Account Read-Only Notice */}
        {isSupabaseEnabled && !cloudUser && (
          <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between gap-3 text-xs">
            <span className="text-slate-600 dark:text-slate-300">
              Masuk ke akun Anda untuk memakai AI Agent pribadi yang tertaut ke akun masing-masing.
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openAuthModal();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0284C7] text-white font-semibold whitespace-nowrap cursor-pointer shrink-0"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Masuk Akun
            </button>
          </div>
        )}

        {cloudUser && accountStatus && !accountStatus.isLinked && (
          <div className="px-5 py-3 border-b border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <div className="font-semibold">Koneksi AI Akun Belum Tertaut</div>
            <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-300/90">
              {accountStatus.reason ||
                'Setiap akun menggunakan koneksi Gemini masing-masing. Hubungi Administrator untuk mengaktifkan tautan AI akun Anda melalui Supabase Dashboard.'}
            </p>
          </div>
        )}

        {/* Chat Body */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] dark:text-sky-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  Halo{userProfile?.displayName ? `, ${userProfile.displayName}` : ''}! {displayMentorName} Siap Membantu
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  AI Agent ini berjalan khusus menggunakan koneksi Gemini akun Anda sendiri tanpa
                  batas kuota buatan. Tanyakan arti kosakata, tata bahasa, bacaan Arab gundul,
                  koreksi kalimat, atau minta latihan sesuai kelemahan belajar Anda.
                </p>
                {aiProfile.targetGoal && (
                  <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 pt-1">
                    Target aktif: {aiProfile.targetGoal}
                  </div>
                )}
              </div>

              {hasWeakItems && aiProfile.personalizeWithProgress && canSendAi && (
                <button
                  type="button"
                  onClick={() =>
                    void sendMessage(
                      'Berdasarkan daftar materi SRS yang masih sering saya salah di akun saya, jelaskan cara mudah mengingat 3 materi terlemah saya lalu beri 2 soal latihan singkat.'
                    )
                  }
                  className="w-full text-left p-3.5 rounded-xl border border-[#0284C7]/40 bg-sky-50/60 dark:bg-sky-950/25 hover:border-[#0284C7] transition-colors cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#0284C7] dark:text-sky-300">
                    Latih Materi Terlemah di Akun Saya ({learnerContext.weakItems?.length} item terdeteksi)
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    Tutor AI otomatis menganalisis item SRS yang sering salah dan membuatkan trik hafalan + kuis singkat.
                  </div>
                </button>
              )}

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Pilih topik cepat untuk mulai
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {starters.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => void sendMessage(s.prompt)}
                      className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#0284C7] bg-white dark:bg-[#161A22] transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {s.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {s.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.content}
                  {msg.role === 'assistant' && (
                    <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => speakText(msg.content.slice(0, 600), 'id-ID', 0.96)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Bacakan ({ttsLocale === 'id-ID' ? 'ID' : 'Audio'})
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              Tutor AI sedang menyusun penjelasan yang mudah dipahami...
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161A22] flex items-end gap-2"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!canSendAi}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            rows={2}
            placeholder={
              !cloudUser
                ? 'Masuk ke akun Anda terlebih dahulu untuk memulai sesi AI Agent pribadi...'
                : !canSendAi
                ? 'Koneksi AI akun belum tertaut — hubungi Administrator untuk mengaktifkan...'
                : 'Tulis pertanyaan, kalimat yang ingin dicek, atau soal yang belum dipahami...'
            }
            className="flex-1 resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284C7] disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim() || !canSendAi}
            className="h-11 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            Kirim
          </button>
        </form>
      </aside>
    </div>
  );
};
