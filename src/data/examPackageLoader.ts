import type {
  ActiveExamSessionDraft,
  AiProductiveTaskGrade,
  ComponentMasteryStat,
  ExamPackageManifest,
  ExamPackageManifestItem,
  ExamPackageQuestion,
  ExamSectionSpec,
  ExamStimulus,
  ExamVariantId,
  FullExamAttemptRecord,
  FullExamPackage,
  FullExamSectionScore,
  FullExamSubTypeBreakdown,
  SubTypeDiagnosticItem,
  WeaknessTier,
} from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';

const DRAFT_STORAGE_PREFIX = 'leksika_exam_draft_v1_';

let manifestCache: ExamPackageManifest | null = null;
const packageCache = new Map<string, FullExamPackage>();

export interface ExamVariantMeta {
  id: ExamVariantId;
  language: SupportedLanguageId;
  label: string;
  shortLabel: string;
  officialScaleLabel: string;
  targetScoreLabel: string;
  hasProductiveSections?: boolean;
}

export const EXAM_VARIANT_CATALOG: ExamVariantMeta[] = [
  {
    id: 'jlpt-n5',
    language: 'ja',
    label: 'JLPT N5',
    shortLabel: 'N5',
    officialScaleLabel: 'Skala 0–180 (Lulus ≥ 80)',
    targetScoreLabel: '≥ 80 / 180',
  },
  {
    id: 'jlpt-n4',
    language: 'ja',
    label: 'JLPT N4',
    shortLabel: 'N4',
    officialScaleLabel: 'Skala 0–180 (Lulus ≥ 90)',
    targetScoreLabel: '≥ 90 / 180',
  },
  {
    id: 'jlpt-n3',
    language: 'ja',
    label: 'JLPT N3',
    shortLabel: 'N3',
    officialScaleLabel: 'Skala 0–180 (Lulus ≥ 95)',
    targetScoreLabel: '≥ 95 / 180',
  },
  {
    id: 'jlpt-n2',
    language: 'ja',
    label: 'JLPT N2',
    shortLabel: 'N2',
    officialScaleLabel: 'Skala 0–180 (Lulus ≥ 90)',
    targetScoreLabel: '≥ 90 / 180',
  },
  {
    id: 'jlpt-n1',
    language: 'ja',
    label: 'JLPT N1',
    shortLabel: 'N1',
    officialScaleLabel: 'Skala 0–180 (Lulus ≥ 100)',
    targetScoreLabel: '≥ 100 / 180',
  },
  {
    id: 'toefl-itp',
    language: 'en',
    label: 'TOEFL ITP',
    shortLabel: 'TOEFL ITP',
    officialScaleLabel: 'Skala 310–677',
    targetScoreLabel: '≥ 550 (Beasiswa / S2)',
  },
  {
    id: 'toefl-ibt',
    language: 'en',
    label: 'TOEFL iBT',
    shortLabel: 'TOEFL iBT',
    officialScaleLabel: 'Skala 0–120',
    targetScoreLabel: '≥ 90 / 120',
    hasProductiveSections: true,
  },
  {
    id: 'ielts',
    language: 'en',
    label: 'IELTS Academic',
    shortLabel: 'IELTS',
    officialScaleLabel: 'Band 0.0–9.0',
    targetScoreLabel: 'Band ≥ 6.5',
    hasProductiveSections: true,
  },
  {
    id: 'toeic',
    language: 'en',
    label: 'TOEIC L&R',
    shortLabel: 'TOEIC',
    officialScaleLabel: 'Skala 10–990',
    targetScoreLabel: '≥ 785 (Profesional)',
  },
  {
    id: 'toafl',
    language: 'ar',
    label: 'TOAFL',
    shortLabel: 'TOAFL',
    officialScaleLabel: 'Skala 310–677',
    targetScoreLabel: '≥ 500 (S2 / Beasiswa)',
  },
  {
    id: 'topik-1',
    language: 'ko',
    label: 'TOPIK I (Level 1–2)',
    shortLabel: 'TOPIK I',
    officialScaleLabel: 'Skala 0–200 (1급 ≥ 80 · 2급 ≥ 140)',
    targetScoreLabel: '≥ 140 / 200 (Level 2)',
  },
  {
    id: 'topik-2',
    language: 'ko',
    label: 'TOPIK II (Level 3–6)',
    shortLabel: 'TOPIK II',
    officialScaleLabel: 'Skala 0–300 (3급 ≥ 120 · 4급 ≥ 150 · 6급 ≥ 230)',
    targetScoreLabel: '≥ 150 / 300 (Level 4 · GKS)',
    hasProductiveSections: true,
  },
];

export function getExamVariantMeta(variantId: ExamVariantId): ExamVariantMeta {
  return EXAM_VARIANT_CATALOG.find((v) => v.id === variantId) ?? EXAM_VARIANT_CATALOG[0];
}

