import type { ExamVariantId } from '../../types/examPackage';
import type { ExamGuideBlueprint, ExamScoringSystem } from '../../types/examGuide';
import { JLPT_GUIDES } from './jlptGuides';
import { ENGLISH_GUIDES } from './englishGuides';
import { ARABIC_GUIDES } from './arabicGuides';
import { KOREAN_GUIDES } from './koreanGuides';

export const EXAM_GUIDE_CATALOG: Record<ExamVariantId, ExamGuideBlueprint> = {
  ...JLPT_GUIDES,
  ...ENGLISH_GUIDES,
  ...ARABIC_GUIDES,
  ...KOREAN_GUIDES,
};

export function getExamGuideBlueprint(variantId: ExamVariantId): ExamGuideBlueprint {
  return EXAM_GUIDE_CATALOG[variantId] ?? EXAM_GUIDE_CATALOG['jlpt-n5'];
}

export interface CalculatedExamScoreResult {
  sectionResults: {
    id: string;
    label: string;
    rawValue: number;
    scaledScore: number;
    maxScaled: number;
    minPassScaled?: number;
    sectionPassed: boolean;
  }[];
  totalScore: number;
  totalDisplay: string;
  secondaryDisplay?: string;
  passedTotal: boolean;
  passedAllSections: boolean;
  overallPassed: boolean;
  statusHeadline: string;
  statusDetail: string;
}

function rawToIeltsBand(raw: number, maxRaw: number, kind: 'listening' | 'reading' = 'reading'): number {
  const raw40 = maxRaw > 0 ? Math.max(0, Math.min(40, Math.round((raw / maxRaw) * 40))) : 0;
  if (kind === 'listening') {
    if (raw40 >= 39) return 9.0;
    if (raw40 >= 37) return 8.5;
    if (raw40 >= 35) return 8.0;
    if (raw40 >= 32) return 7.5;
    if (raw40 >= 30) return 7.0;
    if (raw40 >= 26) return 6.5;
    if (raw40 >= 23) return 6.0;
    if (raw40 >= 18) return 5.5;
    if (raw40 >= 16) return 5.0;
    if (raw40 >= 13) return 4.5;
    if (raw40 >= 10) return 4.0;
    if (raw40 >= 8) return 3.5;
    if (raw40 >= 6) return 3.0;
    if (raw40 >= 4) return 2.5;
    return raw40 > 0 ? 2.0 : 0;
  }
  if (raw40 >= 39) return 9.0;
  if (raw40 >= 37) return 8.5;
  if (raw40 >= 35) return 8.0;
  if (raw40 >= 33) return 7.5;
  if (raw40 >= 30) return 7.0;
  if (raw40 >= 27) return 6.5;
  if (raw40 >= 23) return 6.0;
  if (raw40 >= 19) return 5.5;
  if (raw40 >= 15) return 5.0;
  if (raw40 >= 13) return 4.5;
  if (raw40 >= 10) return 4.0;
  if (raw40 >= 8) return 3.5;
  if (raw40 >= 6) return 3.0;
  if (raw40 >= 4) return 2.5;
  return raw40 > 0 ? 2.0 : 0;
}

function interpPts(x: number, pts: readonly [number, number][]): number {
  const v = Math.max(0, Math.min(1, x));
  for (let i = 1; i < pts.length; i += 1) {
    const [x1, y1] = pts[i - 1];
    const [x2, y2] = pts[i];
    if (v <= x2) return y1 + ((v - x1) / (x2 - x1 || 1)) * (y2 - y1);
  }
  return pts[pts.length - 1][1];
}

