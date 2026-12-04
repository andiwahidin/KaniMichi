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

function rawToIeltsBand(raw: number, maxRaw: number): number {
  const ratio = maxRaw > 0 ? Math.max(0, Math.min(1, raw / maxRaw)) : 0;
  // Calibrated to official IELTS Academic Listening/Reading raw-to-band curve
  if (ratio >= 0.975) return 9.0;
  if (ratio >= 0.9) return 8.5;
  if (ratio >= 0.85) return 8.0;
  if (ratio >= 0.775) return 7.5;
  if (ratio >= 0.725) return 7.0;
  if (ratio >= 0.65) return 6.5;
  if (ratio >= 0.575) return 6.0;
  if (ratio >= 0.475) return 5.5;
  if (ratio >= 0.375) return 5.0;
  if (ratio >= 0.3) return 4.5;
  if (ratio >= 0.225) return 4.0;
  if (ratio >= 0.15) return 3.5;
  return 3.0;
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
      scaledScore = Math.round(31 + ratio * (sec.maxScaled - 31));
    } else if (scoring.mode === 'ibt-adaptive-2026') {
      // raw 0..60 maps to 1.0..6.0 in 0.5 increments
      const exact = 1.0 + (raw / 60) * 5.0;
      scaledScore = Math.min(6.0, Math.max(1.0, Math.round(exact * 2) / 2));
    } else if (scoring.mode === 'ielts-band-9') {
      if (sec.maxRaw === 18) {
        scaledScore = Math.min(9.0, Math.max(0, Math.round((raw / 2) * 2) / 2));
      } else {
        scaledScore = rawToIeltsBand(raw, sec.maxRaw);
      }
    } else if (scoring.mode === 'topik-200' || scoring.mode === 'topik-300') {
      scaledScore = Math.round(ratio * sec.maxScaled);
    } else {
      // toeic-990 (5..495 in steps of 5)
      scaledScore = Math.min(495, Math.max(5, Math.round((5 + ratio * 490) / 5) * 5));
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
    totalScore = Math.round(avg * 2) / 2;
    const equiv120 = Math.min(120, Math.max(0, Math.round(((totalScore - 1) / 5) * 120)));
    totalDisplay = `${totalScore.toFixed(1)} / 6.0`;
    secondaryDisplay = `Setara transisi ≈ ${equiv120} / 120`;
  } else if (scoring.mode === 'ielts-band-9') {
    const avg =
      sectionResults.reduce((acc, s) => acc + s.scaledScore, 0) /
      Math.max(1, sectionResults.length);
    totalScore = Math.round(avg * 2) / 2;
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