function getBaseDataUrl(): string {
  const base = (import.meta.env?.BASE_URL || '/').replace(/\/+$/, '');
  return `${base}/data/exam-packages`;
}

export async function loadExamPackageManifest(forceReload = false): Promise<ExamPackageManifest> {
  if (manifestCache && !forceReload) return manifestCache;
  const res = await fetch(`${getBaseDataUrl()}/manifest.json`);
  if (!res.ok) {
    throw new Error(`Gagal memuat katalog paket ujian (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as ExamPackageManifest;
  manifestCache = data;
  return data;
}

export async function loadFullExamPackage(
  packageOrFile: string | ExamPackageManifestItem
): Promise<FullExamPackage> {
  const file = typeof packageOrFile === 'string' ? packageOrFile : packageOrFile.file;
  const cacheKey = file;
  const existing = packageCache.get(cacheKey);
  if (existing) return existing;

  const url = file.startsWith('http') || file.startsWith('/') ? file : `${getBaseDataUrl()}/${file}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal memuat berkas paket ujian (${file}, HTTP ${res.status}).`);
  }
  const pkg = (await res.json()) as FullExamPackage;
  packageCache.set(cacheKey, pkg);
  return pkg;
}

export async function loadAllPackagesForVariant(
  variantId: ExamVariantId
): Promise<FullExamPackage[]> {
  const manifest = await loadExamPackageManifest();
  const matching = manifest.packages.filter((p) => p.variantId === variantId);
  const loaded = await Promise.all(matching.map((m) => loadFullExamPackage(m)));
  return loaded.sort((a, b) => a.packageNumber - b.packageNumber);
}

// ============================================================================
// Persistent Pause / Resume Draft Storage (localStorage)
// ============================================================================

export function loadExamDraft(packageId: string): ActiveExamSessionDraft | null {
  try {
    const raw = window.localStorage.getItem(`${DRAFT_STORAGE_PREFIX}${packageId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveExamSessionDraft;
    if (!parsed || parsed.packageId !== packageId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveExamDraft(draft: ActiveExamSessionDraft): void {
  try {
    window.localStorage.setItem(
      `${DRAFT_STORAGE_PREFIX}${draft.packageId}`,
      JSON.stringify({ ...draft, updatedAt: Date.now() })
    );
  } catch {
    // Ignore quota errors
  }
}

export function clearExamDraft(packageId: string): void {
  try {
    window.localStorage.removeItem(`${DRAFT_STORAGE_PREFIX}${packageId}`);
  } catch {
    // Ignore storage errors
  }
}

export function loadAllExamDrafts(): Record<string, ActiveExamSessionDraft> {
  const drafts: Record<string, ActiveExamSessionDraft> = {};
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(DRAFT_STORAGE_PREFIX)) {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as ActiveExamSessionDraft;
        if (parsed && parsed.packageId) {
          drafts[parsed.packageId] = parsed;
        }
      }
    }
  } catch {
    // Ignore storage errors
  }
  return drafts;
}

// ============================================================================
// Answer Evaluation & Official Score Conversion
// ============================================================================

export function isProductiveQuestion(q: ExamPackageQuestion): boolean {
  return q.format === 'writing' || q.format === 'speaking';
}

export function isQuestionAnswerCorrect(
  q: ExamPackageQuestion,
  userAnswer: number | string | undefined,
  aiEval?: AiProductiveTaskGrade
): boolean {
  if (isProductiveQuestion(q)) {
    if (!aiEval || !aiEval.maxScore) return false;
    return aiEval.overallScore / aiEval.maxScore >= 0.65;
  }
  if (userAnswer === undefined || userAnswer === null || userAnswer === '') return false;
  if (q.format === 'short-answer' && q.acceptedAnswers && q.acceptedAnswers.length > 0) {
    if (typeof userAnswer === 'string') {
      const normalized = userAnswer.trim().toLowerCase().replace(/\s+/g, ' ');
      return q.acceptedAnswers.some(
        (ans) => ans.trim().toLowerCase().replace(/\s+/g, ' ') === normalized
      );
    }
  }
  return Number(userAnswer) === q.answerIndex;
}

function roundHalfBand(val: number): number {
  return Math.max(0, Math.min(9, Math.round(val * 2) / 2));
}

function ratioToItpSection(ratio: number, maxSection: 67 | 68): number {
  return Math.max(31, Math.min(maxSection, Math.round(31 + ratio * (maxSection - 31))));
}

function ratioToIeltsBand(ratio: number): number {
  if (ratio >= 0.975) return 9.0;
  if (ratio >= 0.925) return 8.5;
  if (ratio >= 0.875) return 8.0;
  if (ratio >= 0.8) return 7.5;
  if (ratio >= 0.725) return 7.0;
  if (ratio >= 0.65) return 6.5;
  if (ratio >= 0.575) return 6.0;
  if (ratio >= 0.475) return 5.5;
  if (ratio >= 0.375) return 5.0;
  if (ratio >= 0.275) return 4.5;
  if (ratio >= 0.2) return 4.0;
  if (ratio >= 0.125) return 3.5;
  if (ratio > 0) return 3.0;
  return 0;
}

const JLPT_PASS_RULES: Record<
  'jlpt-n5' | 'jlpt-n4' | 'jlpt-n3' | 'jlpt-n2' | 'jlpt-n1',
  { passTotal: number; combinedLangReading: boolean; langReadMin: number; langMin: number; readMin: number; listenMin: number }
> = {
  'jlpt-n5': { passTotal: 80, combinedLangReading: true, langReadMin: 38, langMin: 19, readMin: 19, listenMin: 19 },
  'jlpt-n4': { passTotal: 90, combinedLangReading: true, langReadMin: 38, langMin: 19, readMin: 19, listenMin: 19 },
  'jlpt-n3': { passTotal: 95, combinedLangReading: false, langReadMin: 38, langMin: 19, readMin: 19, listenMin: 19 },
  'jlpt-n2': { passTotal: 90, combinedLangReading: false, langReadMin: 38, langMin: 19, readMin: 19, listenMin: 19 },
  'jlpt-n1': { passTotal: 100, combinedLangReading: false, langReadMin: 38, langMin: 19, readMin: 19, listenMin: 19 },
};

export function scoreFullExamPackage(
  pkg: FullExamPackage,
  answers: Record<string, number | string>,
  elapsedSec: number,
  pauseCount: number,
  flaggedIds: string[],
  aiEvaluations?: Record<string, AiProductiveTaskGrade>,
  existingAttemptId?: string
): FullExamAttemptRecord {
  const evalMap = aiEvaluations ?? {};
  const subTypeMap = new Map<string, FullExamSubTypeBreakdown>();
  let totalCorrect = 0;
  let totalQuestions = 0;
  let pendingAiGradingCount = 0;

  const rawSections = pkg.sections.map((sec) => {
    let secCorrect = 0;
    let secPendingAi = 0;
    const isProductiveSec =
      sec.sectionKind === 'writing' ||
      sec.sectionKind === 'speaking' ||
      sec.questions.every((q) => isProductiveQuestion(q));

    for (const q of sec.questions) {
      totalQuestions += 1;
      const ev = evalMap[q.id];
      if (isProductiveQuestion(q) && !ev) {
        secPendingAi += 1;
        pendingAiGradingCount += 1;
      }
      const correct = isQuestionAnswerCorrect(q, answers[q.id], ev);
      if (correct) {
        totalCorrect += 1;
        secCorrect += 1;
      }
      const key = `${sec.id}::${q.subTypeId}`;
      const existing = subTypeMap.get(key) ?? {
        sectionId: sec.id,
        sectionTitle: sec.title,
        subTypeId: q.subTypeId,
        subTypeLabel: q.subTypeLabel,
        correct: 0,
        total: 0,
      };
      existing.total += 1;
      if (correct) existing.correct += 1;
      subTypeMap.set(key, existing);
    }
    return {
      section: sec,
      correct: secCorrect,
      total: sec.questions.length,
      ratio: sec.questions.length > 0 ? secCorrect / sec.questions.length : 0,
      isProductiveSec,
      pendingAiCount: secPendingAi,
    };
  });

  let sections: FullExamSectionScore[] = [];
  let scaledTotal = 0;
  let scaledMax = 100;
  let scaledLabel = '';
  let benchmarkLabel = '';
  let passed = false;
  let failedByCutoff = false;

  if (pkg.variantId.startsWith('jlpt-')) {
    const rule = JLPT_PASS_RULES[pkg.variantId as keyof typeof JLPT_PASS_RULES];
    // Separate listening vs language knowledge & reading
    const listeningEntries = rawSections.filter((s) => s.section.isListening);
    const nonListeningEntries = rawSections.filter((s) => !s.section.isListening);

    const listenCorrect = listeningEntries.reduce((a, b) => a + b.correct, 0);
    const listenTotal = listeningEntries.reduce((a, b) => a + b.total, 0);
    const listenScore = Math.round((listenTotal > 0 ? listenCorrect / listenTotal : 0) * 60);

    if (rule.combinedLangReading) {
      const lrCorrect = nonListeningEntries.reduce((a, b) => a + b.correct, 0);
      const lrTotal = nonListeningEntries.reduce((a, b) => a + b.total, 0);
      const lrScore = Math.round((lrTotal > 0 ? lrCorrect / lrTotal : 0) * 120);
      const lrPassed = lrScore >= rule.langReadMin;
      const lPassed = listenScore >= rule.listenMin;
      sections = [
        {
          sectionId: 'lang-reading',
          title: 'Pengetahuan Bahasa & Membaca (Moji-Goi · Bunpou · Dokkai)',
          correct: lrCorrect,
          total: lrTotal,
          scaledScore: lrScore,
          scaledMax: 120,
          minPass: rule.langReadMin,
          passed: lrPassed,
        },
        {
          sectionId: 'listening',
          title: 'Menyimak (Choukai)',
          correct: listenCorrect,
          total: listenTotal,
          scaledScore: listenScore,
          scaledMax: 60,
          minPass: rule.listenMin,
          passed: lPassed,
        },
      ];
      scaledTotal = lrScore + listenScore;
      failedByCutoff = scaledTotal >= rule.passTotal && (!lrPassed || !lPassed);
      passed = scaledTotal >= rule.passTotal && lrPassed && lPassed;
    } else {
      // N3–N1: split Language Knowledge (60) + Reading (60) + Listening (60)
      let langCorrect = 0;
      let langTotal = 0;
      let readCorrect = 0;
      let readTotal = 0;
      for (const sec of pkg.sections) {
        if (sec.isListening) continue;
        for (const q of sec.questions) {
          const isRead =
            q.subTypeId.includes('dokkai') ||
            q.subTypeId.includes('reading') ||
            q.subTypeId.includes('info-retrieval');
          const ok = isQuestionAnswerCorrect(q, answers[q.id]);
          if (isRead) {
            readTotal += 1;
            if (ok) readCorrect += 1;
          } else {
            langTotal += 1;
            if (ok) langCorrect += 1;
          }
        }
      }
      const langScore = Math.round((langTotal > 0 ? langCorrect / langTotal : 0) * 60);
      const readScore = Math.round((readTotal > 0 ? readCorrect / readTotal : 0) * 60);
      const langPassed = langScore >= rule.langMin;
      const readPassed = readScore >= rule.readMin;
      const lPassed = listenScore >= rule.listenMin;
      sections = [
        {
          sectionId: 'lang',
          title: 'Pengetahuan Bahasa (Moji-Goi & Bunpou)',
          correct: langCorrect,
          total: langTotal,
          scaledScore: langScore,
          scaledMax: 60,
          minPass: rule.langMin,
          passed: langPassed,
        },
        {
          sectionId: 'reading',
          title: 'Membaca (Dokkai)',
          correct: readCorrect,
          total: readTotal,
          scaledScore: readScore,
          scaledMax: 60,
          minPass: rule.readMin,
          passed: readPassed,
        },
        {
          sectionId: 'listening',
          title: 'Menyimak (Choukai)',
          correct: listenCorrect,
          total: listenTotal,
          scaledScore: listenScore,
          scaledMax: 60,
          minPass: rule.listenMin,
          passed: lPassed,
        },
      ];
      scaledTotal = langScore + readScore + listenScore;
      failedByCutoff = scaledTotal >= rule.passTotal && (!langPassed || !readPassed || !lPassed);
      passed = scaledTotal >= rule.passTotal && langPassed && readPassed && lPassed;
    }
    scaledMax = 180;
    scaledLabel = `${scaledTotal} / 180`;
    benchmarkLabel = passed
      ? `Lulus ${pkg.variantId.toUpperCase()} (Ambang ${rule.passTotal})`
      : failedByCutoff
      ? `Tidak Lulus (Cutoff Seksi Belum Tercapai)`
      : `Belum Lulus (Butuh ≥ ${rule.passTotal})`;
  } else if (pkg.variantId === 'toefl-itp' || pkg.variantId === 'toafl') {
    const s1 = ratioToItpSection(rawSections[0]?.ratio ?? 0, 68);
    const s2 = ratioToItpSection(rawSections[1]?.ratio ?? 0, 68);
    const s3 = ratioToItpSection(rawSections[2]?.ratio ?? 0, 67);
    const maxArr: (67 | 68)[] = [68, 68, 67];
    const scoreArr = [s1, s2, s3];
    sections = rawSections.map((r, i) => ({
      sectionId: r.section.id,
      title: r.section.title,
      correct: r.correct,
      total: r.total,
      scaledScore: scoreArr[i] ?? 31,
      scaledMax: maxArr[i] ?? 68,
    }));
    scaledTotal = Math.round(((s1 + s2 + s3) * 10) / 3);
    scaledMax = 677;
    scaledLabel = `${scaledTotal} / 677`;
    const passMark = pkg.variantId === 'toafl' ? 500 : 550;
    passed = scaledTotal >= passMark;
    benchmarkLabel =
      scaledTotal >= 600
        ? 'Sangat Unggul (C1–C2)'
        : scaledTotal >= passMark
        ? `Memenuhi Target (${passMark}+)`
        : scaledTotal >= 460
        ? 'Menengah (B1)'
        : 'Dasar (A2)';
  } else if (pkg.variantId === 'toefl-ibt') {
    const computeIbtProductiveScore = (sec: ExamSectionSpec): number => {
      let weightedSum = 0;
      let totalWeight = 0;
      for (const q of sec.questions) {
        const w = q.taskWeight ?? 1;
        totalWeight += w;
        const ev = evalMap[q.id];
        if (ev && ev.maxScore > 0) {
          const normalized30 = Math.max(0, Math.min(30, (ev.overallScore / ev.maxScore) * 30));
          weightedSum += normalized30 * w;
        }
      }
      return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
    };

    sections = rawSections.map((r) => {
      if (r.isProductiveSec) {
        const aiScore = computeIbtProductiveScore(r.section);
        return {
          sectionId: r.section.id,
          title: r.section.title,
          correct: r.correct,
          total: r.total,
          scaledScore: aiScore,
          scaledMax: 30,
          isAiGraded: true,
          pendingAiCount: r.pendingAiCount,
        };
      }
      return {
        sectionId: r.section.id,
        title: r.section.title,
        correct: r.correct,
        total: r.total,
        scaledScore: Math.round(r.ratio * 30),
        scaledMax: 30,
      };
    });

    const has4Sections = sections.length >= 4;
    scaledTotal = has4Sections
      ? sections.reduce((sum, s) => sum + s.scaledScore, 0)
      : sections.reduce((sum, s) => sum + s.scaledScore, 0) * 2;
    scaledMax = 120;
    scaledLabel =
      pendingAiGradingCount > 0
        ? `${scaledTotal} / 120 (${pendingAiGradingCount} tugas menunggu AI)`
        : `${scaledTotal} / 120`;
    passed = scaledTotal >= 90 && pendingAiGradingCount === 0;
    benchmarkLabel =
      pendingAiGradingCount > 0
        ? 'Sebagian Speaking/Writing Belum Dinilai AI'
        : scaledTotal >= 100
        ? 'Kompetitif Universitas Top (100+)'
        : scaledTotal >= 90
        ? 'Memenuhi Standar Pascasarjana (90+)'
        : 'Perlu Penguatan Menuju 90+';
  } else if (pkg.variantId === 'ielts') {
    const computeIeltsProductiveBand = (sec: ExamSectionSpec): number => {
      let weightedSum = 0;
      let totalWeight = 0;
      let anyGraded = false;
      for (const q of sec.questions) {
        const w = q.taskWeight ?? 1;
        totalWeight += w;
        const ev = evalMap[q.id];
        if (ev && ev.maxScore > 0) {
          anyGraded = true;
          const normalized9 = Math.max(0, Math.min(9, (ev.overallScore / ev.maxScore) * 9));
          weightedSum += normalized9 * w;
        }
      }
      if (!anyGraded || totalWeight <= 0) return 0;
      return roundHalfBand(weightedSum / totalWeight);
    };

    sections = rawSections.map((r) => {
      if (r.isProductiveSec) {
        const band = computeIeltsProductiveBand(r.section);
        return {
          sectionId: r.section.id,
          title: r.section.title,
          correct: r.correct,
          total: r.total,
          scaledScore: band,
          scaledMax: 9,
          isAiGraded: true,
          pendingAiCount: r.pendingAiCount,
        };
      }
      return {
        sectionId: r.section.id,
        title: r.section.title,
        correct: r.correct,
        total: r.total,
        scaledScore: ratioToIeltsBand(r.ratio),
        scaledMax: 9,
      };
    });

    const gradedSections = sections.filter((s) => !s.isAiGraded || (s.pendingAiCount ?? 0) < s.total);
    const avgBand =
      gradedSections.length > 0
        ? gradedSections.reduce((sum, s) => sum + s.scaledScore, 0) / gradedSections.length
        : 0;
    scaledTotal = roundHalfBand(avgBand);
    scaledMax = 9;
    scaledLabel =
      pendingAiGradingCount > 0
        ? `Band ${scaledTotal.toFixed(1)} / 9.0 (${pendingAiGradingCount} tugas menunggu AI)`
        : `Band ${scaledTotal.toFixed(1)} / 9.0`;
    passed = scaledTotal >= 6.5 && pendingAiGradingCount === 0;
    benchmarkLabel =
      pendingAiGradingCount > 0
        ? 'Sebagian Writing/Speaking Belum Dinilai AI'
        : scaledTotal >= 7.5
        ? 'Very Good User (Band 7.5+)'
        : scaledTotal >= 6.5
        ? 'Competent / Target S2 (Band 6.5+)'
        : 'Modest User — Perlu Drilling';
  } else if (pkg.variantId === 'toeic') {
    const listenScore = Math.max(5, Math.min(495, Math.round((5 + (rawSections[0]?.ratio ?? 0) * 490) / 5) * 5));
    const readScore = Math.max(5, Math.min(495, Math.round((5 + (rawSections[1]?.ratio ?? 0) * 490) / 5) * 5));
    sections = rawSections.map((r, i) => ({
      sectionId: r.section.id,
      title: r.section.title,
      correct: r.correct,
      total: r.total,
      scaledScore: i === 0 ? listenScore : readScore,
      scaledMax: 495,
    }));
    scaledTotal = listenScore + readScore;
    scaledMax = 990;
    scaledLabel = `${scaledTotal} / 990`;
    passed = scaledTotal >= 785;
    benchmarkLabel =
      scaledTotal >= 860
        ? 'Komunikasi Internasional Mahir (860+)'
        : scaledTotal >= 785
        ? 'Working Proficiency Plus (785+)'
        : 'Menengah — Perlu Latihan Kecepatan';
  } else if (pkg.variantId === 'topik-1') {
    const listenScore = Math.round((rawSections[0]?.ratio ?? 0) * 100);
    const readScore = Math.round((rawSections[1]?.ratio ?? 0) * 100);
    sections = rawSections.map((r, i) => ({
      sectionId: r.section.id,
      title: r.section.title,
      correct: r.correct,
      total: r.total,
      scaledScore: i === 0 ? listenScore : readScore,
      scaledMax: 100,
    }));
    scaledTotal = listenScore + readScore;
    scaledMax = 200;
    scaledLabel = `${scaledTotal} / 200`;
    passed = scaledTotal >= 80;
    benchmarkLabel =
      scaledTotal >= 140
        ? 'Lulus TOPIK I · Level 2 (2급)'
        : scaledTotal >= 80
        ? 'Lulus TOPIK I · Level 1 (1급)'
        : 'Belum Lulus (Butuh ≥ 80 untuk 1급)';
  } else if (pkg.variantId === 'topik-2') {
    const computeTopikWritingScore = (sec: ExamSectionSpec): number => {
      let weightedSum = 0;
      let totalWeight = 0;
      for (const q of sec.questions) {
        const w = q.taskWeight ?? 1;
        totalWeight += w;
        if (isProductiveQuestion(q)) {
          const ev = evalMap[q.id];
          if (ev && ev.maxScore > 0) {
            const normalized100 = Math.max(0, Math.min(100, (ev.overallScore / ev.maxScore) * 100));
            weightedSum += normalized100 * w;
          }
        } else if (isQuestionAnswerCorrect(q, answers[q.id])) {
          weightedSum += 100 * w;
        }
      }
      return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
    };

    sections = rawSections.map((r) => {
      if (r.isProductiveSec || r.section.sectionKind === 'writing') {
        const wScore = computeTopikWritingScore(r.section);
        return {
          sectionId: r.section.id,
          title: r.section.title,
          correct: r.correct,
          total: r.total,
          scaledScore: wScore,
          scaledMax: 100,
          isAiGraded: r.section.questions.some((q) => isProductiveQuestion(q)),
          pendingAiCount: r.pendingAiCount,
        };
      }
      return {
        sectionId: r.section.id,
        title: r.section.title,
        correct: r.correct,
        total: r.total,
        scaledScore: Math.round(r.ratio * 100),
        scaledMax: 100,
      };
    });

    scaledTotal = sections.reduce((sum, s) => sum + s.scaledScore, 0);
    scaledMax = 300;
    scaledLabel =
      pendingAiGradingCount > 0
        ? `${scaledTotal} / 300 (${pendingAiGradingCount} tugas 쓰기 menunggu AI)`
        : `${scaledTotal} / 300`;
    passed = scaledTotal >= 120 && pendingAiGradingCount === 0;
    benchmarkLabel =
      pendingAiGradingCount > 0
        ? 'Sebagian Tugas Menulis (쓰기) Belum Dinilai AI'
        : scaledTotal >= 230
        ? 'Lulus TOPIK II · Level 6 (6급 · Mahir)'
        : scaledTotal >= 190
        ? 'Lulus TOPIK II · Level 5 (5급 · Pascasarjana)'
        : scaledTotal >= 150
        ? 'Lulus TOPIK II · Level 4 (4급 · Standar GKS)'
        : scaledTotal >= 120
        ? 'Lulus TOPIK II · Level 3 (3급 · Menengah)'
        : 'Belum Lulus (Butuh ≥ 120 untuk 3급)';
  }

  return {
    id: existingAttemptId || `attempt-${pkg.id}-${Date.now()}`,
    packageId: pkg.id,
    packageTitle: pkg.title,
    variantId: pkg.variantId,
    language: pkg.language,
    completedAt: Date.now(),
    elapsedSec,
    pauseCount,
    totalCorrect,
    totalQuestions,
    scaledTotal,
    scaledMax,
    scaledLabel,
    benchmarkLabel,
    passed,
    failedByCutoff,
    sections,
    subTypes: Array.from(subTypeMap.values()),
    answers,
    flaggedIds,
    ...(Object.keys(evalMap).length > 0 ? { aiEvaluations: evalMap } : {}),
    ...(pendingAiGradingCount > 0 ? { pendingAiGradingCount } : {}),
  };
}

// ============================================================================
// Drilling Pool Builder & Diagnostic Weakness Analyzer
// ============================================================================

export interface DrillingQuestionEntry {
  packageId: string;
  packageTitle: string;
  section: ExamSectionSpec;
  stimulus?: ExamStimulus;
  question: ExamPackageQuestion;
}

export function buildDrillingQuestionPool(
  packages: FullExamPackage[],
  options: {
    sectionId?: string;
    subTypeId?: string;
    filter: 'all' | 'wrong' | 'unattempted';
    wrongIds: Set<string>;
    attemptedIds: Set<string>;
    limit: number;
  }
): DrillingQuestionEntry[] {
  const pool: DrillingQuestionEntry[] = [];
  for (const pkg of packages) {
    for (const sec of pkg.sections) {
      if (options.sectionId && options.sectionId !== 'all' && sec.id !== options.sectionId) continue;
      const stimMap = new Map<string, ExamStimulus>();
      for (const s of sec.stimuli) stimMap.set(s.id, s);

      for (const q of sec.questions) {
        if (options.subTypeId && options.subTypeId !== 'all' && q.subTypeId !== options.subTypeId) continue;
        if (options.filter === 'wrong' && !options.wrongIds.has(q.id)) continue;
        if (options.filter === 'unattempted' && options.attemptedIds.has(q.id)) continue;
        pool.push({
          packageId: pkg.id,
          packageTitle: pkg.title,
          section: sec,
          stimulus: q.stimulusId ? stimMap.get(q.stimulusId) : undefined,
          question: q,
        });
      }
    }
  }

  // Prioritize previously wrong items first, then deterministic shuffle by recency
  const prioritized = [...pool].sort((a, b) => {
    const aWrong = options.wrongIds.has(a.question.id) ? 1 : 0;
    const bWrong = options.wrongIds.has(b.question.id) ? 1 : 0;
    if (aWrong !== bWrong) return bWrong - aWrong;
    return Math.random() - 0.5;
  });

  return prioritized.slice(0, options.limit);
}

export function classifyWeaknessTier(accuracyPct: number | null): WeaknessTier {
  if (accuracyPct === null) return 'untested';
  if (accuracyPct < 55) return 'critical';
  if (accuracyPct < 75) return 'needs-work';
  if (accuracyPct < 90) return 'stable';
  return 'strong';
}

export function computeWeaknessDiagnostics(
  variantId: ExamVariantId,
  manifestItems: ExamPackageManifestItem[],
  statsMap: Record<string, ComponentMasteryStat> | undefined,
  wrongQuestionIds: Record<string, string[]> | undefined
): {
  items: SubTypeDiagnosticItem[];
  topRecommendations: SubTypeDiagnosticItem[];
  sectionSummaries: {
    sectionId: string;
    sectionTitle: string;
    attempts: number;
    correct: number;
    accuracyPct: number | null;
    tier: WeaknessTier;
  }[];
  overallAccuracyPct: number | null;
  totalPracticedItems: number;
} {
  // Gather all known sub-types for this variant from manifest
  const catalogSubTypes = new Map<
    string,
    { sectionId: string; sectionTitle: string; subTypeId: string; subTypeLabel: string; weight: number }
  >();
  for (const pkg of manifestItems) {
    if (pkg.variantId !== variantId) continue;
    for (const st of pkg.subTypes) {
      const existing = catalogSubTypes.get(st.id);
      if (!existing) {
        catalogSubTypes.set(st.id, {
          sectionId: st.sectionId,
          sectionTitle: st.sectionTitle,
          subTypeId: st.id,
          subTypeLabel: st.label,
          weight: st.count,
        });
      }
    }
  }

  // Also include any sub-types recorded in statsMap
  for (const stat of Object.values(statsMap ?? {})) {
    if (stat.variantId !== variantId) continue;
    if (!catalogSubTypes.has(stat.subTypeId)) {
      catalogSubTypes.set(stat.subTypeId, {
        sectionId: stat.sectionId,
        sectionTitle: stat.sectionTitle,
        subTypeId: stat.subTypeId,
        subTypeLabel: stat.subTypeLabel,
        weight: 10,
      });
    }
  }

  const wrongList = wrongQuestionIds?.[variantId] ?? [];

  const items: SubTypeDiagnosticItem[] = [];
  const sectionAgg = new Map<string, { title: string; attempts: number; correct: number }>();
  let totalAttempts = 0;
  let totalCorrect = 0;

  for (const meta of catalogSubTypes.values()) {
    const stat = statsMap?.[`${variantId}::${meta.subTypeId}`];
    const attempts = stat?.attempts ?? 0;
    const correct = stat?.correct ?? 0;
    const accuracyPct = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
    const avgSecPerQuestion =
      attempts > 0 && stat?.totalTimeSec ? Math.round(stat.totalTimeSec / attempts) : null;

    let trendDeltaPct: number | null = null;
    if (stat && stat.recentOutcomes.length >= 6) {
      const half = Math.floor(stat.recentOutcomes.length / 2);
      const older = stat.recentOutcomes.slice(0, half);
      const newer = stat.recentOutcomes.slice(-half);
      const oldAcc = older.filter(Boolean).length / older.length;
      const newAcc = newer.filter(Boolean).length / newer.length;
      trendDeltaPct = Math.round((newAcc - oldAcc) * 100);
    }

    const tier = classifyWeaknessTier(accuracyPct);
    const wrongPoolCount = wrongList.filter((id) => id.includes(meta.subTypeId)).length;

    // Estimate realistic score uplift if accuracy improves to 85%
    const gap = accuracyPct !== null ? Math.max(0, 85 - accuracyPct) : 25;
    let estimatedScoreImpactLabel = 'Belum ada data uji';
    if (accuracyPct !== null) {
      if (variantId.startsWith('jlpt-')) {
        const pts = Math.max(2, Math.round((gap / 100) * Math.min(28, meta.weight * 1.4)));
        estimatedScoreImpactLabel = `Potensi +${pts} poin JLPT`;
      } else if (variantId === 'ielts') {
        const band = Math.max(0.5, Math.round(((gap / 100) * 1.5) * 2) / 2);
        estimatedScoreImpactLabel = `Potensi +${band.toFixed(1)} Band`;
      } else if (variantId === 'toeic') {
        const pts = Math.max(15, Math.round(((gap / 100) * meta.weight * 3) / 5) * 5);
        estimatedScoreImpactLabel = `Potensi +${pts} poin TOEIC`;
      } else if (variantId === 'toefl-ibt') {
        const pts = Math.max(2, Math.round((gap / 100) * 14));
        estimatedScoreImpactLabel = `Potensi +${pts} poin iBT`;
      } else if (variantId === 'topik-1' || variantId === 'topik-2') {
        const pts = Math.max(4, Math.round((gap / 100) * Math.min(30, meta.weight * 2)));
        estimatedScoreImpactLabel = `Potensi +${pts} poin TOPIK`;
      } else {
        const pts = Math.max(10, Math.round((gap / 100) * Math.min(55, meta.weight * 2.2)));
        estimatedScoreImpactLabel = `Potensi +${pts} poin`;
      }
    }

    items.push({
      variantId,
      sectionId: meta.sectionId,
      sectionTitle: meta.sectionTitle,
      subTypeId: meta.subTypeId,
      subTypeLabel: meta.subTypeLabel,
      attempts,
      correct,
      accuracyPct,
      avgSecPerQuestion,
      trendDeltaPct,
      tier,
      wrongPoolCount,
      estimatedScoreImpactLabel,
    });

    totalAttempts += attempts;
    totalCorrect += correct;

    const sAgg = sectionAgg.get(meta.sectionId) ?? { title: meta.sectionTitle, attempts: 0, correct: 0 };
    sAgg.attempts += attempts;
    sAgg.correct += correct;
    sectionAgg.set(meta.sectionId, sAgg);
  }

  // Sort weakest tested first, then untested
  items.sort((a, b) => {
    if (a.accuracyPct === null && b.accuracyPct === null) return a.sectionTitle.localeCompare(b.sectionTitle);
    if (a.accuracyPct === null) return 1;
    if (b.accuracyPct === null) return -1;
    if (a.accuracyPct !== b.accuracyPct) return a.accuracyPct - b.accuracyPct;
    return b.attempts - a.attempts;
  });

  const testedWeak = items.filter((i) => i.accuracyPct !== null && i.accuracyPct < 90);
  const topRecommendations =
    testedWeak.length > 0 ? testedWeak.slice(0, 3) : items.slice(0, 3);

  const sectionSummaries = Array.from(sectionAgg.entries()).map(([sectionId, s]) => {
    const accuracyPct = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : null;
    return {
      sectionId,
      sectionTitle: s.title,
      attempts: s.attempts,
      correct: s.correct,
      accuracyPct,
      tier: classifyWeaknessTier(accuracyPct),
    };
  });

  return {
    items,
    topRecommendations,
    sectionSummaries,
    overallAccuracyPct: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null,
    totalPracticedItems: totalAttempts,
  };
}

export function formatExamClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}
