import type { ExamStimulus, ExamVariantId } from '../types/examPackage';
import type { MultiLangDialogueCue } from './audio';

export interface ExamListeningAudioProfile {
  variantId: ExamVariantId;
  defaultLocale: string;
  baseRate: number;
  narratorRate: number;
  turnPauseMs: number;
  beforeQuestionPauseMs: number;
  optionPauseMs: number;
  accentSummary: string;
  speedLabel: string;
  wpmOrMoraeLabel: string;
}

/**
 * Research-calibrated official listening speech rates, turn pauses, and accents
 * matched to each exam authority's real testing conditions:
 * - JLPT N5 -> N1 progresses from deliberate ~0.78x (200-240 morae/min) up to rapid native ~1.10x (400+ morae/min).
 * - TOEFL ITP uses clear North American studio pacing (~0.96x); TOEFL iBT uses natural brisk campus/lecture pacing (~1.02x).
 * - IELTS Academic mixes British/Australian/Canadian/US voices (~0.96x-1.01x across Parts 1-4).
 * - TOEIC L&R mixes US/UK/Canadian/Australian workplace speakers (~0.94x-1.04x across Parts 1-4).
 * - TOAFL uses formal Modern Standard Arabic (Fusha) with clear i'rab articulation (~0.88x-0.93x).
 */
