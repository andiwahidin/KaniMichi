import {
  loadExamPackageManifest,
  loadFullExamPackage,
  isProductiveQuestion,
} from '../data/examPackageLoader';
import { loadGrammarLevels } from '../data/grammar';
import {
  getLangGrammarLoader,
  getLangListeningLoader,
  getLangReadingLoader,
  getLangVocabLoader,
} from '../data/langPackLoader';
import { loadListeningLevels } from '../data/listening';
import { loadReadingLevels, stripFuriganaMarkup } from '../data/reading';
import { ALL_SKILL_TOPICS } from '../data/skillTopics';
import type {
  ExamPackageManifest,
  ExamPackageQuestion,
  ExamSectionSpec,
  ExamStimulus,
  ExamVariantId,
  FullExamPackage,
} from '../types/examPackage';
import type { JlptLevel } from '../types/grammar';
import type { NonJaLanguageId, SupportedLanguageId } from '../types/language';
import type { AiGeneratedQuestionItem, ProficiencyTierCode } from '../types/proficiency';
import type { TopicDrillCatalogEntry, TopicDrillSkill } from '../types/topicDrill';
import {
  resolveSubtypeFormatRule,
  type CanonicalQuestionFormat,
} from './aiQuestionValidator';

export interface OfficialBankTopicPool {
  /** All deduplicated candidate questions ordered from highest relevance tier to fallback */
  questions: AiGeneratedQuestionItem[];
  /** Number of items matching exact variant + subtype/format (or exact grammar point) */
  exactMatchCount: number;
  /** Number of items matching exact canonicalFormat in the language */
  sameFormatCount: number;
  /** Total available usable questions for this topic */
  totalAvailable: number;
}

export interface PracticeTargetSpec {
  language: SupportedLanguageId;
  variantId: ExamVariantId;
  sectionId?: string;
  subTypeId?: string;
  topicTitle: string;
  subtitle?: string;
  formula?: string;
  includeListening?: boolean;
}

function variantToDifficulty(variantId: ExamVariantId): {
  rank: 1 | 2 | 3 | 4 | 5;
  tier: ProficiencyTierCode;
} {
  switch (variantId) {
    case 'jlpt-n5':
      return { rank: 1, tier: 'N5' };
    case 'jlpt-n4':
      return { rank: 2, tier: 'N4' };
    case 'jlpt-n3':
      return { rank: 3, tier: 'N3' };
    case 'jlpt-n2':
      return { rank: 4, tier: 'N2' };
    case 'jlpt-n1':
      return { rank: 5, tier: 'N1' };
    case 'topik-1':
      return { rank: 2, tier: '2급' };
    case 'topik-2':
      return { rank: 4, tier: '4급' };
    case 'toafl':
      return { rank: 3, tier: 'B2' };
    case 'toeic':
      return { rank: 3, tier: 'B2' };
    case 'toefl-itp':
      return { rank: 4, tier: 'B2' };
    case 'toefl-ibt':
    case 'ielts':
      return { rank: 4, tier: 'C1' };
    default:
      return { rank: 3, tier: 'B1' };
  }
}

function inferSkillFromQuestion(
  language: SupportedLanguageId,
  section: ExamSectionSpec,
  q: ExamPackageQuestion,
  stim?: ExamStimulus
): TopicDrillSkill {
  const sid = `${section.id} ${q.subTypeId} ${section.title}`.toLowerCase();
  if (section.isListening || Boolean(stim?.audioLines?.length) || /listen|choukai|istima|듣기/.test(sid)) {
    return 'listening';
  }
  if (
    Boolean(stim?.paragraphs?.length) ||
    /dokkai|reading|qiraah|읽기|part-?7|passage|comprehension/.test(sid)
  ) {
    // Passages with cloze grammar in JLPT bunpou-text / TOEIC Part 6 stay grammar/reading compatible
    if (/bunpou-text|part-?6|cloze/.test(sid)) return 'grammar';
    return 'reading';
  }
  if (/bunpou|grammar|structure|written-expression|error-id|qawaid|ikmal|tahlil|star|문법|part-?5/.test(sid)) {
    return 'grammar';
  }
  if (/moji|goi|kanji|vocab|synonym|usage|mufradat|어휘/.test(sid)) {
    return 'vocab';
  }
  return language === 'ja' ? 'grammar' : 'grammar';
}

function inferCanonicalFormatFromExamQuestion(
  language: SupportedLanguageId,
  section: ExamSectionSpec,
  q: ExamPackageQuestion,
  stim?: ExamStimulus
): CanonicalQuestionFormat {
  if (section.isListening || Boolean(stim?.audioLines?.length)) return 'listening';
  if (q.format === 'error-id' || (q.errorSentenceParts && q.errorSentenceParts.length === 4)) {
    return 'error-id';
  }
  if (q.format === 'star-order' || Boolean(q.starTemplate)) {
    return 'star-order';
  }
  const byRule = resolveSubtypeFormatRule(language, q.subTypeId, undefined, false);
  if (byRule) return byRule.canonicalFormat;

  const combined = `${q.prompt || ''} ${q.promptSub || ''}`;
  if (/[★☆]/.test(combined)) return 'star-order';
  if (/\(A\)[\s\S]*\(B\)[\s\S]*\(C\)[\s\S]*\(D\)/i.test(combined)) return 'error-id';
  if (/<u>[\s\S]+?<\/u>|__[^_\s][^_]*?__/i.test(combined)) return 'underlined';
  if (stim?.paragraphs && stim.paragraphs.length > 0) return 'comprehension';
  return 'fill-blank';
}

