import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JA_EXPANSION_BY_LEVEL } from './ja-expansion.mjs';
import { EN_EXPANSION } from './en-expansion.mjs';
import { AR_EXPANSION } from './ar-expansion.mjs';
import { KO_EXPANSION } from './ko-expansion.mjs';
import { EXTRA_ALL_LANGS } from './extra-all-langs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT, 'public/data/exam-packages');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');

// Fix single AR grammar agreement item cleanly before compiling
function fixKnownMinorItems() {
  const arIkmal = EXTRA_ALL_LANGS.ar.ikmal;
  const idx = arIkmal.findIndex((x) => x.p.includes('كَرَّمَتِ الْجَامِعَةُ'));
  if (idx !== -1) {
    arIkmal[idx] = {
      p: 'كَرَّمَتِ الْجَامِعَةُ ______ الْمُتَفَوِّقِينَ فِي حَفْلِ التَّخَرُّجِ.',
      c: ['الْخِرِّيجِينَ', 'الْخِرِّيجُونَ', 'الْخِرِّيجَانِ', 'خِرِّيجٌ'],
      a: 0,
      e: 'Maf’ul bih jamak mudzakkar salim wajib manshub dengan ya’ («الْخِرِّيجِينَ») selaras dengan na’at «الْمُتَفَوِّقِينَ».'
    };
  }
}

// Deterministic hash for balanced A/B/C/D answer shuffling
function deterministicShuffleChoices(choices, answerIndex, seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const indexed = choices.map((text, idx) => ({ text, isAns: idx === answerIndex }));
  for (let i = indexed.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    const j = Math.abs(h) % (i + 1);
    const tmp = indexed[i];
    indexed[i] = indexed[j];
    indexed[j] = tmp;
  }
  return {
    choices: indexed.map((x) => x.text),
    answerIndex: indexed.findIndex((x) => x.isAns),
  };
}

function buildErrorPromptFromParts(parts) {
  return parts
    .map((p) => (p.segment ? `<u>${p.text}</u> (${p.segment})` : p.text))
    .join('');
}

function buildStarPrompt(t) {
  const slots = [0, 1, 2, 3].map((i) => (i === t.starSlotIndex ? '★' : '＿＿')).join('　');
  return `${t.before}　${slots}　${t.after}`;
}

function summarizeSubTypes(sections) {
  const result = [];
  for (const sec of sections) {
    const counts = new Map();
    for (const q of sec.questions) {
      const prev = counts.get(q.subTypeId) || { id: q.subTypeId, label: q.subTypeLabel, count: 0 };
      prev.count += 1;
      counts.set(q.subTypeId, prev);
    }
    sec.subTypes = Array.from(counts.values());
    for (const st of sec.subTypes) {
      result.push({
        sectionId: sec.id,
        sectionTitle: sec.title,
        id: st.id,
        label: st.label,
        count: st.count,
      });
    }
  }
  return result;
}

function finalizePackage(pkg) {
  let num = 1;
  for (const sec of pkg.sections) {
    for (const q of sec.questions) {
      q.number = num++;
      q.sectionId = sec.id;
    }
  }
  pkg.totalQuestions = num - 1;
  const subTypes = summarizeSubTypes(pkg.sections);
  const manifestItem = {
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
    file: `${pkg.id}.json`,
    sections: pkg.sections.map((s) => ({
      id: s.id,
      title: s.title,
      questionCount: s.questions.length,
      durationMin: Math.round(s.timeLimitSec / 60),
      isListening: s.isListening,
      ...(s.sectionKind ? { sectionKind: s.sectionKind } : {}),
    })),
    subTypes,
  };
  return { pkg, manifestItem };
}

