import type { CurriculumDataset } from '../data/curriculum';
import { isProductiveQuestion } from '../data/examPackageLoader';
import type {
  ExamPackageQuestion,
  ExamStimulus,
  ExamVariantId,
  FullExamPackage,
} from '../types/examPackage';
import type {
  EnglishAccent,
  LangGrammarItem,
  LangVocabItem,
  SupportedLanguageId,
} from '../types/language';
import { translatePartOfSpeech, translateSync } from './idTranslator';

export interface DiagnosticQuestionItem {
  id: string;
  packageId: string;
  packageTitle: string;
  sectionId: string;
  sectionTitle: string;
  isListening: boolean;
  question: ExamPackageQuestion;
  stimulus?: ExamStimulus;
}

export interface ContextualClozeItem {
  id: string;
  language: SupportedLanguageId;
  sourceLabel: string;
  targetTerm: string;
  readingOrPhonetic?: string;
  partOfSpeechLabel: string;
  promptWithBlank: string;
  fullSentence: string;
  translationId: string;
  contextHint: string;
  choices: string[];
  correctIndex: number;
  audioText: string;
  audioLang: string;
  explanationId: string;
  aiDeepDivePrompt: string;
}

export type ExamTrapCategoryId =
  | 'all'
  | 'wrong-queue'
  | 'star-order'
  | 'error-id'
  | 'tfng'
  | 'context-distractor';

