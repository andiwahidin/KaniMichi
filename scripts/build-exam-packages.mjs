import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  TOEFL_PART_A_DIALOGUES,
  TOEFL_LONGER_CONVERSATIONS,
  TOEFL_ACADEMIC_TALKS,
  TOEFL_STRUCTURE_QUESTIONS,
  TOEFL_ERROR_ID_QUESTIONS,
} from './exam-banks/en-listening-structure.mjs';
import { ACADEMIC_READING_PASSAGES } from './exam-banks/en-reading-bank.mjs';
import {
  TOEIC_PART1_SCENES,
  TOEIC_PART2_QR,
  TOEIC_PART3_CONVERSATIONS,
  TOEIC_PART4_TALKS,
  TOEIC_PART5_SENTENCES,
  TOEIC_PART6_PASSAGES,
  TOEIC_PART7_PASSAGES,
} from './exam-banks/en-toeic-bank.mjs';
import {
  TOEIC_PART3_EXTRA,
  TOEIC_PART4_EXTRA,
  TOEIC_PART7_EXTRA,
} from './exam-banks/en-toeic-extra.mjs';
import {
  TOAFL_HIWAR_QASHIR,
  TOAFL_HIWAR_THAWIL,
  TOAFL_MUHADHARAH,
  TOAFL_IKMAL_QUESTIONS,
  TOAFL_ERROR_ID_QUESTIONS,
  TOAFL_READING_PASSAGES,
} from './exam-banks/ar-bank.mjs';
import {
  JLPT_STAR_ORDER,
  JLPT_PASSAGE_GRAMMAR,
  JLPT_INFO_RETRIEVAL,
  JLPT_QUICK_RESPONSE,
} from './exam-banks/ja-bank.mjs';
import {
  JLPT_STAR_ORDER_EXP,
  JLPT_PASSAGE_GRAMMAR_EXP,
  JLPT_INFO_RETRIEVAL_EXP,
  JLPT_QUICK_RESPONSE_EXP,
  JLPT_CHOUKAI_EXP,
  JLPT_READING_EXP_N5,
} from './exam-banks/ja-bank-set2.mjs';
import {
  TOEFL_SET3_PART_A,
  TOEFL_SET3_LONGER_CONVOS,
  TOEFL_SET3_ACADEMIC_TALKS,
  TOEFL_SET3_STRUCTURE,
  TOEFL_SET3_ERROR_ID,
} from './exam-banks/en-set3-listening-structure.mjs';
import { ACADEMIC_READING_SET3 } from './exam-banks/en-set3-reading.mjs';
import {
  TOEIC_SET2_PART1,
  TOEIC_SET2_PART2,
  TOEIC_SET2_PART3,
  TOEIC_SET2_PART4,
} from './exam-banks/en-toeic-set2-listening.mjs';
import {
  TOEIC_SET2_PART5,
  TOEIC_SET2_PART6,
  TOEIC_SET2_PART7,
} from './exam-banks/en-toeic-set2-reading.mjs';
import {
  TOAFL_SET2_HIWAR_QASHIR,
  TOAFL_SET2_HIWAR_THAWIL,
  TOAFL_SET2_MUHADHARAH,
  TOAFL_SET2_IKMAL,
  TOAFL_SET2_ERROR_ID,
  TOAFL_SET2_READING,
} from './exam-banks/ar-bank-set2.mjs';
import {
  JLPT_STAR_ORDER_SET3,
  JLPT_PASSAGE_GRAMMAR_SET3,
  JLPT_INFO_RETRIEVAL_SET3,
  JLPT_QUICK_RESPONSE_SET3,
  JLPT_READING_SET3,
} from './exam-banks/ja-bank-set3.mjs';
import { JLPT_CHOUKAI_SET3 } from './exam-banks/ja-choukai-set3.mjs';
import {
  TOEFL_SET4_PART_A,
  TOEFL_SET4_LONGER_CONVOS,
  TOEFL_SET4_ACADEMIC_TALKS,
  TOEFL_SET4_STRUCTURE,
  TOEFL_SET4_ERROR_ID,
} from './exam-banks/en-set4-listening-structure.mjs';
import { ACADEMIC_READING_SET4 } from './exam-banks/en-set4-reading.mjs';
import {
  TOEIC_SET3_PART1,
  TOEIC_SET3_PART2,
  TOEIC_SET3_PART3,
  TOEIC_SET3_PART4,
} from './exam-banks/en-toeic-set3-listening.mjs';
import {
  TOEIC_SET3_PART5,
  TOEIC_SET3_PART6,
  TOEIC_SET3_PART7,
} from './exam-banks/en-toeic-set3-reading.mjs';
import {
  TOAFL_SET3_HIWAR_QASHIR,
  TOAFL_SET3_HIWAR_THAWIL,
  TOAFL_SET3_MUHADHARAH,
  TOAFL_SET3_IKMAL,
  TOAFL_SET3_ERROR_ID,
  TOAFL_SET3_READING,
} from './exam-banks/ar-bank-set3.mjs';
import {
  TOEFL_IBT_SPEAKING_RUBRIC,
  TOEFL_IBT_WRITING_RUBRIC,
  IELTS_WRITING_TASK1_RUBRIC,
  IELTS_WRITING_TASK2_RUBRIC,
  IELTS_SPEAKING_RUBRIC,
  TOEFL_IBT_PRODUCTIVE_SETS,
  IELTS_PRODUCTIVE_SETS,
} from './exam-banks/en-productive-bank.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data');
const OUT_DIR = path.join(DATA_DIR, 'exam-packages');

fs.mkdirSync(OUT_DIR, { recursive: true });

// Deterministic PRNG for reproducible distractor shuffling
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithSeed(arr, seed) {
  const rng = mulberry32(seed);
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function stripFurigana(text) {
  return String(text || '').replace(/\[[^\]]+\]/g, '');
}

function makeChoicesShuffled(correct, distractors, seed) {
  const uniq = [correct];
  for (const d of distractors) {
    if (d && !uniq.includes(d)) uniq.push(d);
    if (uniq.length === 4) break;
  }
  const shuffled = shuffleWithSeed(uniq, seed);
  return {
    choices: shuffled,
    answerIndex: shuffled.indexOf(correct),
  };
}

function finalizeSection(pkgId, sectionSpec) {
  const subTypeCounts = new Map();
  const subTypeLabels = new Map();
  for (const q of sectionSpec.questions) {
    subTypeCounts.set(q.subTypeId, (subTypeCounts.get(q.subTypeId) || 0) + 1);
    subTypeLabels.set(q.subTypeId, q.subTypeLabel);
  }
  const subTypes = Array.from(subTypeCounts.entries()).map(([id, count]) => ({
    id,
    label: subTypeLabels.get(id),
    count,
  }));
  return {
    ...sectionSpec,
    subTypes,
  };
}

const ACCENT_SHORT_NAME = {
  'ja-JP': 'Tokyo (ja-JP)',
  'en-US': 'US (en-US)',
  'en-GB': 'UK (en-GB)',
  'en-AU': 'Australia (en-AU)',
  'en-CA': 'Kanada (en-CA)',
  'ar-SA': 'Arab Fusha (ar-SA)',
};

function getCalibratedAudioSpec(variantId, subTypeId) {
  switch (variantId) {
    case 'jlpt-n5': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 0.83 : 0.78;
      return {
        defaultLocale: 'ja-JP',
        rate,
        narratorRate: 0.76,
        turnPauseMs: isQuick ? 480 : 580,
        beforeQuestionPauseMs: 780,
        optionPauseMs: 650,
        speedLabel: isQuick ? `Tempo Resmi N5 · Respons Cepat (${rate.toFixed(2)}×)` : `Tempo Resmi JLPT N5 · Lambat & Jelas (${rate.toFixed(2)}×)`,
      };
    }
    case 'jlpt-n4': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 0.89 : 0.85;
      return {
        defaultLocale: 'ja-JP',
        rate,
        narratorRate: 0.83,
        turnPauseMs: isQuick ? 440 : 500,
        beforeQuestionPauseMs: 700,
        optionPauseMs: 620,
        speedLabel: isQuick ? `Tempo Resmi N4 · Respons Cepat (${rate.toFixed(2)}×)` : `Tempo Resmi JLPT N4 · Dasar-Menengah (${rate.toFixed(2)}×)`,
      };
    }
    case 'jlpt-n3': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 0.98 : 0.94;
      return {
        defaultLocale: 'ja-JP',
        rate,
        narratorRate: 0.91,
        turnPauseMs: isQuick ? 380 : 420,
        beforeQuestionPauseMs: 620,
        optionPauseMs: 560,
        speedLabel: isQuick ? `Tempo Resmi N3 · Respons Cepat (${rate.toFixed(2)}×)` : `Tempo Resmi JLPT N3 · Alami Menengah (${rate.toFixed(2)}×)`,
      };
    }
    case 'jlpt-n2': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 1.07 : 1.03;
      return {
        defaultLocale: 'ja-JP',
        rate,
        narratorRate: 0.98,
        turnPauseMs: isQuick ? 320 : 350,
        beforeQuestionPauseMs: 540,
        optionPauseMs: 520,
        speedLabel: isQuick ? `Tempo Resmi N2 · Respons Cepat (${rate.toFixed(2)}×)` : `Tempo Resmi JLPT N2 · Cepat Alami (${rate.toFixed(2)}×)`,
      };
    }
    case 'jlpt-n1': {
      const isQuick = subTypeId === 'choukai-quick';
      const rate = isQuick ? 1.14 : 1.1;
      return {
        defaultLocale: 'ja-JP',
        rate,
        narratorRate: 1.04,
        turnPauseMs: isQuick ? 280 : 300,
        beforeQuestionPauseMs: 480,
        optionPauseMs: 480,
        speedLabel: isQuick ? `Tempo Resmi N1 · Respons Cepat (${rate.toFixed(2)}×)` : `Tempo Resmi JLPT N1 · Native Cepat (${rate.toFixed(2)}×)`,
      };
    }
    case 'toefl-itp': {
      const rate = subTypeId === 'listening-part-a' ? 0.95 : subTypeId === 'listening-part-b' ? 0.97 : 0.96;
      return {
        defaultLocale: 'en-US',
        rate,
        narratorRate: 0.93,
        turnPauseMs: 430,
        beforeQuestionPauseMs: 600,
        optionPauseMs: 550,
        speedLabel: `Tempo Resmi TOEFL ITP · Studio US (${rate.toFixed(2)}×)`,
      };
    }
    case 'toefl-ibt': {
      const rate = subTypeId === 'ibt-listen-convo' ? 1.04 : 1.01;
      return {
        defaultLocale: 'en-US',
        rate,
        narratorRate: 0.98,
        turnPauseMs: 340,
        beforeQuestionPauseMs: 540,
        optionPauseMs: 500,
        speedLabel: `Tempo Resmi TOEFL iBT · Alami Kampus (${rate.toFixed(2)}×)`,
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
        defaultLocale: 'en-GB',
        rate,
        narratorRate: 0.95,
        turnPauseMs: 400,
        beforeQuestionPauseMs: 580,
        optionPauseMs: 540,
        speedLabel: `Tempo Resmi IELTS · Aksen Internasional (${rate.toFixed(2)}×)`,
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
        defaultLocale: 'en-US',
        rate,
        narratorRate: 0.95,
        turnPauseMs: subTypeId === 'toeic-part1' ? 680 : 360,
        beforeQuestionPauseMs: 560,
        optionPauseMs: 680,
        speedLabel: `Tempo Resmi TOEIC · Bisnis Global (${rate.toFixed(2)}×)`,
      };
    }
    case 'toafl':
    default: {
      const rate = subTypeId === 'toafl-hiwar-qashir' ? 0.88 : subTypeId === 'toafl-hiwar-thawil' ? 0.91 : 0.93;
      return {
        defaultLocale: 'ar-SA',
        rate,
        narratorRate: 0.87,
        turnPauseMs: 480,
        beforeQuestionPauseMs: 680,
        optionPauseMs: 600,
        speedLabel: `Tempo Resmi TOAFL · Fusha Akademik (${rate.toFixed(2)}×)`,
      };
    }
  }
}