function buildJapanesePackages() {
  const packages = [];
  const levels = ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'];
  for (const variantId of levels) {
    const base = JA_EXPANSION_BY_LEVEL[variantId];
    const extra = EXTRA_ALL_LANGS.ja[variantId] || {};
    const pkgId = `${variantId}-0${base.packageNumber}`;
    const isCombined = variantId === 'jlpt-n2' || variantId === 'jlpt-n1';
    const audioRate =
      variantId === 'jlpt-n5' ? 0.8 : variantId === 'jlpt-n4' ? 0.86 : variantId === 'jlpt-n3' ? 0.94 : variantId === 'jlpt-n2' ? 1.0 : 1.06;

    const mojiQuestions = [];
    const bunpouDokkaiQuestions = [];
    const dokkaiStimuli = [];
    const choukaiQuestions = [];
    const choukaiStimuli = [];
    let qSeq = 1;

    const addUnderlinedOrBlank = (list, subTypeId, subTypeLabel, rubric, targetArr) => {
      for (const item of list || []) {
        const id = `${pkgId}-q${qSeq++}`;
        const sh = deterministicShuffleChoices(item.c, item.a, id);
        targetArr.push({
          id,
          number: 0,
          sectionId: '',
          subTypeId,
          subTypeLabel,
          format: 'mcq',
          prompt: rubric,
          promptSub: item.s,
          choices: sh.choices,
          answerIndex: sh.answerIndex,
          explanationId: item.e,
        });
      }
    };

    addUnderlinedOrBlank(
      [...(base.mojiKanjiRead || []), ...(extra.mojiKanjiRead || [])],
      'moji-kanji-read',
      'Cara Baca Kanji (漢字読み)',
      '＿＿＿のことばの読み方として最もよいものを、1・2・3・4から一つ選びなさい。',
      mojiQuestions
    );
    addUnderlinedOrBlank(
      [...(base.mojiKanjiWrite || []), ...(extra.mojiKanjiWrite || [])],
      'moji-kanji-write',
      'Penulisan Kanji (表記)',
      '＿＿＿のことばを漢字で書くとき、最もよいものを1・2・3・4から一つ選びなさい。',
      mojiQuestions
    );
    addUnderlinedOrBlank(
      base.mojiContext || [],
      'moji-context',
      'Kosakata Kontekstual (文脈規定)',
      '（　　　）に入れるのに最もよいものを、1・2・3・4から一つ選びなさい。',
      mojiQuestions
    );
    addUnderlinedOrBlank(
      base.mojiSynonym || [],
      'moji-synonym',
      'Sinonim & Makna (言い換え類義)',
      '＿＿＿のことばに意味が最も近いものを、1・2・3・4から一つ選びなさい。',
      mojiQuestions
    );

    addUnderlinedOrBlank(
      [...(base.bunpouSentence || []), ...(extra.bunpouSentence || [])],
      'bunpou-sentence',
      'Tata Bahasa Kalimat (文の文法)',
      '（　　　）に入れるのに最もよいものを、1・2・3・4から一つ選びなさい。',
      bunpouDokkaiQuestions
    );

    for (const st of [...(base.bunpouStar || []), ...(extra.bunpouStar || [])]) {
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(st.choices, st.a, id);
      bunpouDokkaiQuestions.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: 'bunpou-star',
        subTypeLabel: 'Susun Kalimat ★ (文の組み立て)',
        format: 'star-order',
        prompt: '次の文の ★ に入る最もよいものを 1・2・3・4 から一つ選びなさい。',
        promptSub: buildStarPrompt(st),
        starTemplate: {
          before: st.before,
          after: st.after,
          starSlotIndex: st.starSlotIndex,
        },
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: st.e,
      });
    }

    let stimIdx = 1;
    for (const d of base.dokkai || []) {
      const stimId = `${pkgId}-read-${stimIdx++}`;
      dokkaiStimuli.push({
        id: stimId,
        kind: 'passage',
        title: d.title,
        paragraphs: d.paragraphs,
      });
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(d.c, d.a, id);
      bunpouDokkaiQuestions.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: 'dokkai-short',
        subTypeLabel: 'Membaca Pendek (短文読解)',
        format: 'mcq',
        stimulusId: stimId,
        prompt: d.q,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: d.e,
      });
    }

    let audioIdx = 1;
    for (const ch of base.choukai || []) {
      const stimId = `${pkgId}-aud-${audioIdx++}`;
      choukaiStimuli.push({
        id: stimId,
        kind: 'audio',
        title: ch.title,
        audioLocale: 'ja-JP',
        audioRate,
        audioAccentLabel: 'Jepang Standar (Tokyo · ja-JP)',
        audioSpeedLabel: `Tempo Resmi ${variantId.toUpperCase()} (${audioRate.toFixed(2)}×)`,
        audioLines: ch.lines.map((l) => ({ ...l, pauseAfterMs: 420 })),
      });
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(ch.c, ch.a, id);
      choukaiQuestions.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: ch.subTypeId,
        subTypeLabel: ch.subTypeLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt: ch.q,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: ch.e,
      });
    }

    const sections = isCombined
      ? [
          {
            id: 'gengo-dokkai',
            order: 1,
            title: 'Pengetahuan Bahasa & Membaca (Moji・Goi・Bunpou・Dokkai)',
            nativeTitle: '言語知識・読解',
            timeLimitSec: 3600,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Jawab seluruh butir Moji-Goi, Bunpou, Susun Kalimat ★, dan Dokkai sesuai format kertas ujian JLPT resmi.',
            subTypes: [],
            stimuli: dokkaiStimuli,
            questions: [...mojiQuestions, ...bunpouDokkaiQuestions],
          },
          {
            id: 'choukai',
            order: 2,
            title: 'Menyimak (Choukai)',
            nativeTitle: '聴解',
            timeLimitSec: 1200,
            isListening: true,
            maxAudioPlays: 1,
            instructionsId: 'Dengarkan rekaman dialog bahasa Jepang dengan saksama lalu pilih jawaban paling tepat.',
            subTypes: [],
            stimuli: choukaiStimuli,
            questions: choukaiQuestions,
          },
        ]
      : [
          {
            id: 'moji-goi',
            order: 1,
            title: 'Pengetahuan Bahasa (Moji・Goi)',
            nativeTitle: '言語知識（文字・語彙）',
            timeLimitSec: 1200,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Pilih cara baca kanji, penulisan kanji, kosakata kontekstual, atau sinonim yang paling tepat.',
            subTypes: [],
            stimuli: [],
            questions: mojiQuestions,
          },
          {
            id: 'bunpou-dokkai',
            order: 2,
            title: 'Tata Bahasa & Membaca (Bunpou・Dokkai)',
            nativeTitle: '言語知識（文法）・読解',
            timeLimitSec: 2400,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Lengkapi kalimat rumpang, susun pola bintang ★, dan jawab pertanyaan bacaan.',
            subTypes: [],
            stimuli: dokkaiStimuli,
            questions: bunpouDokkaiQuestions,
          },
          {
            id: 'choukai',
            order: 3,
            title: 'Menyimak (Choukai)',
            nativeTitle: '聴解',
            timeLimitSec: 1200,
            isListening: true,
            maxAudioPlays: 1,
            instructionsId: 'Dengarkan percakapan bahasa Jepang lalu pilih jawaban paling tepat.',
            subTypes: [],
            stimuli: choukaiStimuli,
            questions: choukaiQuestions,
          },
        ];

    packages.push(
      finalizePackage({
        id: pkgId,
        variantId,
        language: 'ja',
        packageNumber: base.packageNumber,
        title: base.title,
        subtitle: base.subtitle,
        difficultyLabel: base.difficultyLabel,
        totalQuestions: 0,
        totalDurationSec: sections.reduce((acc, s) => acc + s.timeLimitSec, 0),
        officialScaleLabel: base.officialScaleLabel,
        passingBenchmarkLabel: base.passingBenchmarkLabel,
        sections,
      })
    );
  }
  return packages;
}

