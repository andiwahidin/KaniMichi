import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  Headphones,
  Loader2,
  Play,
  Search,
  Sparkles,
  Target,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { loadExamPackageManifest } from '../data/examPackageLoader';
import {
  getSyncTopicDrillCatalog,
  loadUnifiedTopicDrillCatalog,
  resolveTopicDrillEntryByKey,
} from '../data/topicDrillCatalog';
import { generateExamQuestionsWithUserAi } from '../lib/aiTutor';
import type { ActiveView } from '../types/curriculum';
import type { ExamPackageManifest } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type { AiGeneratedQuestionItem } from '../types/proficiency';
import type {
  TopicDrillCatalogEntry,
  TopicDrillMode,
  TopicDrillQuestionSource,
  TopicDrillSkill,
  TopicDrillSourceKind,
} from '../types/topicDrill';
import { formatArabicDisplay, hasArabicScript } from '../utils/arabic';
import { speakText } from '../utils/audio';
import {
  estimateOfficialBankCountFromManifest,
  getTotalOfficialQuestionsInManifest,
  loadOfficialBankQuestionsForTopic,
  pickOfficialBankBatch,
  type OfficialBankTopicPool,
} from '../utils/topicDrillBankLoader';
import { ExamFormattedText, ExamPromptRenderer, getExamChoiceBadge } from './ExamPromptRenderer';
import { TopicDrillSessionStage } from './TopicDrillSessionStage';

const LANG_LABELS: Record<SupportedLanguageId, string> = {
  ja: 'Jepang (JLPT)',
  en: 'Inggris (TOEFL/IELTS/TOEIC)',
  ar: 'Arab (TOAFL)',
  ko: 'Korea (TOPIK)',
};

const SOURCE_TABS: { id: 'all' | TopicDrillSourceKind; label: string }[] = [
  { id: 'all', label: 'Semua Materi' },
  { id: 'skill-topic', label: 'Topik Skill' },
  { id: 'grammar-point', label: 'Kaidah Tata Bahasa' },
  { id: 'exam-guide-type', label: 'Tipe Ujian Resmi' },
];

const SKILL_TABS: { id: 'all' | TopicDrillSkill; label: string }[] = [
  { id: 'all', label: 'Semua Skill' },
  { id: 'vocab', label: 'Kosakata' },
  { id: 'grammar', label: 'Tata Bahasa' },
  { id: 'reading', label: 'Membaca' },
  { id: 'listening', label: 'Menyimak' },
];

const STATUS_TABS: { id: 'all' | 'unstarted' | 'needs-work' | 'mastered'; label: string }[] = [
  { id: 'all', label: 'Semua Status' },
  { id: 'unstarted', label: 'Belum Dilatih' },
  { id: 'needs-work', label: 'Perlu Perbaikan' },
  { id: 'mastered', label: 'Dikuasai' },
];

function formatDurationLabel(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m === 0) return `${s} detik`;
  return s === 0 ? `${m} menit` : `${m}m ${s}d`;
}