function expandPackedToeicPart1Lines(lines, optionPauseMs) {
  const expanded = [];
  for (const ln of lines || []) {
    const txt = String(ln.text || '');
    if (/\bA:\s+/.test(txt) && /\bB:\s+/.test(txt) && /\bC:\s+/.test(txt) && /\bD:\s+/.test(txt)) {
      const matches = txt.match(/[A-D]:\s*[\s\S]*?(?=\s+[A-D]:\s|$)/g);
      if (matches && matches.length >= 4) {
        matches.forEach((seg, sIdx) => {
          const clean = seg.replace(/^([A-D]):\s*/, '$1. ').trim();
          expanded.push({
            ...ln,
            text: clean,
            pauseAfterMs: sIdx < matches.length - 1 ? optionPauseMs : 350,
          });
        });
        continue;
      }
    }
    const isStatement = /^[A-D]\.\s/.test(txt.trim());
    expanded.push({
      ...ln,
      ...(isStatement ? { pauseAfterMs: optionPauseMs } : {}),
    });
  }
  return expanded;
}

function calibratePackageListeningAudio(pkg) {
  const ieltsP1Accents = ['en-GB', 'en-AU', 'en-GB', 'en-CA', 'en-GB', 'en-US', 'en-AU', 'en-GB', 'en-CA', 'en-GB'];
  const ieltsP2Accents = ['en-GB', 'en-AU', 'en-CA', 'en-GB'];
  const ieltsP3Pairs = [
    ['en-GB', 'en-AU'],
    ['en-CA', 'en-GB'],
    ['en-AU', 'en-US'],
  ];
  const ieltsP4Accents = ['en-GB', 'en-AU', 'en-CA'];
  const toeicFourAccents = ['en-US', 'en-GB', 'en-CA', 'en-AU'];
  const toeicDualPairs = [
    ['en-US', 'en-GB'],
    ['en-CA', 'en-AU'],
    ['en-GB', 'en-US'],
    ['en-AU', 'en-CA'],
  ];

  const sections = pkg.sections.map((sec) => {
    const hasAudioStimuli =
      Array.isArray(sec.stimuli) &&
      sec.stimuli.some((s) => s.kind === 'audio' || (Array.isArray(s.audioLines) && s.audioLines.length > 0));
    if ((!sec.isListening && !hasAudioStimuli) || !Array.isArray(sec.stimuli) || sec.stimuli.length === 0) {
      return sec;
    }

    // Map stimulusId -> subTypeId from questions
    const stimSubType = new Map();
    for (const q of sec.questions) {
      if (q.stimulusId && !stimSubType.has(q.stimulusId)) {
        stimSubType.set(q.stimulusId, q.subTypeId);
      }
    }

    const subCounters = new Map();
    const calibratedStimuli = sec.stimuli.map((stim) => {
      const hasLines = Array.isArray(stim.audioLines) && stim.audioLines.length > 0;
      if (stim.kind !== 'audio' && !hasLines) return stim;
      const subTypeId = stimSubType.get(stim.id);
      const trackIdx = subCounters.get(subTypeId) || 0;
      subCounters.set(subTypeId, trackIdx + 1);

      const spec = getCalibratedAudioSpec(pkg.variantId, subTypeId);
      let audioLocale = stim.audioLocale || spec.defaultLocale;
      let dualAccentPair = null;

      if (pkg.variantId === 'ielts') {
        if (subTypeId === 'ielts-listen-p1') {
          audioLocale = ieltsP1Accents[trackIdx % ieltsP1Accents.length];
        } else if (subTypeId === 'ielts-listen-p2') {
          audioLocale = ieltsP2Accents[trackIdx % ieltsP2Accents.length];
        } else if (subTypeId === 'ielts-listen-p3') {
          dualAccentPair = ieltsP3Pairs[trackIdx % ieltsP3Pairs.length];
          audioLocale = dualAccentPair[0];
        } else if (subTypeId === 'ielts-listen-p4') {
          audioLocale = ieltsP4Accents[trackIdx % ieltsP4Accents.length];
        }
      } else if (pkg.variantId === 'toeic') {
        if (subTypeId === 'toeic-part1' || subTypeId === 'toeic-part2' || subTypeId === 'toeic-part4') {
          audioLocale = toeicFourAccents[trackIdx % toeicFourAccents.length];
        } else if (subTypeId === 'toeic-part3') {
          dualAccentPair = toeicDualPairs[trackIdx % toeicDualPairs.length];
          audioLocale = dualAccentPair[0];
        }
      }

      let rawLines = Array.isArray(stim.audioLines) ? stim.audioLines : [];
      if (pkg.variantId === 'toeic' && subTypeId === 'toeic-part1') {
        rawLines = expandPackedToeicPart1Lines(rawLines, spec.optionPauseMs);
      }

      const calibratedLines = rawLines.map((ln, idx) => {
        const isNarrator = ln.role === 'narrator' || ln.speaker === 'Narrator' || ln.speaker === 'Question';
        const isQuestion = ln.speaker === 'Question';
        const nextLine = rawLines[idx + 1];
        const nextIsQuestion = nextLine?.speaker === 'Question';

        const updated = { ...ln };
        if (dualAccentPair && !updated.localeOverride) {
          updated.localeOverride =
            ln.role === 'female' ? dualAccentPair[1] : dualAccentPair[0];
        }
        if (isNarrator && updated.rateOverride == null && spec.narratorRate !== spec.rate) {
          updated.rateOverride = spec.narratorRate;
        }
        if (updated.pauseAfterMs == null) {
          if (nextIsQuestion) {
            updated.pauseAfterMs = spec.beforeQuestionPauseMs;
          } else if (isQuestion) {
            updated.pauseAfterMs = 350;
          } else if (isNarrator && idx === 0) {
            updated.pauseAfterMs = Math.max(spec.turnPauseMs, 560);
          } else {
            updated.pauseAfterMs = spec.turnPauseMs;
          }
        }
        return updated;
      });

      const audioAccentLabel = dualAccentPair
        ? `Multi-Aksen ${ACCENT_SHORT_NAME[dualAccentPair[0]]} & ${ACCENT_SHORT_NAME[dualAccentPair[1]]}`
        : `Aksen ${ACCENT_SHORT_NAME[audioLocale] || audioLocale}`;

      return {
        ...stim,
        audioLocale,
        audioRate: spec.rate,
        audioAccentLabel,
        audioSpeedLabel: spec.speedLabel,
        audioLines: calibratedLines,
      };
    });

    return {
      ...sec,
      stimuli: calibratedStimuli,
    };
  });

  return {
    ...pkg,
    sections,
  };
}

function finalizePackage(pkg) {
  let num = 1;
  const sections = pkg.sections.map((sec, sIdx) => {
    const questions = sec.questions.map((q, qIdx) => ({
      ...q,
      number: num++,
      sectionId: sec.id,
      id: `${pkg.id}__${q.subTypeId}__${sIdx + 1}_${qIdx + 1}`,
    }));
    return finalizeSection(pkg.id, { ...sec, order: sIdx + 1, questions });
  });

  const totalQuestions = sections.reduce((sum, s) => sum + s.questions.length, 0);
  const totalDurationSec = sections.reduce((sum, s) => sum + s.timeLimitSec, 0);

  return calibratePackageListeningAudio({
    ...pkg,
    totalQuestions,
    totalDurationSec,
    sections,
  });
}

// ============================================================================
// Load Existing JLPT Data Banks (curriculum-60 + 4 packs each for N5..N1)
// ============================================================================

function loadJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, relPath), 'utf8'));
}

function loadAllJlptPacks(folder, levelLower) {
  const names = [`${levelLower}.json`, `${levelLower}-pack2.json`, `${levelLower}-pack3.json`, `${levelLower}-pack4.json`];
  const out = [];
  for (const name of names) {
    const full = path.join(DATA_DIR, folder, name);
    if (fs.existsSync(full)) {
      const data = JSON.parse(fs.readFileSync(full, 'utf8'));
      const items = Array.isArray(data) ? data : data.items || [];
      out.push(...items);
    }
  }
  return out;
}

const curriculumRaw = loadJson('curriculum-60.json').items;
const kanjiByJlpt = { 5: [], 4: [], 3: [], 2: [], 1: [] };
const kanjiJlptLookup = new Map();
for (const row of curriculumRaw) {
  if (row[1] === 1) {
    const jlptNum = row[11];
    kanjiJlptLookup.set(row[0], jlptNum);
    if (kanjiByJlpt[jlptNum]) {
      kanjiByJlpt[jlptNum].push({
        id: row[0],
        char: row[3],
        meaning: row[4],
        onyomi: row[6] || [],
        kunyomi: row[7] || [],
      });
    }
  }
}

const vocabByJlpt = { 5: [], 4: [], 3: [], 2: [], 1: [] };
for (const row of curriculumRaw) {
  if (row[1] === 2) {
    const word = row[3];
    const meaning = row[4];
    const readings = row[6] || [];
    const pos = row[7] || '';
    const kIds = row[8] || [];
    const wkLevel = row[2];
    let jlptNum = 3;
    if (kIds.length > 0) {
      const levels = kIds.map((id) => kanjiJlptLookup.get(id)).filter(Boolean);
      if (levels.length > 0) jlptNum = Math.min(...levels);
    } else if (wkLevel <= 10) jlptNum = 5;
    else if (wkLevel <= 20) jlptNum = 4;
    else if (wkLevel <= 35) jlptNum = 3;
    else if (wkLevel <= 48) jlptNum = 2;
    else jlptNum = 1;

    if (word && readings[0] && /[\u4e00-\u9faf]/.test(word) && vocabByJlpt[jlptNum]) {
      vocabByJlpt[jlptNum].push({
        id: row[0],
        word,
        reading: readings[0],
        meaning,
        pos,
      });
    }
  }
}

// ============================================================================
// 1. JLPT Builder (N5 Paket 1–4, N4–N1 Paket 1–3)
// ============================================================================