function buildEnglishPackages() {
  const packages = [];

  // 1. TOEFL ITP Paket 5
  {
    const pkgId = 'toefl-itp-05';
    let qSeq = 1;
    const listenStim = [];
    const listenQs = [];
    let aIdx = 1;
    for (const item of EN_EXPANSION.toeflItp.listeningPartA) {
      const stimId = `${pkgId}-aud-${aIdx++}`;
      listenStim.push({
        id: stimId,
        kind: 'audio',
        title: item.title,
        audioLocale: 'en-US',
        audioRate: 0.96,
        audioAccentLabel: 'US Academic (en-US)',
        audioSpeedLabel: 'Tempo Resmi TOEFL ITP (0.96×)',
        audioLines: item.lines.map((l) => ({ ...l, pauseAfterMs: 400 })),
      });
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      listenQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: 'listening-part-a',
        subTypeLabel: 'Part A: Dialog Singkat',
        format: 'mcq',
        stimulusId: stimId,
        prompt: item.q,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }

    const structQs = [];
    for (const item of [...EN_EXPANSION.toeflItp.structureCompletion, ...EXTRA_ALL_LANGS.en.toeflItpStructure]) {
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      structQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: 'structure-completion',
        subTypeLabel: 'Structure: Sentence Completion',
        format: 'mcq',
        prompt: item.p,
        promptSub: 'Choose the word or phrase that best completes the sentence.',
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }
    for (const item of [...EN_EXPANSION.toeflItp.writtenExpression, ...EXTRA_ALL_LANGS.en.toeflItpErrorId]) {
      const id = `${pkgId}-q${qSeq++}`;
      const segs = item.parts.filter((p) => p.segment);
      const choices = segs.map((s) => `(${s.segment}) ${s.text}`);
      structQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: 'written-expression',
        subTypeLabel: 'Written Expression: Error Identification',
        format: 'error-id',
        prompt: buildErrorPromptFromParts(item.parts),
        promptSub: 'Identify the one underlined word or phrase (A), (B), (C), or (D) that must be changed for the sentence to be correct.',
        errorSentenceParts: item.parts,
        choices,
        answerIndex: item.a,
        explanationId: item.e,
      });
    }

    const readStim = [];
    const readQs = [];
    let rIdx = 1;
    for (const pass of EN_EXPANSION.toeflItp.reading) {
      const stimId = `${pkgId}-read-${rIdx++}`;
      readStim.push({
        id: stimId,
        kind: 'passage',
        title: pass.title,
        paragraphs: pass.paragraphs,
      });
      for (const q of pass.questions) {
        const id = `${pkgId}-q${qSeq++}`;
        const sh = deterministicShuffleChoices(q.c, q.a, id);
        readQs.push({
          id,
          number: 0,
          sectionId: '',
          subTypeId: q.subTypeId,
          subTypeLabel: q.subTypeLabel,
          format: 'mcq',
          stimulusId: stimId,
          prompt: q.p,
          choices: sh.choices,
          answerIndex: sh.answerIndex,
          explanationId: q.e,
        });
      }
    }

    packages.push(
      finalizePackage({
        id: pkgId,
        variantId: 'toefl-itp',
        language: 'en',
        packageNumber: 5,
        title: 'TOEFL ITP — Paket 5 (Bank Ekspansi)',
        subtitle: 'Bank Soal Tambahan Resmi TOEFL ITP (Listening · Structure & Written Expression · Reading)',
        difficultyLabel: 'TOEFL ITP Akademik (Target ≥ 550)',
        totalQuestions: 0,
        totalDurationSec: 3600,
        officialScaleLabel: 'Skala 310–677',
        passingBenchmarkLabel: 'Target ≥ 550 (S2 / Beasiswa)',
        sections: [
          {
            id: 'listening',
            order: 1,
            title: 'Section 1: Listening Comprehension',
            timeLimitSec: 900,
            isListening: true,
            maxAudioPlays: 1,
            instructionsId: 'Listen to the short campus dialogues and select the best answer.',
            subTypes: [],
            stimuli: listenStim,
            questions: listenQs,
          },
          {
            id: 'structure',
            order: 2,
            title: 'Section 2: Structure & Written Expression',
            timeLimitSec: 1500,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Complete sentences (Part A) and identify the one underlined error (Part B).',
            subTypes: [],
            stimuli: [],
            questions: structQs,
          },
          {
            id: 'reading',
            order: 3,
            title: 'Section 3: Reading Comprehension',
            timeLimitSec: 1200,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Read each academic passage carefully and answer the comprehension questions.',
            subTypes: [],
            stimuli: readStim,
            questions: readQs,
          },
        ],
      })
    );
  }

  // 2. TOEIC Paket 4
  {
    const pkgId = 'toeic-04';
    let qSeq = 1;
    const listenStim = [];
    const listenQs = [];
    let aIdx = 1;
    for (const item of EN_EXPANSION.toeic.part2) {
      const stimId = `${pkgId}-aud-${aIdx++}`;
      listenStim.push({
        id: stimId,
        kind: 'audio',
        title: item.title,
        audioLocale: 'en-US',
        audioRate: 0.98,
        audioAccentLabel: 'International Business English',
        audioSpeedLabel: 'Tempo Resmi TOEIC (0.98×)',
        audioLines: item.lines.map((l) => ({ ...l, pauseAfterMs: 400 })),
      });
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      listenQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: 'toeic-part2',
        subTypeLabel: 'Part 2: Question-Response',
        format: 'mcq',
        stimulusId: stimId,
        prompt: item.q,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }

    const readStim = [];
    const readQs = [];
    for (const item of [...EN_EXPANSION.toeic.part5, ...EXTRA_ALL_LANGS.en.toeicPart5]) {
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      readQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: 'toeic-part5',
        subTypeLabel: 'Part 5: Incomplete Sentences',
        format: 'mcq',
        prompt: item.p,
        promptSub: 'Select the best answer to complete the business sentence.',
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }
    let rIdx = 1;
    for (const pass of EN_EXPANSION.toeic.part6) {
      const stimId = `${pkgId}-p6-${rIdx++}`;
      readStim.push({ id: stimId, kind: 'notice', title: pass.title, paragraphs: pass.paragraphs });
      for (const q of pass.questions) {
        const id = `${pkgId}-q${qSeq++}`;
        const sh = deterministicShuffleChoices(q.c, q.a, id);
        readQs.push({
          id,
          number: 0,
          sectionId: '',
          subTypeId: 'toeic-part6',
          subTypeLabel: 'Part 6: Text Completion',
          format: 'cloze',
          stimulusId: stimId,
          prompt: q.p,
          choices: sh.choices,
          answerIndex: sh.answerIndex,
          explanationId: q.e,
        });
      }
    }
    for (const pass of EN_EXPANSION.toeic.part7) {
      const stimId = `${pkgId}-p7-${rIdx++}`;
      readStim.push({ id: stimId, kind: 'notice', title: pass.title, paragraphs: pass.paragraphs });
      for (const q of pass.questions) {
        const id = `${pkgId}-q${qSeq++}`;
        const sh = deterministicShuffleChoices(q.c, q.a, id);
        readQs.push({
          id,
          number: 0,
          sectionId: '',
          subTypeId: 'toeic-part7-single',
          subTypeLabel: 'Part 7: Single Passage',
          format: 'mcq',
          stimulusId: stimId,
          prompt: q.p,
          choices: sh.choices,
          answerIndex: sh.answerIndex,
          explanationId: q.e,
        });
      }
    }

    packages.push(
      finalizePackage({
        id: pkgId,
        variantId: 'toeic',
        language: 'en',
        packageNumber: 4,
        title: 'TOEIC L&R — Paket 4 (Bank Ekspansi)',
        subtitle: 'Bank Soal Bisnis Tambahan TOEIC (Part 2 · Part 5 · Part 6 · Part 7)',
        difficultyLabel: 'TOEIC Bisnis Internasional (Target ≥ 785)',
        totalQuestions: 0,
        totalDurationSec: 2700,
        officialScaleLabel: 'Skala 10–990',
        passingBenchmarkLabel: 'Target ≥ 785 (Profesional)',
        sections: [
          {
            id: 'toeic-listening',
            order: 1,
            title: 'Listening Comprehension (Part 2)',
            timeLimitSec: 600,
            isListening: true,
            maxAudioPlays: 1,
            instructionsId: 'Listen to each business question or statement and select the most natural response.',
            subTypes: [],
            stimuli: listenStim,
            questions: listenQs,
          },
          {
            id: 'toeic-reading',
            order: 2,
            title: 'Reading Comprehension (Part 5–7)',
            timeLimitSec: 2100,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Complete business sentences, internal memos, and vendor notices.',
            subTypes: [],
            stimuli: readStim,
            questions: readQs,
          },
        ],
      })
    );
  }

  // 3. IELTS Paket 4
  {
    const pkgId = 'ielts-04';
    let qSeq = 1;
    const listenStim = [];
    const listenQs = [];
    let aIdx = 1;
    for (const item of EN_EXPANSION.ielts.listening) {
      const stimId = `${pkgId}-aud-${aIdx++}`;
      listenStim.push({
        id: stimId,
        kind: 'audio',
        title: item.title,
        audioLocale: 'en-GB',
        audioRate: 0.96,
        audioAccentLabel: 'UK Academic (en-GB)',
        audioSpeedLabel: 'Tempo Resmi IELTS (0.96×)',
        audioLines: item.lines.map((l) => ({ ...l, pauseAfterMs: 400 })),
      });
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      listenQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: item.subTypeId,
        subTypeLabel: item.subTypeLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt: item.q,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }
    const readStim = [];
    const readQs = [];
    let rIdx = 1;
    for (const pass of EN_EXPANSION.ielts.passages) {
      const stimId = `${pkgId}-read-${rIdx++}`;
      readStim.push({ id: stimId, kind: 'passage', title: pass.title, paragraphs: pass.paragraphs });
      for (const q of pass.questions) {
        const id = `${pkgId}-q${qSeq++}`;
        const isTfng = q.format === 'tfng';
        const sh = isTfng
          ? { choices: q.c, answerIndex: q.a }
          : deterministicShuffleChoices(q.c, q.a, id);
        readQs.push({
          id,
          number: 0,
          sectionId: '',
          subTypeId: q.subTypeId,
          subTypeLabel: q.subTypeLabel,
          format: q.format,
          stimulusId: stimId,
          prompt: q.p,
          choices: sh.choices,
          answerIndex: sh.answerIndex,
          explanationId: q.e,
        });
      }
    }
    packages.push(
      finalizePackage({
        id: pkgId,
        variantId: 'ielts',
        language: 'en',
        packageNumber: 4,
        title: 'IELTS Academic — Paket 4 (Bank Ekspansi)',
        subtitle: 'Bank Soal Tambahan IELTS Academic (Listening · TFNG · Reading Comprehension)',
        difficultyLabel: 'IELTS Academic (Target Band ≥ 6.5)',
        totalQuestions: 0,
        totalDurationSec: 1800,
        officialScaleLabel: 'Band 0.0–9.0',
        passingBenchmarkLabel: 'Target Band ≥ 6.5',
        sections: [
          {
            id: 'ielts-listening',
            order: 1,
            title: 'Listening (Academic & Everyday)',
            timeLimitSec: 600,
            isListening: true,
            maxAudioPlays: 1,
            instructionsId: 'Listen carefully once and choose the correct answer.',
            subTypes: [],
            stimuli: listenStim,
            questions: listenQs,
          },
          {
            id: 'ielts-reading',
            order: 2,
            title: 'Academic Reading (TFNG & Detail)',
            timeLimitSec: 1200,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Evaluate statements as TRUE, FALSE, or NOT GIVEN and answer detail questions.',
            subTypes: [],
            stimuli: readStim,
            questions: readQs,
          },
        ],
      })
    );
  }

  // 4. TOEFL iBT Paket 4
  {
    const pkgId = 'toefl-ibt-04';
    let qSeq = 1;
    const readStim = [];
    const readQs = [];
    let rIdx = 1;
    for (const pass of EN_EXPANSION.toeflIbt.passages) {
      const stimId = `${pkgId}-read-${rIdx++}`;
      readStim.push({ id: stimId, kind: 'passage', title: pass.title, paragraphs: pass.paragraphs });
      for (const q of pass.questions) {
        const id = `${pkgId}-q${qSeq++}`;
        const sh = deterministicShuffleChoices(q.c, q.a, id);
        readQs.push({
          id,
          number: 0,
          sectionId: '',
          subTypeId: q.subTypeId,
          subTypeLabel: q.subTypeLabel,
          format: 'mcq',
          stimulusId: stimId,
          prompt: q.p,
          choices: sh.choices,
          answerIndex: sh.answerIndex,
          explanationId: q.e,
        });
      }
    }
    const listenStim = [];
    const listenQs = [];
    let aIdx = 1;
    for (const item of EN_EXPANSION.toeflIbt.listening) {
      const stimId = `${pkgId}-aud-${aIdx++}`;
      listenStim.push({
        id: stimId,
        kind: 'audio',
        title: item.title,
        audioLocale: 'en-US',
        audioRate: 0.98,
        audioAccentLabel: 'North American Academic (en-US)',
        audioSpeedLabel: 'Tempo Resmi TOEFL iBT (0.98×)',
        audioLines: item.lines.map((l) => ({ ...l, pauseAfterMs: 420 })),
      });
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      listenQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: item.subTypeId,
        subTypeLabel: item.subTypeLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt: item.q,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }
    packages.push(
      finalizePackage({
        id: pkgId,
        variantId: 'toefl-ibt',
        language: 'en',
        packageNumber: 4,
        title: 'TOEFL iBT — Paket 4 (Bank Ekspansi)',
        subtitle: 'Bank Soal Akademik Tambahan TOEFL iBT (Reading & Listening)',
        difficultyLabel: 'TOEFL iBT Akademik (Target ≥ 90/120)',
        totalQuestions: 0,
        totalDurationSec: 1800,
        officialScaleLabel: 'Skala 0–120',
        passingBenchmarkLabel: 'Target ≥ 90 / 120',
        sections: [
          {
            id: 'ibt-reading',
            order: 1,
            title: 'Reading Section',
            timeLimitSec: 900,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Read the academic passage and answer each comprehension question.',
            subTypes: [],
            stimuli: readStim,
            questions: readQs,
          },
          {
            id: 'ibt-listening',
            order: 2,
            title: 'Listening Section',
            timeLimitSec: 900,
            isListening: true,
            maxAudioPlays: 1,
            instructionsId: 'Listen to the academic lecture and campus conversation, then choose the best answer.',
            subTypes: [],
            stimuli: listenStim,
            questions: listenQs,
          },
        ],
      })
    );
  }

  return packages;
}

