import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  BookOpenCheck,
  Clock,
  Layers,
  Loader2,
  PauseCircle,
  Play,
  RotateCcw,
  Target,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  clearExamDraft,
  EXAM_VARIANT_CATALOG,
  formatExamClock,
  getExamVariantMeta,
  isFullOfficialPackage,
  loadAllExamDrafts,
  loadExamPackageManifest,
  loadFullExamPackage,
} from '../data/examPackageLoader';
import type {
  ActiveExamSessionDraft,
  ExamPackageManifest,
  ExamPackageManifestItem,
  ExamVariantId,
  FullExamAttemptRecord,
  FullExamPackage,
} from '../types/examPackage';
import type { ExamCenterTab, ExamGuideSubTab } from '../types/examGuide';
import type { SupportedLanguageId } from '../types/language';
import { ExamDrillingRunner } from './ExamDrillingRunner';
import { ExamGuideView } from './ExamGuideView';
import { ExamWeaknessAnalytics } from './ExamWeaknessAnalytics';
import { ProctoredExamRunner } from './ProctoredExamRunner';

interface ExamCenterHubProps {
  language: SupportedLanguageId;
  initialVariantId?: ExamVariantId;
}

type HubTab = ExamCenterTab;

export const ExamCenterHub: React.FC<ExamCenterHubProps> = ({
  language,
  initialVariantId,
}) => {
  const {
    state,
    activeExamTrack,
    setActiveExamTrack,
    openReadinessCenter,
    examHubLaunchIntent,
    clearExamHubLaunchIntent,
  } = useApp();

  const variantsForLanguage = useMemo(
    () => EXAM_VARIANT_CATALOG.filter((v) => v.language === language),
    [language]
  );

  const resolveInitialVariant = useCallback((): ExamVariantId => {
    if (
      initialVariantId &&
      variantsForLanguage.some((v) => v.id === initialVariantId)
    ) {
      return initialVariantId;
    }
    if (
      language === 'en' &&
      activeExamTrack &&
      variantsForLanguage.some((v) => v.id === activeExamTrack)
    ) {
      return activeExamTrack as ExamVariantId;
    }
    return variantsForLanguage[0]?.id ?? 'jlpt-n5';
  }, [activeExamTrack, initialVariantId, language, variantsForLanguage]);

  const [selectedVariant, setSelectedVariant] = useState<ExamVariantId>(resolveInitialVariant);
  const [activeTab, setActiveTab] = useState<HubTab>('packages');
  const [packageFilter, setPackageFilter] = useState<'all' | 'full-official' | 'expansion-bank'>('all');
  const [guideSubTab, setGuideSubTab] = useState<ExamGuideSubTab | undefined>(undefined);
  const [guideSectionId, setGuideSectionId] = useState<string | undefined>(undefined);

  const [manifest, setManifest] = useState<ExamPackageManifest | null>(null);
  const [loadingManifest, setLoadingManifest] = useState(true);
  const [manifestError, setManifestError] = useState<string | null>(null);

  const [draftsMap, setDraftsMap] = useState<Record<string, ActiveExamSessionDraft>>(() =>
    loadAllExamDrafts()
  );

  // Active Proctored Runner state
  const [loadingPackageId, setLoadingPackageId] = useState<string | null>(null);
  const [activeRunner, setActiveRunner] = useState<{
    pkg: FullExamPackage;
    draft: ActiveExamSessionDraft | null;
    reviewAttempt: FullExamAttemptRecord | null;
  } | null>(null);

  // Drilling handoff state (from Weakness Analytics, Exam Guide, or Post-Exam Report)
  const [drillTarget, setDrillTarget] = useState<{
    sectionId: string;
    subTypeId: string;
    autoStart: boolean;
  } | null>(null);

  // Sync variant when language changes
  useEffect(() => {
    setSelectedVariant(resolveInitialVariant());
    setActiveRunner(null);
    setDrillTarget(null);
  }, [language, resolveInitialVariant]);

  // Consume deep-link launch intent (from Program Harian, Panduan Ujian, etc.)
  useEffect(() => {
    if (!examHubLaunchIntent) return;
    if (
      examHubLaunchIntent.variantId &&
      variantsForLanguage.some((v) => v.id === examHubLaunchIntent.variantId)
    ) {
      setSelectedVariant(examHubLaunchIntent.variantId);
    }
    if (examHubLaunchIntent.tab) {
      setActiveTab(examHubLaunchIntent.tab);
    }
    if (examHubLaunchIntent.guideSubTab) {
      setGuideSubTab(examHubLaunchIntent.guideSubTab);
    }
    if (examHubLaunchIntent.guideSectionId) {
      setGuideSectionId(examHubLaunchIntent.guideSectionId);
    }
    if (examHubLaunchIntent.drillSectionId || examHubLaunchIntent.drillSubTypeId) {
      setDrillTarget({
        sectionId: examHubLaunchIntent.drillSectionId ?? 'all',
        subTypeId: examHubLaunchIntent.drillSubTypeId ?? 'all',
        autoStart: false,
      });
    }
    clearExamHubLaunchIntent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examHubLaunchIntent, variantsForLanguage]);

  // Load manifest.json once
  useEffect(() => {
    let mounted = true;
    setLoadingManifest(true);
    loadExamPackageManifest()
      .then((m) => {
        if (!mounted) return;
        setManifest(m);
        setLoadingManifest(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setManifestError(err instanceof Error ? err.message : 'Gagal memuat katalog ujian.');
        setLoadingManifest(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const refreshDrafts = useCallback(() => {
    setDraftsMap(loadAllExamDrafts());
  }, []);

  const handleSelectVariant = (vId: ExamVariantId) => {
    setSelectedVariant(vId);
    setPackageFilter('all');
    setDrillTarget(null);
    if (
      vId === 'toefl-itp' ||
      vId === 'toefl-ibt' ||
      vId === 'ielts' ||
      vId === 'toeic' ||
      vId === 'toafl' ||
      vId === 'topik-1' ||
      vId === 'topik-2'
    ) {
      setActiveExamTrack(vId);
    }
  };

  const handleOpenPackage = async (
    item: ExamPackageManifestItem,
    resumeDraft: ActiveExamSessionDraft | null
  ) => {
    setLoadingPackageId(item.id);
    try {
      const pkg = await loadFullExamPackage(item);
      setActiveRunner({ pkg, draft: resumeDraft, reviewAttempt: null });
    } catch (err) {
      setManifestError(err instanceof Error ? err.message : 'Gagal memuat berkas paket ujian.');
    } finally {
      setLoadingPackageId(null);
    }
  };

  const handleOpenAttemptReview = async (attempt: FullExamAttemptRecord) => {
    const manifestItem = manifest?.packages.find((p) => p.id === attempt.packageId);
    if (!manifestItem) return;
    setLoadingPackageId(attempt.packageId);
    try {
      const pkg = await loadFullExamPackage(manifestItem);
      setActiveRunner({ pkg, draft: null, reviewAttempt: attempt });
    } catch (err) {
      setManifestError(err instanceof Error ? err.message : 'Gagal membuka pembahasan paket.');
    } finally {
      setLoadingPackageId(null);
    }
  };

  const handleDiscardDraft = (packageId: string) => {
    clearExamDraft(packageId);
    refreshDrafts();
  };

  const handleLaunchDrill = (sectionId: string, subTypeId: string) => {
    setActiveRunner(null);
    setDrillTarget({ sectionId, subTypeId, autoStart: true });
    setActiveTab('drilling');
  };

  const variantMeta = getExamVariantMeta(selectedVariant);
  const variantPackages = useMemo(
    () =>
      (manifest?.packages ?? [])
        .filter((p) => p.variantId === selectedVariant)
        .sort((a, b) => a.packageNumber - b.packageNumber),
    [manifest, selectedVariant]
  );
  const fullOfficialCount = useMemo(
    () => variantPackages.filter((p) => isFullOfficialPackage(p)).length,
    [variantPackages]
  );
  const expansionCount = variantPackages.length - fullOfficialCount;
  const filteredVariantPackages = useMemo(() => {
    if (packageFilter === 'full-official') {
      return variantPackages.filter((p) => isFullOfficialPackage(p));
    }
    if (packageFilter === 'expansion-bank') {
      return variantPackages.filter((p) => !isFullOfficialPackage(p));
    }
    return variantPackages;
  }, [packageFilter, variantPackages]);

  // Full-screen Proctored Exam Runner when active
  if (activeRunner) {
    return (
      <ProctoredExamRunner
        examPackage={activeRunner.pkg}
        existingDraft={activeRunner.draft}
        reviewAttempt={activeRunner.reviewAttempt}
        onExit={() => {
          setActiveRunner(null);
          refreshDrafts();
        }}
        onLaunchWeaknessDrill={(secId, stId) => handleLaunchDrill(secId, stId)}
      />
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 pb-16 min-w-0">
      {/* Header & Variant Switcher */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4 sm:space-y-5 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 min-w-0">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Pusat Ujian Kompetensi Standar Resmi
            </p>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight break-words">
              Simulasi {variantMeta.label}, Drilling &amp; Diagnostik
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {variantMeta.officialScaleLabel} · Target {variantMeta.targetScoreLabel} · Timer per seksi ketat dengan dukungan Jeda &amp; Lanjutkan.
            </p>
          </div>

          {/* 4-Tab Segmented Navigation (2x2 on small screens, single row on sm+) */}
          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-950 gap-1 shrink-0">
            {(
              [
                ['guide', 'Panduan & Materi', 'Panduan', BookOpen],
                ['packages', 'Paket Ujian Utuh', 'Paket Ujian', BookOpenCheck],
                ['drilling', 'Latihan Komponen', 'Drilling', Target],
                ['analytics', 'Analisis Kelemahan', 'Analisis', Activity],
              ] as const
            ).map(([tabId, fullLabel, shortLabel, Icon]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-bold transition-colors cursor-pointer text-center ${
                  activeTab === tabId
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline whitespace-nowrap">{fullLabel}</span>
                <span className="sm:hidden leading-tight">{shortLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Readiness & Active Lab Cross-Link Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="text-slate-600 dark:text-slate-400">
            Ingin ukur peluang lulus cepat (12 soal) atau latih jebakan soal {variantMeta.shortLabel}?
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                openReadinessCenter({ variantId: selectedVariant, tab: 'diagnostic' }, language)
              }
              className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold transition cursor-pointer"
            >
              Tes Diagnostik 12 Soal
            </button>
            <button
              type="button"
              onClick={() =>
                openReadinessCenter(
                  { variantId: selectedVariant, tab: 'active-lab', activeLabMode: 'trap' },
                  language
                )
              }
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold transition cursor-pointer"
            >
              Lab Jebakan Soal
            </button>
            <button
              type="button"
              onClick={() =>
                openReadinessCenter({ variantId: selectedVariant, tab: 'roadmap' }, language)
              }
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold transition cursor-pointer"
            >
              Roadmap &amp; Prediksi
            </button>
          </div>
        </div>

        {/* Exam Variant Selector (when language has >1 variant: JLPT N5-N1 or EN tracks) */}
        {variantsForLanguage.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
              Jalur Ujian:
            </span>
            {variantsForLanguage.map((v) => {
              const active = v.id === selectedVariant;
              const pkgCount = (manifest?.packages ?? []).filter((p) => p.variantId === v.id).length;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleSelectVariant(v.id)}
                  className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {v.label}
                  {pkgCount > 0 && (
                    <span className={`ml-1.5 font-mono-num ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                      ({pkgCount})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'guide' ? (
        <ExamGuideView
          mode="embedded"
          variantId={selectedVariant}
          initialSubTab={guideSubTab}
          initialSectionId={guideSectionId}
          onLaunchDrill={(secId, stId) => handleLaunchDrill(secId ?? 'all', stId ?? 'all')}
        />
      ) : loadingManifest ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-sky-600" />
          <p className="text-sm font-medium">Memuat katalog paket ujian resmi...</p>
        </div>
      ) : manifestError ? (
        <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20 text-sm text-rose-700 dark:text-rose-300">
          {manifestError}
        </div>
      ) : activeTab === 'packages' ? (
        /* TAB 2: FULL-LENGTH OFFICIAL EXAM PACKAGES */
        <div className="space-y-5">
          {expansionCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-950 gap-1">
                {(
                  [
                    ['all', `Semua (${variantPackages.length})`],
                    ['full-official', `Simulasi Penuh Resmi (${fullOfficialCount})`],
                    ['expansion-bank', `Bank Ekspansi (${expansionCount})`],
                  ] as const
                ).map(([filterId, label]) => (
                  <button
                    key={filterId}
                    type="button"
                    onClick={() => setPackageFilter(filterId)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      packageFilter === filterId
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Paket <strong>Simulasi Penuh Resmi</strong> mengikuti jumlah soal, struktur seksi, durasi, dan aturan audio ujian asli.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredVariantPackages.map((item) => {
              const isOfficialFull = isFullOfficialPackage(item);
              const draft = draftsMap[item.id] ?? null;
              const attempts = (state.fullExamAttempts ?? []).filter(
                (a) => a.packageId === item.id
              );
              const bestAttempt =
                attempts.length > 0
                  ? attempts.reduce((b, c) => (c.scaledTotal > b.scaledTotal ? c : b))
                  : null;
              const isLoadingThis = loadingPackageId === item.id;
              const draftAnsweredCount = draft
                ? Object.values(draft.answers).filter((v) => v !== undefined && v !== '').length
                : 0;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 min-w-0"
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-start justify-between gap-3 min-w-0">
                      <div className="space-y-1 min-w-0">
                        <div
                          className={`text-xs font-bold uppercase tracking-wider ${
                            isOfficialFull
                              ? 'text-sky-600 dark:text-sky-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          Paket {item.packageNumber} ·{' '}
                          {isOfficialFull ? 'Simulasi Penuh Resmi' : 'Bank Ekspansi Latihan'}
                        </div>
                        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white break-words">
                          {item.title}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>
                      {bestAttempt && (
                        <div className="text-right shrink-0">
                          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Skor Terbaik
                          </div>
                          <div className="text-base font-extrabold font-mono-num text-emerald-700 dark:text-emerald-400">
                            {bestAttempt.variantId === 'ielts'
                              ? `Band ${bestAttempt.scaledTotal.toFixed(1)}`
                              : bestAttempt.scaledTotal}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Key Metadata Row (Unboxed clean typography with · separators) */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono-num">
                      <span className="inline-flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {item.totalQuestions} Butir
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {item.totalDurationMin} Menit
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span>{item.sections.length} Seksi</span>
                      {attempts.length > 0 && (
                        <>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <Award className="w-3.5 h-3.5 shrink-0" />
                            {attempts.length}× selesai
                          </span>
                        </>
                      )}
                    </div>

                    {/* Section Breakdown List */}
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                      {item.sections.map((sec) => {
                        const isProdSec = sec.sectionKind === 'writing' || sec.sectionKind === 'speaking';
                        return (
                          <div
                            key={sec.id}
                            className="px-3 sm:px-3.5 py-2 flex items-start sm:items-center justify-between gap-2 min-w-0"
                          >
                            <span className="font-medium text-slate-700 dark:text-slate-300 min-w-0 break-words leading-snug">
                              {sec.title}
                            </span>
                            <span className="font-mono-num font-semibold text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap">
                              {sec.questionCount} {isProdSec ? 'tugas' : 'soal'} · {sec.durationMin} mnt
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Paused / Saved Draft Banner */}
                    {draft && (
                      <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900 dark:text-amber-300">
                          <span className="inline-flex items-center gap-1.5">
                            <PauseCircle className="w-4 h-4 shrink-0" />
                            Ujian Tersimpan (Dijeda)
                          </span>
                          <span className="font-mono-num">
                            Sisa {formatExamClock(draft.sectionRemainingSec)}
                          </span>
                        </div>
                        <div className="text-[11px] text-amber-800/90 dark:text-amber-200/80 font-mono-num">
                          Seksi {draft.currentSectionIndex + 1}/{item.sections.length} ·{' '}
                          {draftAnsweredCount}/{item.totalQuestions} terjawab · Jeda {draft.pauseCount}×
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 pt-1">
                    {draft ? (
                      <>
                        <button
                          type="button"
                          disabled={isLoadingThis}
                          onClick={() => void handleOpenPackage(item, draft)}
                          className="sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer disabled:opacity-60"
                        >
                          {isLoadingThis ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                          Lanjutkan Ujian (Resume)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDiscardDraft(item.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                          title="Hapus progres tersimpan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Reset
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={isLoadingThis}
                        onClick={() => void handleOpenPackage(item, null)}
                        className="sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer disabled:opacity-60"
                      >
                        {isLoadingThis ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : bestAttempt ? (
                          <RotateCcw className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                        {bestAttempt ? 'Kerjakan Ulang Paket' : 'Buka & Mulai Paket'}
                      </button>
                    )}

                    {bestAttempt && (
                      <button
                        type="button"
                        onClick={() => void handleOpenAttemptReview(bestAttempt)}
                        className="px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer text-center"
                      >
                        Pembahasan
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : activeTab === 'drilling' ? (
        /* TAB 2: FOCUSED COMPONENT DRILLING */
        <ExamDrillingRunner
          variantId={selectedVariant}
          manifestItems={manifest?.packages ?? []}
          initialSectionId={drillTarget?.sectionId}
          initialSubTypeId={drillTarget?.subTypeId}
          autoStart={Boolean(drillTarget?.autoStart)}
          onConsumeAutoStart={() =>
            setDrillTarget((prev) => (prev ? { ...prev, autoStart: false } : null))
          }
          onGoToWeakness={() => setActiveTab('analytics')}
        />
      ) : (
        /* TAB 3: WEAKNESS DIAGNOSTICS & RECOMMENDATIONS */
        <ExamWeaknessAnalytics
          variantId={selectedVariant}
          manifestItems={manifest?.packages ?? []}
          onLaunchDrill={(secId, stId) => handleLaunchDrill(secId, stId)}
          onOpenAttemptReview={(att) => void handleOpenAttemptReview(att)}
        />
      )}
    </main>
  );
};
