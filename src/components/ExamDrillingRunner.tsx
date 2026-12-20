import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  KeyRound,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Target,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildDrillingQuestionPool,
  type DrillingQuestionEntry,
  formatExamClock,
  getExamVariantMeta,
  isProductiveQuestion,
  isQuestionAnswerCorrect,
  loadAllPackagesForVariant,
} from '../data/examPackageLoader';
import {
  AiApiError,
  buildLearnerContext,
  fetchAiAccountStatus,
  generateExamQuestionsWithUserAi,
} from '../lib/aiTutor';
import { buildVirtualAiBankPackage } from '../utils/proficiencyEngine';
import {
  ExamFormattedText,
  ExamPromptRenderer,
  getExamChoiceBadge,
} from './ExamPromptRenderer';
import type {
  AiProductiveTaskGrade,
  DrillingSessionRecord,
  ExamPackageManifestItem,
  ExamVariantId,
  FullExamPackage,
} from '../types/examPackage';
import type { SpeakerRole } from '../types/listening';
import { formatArabicDisplay } from '../utils/arabic';
import { stopSpeech } from '../utils/audio';
import {
  buildExamDialogueCues,
  formatAccentBadge,
  getExamListeningAudioProfile,
} from '../utils/examAudioProfile';
import {
  type DialogueAudioSource,
  type HybridDialoguePlaybackHandle,
  playHybridDialogue,
  prefetchHybridDialogue,
  stopHybridDialogue,
} from '../utils/hybridDialoguePlayer';
import type { RepairedAiQuestionPayload } from '../lib/aiTutor';
import { ActiveSpeakerStage } from './ActiveSpeakerStage';
import { AiExplainButton } from './AiExplainButton';
import { AiQuestionComplaintPanel } from './AiQuestionComplaintPanel';
import {
  AiRubricGradeCard,
  ExamProductiveTaskStage,
  gradeProductiveTaskWithAi,
  type SpeakingAudioCapture,
} from './ExamProductiveTaskStage';