function buildJlptPackage({ levelNum, pkgNum, seedBase }) {
  const levelStr = `N${levelNum}`;
  const levelLower = `n${levelNum}`;
  const variantId = `jlpt-${levelLower}`;
  const pkgId = `${variantId}-0${pkgNum}`;
  const useExpBank = (levelNum === 5 && pkgNum === 3) || (levelNum < 5 && pkgNum === 2);
  const useSet3Bank = (levelNum === 5 && pkgNum === 4) || (levelNum < 5 && pkgNum === 3);

  const allGrammar = loadAllJlptPacks('grammar', levelLower);
  const allKanaVocab = loadAllJlptPacks('kana-vocab', levelLower);
  const allReading = loadAllJlptPacks('reading', levelLower);
  const allListening = loadAllJlptPacks('listening', levelLower);
  const allVocab = vocabByJlpt[levelNum];

  // Clean disjoint slicing across Paket 1, 2, 3 so consecutive packages have zero overlap
  const sliceForPkg = (arr, count) => {
    const start = Math.min((pkgNum - 1) * count, Math.max(0, arr.length - count));
    return arr.slice(start, start + count);
  };

  // --- Moji-Goi counts per level ---
  const counts = {
    5: { kanjiRead: 10, kanjiWrite: 8, context: 7, synonym: 5, sentGram: 12, star: 5, passGram: 4, readingTarget: 17, info: 2, listenTracks: 19, quick: 6 },
    4: { kanjiRead: 10, kanjiWrite: 8, context: 8, synonym: 6, sentGram: 14, star: 5, passGram: 4, readingTarget: 17, info: 2, listenTracks: 20, quick: 6 },
    3: { kanjiRead: 10, kanjiWrite: 8, context: 10, synonym: 7, sentGram: 14, star: 5, passGram: 4, readingTarget: 17, info: 2, listenTracks: 22, quick: 6 },
    2: { kanjiRead: 10, kanjiWrite: 8, context: 10, synonym: 7, sentGram: 14, star: 5, passGram: 4, readingTarget: 15, info: 2, listenTracks: 24, quick: 6 },
    1: { kanjiRead: 10, kanjiWrite: 8, context: 10, synonym: 7, sentGram: 14, star: 5, passGram: 4, readingTarget: 15, info: 2, listenTracks: 24, quick: 6 },
  }[levelNum];

  const mojiQuestions = [];
  // Level-constant shuffle seed so pkgNum 1, 2, 3 draw 100% disjoint kanji-vocab slices
  const shuffledVocab = shuffleWithSeed(allVocab, levelNum * 1000 + 11);
  const vocabStep = counts.kanjiRead + counts.kanjiWrite;
  const vocabSliceOffset = Math.min((pkgNum - 1) * vocabStep, Math.max(0, shuffledVocab.length - vocabStep));

  // 1a. Kanji Reading (漢字読み)
  const kanjiReadPool = shuffledVocab.slice(vocabSliceOffset, vocabSliceOffset + counts.kanjiRead);
  kanjiReadPool.forEach((v, i) => {
    const distractors = shuffledVocab
      .filter((o) => o.reading !== v.reading && Math.abs(o.reading.length - v.reading.length) <= 2)
      .slice(i * 3, i * 3 + 12)
      .map((o) => o.reading);
    const { choices, answerIndex } = makeChoicesShuffled(v.reading, distractors, seedBase + 100 + i);
    mojiQuestions.push({
      subTypeId: 'moji-kanji-read',
      subTypeLabel: 'Cara Baca Kanji (漢字読み)',
      format: 'mcq',
      prompt: `次のことばの読み方として最もよいものを一つ選びなさい：「${v.word}」`,
      promptSub: `Arti kata: ${v.meaning}`,
      choices,
      answerIndex,
      explanationId: `Kosakata 「${v.word}」 (${v.meaning}) dibaca 「${v.reading}」.`,
    });
  });

  // 1b. Kanji Orthography (表記)
  const kanjiWritePool = shuffledVocab.slice(vocabSliceOffset + counts.kanjiRead, vocabSliceOffset + counts.kanjiRead + counts.kanjiWrite);
  kanjiWritePool.forEach((v, i) => {
    const distractors = shuffledVocab
      .filter((o) => o.word !== v.word)
      .slice(i * 4 + 5, i * 4 + 20)
      .map((o) => o.word);
    const { choices, answerIndex } = makeChoicesShuffled(v.word, distractors, seedBase + 200 + i);
    mojiQuestions.push({
      subTypeId: 'moji-kanji-write',
      subTypeLabel: 'Penulisan Kanji (表記)',
      format: 'mcq',
      prompt: `次のひらがなの漢字の書き方として最もよいものを一つ選びなさい：「${v.reading}」`,
      promptSub: `Makna: ${v.meaning}`,
      choices,
      answerIndex,
      explanationId: `Penulisan kanji yang tepat untuk 「${v.reading}」 (${v.meaning}) adalah 「${v.word}」.`,
    });
  });

  // 1c. Contextual Vocabulary (文脈規定) from kana-vocab packs
  const kvSlice = sliceForPkg(allKanaVocab, counts.context + counts.synonym);
  kvSlice.slice(0, counts.context).forEach((kv, i) => {
    if (kv.quiz && kv.quiz.choices && kv.quiz.choices.length >= 4) {
      const sentence = kv.quiz.sentence || `${kv.quiz.sentenceBefore || ''}（　　　）${kv.quiz.sentenceAfter || ''}`;
      const ansIdx = kv.quiz.choices.indexOf(kv.quiz.answer);
      const safeAns = ansIdx >= 0 ? ansIdx : 0;
      mojiQuestions.push({
        subTypeId: 'moji-context',
        subTypeLabel: 'Kosakata Kontekstual (文脈規定)',
        format: 'mcq',
        prompt: `（　　　）に入れるのに最もよいものを一つ選びなさい。`,
        promptSub: sentence,
        choices: kv.quiz.choices.slice(0, 4),
        answerIndex: safeAns,
        explanationId: `「${kv.word}」 berarti "${kv.primaryMeaning}". ${kv.usageNote || ''}`,
      });
    } else {
      const distractors = allKanaVocab.filter((o) => o.word !== kv.word).slice(i * 3, i * 3 + 10).map((o) => o.word);
      const { choices, answerIndex } = makeChoicesShuffled(kv.word, distractors, seedBase + 300 + i);
      const exBlank = kv.example?.jp ? kv.example.jp.replace(kv.word, '（　　　）') : `（　　　） — ${kv.primaryMeaning}`;
      mojiQuestions.push({
        subTypeId: 'moji-context',
        subTypeLabel: 'Kosakata Kontekstual (文脈規定)',
        format: 'mcq',
        prompt: `（　　　）に入れるのに最もよいものを一つ選びなさい。`,
        promptSub: exBlank,
        choices,
        answerIndex,
        explanationId: `Kata yang sesuai konteks adalah 「${kv.word}」 (${kv.primaryMeaning}).`,
      });
    }
  });

  // 1d. Paraphrase / Meaning (言い換え類義)
  kvSlice.slice(counts.context, counts.context + counts.synonym).forEach((kv, i) => {
    const distractors = allKanaVocab
      .filter((o) => o.primaryMeaning !== kv.primaryMeaning)
      .slice(i * 3 + 2, i * 3 + 15)
      .map((o) => o.primaryMeaning);
    const { choices, answerIndex } = makeChoicesShuffled(kv.primaryMeaning, distractors, seedBase + 400 + i);
    mojiQuestions.push({
      subTypeId: 'moji-synonym',
      subTypeLabel: 'Sinonim & Makna (言い換え類義)',
      format: 'mcq',
      prompt: `次の文の「${kv.word}」の意味に最も近いものを一つ選びなさい。`,
      promptSub: kv.example?.jp || kv.word,
      choices,
      answerIndex,
      explanationId: `「${kv.word}」 bermakna "${kv.primaryMeaning}".`,
    });
  });

  // --- Bunpou & Dokkai ---
  const bunpouDokkaiStimuli = [];
  const bunpouDokkaiQuestions = [];

  // 2a. Sentence Grammar (文の文法 1)
  const gramSlice = sliceForPkg(allGrammar, counts.sentGram);
  gramSlice.forEach((g, i) => {
    const qz = g.quiz || {};
    const sent = `${qz.sentenceBefore || ''}（　　　）${qz.sentenceAfter || ''}`;
    const rawChoices = Array.isArray(qz.choices) && qz.choices.length >= 4
      ? qz.choices.slice(0, 4)
      : [g.pattern, 'のに', 'ながら', 'ばかり'];
    const answerText = qz.answer || rawChoices[0];
    const { choices, answerIndex } = makeChoicesShuffled(
      answerText,
      rawChoices.filter((c) => c !== answerText),
      seedBase + 500 + i
    );
    bunpouDokkaiQuestions.push({
      subTypeId: 'bunpou-sentence',
      subTypeLabel: 'Tata Bahasa Kalimat (文の文法)',
      format: 'mcq',
      prompt: `次の文の（　　　）に入れるのに最もよいものを一つ選びなさい。`,
      promptSub: sent,
      choices,
      answerIndex,
      explanationId: `Pola 「${g.pattern}」 bermakna "${g.meaning}". Struktur: ${g.structure || '-'}.`,
    });
  });

  // 2b. Star-Order ★ (文の組み立て)
  const starBank = JLPT_STAR_ORDER[levelStr] || JLPT_STAR_ORDER.N5;
  const starSlice = useSet3Bank
    ? JLPT_STAR_ORDER_SET3[levelStr].slice(0, counts.star)
    : useExpBank
    ? JLPT_STAR_ORDER_EXP[levelStr].slice(0, counts.star)
    : pkgNum === 2 && starBank.length >= 10
    ? starBank.slice(6, 6 + counts.star)
    : starBank.slice(0, counts.star);
  starSlice.forEach((st) => {
    bunpouDokkaiQuestions.push({
      subTypeId: 'bunpou-star',
      subTypeLabel: 'Susun Kalimat ★ (文の組み立て)',
      format: 'star-order',
      prompt: '次の文の ★ に入る最もよいものを一つ選びなさい。',
      starTemplate: {
        before: st.before,
        after: st.after,
        starSlotIndex: st.starSlotIndex,
      },
      choices: st.choices,
      answerIndex: st.answerIndex,
      explanationId: st.explanationId,
    });
  });

  // 2c. Passage Grammar (文章の文法)
  const passGramBank = JLPT_PASSAGE_GRAMMAR[levelStr];
  const passGramEntry = useSet3Bank
    ? JLPT_PASSAGE_GRAMMAR_SET3[levelStr]
    : useExpBank
    ? JLPT_PASSAGE_GRAMMAR_EXP[levelStr]
    : pkgNum === 2 && passGramBank.length > 1
    ? passGramBank[1]
    : passGramBank[0];
  const pgStimId = `${pkgId}-pg-1`;
  bunpouDokkaiStimuli.push({
    id: pgStimId,
    kind: 'passage',
    title: `文章の文法：${passGramEntry.title}`,
    subtitle: 'Tata Bahasa Wacana (Cloze)',
    paragraphs: passGramEntry.paragraphs,
  });
  passGramEntry.questions.slice(0, counts.passGram).forEach(([prompt, choices, answerIndex, explanationId]) => {
    bunpouDokkaiQuestions.push({
      subTypeId: 'bunpou-passage',
      subTypeLabel: 'Tata Bahasa Wacana (文章の文法)',
      format: 'cloze',
      stimulusId: pgStimId,
      prompt,
      choices,
      answerIndex,
      explanationId,
    });
  });

  // 2d. Reading Comprehension (読解: Short, Mid, Long) from public/data/reading/ + fresh Set 3 passages
  let readingPool;
  if (useSet3Bank) {
    if (levelNum === 5) {
      readingPool = JLPT_READING_SET3.N5;
    } else if (levelNum === 4) {
      readingPool = [...allReading.slice(9, 12), ...allReading.slice(21), ...JLPT_READING_SET3.N4];
    } else if (levelNum === 3) {
      readingPool = [...allReading.slice(9, 12), ...allReading.slice(20), ...JLPT_READING_SET3.N3];
    } else {
      readingPool = [...allReading.slice(7, 12), ...allReading.slice(19)];
    }
  } else if (levelNum === 5 && pkgNum === 3) {
    readingPool = [...allReading.slice(9, 12), ...allReading.slice(21), ...JLPT_READING_EXP_N5];
  } else if (pkgNum === 2) {
    readingPool = allReading.slice(Math.floor(allReading.length / 2));
  } else {
    readingPool = allReading;
  }
  let readQCount = 0;
  for (const rp of readingPool) {
    if (readQCount >= counts.readingTarget) break;
    const stimId = `${pkgId}-rd-${rp.id}`;
    const pType = rp.passageType || 'short';
    const subId = pType === 'long' ? 'dokkai-long' : pType === 'medium' || pType === 'mid' ? 'dokkai-mid' : 'dokkai-short';
    const subLabel =
      subId === 'dokkai-long'
        ? 'Membaca Panjang (長文読解)'
        : subId === 'dokkai-mid'
        ? 'Membaca Menengah (中文読解)'
        : 'Membaca Pendek (短文読解)';

    bunpouDokkaiStimuli.push({
      id: stimId,
      kind: 'passage',
      title: stripFurigana(rp.titleJp),
      subtitle: rp.titleEn,
      paragraphs: (rp.paragraphs || []).map((p) => stripFurigana(p)),
      glossary: (rp.keyVocab || []).slice(0, 6).map((kv) => ({
        term: `${kv.jp}${kv.reading ? ` (${kv.reading})` : ''}`,
        meaningId: kv.en,
      })),
    });

    for (const rq of rp.questions || []) {
      if (readQCount >= counts.readingTarget) break;
      bunpouDokkaiQuestions.push({
        subTypeId: subId,
        subTypeLabel: subLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt: stripFurigana(rq.promptJp),
        choices: (rq.choices || []).map((c) => stripFurigana(c)),
        answerIndex: rq.answerIndex,
        explanationId: rq.explanationEn
          ? `Penjelasan: ${rq.explanationEn}`
          : 'Jawaban sesuai informasi eksplisit pada teks bacaan di sebelah kiri.',
      });
      readQCount += 1;
    }
  }

  // 2e. Information Retrieval (情報検索)
  const infoBank = JLPT_INFO_RETRIEVAL[levelStr];
  const infoEntry = useSet3Bank
    ? JLPT_INFO_RETRIEVAL_SET3[levelStr]
    : useExpBank
    ? JLPT_INFO_RETRIEVAL_EXP[levelStr]
    : pkgNum === 2 && infoBank.length > 1
    ? infoBank[1]
    : infoBank[0];
  const infoStimId = `${pkgId}-info-1`;
  bunpouDokkaiStimuli.push({
    id: infoStimId,
    kind: 'notice',
    title: `情報検索：${infoEntry.title}`,
    subtitle: 'Pencarian Informasi (Jadwal & Pengumuman)',
    paragraphs: infoEntry.paragraphs,
  });
  infoEntry.questions.slice(0, counts.info).forEach(([prompt, choices, answerIndex, explanationId]) => {
    bunpouDokkaiQuestions.push({
      subTypeId: 'dokkai-info',
      subTypeLabel: 'Pencarian Informasi (情報検索)',
      format: 'mcq',
      stimulusId: infoStimId,
      prompt,
      choices,
      answerIndex,
      explanationId,
    });
  });

  // --- Choukai (Listening) ---
  const choukaiStimuli = [];
  const choukaiQuestions = [];
  const listeningPool = useSet3Bank
    ? JLPT_CHOUKAI_SET3[levelStr].slice(0, counts.listenTracks)
    : levelNum === 5 && pkgNum === 3
    ? JLPT_CHOUKAI_EXP.N5.slice(0, counts.listenTracks)
    : useExpBank
    ? [...allListening.slice(counts.listenTracks), ...(JLPT_CHOUKAI_EXP[levelStr] || [])].slice(0, counts.listenTracks)
    : sliceForPkg(allListening, counts.listenTracks);

  const taskLabelMap = {
    kadai: ['choukai-kadai', 'Pemahaman Tugas (課題理解)'],
    point: ['choukai-point', 'Pemahaman Poin Kunci (ポイント理解)'],
    gaiyou: ['choukai-gaiyou', 'Pemahaman Garis Besar (概要理解)'],
    hatsugen: ['choukai-point', 'Ekspresi & Poin Kunci (発話表現)'],
    tougou: ['choukai-gaiyou', 'Pemahaman Terpadu (統合理解)'],
  };

  listeningPool.forEach((tr) => {
    const stimId = `${pkgId}-ls-${tr.id}`;
    const [subId, subLabel] = taskLabelMap[tr.taskType] || ['choukai-kadai', 'Pemahaman Tugas (課題理解)'];
    const audioLines = [];
    if (tr.introJp) {
      audioLines.push({
        speaker: 'Narrator',
        role: 'narrator',
        text: stripFurigana(tr.introJp),
        translationId: tr.introEn,
      });
    }
    for (const ln of tr.lines || []) {
      audioLines.push({
        speaker: ln.speaker,
        role: ln.role || 'narrator',
        text: stripFurigana(ln.jp),
        translationId: ln.en,
      });
    }
    if (tr.questionJp) {
      audioLines.push({
        speaker: 'Question',
        role: 'narrator',
        text: stripFurigana(tr.questionJp),
        translationId: tr.questionEn,
      });
    }

    choukaiStimuli.push({
      id: stimId,
      kind: 'audio',
      title: stripFurigana(tr.titleJp),
      subtitle: tr.titleEn,
      audioLocale: 'ja-JP',
      audioLines,
    });

    choukaiQuestions.push({
      subTypeId: subId,
      subTypeLabel: subLabel,
      format: 'mcq',
      stimulusId: stimId,
      prompt: stripFurigana(tr.questionJp || '正しい答えを一つ選びなさい。'),
      choices: (tr.choices || []).map((c) => stripFurigana(c)),
      answerIndex: tr.answerIndex,
      explanationId: tr.explanationEn
        ? `Penjelasan: ${tr.explanationEn}`
        : 'Jawaban sesuai informasi inti yang diucapkan dalam rekaman audio.',
    });
  });

  // Quick Response (即時応答)
  const quickBank = JLPT_QUICK_RESPONSE[levelStr];
  const quickSlice = useSet3Bank
    ? JLPT_QUICK_RESPONSE_SET3[levelStr].slice(0, counts.quick)
    : useExpBank
    ? JLPT_QUICK_RESPONSE_EXP[levelStr].slice(0, counts.quick)
    : pkgNum === 2 && quickBank.length >= 12
    ? quickBank.slice(6, 6 + counts.quick)
    : quickBank.slice(0, counts.quick);
  quickSlice.forEach(([utterance, choices, answerIndex, explanationId], idx) => {
    const stimId = `${pkgId}-qr-${idx + 1}`;
    choukaiStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `即時応答 #${idx + 1}`,
      subtitle: 'Respons Cepat (Quick Response)',
      audioLocale: 'ja-JP',
      audioLines: [
        { speaker: 'Speaker', role: idx % 2 === 0 ? 'female' : 'male', text: stripFurigana(utterance) },
      ],
    });
    choukaiQuestions.push({
      subTypeId: 'choukai-quick',
      subTypeLabel: 'Respons Cepat (即時応答)',
      format: 'mcq',
      stimulusId: stimId,
      prompt: '文を聞いて、１から３の中から最もよい返事を一つ選びなさい。',
      choices,
      answerIndex,
      explanationId,
    });
  });

  // Official JLPT section structure:
  // N5–N3 have 3 separately timed sections; N2–N1 combine Language Knowledge & Reading into 1 long section + Listening!
  const timingMap = {
    5: { sec1: 20 * 60, sec2: 40 * 60, sec3: 30 * 60, pass: 'Lulus ≥ 80/180 (Cutoff 38/120 & 19/60)' },
    4: { sec1: 25 * 60, sec2: 55 * 60, sec3: 35 * 60, pass: 'Lulus ≥ 90/180 (Cutoff 38/120 & 19/60)' },
    3: { sec1: 30 * 60, sec2: 70 * 60, sec3: 40 * 60, pass: 'Lulus ≥ 95/180 (Cutoff 19/60 tiap seksi)' },
    2: { combined: 105 * 60, listen: 50 * 60, pass: 'Lulus ≥ 90/180 (Cutoff 19/60 tiap seksi)' },
    1: { combined: 110 * 60, listen: 55 * 60, pass: 'Lulus ≥ 100/180 (Cutoff 19/60 tiap seksi)' },
  }[levelNum];

  const sections = levelNum >= 3
    ? [
        {
          id: 'moji-goi',
          title: 'Pengetahuan Bahasa (Moji・Goi)',
          nativeTitle: '言語知識（文字・語彙）',
          timeLimitSec: timingMap.sec1,
          isListening: false,
          maxAudioPlays: 0,
          instructionsId: `Uji penguasaan cara baca kanji, penulisan kanji, kosakata kontekstual, dan sinonim tingkat JLPT ${levelStr}. Setelah seksi ini selesai, Anda tidak dapat kembali.`,
          stimuli: [],
          questions: mojiQuestions,
        },
        {
          id: 'bunpou-dokkai',
          title: 'Tata Bahasa & Membaca (Bunpou・Dokkai)',
          nativeTitle: '言語知識（文法）・読解',
          timeLimitSec: timingMap.sec2,
          isListening: false,
          maxAudioPlays: 0,
          instructionsId: `Mencakup tata bahasa kalimat, susun kalimat ★, tata bahasa wacana, pemahaman bacaan pendek–panjang, dan pencarian informasi (情報検索).`,
          stimuli: bunpouDokkaiStimuli,
          questions: bunpouDokkaiQuestions,
        },
        {
          id: 'choukai',
          title: 'Menyimak (Choukai)',
          nativeTitle: '聴解',
          timeLimitSec: timingMap.sec3,
          isListening: true,
          maxAudioPlays: 1,
          instructionsId: 'Aturan ketat JLPT: setiap rekaman percakapan dan respons cepat hanya dapat diputar 1 kali. Dengarkan saksama sebelum memilih jawaban.',
          stimuli: choukaiStimuli,
          questions: choukaiQuestions,
        },
      ]
    : [
        {
          id: 'gengo-dokkai',
          title: 'Pengetahuan Bahasa & Membaca (Moji・Goi・Bunpou・Dokkai)',
          nativeTitle: '言語知識（文字・語彙・文法）・読解',
          timeLimitSec: timingMap.combined,
          isListening: false,
          maxAudioPlays: 0,
          instructionsId: `Sesuai format resmi JLPT ${levelStr}, seluruh soal Kosakata, Kanji, Tata Bahasa, Susun Kalimat ★, dan Membaca digabung dalam satu sesi penuh (${timingMap.combined / 60} menit). Atur kecepatan Anda dengan cermat.`,
          stimuli: bunpouDokkaiStimuli,
          questions: [...mojiQuestions, ...bunpouDokkaiQuestions],
        },
        {
          id: 'choukai',
          title: 'Menyimak (Choukai)',
          nativeTitle: '聴解',
          timeLimitSec: timingMap.listen,
          isListening: true,
          maxAudioPlays: 1,
          instructionsId: `Aturan ketat JLPT ${levelStr}: setiap rekaman audio hanya diputar 1 kali tanpa pengulangan.`,
          stimuli: choukaiStimuli,
          questions: choukaiQuestions,
        },
      ];

  const setLetter =
    pkgNum === 1
      ? 'Set A'
      : pkgNum === 2
      ? 'Set B — Soal Berbeda'
      : pkgNum === 3
      ? 'Set C — Soal Baru'
      : 'Set D — Soal Terbaru';
  return finalizePackage({
    id: pkgId,
    variantId,
    language: 'ja',
    packageNumber: pkgNum,
    title: `JLPT ${levelStr} — Paket ${pkgNum}`,
    subtitle: `Simulasi Penuh Standar Resmi ${levelStr} (${setLetter})`,
    difficultyLabel: `Resmi JLPT ${levelStr}`,
    officialScaleLabel: 'Skala 0–180 (Cutoff Seksi Resmi)',
    passingBenchmarkLabel: timingMap.pass,
    sections,
  });
}