function shuffleItems<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export const TopicDrillHub: React.FC = () => {
  const {
    state,
    activeLanguage,
    setActiveView,
    addAiQuestionsToBank,
    clearAiQuestionBankForTopic,
    topicDrillLaunchIntent,
    clearTopicDrillLaunchIntent,
  } = useApp();

  const [scopeLang, setScopeLang] = useState<'all' | SupportedLanguageId>(activeLanguage);
  const [catalog, setCatalog] = useState<TopicDrillCatalogEntry[]>(() => {
    const sync = getSyncTopicDrillCatalog();
    return activeLanguage === 'all' ? sync : sync.filter((e) => e.language === activeLanguage);
  });
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [examManifest, setExamManifest] = useState<ExamPackageManifest | null>(null);

  // Filter controls
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | TopicDrillSourceKind>('all');
  const [skillFilter, setSkillFilter] = useState<'all' | TopicDrillSkill>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unstarted' | 'needs-work' | 'mastered'>(
    'all'
  );
  const [visibleLimit, setVisibleLimit] = useState(36);

  // Selected topic + return link context
  const [activeEntry, setActiveEntry] = useState<TopicDrillCatalogEntry | null>(null);
  const [returnTarget, setReturnTarget] = useState<{ view: ActiveView; label: string } | null>(
    null
  );
  const [officialPool, setOfficialPool] = useState<OfficialBankTopicPool | null>(null);
  const [loadingOfficialPool, setLoadingOfficialPool] = useState(false);
  const recentBankIdsRef = useRef<Map<string, Set<string>>>(new Map());

  // Setup configuration — default to instant Official Question Bank (0ms, zero timeout)
  const [drillMode, setDrillMode] = useState<TopicDrillMode>('relaxed');
  const [questionCount, setQuestionCount] = useState<5 | 8 | 10 | 15>(10);
  const [questionSource, setQuestionSource] = useState<TopicDrillQuestionSource>('official-bank');
  const [confirmClearBank, setConfirmClearBank] = useState(false);

  // Generation & active session state
  const [generating, setGenerating] = useState(false);
  const [genStageText, setGenStageText] = useState('');
  const [genError, setGenError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [activeSession, setActiveSession] = useState<{
    sessionId: number;
    entry: TopicDrillCatalogEntry;
    questions: AiGeneratedQuestionItem[];
    mode: TopicDrillMode;
    sessionOrigin: 'official-bank' | 'saved-bank' | 'ai-fresh';
    newlyGeneratedCount: number;
  } | null>(null);

  // Load official exam package manifest once for fast catalog counts
  useEffect(() => {
    let cancelled = false;
    void loadExamPackageManifest()
      .then((m) => {
        if (!cancelled) setExamManifest(m);
      })
      .catch(() => {
        // Non-fatal
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync top-level activeLanguage when changed in header
  useEffect(() => {
    setScopeLang(activeLanguage);
  }, [activeLanguage]);

  // Load full unified catalog (Skill Topics + Exam Guide Playbooks + Grammar Points)
  useEffect(() => {
    let cancelled = false;
    setLoadingCatalog(true);
    void loadUnifiedTopicDrillCatalog(scopeLang).then((entries) => {
      if (cancelled) return;
      setCatalog(entries);
      setLoadingCatalog(false);
    });
    return () => {
      cancelled = true;
    };
  }, [scopeLang]);

  // Preload Official Question Bank pool whenever a topic is opened
  useEffect(() => {
    if (!activeEntry) {
      setOfficialPool(null);
      setLoadingOfficialPool(false);
      return;
    }
    let cancelled = false;
    setLoadingOfficialPool(true);
    void loadOfficialBankQuestionsForTopic(activeEntry)
      .then((pool) => {
        if (cancelled) return;
        setOfficialPool(pool);
        setLoadingOfficialPool(false);
      })
      .catch(() => {
        if (cancelled) return;
        setOfficialPool({ questions: [], exactMatchCount: 0, sameFormatCount: 0, totalAvailable: 0 });
        setLoadingOfficialPool(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeEntry]);

  // Consume deep-link intent from SkillTopicClassroom / GrammarHub / LanguageGrammarHub / ExamGuideView
  useEffect(() => {
    if (!topicDrillLaunchIntent) return;
    const intent = topicDrillLaunchIntent;
    clearTopicDrillLaunchIntent();

    if (intent.language) {
      setScopeLang(intent.language);
    }
    if (intent.sourceFilter) {
      setSourceFilter(intent.sourceFilter);
    }
    if (intent.autoStartMode) {
      setDrillMode(intent.autoStartMode);
    }
    if (intent.returnView) {
      setReturnTarget({
        view: intent.returnView,
        label: intent.returnLabel || 'Kembali ke Materi',
      });
    } else {
      setReturnTarget(null);
    }

    if (intent.drillTopicKey) {
      void resolveTopicDrillEntryByKey(intent.drillTopicKey).then((resolved) => {
        if (resolved) {
          setActiveEntry(resolved);
          setActiveSession(null);
          setGenError(null);
          setConfirmClearBank(false);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicDrillLaunchIntent]);

  // Index saved AI questions by drillTopicKey
  const savedQuestionsByTopic = useMemo(() => {
    const map = new Map<string, AiGeneratedQuestionItem[]>();
    for (const q of state.aiQuestionBank ?? []) {
      if (!q.drillTopicKey) continue;
      const list = map.get(q.drillTopicKey) ?? [];
      list.push(q);
      map.set(q.drillTopicKey, list);
    }
    return map;
  }, [state.aiQuestionBank]);

  const progressMap = state.topicDrillProgress ?? {};

  // Keep source choice valid when switching activeEntry or loading official pool
  useEffect(() => {
    if (!activeEntry) return;
    const saved = savedQuestionsByTopic.get(activeEntry.drillTopicKey) ?? [];
    const officialQs = officialPool?.questions ?? [];
    const wrongIds = new Set(progressMap[activeEntry.drillTopicKey]?.wrongQuestionIds ?? []);
    const wrongCount =
      saved.filter((q) => wrongIds.has(q.id)).length +
      officialQs.filter((q) => wrongIds.has(q.id)).length;

    if (questionSource === 'saved-bank' && saved.length === 0) {
      setQuestionSource(officialQs.length > 0 || loadingOfficialPool ? 'official-bank' : 'ai-fresh');
    } else if (questionSource === 'wrong-only' && wrongCount === 0) {
      setQuestionSource(
        officialQs.length > 0 || loadingOfficialPool
          ? 'official-bank'
          : saved.length > 0
          ? 'saved-bank'
          : 'ai-fresh'
      );
    } else if (
      questionSource === 'official-bank' &&
      !loadingOfficialPool &&
      officialPool &&
      officialPool.totalAvailable === 0
    ) {
      setQuestionSource(saved.length > 0 ? 'saved-bank' : 'ai-fresh');
    }
  }, [activeEntry, savedQuestionsByTopic, progressMap, questionSource, officialPool, loadingOfficialPool]);

  // Clamp AI-fresh count to max 10 when switching to AI generation
  useEffect(() => {
    if ((questionSource === 'ai-fresh' || questionSource === 'mixed') && questionCount > 10) {
      setQuestionCount(10);
    }
  }, [questionSource, questionCount]);

  // Aggregate summary metrics for header strip
  const catalogStats = useMemo(() => {
    let mastered = 0;
    let totalSaved = 0;
    let accSum = 0;
    let accCount = 0;
    for (const e of catalog) {
      const saved = savedQuestionsByTopic.get(e.drillTopicKey);
      if (saved) totalSaved += saved.length;
      const rec = progressMap[e.drillTopicKey];
      if (rec?.masteredAt) mastered += 1;
      if (rec && rec.totalAnswered > 0) {
        accSum += Math.round((rec.totalCorrect / rec.totalAnswered) * 100);
        accCount += 1;
      }
    }
    return {
      totalTopics: catalog.length,
      totalOfficialQuestions: getTotalOfficialQuestionsInManifest(examManifest, scopeLang),
      mastered,
      totalSaved,
      avgAccuracyPct: accCount > 0 ? Math.round(accSum / accCount) : null,
    };
  }, [catalog, savedQuestionsByTopic, progressMap, examManifest, scopeLang]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((entry) => {
      if (sourceFilter !== 'all' && entry.sourceKind !== sourceFilter) return false;
      if (skillFilter !== 'all' && entry.skill !== skillFilter) return false;

      const rec = progressMap[entry.drillTopicKey];
      if (statusFilter === 'unstarted' && rec && rec.attempts > 0) return false;
      if (statusFilter === 'mastered' && !rec?.masteredAt) return false;
      if (statusFilter === 'needs-work') {
        const hasWrong = (rec?.wrongQuestionIds?.length ?? 0) > 0;
        const lowBest = rec && rec.bestScorePct !== null && rec.bestScorePct < 75;
        if (!hasWrong && !lowBest) return false;
      }

      if (q) {
        const hay = `${entry.title} ${entry.subtitle} ${entry.code} ${entry.categoryLabel} ${entry.blueprint.formatLabel} ${entry.examVariants.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog, sourceFilter, skillFilter, statusFilter, searchQuery, progressMap]);

  const visibleEntries = useMemo(
    () => filteredCatalog.slice(0, visibleLimit),
    [filteredCatalog, visibleLimit]
  );

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleLimit(36);
  }, [scopeLang, sourceFilter, skillFilter, statusFilter, searchQuery]);

  const cancelGeneration = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setGenerating(false);
    setGenStageText('');
  };

  const launchDrillSession = async (
    entry: TopicDrillCatalogEntry,
    requestedSource: TopicDrillQuestionSource,
    requestedCount: 5 | 8 | 10 | 15,
    requestedMode: TopicDrillMode
  ) => {
    setGenError(null);
    const saved = savedQuestionsByTopic.get(entry.drillTopicKey) ?? [];
    const rec = progressMap[entry.drillTopicKey];
    const wrongIdSet = new Set(rec?.wrongQuestionIds ?? []);

    // Fast path 1: Official Question Bank (0ms, zero timeout!)
    if (requestedSource === 'official-bank') {
      const pool =
        officialPool && activeEntry?.drillTopicKey === entry.drillTopicKey
          ? officialPool
          : await loadOfficialBankQuestionsForTopic(entry);
      if (pool.questions.length === 0) {
        setGenError(
          'Bank soal resmi untuk topik ini belum tersedia. Pilih "Buat Batch Segar AI" di bawah.'
        );
        return;
      }

      const seenSet = recentBankIdsRef.current.get(entry.drillTopicKey) ?? new Set<string>();
      const picked = pickOfficialBankBatch(pool.questions, requestedCount, {
        excludeIds: seenSet,
        prioritizeIds: wrongIdSet,
      });

      // Remember served IDs so "Batch Berikutnya" rotates smoothly through the bank
      const nextSeen = new Set(seenSet);
      for (const q of picked) nextSeen.add(q.id);
      if (nextSeen.size >= pool.questions.length) {
        nextSeen.clear();
        for (const q of picked) nextSeen.add(q.id);
      }
      recentBankIdsRef.current.set(entry.drillTopicKey, nextSeen);

      setActiveSession({
        sessionId: Date.now(),
        entry,
        questions: picked,
        mode: requestedMode,
        sessionOrigin: 'official-bank',
        newlyGeneratedCount: 0,
      });
      return;
    }

    // Fast path 2: Saved AI bank
    if (requestedSource === 'saved-bank') {
      if (saved.length === 0) {
        setGenError('Belum ada soal AI tersimpan untuk topik ini. Pilih "Bank Soal Resmi" atau "Buat Batch Segar AI".');
        return;
      }
      const picked = shuffleItems(saved).slice(0, Math.min(requestedCount, saved.length));
      setActiveSession({
        sessionId: Date.now(),
        entry,
        questions: picked,
        mode: requestedMode,
        sessionOrigin: 'saved-bank',
        newlyGeneratedCount: 0,
      });
      return;
    }

    // Fast path 3: Wrong-only queue (pulls missed questions from BOTH Official Bank and Saved AI Bank)
    const officialForWrong =
      officialPool && activeEntry?.drillTopicKey === entry.drillTopicKey
        ? officialPool.questions
        : (await loadOfficialBankQuestionsForTopic(entry)).questions;
    const wrongById = new Map<string, AiGeneratedQuestionItem>();
    for (const q of [...officialForWrong, ...saved]) {
      if (wrongIdSet.has(q.id) && !wrongById.has(q.id)) {
        wrongById.set(q.id, q);
      }
    }
    const wrongPool = Array.from(wrongById.values());

    if (requestedSource === 'wrong-only') {
      if (wrongPool.length === 0) {
        setGenError('Tidak ada antrean soal salah untuk topik ini.');
        return;
      }
      const picked = shuffleItems(wrongPool).slice(0, Math.min(requestedCount, wrongPool.length));
      setActiveSession({
        sessionId: Date.now(),
        entry,
        questions: picked,
        mode: requestedMode,
        sessionOrigin: 'official-bank',
        newlyGeneratedCount: 0,
      });
      return;
    }

    // Mixed mode or AI Fresh Generation (cap fresh AI batch at 10 for reliability)
    const aiBatchCap = Math.min(requestedCount, 10);
    const carryOverWrong =
      requestedSource === 'mixed'
        ? shuffleItems(wrongPool).slice(0, Math.min(Math.floor(aiBatchCap / 2), wrongPool.length))
        : [];
    const needFreshCount = Math.max(1, aiBatchCap - carryOverWrong.length);

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setGenerating(true);
    setGenStageText('Menyusun cetak biru format resmi & contoh rujukan materi...');

    const stageTimer = window.setTimeout(() => {
      setGenStageText('Menghasilkan soal baru dengan AI & memverifikasi kunci jawaban...');
    }, 1800);

    try {
      const bp = entry.blueprint;
      const topicContextLines = [
        bp.topicFocusSummary,
        ...bp.formulaOrRules.map((r) => `- ${r}`),
        `Rubrik Resmi: ${bp.officialRubricExample}`,
      ].join('\n');

      const avoidPrompts = saved.slice(0, 18).map((q) => q.prompt);

      const res = await generateExamQuestionsWithUserAi({
        mode: 'drilling-batch',
        language: entry.language,
        variantId: entry.variantId,
        sectionId: bp.sectionId,
        subTypeId: bp.subTypeId,
        subTypeLabel: bp.subTypeLabel,
        topicContext: topicContextLines,
        drillTopicKey: entry.drillTopicKey,
        strictFormat: bp.canonicalFormat,
        blueprintExample: {
          prompt: bp.referenceExample.prompt,
          promptSub: bp.referenceExample.promptSub,
          passageText: bp.referenceExample.passageText,
          dialogueLines: bp.referenceExample.dialogueLines,
          choices: bp.referenceExample.choices,
          correctAnswer: bp.referenceExample.correctAnswer,
        },
        includeListening: bp.includeListening,
        count: needFreshCount,
        avoidPrompts,
        signal: controller.signal,
      });

      const taggedFresh: AiGeneratedQuestionItem[] = res.questions.map((q) => ({
        ...q,
        drillTopicKey: entry.drillTopicKey,
        canonicalFormat: bp.canonicalFormat,
        origin: 'topic-drilling',
      }));

      // Auto-save freshly verified questions into the topic bank immediately
      const addedCount = addAiQuestionsToBank(taggedFresh);
      const sessionQuestions = [...carryOverWrong, ...taggedFresh].slice(0, aiBatchCap);

      if (sessionQuestions.length === 0) {
        setGenError('AI belum menghasilkan soal yang lolos verifikasi format. Anda bisa langsung berlatih dari Bank Soal Resmi di bawah.');
        return;
      }

      setActiveSession({
        sessionId: Date.now(),
        entry,
        questions: sessionQuestions,
        mode: requestedMode,
        sessionOrigin: 'ai-fresh',
        newlyGeneratedCount: addedCount,
      });
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setGenError(
        err instanceof Error
          ? err.message
          : 'Gagal membuat soal drilling AI. Anda bisa langsung berlatih dari Bank Soal Resmi tanpa menunggu.'
      );
    } finally {
      window.clearTimeout(stageTimer);
      setGenerating(false);
      setGenStageText('');
      abortRef.current = null;
    }
  };

  // =========================================================================
  // VIEW 3: ACTIVE SESSION STAGE
  // =========================================================================
  if (activeSession) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <TopicDrillSessionStage
          key={activeSession.sessionId}
          entry={activeSession.entry}
          questions={activeSession.questions}
          mode={activeSession.mode}
          sessionOrigin={activeSession.sessionOrigin}
          newlyGeneratedCount={activeSession.newlyGeneratedCount}
          onExitToSetup={() => setActiveSession(null)}
          onStartNextBankBatch={
            (officialPool?.totalAvailable ?? 0) > 0
              ? () => {
                  const target = activeSession.entry;
                  const currentMode = activeSession.mode;
                  setActiveSession(null);
                  setQuestionSource('official-bank');
                  void launchDrillSession(target, 'official-bank', questionCount, currentMode);
                }
              : undefined
          }
          onStartFreshBatch={() => {
            const target = activeSession.entry;
            const currentMode = activeSession.mode;
            setActiveSession(null);
            setQuestionSource('ai-fresh');
            void launchDrillSession(
              target,
              'ai-fresh',
              questionCount > 10 ? 10 : questionCount,
              currentMode
            );
          }}
          onRetryWrongQuestions={(wrongList) => {
            setActiveSession({
              sessionId: Date.now(),
              entry: activeSession.entry,
              questions: wrongList,
              mode: activeSession.mode,
              sessionOrigin: activeSession.sessionOrigin,
              newlyGeneratedCount: 0,
            });
          }}
        />
      </main>
    );
  }

  // =========================================================================
  // VIEW 2: PRE-SESSION BLUEPRINT PREVIEW & CONFIGURATOR (60 / 40 SPLIT)
  // =========================================================================
  if (activeEntry) {
    const bp = activeEntry.blueprint;
    const isArabic = activeEntry.language === 'ar';
    const savedForTopic = savedQuestionsByTopic.get(activeEntry.drillTopicKey) ?? [];
    const officialQuestions = officialPool?.questions ?? [];
    const officialAvailable = officialPool?.totalAvailable ?? 0;
    const rec = progressMap[activeEntry.drillTopicKey];
    const wrongIds = new Set(rec?.wrongQuestionIds ?? []);
    const wrongCount =
      savedForTopic.filter((q) => wrongIds.has(q.id)).length +
      officialQuestions.filter((q) => wrongIds.has(q.id)).length;
    const estimatedTimerSec = questionCount * activeEntry.targetSecPerItem;
    const showHarakat = state.settings.arabicShowHarakat !== false;
    const renderRefText = (raw: string) =>
      isArabic || hasArabicScript(raw) ? formatArabicDisplay(raw, showHarakat) : raw;
    const countChoices: (5 | 8 | 10 | 15)[] =
      questionSource === 'ai-fresh' || questionSource === 'mixed'
        ? [5, 8, 10]
        : [5, 8, 10, 15];

    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Breadcrumb Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                cancelGeneration();
                setActiveEntry(null);
                setGenError(null);
                setConfirmClearBank(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Semua Katalog Drilling Topik
            </button>
            {returnTarget && (
              <>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  /
                </span>
                <button
                  type="button"
                  onClick={() => {
                    cancelGeneration();
                    setActiveView(returnTarget.view);
                  }}
                  className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer whitespace-nowrap"
                >
                  {returnTarget.label}
                </button>
              </>
            )}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {LANG_LABELS[activeEntry.language]} · {activeEntry.code} · {bp.sectionLabel}
          </div>
        </div>

        {/* Topic Title Header */}
        <header className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white [text-wrap:balance]">
            {activeEntry.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
            {activeEntry.subtitle}
          </p>
        </header>

        {/* Two-Zone Split: 60% Format Blueprint Preview | 40% Session Configurator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT ZONE (60%): Authentic Format Blueprint & Material Reference Example */}
          <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                Cetak Biru Format Terkunci · {bp.formatLabel}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bp.formatSummary}
              </p>
            </div>

            {/* Worked Example Mirror Preview */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Contoh Rujukan Asli Materi & Format Resmi
                </span>
                {bp.referenceExample.dialogueLines &&
                  bp.referenceExample.dialogueLines.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const txt = bp.referenceExample.dialogueLines!
                          .map((l) => l.text)
                          .join('. ');
                        speakText(
                          txt,
                          activeEntry.language === 'ja'
                            ? 'ja-JP'
                            : activeEntry.language === 'ar'
                            ? 'ar-SA'
                            : activeEntry.language === 'ko'
                            ? 'ko-KR'
                            : 'en-US'
                        );
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Dengar Contoh Dialog
                    </button>
                  )}
              </div>

              {bp.referenceExample.passageText && (
                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line ${
                    isArabic ? 'font-ar text-right text-base' : ''
                  }`}
                >
                  <ExamFormattedText
                    text={bp.referenceExample.passageText}
                    transformText={renderRefText}
                  />
                </div>
              )}

              {bp.referenceExample.dialogueLines &&
                bp.referenceExample.dialogueLines.length > 0 && (
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                    {bp.referenceExample.dialogueLines.slice(0, 5).map((ln, idx) => (
                      <div key={idx} dir={isArabic ? 'rtl' : 'ltr'}>
                        <span className="font-bold text-sky-700 dark:text-sky-400">
                          {ln.speaker}:{' '}
                        </span>
                        <span className="text-slate-800 dark:text-slate-200">
                          {renderRefText(ln.text)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

              <ExamPromptRenderer
                prompt={bp.referenceExample.prompt}
                promptSub={bp.referenceExample.promptSub}
                format={bp.canonicalFormat}
                isArabic={isArabic}
                transformText={renderRefText}
              />

              {bp.referenceExample.choices && bp.referenceExample.choices.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  {bp.referenceExample.choices.map((c, idx) => (
                    <div
                      key={idx}
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className="flex items-start gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-slate-800 dark:text-slate-200"
                    >
                      <span className="font-mono-num font-bold text-slate-500 dark:text-slate-400">
                        {getExamChoiceBadge(activeEntry.language, idx, bp.canonicalFormat)}.
                      </span>
                      <span className="break-words">{renderRefText(c)}</span>
                    </div>
                  ))}
                </div>
              )}

              {bp.referenceExample.correctAnswer && (
                <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  Kunci Contoh: {renderRefText(bp.referenceExample.correctAnswer)}
                </div>
              )}
            </div>

            {/* Concise Core Rules / Formulas */}
            {bp.formulaOrRules.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Pola & Kaidah yang Diuji
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {bp.formulaOrRules.map((rule, idx) => (
                    <li key={idx} className="leading-relaxed">
                      • {rule}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* RIGHT ZONE (40%): Session Configurator & Topic Mastery */}
          <aside className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Pengaturan Sesi Drilling
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Target tempo resmi:{' '}
                <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-200">
                  {activeEntry.targetSecPerItem} detik/soal
                </span>
              </p>
            </div>

            {/* Source Selection */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Sumber Soal
              </div>
              <div className="grid grid-cols-1 gap-2">
                {/* Primary Default: Official Question Bank (Instant, Zero Timeout) */}
                <button
                  type="button"
                  disabled={!loadingOfficialPool && officialAvailable === 0}
                  onClick={() => setQuestionSource('official-bank')}
                  className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors ${
                    !loadingOfficialPool && officialAvailable === 0
                      ? 'opacity-50 cursor-not-allowed border-slate-200 dark:border-slate-800'
                      : questionSource === 'official-bank'
                      ? 'border-sky-600 dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/40 cursor-pointer'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <span className="inline-flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                      Bank Soal Resmi (Instan)
                    </span>
                    <span className="font-mono-num text-sky-700 dark:text-sky-400 shrink-0">
                      {loadingOfficialPool ? 'Memuat...' : `${officialAvailable} soal`}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Langsung mulai tanpa menunggu AI · format resmi terverifikasi.
                  </div>
                </button>

                {wrongCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuestionSource('wrong-only')}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      questionSource === 'wrong-only'
                        ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900 dark:text-white">
                      <span>Fokus Ulangi Soal Salah</span>
                      <span className="font-mono-num text-rose-600 dark:text-rose-400">
                        {wrongCount} soal
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Antrean khusus butir yang masih keliru pada sesi sebelumnya.
                    </div>
                  </button>
                )}

                {savedForTopic.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuestionSource('saved-bank')}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      questionSource === 'saved-bank'
                        ? 'border-sky-600 dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900 dark:text-white">
                      <span>Bank AI Tersimpan</span>
                      <span className="font-mono-num text-slate-600 dark:text-slate-300">
                        {savedForTopic.length} soal
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Mulai instan dari koleksi soal AI yang sudah tersimpan untuk topik ini.
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setQuestionSource('ai-fresh')}
                  className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                    questionSource === 'ai-fresh'
                      ? 'border-sky-600 dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <span>Buat Batch Segar AI (Opsional)</span>
                    <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Buat variasi baru dengan Gemini sesuai cetak biru, otomatis tersimpan.
                  </div>
                </button>
              </div>
            </div>

            {/* Question Count Segmented Control */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Jumlah Soal per Sesi
              </div>
              <div
                className={`grid ${
                  countChoices.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
                } gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800`}
              >
                {countChoices.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`py-2 rounded-md font-mono-num text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      questionCount === cnt
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cnt} Soal
                  </button>
                ))}
              </div>
            </div>

            {/* Mode Selection: Relaxed vs Official Exam Timer */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Mode Pengerjaan
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDrillMode('relaxed')}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    drillMode === 'relaxed'
                      ? 'border-sky-600 dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Mode Santai
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    Koreksi instan & Tutor AI tiap soal.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDrillMode('timed')}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    drillMode === 'timed'
                      ? 'border-sky-600 dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-bold text-slate-900 dark:text-white">
                    <span>Timer Resmi</span>
                    <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug font-mono-num">
                    {formatDurationLabel(estimatedTimerSec)} · nilai akhir.
                  </div>
                </button>
              </div>
            </div>

            {/* Error State with 1-click Instant Official Bank Fallback */}
            {genError && (
              <div className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/35 space-y-2.5 text-xs text-rose-700 dark:text-rose-300">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{genError}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {officialAvailable > 0 && questionSource !== 'official-bank' && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuestionSource('official-bank');
                        void launchDrillSession(activeEntry, 'official-bank', questionCount, drillMode);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5" />
                      Mulai Instan dari Bank Soal ({officialAvailable} soal)
                    </button>
                  )}
                  {savedForTopic.length > 0 && questionSource !== 'saved-bank' && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuestionSource('saved-bank');
                        void launchDrillSession(activeEntry, 'saved-bank', questionCount, drillMode);
                      }}
                      className="font-bold underline cursor-pointer"
                    >
                      Atau gunakan {savedForTopic.length} soal AI tersimpan
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Primary Action CTA / Honest Multi-Stage Loading */}
            {generating ? (
              <div className="rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-4 space-y-3">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-sky-800 dark:text-sky-300">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{genStageText || 'Menyiapkan soal AI sesuai cetak biru...'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={cancelGeneration}
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                  >
                    Batalkan Pembuatan
                  </button>
                  {officialAvailable > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        cancelGeneration();
                        setQuestionSource('official-bank');
                        void launchDrillSession(activeEntry, 'official-bank', questionCount, drillMode);
                      }}
                      className="text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      Langsung Pakai Bank Soal ({officialAvailable} soal) →
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={questionSource === 'official-bank' && loadingOfficialPool}
                onClick={() =>
                  void launchDrillSession(activeEntry, questionSource, questionCount, drillMode)
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
              >
                {questionSource === 'official-bank' && loadingOfficialPool ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Menyiapkan Bank Soal...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    {questionSource === 'official-bank'
                      ? `Mulai Instan dari Bank Soal (${Math.min(questionCount, officialAvailable)} Soal)`
                      : questionSource === 'saved-bank'
                      ? `Mulai dari Bank AI (${Math.min(questionCount, savedForTopic.length)} Soal)`
                      : questionSource === 'wrong-only'
                      ? `Ulangi Soal Salah (${Math.min(questionCount, wrongCount)} Soal)`
                      : `Buat & Mulai Drilling AI (${Math.min(questionCount, 10)} Soal)`}
                  </>
                )}
              </button>
            )}

            {/* Topic Progress Strip */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  Statistik Topik Ini
                </span>
                {rec?.masteredAt ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Dikuasai
                  </span>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400">
                    Target kuasai ≥ 80% (min. 5 soal)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Terbaik</div>
                  <div className="font-mono-num font-bold text-slate-900 dark:text-white mt-0.5">
                    {rec?.bestScorePct !== null && rec?.bestScorePct !== undefined
                      ? `${rec.bestScorePct}%`
                      : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Rata-rata</div>
                  <div className="font-mono-num font-bold text-slate-900 dark:text-white mt-0.5">
                    {rec?.avgSecPerQuestion ? `${rec.avgSecPerQuestion}d/soal` : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Bank Tersedia</div>
                  <div className="font-mono-num font-bold text-slate-900 dark:text-white mt-0.5">
                    {officialAvailable + savedForTopic.length} soal
                  </div>
                </div>
              </div>

              {savedForTopic.length > 0 && (
                <div className="pt-2">
                  {confirmClearBank ? (
                    <div className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900">
                      <span className="text-rose-700 dark:text-rose-300 font-medium">
                        Hapus {savedForTopic.length} soal bank topik ini?
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setConfirmClearBank(false)}
                          className="text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            clearAiQuestionBankForTopic(activeEntry.drillTopicKey);
                            setConfirmClearBank(false);
                            setQuestionSource('ai-fresh');
                          }}
                          className="text-rose-700 dark:text-rose-400 font-bold cursor-pointer"
                        >
                          Ya, Hapus
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearBank(true)}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Kosongkan bank soal topik ini
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    );
  }

  // =========================================================================
  // VIEW 1: UNIFIED TOPIC DRILL CATALOG
  // =========================================================================
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header & Quiet Quantitative Summary */}
      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white [text-wrap:balance]">
            Drilling Topik Berbasis Bank Soal Resmi &amp; AI
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Latih topik skill, kaidah tata bahasa, atau tipe soal ujian secara instan dari ribuan
            butir Bank Soal Resmi terverifikasi, atau buat variasi tambahan dengan AI kapan saja.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-300 font-mono-num">
          <span>
            <strong className="text-sky-700 dark:text-sky-400">
              {catalogStats.totalOfficialQuestions.toLocaleString('id-ID')}
            </strong>{' '}
            soal bank resmi
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span>
            <strong className="text-slate-900 dark:text-white">{catalogStats.totalTopics}</strong>{' '}
            topik siap
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span>
            <strong className="text-emerald-700 dark:text-emerald-400">
              {catalogStats.mastered}
            </strong>{' '}
            dikuasai
          </span>
          {catalogStats.avgAccuracyPct !== null && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span>
                Rata-rata{' '}
                <strong className="text-slate-900 dark:text-white">
                  {catalogStats.avgAccuracyPct}%
                </strong>
              </span>
            </>
          )}
        </div>
      </header>

      {/* Filter Bar */}
      <section className="space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari topik, pola tata bahasa, atau tipe ujian (mis. Kanji, Bintang ★, Written Expression, TOAFL, TOPIK)..."
              className="w-full pl-10 pr-4 py-2.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>

          {/* Language Scope Filter (only shown when header is on 'all' or to switch quickly) */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar shrink-0">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'ja', label: 'Jepang' },
                { id: 'en', label: 'Inggris' },
                { id: 'ar', label: 'Arab' },
                { id: 'ko', label: 'Korea' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScopeLang(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  scopeLang === opt.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Source, Skill, and Status Segmented Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
            {SOURCE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSourceFilter(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  sourceFilter === t.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
            {SKILL_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSkillFilter(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  skillFilter === t.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
            {STATUS_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusFilter(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  statusFilter === t.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      {loadingCatalog && catalog.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <Loader2 className="w-5 h-5 animate-spin text-sky-600 mx-auto" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            Memuat katalog topik dan kaidah...
          </div>
        </div>
      ) : filteredCatalog.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Tidak ada topik yang cocok dengan filter ini
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Coba bersihkan kata kunci pencarian atau pilih sumber materi "Semua Materi".
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSourceFilter('all');
              setSkillFilter('all');
              setStatusFilter('all');
            }}
            className="mt-2 inline-flex items-center px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
          >
            Atur Ulang Filter
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Menampilkan{' '}
              <strong className="font-mono-num text-slate-700 dark:text-slate-200">
                {visibleEntries.length}
              </strong>{' '}
              dari{' '}
              <strong className="font-mono-num text-slate-700 dark:text-slate-200">
                {filteredCatalog.length}
              </strong>{' '}
              topik
            </span>
            {loadingCatalog && (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Melengkapi katalog tata bahasa...
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleEntries.map((entry) => {
              const saved = savedQuestionsByTopic.get(entry.drillTopicKey) ?? [];
              const bankCount = estimateOfficialBankCountFromManifest(examManifest, entry);
              const rec = progressMap[entry.drillTopicKey];
              const wrongCount = rec?.wrongQuestionIds?.length ?? 0;
              const sourceLabel =
                entry.sourceKind === 'skill-topic'
                  ? 'Topik Skill'
                  : entry.sourceKind === 'grammar-point'
                  ? 'Kaidah'
                  : 'Tipe Ujian';

              return (
                <article
                  key={entry.drillTopicKey}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="space-y-2 min-w-0">
                    {/* Quiet unboxed metadata line */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                      <span>{sourceLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{entry.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num shrink-0">{entry.targetSecPerItem}d/soal</span>
                    </div>

                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                      {entry.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {entry.subtitle}
                    </p>

                    {/* Locked Format Line */}
                    <div className="flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 pt-1">
                      {entry.skill === 'listening' ? (
                        <Headphones className="w-3.5 h-3.5 shrink-0" />
                      ) : entry.skill === 'reading' ? (
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Target className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="truncate">Format: {entry.blueprint.formatLabel}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 min-w-0 truncate">
                      {rec?.masteredAt ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Dikuasai · {rec.bestScorePct}%
                        </span>
                      ) : rec && rec.attempts > 0 ? (
                        <span className="font-mono-num">
                          Terbaik {rec.bestScorePct}%{wrongCount > 0 ? ` · ${wrongCount} salah` : ''}
                        </span>
                      ) : bankCount > 0 || saved.length > 0 ? (
                        <span className="inline-flex items-center gap-1 font-mono-num text-slate-600 dark:text-slate-300">
                          <Database className="w-3 h-3 shrink-0 text-sky-600 dark:text-sky-400" />
                          {bankCount + saved.length} soal siap
                        </span>
                      ) : (
                        <span>Siap dilatih</span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveEntry(entry);
                        setReturnTarget(null);
                        setGenError(null);
                        setConfirmClearBank(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                    >
                      Buka & Drill
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredCatalog.length > visibleLimit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + 36)}
                className="px-5 py-2.5 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                Tampilkan 36 Topik Lagi ({filteredCatalog.length - visibleLimit} tersisa)
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  );
};