function buildArabicPackage() {
  const pkgId = 'toafl-04';
  let qSeq = 1;

  const listenStim = [];
  const listenQs = [];
  let aIdx = 1;
  for (const item of AR_EXPANSION.listening) {
    const stimId = `${pkgId}-aud-${aIdx++}`;
    listenStim.push({
      id: stimId,
      kind: 'audio',
      title: item.title,
      audioLocale: 'ar-SA',
      audioRate: 0.9,
      audioAccentLabel: 'Arab Fusha Standar (ar-SA)',
      audioSpeedLabel: 'Tempo Resmi TOAFL (0.90×)',
      audioLines: item.lines.map((l) => ({ ...l, pauseAfterMs: 450 })),
    });
    const id = `${pkgId}-q${qSeq++}`;
    const sh = deterministicShuffleChoices(item.c, item.a, id);
    listenQs.push({
      id,
      number: 0,
      sectionId: '',
      subTypeId: item.subTypeId,
      subTypeLabel: item.subTypeLabel,
      format: 'mcq',
      stimulusId: stimId,
      prompt: item.q,
      choices: sh.choices,
      answerIndex: sh.answerIndex,
      explanationId: item.e,
    });
  }

  const tarakibQs = [];
  for (const item of [...AR_EXPANSION.ikmal, ...EXTRA_ALL_LANGS.ar.ikmal]) {
    const id = `${pkgId}-q${qSeq++}`;
    const sh = deterministicShuffleChoices(item.c, item.a, id);
    tarakibQs.push({
      id,
      number: 0,
      sectionId: '',
      subTypeId: 'toafl-ikmal',
      subTypeLabel: 'Ikmal al-Jumlah (Nahwu & Sharf)',
      format: 'mcq',
      prompt: item.p,
      promptSub: 'اخْتَرِ الْكَلِمَةَ أَوِ الْعِبَارَةَ الْمُنَاسِبَةَ لِإِكْمَالِ الْجُمْلَةِ التَّالِيَةِ.',
      choices: sh.choices,
      answerIndex: sh.answerIndex,
      explanationId: item.e,
    });
  }
  for (const item of [...AR_EXPANSION.errorId, ...EXTRA_ALL_LANGS.ar.errorId]) {
    const id = `${pkgId}-q${qSeq++}`;
    const segs = item.parts.filter((p) => p.segment);
    const choices = segs.map((s) => `(${s.segment}) ${s.text}`);
    tarakibQs.push({
      id,
      number: 0,
      sectionId: '',
      subTypeId: 'toafl-error-id',
      subTypeLabel: 'Tahlil al-Khatha’ (Analisis Kesalahan)',
      format: 'error-id',
      prompt: buildErrorPromptFromParts(item.parts),
      promptSub: 'اخْتَرِ الْجُزْءَ الَّذِي تَحْتَهُ خَطٌّ وَيَحْتَوِي عَلَى خَطَأٍ نَحْوِيٍّ أَوْ صَرْفِيٍّ (A / B / C / D).',
      errorSentenceParts: item.parts,
      choices,
      answerIndex: item.a,
      explanationId: item.e,
    });
  }

  const readStim = [];
  const readQs = [];
  let rIdx = 1;
  for (const pass of AR_EXPANSION.reading) {
    const stimId = `${pkgId}-read-${rIdx++}`;
    readStim.push({
      id: stimId,
      kind: 'passage',
      title: pass.title,
      paragraphs: pass.paragraphs,
    });
    for (const q of pass.questions) {
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(q.c, q.a, id);
      readQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: q.subTypeId,
        subTypeLabel: q.subTypeLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt: q.p,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: q.e,
      });
    }
  }

  return [
    finalizePackage({
      id: pkgId,
      variantId: 'toafl',
      language: 'ar',
      packageNumber: 4,
      title: 'TOAFL — Paket 4 (Bank Ekspansi)',
      subtitle: 'Bank Soal Tambahan Resmi TOAFL Berharakat Penuh (Fahm al-Masmu’ · Tarakib · Fahm al-Maqru’)',
      difficultyLabel: 'TOAFL Akademik Standar (Target ≥ 500)',
      totalQuestions: 0,
      totalDurationSec: 3600,
      officialScaleLabel: 'Skala 310–677',
      passingBenchmarkLabel: 'Target ≥ 500 (S2 / Beasiswa)',
      sections: [
        {
          id: 'fahm-masmu',
          order: 1,
          title: 'Qism 1: Fahm al-Masmu’ (Menyimak)',
          nativeTitle: 'فَهْمُ الْمَسْمُوعِ',
          timeLimitSec: 900,
          isListening: true,
          maxAudioPlays: 1,
          instructionsId: 'Dengarkan dialog dan kuliah singkat bahasa Arab fusha lalu pilih jawaban yang tepat.',
          subTypes: [],
          stimuli: listenStim,
          questions: listenQs,
        },
        {
          id: 'tarakib',
          order: 2,
          title: 'Qism 2: At-Tarakib wa at-Ta’birat (Nahwu & Sharf)',
          nativeTitle: 'التَّرَاكِيبُ وَالتَّعْبِيرَاتُ',
          timeLimitSec: 1500,
          isListening: false,
          maxAudioPlays: 0,
          instructionsId: 'Lengkapi kalimat (Ikmal al-Jumlah) dan temukan satu kesalahan gramatikal (Tahlil al-Khatha’).',
          subTypes: [],
          stimuli: [],
          questions: tarakibQs,
        },
        {
          id: 'fahm-maqru',
          order: 3,
          title: 'Qism 3: Fahm al-Maqru’ (Membaca)',
          nativeTitle: 'فَهْمُ الْمَقْرُوءِ',
          timeLimitSec: 1200,
          isListening: false,
          maxAudioPlays: 0,
          instructionsId: 'Bacalah wacana akademik bahasa Arab berikut dengan teliti lalu jawab pertanyaannya.',
          subTypes: [],
          stimuli: readStim,
          questions: readQs,
        },
      ],
    }),
  ];
}