// ============================================================================
// 2. TOEFL ITP Builder (Paket 1–4 — 140 Qs, 115 min each, zero overlap)
// ============================================================================

function buildToeflItpPackage(pkgNum) {
  const pkgId = `toefl-itp-0${pkgNum}`;
  const isSet2 = pkgNum === 2;
  const isSet3 = pkgNum === 3;
  const isSet4 = pkgNum === 4;

  // Section 1: Listening Comprehension (50 Qs, 35 min)
  const lStimuli = [];
  const lQuestions = [];
  const partADialogues = isSet4
    ? TOEFL_SET4_PART_A.slice(0, 30)
    : isSet3
    ? TOEFL_SET3_PART_A.slice(0, 30)
    : TOEFL_PART_A_DIALOGUES.slice(isSet2 ? 30 : 0, isSet2 ? 60 : 30);
  partADialogues.forEach((d, idx) => {
    const stimId = `${pkgId}-l-a-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part A — Short Dialogue #${idx + 1}`,
      subtitle: 'Campus & Daily Conversation',
      audioLocale: 'en-US',
      audioLines: d.lines,
    });
    lQuestions.push({
      subTypeId: 'listening-part-a',
      subTypeLabel: 'Part A: Dialog Singkat',
      format: 'mcq',
      stimulusId: stimId,
      prompt: d.prompt,
      choices: d.choices,
      answerIndex: d.answerIndex,
      explanationId: d.explanationId,
    });
  });

  const convos = isSet4
    ? TOEFL_SET4_LONGER_CONVOS.slice(0, 2)
    : isSet3
    ? TOEFL_SET3_LONGER_CONVOS.slice(0, 2)
    : TOEFL_LONGER_CONVERSATIONS.slice(isSet2 ? 2 : 0, isSet2 ? 4 : 2);
  convos.forEach((c, idx) => {
    const stimId = `${pkgId}-l-b-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part B — ${c.title}`,
      subtitle: 'Extended Campus Conversation (4 Questions)',
      audioLocale: 'en-US',
      audioLines: c.lines,
    });
    c.questions.forEach((q) => {
      lQuestions.push({
        subTypeId: 'listening-part-b',
        subTypeLabel: 'Part B: Percakapan Panjang',
        format: 'mcq',
        stimulusId: stimId,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        explanationId: q.explanationId,
      });
    });
  });

  const talks = isSet4
    ? TOEFL_SET4_ACADEMIC_TALKS.slice(0, 3)
    : isSet3
    ? TOEFL_SET3_ACADEMIC_TALKS.slice(0, 3)
    : TOEFL_ACADEMIC_TALKS.slice(isSet2 ? 3 : 0, isSet2 ? 6 : 3);
  talks.forEach((t, idx) => {
    const stimId = `${pkgId}-l-c-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part C — ${t.title}`,
      subtitle: 'Academic Mini-Lecture (4 Questions)',
      audioLocale: 'en-US',
      audioLines: t.lines,
    });
    t.questions.forEach((q) => {
      lQuestions.push({
        subTypeId: 'listening-part-c',
        subTypeLabel: 'Part C: Kuliah Akademik (Talks)',
        format: 'mcq',
        stimulusId: stimId,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        explanationId: q.explanationId,
      });
    });
  });

  // Section 2: Structure & Written Expression (40 Qs, 25 min)
  const sQuestions = [];
  const structSlice = isSet4
    ? TOEFL_SET4_STRUCTURE.slice(0, 15)
    : isSet3
    ? TOEFL_SET3_STRUCTURE.slice(0, 15)
    : TOEFL_STRUCTURE_QUESTIONS.slice(isSet2 ? 15 : 0, isSet2 ? 30 : 15);
  structSlice.forEach((s) => {
    sQuestions.push({
      subTypeId: 'structure-completion',
      subTypeLabel: 'Structure (Melengkapi Kalimat)',
      format: 'mcq',
      prompt: s.prompt,
      choices: s.choices,
      answerIndex: s.answerIndex,
      explanationId: s.explanationId,
    });
  });

  const errSlice = isSet4
    ? TOEFL_SET4_ERROR_ID.slice(0, 25)
    : isSet3
    ? TOEFL_SET3_ERROR_ID.slice(0, 25)
    : TOEFL_ERROR_ID_QUESTIONS.slice(isSet2 ? 25 : 0, isSet2 ? 50 : 25);
  errSlice.forEach((e) => {
    const parts = e.errorSentenceParts || e.parts || [];
    const segmentLabels = ['A', 'B', 'C', 'D'].map((letter) => {
      const part = parts.find((p) => p.segment === letter);
      return `(${letter}) ${part ? part.text : letter}`;
    });
    sQuestions.push({
      subTypeId: 'written-expression',
      subTypeLabel: 'Written Expression (Error ID)',
      format: 'error-id',
      prompt: 'Identify the ONE underlined word or phrase (A, B, C, or D) that must be changed in order for the sentence to be correct.',
      errorSentenceParts: parts,
      choices: segmentLabels,
      answerIndex: e.answerIndex,
      explanationId: e.explanationId,
    });
  });

  // Section 3: Reading Comprehension (50 Qs, 55 min — 5 passages × 10 Qs)
  const rStimuli = [];
  const rQuestions = [];
  const passages = isSet4
    ? ACADEMIC_READING_SET4.slice(0, 5)
    : isSet3
    ? ACADEMIC_READING_SET3.slice(0, 5)
    : ACADEMIC_READING_PASSAGES.slice(isSet2 ? 5 : 0, isSet2 ? 10 : 5);
  passages.forEach((p, idx) => {
    const stimId = `${pkgId}-r-${idx + 1}`;
    rStimuli.push({
      id: stimId,
      kind: 'passage',
      title: `Passage ${idx + 1}: ${p.title}`,
      subtitle: p.subtitle,
      paragraphs: p.paragraphs,
    });
    p.questions.forEach((q) => {
      // For TOEFL ITP, convert TFNG & short-answer into standard 4-choice MCQ while preserving rich question variety
      const isItpAdjusted = q.format === 'tfng' || q.format === 'short-answer';
      const prompt =
        q.format === 'tfng'
          ? `Based on the passage, which statement accurately evaluates the following claim? "${q.prompt}"`
          : q.format === 'short-answer'
          ? q.prompt.replace(/^Write ONE WORD from paragraph \d+:\s*/i, 'Choose the word from the passage that best completes the statement: ')
          : q.prompt;
      const choices =
        q.format === 'tfng'
          ? [
              'The passage directly supports this statement as true.',
              'The passage directly contradicts this statement.',
              'The passage provides no information to verify this statement.',
              'The statement is mentioned only as a future prediction.',
            ]
          : q.choices;

      rQuestions.push({
        subTypeId: isItpAdjusted ? 'reading-detail' : q.subTypeId,
        subTypeLabel: isItpAdjusted ? 'Detail Factual & Negatif' : q.subTypeLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex: q.answerIndex,
        explanationId: q.explanationId,
      });
    });
  });

  const formLabel =
    pkgNum === 1
      ? 'Form A'
      : pkgNum === 2
      ? 'Form B — Soal Berbeda'
      : pkgNum === 3
      ? 'Form C — Soal Baru'
      : 'Form D — Soal Terbaru';
  return finalizePackage({
    id: pkgId,
    variantId: 'toefl-itp',
    language: 'en',
    packageNumber: pkgNum,
    title: `TOEFL ITP — Paket ${pkgNum}`,
    subtitle: `Simulasi Resmi 140 Soal · 115 Menit (${formLabel})`,
    difficultyLabel: 'Level 1 Akademik (CEFR B1–C1)',
    officialScaleLabel: 'Skala 310–677',
    passingBenchmarkLabel: 'Target ≥ 550 (Beasiswa / Pascasarjana)',
    sections: [
      {
        id: 'listening',
        title: 'Section 1: Listening Comprehension',
        timeLimitSec: 35 * 60,
        isListening: true,
        maxAudioPlays: 1,
        instructionsId: '50 soal dalam 35 menit (Part A Dialog Singkat, Part B Percakapan Panjang, Part C Kuliah Akademik). Setiap audio hanya dapat diputar 1 kali.',
        stimuli: lStimuli,
        questions: lQuestions,
      },
      {
        id: 'structure',
        title: 'Section 2: Structure & Written Expression',
        timeLimitSec: 25 * 60,
        isListening: false,
        maxAudioPlays: 0,
        instructionsId: '40 soal dalam 25 menit (15 soal Structure + 25 soal Error Identification A/B/C/D). Perhatikan kesesuaian subjek-verba, paralelisme, dan klausa.',
        stimuli: [],
        questions: sQuestions,
      },
      {
        id: 'reading',
        title: 'Section 3: Reading Comprehension',
        timeLimitSec: 55 * 60,
        isListening: false,
        maxAudioPlays: 0,
        instructionsId: '50 soal dari 5 teks akademik dalam 55 menit. Baca teks di panel kiri dan jawab pertanyaan di panel kanan.',
        stimuli: rStimuli,
        questions: rQuestions,
      },
    ],
  });
}