export function getExamListeningAudioProfile(
  variantId: ExamVariantId,
  subTypeId?: string
): ExamListeningAudioProfile {
  switch (variantId) {
    case 'jlpt-n5': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 0.83 : 0.78;
      return {
        variantId,
        defaultLocale: 'ja-JP',
        baseRate: rate,
        narratorRate: 0.76,
        turnPauseMs: isQuick ? 480 : 580,
        beforeQuestionPauseMs: 780,
        optionPauseMs: 650,
        accentSummary: 'Standar Tokyo (ja-JP)',
        speedLabel: isQuick
          ? `Tempo Resmi N5 · Respons Cepat (${rate.toFixed(2)}×)`
          : `Tempo Resmi JLPT N5 · Lambat & Jelas (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~210–240 mora/mnt',
      };
    }
    case 'jlpt-n4': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 0.89 : 0.85;
      return {
        variantId,
        defaultLocale: 'ja-JP',
        baseRate: rate,
        narratorRate: 0.83,
        turnPauseMs: isQuick ? 440 : 500,
        beforeQuestionPauseMs: 700,
        optionPauseMs: 620,
        accentSummary: 'Standar Tokyo (ja-JP)',
        speedLabel: isQuick
          ? `Tempo Resmi N4 · Respons Cepat (${rate.toFixed(2)}×)`
          : `Tempo Resmi JLPT N4 · Dasar-Menengah (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~250–290 mora/mnt',
      };
    }
    case 'jlpt-n3': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 0.98 : 0.94;
      return {
        variantId,
        defaultLocale: 'ja-JP',
        baseRate: rate,
        narratorRate: 0.91,
        turnPauseMs: isQuick ? 380 : 420,
        beforeQuestionPauseMs: 620,
        optionPauseMs: 560,
        accentSummary: 'Standar Tokyo (ja-JP)',
        speedLabel: isQuick
          ? `Tempo Resmi N3 · Respons Cepat (${rate.toFixed(2)}×)`
          : `Tempo Resmi JLPT N3 · Alami Menengah (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~310–350 mora/mnt',
      };
    }
    case 'jlpt-n2': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 1.07 : 1.03;
      return {
        variantId,
        defaultLocale: 'ja-JP',
        baseRate: rate,
        narratorRate: 0.98,
        turnPauseMs: isQuick ? 320 : 350,
        beforeQuestionPauseMs: 540,
        optionPauseMs: 520,
        accentSummary: 'Standar Tokyo (ja-JP)',
        speedLabel: isQuick
          ? `Tempo Resmi N2 · Respons Cepat (${rate.toFixed(2)}×)`
          : `Tempo Resmi JLPT N2 · Cepat Alami (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~360–400 mora/mnt',
      };
    }
    case 'jlpt-n1': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 1.14 : 1.1;
      return {
        variantId,
        defaultLocale: 'ja-JP',
        baseRate: rate,
        narratorRate: 1.04,
        turnPauseMs: isQuick ? 280 : 300,
        beforeQuestionPauseMs: 480,
        optionPauseMs: 480,
        accentSummary: 'Standar Tokyo (ja-JP)',
        speedLabel: isQuick
          ? `Tempo Resmi N1 · Respons Cepat (${rate.toFixed(2)}×)`
          : `Tempo Resmi JLPT N1 · Native Cepat (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~400–440 mora/mnt',
      };
    }
    case 'toefl-itp': {
      const rate =
        subTypeId === 'listening-part-a'
          ? 0.95
          : subTypeId === 'listening-part-b'
          ? 0.97
          : 0.96;
      return {
        variantId,
        defaultLocale: 'en-US',
        baseRate: rate,
        narratorRate: 0.93,
        turnPauseMs: 430,
        beforeQuestionPauseMs: 600,
        optionPauseMs: 550,
        accentSummary: 'Amerika Utara (en-US)',
        speedLabel: `Tempo Resmi TOEFL ITP · Studio US (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~145–160 kata/mnt',
      };
    }
    case 'toefl-ibt': {
      const rate = subTypeId === 'ibt-listen-convo' ? 1.04 : 1.01;
      return {
        variantId,
        defaultLocale: 'en-US',
        baseRate: rate,
        narratorRate: 0.98,
        turnPauseMs: 340,
        beforeQuestionPauseMs: 540,
        optionPauseMs: 500,
        accentSummary: 'Kampus AS / Akademik (en-US)',
        speedLabel: `Tempo Resmi TOEFL iBT · Alami Kampus (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~165–185 kata/mnt',
      };
    }
    case 'ielts': {
      const rate =
        subTypeId === 'ielts-listen-p1'
          ? 0.96
          : subTypeId === 'ielts-listen-p2'
          ? 0.97
          : subTypeId === 'ielts-listen-p3'
          ? 1.01
          : 1.0;
      return {
        variantId,
        defaultLocale: 'en-GB',
        baseRate: rate,
        narratorRate: 0.95,
        turnPauseMs: 400,
        beforeQuestionPauseMs: 580,
        optionPauseMs: 540,
        accentSummary: 'Internasional (UK / AU / CA / US)',
        speedLabel: `Tempo Resmi IELTS · Aksen Internasional (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~150–175 kata/mnt',
      };
    }
    case 'toeic': {
      const rate =
        subTypeId === 'toeic-part1'
          ? 0.94
          : subTypeId === 'toeic-part2'
          ? 1.0
          : subTypeId === 'toeic-part3'
          ? 1.04
          : 1.01;
      return {
        variantId,
        defaultLocale: 'en-US',
        baseRate: rate,
        narratorRate: 0.95,
        turnPauseMs: subTypeId === 'toeic-part1' ? 680 : 360,
        beforeQuestionPauseMs: 560,
        optionPauseMs: 680,
        accentSummary: '4 Aksen Resmi ETS (US / UK / CA / AU)',
        speedLabel: `Tempo Resmi TOEIC · Bisnis Global (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~155–180 kata/mnt',
      };
    }
    case 'toafl': {
      const rate =
        subTypeId === 'toafl-hiwar-qashir'
          ? 0.88
          : subTypeId === 'toafl-hiwar-thawil'
          ? 0.91
          : 0.93;
      return {
        variantId,
        defaultLocale: 'ar-SA',
        baseRate: rate,
        narratorRate: 0.87,
        turnPauseMs: 480,
        beforeQuestionPauseMs: 680,
        optionPauseMs: 600,
        accentSummary: 'Bahasa Arab Fusha (ar-SA)',
        speedLabel: `Tempo Resmi TOAFL · Fusha Akademik (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~120–145 kata/mnt',
      };
    }
    case 'topik-1': {
      const rate = 0.84;
      return {
        variantId,
        defaultLocale: 'ko-KR',
        baseRate: rate,
        narratorRate: 0.82,
        turnPauseMs: 520,
        beforeQuestionPauseMs: 720,
        optionPauseMs: 600,
        accentSummary: 'Korea Standar Seoul (ko-KR)',
        speedLabel: `Tempo Resmi TOPIK I · Jelas Pemula (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~210–250 suku kata/mnt',
      };
    }
    case 'topik-2': {
      const rate = 0.98;
      return {
        variantId,
        defaultLocale: 'ko-KR',
        baseRate: rate,
        narratorRate: 0.94,
        turnPauseMs: 380,
        beforeQuestionPauseMs: 580,
        optionPauseMs: 540,
        accentSummary: 'Korea Standar Seoul (ko-KR)',
        speedLabel: `Tempo Resmi TOPIK II · Alami & Akademik (${rate.toFixed(2)}×)`,
        wpmOrMoraeLabel: '~280–340 suku kata/mnt',
      };
    }
  }
}

export function formatAccentBadge(locale: string): string {
  switch (locale) {
    case 'ja-JP':
      return 'Jepang Standar (ja-JP)';
    case 'en-US':
      return 'Aksen US (en-US)';
    case 'en-GB':
      return 'Aksen UK (en-GB)';
    case 'en-AU':
      return 'Aksen Australia (en-AU)';
    case 'en-CA':
      return 'Aksen Kanada (en-CA)';
    case 'ar-SA':
      return 'Arab Fusha (ar-SA)';
    case 'ko-KR':
      return 'Korea Standar Seoul (ko-KR)';
    default:
      return locale;
  }
}

/**
 * If a legacy TOEIC Part 1 stimulus packed "A: ... B: ... C: ... D: ..." into one line,
 * split it cleanly into 4 separate cues with realistic inter-option pauses.
 */
function splitPackedPart1Statements(text: string): string[] | null {
  if (!/\bA:\s+/.test(text) || !/\bB:\s+/.test(text) || !/\bC:\s+/.test(text) || !/\bD:\s+/.test(text)) {
    return null;
  }
  const matches = text.match(/[A-D]:\s*[\s\S]*?(?=\s+[A-D]:\s|$)/g);
  if (!matches || matches.length < 4) return null;
  return matches.map((seg) => seg.replace(/^([A-D]):\s*/, 'Statement $1. ').trim());
}

/**
 * Build calibrated MultiLangDialogueCue[] for any ExamStimulus across all 10 exam variants,
 * honoring per-level speech rates, narrator cadence, authentic inter-turn pauses, and accents.
 */
export function buildExamDialogueCues(
  stimulus: ExamStimulus,
  variantId: ExamVariantId,
  subTypeId?: string,
  fallbackLocale?: string
): {
  cues: MultiLangDialogueCue[];
  profile: ExamListeningAudioProfile;
  resolvedLocale: string;
  effectiveRate: number;
} {
  const profile = getExamListeningAudioProfile(variantId, subTypeId);
  const resolvedLocale = stimulus.audioLocale ?? fallbackLocale ?? profile.defaultLocale;
  const effectiveRate = stimulus.audioRate ?? profile.baseRate;
  const lines = stimulus.audioLines ?? [];
  const cues: MultiLangDialogueCue[] = [];

  lines.forEach((line, idx) => {
    const isNarrator = line.role === 'narrator' || line.speaker === 'Narrator' || line.speaker === 'Question';
    const isQuestionPrompt = line.speaker === 'Question';
    const nextLine = lines[idx + 1];
    const nextIsQuestion = nextLine?.speaker === 'Question';
    const cueLang = line.localeOverride ?? resolvedLocale;

    // Handle legacy packed TOEIC Part 1 A/B/C/D options gracefully
    const splitStatements =
      variantId === 'toeic' && subTypeId === 'toeic-part1'
        ? splitPackedPart1Statements(line.text)
        : null;

    if (splitStatements) {
      splitStatements.forEach((stmt, sIdx) => {
        cues.push({
          id: String(idx),
          role: line.role,
          text: stmt,
          lang: cueLang,
          rate: line.rateOverride ?? effectiveRate,
          pauseAfterMs: sIdx < splitStatements.length - 1 ? profile.optionPauseMs : 300,
        });
      });
      return;
    }

    const lineRate =
      line.rateOverride ??
      (isNarrator ? Math.min(effectiveRate, profile.narratorRate) : effectiveRate);

    const pauseAfterMs =
      line.pauseAfterMs ??
      (nextIsQuestion
        ? profile.beforeQuestionPauseMs
        : isQuestionPrompt
        ? 350
        : isNarrator && idx === 0
        ? Math.max(profile.turnPauseMs, 560)
        : profile.turnPauseMs);

    cues.push({
      id: String(idx),
      role: line.role,
      text: line.text,
      lang: cueLang,
      rate: lineRate,
      pauseAfterMs,
    });
  });

  return { cues, profile, resolvedLocale, effectiveRate };
}