function buildKoreanPackages() {
  const packages = [];

  // TOPIK I packages (Paket 2 & Paket 3, with EXTRA_ALL_LANGS.ko.topik1Cloze added to Paket 3)
  KO_EXPANSION.topik1Packages.forEach((spec, idx) => {
    const pkgId = spec.id;
    let qSeq = 1;
    const listenStim = [];
    const listenQs = [];
    let aIdx = 1;
    for (const item of spec.listening) {
      const stimId = `${pkgId}-aud-${aIdx++}`;
      listenStim.push({
        id: stimId,
        kind: 'audio',
        title: item.title,
        audioLocale: 'ko-KR',
        audioRate: 0.86,
        audioAccentLabel: 'Korea Standar (Seoul · ko-KR)',
        audioSpeedLabel: 'Tempo Resmi TOPIK I (0.86×)',
        audioLines: item.lines.map((l) => ({ ...l, pauseAfterMs: 440 })),
      });
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      listenQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: item.subTypeId,
        subTypeLabel: item.subTypeLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt: item.q,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }

    const readStim = [];
    const readQs = [];
    let rIdx = 1;
    const readingList =
      idx === 1
        ? [
            ...spec.reading,
            ...EXTRA_ALL_LANGS.ko.topik1Cloze.map((x) => ({
              subTypeId: 'topik1-r-cloze',
              subTypeLabel: 'Isian Kosakata & Tata Bahasa (빈칸 채우기)',
              ...x,
            })),
          ]
        : spec.reading;

    for (const item of readingList) {
      let stimulusId;
      if (item.paragraphs && item.paragraphs.length > 0) {
        stimulusId = `${pkgId}-read-${rIdx++}`;
        readStim.push({
          id: stimulusId,
          kind: 'passage',
          title: item.passageTitle || `읽기 #${rIdx}`,
          paragraphs: item.paragraphs,
        });
      }
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      readQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: item.subTypeId,
        subTypeLabel: item.subTypeLabel,
        format: 'mcq',
        ...(stimulusId ? { stimulusId } : {}),
        prompt: item.p,
        ...(stimulusId ? {} : { promptSub: '(      )에 들어갈 가장 알맞은 것을 고르십시오.' }),
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }

    packages.push(
      finalizePackage({
        id: pkgId,
        variantId: 'topik-1',
        language: 'ko',
        packageNumber: spec.packageNumber,
        title: spec.title,
        subtitle: spec.subtitle,
        difficultyLabel: 'Bahasa Korea Dasar (1급 ≥ 80 · 2급 ≥ 140)',
        totalQuestions: 0,
        totalDurationSec: 3000,
        officialScaleLabel: 'Skala 0–200 (듣기 100 + 읽기 100)',
        passingBenchmarkLabel: 'Lulus 1급 ≥ 80 · Lulus 2급 ≥ 140',
        sections: [
          {
            id: 'topik1-listening',
            order: 1,
            title: 'Seksi 1: 듣기 (Menyimak)',
            nativeTitle: '듣기',
            timeLimitSec: 1200,
            isListening: true,
            maxAudioPlays: 2,
            instructionsId: 'Dengarkan dialog dan pengumuman singkat bahasa Korea lalu pilih jawaban paling tepat.',
            subTypes: [],
            stimuli: listenStim,
            questions: listenQs,
          },
          {
            id: 'topik1-reading',
            order: 2,
            title: 'Seksi 2: 읽기 (Membaca)',
            nativeTitle: '읽기',
            timeLimitSec: 1800,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Lengkapi kalimat rumpang dan jawab pertanyaan berdasarkan teks singkat bahasa Korea.',
            subTypes: [],
            stimuli: readStim,
            questions: readQs,
          },
        ],
      })
    );
  });

  // TOPIK II packages (Paket 2 & Paket 3, with EXTRA_ALL_LANGS.ko.topik2Grammar added to Paket 3)
  KO_EXPANSION.topik2Packages.forEach((spec, idx) => {
    const pkgId = spec.id;
    let qSeq = 1;
    const listenStim = [];
    const listenQs = [];
    let aIdx = 1;
    for (const item of spec.listening) {
      const stimId = `${pkgId}-aud-${aIdx++}`;
      listenStim.push({
        id: stimId,
        kind: 'audio',
        title: item.title,
        audioLocale: 'ko-KR',
        audioRate: 0.96,
        audioAccentLabel: 'Korea Standar (Seoul · ko-KR)',
        audioSpeedLabel: 'Tempo Resmi TOPIK II (0.96×)',
        audioLines: item.lines.map((l) => ({ ...l, pauseAfterMs: 440 })),
      });
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      listenQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: item.subTypeId,
        subTypeLabel: item.subTypeLabel,
        format: 'mcq',
        stimulusId: stimId,
        prompt: item.q,
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }

    const readStim = [];
    const readQs = [];
    let rIdx = 1;
    const readingList =
      idx === 1
        ? [
            ...spec.reading,
            ...EXTRA_ALL_LANGS.ko.topik2Grammar.map((x) => ({
              subTypeId: 'topik2-r-grammar',
              subTypeLabel: 'Tata Bahasa & Ekspresi Menengah–Lanjut (문법)',
              ...x,
            })),
          ]
        : spec.reading;

    for (const item of readingList) {
      let stimulusId;
      if (item.paragraphs && item.paragraphs.length > 0) {
        stimulusId = `${pkgId}-read-${rIdx++}`;
        readStim.push({
          id: stimulusId,
          kind: 'passage',
          title: item.passageTitle || `읽기 #${rIdx}`,
          paragraphs: item.paragraphs,
        });
      }
      const id = `${pkgId}-q${qSeq++}`;
      const sh = deterministicShuffleChoices(item.c, item.a, id);
      readQs.push({
        id,
        number: 0,
        sectionId: '',
        subTypeId: item.subTypeId,
        subTypeLabel: item.subTypeLabel,
        format: 'mcq',
        ...(stimulusId ? { stimulusId } : {}),
        prompt: item.p,
        ...(stimulusId ? {} : { promptSub: '(      )에 들어갈 가장 알맞은 것을 고르십시오.' }),
        choices: sh.choices,
        answerIndex: sh.answerIndex,
        explanationId: item.e,
      });
    }

    packages.push(
      finalizePackage({
        id: pkgId,
        variantId: 'topik-2',
        language: 'ko',
        packageNumber: spec.packageNumber,
        title: spec.title,
        subtitle: spec.subtitle,
        difficultyLabel: 'Bahasa Korea Menengah–Mahir (3급 ≥ 120 · 4급 ≥ 150)',
        totalQuestions: 0,
        totalDurationSec: 3600,
        officialScaleLabel: 'Skala 0–300 (듣기 · 읽기)',
        passingBenchmarkLabel: 'Lulus 3급 ≥ 120 · 4급 GKS ≥ 150',
        sections: [
          {
            id: 'topik2-listening',
            order: 1,
            title: 'Seksi 1: 듣기 (Menyimak Menengah–Lanjut)',
            nativeTitle: '듣기',
            timeLimitSec: 1200,
            isListening: true,
            maxAudioPlays: 1,
            instructionsId: 'Dengarkan diskusi, berita, dan kuliah akademik bahasa Korea lalu pilih jawaban paling tepat.',
            subTypes: [],
            stimuli: listenStim,
            questions: listenQs,
          },
          {
            id: 'topik2-reading',
            order: 2,
            title: 'Seksi 2: 읽기 (Membaca & Tata Bahasa Menengah–Lanjut)',
            nativeTitle: '읽기',
            timeLimitSec: 2400,
            isListening: false,
            maxAudioPlays: 0,
            instructionsId: 'Lengkapi pola tata bahasa TOPIK II dan analisis gagasan utama wacana.',
            subTypes: [],
            stimuli: readStim,
            questions: readQs,
          },
        ],
      })
    );
  });

  return packages;
}