interface ExamDrillingRunnerProps {
  variantId: ExamVariantId;
  manifestItems: ExamPackageManifestItem[];
  initialSectionId?: string;
  initialSubTypeId?: string;
  autoStart?: boolean;
  onConsumeAutoStart?: () => void;
  onGoToWeakness?: () => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const ExamDrillingRunner: React.FC<ExamDrillingRunnerProps> = ({
  variantId,
  manifestItems,
  initialSectionId,
  initialSubTypeId,
  autoStart = false,
  onConsumeAutoStart,
  onGoToWeakness,
}) => {
  const {
    state,
    dataset,
    userProfile,
    cloudUser,
    recordExamDrillingSession,
    addAiQuestionsToBank,
    updateAiQuestionInBank,
    removeAiQuestionFromBank,
    clearAiQuestionBankForVariant,
  } = useApp();
  const variantMeta = getExamVariantMeta(variantId);
  const isArabic = variantMeta.language === 'ar';
  const defaultEnLocale = state.settings.englishAccent ?? 'en-US';

  const [packages, setPackages] = useState<FullExamPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Configuration state
  const [selectedSectionId, setSelectedSectionId] = useState<string>(initialSectionId ?? 'all');
  const [selectedSubTypeId, setSelectedSubTypeId] = useState<string>(initialSubTypeId ?? 'all');
  const [filterMode, setFilterMode] = useState<'all' | 'wrong' | 'unattempted'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'official' | 'ai-bank'>('all');
  const [sessionSize, setSessionSize] = useState<10 | 20 | 30>(10);

  // Strict user-key AI Question Bank generator state
  const [userHasAiKey, setUserHasAiKey] = useState<boolean | null>(null);
  const [generatingAiBank, setGeneratingAiBank] = useState(false);
  const [genElapsedSec, setGenElapsedSec] = useState(0);
  const genAbortRef = useRef<AbortController | null>(null);
  const [aiGenNotice, setAiGenNotice] = useState<string | null>(null);
  const [aiGenError, setAiGenError] = useState<string | null>(null);
  const [confirmClearAiBank, setConfirmClearAiBank] = useState(false);

  // Active drilling state
  const [sessionItems, setSessionItems] = useState<DrillingQuestionEntry[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, number | string>>({});
  const [draftShortAnswer, setDraftShortAnswer] = useState('');
  const [productiveDrafts, setProductiveDrafts] = useState<Record<string, string>>({});
  const [productiveAudioMap, setProductiveAudioMap] = useState<Record<string, SpeakingAudioCapture>>({});
  const [aiEvaluations, setAiEvaluations] = useState<Record<string, AiProductiveTaskGrade>>({});
  const [gradingAi, setGradingAi] = useState(false);
  const [aiGradeError, setAiGradeError] = useState<string | null>(null);
  const [itemTimes, setItemTimes] = useState<Record<string, number>>({});
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(Date.now());
  const [sessionStartedAt, setSessionStartedAt] = useState<number>(Date.now());
  const [completedRecord, setCompletedRecord] = useState<DrillingSessionRecord | null>(null);

  // Helpers for listening & Arabic
  const [showTranscript, setShowTranscript] = useState(false);
  const [showHarakat, setShowHarakat] = useState(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [activeSpeakerRole, setActiveSpeakerRole] = useState<SpeakerRole | null>(null);
  const [audioSource, setAudioSource] = useState<DialogueAudioSource | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const playbackHandleRef = useRef<HybridDialoguePlaybackHandle | null>(null);

  const voiceEngine = state.settings.listeningVoiceEngine ?? 'neural-free';
  const prefetchEnabled = state.settings.listeningPrefetchNext !== false;

  // Sync external pre-selection (e.g. from Weakness Analytics "Latih Sekarang")
  useEffect(() => {
    if (initialSectionId) setSelectedSectionId(initialSectionId);
    if (initialSubTypeId) setSelectedSubTypeId(initialSubTypeId);
  }, [initialSectionId, initialSubTypeId]);

  // Reset when variant changes
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setSessionItems(null);
    setCompletedRecord(null);
    if (!initialSectionId) setSelectedSectionId('all');
    if (!initialSubTypeId) setSelectedSubTypeId('all');

    loadAllPackagesForVariant(variantId)
      .then((loaded) => {
        if (!active) return;
        setPackages(loaded);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Gagal memuat bank soal latihan.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [variantId, initialSectionId, initialSubTypeId]);

  // Check whether the signed-in user has their own linked Gemini API key
  useEffect(() => {
    let active = true;
    if (!cloudUser) {
      setUserHasAiKey(false);
      return;
    }
    fetchAiAccountStatus()
      .then((res) => {
        if (active) setUserHasAiKey(Boolean(res.isLinked));
      })
      .catch(() => {
        if (active) setUserHasAiKey(false);
      });
    return () => {
      active = false;
    };
  }, [cloudUser]);

  // Reset AI bank feedback notices when variant changes
  useEffect(() => {
    setAiGenNotice(null);
    setAiGenError(null);
    setConfirmClearAiBank(false);
  }, [variantId]);

  // Permanent user-generated AI Question Bank for this variant
  const aiBankItemsForVariant = useMemo(
    () => (state.aiQuestionBank ?? []).filter((q) => q.variantId === variantId),
    [state.aiQuestionBank, variantId]
  );

  const virtualAiPackage = useMemo(
    () => buildVirtualAiBankPackage(variantId, state.aiQuestionBank ?? []),
    [variantId, state.aiQuestionBank]
  );

  const activePackages = useMemo(() => {
    if (sourceFilter === 'official') return packages;
    if (sourceFilter === 'ai-bank') return virtualAiPackage ? [virtualAiPackage] : [];
    return virtualAiPackage ? [...packages, virtualAiPackage] : packages;
  }, [packages, sourceFilter, virtualAiPackage]);

  const stopAudio = useCallback(() => {
    if (playbackHandleRef.current) {
      playbackHandleRef.current.cancel();
      playbackHandleRef.current = null;
    }
    stopHybridDialogue();
    stopSpeech();
    setIsPlayingAudio(false);
    setIsLoadingAudio(false);
    setActiveSpeakerRole(null);
  }, []);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  // Reset source badge & silently prefetch next listening question in drilling session
  useEffect(() => {
    setAudioSource(null);
    setFallbackReason(null);
    if (!sessionItems || !prefetchEnabled || voiceEngine === 'browser') return;
    const nextEntry = sessionItems[currentIdx + 1];
    if (!nextEntry?.stimulus?.audioLines?.length) return;
    const fallbackLocale =
      variantMeta.language === 'ja'
        ? 'ja-JP'
        : variantMeta.language === 'ar'
        ? 'ar-SA'
        : variantMeta.language === 'ko'
        ? 'ko-KR'
        : defaultEnLocale;
    const { cues, resolvedLocale, effectiveRate } = buildExamDialogueCues(
      nextEntry.stimulus,
      variantId,
      nextEntry.question.subTypeId,
      fallbackLocale
    );
    prefetchHybridDialogue(cues, {
      defaultLang: resolvedLocale,
      rate: effectiveRate,
      engine: voiceEngine,
    });
  }, [currentIdx, defaultEnLocale, prefetchEnabled, sessionItems, variantId, variantMeta.language, voiceEngine]);

  // Derive wrong & attempted IDs for this variant
  const wrongIds = useMemo(
    () => new Set(state.examWrongQuestionIds?.[variantId] ?? []),
    [state.examWrongQuestionIds, variantId]
  );

  const attemptedIds = useMemo(() => {
    const ids = new Set<string>();
    for (const att of state.fullExamAttempts ?? []) {
      if (att.variantId !== variantId) continue;
      for (const qId of Object.keys(att.answers ?? {})) {
        ids.add(qId);
      }
    }
    return ids;
  }, [state.fullExamAttempts, variantId]);

  // Extract section & sub-type hierarchy from manifest items for this variant
  const catalogStructure = useMemo(() => {
    const sectionsMap = new Map<
      string,
      {
        id: string;
        title: string;
        subTypes: { id: string; label: string; totalAvailable: number }[];
      }
    >();

    if (sourceFilter !== 'ai-bank') {
      for (const m of manifestItems) {
        if (m.variantId !== variantId) continue;
        for (const st of m.subTypes) {
          let sec = sectionsMap.get(st.sectionId);
          if (!sec) {
            sec = { id: st.sectionId, title: st.sectionTitle, subTypes: [] };
            sectionsMap.set(st.sectionId, sec);
          }
          const existingSt = sec.subTypes.find((x) => x.id === st.id);
          if (existingSt) {
            existingSt.totalAvailable += st.count;
          } else {
            sec.subTypes.push({ id: st.id, label: st.label, totalAvailable: st.count });
          }
        }
      }
    }

    if (sourceFilter !== 'official' && virtualAiPackage) {
      for (const sec of virtualAiPackage.sections) {
        let targetSec = sectionsMap.get(sec.id);
        if (!targetSec) {
          targetSec = { id: sec.id, title: sec.title, subTypes: [] };
          sectionsMap.set(sec.id, targetSec);
        }
        for (const q of sec.questions) {
          const existingSt = targetSec.subTypes.find((x) => x.id === q.subTypeId);
          if (existingSt) {
            existingSt.totalAvailable += 1;
          } else {
            targetSec.subTypes.push({
              id: q.subTypeId,
              label: q.subTypeLabel,
              totalAvailable: 1,
            });
          }
        }
      }
    }

    return Array.from(sectionsMap.values());
  }, [manifestItems, sourceFilter, variantId, virtualAiPackage]);

  const visibleSubTypes = useMemo(() => {
    if (selectedSectionId === 'all') {
      return catalogStructure.flatMap((s) =>
        s.subTypes.map((st) => ({ ...st, sectionId: s.id, sectionTitle: s.title }))
      );
    }
    const found = catalogStructure.find((s) => s.id === selectedSectionId);
    return found
      ? found.subTypes.map((st) => ({ ...st, sectionId: found.id, sectionTitle: found.title }))
      : [];
  }, [catalogStructure, selectedSectionId]);

  // Auto-reset stale section/sub-type when switching sourceFilter (e.g. Paket Resmi <-> Bank AI)
  useEffect(() => {
    if (loading) return;
    if (
      selectedSectionId !== 'all' &&
      !catalogStructure.some((s) => s.id === selectedSectionId)
    ) {
      setSelectedSectionId('all');
      setSelectedSubTypeId('all');
      return;
    }
    if (
      selectedSubTypeId !== 'all' &&
      !visibleSubTypes.some((st) => st.id === selectedSubTypeId)
    ) {
      setSelectedSubTypeId('all');
    }
  }, [catalogStructure, loading, selectedSectionId, selectedSubTypeId, visibleSubTypes]);

  useEffect(() => {
    setAiGenError(null);
  }, [sourceFilter, selectedSectionId, selectedSubTypeId]);

  useEffect(() => {
    if (!generatingAiBank) {
      setGenElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => {
      setGenElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [generatingAiBank]);

  useEffect(() => {
    return () => {
      genAbortRef.current?.abort();
    };
  }, []);

  const handleCancelAiGeneration = () => {
    genAbortRef.current?.abort();
    genAbortRef.current = null;
  };

  const handleGenerateFreshAiQuestions = async () => {
    genAbortRef.current?.abort();
    const controller = new AbortController();
    genAbortRef.current = controller;
    setGeneratingAiBank(true);
    setGenElapsedSec(0);
    setAiGenError(null);
    setAiGenNotice(null);
    try {
      const includeListening =
        selectedSectionId === 'all' || /listen|chokai|choukai|istima|masmu/i.test(selectedSectionId);
      const selectedSubMeta =
        selectedSubTypeId !== 'all'
          ? visibleSubTypes.find((st) => st.id === selectedSubTypeId)
          : undefined;
      const res = await generateExamQuestionsWithUserAi({
        mode: 'drilling-batch',
        language: variantMeta.language,
        variantId,
        sectionId: selectedSectionId === 'all' ? undefined : selectedSectionId,
        subTypeId: selectedSubTypeId === 'all' ? undefined : selectedSubTypeId,
        subTypeLabel: selectedSubMeta?.label,
        count: 8,
        includeListening,
        signal: controller.signal,
      });
      if (!res.questions || res.questions.length === 0) {
        throw new Error('Model AI belum mengembalikan soal valid. Coba ulangi beberapa saat lagi.');
      }
      addAiQuestionsToBank(res.questions);
      setAiGenNotice(
        `+${res.questions.length} soal segar berhasil ditambahkan ke Bank Soal AI Anda (1 panggilan via kunci Anda${
          res.usedKeyLabel ? `: ${res.usedKeyLabel}` : ''
        }).`
      );
    } catch (err) {
      if (err instanceof AiApiError && err.code === 'REQUEST_ABORTED') {
        setAiGenNotice('Pembuatan soal AI dibatalkan.');
      } else {
        const msg =
          err instanceof AiApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Gagal membuat soal segar AI. Pastikan Anda login dan menautkan Gemini API Key pribadi di Pengaturan.';
        setAiGenError(msg);
      }
    } finally {
      if (genAbortRef.current === controller) {
        genAbortRef.current = null;
      }
      setGeneratingAiBank(false);
    }
  };

  const startDrilling = useCallback(
    (overrideSection?: string, overrideSubType?: string, overrideFilter?: 'all' | 'wrong' | 'unattempted') => {
      if (activePackages.length === 0) {
        if (sourceFilter === 'ai-bank') {
          setAiGenError(
            'Bank Soal AI untuk ujian ini masih kosong. Klik "Buat 8 Soal Segar AI" atau pilih sumber "Semua".'
          );
        }
        return;
      }
      const secId = overrideSection ?? selectedSectionId;
      const stId = overrideSubType ?? selectedSubTypeId;
      const filt = overrideFilter ?? filterMode;

      let pool = buildDrillingQuestionPool(activePackages, {
        sectionId: secId,
        subTypeId: stId,
        filter: filt,
        wrongIds,
        attemptedIds,
        limit: sessionSize,
      });

      // Fallback 1: relax priority filter ('wrong'/'unattempted' -> 'all')
      if (pool.length === 0 && filt !== 'all') {
        pool = buildDrillingQuestionPool(activePackages, {
          sectionId: secId,
          subTypeId: stId,
          filter: 'all',
          wrongIds,
          attemptedIds,
          limit: sessionSize,
        });
      }

      // Fallback 2: if a specific sub-type has no items in this source (e.g. Bank AI), drill the whole section
      if (pool.length === 0 && stId !== 'all') {
        pool = buildDrillingQuestionPool(activePackages, {
          sectionId: secId,
          subTypeId: 'all',
          filter: 'all',
          wrongIds,
          attemptedIds,
          limit: sessionSize,
        });
        if (pool.length > 0) {
          setSelectedSubTypeId('all');
        }
      }

      // Fallback 3: if a specific section has no items in this source, drill all available sections in activePackages
      if (pool.length === 0 && secId !== 'all') {
        pool = buildDrillingQuestionPool(activePackages, {
          sectionId: 'all',
          subTypeId: 'all',
          filter: 'all',
          wrongIds,
          attemptedIds,
          limit: sessionSize,
        });
        if (pool.length > 0) {
          setSelectedSectionId('all');
          setSelectedSubTypeId('all');
        }
      }

      if (pool.length === 0) {
        setAiGenError(
          sourceFilter === 'ai-bank'
            ? 'Bank Soal AI untuk ujian ini masih kosong. Klik "Buat 8 Soal Segar AI" atau pilih sumber "Semua Sumber".'
            : 'Belum ada soal yang cocok dengan kombinasi seksi dan filter sumber ini.'
        );
        return;
      }

      setAiGenError(null);
      stopAudio();
      setSessionItems(pool);
      setCurrentIdx(0);
      setSubmittedAnswers({});
      setDraftShortAnswer('');
      setProductiveDrafts({});
      setProductiveAudioMap({});
      setAiEvaluations({});
      setAiGradeError(null);
      setItemTimes({});
      setShowTranscript(false);
      setCompletedRecord(null);
      const now = Date.now();
      setSessionStartedAt(now);
      setQuestionStartedAt(now);
    },
    [
      activePackages,
      attemptedIds,
      filterMode,
      selectedSectionId,
      selectedSubTypeId,
      sessionSize,
      sourceFilter,
      stopAudio,
      wrongIds,
    ]
  );

  // Auto-start when redirected from Weakness Analytics "Latih Sekarang"
  useEffect(() => {
    if (autoStart && !loading && activePackages.length > 0 && !sessionItems) {
      startDrilling(initialSectionId, initialSubTypeId, 'all');
      onConsumeAutoStart?.();
    }
  }, [
    activePackages.length,
    autoStart,
    initialSectionId,
    initialSubTypeId,
    loading,
    onConsumeAutoStart,
    sessionItems,
    startDrilling,
  ]);

  const handlePlayAudio = (entry: DrillingQuestionEntry) => {
    if (!entry.stimulus?.audioLines?.length) return;
    if (isPlayingAudio || isLoadingAudio) {
      stopAudio();
      return;
    }
    const fallbackLocale =
      variantMeta.language === 'ja'
        ? 'ja-JP'
        : variantMeta.language === 'ar'
        ? 'ar-SA'
        : variantMeta.language === 'ko'
        ? 'ko-KR'
        : defaultEnLocale;
    const { cues, resolvedLocale, effectiveRate } = buildExamDialogueCues(
      entry.stimulus,
      variantId,
      entry.question.subTypeId,
      fallbackLocale
    );
    setIsPlayingAudio(true);
    setFallbackReason(null);
    playbackHandleRef.current = playHybridDialogue(cues, {
      defaultLang: resolvedLocale,
      rate: effectiveRate,
      engine: voiceEngine,
      onLoadingChange: setIsLoadingAudio,
      onSourceResolved: (source, reason) => {
        setAudioSource(source);
        setFallbackReason(reason ?? null);
      },
      onCueStart: (_cueId, _idx, role) => {
        setActiveSpeakerRole(role);
      },
      onComplete: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        setActiveSpeakerRole(null);
        playbackHandleRef.current = null;
      },
      onError: () => {
        setIsPlayingAudio(false);
        setIsLoadingAudio(false);
        setActiveSpeakerRole(null);
        playbackHandleRef.current = null;
      },
    });
  };

  const handleSubmitChoice = (qId: string, value: number | string) => {
    if (submittedAnswers[qId] !== undefined) return;
    const secSpent = Math.max(2, Math.round((Date.now() - questionStartedAt) / 1000));
    setSubmittedAnswers((prev) => ({ ...prev, [qId]: value }));
    setItemTimes((prev) => ({ ...prev, [qId]: secSpent }));
  };

  const handleEvaluateProductiveWithAi = async (entry: DrillingQuestionEntry) => {
    const q = entry.question;
    const textResponse = (productiveDrafts[q.id] ?? '').trim();
    const audioCapture = productiveAudioMap[q.id];
    setGradingAi(true);
    setAiGradeError(null);
    try {
      const learnerContext = buildLearnerContext(state, dataset, userProfile);
      const grade = await gradeProductiveTaskWithAi({
        question: q,
        stimulus: entry.stimulus,
        variantId,
        language: variantMeta.language,
        textResponse,
        audioCapture,
        learnerContext,
      });
      const secSpent = Math.max(5, Math.round((Date.now() - questionStartedAt) / 1000));
      setAiEvaluations((prev) => ({ ...prev, [q.id]: grade }));
      setSubmittedAnswers((prev) => ({
        ...prev,
        [q.id]: textResponse || grade.transcript || '(Rekaman suara dinilai AI)',
      }));
      setItemTimes((prev) => ({ ...prev, [q.id]: secSpent }));
    } catch (err) {
      setAiGradeError(
        err instanceof Error
          ? err.message
          : 'Gagal menilai jawaban dengan AI. Pastikan API key Gemini sudah tertaut.'
      );
    } finally {
      setGradingAi(false);
    }
  };

  const handleFinishSession = () => {
    if (!sessionItems) return;
    stopAudio();
    const elapsedSec = Math.max(1, Math.round((Date.now() - sessionStartedAt) / 1000));
    let correctCount = 0;

    const outcomes = sessionItems.map((entry) => {
      const ok = isQuestionAnswerCorrect(
        entry.question,
        submittedAnswers[entry.question.id],
        aiEvaluations[entry.question.id]
      );
      if (ok) correctCount += 1;
      return {
        questionId: entry.question.id,
        sectionId: entry.section.id,
        sectionTitle: entry.section.title,
        subTypeId: entry.question.subTypeId,
        subTypeLabel: entry.question.subTypeLabel,
        correct: ok,
        timeSec: itemTimes[entry.question.id] ?? Math.max(4, Math.round(elapsedSec / sessionItems.length)),
      };
    });

    const first = sessionItems[0];
    const subLabel =
      selectedSubTypeId === 'all'
        ? selectedSectionId === 'all'
          ? 'Campuran Semua Komponen'
          : first.section.title
        : first.question.subTypeLabel;

    const record: DrillingSessionRecord = {
      id: `drill-${variantId}-${Date.now()}`,
      variantId,
      language: variantMeta.language,
      sectionId: selectedSectionId === 'all' ? first.section.id : selectedSectionId,
      sectionTitle: selectedSectionId === 'all' ? 'Campuran Seksi' : first.section.title,
      subTypeId: selectedSubTypeId === 'all' ? first.question.subTypeId : selectedSubTypeId,
      subTypeLabel: subLabel,
      correct: correctCount,
      total: sessionItems.length,
      elapsedSec,
      completedAt: Date.now(),
    };

    recordExamDrillingSession(record, outcomes);
    setCompletedRecord(record);
  };

  const renderArabicSafe = (txt: string) => (isArabic ? formatArabicDisplay(txt, showHarakat) : txt);

  if (loading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-sky-600" />
        <p className="text-sm font-medium">Menyiapkan bank soal drilling {variantMeta.label}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20 text-sm text-rose-700 dark:text-rose-300">
        {error}
      </div>
    );
  }

  // ============================================================================
  // SUMMARY VIEW AFTER DRILLING SESSION
  // ============================================================================
  if (completedRecord && sessionItems) {
    const pct = Math.round((completedRecord.correct / Math.max(1, completedRecord.total)) * 100);
    return (
      <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-8 space-y-6">
        <div className="space-y-1.5 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Sesi Drilling Selesai · {variantMeta.label}
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white break-words">
            {completedRecord.subTypeLabel}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Statistik penguasaan dan daftar soal salah otomatis diperbarui di tab Analisis Kelemahan.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
          <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Akurasi</div>
            <div
              className={`text-xl sm:text-3xl font-extrabold font-mono-num mt-1 ${
                pct >= 75
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : pct >= 55
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {pct}%
            </div>
          </div>
          <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Benar</div>
            <div className="text-xl sm:text-3xl font-extrabold font-mono-num text-slate-900 dark:text-white mt-1">
              {completedRecord.correct}/{completedRecord.total}
            </div>
          </div>
          <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Durasi</div>
            <div className="text-xl sm:text-3xl font-extrabold font-mono-num text-slate-900 dark:text-white mt-1">
              {formatExamClock(completedRecord.elapsedSec)}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => startDrilling()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Latih Lagi Sub-Tipe Ini
          </button>
          <button
            type="button"
            onClick={() => {
              setSessionItems(null);
              setCompletedRecord(null);
            }}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Pilih Komponen Lain
          </button>
          {onGoToWeakness && (
            <button
              type="button"
              onClick={onGoToWeakness}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-sky-200 dark:border-sky-900 text-sm font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 cursor-pointer"
            >
              Lihat Peta Kelemahan →
            </button>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // ACTIVE DRILLING QUESTION VIEW (INSTANT FEEDBACK + UNLIMITED AUDIO REPLAY)
  // ============================================================================
  if (sessionItems && sessionItems[currentIdx]) {
    const entry = sessionItems[currentIdx];
    const q = entry.question;
    const stim = entry.stimulus;
    const isProd = isProductiveQuestion(q);
    const userAnswer = submittedAnswers[q.id];
    const currentAiEval = aiEvaluations[q.id];
    const isAnswered = userAnswer !== undefined;
    const isCorrect = isAnswered && isQuestionAnswerCorrect(q, userAnswer, currentAiEval);
    const hasSplitPassage = Boolean(
      stim &&
        ((stim.paragraphs && stim.paragraphs.length > 0) ||
          stim.kind === 'passage' ||
          stim.kind === 'notice' ||
          stim.kind === 'table')
    );
    const hasAudioStim = Boolean(stim && stim.audioLines && stim.audioLines.length > 0);
    const correctText = isProd
      ? q.sampleOutlineId || ''
      : q.format === 'short-answer' && q.acceptedAnswers?.length
      ? q.acceptedAnswers[0]
      : q.choices[q.answerIndex];

    return (
      <div className="space-y-4 pb-12">
        {/* Top Drilling Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 sm:px-4 py-3 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setSessionItems(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white shrink-0 min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar Drilling</span>
              <span className="sm:hidden">Keluar</span>
            </button>
            <span className="text-slate-300 dark:text-slate-700 shrink-0">·</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {q.subTypeLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono-num shrink-0">
            {isArabic && (
              <button
                type="button"
                onClick={() => setShowHarakat((v) => !v)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-sans font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {showHarakat ? 'Harakat: ON' : 'Gundul'}
              </button>
            )}
            <span className="font-bold text-slate-900 dark:text-white">
              {currentIdx + 1}/{sessionItems.length}
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">
              {Object.entries(submittedAnswers).filter(([id, ans]) => {
                const found = sessionItems.find((x) => x.question.id === id);
                return found ? isQuestionAnswerCorrect(found.question, ans, aiEvaluations[id]) : false;
              }).length}{' '}
              Benar
            </span>
          </div>
        </div>

        {/* Workspace */}
        <div
          className={
            hasSplitPassage
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
              : 'max-w-4xl mx-auto'
          }
        >
          {hasSplitPassage && stim && (
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 lg:max-h-[calc(100vh-160px)] lg:overflow-y-auto space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
                  <BookOpen className="w-3.5 h-3.5" />
                  {entry.packageTitle}
                </div>
                <h3
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className="text-lg font-bold text-slate-900 dark:text-white mt-1"
                >
                  {renderArabicSafe(stim.title)}
                </h3>
              </div>
              <div
                dir={isArabic ? 'rtl' : 'ltr'}
                className={`space-y-4 text-slate-800 dark:text-slate-200 ${
                  isArabic ? 'text-base sm:text-lg leading-[2.1]' : 'text-sm leading-7'
                }`}
              >
                {stim.paragraphs?.map((p, i) => (
                  <p key={i} className="whitespace-pre-line">
                    <ExamFormattedText text={p} transformText={renderArabicSafe} />
                  </p>
                ))}
              </div>
            </div>
          )}

          <div
            className={`${
              hasSplitPassage ? 'lg:col-span-5' : 'w-full'
            } rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-5`}
          >
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {entry.packageTitle} · {entry.section.title}
            </div>

            {/* Unlimited Audio Replay + Transcript Toggle for Listening & Integrated Prompts */}
            {hasAudioStim && stim && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 sm:p-4 space-y-3 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400 min-w-0 break-words">
                    <Headphones className="w-4 h-4 shrink-0" />
                    <span className="break-words">{renderArabicSafe(stim.title)}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePlayAudio(entry)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-white text-xs font-bold cursor-pointer transition-colors ${
                        isPlayingAudio || isLoadingAudio
                          ? 'bg-rose-600 hover:bg-rose-700'
                          : 'bg-sky-600 hover:bg-sky-700'
                      }`}
                    >
                      {isLoadingAudio ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isPlayingAudio ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      {isLoadingAudio
                        ? 'Menyiapkan...'
                        : isPlayingAudio
                        ? 'Hentikan'
                        : 'Putar Audio'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTranscript((v) => !v)}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {showTranscript ? 'Tutup Transkrip' : 'Transkrip'}
                    </button>
                  </div>
                </div>

                <ActiveSpeakerStage
                  roles={
                    buildExamDialogueCues(
                      stim,
                      variantId,
                      q.subTypeId,
                      variantMeta.language === 'ja'
                        ? 'ja-JP'
                        : variantMeta.language === 'ar'
                        ? 'ar-SA'
                        : variantMeta.language === 'ko'
                        ? 'ko-KR'
                        : defaultEnLocale
                    ).cues.map((c) => c.role)
                  }
                  activeRole={activeSpeakerRole}
                  isLoading={isLoadingAudio}
                  isPlaying={isPlayingAudio}
                  audioSource={audioSource}
                  fallbackReason={fallbackReason}
                  metaDetail={`${
                    stim.audioAccentLabel ??
                    formatAccentBadge(
                      stim.audioLocale ??
                        getExamListeningAudioProfile(variantId, q.subTypeId).defaultLocale
                    )
                  } · ${
                    stim.audioSpeedLabel ??
                    getExamListeningAudioProfile(variantId, q.subTypeId).speedLabel
                  }`}
                />

                {stim.sceneDescription && (
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 break-words">
                    <strong>Adegan: </strong>
                    {stim.sceneDescription}
                  </p>
                )}

                {showTranscript && stim.audioLines && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                    {stim.audioLines.map((ln, i) => (
                      <div key={i} dir={isArabic ? 'rtl' : 'ltr'} className="leading-relaxed break-words">
                        <span className="font-bold text-sky-700 dark:text-sky-400">{ln.speaker}: </span>
                        <span className="text-slate-800 dark:text-slate-200">{renderArabicSafe(ln.text)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Prompt & Special Formats (Authentic Exam Booklet Layout) */}
            <ExamPromptRenderer
              prompt={q.prompt}
              promptSub={q.promptSub}
              format={q.format}
              errorSentenceParts={q.errorSentenceParts}
              starTemplate={q.starTemplate}
              isArabic={isArabic}
              transformText={renderArabicSafe}
            />

            {/* Answer Controls */}
            {isProd ? (
              <div className="space-y-4">
                <ExamProductiveTaskStage
                  question={q}
                  value={productiveDrafts[q.id] ?? ''}
                  onChange={(val) =>
                    setProductiveDrafts((prev) => ({ ...prev, [q.id]: val }))
                  }
                  audioCapture={productiveAudioMap[q.id]}
                  onAudioCaptureChange={(cap) =>
                    setProductiveAudioMap((prev) => {
                      const next = { ...prev };
                      if (cap) next[q.id] = cap;
                      else delete next[q.id];
                      return next;
                    })
                  }
                  disabled={gradingAi}
                  speechLocale={stim?.audioLocale ?? defaultEnLocale}
                  variantId={variantId}
                />

                {aiGradeError && (
                  <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-300">
                    {aiGradeError}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={
                      gradingAi ||
                      (!productiveAudioMap[q.id] && (productiveDrafts[q.id] ?? '').trim().length < 10)
                    }
                    onClick={() => void handleEvaluateProductiveWithAi(entry)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    {gradingAi ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    {gradingAi
                      ? 'Menilai dengan Rubrik AI...'
                      : currentAiEval
                      ? 'Nilai Ulang dengan AI'
                      : 'Nilai Jawaban dengan AI'}
                  </button>
                  {!isAnswered && (
                    <button
                      type="button"
                      disabled={gradingAi}
                      onClick={() => handleSubmitChoice(q.id, '(Dilewati tanpa nilai AI)')}
                      className="px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Lewati Tugas Ini
                    </button>
                  )}
                </div>

                {currentAiEval && (
                  <AiRubricGradeCard
                    grade={currentAiEval}
                    sampleOutlineId={q.sampleOutlineId}
                  />
                )}

                {isAnswered && !currentAiEval && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                    {q.sampleOutlineId && (
                      <p>
                        <strong className="text-slate-900 dark:text-white">Kerangka Skor Tinggi: </strong>
                        {q.sampleOutlineId}
                      </p>
                    )}
                    <p>{q.explanationId}</p>
                  </div>
                )}
              </div>
            ) : q.format === 'short-answer' ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  disabled={isAnswered}
                  value={isAnswered ? String(userAnswer) : draftShortAnswer}
                  onChange={(e) => setDraftShortAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isAnswered && draftShortAnswer.trim()) {
                      handleSubmitChoice(q.id, draftShortAnswer.trim());
                    }
                  }}
                  placeholder="Ketik 1 kata jawaban..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-900 dark:text-white"
                />
                {!isAnswered && (
                  <button
                    type="button"
                    disabled={!draftShortAnswer.trim()}
                    onClick={() => handleSubmitChoice(q.id, draftShortAnswer.trim())}
                    className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    Periksa
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {q.choices.map((choice, cIdx) => {
                  const chosen = userAnswer === cIdx;
                  const isRightChoice = cIdx === q.answerIndex;
                  let cls =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700';
                  if (isAnswered) {
                    if (isRightChoice) {
                      cls =
                        'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-1 ring-emerald-500/30';
                    } else if (chosen) {
                      cls =
                        'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 ring-1 ring-rose-500/30';
                    } else {
                      cls = 'border-slate-200 dark:border-slate-800 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={isAnswered}
                      dir={isArabic ? 'rtl' : 'ltr'}
                      onClick={() => handleSubmitChoice(q.id, cIdx)}
                      className={`w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${cls}`}
                    >
                      <span className="w-6 h-6 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold font-mono-num bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        {getExamChoiceBadge(variantMeta.language, cIdx, q.format)}
                      </span>
                      <span className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed flex-1">
                        {renderArabicSafe(choice)}
                      </span>
                      {isAnswered && isRightChoice && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {isAnswered && chosen && !isRightChoice && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Instant Feedback & Explanation (Objective Items) */}
            {isAnswered && !isProd && (
              <div
                className={`p-4 rounded-xl border space-y-3 ${
                  isCorrect
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    {isCorrect ? 'Jawaban Tepat!' : `Kurang Tepat · Kunci: ${correctText}`}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {q.explanationId}
                </p>
                <div className="space-y-2.5">
                  <AiExplainButton
                    key={q.id}
                    language={variantMeta.language}
                    examContext={`Drilling ${variantMeta.label} · ${q.subTypeLabel}`}
                    content={[
                      stim?.paragraphs?.length ? `Wacana:\n${stim.paragraphs.join('\n')}` : '',
                      stim?.audioLines?.length
                        ? `Transkrip Audio:\n${stim.audioLines.map((l) => `${l.speaker}: ${l.text}`).join('\n')}`
                        : '',
                      q.prompt,
                      q.promptSub || '',
                    ]
                      .filter(Boolean)
                      .join('\n')}
                    choices={q.choices}
                    correctAnswer={correctText}
                    userAnswer={typeof userAnswer === 'string' ? userAnswer : q.choices[Number(userAnswer)]}
                    existingNote={q.explanationId}
                    compact
                  />
                  {q.id.startsWith('aiq-') && (
                    <AiQuestionComplaintPanel
                      key={`drill-cmp-${q.id}`}
                      language={variantMeta.language}
                      examContext={`Drilling ${variantMeta.label} · ${q.subTypeLabel}`}
                      expectedFormat={q.format}
                      questionId={q.id}
                      question={{
                        prompt: q.prompt,
                        promptSub: q.promptSub,
                        passageTitle: stim?.title,
                        passageText: stim?.paragraphs?.join('\n\n'),
                        dialogueLines: stim?.audioLines?.map((l) => ({
                          speaker: l.speaker,
                          role: l.role,
                          text: l.text,
                        })),
                        choices: q.choices,
                        answerIndex: q.answerIndex,
                        explanationId: q.explanationId,
                        canonicalFormat: q.format,
                      }}
                      userSelectedIndex={typeof userAnswer === 'number' ? userAnswer : null}
                      onApplyRepair={(repaired: RepairedAiQuestionPayload) => {
                        updateAiQuestionInBank(q.id, {
                          prompt: repaired.prompt,
                          promptSub: repaired.promptSub,
                          passageText: repaired.passageText,
                          choices: repaired.choices,
                          answerIndex: repaired.answerIndex,
                          explanationId: repaired.explanationId,
                          canonicalFormat: repaired.canonicalFormat,
                        });
                        setSessionItems((prev) =>
                          prev
                            ? prev.map((item) =>
                                item.question.id === q.id
                                  ? {
                                      ...item,
                                      stimulus:
                                        repaired.passageText && item.stimulus
                                          ? {
                                              ...item.stimulus,
                                              paragraphs: repaired.passageText
                                                .split(/\n{2,}/)
                                                .map((p) => p.trim())
                                                .filter(Boolean),
                                            }
                                          : item.stimulus,
                                      question: {
                                        ...item.question,
                                        prompt: repaired.prompt,
                                        promptSub: repaired.promptSub,
                                        choices: repaired.choices,
                                        answerIndex: repaired.answerIndex,
                                        explanationId: repaired.explanationId,
                                      },
                                    }
                                  : item
                              )
                            : prev
                        );
                        setSubmittedAnswers((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        });
                        setQuestionStartedAt(Date.now());
                      }}
                      onDeleteQuestion={() => {
                        removeAiQuestionFromBank(q.id);
                        setSessionItems((prev) => {
                          if (!prev) return prev;
                          const next = prev.filter((item) => item.question.id !== q.id);
                          if (next.length === 0) return null;
                          if (currentIdx >= next.length) {
                            setCurrentIdx(next.length - 1);
                          }
                          return next;
                        });
                        setSubmittedAnswers((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        });
                      }}
                      compact
                    />
                  )}
                </div>
              </div>
            )}

            {/* Next / Finish Action */}
            <div className="flex items-center justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              {currentIdx + 1 < sessionItems.length ? (
                <button
                  type="button"
                  disabled={!isAnswered}
                  onClick={() => {
                    stopAudio();
                    setCurrentIdx((i) => i + 1);
                    setDraftShortAnswer('');
                    setAiGradeError(null);
                    setShowTranscript(false);
                    setQuestionStartedAt(Date.now());
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                >
                  Soal Berikutnya
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!isAnswered}
                  onClick={handleFinishSession}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                >
                  Selesai &amp; Simpan Progres
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // DRILLING SETUP WORKSPACE (SELECT SECTION -> SUB-TYPE -> SIZE & FILTER)
  // ============================================================================
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Latihan Fokus Per Komponen ({variantMeta.label})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Pilih satu seksi atau sub-tipe soal spesifik untuk berlatih dengan pembahasan instan dan audio bebas ulang.
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono-num tabular-nums">
            {packages.length} Paket Resmi · {aiBankItemsForVariant.length} Soal Bank AI · {wrongIds.size} Pernah Salah
          </div>
        </div>

        {/* Step 1: Section Selector */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1. Pilih Seksi Ujian
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedSectionId('all');
                setSelectedSubTypeId('all');
              }}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                selectedSectionId === 'all'
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Semua Seksi
            </button>
            {catalogStructure.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setSelectedSectionId(sec.id);
                  setSelectedSubTypeId('all');
                }}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  selectedSectionId === sec.id
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Sub-Type Grid with Live Mastery */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            2. Pilih Sub-Tipe Soal Spesifik
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setSelectedSubTypeId('all')}
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                selectedSubTypeId === 'all'
                  ? 'border-sky-600 dark:border-sky-400 bg-sky-50/60 dark:bg-sky-950/40 ring-1 ring-sky-600/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Campuran Semua Sub-Tipe
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Mengacak soal dari seluruh sub-tipe pada seksi terpilih
              </div>
            </button>

            {visibleSubTypes.map((st) => {
              const stat = state.examComponentStats?.[`${variantId}::${st.id}`];
              const acc = stat && stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : null;
              const active = selectedSubTypeId === st.id;
              return (
                <button
                  key={`${st.sectionId}-${st.id}`}
                  type="button"
                  onClick={() => {
                    setSelectedSectionId(st.sectionId);
                    setSelectedSubTypeId(st.id);
                  }}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                    active
                      ? 'border-sky-600 dark:border-sky-400 bg-sky-50/60 dark:bg-sky-950/40 ring-1 ring-sky-600/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {st.label}
                    </span>
                    <span
                      className={`text-xs font-mono-num font-extrabold shrink-0 ${
                        acc === null
                          ? 'text-slate-400'
                          : acc < 55
                          ? 'text-rose-600 dark:text-rose-400'
                          : acc < 75
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {acc === null ? 'Baru' : `${acc}%`}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                    {st.totalAvailable} soal tersedia · {stat ? `${stat.attempts}× dilatih` : 'Belum diuji'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Permanent AI Question Bank (Strict User-Owned Gemini API Key) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-slate-900 dark:text-white">
                <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Bank Soal Segar AI · 100% Kunci Gemini Pribadi Anda</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Buat 8 soal baru bergaya {variantMeta.label} hanya dalam 1 panggilan API milik Anda (tanpa kuota pengembang). Semua soal otomatis disimpan permanen ke bank drilling &amp; soal listening memakai suara neural gratis (0 token audio).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={generatingAiBank}
                onClick={() => void handleGenerateFreshAiQuestions()}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-slate-900 dark:bg-white hover:opacity-90 disabled:opacity-50 text-white dark:text-slate-900 text-xs font-bold transition cursor-pointer"
              >
                {generatingAiBank ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Membuat 8 Soal... ({genElapsedSec}d)
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Buat 8 Soal Segar AI
                  </>
                )}
              </button>

              {generatingAiBank && (
                <button
                  type="button"
                  onClick={handleCancelAiGeneration}
                  className="inline-flex items-center justify-center px-3 py-2 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                >
                  Batal
                </button>
              )}

              {aiBankItemsForVariant.length > 0 && !confirmClearAiBank && (
                <button
                  type="button"
                  onClick={() => setConfirmClearAiBank(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Bersihkan ({aiBankItemsForVariant.length})
                </button>
              )}

              {confirmClearAiBank && (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      clearAiQuestionBankForVariant(variantId);
                      setConfirmClearAiBank(false);
                      setAiGenNotice('Bank Soal AI untuk ujian ini telah dibersihkan.');
                      if (sourceFilter === 'ai-bank') setSourceFilter('all');
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAiBank(false)}
                    className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Source Filter & Key Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sumber Soal:
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-900 gap-0.5">
                {(
                  [
                    ['all', 'Semua Sumber'],
                    ['official', 'Paket Resmi'],
                    ['ai-bank', `Bank AI (${aiBankItemsForVariant.length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSourceFilter(key)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      sourceFilter === key
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              {!cloudUser
                ? 'Masuk akun & tautkan Gemini API Key pribadi di Pengaturan untuk membuat soal baru.'
                : userHasAiKey
                  ? 'Kunci Gemini pribadi Anda tertaut · siap buat soal segar.'
                  : 'Tautkan Gemini API Key gratis Anda di Pengaturan → AI Pribadi.'}
            </div>
          </div>

          {aiGenNotice && (
            <div className="p-2.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
              {aiGenNotice}
            </div>
          )}

          {aiGenError && (
            <div className="p-2.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-300 font-medium">
              {aiGenError}
            </div>
          )}
        </div>

        {/* Step 3: Filter & Session Length */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-2 min-w-0">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              3. Filter Prioritas Soal
            </div>
            <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-950 gap-1">
              {(
                [
                  ['all', 'Semua Soal', 'Semua'],
                  ['wrong', `Pernah Salah (${wrongIds.size})`, `Salah (${wrongIds.size})`],
                  ['unattempted', 'Belum Dikerjakan', 'Belum Diuji'],
                ] as const
              ).map(([key, fullLabel, shortLabel]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilterMode(key)}
                  className={`px-2 sm:px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[34px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer text-center ${
                    filterMode === key
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="hidden sm:inline">{fullLabel}</span>
                  <span className="sm:hidden">{shortLabel}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              4. Jumlah Soal Per Sesi
            </div>
            <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-950 gap-1">
              {([10, 20, 30] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSessionSize(n)}
                  className={`px-3 sm:px-4 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[34px] rounded-lg text-xs font-mono-num font-bold transition-colors cursor-pointer text-center ${
                    sessionSize === n
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {n} Soal
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => startDrilling()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Mulai Latihan Komponen
          </button>
        </div>
      </div>
    </div>
  );
};