export function calculateInteractiveScore(
  scoring: ExamScoringSystem,
  rawBySectionId: Record<string, number>
): CalculatedExamScoreResult {
  const sectionResults = scoring.calculatorSections.map((sec) => {
    const raw = Math.max(0, Math.min(sec.maxRaw, rawBySectionId[sec.id] ?? Math.round(sec.maxRaw * 0.7)));
    const ratio = sec.maxRaw > 0 ? raw / sec.maxRaw : 0;
    let scaledScore = 0;

    if (scoring.mode === 'jlpt-irt-180') {
      scaledScore = Math.round(ratio * sec.maxScaled);
    } else if (scoring.mode === 'scaled-677') {
      const idLow = sec.id.toLowerCase();
      const curve: readonly [number, number][] =
        idLow.includes('struct') || idLow.includes('tarakib')
          ? [[0, 31], [0.25, 34], [0.375, 38], [0.5, 44], [0.625, 49], [0.75, 53], [0.875, 58], [0.95, 64], [1, 68]]
          : idLow.includes('read') || idLow.includes('qira') || idLow.includes('maqru')
          ? [[0, 31], [0.2, 35], [0.3, 40], [0.4, 43], [0.5, 46], [0.6, 49], [0.7, 52], [0.8, 55], [0.9, 61], [0.96, 65], [1, 67]]
          : [[0, 31], [0.2, 35], [0.3, 41], [0.4, 47], [0.5, 49], [0.6, 52], [0.7, 54], [0.8, 57], [0.9, 63], [0.96, 66], [1, 68]];
      scaledScore = Math.max(31, Math.min(sec.maxScaled, Math.round(interpPts(ratio, curve))));
    } else if (scoring.mode === 'ibt-adaptive-2026') {
      // raw 0..60 maps to 1.0..6.0 in 0.5 increments
      const exact = 1.0 + (raw / 60) * 5.0;
      scaledScore = Math.min(6.0, Math.max(1.0, Math.round(exact * 2) / 2));
    } else if (scoring.mode === 'ielts-band-9') {
      if (sec.maxRaw === 18) {
        scaledScore = Math.min(9.0, Math.max(0, Math.round((raw / 2) * 2) / 2));
      } else {
        const isListen = sec.id.toLowerCase().includes('listen');
        scaledScore = rawToIeltsBand(raw, sec.maxRaw, isListen ? 'listening' : 'reading');
      }
    } else if (scoring.mode === 'topik-200' || scoring.mode === 'topik-300') {
      scaledScore = Math.round(ratio * sec.maxScaled);
    } else {
      // toeic-990 (5..495 in steps of 5, calibrated ETS curve)
      const isListen = sec.id.toLowerCase().includes('listen');
      const curve: readonly [number, number][] = isListen
        ? [[0, 5], [0.15, 25], [0.3, 80], [0.45, 165], [0.6, 260], [0.7, 325], [0.8, 395], [0.88, 445], [0.95, 495], [1, 495]]
        : [[0, 5], [0.15, 15], [0.3, 60], [0.45, 140], [0.6, 235], [0.7, 295], [0.8, 365], [0.9, 435], [0.97, 490], [1, 495]];
      scaledScore = Math.min(495, Math.max(5, Math.round(interpPts(ratio, curve) / 5) * 5));
    }

    const sectionPassed =
      sec.minPassScaled === undefined ? true : scaledScore >= sec.minPassScaled;

    return {
      id: sec.id,
      label: sec.label,
      rawValue: raw,
      scaledScore,
      maxScaled: sec.maxScaled,
      minPassScaled: sec.minPassScaled,
      sectionPassed,
    };
  });

  let totalScore = 0;
  let totalDisplay = '';
  let secondaryDisplay: string | undefined;

  if (scoring.mode === 'jlpt-irt-180') {
    totalScore = sectionResults.reduce((acc, s) => acc + s.scaledScore, 0);
    totalDisplay = `${totalScore} / 180`;
  } else if (scoring.mode === 'scaled-677') {
    const sum = sectionResults.reduce((acc, s) => acc + s.scaledScore, 0);
    totalScore = Math.round((sum * 10) / Math.max(1, sectionResults.length));
    totalDisplay = `${totalScore} / 677`;
  } else if (scoring.mode === 'ibt-adaptive-2026') {
    const avg =
      sectionResults.reduce((acc, s) => acc + s.scaledScore, 0) /
      Math.max(1, sectionResults.length);
    totalScore = Math.min(6.0, Math.max(1.0, Math.floor(avg * 2 + 0.5 + 1e-9) / 2));
    const ETS_CONCORDANCE: Record<string, string> = {
      '6.0': '114–120 / 120 (CEFR C2)',
      '5.5': '107–113 / 120 (CEFR C1)',
      '5.0': '95–106 / 120 (CEFR C1)',
      '4.5': '86–94 / 120 (CEFR B2)',
      '4.0': '72–85 / 120 (CEFR B2)',
      '3.5': '58–71 / 120 (CEFR B1)',
      '3.0': '44–57 / 120 (CEFR B1)',
      '2.5': '32–43 / 120 (CEFR A2)',
      '2.0': '19–31 / 120 (CEFR A2)',
      '1.5': '10–18 / 120 (CEFR A1)',
      '1.0': '0–9 / 120 (CEFR A1)',
    };
    totalDisplay = `${totalScore.toFixed(1)} / 6.0`;
    secondaryDisplay = `Setara konkordansi ETS: ${ETS_CONCORDANCE[totalScore.toFixed(1)] ?? '0–120 / 120'}`;
  } else if (scoring.mode === 'ielts-band-9') {
    const avg =
      sectionResults.reduce((acc, s) => acc + s.scaledScore, 0) /
      Math.max(1, sectionResults.length);
    totalScore = Math.min(9.0, Math.max(0, Math.floor(avg * 2 + 0.5 + 1e-9) / 2));
    totalDisplay = `Band ${totalScore.toFixed(1)}`;
  } else if (scoring.mode === 'topik-200') {
    totalScore = sectionResults.reduce((acc, s) => acc + s.scaledScore, 0);
    totalDisplay = `${totalScore} / 200`;
    secondaryDisplay =
      totalScore >= 140
        ? 'Estimasi Lulus 2급 (Level 2)'
        : totalScore >= 80
        ? 'Estimasi Lulus 1급 (Level 1)'
        : 'Belum Mencapai 1급 (≥ 80)';
  } else if (scoring.mode === 'topik-300') {
    totalScore = sectionResults.reduce((acc, s) => acc + s.scaledScore, 0);
    totalDisplay = `${totalScore} / 300`;
    secondaryDisplay =
      totalScore >= 230
        ? 'Estimasi 6급 (Mahir)'
        : totalScore >= 190
        ? 'Estimasi 5급 (Pascasarjana)'
        : totalScore >= 150
        ? 'Estimasi 4급 (Standar GKS)'
        : totalScore >= 120
        ? 'Estimasi 3급 (Menengah)'
        : 'Belum Mencapai 3급 (≥ 120)';
  } else {
    totalScore = sectionResults.reduce((acc, s) => acc + s.scaledScore, 0);
    totalDisplay = `${totalScore} / 990`;
  }

  const passedTotal = totalScore >= scoring.totalPassMin;
  const failedSections = sectionResults.filter((s) => !s.sectionPassed);
  const passedAllSections = failedSections.length === 0;
  const overallPassed = passedTotal && passedAllSections;

  let statusHeadline = '';
  let statusDetail = '';
  if (overallPassed) {
    statusHeadline = 'LULUS · Memenuhi Total & Seluruh Seksi';
    statusDetail = `Estimasi ${totalDisplay} telah melampaui ambang target (${scoring.totalPassMin}) dan tidak ada seksi yang jatuh di bawah batas minimal.`;
  } else if (passedTotal && !passedAllSections) {
    statusHeadline = `GAGAL SEKSI · ${failedSections[0].label} di Bawah Batas`;
    statusDetail = `Meskipun total ${totalDisplay} mencukupi, seksi "${failedSections[0].label}" (${failedSections[0].scaledScore}) masih di bawah batas minimal (${failedSections[0].minPassScaled}). Prioritaskan drilling pada seksi ini!`;
  } else {
    statusHeadline = `BELUM MENCAPAI TARGET (Target ≥ ${scoring.totalPassMin})`;
    statusDetail = `Estimasi ${totalDisplay} masih membutuhkan peningkatan. Fokuskan latihan harian pada seksi dengan skor terendah.`;
  }

  return {
    sectionResults,
    totalScore,
    totalDisplay,
    secondaryDisplay,
    passedTotal,
    passedAllSections,
    overallPassed,
    statusHeadline,
    statusDetail,
  };
}