// ============================================================================
// 3. TOEFL iBT Builder (Paket 1–3 — 48 objective Qs, 71 min + Productive Bridge)
// ============================================================================

function buildToeflIbtPackage(pkgNum = 1) {
  const pkgId = `toefl-ibt-0${pkgNum}`;
  const isSet2 = pkgNum === 2;
  const isSet3 = pkgNum === 3;
  // Reading: 2 Academic Passages × 10 Qs = 20 Qs (35 min)
  const rStimuli = [];
  const rQuestions = [];
  const ibtPassages = isSet3
    ? [ACADEMIC_READING_SET4[0], ACADEMIC_READING_SET4[2]]
    : isSet2
    ? [ACADEMIC_READING_SET3[0], ACADEMIC_READING_SET3[2]]
    : [ACADEMIC_READING_PASSAGES[0], ACADEMIC_READING_PASSAGES[5]];
  ibtPassages.forEach((p, idx) => {
    const stimId = `${pkgId}-r-${idx + 1}`;
    rStimuli.push({
      id: stimId,
      kind: 'passage',
      title: `Academic Passage ${idx + 1}: ${p.title}`,
      subtitle: p.subtitle,
      paragraphs: p.paragraphs,
    });
    p.questions.forEach((q) => {
      const prompt =
        q.format === 'tfng'
          ? `Which choice accurately reflects the passage regarding this statement? "${q.prompt}"`
          : q.format === 'short-answer'
          ? q.prompt.replace(/^Write ONE WORD from paragraph \d+:\s*/i, 'Select the term from the passage that completes the summary: ')
          : q.prompt;
      const choices =
        q.format === 'tfng'
          ? ['Directly confirmed by the passage', 'Directly contradicted by the passage', 'Not mentioned in the passage', 'Presented only as an unverified rumor']
          : q.choices;
      rQuestions.push({
        subTypeId: q.format === 'tfng' || q.format === 'short-answer' ? 'ibt-reading-detail' : `ibt-${q.subTypeId}`,
        subTypeLabel: q.format === 'tfng' || q.format === 'short-answer' ? 'Factual & Prose Summary' : q.subTypeLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex: q.answerIndex,
        explanationId: q.explanationId,
      });
    });
  });

  // Listening: 2 Campus Convos × 4 (8 Qs) + 5 Academic Lectures × 4 (20 Qs) = 28 Qs (36 min)
  const lStimuli = [];
  const lQuestions = [];
  const ibtConvos = isSet3
    ? TOEFL_SET4_LONGER_CONVOS.slice(0, 2)
    : isSet2
    ? TOEFL_SET3_LONGER_CONVOS.slice(0, 2)
    : TOEFL_LONGER_CONVERSATIONS.slice(0, 2);
  ibtConvos.forEach((c, idx) => {
    const stimId = `${pkgId}-lc-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Campus Conversation ${idx + 1}: ${c.title}`,
      subtitle: 'Service Encounter / Office Hours',
      audioLocale: 'en-US',
      audioLines: c.lines,
    });
    c.questions.forEach((q) => {
      lQuestions.push({
        subTypeId: 'ibt-listen-convo',
        subTypeLabel: 'Campus Conversation',
        format: 'mcq',
        stimulusId: stimId,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        explanationId: q.explanationId,
      });
    });
  });
  const ibtLectures = isSet3
    ? TOEFL_SET4_ACADEMIC_TALKS.slice(0, 5)
    : isSet2
    ? TOEFL_SET3_ACADEMIC_TALKS.slice(0, 5)
    : TOEFL_ACADEMIC_TALKS.slice(0, 5);
  ibtLectures.forEach((t, idx) => {
    const stimId = `${pkgId}-ll-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Academic Lecture ${idx + 1}: ${t.title}`,
      subtitle: 'University Classroom Lecture',
      audioLocale: 'en-US',
      audioLines: t.lines,
    });
    t.questions.forEach((q) => {
      lQuestions.push({
        subTypeId: 'ibt-listen-lecture',
        subTypeLabel: 'Academic Lecture',
        format: 'mcq',
        stimulusId: stimId,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        explanationId: q.explanationId,
      });
    });
  });

  // Speaking: 4 Official Tasks (16 min — AI-graded 0–30)
  const prodSet = TOEFL_IBT_PRODUCTIVE_SETS[(pkgNum - 1) % TOEFL_IBT_PRODUCTIVE_SETS.length];
  const sStimuli = [];
  const sQuestions = [];
  prodSet.speaking.forEach((task, idx) => {
    const stimId = `${pkgId}-sp-${idx + 1}`;
    sStimuli.push({
      id: stimId,
      ...task.stimulus,
    });
    sQuestions.push({
      subTypeId: task.subTypeId,
      subTypeLabel: task.subTypeLabel,
      format: 'speaking',
      stimulusId: stimId,
      prompt: task.prompt,
      promptSub: task.promptSub,
      prepTimeSec: task.prepTimeSec,
      speakTimeSec: task.speakTimeSec,
      rubricCriteria: TOEFL_IBT_SPEAKING_RUBRIC,
      sampleOutlineId: task.sampleOutlineId,
      choices: [],
      answerIndex: -1,
      explanationId: task.explanationId,
    });
  });

  // Writing: 2 Official Tasks (29 min — AI-graded 0–30)
  const wStimuli = [];
  const wQuestions = [];
  prodSet.writing.forEach((task, idx) => {
    const stimId = `${pkgId}-wr-${idx + 1}`;
    wStimuli.push({
      id: stimId,
      ...task.stimulus,
    });
    wQuestions.push({
      subTypeId: task.subTypeId,
      subTypeLabel: task.subTypeLabel,
      format: 'writing',
      stimulusId: stimId,
      prompt: task.prompt,
      promptSub: task.promptSub,
      minWords: task.minWords,
      recommendedMin: task.recommendedMin,
      rubricCriteria: TOEFL_IBT_WRITING_RUBRIC,
      sampleOutlineId: task.sampleOutlineId,
      choices: [],
      answerIndex: -1,
      explanationId: task.explanationId,
    });
  });

  return finalizePackage({
    id: pkgId,
    variantId: 'toefl-ibt',
    language: 'en',
    packageNumber: pkgNum,
    title: `TOEFL iBT — Paket ${pkgNum}`,
    subtitle: isSet3
      ? 'Simulasi Lengkap 4 Seksi Resmi (Set C): Reading (20) · Listening (28) · Speaking (4) · Writing (2) · 116 Menit'
      : isSet2
      ? 'Simulasi Lengkap 4 Seksi Resmi (Set B): Reading (20) · Listening (28) · Speaking (4) · Writing (2) · 116 Menit'
      : 'Simulasi Lengkap 4 Seksi Resmi: Reading (20) · Listening (28) · Speaking (4) · Writing (2) · 116 Menit',
    difficultyLabel: 'Akademik Pascasarjana (CEFR B2–C2)',
    officialScaleLabel: 'Skala 0–120 (4 Seksi Resmi)',
    passingBenchmarkLabel: 'Target ≥ 90 / 120',
    sections: [
      {
        id: 'ibt-reading',
        title: 'Section 1: Academic Reading',
        timeLimitSec: 35 * 60,
        isListening: false,
        sectionKind: 'objective',
        maxAudioPlays: 0,
        instructionsId: '2 teks akademik panjang (20 soal) dalam 35 menit sesuai format iBT terbaru.',
        stimuli: rStimuli,
        questions: rQuestions,
      },
      {
        id: 'ibt-listening',
        title: 'Section 2: Campus & Lecture Listening',
        timeLimitSec: 36 * 60,
        isListening: true,
        sectionKind: 'objective',
        maxAudioPlays: 1,
        instructionsId: '2 percakapan kampus dan 5 kuliah akademik (28 soal) dalam 36 menit. Setiap rekaman hanya dapat diputar 1 kali.',
        stimuli: lStimuli,
        questions: lQuestions,
      },
      {
        id: 'ibt-speaking',
        title: 'Section 3: Speaking (4 Tasks · AI Rubric)',
        timeLimitSec: 16 * 60,
        isListening: false,
        sectionKind: 'speaking',
        maxAudioPlays: 1,
        instructionsId: '4 tugas resmi TOEFL iBT Speaking (1 Independent + 3 Integrated Campus/Academic) dalam 16 menit. Rekam suara via mikrofon atau ketik transkrip; dinilai oleh AI berdasarkan rubrik ETS (0–30).',
        stimuli: sStimuli,
        questions: sQuestions,
      },
      {
        id: 'ibt-writing',
        title: 'Section 4: Writing (2 Tasks · AI Rubric)',
        timeLimitSec: 29 * 60,
        isListening: false,
        sectionKind: 'writing',
        maxAudioPlays: 1,
        instructionsId: '2 tugas resmi TOEFL iBT Writing (Task 1 Integrated Reading+Lecture ~20m & Task 2 Academic Discussion ~10m) dalam 29 menit. Dinilai oleh AI berdasarkan rubrik ETS (0–30).',
        stimuli: wStimuli,
        questions: wQuestions,
      },
    ],
  });
}