function normalizeTextKey(prompt: string, promptSub?: string): string {
  return `${prompt || ''}|${promptSub || ''}`
    .toLowerCase()
    .replace(/<\/?u>/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function convertExamQuestionToDrillItem(
  pkg: FullExamPackage,
  sec: ExamSectionSpec,
  q: ExamPackageQuestion,
  stim?: ExamStimulus,
  drillTopicKey?: string
): AiGeneratedQuestionItem | null {
  if (isProductiveQuestion(q)) return null;
  if (!Array.isArray(q.choices) || q.choices.length < 3) return null;
  if (typeof q.answerIndex !== 'number' || q.answerIndex < 0 || q.answerIndex >= q.choices.length) {
    return null;
  }

  const canonicalFormat = inferCanonicalFormatFromExamQuestion(pkg.language, sec, q, stim);
  const diff = variantToDifficulty(pkg.variantId);

  let prompt = (q.prompt || '').trim();
  let promptSub = q.promptSub ? q.promptSub.trim() : undefined;

  // Preserve authentic Error ID (A)-(D) underlined rendering
  if (canonicalFormat === 'error-id' && q.errorSentenceParts && q.errorSentenceParts.length > 0) {
    const renderedParts = q.errorSentenceParts
      .map((part) => (part.segment ? `<u>${part.text}</u> (${part.segment})` : part.text))
      .join('');
    if (!prompt) {
      prompt =
        pkg.language === 'ar'
          ? 'حَدِّدِ الْكَلِمَةَ أَوِ الْعِبَارَةَ الَّتِي تَحْتَهَا خَطٌّ وَتَحْتَاجُ إِلَى تَصْحِيحٍ (A / B / C / D).'
          : 'Identify the underlined word or phrase that must be changed for the sentence to be correct.';
    }
    promptSub = renderedParts;
  }

  // Preserve authentic JLPT 4-slot ★ Star-Order rendering
  if (canonicalFormat === 'star-order' && q.starTemplate) {
    const slots = ['＿＿', '＿＿', '＿＿', '＿＿'];
    const starIdx = Math.max(0, Math.min(3, q.starTemplate.starSlotIndex));
    slots[starIdx] = '★';
    const assembled = `${q.starTemplate.before} ${slots.join(' ')} ${q.starTemplate.after}`.trim();
    if (!prompt) {
      prompt = 'つぎのぶんの ★ に はいる もっとも よい ものを 1・2・3・4 から ひとつ えらびなさい。';
    }
    promptSub = assembled;
  }

  const dialogueLines = stim?.audioLines?.map((l) => ({
    speaker: l.speaker,
    role: (l.role === 'female' || l.role === 'female2'
      ? 'female'
      : l.role === 'male' || l.role === 'male2'
        ? 'male'
        : 'narrator') as 'female' | 'male' | 'narrator',
    text: l.text,
  }));

  const passageText =
    stim?.paragraphs && stim.paragraphs.length > 0 ? stim.paragraphs.join('\n\n') : undefined;

  return {
    id: q.id,
    language: pkg.language,
    variantId: pkg.variantId,
    difficultyRank: diff.rank,
    difficultyTier: diff.tier,
    sectionId: sec.id,
    sectionTitle: sec.title,
    subTypeId: q.subTypeId,
    subTypeLabel: q.subTypeLabel,
    isListening: canonicalFormat === 'listening',
    passageTitle: passageText ? stim?.title : undefined,
    passageText,
    dialogueLines: dialogueLines && dialogueLines.length > 0 ? dialogueLines : undefined,
    situationId:
      dialogueLines && dialogueLines.length > 0 ? stim?.subtitle || stim?.title : undefined,
    prompt,
    promptSub,
    choices: q.choices,
    answerIndex: q.answerIndex,
    explanationId: q.explanationId || 'Sesuai kaidah resmi ujian.',
    createdAt: 0,
    origin: 'topic-drilling',
    drillTopicKey,
    canonicalFormat,
    timesPracticed: 0,
    timesCorrect: 0,
  };
}

function extractKeywords(text: string): string[] {
  const stop = new Set([
    'dan',
    'atau',
    'yang',
    'untuk',
    'dari',
    'pada',
    'dalam',
    'dengan',
    'soal',
    'ujian',
    'pola',
    'kaidah',
    'tata',
    'bahasa',
    'the',
    'and',
    'for',
    'with',
    'from',
    'this',
    'that',
    'into',
  ]);
  const raw = (text || '')
    .toLowerCase()
    .replace(/[()[\]{}.,;:!?/·•★☆「」『』〜~_—–-]+/g, ' ')
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && !stop.has(s));
  return Array.from(new Set(raw)).slice(0, 12);
}

function scoreKeywordOverlap(keywords: string[], haystack: string): number {
  if (keywords.length === 0) return 0;
  const low = haystack.toLowerCase();
  let hits = 0;
  for (const kw of keywords) {
    if (low.includes(kw)) hits += 1;
  }
  return hits;
}

function parseJlptLevelFromVariant(variantId: ExamVariantId): JlptLevel {
  if (variantId === 'jlpt-n5') return 5;
  if (variantId === 'jlpt-n4') return 4;
  if (variantId === 'jlpt-n3') return 3;
  if (variantId === 'jlpt-n2') return 2;
  return 1;
}

async function loadGrammarBankItems(
  language: SupportedLanguageId,
  variantId: ExamVariantId,
  preferredSourceId?: string,
  drillTopicKey?: string
): Promise<{ item: AiGeneratedQuestionItem; exactGrammarMatch: boolean }[]> {
  const results: { item: AiGeneratedQuestionItem; exactGrammarMatch: boolean }[] = [];
  const diff = variantToDifficulty(variantId);

  try {
    if (language === 'ja') {
      const level = parseJlptLevelFromVariant(variantId);
      const dataset = await loadGrammarLevels([level]);
      const pts = dataset.byJlpt[level] ?? [];
      for (const gp of pts) {
        if (!gp.quiz || !Array.isArray(gp.quiz.choices) || gp.quiz.choices.length < 3) continue;
        const ansIdx = gp.quiz.choices.indexOf(gp.quiz.answer);
        if (ansIdx < 0) continue;
        const sentence = `${gp.quiz.sentenceBefore}（　　　）${gp.quiz.sentenceAfter}`;
        const item: AiGeneratedQuestionItem = {
          id: `bank-gram-ja-${gp.id}`,
          language: 'ja',
          variantId,
          difficultyRank: diff.rank,
          difficultyTier: diff.tier,
          sectionId: 'bunpou',
          sectionTitle: `Bunpō JLPT N${level}`,
          subTypeId: 'bunpou-sentence',
          subTypeLabel: gp.pattern,
          isListening: false,
          prompt: 'つぎのぶんの（　　　）に いれる のに もっとも よい ものを 1・2・3・4 から ひとつ えらびなさい。',
          promptSub: sentence,
          choices: gp.quiz.choices,
          answerIndex: ansIdx,
          explanationId: `${gp.pattern} (${gp.meaning}): ${gp.explanation}${gp.quiz.en ? ` (${gp.quiz.en})` : ''}`,
          createdAt: 0,
          origin: 'topic-drilling',
          drillTopicKey,
          canonicalFormat: 'fill-blank',
          timesPracticed: 0,
          timesCorrect: 0,
        };
        results.push({
          item,
          exactGrammarMatch: Boolean(preferredSourceId && gp.id === preferredSourceId),
        });
      }
    } else {
      const items = await getLangGrammarLoader(language).loadAll();
      for (const g of items) {
        if (!g.quiz || !Array.isArray(g.quiz.choices) || g.quiz.choices.length < 3) continue;
        if (g.quiz.correctIndex < 0 || g.quiz.correctIndex >= g.quiz.choices.length) continue;
        const canonicalFormat: CanonicalQuestionFormat =
          g.quiz.questionType === 'error-id' ? 'error-id' : 'fill-blank';
        const item: AiGeneratedQuestionItem = {
          id: `bank-gram-${language}-${g.id}`,
          language,
          variantId,
          difficultyRank: diff.rank,
          difficultyTier: diff.tier,
          sectionId: 'grammar',
          sectionTitle: g.category,
          subTypeId: canonicalFormat === 'error-id' ? 'written-expression' : 'structure-completion',
          subTypeLabel: g.title,
          isListening: false,
          prompt: g.quiz.prompt,
          promptSub: g.quiz.sentence,
          choices: g.quiz.choices,
          answerIndex: g.quiz.correctIndex,
          explanationId: g.quiz.explanationId || `${g.title}: ${g.explanationId}`,
          createdAt: 0,
          origin: 'topic-drilling',
          drillTopicKey,
          canonicalFormat,
          timesPracticed: 0,
          timesCorrect: 0,
        };
        results.push({
          item,
          exactGrammarMatch: Boolean(preferredSourceId && g.id === preferredSourceId),
        });
      }
    }
  } catch {
    // Non-fatal: continue with exam packages
  }

  return results;
}

function normalizeSpeakerRole(role?: string): 'female' | 'male' | 'narrator' {
  if (role === 'female' || role === 'female2') return 'female';
  if (role === 'male' || role === 'male2') return 'male';
  return 'narrator';
}

function mapJaListeningSubType(taskType: string): string {
  switch (taskType) {
    case 'kadai':
      return 'choukai-kadai';
    case 'point':
      return 'choukai-point';
    case 'gaiyou':
      return 'choukai-gaiyou';
    case 'sokuji':
      return 'choukai-quick';
    case 'tougou':
      return 'choukai-tougou';
    default:
      return 'choukai-point';
  }
}

function mapLangReadingSubType(lang: NonJaLanguageId, qType: string): string {
  if (lang === 'ar') {
    if (qType === 'vocab') return 'toafl-reading-vocab';
    if (qType === 'inference') return 'toafl-reading-inference';
    if (qType === 'detail') return 'toafl-reading-detail';
    return 'toafl-reading-main';
  }
  if (lang === 'ko') {
    return qType === 'detail' ? 'topik-ilgi-detail' : 'topik-ilgi-main';
  }
  if (qType === 'tfng') return 'ielts-reading-tfng';
  if (qType === 'vocab') return 'reading-vocab';
  if (qType === 'inference') return 'reading-inference';
  if (qType === 'detail') return 'reading-detail';
  return 'reading-main';
}

async function loadStandaloneReadingBankItems(
  language: SupportedLanguageId,
  variantId: ExamVariantId,
  targetVariants: Set<ExamVariantId>,
  drillTopicKey?: string
): Promise<{ item: AiGeneratedQuestionItem; variantMatch: boolean }[]> {
  const results: { item: AiGeneratedQuestionItem; variantMatch: boolean }[] = [];
  const diff = variantToDifficulty(variantId);

  try {
    if (language === 'ja') {
      const primaryLevel = parseJlptLevelFromVariant(variantId);
      const siblingLevels = ([5, 4, 3, 2, 1] as JlptLevel[]).filter((l) => l !== primaryLevel);
      const dataset = await loadReadingLevels([primaryLevel, ...siblingLevels.slice(0, 2)]);
      for (const p of dataset.passages) {
        const passageParas = [
          ...p.paragraphs.map(stripFuriganaMarkup),
          ...(p.paragraphsB ? ['---', ...p.paragraphsB.map(stripFuriganaMarkup)] : []),
        ];
        const passageText = passageParas.join('\n\n');
        const variantMatch = p.jlpt === primaryLevel;
        for (const rq of p.questions) {
          if (!Array.isArray(rq.choices) || rq.choices.length < 3) continue;
          if (rq.answerIndex < 0 || rq.answerIndex >= rq.choices.length) continue;
          results.push({
            variantMatch,
            item: {
              id: `bank-read-ja-${p.id}-${rq.id}`,
              language: 'ja',
              variantId,
              difficultyRank: diff.rank,
              difficultyTier: diff.tier,
              sectionId: 'bunpou-dokkai',
              sectionTitle: `Dokkai JLPT N${p.jlpt}`,
              subTypeId: p.passageType === 'comparison' ? 'dokkai-mid' : 'dokkai-short',
              subTypeLabel: stripFuriganaMarkup(p.titleJp),
              isListening: false,
              passageTitle: stripFuriganaMarkup(p.titleJp),
              passageText,
              prompt: stripFuriganaMarkup(rq.promptJp),
              choices: rq.choices.map(stripFuriganaMarkup),
              answerIndex: rq.answerIndex,
              explanationId: rq.explanationEn || p.contextEn,
              createdAt: 0,
              origin: 'topic-drilling',
              drillTopicKey,
              canonicalFormat: 'comprehension',
              timesPracticed: 0,
              timesCorrect: 0,
            },
          });
        }
      }
    } else {
      const passages = await getLangReadingLoader(language).loadAll();
      for (const p of passages) {
        const passageText = p.paragraphs.join('\n\n');
        const variantMatch = p.tracks.some((tr) => targetVariants.has(tr as ExamVariantId));
        for (const rq of p.questions) {
          if (!Array.isArray(rq.choices) || rq.choices.length < 3) continue;
          if (rq.correctIndex < 0 || rq.correctIndex >= rq.choices.length) continue;
          results.push({
            variantMatch,
            item: {
              id: `bank-read-${language}-${p.id}-${rq.id}`,
              language,
              variantId,
              difficultyRank: diff.rank,
              difficultyTier: diff.tier,
              sectionId: 'reading',
              sectionTitle: `${p.genre} · Reading`,
              subTypeId: mapLangReadingSubType(language, rq.questionType),
              subTypeLabel: p.title,
              isListening: false,
              passageTitle: p.title,
              passageText,
              prompt: rq.prompt,
              choices: rq.choices,
              answerIndex: rq.correctIndex,
              explanationId: rq.explanationId || p.title,
              createdAt: 0,
              origin: 'topic-drilling',
              drillTopicKey,
              canonicalFormat: 'comprehension',
              timesPracticed: 0,
              timesCorrect: 0,
            },
          });
        }
      }
    }
  } catch {
    // Non-fatal fallback
  }

  return results;
}

async function loadStandaloneListeningBankItems(
  language: SupportedLanguageId,
  variantId: ExamVariantId,
  targetVariants: Set<ExamVariantId>,
  drillTopicKey?: string
): Promise<{ item: AiGeneratedQuestionItem; variantMatch: boolean }[]> {
  const results: { item: AiGeneratedQuestionItem; variantMatch: boolean }[] = [];
  const diff = variantToDifficulty(variantId);

  try {
    if (language === 'ja') {
      const primaryLevel = parseJlptLevelFromVariant(variantId);
      const siblingLevels = ([5, 4, 3, 2, 1] as JlptLevel[]).filter((l) => l !== primaryLevel);
      const dataset = await loadListeningLevels([primaryLevel, ...siblingLevels.slice(0, 2)]);
      for (const t of dataset.tracks) {
        if (!Array.isArray(t.choices) || t.choices.length < 3) continue;
        if (t.answerIndex < 0 || t.answerIndex >= t.choices.length) continue;
        const dialogueLines = t.lines.map((l) => ({
          speaker: l.speaker,
          role: normalizeSpeakerRole(l.role),
          text: stripFuriganaMarkup(l.jp),
        }));
        if (dialogueLines.length === 0) continue;
        results.push({
          variantMatch: t.jlpt === primaryLevel,
          item: {
            id: `bank-listen-ja-${t.id}`,
            language: 'ja',
            variantId,
            difficultyRank: diff.rank,
            difficultyTier: diff.tier,
            sectionId: 'choukai',
            sectionTitle: `Chōkai JLPT N${t.jlpt}`,
            subTypeId: mapJaListeningSubType(t.taskType),
            subTypeLabel: stripFuriganaMarkup(t.titleJp),
            isListening: true,
            dialogueLines,
            situationId: t.situationEn || stripFuriganaMarkup(t.titleJp),
            prompt: stripFuriganaMarkup(t.questionJp),
            choices: t.choices.map(stripFuriganaMarkup),
            answerIndex: t.answerIndex,
            explanationId: t.explanationEn,
            createdAt: 0,
            origin: 'topic-drilling',
            drillTopicKey,
            canonicalFormat: 'listening',
            timesPracticed: 0,
            timesCorrect: 0,
          },
        });
      }
    } else {
      const tracks = await getLangListeningLoader(language).loadAll();
      for (const t of tracks) {
        if (!Array.isArray(t.choices) || t.choices.length < 3) continue;
        if (t.correctIndex < 0 || t.correctIndex >= t.choices.length) continue;
        const dialogueLines = t.lines.map((l) => ({
          speaker: l.speaker,
          role: normalizeSpeakerRole(l.role),
          text: l.text,
        }));
        if (dialogueLines.length === 0) continue;
        const variantMatch = t.tracks.some((tr) => targetVariants.has(tr as ExamVariantId));
        results.push({
          variantMatch,
          item: {
            id: `bank-listen-${language}-${t.id}`,
            language,
            variantId,
            difficultyRank: diff.rank,
            difficultyTier: diff.tier,
            sectionId: 'listening',
            sectionTitle: t.formatLabel || 'Listening Comprehension',
            subTypeId: 'listening-bank',
            subTypeLabel: t.title,
            isListening: true,
            dialogueLines,
            situationId: t.title,
            prompt: t.questionPrompt,
            choices: t.choices,
            answerIndex: t.correctIndex,
            explanationId: t.explanationId,
            createdAt: 0,
            origin: 'topic-drilling',
            drillTopicKey,
            canonicalFormat: 'listening',
            timesPracticed: 0,
            timesCorrect: 0,
          },
        });
      }
    }
  } catch {
    // Non-fatal fallback
  }

  return results;
}

async function loadStandaloneVocabBankItems(
  language: SupportedLanguageId,
  variantId: ExamVariantId,
  targetVariants: Set<ExamVariantId>,
  drillTopicKey?: string
): Promise<{ item: AiGeneratedQuestionItem; variantMatch: boolean }[]> {
  if (language === 'ja') return [];
  const results: { item: AiGeneratedQuestionItem; variantMatch: boolean }[] = [];
  const diff = variantToDifficulty(variantId);

  try {
    const vocabItems = await getLangVocabLoader(language).loadAll();
    for (const v of vocabItems) {
      if (!v.quiz || !Array.isArray(v.quiz.choices) || v.quiz.choices.length < 3) continue;
      if (v.quiz.correctIndex < 0 || v.quiz.correctIndex >= v.quiz.choices.length) continue;
      const variantMatch = v.tracks.some((tr) => targetVariants.has(tr as ExamVariantId));
      results.push({
        variantMatch,
        item: {
          id: `bank-vocab-${language}-${v.id}`,
          language,
          variantId,
          difficultyRank: diff.rank,
          difficultyTier: diff.tier,
          sectionId: 'vocab',
          sectionTitle: v.category,
          subTypeId: language === 'ko' ? 'topik-vocab' : language === 'ar' ? 'toafl-vocab' : 'reading-vocab',
          subTypeLabel: `${v.term} · ${v.meaningId}`,
          isListening: false,
          prompt: v.quiz.prompt,
          promptSub: v.exampleSentence && !v.quiz.prompt.includes(v.exampleSentence) ? undefined : undefined,
          choices: v.quiz.choices,
          answerIndex: v.quiz.correctIndex,
          explanationId: v.quiz.explanationId || `${v.term}: ${v.meaningId}`,
          createdAt: 0,
          origin: 'topic-drilling',
          drillTopicKey,
          canonicalFormat: 'fill-blank',
          timesPracticed: 0,
          timesCorrect: 0,
        },
      });
    }
  } catch {
    // Non-fatal fallback
  }

  return results;
}

function loadCuratedSkillTopicBankItems(
  language: SupportedLanguageId,
  variantId: ExamVariantId,
  wantListening: boolean,
  preferredTopicId?: string,
  targetSkill?: TopicDrillSkill,
  drillTopicKey?: string
): { item: AiGeneratedQuestionItem; exactTopicMatch: boolean; skillMatch: boolean }[] {
  const results: { item: AiGeneratedQuestionItem; exactTopicMatch: boolean; skillMatch: boolean }[] = [];
  const diff = variantToDifficulty(variantId);

  for (const topic of ALL_SKILL_TOPICS) {
    if (topic.isProductive || topic.language !== language) continue;
    for (const q of topic.practice.questions) {
      if (!Array.isArray(q.choices) || q.choices.length < 3) continue;
      if (q.correctIndex < 0 || q.correctIndex >= q.choices.length) continue;

      const hasDialogue = Boolean(q.dialogueLines && q.dialogueLines.length > 0);
      const qIsListening = topic.skill === 'listening' || hasDialogue;
      if (wantListening !== qIsListening) continue;

      const rawText = `${q.prompt} ${q.stimulusText || ''}`;
      let canonicalFormat: CanonicalQuestionFormat = 'fill-blank';
      if (qIsListening) {
        canonicalFormat = 'listening';
      } else if (topic.skill === 'reading' && q.stimulusText) {
        canonicalFormat = 'comprehension';
      } else if (/[★☆]/.test(rawText)) {
        canonicalFormat = 'star-order';
      } else if (/\(A\)[\s\S]*\(B\)[\s\S]*\(C\)[\s\S]*\(D\)/i.test(rawText)) {
        canonicalFormat = 'error-id';
      } else if (/<u>[\s\S]+?<\/u>/i.test(rawText)) {
        canonicalFormat = 'underlined';
      } else if (q.stimulusText && q.stimulusText.length > 180) {
        canonicalFormat = 'comprehension';
      }

      const isComprehension = canonicalFormat === 'comprehension' && Boolean(q.stimulusText);

      results.push({
        exactTopicMatch: Boolean(preferredTopicId && topic.id === preferredTopicId),
        skillMatch: !targetSkill || topic.skill === targetSkill,
        item: {
          id: `bank-skill-${topic.id}-${q.id}`,
          language,
          variantId,
          difficultyRank: diff.rank,
          difficultyTier: diff.tier,
          sectionId: topic.practice.drillSectionId || topic.skill,
          sectionTitle: topic.title,
          subTypeId: topic.practice.drillSubTypeId || topic.skill,
          subTypeLabel: topic.title,
          isListening: qIsListening,
          passageTitle: isComprehension ? topic.title : undefined,
          passageText: isComprehension ? q.stimulusText : undefined,
          dialogueLines: hasDialogue
            ? q.dialogueLines!.map((l) => ({
                speaker: l.speaker,
                role: normalizeSpeakerRole(l.role),
                text: l.text,
              }))
            : undefined,
          situationId: hasDialogue ? topic.title : undefined,
          prompt: q.prompt,
          promptSub: !isComprehension ? q.stimulusText : undefined,
          choices: q.choices,
          answerIndex: q.correctIndex,
          explanationId: q.explanationId || 'Sesuai kaidah materi topik.',
          createdAt: 0,
          origin: 'topic-drilling',
          drillTopicKey,
          canonicalFormat,
          timesPracticed: 0,
          timesCorrect: 0,
        },
      });
    }
  }

  return results;
}

/**
 * Fast, synchronous manifest-based estimate of how many Official Bank questions
 * are immediately ready for a TopicDrillCatalogEntry (zero extra network requests).
 */
export function estimateOfficialBankCountFromManifest(
  manifest: ExamPackageManifest | null,
  entry: TopicDrillCatalogEntry
): number {
  if (!manifest) return 0;
  const targetVariants = new Set<ExamVariantId>([entry.variantId, ...entry.examVariants]);
  const targetSub = (entry.blueprint.subTypeId || '').toLowerCase();
  const isListening = entry.skill === 'listening';

  let exactSubCount = 0;
  let sameVariantSkillCount = 0;
  let sameLangSkillCount = 0;

  for (const pkg of manifest.packages) {
    if (pkg.language !== entry.language) continue;
    const inTargetVariant = targetVariants.has(pkg.variantId);

    for (const st of pkg.subTypes) {
      const sid = `${st.sectionId} ${st.id} ${st.sectionTitle} ${st.label}`.toLowerCase();
      // Exclude productive writing/speaking tasks from objective MCQ drilling counts
      if (/writing|speaking|essay|쓰기|task-?1-?writing|task-?2-?writing/.test(sid)) continue;

      const stIsListening = /listen|choukai|istima|듣기/.test(sid);
      if (isListening !== stIsListening) continue;

      const subMatch =
        targetSub.length > 0 &&
        (st.id.toLowerCase() === targetSub ||
          st.id.toLowerCase().includes(targetSub) ||
          targetSub.includes(st.id.toLowerCase()));

      if (inTargetVariant && subMatch) {
        exactSubCount += st.count;
      }

      const skillMatch =
        isListening ||
        (entry.skill === 'reading' && /dokkai|reading|qiraah|읽기|part-?7|passage/.test(sid)) ||
        (entry.skill === 'vocab' && /moji|goi|kanji|vocab|synonym|usage|mufradat|어휘|part-?5/.test(sid)) ||
        (entry.skill === 'grammar' &&
          /bunpou|grammar|structure|written|error|qawaid|ikmal|tahlil|star|문법|cloze|part-?5|part-?6/.test(
            sid
          ));

      if (skillMatch) {
        if (inTargetVariant) sameVariantSkillCount += st.count;
        sameLangSkillCount += st.count;
      }
    }
  }

  if (exactSubCount >= 5) return exactSubCount;
  if (sameVariantSkillCount >= 5) return sameVariantSkillCount;
  return sameLangSkillCount;
}

export function getTotalOfficialQuestionsInManifest(
  manifest: ExamPackageManifest | null,
  scopeLang: 'all' | SupportedLanguageId
): number {
  if (!manifest) return 0;
  return manifest.packages
    .filter((p) => scopeLang === 'all' || p.language === scopeLang)
    .reduce((sum, p) => sum + p.totalQuestions, 0);
}

/**
 * Loads & ranks real Official Question Bank items for any TopicDrillCatalogEntry.
 * Uses examPackageLoader's in-memory cache so repeat opens are instantaneous (<5ms).
 */
export async function loadOfficialBankQuestionsForTopic(
  entry: TopicDrillCatalogEntry
): Promise<OfficialBankTopicPool> {
  const manifest = await loadExamPackageManifest();
  const targetVariants = new Set<ExamVariantId>([entry.variantId, ...entry.examVariants]);
  const primaryManifestPkgs = manifest.packages.filter(
    (p) => p.language === entry.language && targetVariants.has(p.variantId)
  );
  const secondaryManifestPkgs = manifest.packages.filter(
    (p) => p.language === entry.language && !targetVariants.has(p.variantId)
  );

  // Load primary variant packages first
  const loadedPackages: FullExamPackage[] = await Promise.all(
    primaryManifestPkgs.map((m) => loadFullExamPackage(m))
  );

  const keywords = extractKeywords(
    `${entry.title} ${entry.subtitle} ${entry.blueprint.subTypeLabel} ${entry.blueprint.formulaOrRules.join(' ')}`
  );
  const targetSub = (entry.blueprint.subTypeId || '').toLowerCase();
  const targetFormat = entry.blueprint.canonicalFormat;
  const wantListening = entry.skill === 'listening';

  interface ScoredCandidate {
    item: AiGeneratedQuestionItem;
    tier: number;
    kwScore: number;
  }

  const seenKeys = new Set<string>();
  const scored: ScoredCandidate[] = [];

  const ingestPackage = (pkg: FullExamPackage) => {
    const inTargetVariant = targetVariants.has(pkg.variantId);
    const isExactPrimaryVariant = pkg.variantId === entry.variantId;

    for (const sec of pkg.sections) {
      const stimMap = new Map<string, ExamStimulus>();
      for (const s of sec.stimuli) stimMap.set(s.id, s);

      for (const q of sec.questions) {
        const stim = q.stimulusId ? stimMap.get(q.stimulusId) : undefined;
        const item = convertExamQuestionToDrillItem(pkg, sec, q, stim, entry.drillTopicKey);
        if (!item) continue;

        // Strict listening boundary: never mix audio listening with non-listening drills
        if (wantListening !== item.isListening) continue;

        const key = normalizeTextKey(item.prompt, item.promptSub);
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        const qSkill = inferSkillFromQuestion(pkg.language, sec, q, stim);
        const qSub = (q.subTypeId || '').toLowerCase();
        const subMatches =
          targetSub.length > 0 &&
          (qSub === targetSub || qSub.includes(targetSub) || targetSub.includes(qSub));
        const formatMatches = item.canonicalFormat === targetFormat;
        const skillMatches = qSkill === entry.skill;

        let tier = 0;
        if (isExactPrimaryVariant && subMatches && formatMatches) {
          tier = 6;
        } else if (inTargetVariant && (subMatches || (formatMatches && skillMatches))) {
          tier = 5;
        } else if (inTargetVariant && formatMatches) {
          tier = 4;
        } else if (formatMatches && skillMatches) {
          tier = 3;
        } else if (inTargetVariant && skillMatches) {
          tier = 2;
        } else if (skillMatches) {
          tier = 1;
        } else {
          continue;
        }

        const hay = `${item.prompt} ${item.promptSub || ''} ${item.explanationId} ${item.subTypeLabel} ${item.choices.join(' ')}`;
        const kwScore = scoreKeywordOverlap(keywords, hay);

        scored.push({ item, tier, kwScore });
      }
    }
  };

  for (const pkg of loadedPackages) ingestPackage(pkg);

  // Also add curated Grammar Bank items for grammar-point topics (or grammar skill)
  if (!wantListening && (entry.sourceKind === 'grammar-point' || entry.skill === 'grammar')) {
    const gramItems = await loadGrammarBankItems(
      entry.language,
      entry.variantId,
      entry.sourceKind === 'grammar-point' ? entry.sourceId : undefined,
      entry.drillTopicKey
    );
    for (const g of gramItems) {
      const key = normalizeTextKey(g.item.prompt, g.item.promptSub);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      const formatMatches = g.item.canonicalFormat === targetFormat;
      const hay = `${g.item.prompt} ${g.item.promptSub || ''} ${g.item.explanationId} ${g.item.subTypeLabel}`;
      const kwScore = scoreKeywordOverlap(keywords, hay);
      const tier = g.exactGrammarMatch ? 7 : formatMatches ? 5 : 3;
      scored.push({ item: g.item, tier, kwScore });
    }
  }

  // Standalone Listening Bank (Audio Chokai / EN / AR / KO)
  if (wantListening) {
    const listenItems = await loadStandaloneListeningBankItems(
      entry.language,
      entry.variantId,
      targetVariants,
      entry.drillTopicKey
    );
    for (const l of listenItems) {
      const key = normalizeTextKey(l.item.prompt, l.item.dialogueLines?.[0]?.text);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      const subMatches =
        targetSub.length > 0 &&
        (l.item.subTypeId.toLowerCase() === targetSub ||
          l.item.subTypeId.toLowerCase().includes(targetSub));
      const hay = `${l.item.subTypeLabel} ${l.item.prompt} ${l.item.explanationId}`;
      const kwScore = scoreKeywordOverlap(keywords, hay);
      const tier = l.variantMatch && subMatches ? 6 : l.variantMatch ? 5 : 3;
      scored.push({ item: l.item, tier, kwScore });
    }
  }

  // Standalone Reading Bank (Dokkai / EN / AR / KO)
  if (!wantListening && entry.skill === 'reading') {
    const readItems = await loadStandaloneReadingBankItems(
      entry.language,
      entry.variantId,
      targetVariants,
      entry.drillTopicKey
    );
    for (const r of readItems) {
      const key = normalizeTextKey(r.item.prompt, r.item.passageTitle);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      const rSub = r.item.subTypeId.toLowerCase();
      const subMatches =
        targetSub.length > 0 && (rSub === targetSub || rSub.includes(targetSub) || targetSub.includes(rSub));
      const hay = `${r.item.passageTitle || ''} ${r.item.prompt} ${r.item.explanationId}`;
      const kwScore = scoreKeywordOverlap(keywords, hay);
      const tier = r.variantMatch && subMatches ? 6 : r.variantMatch ? 5 : 3;
      scored.push({ item: r.item, tier, kwScore });
    }
  }

  // Standalone Vocab Bank (EN / AR / KO)
  if (!wantListening && entry.skill === 'vocab') {
    const vocabItems = await loadStandaloneVocabBankItems(
      entry.language,
      entry.variantId,
      targetVariants,
      entry.drillTopicKey
    );
    for (const v of vocabItems) {
      const key = normalizeTextKey(v.item.prompt, v.item.subTypeLabel);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      const hay = `${v.item.subTypeLabel} ${v.item.prompt} ${v.item.explanationId}`;
      const kwScore = scoreKeywordOverlap(keywords, hay);
      const tier = v.variantMatch ? 5 : 3;
      scored.push({ item: v.item, tier, kwScore });
    }
  }

  // Curated SkillTopic Practice Bank (exact topic match prioritized!)
  const skillItems = loadCuratedSkillTopicBankItems(
    entry.language,
    entry.variantId,
    wantListening,
    entry.sourceKind === 'skill-topic' ? entry.sourceId : undefined,
    entry.skill,
    entry.drillTopicKey
  );
  for (const s of skillItems) {
    if (!s.exactTopicMatch && !s.skillMatch) continue;
    const key = normalizeTextKey(s.item.prompt, s.item.promptSub || s.item.passageTitle);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const hay = `${s.item.subTypeLabel} ${s.item.prompt} ${s.item.promptSub || ''} ${s.item.explanationId}`;
    const kwScore = scoreKeywordOverlap(keywords, hay);
    const tier = s.exactTopicMatch ? 7 : s.item.canonicalFormat === targetFormat ? 5 : 3;
    scored.push({ item: s.item, tier, kwScore });
  }

  // If primary variant had fewer than 20 strong matches, also pull from sibling packages of same language
  const strongCount = scored.filter((c) => c.tier >= 4).length;
  if (strongCount < 20 && secondaryManifestPkgs.length > 0) {
    const extraPkgs = await Promise.all(
      secondaryManifestPkgs.slice(0, 6).map((m) => loadFullExamPackage(m))
    );
    for (const pkg of extraPkgs) ingestPackage(pkg);
  }

  scored.sort((a, b) => {
    if (b.tier !== a.tier) return b.tier - a.tier;
    return b.kwScore - a.kwScore;
  });

  const exactMatchCount = scored.filter((s) => s.tier >= 5).length;
  const sameFormatCount = scored.filter((s) => s.item.canonicalFormat === targetFormat).length;

  return {
    questions: scored.map((s) => s.item),
    exactMatchCount,
    sameFormatCount,
    totalAvailable: scored.length,
  };
}

/**
 * Picks a well-varied batch of `limit` questions from an ordered OfficialBankTopicPool,
 * keeping top relevance tiers prioritized while shuffling within each tier.
 */
export function pickOfficialBankBatch(
  pool: AiGeneratedQuestionItem[],
  limit: number,
  options?: { excludeIds?: Set<string>; prioritizeIds?: Set<string> }
): AiGeneratedQuestionItem[] {
  if (pool.length === 0) return [];
  const exclude = options?.excludeIds ?? new Set<string>();
  const prioritize = options?.prioritizeIds ?? new Set<string>();

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  // Partition into prioritized (e.g. previously wrong), unseen primary window, and remainder
  const prioItems = shuffle(pool.filter((q) => prioritize.has(q.id)));
  const nonPrio = pool.filter((q) => !prioritize.has(q.id));
  const unseen = nonPrio.filter((q) => !exclude.has(q.id));
  const seen = nonPrio.filter((q) => exclude.has(q.id));

  // Take a generous top relevance window (up to max(limit * 3, 24)) so questions stay closely on-topic yet varied
  const windowSize = Math.max(limit * 3, 24);
  const topUnseen = shuffle(unseen.slice(0, windowSize));
  const restUnseen = shuffle(unseen.slice(windowSize));
  const fallbackSeen = shuffle(seen.slice(0, windowSize));

  const combined = [...prioItems, ...topUnseen, ...restUnseen, ...fallbackSeen];
  return combined.slice(0, Math.min(limit, combined.length));
}

/**
 * Instant Official Bank loader for AiTopicPracticeModal ("Uji Kaidah Ini" / topic modal).
 */
export async function loadOfficialBankQuestionsForPracticeTarget(
  target: PracticeTargetSpec,
  limit: number,
  excludePrompts?: string[]
): Promise<AiGeneratedQuestionItem[]> {
  const manifest = await loadExamPackageManifest();
  const matchingPkgs = manifest.packages.filter(
    (p) => p.language === target.language && p.variantId === target.variantId
  );
  const fallbackPkgs =
    matchingPkgs.length > 0
      ? matchingPkgs
      : manifest.packages.filter((p) => p.language === target.language).slice(0, 4);

  const loadedPkgs = await Promise.all(fallbackPkgs.map((m) => loadFullExamPackage(m)));

  const keywords = extractKeywords(
    `${target.topicTitle} ${target.subtitle || ''} ${target.formula || ''}`
  );
  const wantListening = Boolean(target.includeListening);
  const targetSub = (target.subTypeId || '').toLowerCase();
  const avoidSet = new Set(
    (excludePrompts ?? []).map((p) => p.toLowerCase().replace(/<\/?u>/gi, '').slice(0, 60))
  );

  const seenKeys = new Set<string>();
  const scored: { item: AiGeneratedQuestionItem; score: number }[] = [];

  const targetSet = new Set<ExamVariantId>([target.variantId]);

  // 1. Check built-in Grammar Bank items first (especially exact title/pattern matches!)
  if (!wantListening) {
    const gramItems = await loadGrammarBankItems(target.language, target.variantId);
    for (const g of gramItems) {
      const key = normalizeTextKey(g.item.prompt, g.item.promptSub);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      const hay = `${g.item.subTypeLabel} ${g.item.prompt} ${g.item.promptSub || ''} ${g.item.explanationId}`;
      const kwHits = scoreKeywordOverlap(keywords, hay);
      const titleHit =
        g.item.subTypeLabel.toLowerCase().includes(target.topicTitle.toLowerCase()) ||
        target.topicTitle.toLowerCase().includes(g.item.subTypeLabel.toLowerCase());
      const score = (titleHit ? 20 : 4) + kwHits * 3;
      scored.push({ item: g.item, score });
    }

    // 1b. Standalone Reading & Vocab Banks for practice modals
    const [readItems, vocabItems] = await Promise.all([
      loadStandaloneReadingBankItems(target.language, target.variantId, targetSet),
      loadStandaloneVocabBankItems(target.language, target.variantId, targetSet),
    ]);
    for (const entryItem of [...readItems, ...vocabItems]) {
      const key = normalizeTextKey(
        entryItem.item.prompt,
        entryItem.item.passageTitle || entryItem.item.subTypeLabel
      );
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      const hay = `${entryItem.item.subTypeLabel} ${entryItem.item.prompt} ${entryItem.item.explanationId}`;
      const kwHits = scoreKeywordOverlap(keywords, hay);
      const score = (entryItem.variantMatch ? 6 : 2) + kwHits * 2;
      scored.push({ item: entryItem.item, score });
    }
  } else {
    // 1c. Standalone Listening Bank for listening practice modals
    const listenItems = await loadStandaloneListeningBankItems(
      target.language,
      target.variantId,
      targetSet
    );
    for (const l of listenItems) {
      const key = normalizeTextKey(l.item.prompt, l.item.dialogueLines?.[0]?.text);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      const hay = `${l.item.subTypeLabel} ${l.item.prompt} ${l.item.explanationId}`;
      const kwHits = scoreKeywordOverlap(keywords, hay);
      const score = (l.variantMatch ? 8 : 3) + kwHits * 2;
      scored.push({ item: l.item, score });
    }
  }

  // 1d. Curated SkillTopic practice items
  for (const s of loadCuratedSkillTopicBankItems(
    target.language,
    target.variantId,
    wantListening
  )) {
    const key = normalizeTextKey(s.item.prompt, s.item.promptSub || s.item.passageTitle);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const hay = `${s.item.subTypeLabel} ${s.item.prompt} ${s.item.promptSub || ''} ${s.item.explanationId}`;
    const kwHits = scoreKeywordOverlap(keywords, hay);
    const titleHit =
      s.item.subTypeLabel.toLowerCase().includes(target.topicTitle.toLowerCase()) ||
      target.topicTitle.toLowerCase().includes(s.item.subTypeLabel.toLowerCase());
    scored.push({ item: s.item, score: (titleHit ? 18 : 3) + kwHits * 2 });
  }

  // 2. Scan official exam packages
  for (const pkg of loadedPkgs) {
    for (const sec of pkg.sections) {
      const stimMap = new Map<string, ExamStimulus>();
      for (const s of sec.stimuli) stimMap.set(s.id, s);

      for (const q of sec.questions) {
        const stim = q.stimulusId ? stimMap.get(q.stimulusId) : undefined;
        const item = convertExamQuestionToDrillItem(pkg, sec, q, stim);
        if (!item) continue;
        if (wantListening !== item.isListening) continue;

        const key = normalizeTextKey(item.prompt, item.promptSub);
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        const qSub = (q.subTypeId || '').toLowerCase();
        const subHit =
          targetSub.length > 0 &&
          (qSub === targetSub || qSub.includes(targetSub) || targetSub.includes(qSub));
        const hay = `${item.prompt} ${item.promptSub || ''} ${item.explanationId} ${item.subTypeLabel} ${item.choices.join(' ')}`;
        const kwHits = scoreKeywordOverlap(keywords, hay);
        const alreadySeen = avoidSet.has(
          item.prompt.toLowerCase().replace(/<\/?u>/gi, '').slice(0, 60)
        );

        const score = (subHit ? 10 : 2) + kwHits * 2 - (alreadySeen ? 15 : 0);
        scored.push({ item, score });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const ordered = scored.map((s) => s.item);
  return pickOfficialBankBatch(ordered, limit);
}