export interface ExamTrapQuestionItem {
  id: string;
  packageId: string;
  packageTitle: string;
  sectionId: string;
  sectionTitle: string;
  isListening: boolean;
  isFromWrongQueue: boolean;
  trapCategory: Exclude<ExamTrapCategoryId, 'all'>;
  trapCategoryLabel: string;
  trapMechanismId: string;
  contrastChecklist: string[];
  question: ExamPackageQuestion;
  stimulus?: ExamStimulus;
  aiDeepDivePrompt: string;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function stripArabicHarakat(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replace a target Arabic word inside a sentence even if harakat differs between vocab entry & sentence.
 */
function blankArabicWordInSentence(sentence: string, term: string): { blanked: string; matched: string } | null {
  const cleanTerm = term.trim();
  if (!cleanTerm) return null;
  if (sentence.includes(cleanTerm)) {
    return {
      blanked: sentence.replace(cleanTerm, '________'),
      matched: cleanTerm,
    };
  }
  const strippedTarget = stripArabicHarakat(cleanTerm);
  if (strippedTarget.length < 2) return null;

  const tokens = sentence.split(/(\s+)/);
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (!token.trim()) continue;
    const strippedToken = stripArabicHarakat(token).replace(/[،.؟!:"'()«»؛]/g, '');
    if (
      strippedToken === strippedTarget ||
      (strippedTarget.length >= 3 &&
        (strippedToken === `ال${strippedTarget}` ||
          strippedToken === `و${strippedTarget}` ||
          strippedToken === `ب${strippedTarget}` ||
          strippedToken === `ل${strippedTarget}`))
    ) {
      const punctMatch = token.match(/^([«"'(]*)(.*?)([،.؟!:"'()»؛]*)$/);
      const prefix = punctMatch?.[1] ?? '';
      const core = punctMatch?.[2] ?? token;
      const suffix = punctMatch?.[3] ?? '';
      tokens[i] = `${prefix}________${suffix}`;
      return {
        blanked: tokens.join(''),
        matched: core,
      };
    }
  }
  return null;
}

/**
 * Build a 12-question stratified Quick Diagnostic across all objective sections of a variant.
 * Runs 100% offline directly from official exam packages.
 */
export function buildQuickDiagnosticQuiz(
  variantId: ExamVariantId,
  packages: FullExamPackage[],
  wrongQuestionIds: string[] = [],
  totalCount = 12
): DiagnosticQuestionItem[] {
  const wrongSet = new Set(wrongQuestionIds);
  const bySection = new Map<string, { sectionTitle: string; order: number; items: DiagnosticQuestionItem[] }>();

  for (const pkg of packages) {
    if (pkg.variantId !== variantId) continue;
    for (const sec of pkg.sections) {
      if (sec.sectionKind === 'writing' || sec.sectionKind === 'speaking') continue;
      const stimulusMap = new Map<string, ExamStimulus>();
      for (const st of sec.stimuli ?? []) {
        stimulusMap.set(st.id, st);
      }

      const bucket = bySection.get(sec.id) ?? {
        sectionTitle: sec.title,
        order: sec.order,
        items: [],
      };

      for (const q of sec.questions) {
        if (isProductiveQuestion(q)) continue;
        if (!q.choices || q.choices.length < 2) continue;
        bucket.items.push({
          id: q.id,
          packageId: pkg.id,
          packageTitle: pkg.title,
          sectionId: sec.id,
          sectionTitle: sec.title,
          isListening: sec.isListening,
          question: q,
          stimulus: q.stimulusId ? stimulusMap.get(q.stimulusId) : undefined,
        });
      }
      if (bucket.items.length > 0) {
        bySection.set(sec.id, bucket);
      }
    }
  }

  const orderedSections = Array.from(bySection.values()).sort((a, b) => a.order - b.order);
  if (orderedSections.length === 0) return [];

  const baseQuota = Math.max(1, Math.floor(totalCount / orderedSections.length));
  let remainder = Math.max(0, totalCount - baseQuota * orderedSections.length);
  const selected: DiagnosticQuestionItem[] = [];
  const usedIds = new Set<string>();

  for (const sec of orderedSections) {
    const quota = baseQuota + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;

    // Group by subTypeId to maximize sub-type diversity
    const bySubType = new Map<string, DiagnosticQuestionItem[]>();
    for (const item of shuffleArray(sec.items)) {
      const list = bySubType.get(item.question.subTypeId) ?? [];
      list.push(item);
      bySubType.set(item.question.subTypeId, list);
    }

    // Slightly prioritize unseen or non-duplicate stimuli
    const subTypeKeys = shuffleArray(Array.from(bySubType.keys()));
    const picked: DiagnosticQuestionItem[] = [];
    const usedStimuli = new Set<string>();

    let round = 0;
    while (picked.length < quota && round < 8) {
      let addedThisRound = false;
      for (const key of subTypeKeys) {
        if (picked.length >= quota) break;
        const pool = bySubType.get(key) ?? [];
        const candidateIdx = pool.findIndex((c) => {
          if (usedIds.has(c.id)) return false;
          if (round === 0 && c.stimulus && usedStimuli.has(c.stimulus.id)) return false;
          return true;
        });
        if (candidateIdx >= 0) {
          const [chosen] = pool.splice(candidateIdx, 1);
          usedIds.add(chosen.id);
          if (chosen.stimulus) usedStimuli.add(chosen.stimulus.id);
          picked.push(chosen);
          addedThisRound = true;
        }
      }
      if (!addedThisRound) break;
      round += 1;
    }

    // Prioritize items not yet mastered if any extra slots remain
    if (picked.length < quota) {
      const fallbackPool = shuffleArray(sec.items).sort((a, b) => {
        const aw = wrongSet.has(a.id) ? 0 : 1;
        const bw = wrongSet.has(b.id) ? 0 : 1;
        return aw - bw;
      });
      for (const item of fallbackPool) {
        if (picked.length >= quota) break;
        if (usedIds.has(item.id)) continue;
        usedIds.add(item.id);
        picked.push(item);
      }
    }

    selected.push(...picked);
  }

  return selected.slice(0, totalCount);
}

/**
 * Build 100% offline Contextual Cloze (Lengkapi Kalimat) items for JA, EN, or AR.
 */
export function buildContextualClozeItems(params: {
  language: SupportedLanguageId;
  variantId: ExamVariantId;
  dataset: CurriculumDataset;
  enVocab: LangVocabItem[];
  enGrammar: LangGrammarItem[];
  arVocab: LangVocabItem[];
  arGrammar: LangGrammarItem[];
  koVocab?: LangVocabItem[];
  koGrammar?: LangGrammarItem[];
  packages: FullExamPackage[];
  englishAccent?: EnglishAccent;
  count?: number;
}): ContextualClozeItem[] {
  const {
    language,
    variantId,
    dataset,
    enVocab,
    enGrammar,
    arVocab,
    arGrammar,
    koVocab = [],
    koGrammar = [],
    packages,
    englishAccent = 'en-US',
    count = 10,
  } = params;

  const built: ContextualClozeItem[] = [];

  if (language === 'ja') {
    const targetJlptNum =
      variantId === 'jlpt-n5'
        ? 5
        : variantId === 'jlpt-n4'
          ? 4
          : variantId === 'jlpt-n3'
            ? 3
            : variantId === 'jlpt-n2'
              ? 2
              : variantId === 'jlpt-n1'
                ? 1
                : 5;

    const allWithSentences = dataset.items.filter(
      (it) => it.type === 'vocabulary' && Array.isArray(it.contextSentences) && it.contextSentences.length > 0
    );
    const exactLevelItems = allWithSentences.filter((it) => it.jlpt === targetJlptNum);
    const nearbyLevelItems = allWithSentences.filter(
      (it) => it.jlpt !== targetJlptNum && it.jlpt !== undefined && Math.abs(it.jlpt - targetJlptNum) <= 1
    );
    const otherLevelItems = allWithSentences.filter(
      (it) => it.jlpt === undefined || Math.abs(it.jlpt - targetJlptNum) > 1
    );

    const vocabItems = [
      ...shuffleArray(exactLevelItems),
      ...shuffleArray(nearbyLevelItems),
      ...shuffleArray(otherLevelItems),
    ];

    const sameJlptVocabPool = dataset.items.filter(
      (it) => it.type === 'vocabulary' && it.jlpt === targetJlptNum && it.characters.trim().length > 0
    );
    const allVocabPool =
      sameJlptVocabPool.length >= 20
        ? sameJlptVocabPool
        : dataset.items.filter((it) => it.type === 'vocabulary' && it.characters.trim().length > 0);

    for (const item of vocabItems) {
      if (built.length >= count) break;
      const term = item.characters.trim();
      if (!term) continue;

      // Pick a context sentence that explicitly contains the target vocabulary term
      const matchingSentence = item.contextSentences?.find((s) => s.jp && s.jp.includes(term));
      if (!matchingSentence) continue;

      const meaningId = translateSync(item.primaryMeaning);
      const posLabel = translatePartOfSpeech(item.partOfSpeech ?? 'noun');
      const promptWithBlank = matchingSentence.jp.replace(term, '（　　　）');

      // Choose 3 smart distractors from same JLPT level and part of speech
      const samePosPool = allVocabPool.filter(
        (cand) =>
          cand.id !== item.id &&
          cand.characters.trim() !== term &&
          Math.abs(cand.characters.length - term.length) <= 2 &&
          (cand.partOfSpeech === item.partOfSpeech || cand.jlpt === item.jlpt)
      );
      const fallbackPool = allVocabPool.filter(
        (cand) => cand.id !== item.id && cand.characters.trim() !== term
      );
      const distractorSource = samePosPool.length >= 3 ? samePosPool : fallbackPool;
      const distractors = shuffleArray(distractorSource)
        .map((d) => d.characters.trim())
        .filter((v, idx, arr) => arr.indexOf(v) === idx)
        .slice(0, 3);

      if (distractors.length < 3) continue;

      const rawChoices = shuffleArray([term, ...distractors]);
      const correctIndex = rawChoices.indexOf(term);
      const primaryReading = item.readings?.[0] ?? '';
      const jlptTag = item.jlpt ? `JLPT N${item.jlpt}` : `Level ${item.level}`;

      built.push({
        id: `cloze-ja-${item.id}`,
        language: 'ja',
        sourceLabel: `${jlptTag} · Level ${item.level} · ${posLabel}`,
        targetTerm: term,
        readingOrPhonetic: primaryReading,
        partOfSpeechLabel: posLabel,
        promptWithBlank,
        fullSentence: matchingSentence.jp,
        translationId: translateSync(matchingSentence.en) || meaningId,
        contextHint: `Jenis kata: ${posLabel} · Petunjuk makna: "${meaningId}"`,
        choices: rawChoices,
        correctIndex,
        audioText: matchingSentence.jp,
        audioLang: 'ja-JP',
        explanationId: `"${term}"${primaryReading ? ` (${primaryReading})` : ''} bermakna "${meaningId}" dan paling tepat melengkapi konteks kalimat tersebut.`,
        aiDeepDivePrompt: `Saya baru berlatih soal Lengkapi Kalimat Bahasa Jepang: "${promptWithBlank}" dengan jawaban benar "${term}" (${primaryReading} = ${meaningId}). Tolong jelaskan nuansa pemakaian kata "${term}" dalam kalimat ini, mengapa pilihan lain (${distractors.join(', ')}) tidak cocok secara konteks, dan berikan 2 contoh kalimat JLPT singkat lainnya.`,
      });
    }
  } else if (language === 'en') {
    const trackKey = variantId; // 'toefl-itp' | 'toefl-ibt' | 'ielts' | 'toeic'
    const prioritizedVocab = [
      ...shuffleArray(enVocab.filter((v) => v.tracks.includes(trackKey))),
      ...shuffleArray(enVocab.filter((v) => !v.tracks.includes(trackKey))),
    ];

    for (const item of prioritizedVocab) {
      if (built.length >= Math.ceil(count * 0.7)) break;
      const sentence = item.exampleSentence?.trim();
      const term = item.term?.trim();
      if (!sentence || !term) continue;

      const exactRegex = new RegExp(`\\b${escapeRegExp(term)}\\w*\\b`, 'i');
      const match = sentence.match(exactRegex);
      if (!match) continue;

      const matchedWord = match[0];
      const promptWithBlank = sentence.replace(exactRegex, '________');

      const samePos = enVocab.filter(
        (cand) =>
          cand.id !== item.id &&
          cand.term.toLowerCase() !== term.toLowerCase() &&
          cand.partOfSpeech.toLowerCase() === item.partOfSpeech.toLowerCase()
      );
      const fallback = enVocab.filter(
        (cand) => cand.id !== item.id && cand.term.toLowerCase() !== term.toLowerCase()
      );
      const distractors = shuffleArray(samePos.length >= 3 ? samePos : fallback)
        .map((d) => d.term)
        .filter((v, idx, arr) => arr.indexOf(v) === idx)
        .slice(0, 3);

      if (distractors.length < 3) continue;
      const rawChoices = shuffleArray([matchedWord, ...distractors]);
      const correctIndex = rawChoices.indexOf(matchedWord);

      built.push({
        id: `cloze-en-${item.id}`,
        language: 'en',
        sourceLabel: `${item.category} · ${item.partOfSpeech}`,
        targetTerm: matchedWord,
        readingOrPhonetic: item.phonetic,
        partOfSpeechLabel: item.partOfSpeech,
        promptWithBlank,
        fullSentence: sentence,
        translationId: item.exampleTranslationId || item.meaningId,
        contextHint: `${item.partOfSpeech} · Petunjuk makna: "${item.meaningId}"`,
        choices: rawChoices,
        correctIndex,
        audioText: sentence,
        audioLang: englishAccent,
        explanationId: `"${matchedWord}" (${item.meaningId}) sesuai dengan struktur dan makna kalimat. ${item.definition ? `Catatan: ${item.definition}` : ''}`,
        aiDeepDivePrompt: `Saya baru mengerjakan soal Lengkapi Kalimat Bahasa Inggris (${variantId.toUpperCase()}): "${promptWithBlank}" dengan jawaban "${matchedWord}" (${item.meaningId}). Jelaskan kolokasi, nuansa makna, dan mengapa pengecoh (${distractors.join(', ')}) kurang tepat dalam konteks kalimat ujian ini.`,
      });
    }

    // Add grammar cloze items from enGrammar
    const grammarClozePool = shuffleArray(
      enGrammar.filter((g) => g.quiz && g.quiz.choices.length >= 4 && g.quiz.sentence)
    );
    for (const g of grammarClozePool) {
      if (built.length >= count) break;
      const correctChoice = g.quiz.choices[g.quiz.correctIndex] ?? '';
      const filled = g.quiz.sentence.replace(/_{3,}/g, correctChoice);
      built.push({
        id: `cloze-eng-${g.id}`,
        language: 'en',
        sourceLabel: `Tata Bahasa · ${g.title}`,
        targetTerm: correctChoice,
        partOfSpeechLabel: g.category,
        promptWithBlank: g.quiz.sentence,
        fullSentence: filled,
        translationId: g.examples?.[0]?.translationId || g.explanationId,
        contextHint: `Pola: ${g.formula} · Tips: ${g.keyTip}`,
        choices: g.quiz.choices,
        correctIndex: g.quiz.correctIndex,
        audioText: filled,
        audioLang: englishAccent,
        explanationId: g.quiz.explanationId || g.explanationId,
        aiDeepDivePrompt: `Saya baru mengerjakan latihan struktur Bahasa Inggris tentang "${g.title}": "${g.quiz.sentence}" dengan jawaban "${correctChoice}". Tolong bedah pola tata bahasanya dan berikan 2 contoh jebakan ujian yang mirip.`,
      });
    }
  } else if (language === 'ar') {
    const shuffledArVocab = shuffleArray(arVocab);
    for (const item of shuffledArVocab) {
      if (built.length >= Math.ceil(count * 0.7)) break;
      const sentence = item.exampleSentence?.trim();
      const term = item.term?.trim();
      if (!sentence || !term) continue;

      const blankRes = blankArabicWordInSentence(sentence, term);
      if (!blankRes) continue;

      const samePos = arVocab.filter(
        (cand) =>
          cand.id !== item.id &&
          cand.term !== term &&
          cand.partOfSpeech === item.partOfSpeech
      );
      const fallback = arVocab.filter((cand) => cand.id !== item.id && cand.term !== term);
      const distractors = shuffleArray(samePos.length >= 3 ? samePos : fallback)
        .map((d) => d.term)
        .filter((v, idx, arr) => arr.indexOf(v) === idx)
        .slice(0, 3);

      if (distractors.length < 3) continue;
      const rawChoices = shuffleArray([blankRes.matched, ...distractors]);
      const correctIndex = rawChoices.indexOf(blankRes.matched);

      built.push({
        id: `cloze-ar-${item.id}`,
        language: 'ar',
        sourceLabel: `Mufradat · ${item.category}`,
        targetTerm: blankRes.matched,
        readingOrPhonetic: item.phonetic,
        partOfSpeechLabel: item.partOfSpeech,
        promptWithBlank: blankRes.blanked,
        fullSentence: sentence,
        translationId: item.exampleTranslationId || item.meaningId,
        contextHint: `${item.partOfSpeech}${item.root ? ` · Akar kata: ${item.root}` : ''} · Makna: "${item.meaningId}"`,
        choices: rawChoices,
        correctIndex,
        audioText: sentence,
        audioLang: 'ar-SA',
        explanationId: `"${blankRes.matched}" (${item.phonetic} — ${item.meaningId}) tepat mengisi struktur dan makna kalimat Fusha tersebut.`,
        aiDeepDivePrompt: `Saya baru berlatih Lengkapi Kalimat Bahasa Arab (TOAFL): "${blankRes.blanked}" dengan jawaban "${blankRes.matched}" (${item.meaningId}). Jelaskan i'rab singkat, konteks pemakaiannya, dan mengapa pilihan lain (${distractors.join('، ')}) kurang tepat.`,
      });
    }

    const arGrammarPool = shuffleArray(
      arGrammar.filter((g) => g.quiz && g.quiz.choices.length >= 4 && g.quiz.sentence)
    );
    for (const g of arGrammarPool) {
      if (built.length >= count) break;
      const correctChoice = g.quiz.choices[g.quiz.correctIndex] ?? '';
      const filled = g.quiz.sentence.replace(/_{3,}/g, correctChoice);
      built.push({
        id: `cloze-arg-${g.id}`,
        language: 'ar',
        sourceLabel: `Qawaid · ${g.title}`,
        targetTerm: correctChoice,
        partOfSpeechLabel: g.category,
        promptWithBlank: g.quiz.sentence,
        fullSentence: filled,
        translationId: g.examples?.[0]?.translationId || g.explanationId,
        contextHint: `Kaidah: ${g.formula} · Tips: ${g.keyTip}`,
        choices: g.quiz.choices,
        correctIndex: g.quiz.correctIndex,
        audioText: filled,
        audioLang: 'ar-SA',
        explanationId: g.quiz.explanationId || g.explanationId,
        aiDeepDivePrompt: `Saya baru berlatih Qawaid Bahasa Arab (TOAFL) tentang "${g.title}": "${g.quiz.sentence}" dengan jawaban "${correctChoice}". Jelaskan kaidah nahwu/sharf yang berlaku di kalimat ini.`,
      });
    }
  } else if (language === 'ko') {
    const trackKey = variantId;
    const prioritizedKoVocab = [
      ...shuffleArray(koVocab.filter((v) => v.tracks.includes(trackKey))),
      ...shuffleArray(koVocab.filter((v) => !v.tracks.includes(trackKey))),
    ];

    for (const item of prioritizedKoVocab) {
      if (built.length >= Math.ceil(count * 0.7)) break;
      const sentence = item.exampleSentence?.trim();
      const term = item.term?.trim();
      if (!sentence || !term) continue;

      const stem = term.endsWith('다') && term.length > 2 ? term.slice(0, -1) : term;
      if (!sentence.includes(stem)) continue;

      const promptWithBlank = sentence.includes(term)
        ? sentence.replace(term, '(        )')
        : sentence.replace(stem, '(        )');

      const samePos = koVocab.filter(
        (cand) => cand.id !== item.id && cand.term !== term && cand.partOfSpeech === item.partOfSpeech
      );
      const fallback = koVocab.filter((cand) => cand.id !== item.id && cand.term !== term);
      const distractors = shuffleArray(samePos.length >= 3 ? samePos : fallback)
        .map((d) => d.term)
        .filter((v, idx, arr) => arr.indexOf(v) === idx)
        .slice(0, 3);

      if (distractors.length < 3) continue;
      const rawChoices = shuffleArray([term, ...distractors]);
      const correctIndex = rawChoices.indexOf(term);

      built.push({
        id: `cloze-ko-${item.id}`,
        language: 'ko',
        sourceLabel: `어휘 TOPIK · ${item.category}`,
        targetTerm: term,
        readingOrPhonetic: item.phonetic,
        partOfSpeechLabel: item.partOfSpeech,
        promptWithBlank,
        fullSentence: sentence,
        translationId: item.exampleTranslationId || item.meaningId,
        contextHint: `${item.partOfSpeech}${item.root ? ` · ${item.root}` : ''} · Makna: "${item.meaningId}"`,
        choices: rawChoices,
        correctIndex,
        audioText: sentence,
        audioLang: 'ko-KR',
        explanationId: `"${term}" (${item.phonetic} — ${item.meaningId}) tepat melengkapi konteks kalimat bahasa Korea tersebut.`,
        aiDeepDivePrompt: `Saya baru berlatih Lengkapi Kalimat Bahasa Korea (${variantId.toUpperCase()}): "${promptWithBlank}" dengan jawaban "${term}" (${item.meaningId}). Jelaskan kolokasi, partikel pasangannya, dan mengapa pilihan pengecoh (${distractors.join(', ')}) kurang cocok.`,
      });
    }

    const koGrammarPool = shuffleArray(
      koGrammar.filter((g) => g.quiz && g.quiz.choices.length >= 4 && g.quiz.sentence)
    );
    for (const g of koGrammarPool) {
      if (built.length >= count) break;
      const correctChoice = g.quiz.choices[g.quiz.correctIndex] ?? '';
      const filled = g.quiz.sentence.replace(/_{2,}|\(\s*\)/g, correctChoice);
      built.push({
        id: `cloze-kog-${g.id}`,
        language: 'ko',
        sourceLabel: `문법 TOPIK · ${g.title}`,
        targetTerm: correctChoice,
        partOfSpeechLabel: g.category,
        promptWithBlank: g.quiz.sentence,
        fullSentence: filled,
        translationId: g.examples?.[0]?.translationId || g.explanationId,
        contextHint: `Pola: ${g.formula} · Tips: ${g.keyTip}`,
        choices: g.quiz.choices,
        correctIndex: g.quiz.correctIndex,
        audioText: filled,
        audioLang: 'ko-KR',
        explanationId: g.quiz.explanationId || g.explanationId,
        aiDeepDivePrompt: `Saya baru berlatih 문법 TOPIK tentang "${g.title}": "${g.quiz.sentence}" dengan jawaban "${correctChoice}". Jelaskan aturan konjugasi dan pemakaiannya dalam kalimat TOPIK.`,
      });
    }
  }

  // Fallback supplement from official exam packages' cloze/grammar items if pool < count
  if (built.length < count) {
    for (const pkg of packages) {
      if (built.length >= count) break;
      for (const sec of pkg.sections) {
        if (sec.isListening || sec.sectionKind === 'writing' || sec.sectionKind === 'speaking') continue;
        for (const q of sec.questions) {
          if (built.length >= count) break;
          if ((q.format === 'cloze' || q.format === 'mcq') && q.choices.length >= 4 && q.prompt.includes('__')) {
            const correctChoice = q.choices[q.answerIndex] ?? '';
            built.push({
              id: `cloze-pkg-${q.id}`,
              language,
              sourceLabel: `${sec.title} · ${q.subTypeLabel}`,
              targetTerm: correctChoice,
              partOfSpeechLabel: q.subTypeLabel,
              promptWithBlank: q.prompt,
              fullSentence: q.prompt.replace(/_{2,}/g, correctChoice),
              translationId: q.explanationId,
              contextHint: `Sub-tipe ujian: ${q.subTypeLabel}`,
              choices: q.choices,
              correctIndex: q.answerIndex,
              audioText: q.prompt.replace(/_{2,}/g, correctChoice),
              audioLang:
                language === 'ja'
                  ? 'ja-JP'
                  : language === 'ar'
                  ? 'ar-SA'
                  : language === 'ko'
                  ? 'ko-KR'
                  : englishAccent,
              explanationId: q.explanationId,
              aiDeepDivePrompt: `Saya berlatih soal konteks ujian: "${q.prompt}" dengan jawaban "${correctChoice}". Tolong jelaskan kenapa jawaban ini benar dan apa jebakan pada pilihan lainnya.`,
            });
          }
        }
      }
    }
  }

  return built.slice(0, count);
}

function classifyTrapMetadata(
  q: ExamPackageQuestion,
  isFromWrongQueue: boolean
): {
  trapCategory: Exclude<ExamTrapCategoryId, 'all'>;
  trapCategoryLabel: string;
  trapMechanismId: string;
  contrastChecklist: string[];
} {
  if (q.format === 'star-order') {
    return {
      trapCategory: 'star-order',
      trapCategoryLabel: 'Jebakan Susun Kalimat ★',
      trapMechanismId:
        'Soal bintang (★) menjebak peserta yang langsung menebak posisi ★ tanpa menyusun urutan lengkap ke-4 potongan frasa dan mengecek partikel penghubung sebelum/sesudah slot.',
      contrastChecklist: [
        'Kunci potongan yang terhubung langsung dengan frasa sebelum dan sesudah celah terlebih dahulu.',
        'Periksa pasangan partikel wajib (mis. は/が/を/に/で/の) agar tidak tertukar posisi antar frasa.',
        'Pastikan jawaban yang dipilih adalah potongan yang tepat jatuh di tanda ★, bukan potongan pertama.',
      ],
    };
  }

  if (q.format === 'error-id') {
    return {
      trapCategory: 'error-id',
      trapCategoryLabel: 'Deteksi Kesalahan (Error ID)',
      trapMechanismId:
        'Pengecoh pada soal Error Identification sering membuat segmen yang terasa asing secara bunyi padahal benar secara gramatikal, lalu menyembunyikan error pada kesesuaian subjek-predikat, bentuk kata, atau paralelisme.',
      contrastChecklist: [
        'Cek kesesuaian Subjek–Kata Kerja (Subject-Verb Agreement) & bentuk waktu (tense) atau i’rab terlebih dulu.',
        'Periksa kesejajaran struktur (parallelism), preposisi tetap, dan bentuk kata (noun/verb/adjective/adverb).',
        'Segmen selain jawaban benar tetap valid secara kaidah baku meski memakai kosakata akademik formal.',
      ],
    };
  }

  if (q.format === 'tfng') {
    return {
      trapCategory: 'tfng',
      trapCategoryLabel: 'Jebakan True / False / Not Given',
      trapMechanismId:
        'Kesalahan paling umum di soal TFNG adalah tertukar antara FALSE (bertentangan langsung dengan teks) dan NOT GIVEN (tidak dibahas/tidak cukup bukti di teks), atau terjebak kata penegas ekstrem (only, always, never).',
      contrastChecklist: [
        'TRUE: Makna pernyataan cocok 100% dengan informasi teks (biasanya diparafrasekan).',
        'FALSE: Teks secara eksplisit menyatakan kebalikan atau fakta yang membantah pernyataan.',
        'NOT GIVEN: Jangan gunakan asumsi luar — bila teks tidak mengonfirmasi maupun membantah, pilih Not Given.',
      ],
    };
  }

  if (isFromWrongQueue) {
    return {
      trapCategory: 'wrong-queue',
      trapCategoryLabel: 'Soal Salah Sebelumnya',
      trapMechanismId:
        'Soal ini pernah menjebak Anda pada sesi sebelumnya. Bandingkan kata kunci pada konteks soal dengan perbedaan makna/struktur dari pilihan pengecoh.',
      contrastChecklist: [
        'Identifikasi kata kunci pemicu (partikel, konjungsi, penanda waktu, atau konteks pembicara).',
        'Eliminasi 2 pilihan pengecoh yang melanggar bentuk gramatikal atau tidak nyambung dengan kolokasi.',
        'Bandingkan 2 pilihan tersisa berdasarkan nuansa makna yang paling spesifik dengan kalimat soal.',
      ],
    };
  }

  return {
    trapCategory: 'context-distractor',
    trapCategoryLabel: 'Jebakan Konteks & Pengecoh',
    trapMechanismId:
      'Pembuat soal ujian menaruh 1–2 pengecoh yang mirip bunyi, mirip arti kamus, atau mengambil kata persis dari teks tetapi memelintir konteks/relasi maknanya.',
    contrastChecklist: [
      'Jangan terkecoh pilihan yang hanya mengulang kata dari soal tanpa mencocokkan makna keseluruhan.',
      'Uji setiap pilihan ke dalam kalimat utuh untuk mengecek kecocokan struktur dan nuansa register.',
      'Perhatikan kata kontras/pengecualian (tetapi, meskipun, kecuali, tidak hanya) yang membalik arah makna.',
    ],
  };
}

/**
 * Build Exam Trap & Distractor Contrast Lab items from official exam packages + user's wrong question queue.
 */
export function buildExamTrapItems(
  variantId: ExamVariantId,
  packages: FullExamPackage[],
  wrongQuestionIds: string[] = [],
  categoryFilter: ExamTrapCategoryId = 'all',
  count = 10
): ExamTrapQuestionItem[] {
  const wrongSet = new Set(wrongQuestionIds);
  const allCandidates: ExamTrapQuestionItem[] = [];

  for (const pkg of packages) {
    if (pkg.variantId !== variantId) continue;
    for (const sec of pkg.sections) {
      if (sec.sectionKind === 'writing' || sec.sectionKind === 'speaking') continue;
      const stimulusMap = new Map<string, ExamStimulus>();
      for (const st of sec.stimuli ?? []) {
        stimulusMap.set(st.id, st);
      }

      for (const q of sec.questions) {
        if (isProductiveQuestion(q)) continue;
        if (!q.choices || q.choices.length < 2) continue;
        const isFromWrong = wrongSet.has(q.id);
        const meta = classifyTrapMetadata(q, isFromWrong);
        const correctChoice = q.choices[q.answerIndex] ?? '';
        const otherChoices = q.choices.filter((_, idx) => idx !== q.answerIndex);

        allCandidates.push({
          id: q.id,
          packageId: pkg.id,
          packageTitle: pkg.title,
          sectionId: sec.id,
          sectionTitle: sec.title,
          isListening: sec.isListening,
          isFromWrongQueue: isFromWrong,
          trapCategory: meta.trapCategory,
          trapCategoryLabel: meta.trapCategoryLabel,
          trapMechanismId: meta.trapMechanismId,
          contrastChecklist: meta.contrastChecklist,
          question: q,
          stimulus: q.stimulusId ? stimulusMap.get(q.stimulusId) : undefined,
          aiDeepDivePrompt: `Saya sedang membedah jebakan soal ujian ${variantId.toUpperCase()} (${sec.title} · ${q.subTypeLabel}).\nSoal: "${q.prompt}"\nJawaban benar: "${correctChoice}"\nPilihan pengecoh: ${otherChoices.join(' | ')}\nTolong jelaskan secara kontras mengapa jawaban benar paling tepat dan jebakan spesifik apa yang membuat peserta ujian sering memilih salah satu pengecoh tersebut.`,
        });
      }
    }
  }

  let filtered = allCandidates;
  if (categoryFilter === 'wrong-queue') {
    filtered = allCandidates.filter((c) => c.isFromWrongQueue);
  } else if (categoryFilter !== 'all') {
    filtered = allCandidates.filter((c) => c.trapCategory === categoryFilter);
  }

  // Prioritize: 1. user's wrong queue, 2. specialized trap formats (star-order, error-id, tfng), 3. rest
  const wrongOnes = shuffleArray(filtered.filter((c) => c.isFromWrongQueue));
  const specialized = shuffleArray(
    filtered.filter(
      (c) =>
        !c.isFromWrongQueue &&
        (c.trapCategory === 'star-order' || c.trapCategory === 'error-id' || c.trapCategory === 'tfng')
    )
  );
  const general = shuffleArray(
    filtered.filter(
      (c) =>
        !c.isFromWrongQueue &&
        c.trapCategory !== 'star-order' &&
        c.trapCategory !== 'error-id' &&
        c.trapCategory !== 'tfng'
    )
  );

  return [...wrongOnes, ...specialized, ...general].slice(0, count);
}