// ============================================================================
// 4. IELTS Academic Builder (Paket 1–3 — 80 objective Qs, 90 min + TFNG/Completion)
// ============================================================================

function buildIeltsPackage(pkgNum = 1) {
  const pkgId = `ielts-0${pkgNum}`;
  const isSet2 = pkgNum === 2;
  const isSet3 = pkgNum === 3;
  // Listening: 40 Qs in 30 min (4 Official Parts × 10 Qs)
  const lStimuli = [];
  const lQuestions = [];

  // Part 1 (Everyday Social Transactional — 10 Qs from short dialogues)
  const p1Dialogues = isSet3
    ? TOEFL_SET4_PART_A.slice(0, 10)
    : isSet2
    ? TOEFL_SET3_PART_A.slice(0, 10)
    : TOEFL_PART_A_DIALOGUES.slice(0, 10);
  p1Dialogues.forEach((d, i) => {
    const stimId = `${pkgId}-lp1-${i + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part 1 · Everyday Context #${i + 1}`,
      subtitle: 'Social & Transactional Dialogue',
      audioLocale: 'en-GB',
      audioLines: d.lines,
    });
    lQuestions.push({
      subTypeId: 'ielts-listen-p1',
      subTypeLabel: 'Listening Part 1: Dialog Sehari-hari',
      format: 'mcq',
      stimulusId: stimId,
      prompt: d.prompt,
      choices: d.choices,
      answerIndex: d.answerIndex,
      explanationId: d.explanationId,
    });
  });

  // Part 2 (Everyday Monologue / Public Info — 10 Qs from public talks)
  const ieltsP2Talks = isSet3
    ? TOEIC_SET3_PART4.slice(0, 4)
    : isSet2
    ? TOEIC_SET2_PART4.slice(0, 4)
    : [...TOEIC_PART4_TALKS.slice(0, 3), TOEIC_PART4_EXTRA[2]];
  let p2Count = 0;
  ieltsP2Talks.forEach((t, idx) => {
    const stimId = `${pkgId}-lp2-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part 2 · Public Information: ${t.title}`,
      subtitle: 'Everyday Monologue',
      audioLocale: 'en-GB',
      audioLines: t.lines,
    });
    for (const [prompt, choices, answerIndex, explanationId] of t.questions) {
      if (p2Count >= 10) break;
      lQuestions.push({
        subTypeId: 'ielts-listen-p2',
        subTypeLabel: 'Listening Part 2: Monolog Informasi Publik',
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex,
        explanationId,
      });
      p2Count += 1;
    }
  });

  // Part 3 (Academic Discussion — 10 Qs from longer academic convos)
  let p3Count = 0;
  const ieltsP3Convos = isSet3
    ? TOEFL_SET4_LONGER_CONVOS.slice(0, 3)
    : isSet2
    ? TOEFL_SET3_LONGER_CONVOS.slice(0, 3)
    : TOEFL_LONGER_CONVERSATIONS.slice(0, 3);
  ieltsP3Convos.forEach((c, idx) => {
    const stimId = `${pkgId}-lp3-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part 3 · Academic Discussion: ${c.title}`,
      subtitle: 'University Tutorial / Research Planning',
      audioLocale: 'en-GB',
      audioLines: c.lines,
    });
    for (const q of c.questions) {
      if (p3Count >= 10) break;
      lQuestions.push({
        subTypeId: 'ielts-listen-p3',
        subTypeLabel: 'Listening Part 3: Diskusi Akademik',
        format: 'mcq',
        stimulusId: stimId,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        explanationId: q.explanationId,
      });
      p3Count += 1;
    }
  });

  // Part 4 (Academic Lecture — 10 Qs from academic talks)
  let p4Count = 0;
  const ieltsP4Talks = isSet3
    ? TOEFL_SET4_ACADEMIC_TALKS.slice(0, 3)
    : isSet2
    ? TOEFL_SET3_ACADEMIC_TALKS.slice(0, 3)
    : TOEFL_ACADEMIC_TALKS.slice(0, 3);
  ieltsP4Talks.forEach((t, idx) => {
    const stimId = `${pkgId}-lp4-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part 4 · Academic Lecture: ${t.title}`,
      subtitle: 'University Lecture Monologue',
      audioLocale: 'en-GB',
      audioLines: t.lines,
    });
    for (const q of t.questions) {
      if (p4Count >= 10) break;
      lQuestions.push({
        subTypeId: 'ielts-listen-p4',
        subTypeLabel: 'Listening Part 4: Kuliah Akademik',
        format: 'mcq',
        stimulusId: stimId,
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        explanationId: q.explanationId,
      });
      p4Count += 1;
    }
  });

  // Academic Reading: 4 Passages × 10 Qs = 40 Qs in 60 min (preserving TFNG & Short-Answer Completion!)
  const rStimuli = [];
  const rQuestions = [];
  const ieltsPassages = isSet3
    ? [ACADEMIC_READING_SET4[0], ACADEMIC_READING_SET4[1], ACADEMIC_READING_SET4[3], ACADEMIC_READING_SET4[4]]
    : isSet2
    ? [ACADEMIC_READING_SET3[0], ACADEMIC_READING_SET3[1], ACADEMIC_READING_SET3[3], ACADEMIC_READING_SET3[4]]
    : [ACADEMIC_READING_PASSAGES[1], ACADEMIC_READING_PASSAGES[3], ACADEMIC_READING_PASSAGES[6], ACADEMIC_READING_PASSAGES[9]];
  ieltsPassages.forEach(
    (p, idx) => {
      const stimId = `${pkgId}-r-${idx + 1}`;
      rStimuli.push({
        id: stimId,
        kind: 'passage',
        title: `Reading Passage ${idx + 1}: ${p.title}`,
        subtitle: p.subtitle,
        paragraphs: p.paragraphs,
      });
      p.questions.forEach((q) => {
        rQuestions.push({
          subTypeId: `ielts-${q.subTypeId}`,
          subTypeLabel: q.subTypeLabel,
          format: q.format,
          stimulusId: stimId,
          prompt: q.prompt,
          choices: q.choices,
          answerIndex: q.answerIndex,
          acceptedAnswers: q.acceptedAnswers,
          explanationId: q.explanationId,
        });
      });
    }
  );

  // Academic Writing: Task 1 (weight 1, 20m, >=150w) + Task 2 (weight 2, 40m, >=250w) = 60 min
  const ieltsProd = IELTS_PRODUCTIVE_SETS[(pkgNum - 1) % IELTS_PRODUCTIVE_SETS.length];
  const wStimuli = [];
  const wQuestions = [];
  ieltsProd.writing.forEach((task, idx) => {
    const stimId = `${pkgId}-w-${idx + 1}`;
    wStimuli.push({
      id: stimId,
      ...task.stimulus,
    });
    wQuestions.push({
      subTypeId: task.subTypeId,
      subTypeLabel: task.subTypeLabel,
      format: 'writing',
      stimulusId: stimId,
      prompt: task.prompt,
      promptSub: task.promptSub,
      minWords: task.minWords,
      recommendedMin: task.recommendedMin,
      taskWeight: task.taskWeight,
      rubricCriteria: idx === 0 ? IELTS_WRITING_TASK1_RUBRIC : IELTS_WRITING_TASK2_RUBRIC,
      sampleOutlineId: task.sampleOutlineId,
      choices: [],
      answerIndex: -1,
      explanationId: task.explanationId,
    });
  });

  // Speaking: Part 1 Interview + Part 2 Cue Card + Part 3 Abstract Discussion = 15 min
  const sStimuli = [];
  const sQuestions = [];
  ieltsProd.speaking.forEach((task, idx) => {
    const stimId = `${pkgId}-s-${idx + 1}`;
    sStimuli.push({
      id: stimId,
      ...task.stimulus,
    });
    sQuestions.push({
      subTypeId: task.subTypeId,
      subTypeLabel: task.subTypeLabel,
      format: 'speaking',
      stimulusId: stimId,
      prompt: task.prompt,
      promptSub: task.promptSub,
      prepTimeSec: task.prepTimeSec,
      speakTimeSec: task.speakTimeSec,
      rubricCriteria: IELTS_SPEAKING_RUBRIC,
      sampleOutlineId: task.sampleOutlineId,
      choices: [],
      answerIndex: -1,
      explanationId: task.explanationId,
    });
  });

  return finalizePackage({
    id: pkgId,
    variantId: 'ielts',
    language: 'en',
    packageNumber: pkgNum,
    title: `IELTS Academic — Paket ${pkgNum}`,
    subtitle: isSet3
      ? 'Simulasi Lengkap 4 Keterampilan (Set C): Listening (40) · Reading (40) · Writing (2) · Speaking (3) · 165 Menit'
      : isSet2
      ? 'Simulasi Lengkap 4 Keterampilan (Set B): Listening (40) · Reading (40) · Writing (2) · Speaking (3) · 165 Menit'
      : 'Simulasi Lengkap 4 Keterampilan: Listening (40) · Reading (40) · Writing (2) · Speaking (3) · 165 Menit',
    difficultyLabel: 'IELTS Academic (Band 4.0–9.0)',
    officialScaleLabel: 'Band 0.0–9.0 (4 Keterampilan Resmi)',
    passingBenchmarkLabel: 'Target Band ≥ 6.5',
    sections: [
      {
        id: 'ielts-listening',
        title: 'Section 1: IELTS Listening (Parts 1–4)',
        timeLimitSec: 30 * 60,
        isListening: true,
        sectionKind: 'objective',
        maxAudioPlays: 1,
        instructionsId: '40 soal dalam 30 menit (4 bagian dari percakapan sosial hingga kuliah akademik). Audio hanya dapat diputar 1 kali sesuai standar IELTS.',
        stimuli: lStimuli,
        questions: lQuestions,
      },
      {
        id: 'ielts-reading',
        title: 'Section 2: IELTS Academic Reading',
        timeLimitSec: 60 * 60,
        isListening: false,
        sectionKind: 'objective',
        maxAudioPlays: 0,
        instructionsId: '40 soal dalam 60 menit mencakup Pilihan Ganda, True / False / Not Given, dan Isian Singkat (One-Word Completion). Perhatikan batas kata pada soal isian.',
        stimuli: rStimuli,
        questions: rQuestions,
      },
      {
        id: 'ielts-writing',
        title: 'Section 3: IELTS Academic Writing (Tasks 1–2 · AI Rubric)',
        timeLimitSec: 60 * 60,
        isListening: false,
        sectionKind: 'writing',
        maxAudioPlays: 0,
        instructionsId: '2 tugas menulis akademik dalam 60 menit: Task 1 Laporan Data (≥150 kata, bobot 1/3, ~20m) & Task 2 Esai Akademik (≥250 kata, bobot 2/3, ~40m). Dinilai oleh AI sesuai 4 kriteria Band IELTS (0.0–9.0).',
        stimuli: wStimuli,
        questions: wQuestions,
      },
      {
        id: 'ielts-speaking',
        title: 'Section 4: IELTS Speaking (Parts 1–3 · AI Rubric)',
        timeLimitSec: 15 * 60,
        isListening: false,
        sectionKind: 'speaking',
        maxAudioPlays: 2,
        instructionsId: '3 bagian wawancara resmi dalam 15 menit: Part 1 Wawancara Harian, Part 2 Cue Card (1m persiapan + 2m bicara), dan Part 3 Diskusi Abstrak. Rekam suara via mikrofon atau ketik transkrip; dinilai AI sesuai 4 kriteria Band IELTS (0.0–9.0).',
        stimuli: sStimuli,
        questions: sQuestions,
      },
    ],
  });
}