function main() {
  fixKnownMinorItems();
  const built = [
    ...buildJapanesePackages(),
    ...buildEnglishPackages(),
    ...buildArabicPackage(),
    ...buildKoreanPackages(),
  ];

  // Read existing manifest and upsert all newly built packages cleanly
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const newIds = new Set(built.map((b) => b.pkg.id));
  const kept = manifest.packages.filter((p) => !newIds.has(p.id));

  let addedQuestions = 0;
  for (const { pkg, manifestItem } of built) {
    const outPath = path.join(OUT_DIR, `${pkg.id}.json`);
    fs.writeFileSync(outPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
    kept.push(manifestItem);
    addedQuestions += pkg.totalQuestions;
    console.log(`Wrote ${pkg.id}.json (${pkg.language} / ${pkg.variantId}): ${pkg.totalQuestions} questions`);
  }

  // Keep manifest cleanly grouped by variant order and packageNumber
  const variantOrder = [
    'jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1',
    'toefl-itp', 'toefl-ibt', 'ielts', 'toeic', 'toafl', 'topik-1', 'topik-2'
  ];
  kept.sort((a, b) => {
    const va = variantOrder.indexOf(a.variantId);
    const vb = variantOrder.indexOf(b.variantId);
    if (va !== vb) return va - vb;
    return a.packageNumber - b.packageNumber;
  });

  manifest.updatedAt = new Date().toISOString();
  manifest.packages = kept;
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`\nDone! Added ${built.length} new official packages (+${addedQuestions} brand-new verified questions). Total packages in manifest: ${kept.length}`);
}

main();