// ============================================================================
// 5. TOEIC L&R Builder (Paket 1–3 — Full 200 Qs, 120 min, Parts 1–7)
// ============================================================================

function buildToeicPackage(pkgNum = 1) {
  const pkgId = `toeic-0${pkgNum}`;
  const isSet2 = pkgNum === 2;
  const isSet3 = pkgNum === 3;
  const lStimuli = [];
  const lQuestions = [];

  // Part 1: Photographs / Scene Description (6 Qs)
  const p1Scenes = isSet3 ? TOEIC_SET3_PART1 : isSet2 ? TOEIC_SET2_PART1 : TOEIC_PART1_SCENES;
  p1Scenes.forEach((sc, i) => {
    const stimId = `${pkgId}-p1-${i + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part 1 · Photograph #${i + 1}`,
      subtitle: 'Workplace Scene Description',
      sceneDescription: sc.scene,
      audioLocale: 'en-US',
      audioLines: sc.lines,
    });
    lQuestions.push({
      subTypeId: 'toeic-part1',
      subTypeLabel: 'Part 1: Deskripsi Foto (Photographs)',
      format: 'mcq',
      stimulusId: stimId,
      prompt: 'Choose the statement (A–D) that best describes the scene.',
      choices: sc.choices,
      answerIndex: sc.answerIndex,
      explanationId: sc.explanationId,
    });
  });

  // Part 2: Question-Response (25 Qs)
  const p2Items = isSet3 ? TOEIC_SET3_PART2 : isSet2 ? TOEIC_SET2_PART2 : TOEIC_PART2_QR;
  p2Items.forEach(([qText, choices, answerIndex, explanationId], i) => {
    const stimId = `${pkgId}-p2-${i + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part 2 · Question-Response #${i + 1}`,
      subtitle: 'Choose the best spoken response (A–C)',
      audioLocale: i % 2 === 0 ? 'en-US' : 'en-GB',
      audioLines: [
        { speaker: 'Speaker', role: i % 2 === 0 ? 'female' : 'male', text: qText },
      ],
    });
    lQuestions.push({
      subTypeId: 'toeic-part2',
      subTypeLabel: 'Part 2: Tanya-Jawab (Question-Response)',
      format: 'mcq',
      stimulusId: stimId,
      prompt: 'Listen to the question or statement and select the most natural response.',
      choices,
      answerIndex,
      explanationId,
    });
  });

  // Part 3: Conversations (13 × 3 = 39 Qs)
  const p3Convos = isSet3
    ? TOEIC_SET3_PART3
    : isSet2
    ? TOEIC_SET2_PART3
    : [...TOEIC_PART3_CONVERSATIONS, ...TOEIC_PART3_EXTRA];
  p3Convos.forEach((c, i) => {
    const stimId = `${pkgId}-p3-${i + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part 3 · Conversation #${i + 1}: ${c.title}`,
      subtitle: 'Workplace Dialogue (3 Questions)',
      audioLocale: 'en-US',
      audioLines: c.lines,
    });
    c.questions.forEach(([prompt, choices, answerIndex, explanationId]) => {
      lQuestions.push({
        subTypeId: 'toeic-part3',
        subTypeLabel: 'Part 3: Percakapan Kantor',
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex,
        explanationId,
      });
    });
  });

  // Part 4: Talks (10 × 3 = 30 Qs)
  const p4Talks = isSet3
    ? TOEIC_SET3_PART4
    : isSet2
    ? TOEIC_SET2_PART4
    : [...TOEIC_PART4_TALKS, ...TOEIC_PART4_EXTRA];
  p4Talks.forEach((t, i) => {
    const stimId = `${pkgId}-p4-${i + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `Part 4 · Talk #${i + 1}: ${t.title}`,
      subtitle: 'Business Announcement / Voicemail / Broadcast (3 Questions)',
      audioLocale: i % 3 === 0 ? 'en-GB' : 'en-US',
      audioLines: t.lines,
    });
    t.questions.forEach(([prompt, choices, answerIndex, explanationId]) => {
      lQuestions.push({
        subTypeId: 'toeic-part4',
        subTypeLabel: 'Part 4: Pengumuman & Monolog Bisnis',
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex,
        explanationId,
      });
    });
  });

  // Section 2: Reading (Parts 5–7 = 100 Qs, 75 min)
  const rStimuli = [];
  const rQuestions = [];

  // Part 5: Incomplete Sentences (30 Qs)
  const p5Items = isSet3 ? TOEIC_SET3_PART5 : isSet2 ? TOEIC_SET2_PART5 : TOEIC_PART5_SENTENCES;
  p5Items.forEach(([prompt, choices, answerIndex, explanationId]) => {
    rQuestions.push({
      subTypeId: 'toeic-part5',
      subTypeLabel: 'Part 5: Melengkapi Kalimat Bisnis',
      format: 'mcq',
      prompt,
      choices,
      answerIndex,
      explanationId,
    });
  });

  // Part 6: Text Completion (4 × 4 = 16 Qs)
  const p6Passages = isSet3 ? TOEIC_SET3_PART6 : isSet2 ? TOEIC_SET2_PART6 : TOEIC_PART6_PASSAGES;
  p6Passages.forEach((p, i) => {
    const stimId = `${pkgId}-p6-${i + 1}`;
    rStimuli.push({
      id: stimId,
      kind: 'notice',
      title: `Part 6 · ${p.title}`,
      subtitle: 'Text Completion (4 Blanks)',
      paragraphs: p.paragraphs,
    });
    p.questions.forEach(([prompt, choices, answerIndex, explanationId]) => {
      rQuestions.push({
        subTypeId: 'toeic-part6',
        subTypeLabel: 'Part 6: Melengkapi Teks (Memo/Email)',
        format: 'cloze',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex,
        explanationId,
      });
    });
  });

  // Part 7: Reading Comprehension Single & Multi-Passage (54 Qs)
  const p7Passages = isSet3
    ? TOEIC_SET3_PART7
    : isSet2
    ? TOEIC_SET2_PART7
    : [...TOEIC_PART7_PASSAGES, ...TOEIC_PART7_EXTRA];
  p7Passages.forEach((p, i) => {
    const stimId = `${pkgId}-p7-${i + 1}`;
    const isMulti = p.title.toLowerCase().includes('double');
    rStimuli.push({
      id: stimId,
      kind: 'notice',
      title: `Part 7 · ${p.title}`,
      subtitle: p.subtitle,
      paragraphs: p.paragraphs,
    });
    p.questions.forEach(([prompt, choices, answerIndex, explanationId]) => {
      rQuestions.push({
        subTypeId: isMulti ? 'toeic-part7-multi' : 'toeic-part7-single',
        subTypeLabel: isMulti ? 'Part 7: Bacaan Ganda (Multi-Passage)' : 'Part 7: Bacaan Tunggal (Email/Notice)',
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex,
        explanationId,
      });
    });
  });

  return finalizePackage({
    id: pkgId,
    variantId: 'toeic',
    language: 'en',
    packageNumber: pkgNum,
    title: `TOEIC L&R — Paket ${pkgNum}`,
    subtitle: isSet3
      ? 'Simulasi Penuh 200 Soal (Parts 1–7 · Set C — Soal Terbaru) · 120 Menit Standar Korporasi'
      : isSet2
      ? 'Simulasi Penuh 200 Soal (Parts 1–7 · Set B — Soal Baru) · 120 Menit Standar Korporasi'
      : 'Simulasi Penuh 200 Soal (Parts 1–7) · 120 Menit Standar Korporasi',
    difficultyLabel: 'Bahasa Inggris Profesional (Skor 10–990)',
    officialScaleLabel: 'Skala 10–990 (Listening 495 + Reading 495)',
    passingBenchmarkLabel: 'Target ≥ 785 (Working Proficiency Plus)',
    sections: [
      {
        id: 'toeic-listening',
        title: 'Section 1: Listening (Parts 1–4)',
        timeLimitSec: 45 * 60,
        isListening: true,
        maxAudioPlays: 1,
        instructionsId: '100 soal dalam 45 menit (Part 1 Foto, Part 2 Tanya-Jawab, Part 3 Percakapan Kantor, Part 4 Pengumuman Bisnis). Audio hanya diputar 1 kali.',
        stimuli: lStimuli,
        questions: lQuestions,
      },
      {
        id: 'toeic-reading',
        title: 'Section 2: Reading (Parts 5–7)',
        timeLimitSec: 75 * 60,
        isListening: false,
        maxAudioPlays: 0,
        instructionsId: '100 soal dalam 75 menit (Part 5 Kalimat, Part 6 Memo/Email Cloze, Part 7 Dokumen Tunggal & Ganda). Jaga ritme rata-rata 45 detik/soal.',
        stimuli: rStimuli,
        questions: rQuestions,
      },
    ],
  });
}

// ============================================================================
// 6. TOAFL Builder (Paket 1–3 — Full 140 Qs, 115 min, Fusha)
// ============================================================================

function buildToaflPackage(pkgNum = 1) {
  const pkgId = `toafl-0${pkgNum}`;
  const isSet2 = pkgNum === 2;
  const isSet3 = pkgNum === 3;

  // Section 1: Fahm al-Masmu' (50 Qs, 35 min)
  const lStimuli = [];
  const lQuestions = [];

  const hqBank = isSet3 ? TOAFL_SET3_HIWAR_QASHIR : isSet2 ? TOAFL_SET2_HIWAR_QASHIR : TOAFL_HIWAR_QASHIR;
  hqBank.forEach((d, idx) => {
    const stimId = `${pkgId}-ar-hq-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `الحوار القصير #${idx + 1}`,
      subtitle: 'Hiwar Qashir (Dialog Singkat)',
      audioLocale: 'ar-SA',
      audioLines: d.lines,
    });
    lQuestions.push({
      subTypeId: 'toafl-hiwar-qashir',
      subTypeLabel: 'Hiwar Qashir (Dialog Singkat)',
      format: 'mcq',
      stimulusId: stimId,
      prompt: d.prompt,
      choices: d.choices,
      answerIndex: d.answerIndex,
      explanationId: d.explanationId,
    });
  });

  const htBank = isSet3 ? TOAFL_SET3_HIWAR_THAWIL : isSet2 ? TOAFL_SET2_HIWAR_THAWIL : TOAFL_HIWAR_THAWIL;
  htBank.forEach((c, idx) => {
    const stimId = `${pkgId}-ar-ht-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `الحوار الطويل #${idx + 1}: ${c.title}`,
      subtitle: 'Hiwar Thawil (Percakapan Panjang)',
      audioLocale: 'ar-SA',
      audioLines: c.lines,
    });
    c.questions.forEach(([prompt, choices, answerIndex, explanationId]) => {
      lQuestions.push({
        subTypeId: 'toafl-hiwar-thawil',
        subTypeLabel: 'Hiwar Thawil (Percakapan Panjang)',
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex,
        explanationId,
      });
    });
  });

  const mhBank = isSet3 ? TOAFL_SET3_MUHADHARAH : isSet2 ? TOAFL_SET2_MUHADHARAH : TOAFL_MUHADHARAH;
  mhBank.forEach((m, idx) => {
    const stimId = `${pkgId}-ar-mh-${idx + 1}`;
    lStimuli.push({
      id: stimId,
      kind: 'audio',
      title: `المحاضرة #${idx + 1}: ${m.title}`,
      subtitle: 'Muhadharah & Akhbar (Monolog Akademik)',
      audioLocale: 'ar-SA',
      audioLines: m.lines,
    });
    m.questions.forEach(([prompt, choices, answerIndex, explanationId]) => {
      lQuestions.push({
        subTypeId: 'toafl-muhadharah',
        subTypeLabel: 'Muhadharah & Akhbar (Kuliah/Berita)',
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex,
        explanationId,
      });
    });
  });

  // Section 2: Al-Tarakib wa al-Ta'birat (40 Qs, 25 min)
  const gQuestions = [];
  const ikmalBank = isSet3 ? TOAFL_SET3_IKMAL : isSet2 ? TOAFL_SET2_IKMAL : TOAFL_IKMAL_QUESTIONS;
  ikmalBank.forEach(([prompt, choices, answerIndex, explanationId]) => {
    gQuestions.push({
      subTypeId: 'toafl-ikmal',
      subTypeLabel: "Ikmal al-Jumlah (Melengkapi Kalimat)",
      format: 'mcq',
      prompt,
      choices,
      answerIndex,
      explanationId,
    });
  });

  const errBank = isSet3 ? TOAFL_SET3_ERROR_ID : isSet2 ? TOAFL_SET2_ERROR_ID : TOAFL_ERROR_ID_QUESTIONS;
  errBank.forEach((e) => {
    const labels = ['A', 'B', 'C', 'D'].map((letter) => {
      const p = e.parts.find((x) => x.segment === letter);
      return `(${letter}) ${p ? p.text : letter}`;
    });
    gQuestions.push({
      subTypeId: 'toafl-error-id',
      subTypeLabel: "Tahlil al-Khatha' (Analisis Kesalahan)",
      format: 'error-id',
      prompt: 'اخْتَرِ الْجُزْءَ الْخَاطِئَ نَحْوِيًّا أَوْ صَرْفِيًّا (A / B / C / D) فِي الْجُمْلَةِ التَّالِيَةِ:',
      errorSentenceParts: e.parts,
      choices: labels,
      answerIndex: e.answerIndex,
      explanationId: e.explanationId,
    });
  });

  // Section 3: Fahm al-Maqru' (50 Qs, 55 min — 5 Passages × 10 Qs)
  const rStimuli = [];
  const rQuestions = [];
  const arReadBank = isSet3 ? TOAFL_SET3_READING : isSet2 ? TOAFL_SET2_READING : TOAFL_READING_PASSAGES;
  arReadBank.forEach((p, idx) => {
    const stimId = `${pkgId}-ar-rd-${idx + 1}`;
    rStimuli.push({
      id: stimId,
      kind: 'passage',
      title: `النَّصُّ ${idx + 1}: ${p.title}`,
      subtitle: p.subtitle,
      paragraphs: p.paragraphs,
    });
    p.questions.forEach(([subId, subAr, prompt, choices, answerIndex, explanationId]) => {
      const labelMap = {
        'reading-main': 'Gagasan Utama (الفكرة الرئيسية)',
        'reading-detail': 'Detail Factual (المعلومات التفصيلية)',
        'reading-vocab': 'Kosakata Konteks (معاني المفردات)',
        'reading-ref': 'Rujukan Dhamir (الإحالة الضميرية)',
        'reading-inference': 'Inferensi (الاستنتاج)',
      };
      rQuestions.push({
        subTypeId: `toafl-${subId}`,
        subTypeLabel: labelMap[subId] || subAr,
        format: 'mcq',
        stimulusId: stimId,
        prompt,
        choices,
        answerIndex,
        explanationId,
      });
    });
  });

  return finalizePackage({
    id: pkgId,
    variantId: 'toafl',
    language: 'ar',
    packageNumber: pkgNum,
    title: `TOAFL — Paket ${pkgNum}`,
    subtitle: isSet3
      ? 'Simulasi Penuh 140 Soal Standar UIN/PTKIN (Set C — Soal Terbaru) · 115 Menit (Fusha)'
      : isSet2
      ? 'Simulasi Penuh 140 Soal Standar UIN/PTKIN (Set B — Soal Baru) · 115 Menit (Fusha)'
      : 'Simulasi Penuh 140 Soal Standar UIN/PTKIN · 115 Menit (Fusha)',
    difficultyLabel: 'Bahasa Arab Akademik Fusha (Skor 310–677)',
    officialScaleLabel: 'Skala 310–677',
    passingBenchmarkLabel: 'Target ≥ 500 (S2 / Beasiswa Timur Tengah)',
    sections: [
      {
        id: 'fahm-masmu',
        title: "Section 1: Fahm al-Masmu' (Menyimak)",
        nativeTitle: 'فهم المسموع',
        timeLimitSec: 35 * 60,
        isListening: true,
        maxAudioPlays: 1,
        instructionsId: '50 soal dalam 35 menit (Hiwar Qashir, Hiwar Thawil, dan Muhadharah). Setiap rekaman hanya diputar 1 kali sesuai aturan TOAFL.',
        stimuli: lStimuli,
        questions: lQuestions,
      },
      {
        id: 'tarakib',
        title: "Section 2: Al-Tarakib wa al-Ta'birat",
        nativeTitle: 'التراكيب والتعبيرات',
        timeLimitSec: 25 * 60,
        isListening: false,
        maxAudioPlays: 0,
        instructionsId: "40 soal dalam 25 menit (15 Ikmal al-Jumlah + 25 Tahlil al-Khatha' identifikasi kesalahan nahwu/sharaf A–D).",
        stimuli: [],
        questions: gQuestions,
      },
      {
        id: 'fahm-maqru',
        title: "Section 3: Fahm al-Maqru' (Membaca)",
        nativeTitle: 'فهم المقروء',
        timeLimitSec: 55 * 60,
        isListening: false,
        maxAudioPlays: 0,
        instructionsId: '50 soal dari 5 wacana akademik Fusha dalam 55 menit. Baca teks di panel kiri/atas dan jawab dengan teliti.',
        stimuli: rStimuli,
        questions: rQuestions,
      },
    ],
  });
}

// ============================================================================
// Assemble, Validate & Write All 32 Packages + manifest.json
// ============================================================================

const packages = [
  buildJlptPackage({ levelNum: 5, pkgNum: 1, seedBase: 501 }),
  buildJlptPackage({ levelNum: 5, pkgNum: 2, seedBase: 502 }),
  buildJlptPackage({ levelNum: 5, pkgNum: 3, seedBase: 503 }),
  buildJlptPackage({ levelNum: 5, pkgNum: 4, seedBase: 504 }),
  buildJlptPackage({ levelNum: 4, pkgNum: 1, seedBase: 401 }),
  buildJlptPackage({ levelNum: 4, pkgNum: 2, seedBase: 402 }),
  buildJlptPackage({ levelNum: 4, pkgNum: 3, seedBase: 403 }),
  buildJlptPackage({ levelNum: 3, pkgNum: 1, seedBase: 301 }),
  buildJlptPackage({ levelNum: 3, pkgNum: 2, seedBase: 302 }),
  buildJlptPackage({ levelNum: 3, pkgNum: 3, seedBase: 303 }),
  buildJlptPackage({ levelNum: 2, pkgNum: 1, seedBase: 201 }),
  buildJlptPackage({ levelNum: 2, pkgNum: 2, seedBase: 202 }),
  buildJlptPackage({ levelNum: 2, pkgNum: 3, seedBase: 203 }),
  buildJlptPackage({ levelNum: 1, pkgNum: 1, seedBase: 101 }),
  buildJlptPackage({ levelNum: 1, pkgNum: 2, seedBase: 102 }),
  buildJlptPackage({ levelNum: 1, pkgNum: 3, seedBase: 103 }),
  buildToeflItpPackage(1),
  buildToeflItpPackage(2),
  buildToeflItpPackage(3),
  buildToeflItpPackage(4),
  buildToeflIbtPackage(1),
  buildToeflIbtPackage(2),
  buildToeflIbtPackage(3),
  buildIeltsPackage(1),
  buildIeltsPackage(2),
  buildIeltsPackage(3),
  buildToeicPackage(1),
  buildToeicPackage(2),
  buildToeicPackage(3),
  buildToaflPackage(1),
  buildToaflPackage(2),
  buildToaflPackage(3),
];

// Strict validation
const globalIds = new Set();
const manifestPackages = [];

for (const pkg of packages) {
  let qCountCheck = 0;
  const subTypeEntries = [];

  for (const sec of pkg.sections) {
    const stimIds = new Set(sec.stimuli.map((s) => s.id));
    for (const q of sec.questions) {
      qCountCheck += 1;
      if (globalIds.has(q.id)) {
        throw new Error(`Duplicate question ID detected: ${q.id}`);
      }
      globalIds.add(q.id);
      if (!q.prompt) {
        throw new Error(`Missing prompt in ${q.id}`);
      }
      const isProductive = q.format === 'writing' || q.format === 'speaking';
      if (isProductive) {
        if (!Array.isArray(q.rubricCriteria) || q.rubricCriteria.length < 2) {
          throw new Error(`Missing rubricCriteria for productive task ${q.id}`);
        }
      } else {
        if (!Array.isArray(q.choices) || q.choices.length < 3) {
          throw new Error(`Invalid choices/prompt in ${q.id}`);
        }
        if (q.answerIndex < 0 || q.answerIndex >= q.choices.length) {
          throw new Error(`answerIndex out of bounds in ${q.id}: ${q.answerIndex} / ${q.choices.length}`);
        }
      }
      if (q.stimulusId && !stimIds.has(q.stimulusId)) {
        throw new Error(`Missing stimulusId ${q.stimulusId} referenced by ${q.id}`);
      }
    }
    for (const st of sec.subTypes) {
      subTypeEntries.push({
        sectionId: sec.id,
        sectionTitle: sec.title,
        id: st.id,
        label: st.label,
        count: st.count,
      });
    }
  }

  if (qCountCheck !== pkg.totalQuestions) {
    throw new Error(`Question count mismatch in ${pkg.id}: ${qCountCheck} !== ${pkg.totalQuestions}`);
  }

  const fileName = `${pkg.id}.json`;
  fs.writeFileSync(path.join(OUT_DIR, fileName), JSON.stringify(pkg), 'utf8');

  manifestPackages.push({
    id: pkg.id,
    variantId: pkg.variantId,
    language: pkg.language,
    packageNumber: pkg.packageNumber,
    title: pkg.title,
    subtitle: pkg.subtitle,
    totalQuestions: pkg.totalQuestions,
    totalDurationMin: Math.round(pkg.totalDurationSec / 60),
    officialScaleLabel: pkg.officialScaleLabel,
    passingBenchmarkLabel: pkg.passingBenchmarkLabel,
    file: fileName,
    sections: pkg.sections.map((s) => ({
      id: s.id,
      title: s.title,
      questionCount: s.questions.length,
      durationMin: Math.round(s.timeLimitSec / 60),
      isListening: s.isListening,
      ...(s.sectionKind ? { sectionKind: s.sectionKind } : {}),
    })),
    subTypes: subTypeEntries,
  });

  console.log(
    `[OK] ${fileName.padEnd(20)} | ${String(pkg.totalQuestions).padStart(3)} Qs | ${String(
      Math.round(pkg.totalDurationSec / 60)
    ).padStart(3)} min | ${pkg.sections.length} sections | ${subTypeEntries.length} sub-types`
  );
}

const manifest = {
  version: 1,
  updatedAt: new Date().toISOString(),
  packages: manifestPackages,
};

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log(`\nGenerated ${packages.length} full exam packages (${globalIds.size} total unique questions) -> public/data/exam-packages/manifest.json`);
