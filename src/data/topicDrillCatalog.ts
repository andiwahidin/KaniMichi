import { EXAM_GUIDE_CATALOG } from './examGuides';
import { loadGrammarLevels } from './grammar';
import { getLangGrammarLoader } from './langPackLoader';
import { ALL_SKILL_TOPICS } from './skillTopics';
import type { ExamQuestionTypePlaybook, ExamSectionBlueprint } from '../types/examGuide';
import type { ExamVariantId } from '../types/examPackage';
import type { GrammarPoint } from '../types/grammar';
import type { LangGrammarItem, SupportedLanguageId } from '../types/language';
import type { SkillTopicUnit } from '../types/skillTopic';
import type {
  TopicDrillBlueprint,
  TopicDrillCatalogEntry,
  TopicDrillReferenceExample,
  TopicDrillSkill,
} from '../types/topicDrill';
import {
  resolveSubtypeFormatRule,
  type CanonicalQuestionFormat,
} from '../utils/aiQuestionValidator';

export function makeSkillDrillTopicKey(topicId: string): string {
  return `skill:${topicId}`;
}

export function makeJaGrammarDrillTopicKey(grammarId: string): string {
  return `grammar:ja:${grammarId}`;
}

export function makeLangGrammarDrillTopicKey(
  lang: 'en' | 'ar' | 'ko',
  grammarId: string
): string {
  return `grammar:${lang}:${grammarId}`;
}

export function makeGuideDrillTopicKey(
  variantId: ExamVariantId,
  playbookId: string
): string {
  return `guide:${variantId}:${playbookId}`;
}

const FORMAT_LABELS: Record<CanonicalQuestionFormat, string> = {
  underlined: 'Kata Bergaris Bawah',
  'fill-blank': 'Isian Rumpang Kalimat',
  'star-order': 'Susun Kalimat Bintang ★',
  'error-id': 'Identifikasi Galat (A)–(D)',
  comprehension: 'Wacana & Pemahaman Bacaan',
  listening: 'Dialog / Audio Menyimak',
};

const FORMAT_SUMMARIES: Record<CanonicalQuestionFormat, string> = {
  underlined:
    'Kalimat autentik dengan tepat 1 kata/frasa bergaris bawah (<u>...</u>) dan 4 opsi sejenis sesuai standar ujian.',
  'fill-blank':
    'Kalimat rumpang dengan tepat 1 kotak kosong sesuai pola ujian resmi dan 4 pilihan tunggal tanpa format bintang ★.',
  'star-order':
    'Format resmi JLPT 4 slot susun kata (＿＿ ＿＿ ★ ＿＿) dengan 4 potongan unik tanpa duplikasi konteks luar.',
  'error-id':
    'Kalimat lengkap dengan 4 bagian bergaris bawah berlabel (A), (B), (C), (D) untuk menemukan tepat 1 bagian yang salah.',
  comprehension:
    'Wacana bacaan autentik di panel baca dengan pertanyaan pemahaman dan 4 pilihan jawaban berbasis teks.',
  listening:
    'Dialog atau monolog audio multi-pembicara terstruktur lengkap pemutar suara dan pertanyaan pemahaman lisan.',
};

function inferCanonicalFormatFromExample(
  language: SupportedLanguageId,
  skill: TopicDrillSkill,
  subTypeId: string | undefined,
  exampleText: string,
  hasDialogue: boolean,
  hasPassage: boolean
): {
  canonicalFormat: CanonicalQuestionFormat;
  resolvedSubTypeId: string;
} {
  const cleanSubType = (subTypeId || '').trim().toLowerCase();
  const ruleFromSubType = cleanSubType
    ? resolveSubtypeFormatRule(language, cleanSubType, undefined, skill === 'listening')
    : null;
  if (ruleFromSubType) {
    return {
      canonicalFormat: ruleFromSubType.canonicalFormat,
      resolvedSubTypeId: cleanSubType,
    };
  }

  const combined = exampleText || '';

  if (skill === 'listening' || hasDialogue) {
    const fallbackSub =
      language === 'ja'
        ? 'choukai-task'
        : language === 'ar'
        ? 'toafl-hiwar-qasir'
        : language === 'ko'
        ? 'topik1-l-detail'
        : 'listening-short';
    return { canonicalFormat: 'listening', resolvedSubTypeId: cleanSubType || fallbackSub };
  }

  if (/[★☆]/.test(combined)) {
    return { canonicalFormat: 'star-order', resolvedSubTypeId: cleanSubType || 'bunpou-star' };
  }

  if (
    /\(A\)[\s\S]*\(B\)[\s\S]*\(C\)[\s\S]*\(D\)/i.test(combined) ||
    /（A）[\s\S]*（B）[\s\S]*（C）[\s\S]*（D）/i.test(combined)
  ) {
    const errSub = language === 'ar' ? 'toafl-error-id' : 'written-expression';
    return { canonicalFormat: 'error-id', resolvedSubTypeId: cleanSubType || errSub };
  }

  if (/<u>[\s\S]+?<\/u>|__[^_\s][^_]*?__/i.test(combined)) {
    const uSub =
      language === 'ja'
        ? 'moji-kanji-read'
        : language === 'ar'
        ? 'toafl-vocab'
        : language === 'ko'
        ? 'topik2-r-vocab'
        : 'reading-vocab';
    return { canonicalFormat: 'underlined', resolvedSubTypeId: cleanSubType || uSub };
  }

  if (skill === 'reading' || hasPassage) {
    const readSub =
      language === 'ja'
        ? 'dokkai-short'
        : language === 'ar'
        ? 'toafl-reading-main'
        : language === 'ko'
        ? 'topik1-r-detail'
        : 'reading-detail';
    return { canonicalFormat: 'comprehension', resolvedSubTypeId: cleanSubType || readSub };
  }

  const fillSub =
    language === 'ja'
      ? skill === 'vocab'
        ? 'moji-context'
        : 'bunpou-sentence'
      : language === 'ar'
      ? 'toafl-ikmal'
      : language === 'ko'
      ? 'topik1-r-cloze'
      : 'structure-completion';

  return { canonicalFormat: 'fill-blank', resolvedSubTypeId: cleanSubType || fillSub };
}

function getDefaultSectionForSkill(
  language: SupportedLanguageId,
  skill: TopicDrillSkill
): { sectionId: string; sectionLabel: string } {
  if (language === 'ja') {
    if (skill === 'vocab') return { sectionId: 'moji-goi', sectionLabel: 'Moji · Goi' };
    if (skill === 'grammar') return { sectionId: 'bunpou', sectionLabel: 'Bunpō' };
    if (skill === 'reading') return { sectionId: 'dokkai', sectionLabel: 'Dokkai' };
    return { sectionId: 'choukai', sectionLabel: 'Chōkai' };
  }
  if (language === 'ar') {
    if (skill === 'vocab' || skill === 'grammar') {
      return { sectionId: 'tarakib', sectionLabel: 'Tarakib wa Ta’birat' };
    }
    if (skill === 'reading') return { sectionId: 'qiraah', sectionLabel: 'Fahm al-Maqru’' };
    return { sectionId: 'istima', sectionLabel: 'Fahm al-Masmu’' };
  }
  if (language === 'ko') {
    if (skill === 'listening') return { sectionId: 'listening', sectionLabel: 'Deutgi (듣기)' };
    return { sectionId: 'reading', sectionLabel: 'Ilgi (읽기)' };
  }
  if (skill === 'listening') return { sectionId: 'listening', sectionLabel: 'Listening' };
  if (skill === 'reading') return { sectionId: 'reading', sectionLabel: 'Reading' };
  return { sectionId: 'structure', sectionLabel: 'Structure & Grammar' };
}

function defaultVariantForLang(language: SupportedLanguageId): ExamVariantId {
  if (language === 'ja') return 'jlpt-n5';
  if (language === 'ar') return 'toafl';
  if (language === 'ko') return 'topik-1';
  return 'toefl-itp';
}

function buildOfficialRubricExample(
  language: SupportedLanguageId,
  format: CanonicalQuestionFormat,
  subTypeId: string
): string {
  if (format === 'star-order') {
    return '次の文の ★ に入る最もよいものを 1・2・3・4 から一つ選びなさい。';
  }
  if (format === 'error-id') {
    return language === 'ar'
      ? 'اختر الجزء الذي تحته خط ويحتوي على خطأ نحوي أو أسلوبي (A / B / C / D).'
      : 'Identify the one underlined word or phrase (A), (B), (C), or (D) that must be changed for the sentence to be correct.';
  }
  if (format === 'underlined') {
    if (subTypeId === 'moji-kanji-read') {
      return '＿＿＿のことばの読み方として最もよいものを、1・2・3・4から一つ選びなさい。';
    }
    if (subTypeId === 'moji-kanji-write') {
      return '＿＿＿のことばを漢字で書くとき、最もよいものを1・2・3・4から一つ選びなさい。';
    }
    if (subTypeId === 'moji-synonym') {
      return '＿＿＿のことばに意味が最も近いものを、1・2・3・4から一つ選びなさい。';
    }
    return 'Pilihlah jawaban yang paling tepat untuk kata atau frasa yang digarisbawahi.';
  }
  if (format === 'listening') {
    if (language === 'ja') return '会話を聞いて、質問の答えとして最もよいものを一つ選びなさい。';
    if (language === 'ko') return '다음을 듣고 물음에 맞는 답을 고르십시오.';
    if (language === 'ar') return 'استمع إلى الحوار ثم اختر الإجابة الصحيحة.';
    return 'Listen to the conversation or talk and choose the best answer.';
  }
  if (format === 'comprehension') {
    if (language === 'ja') return '次の文章を読んで、後の問いに対する答えとして最もよいものを一つ選びなさい。';
    if (language === 'ko') return '다음 글을 읽고 물음에 답하십시오.';
    if (language === 'ar') return 'اقرأ النص التالي ثم أجب عن السؤال.';
    return 'Read the passage carefully and choose the best answer.';
  }
  if (language === 'ja') return '（　　　）に入れるのに最もよいものを、1・2・3・4から一つ選びなさい。';
  if (language === 'ko') return '(      )에 들어갈 가장 알맞은 것을 고르십시오.';
  if (language === 'ar') return 'اختر الكلمة أو العبارة المناسبة لإكمال الجملة التالية.';
  return 'Choose the word or phrase that best completes the sentence.';
}

/**
 * Converts a structured SkillTopicUnit (Bank Materi -> Topik Skill) into a Blueprint-Locked catalog entry.
 */
export function buildEntryFromSkillTopic(topic: SkillTopicUnit): TopicDrillCatalogEntry | null {
  if (topic.isProductive || topic.skill === 'studio') return null;
  const skill = topic.skill as TopicDrillSkill;
  const variantId =
    topic.practice.drillVariantId ?? topic.examTags[0] ?? defaultVariantForLang(topic.language);
  const examVariants = topic.examTags.length > 0 ? topic.examTags : [variantId];
  const ex = topic.workedExample;
  const exampleCombined = [ex.stimulusText || '', ex.questionPrompt || ''].join('\n');
  const hasDialogue = Boolean(ex.dialogueLines && ex.dialogueLines.length > 0);
  const hasPassage = Boolean(ex.stimulusText && ex.stimulusText.length > 140 && skill === 'reading');

  const { canonicalFormat, resolvedSubTypeId } = inferCanonicalFormatFromExample(
    topic.language,
    skill,
    topic.practice.drillSubTypeId,
    exampleCombined,
    hasDialogue,
    hasPassage
  );

  const fallbackSec = getDefaultSectionForSkill(topic.language, skill);
  const sectionId = topic.practice.drillSectionId || fallbackSec.sectionId;

  const refExample: TopicDrillReferenceExample = {
    title: ex.title,
    prompt: hasPassage ? ex.questionPrompt : ex.stimulusText || ex.questionPrompt,
    promptSub: hasPassage
      ? undefined
      : ex.stimulusText && ex.questionPrompt && ex.stimulusText !== ex.questionPrompt
      ? ex.questionPrompt
      : undefined,
    passageText: hasPassage ? ex.stimulusText : undefined,
    dialogueLines: ex.dialogueLines?.map((ln) => ({
      speaker: ln.speaker,
      role: ln.role,
      text: ln.text,
    })),
    choices: ex.choices,
    correctAnswer: ex.correctAnswerLabel,
    breakdown: ex.walkthroughSteps.map((s) => `${s.stepTitle}: ${s.detail}`).join(' '),
  };

  const blueprint: TopicDrillBlueprint = {
    canonicalFormat,
    subTypeId: resolvedSubTypeId,
    subTypeLabel: topic.title,
    sectionId,
    sectionLabel: fallbackSec.sectionLabel,
    formatLabel: FORMAT_LABELS[canonicalFormat],
    formatSummary: FORMAT_SUMMARIES[canonicalFormat],
    officialRubricExample: buildOfficialRubricExample(
      topic.language,
      canonicalFormat,
      resolvedSubTypeId
    ),
    formulaOrRules: [
      ...topic.concept.formulasOrTemplates.slice(0, 3),
      ...topic.concept.corePoints.slice(0, 2).map((c) => `${c.heading}: ${c.detail}`),
    ].slice(0, 4),
    topicFocusSummary: `${topic.title} — ${topic.concept.whatExaminersTest}`,
    referenceExample: refExample,
    includeListening: canonicalFormat === 'listening',
  };

  return {
    drillTopicKey: makeSkillDrillTopicKey(topic.id),
    sourceKind: 'skill-topic',
    sourceId: topic.id,
    language: topic.language,
    variantId,
    examVariants,
    skill,
    code: topic.code,
    title: topic.title,
    subtitle: topic.subtitle,
    categoryLabel: fallbackSec.sectionLabel,
    targetSecPerItem: Math.max(20, topic.targetSecPerItem || 45),
    blueprint,
  };
}

/**
 * Converts a Japanese Bunpou GrammarPoint into a Blueprint-Locked catalog entry.
 */
export function buildEntryFromJaGrammarPoint(pt: GrammarPoint): TopicDrillCatalogEntry {
  const variantId = `jlpt-n${pt.jlpt}` as ExamVariantId;
  const blankSentence = `${pt.quiz.sentenceBefore}（　　　）${pt.quiz.sentenceAfter}`;
  const refExample: TopicDrillReferenceExample = {
    title: `Contoh Uji Pola ${pt.pattern}`,
    prompt: blankSentence,
    promptSub: '（　　　）に入れるのに最もよいものを、1・2・3・4から一つ選びなさい。',
    choices: pt.quiz.choices,
    correctAnswer: pt.quiz.answer,
    breakdown: `${pt.explanation}${pt.confusableWith ? ` Bandingkan dengan: ${pt.confusableWith}` : ''}`,
  };

  const blueprint: TopicDrillBlueprint = {
    canonicalFormat: 'fill-blank',
    subTypeId: 'bunpou-sentence',
    subTypeLabel: `Bunpō N${pt.jlpt} · ${pt.pattern}`,
    sectionId: 'bunpou',
    sectionLabel: `Bunpō N${pt.jlpt}`,
    formatLabel: FORMAT_LABELS['fill-blank'],
    formatSummary: FORMAT_SUMMARIES['fill-blank'],
    officialRubricExample:
      '（　　　）に入れるのに最もよいものを、1・2・3・4から一つ選びなさい。',
    formulaOrRules: [
      `Pola Utama: ${pt.pattern} (${pt.meaning})`,
      `Struktur: ${pt.structure}`,
      ...(pt.confusableWith ? [`Perhatikan pembeda: ${pt.confusableWith}`] : []),
    ],
    topicFocusSummary: `Uji tepat pola tata bahasa JLPT N${pt.jlpt} "${pt.pattern}" (${pt.meaning}). Semua soal wajib menguji pemakaian pola ini dalam kalimat rumpang tunggal.`,
    referenceExample: refExample,
    includeListening: false,
  };

  return {
    drillTopicKey: makeJaGrammarDrillTopicKey(pt.id),
    sourceKind: 'grammar-point',
    sourceId: pt.id,
    language: 'ja',
    variantId,
    examVariants: [variantId],
    skill: 'grammar',
    code: `N${pt.jlpt} #${pt.order}`,
    title: `${pt.pattern} — ${pt.meaning}`,
    subtitle: pt.structure,
    categoryLabel: `Bunpō JLPT N${pt.jlpt}`,
    targetSecPerItem: 40,
    blueprint,
  };
}

/**
 * Converts a non-Japanese LangGrammarItem (EN/AR/KO) into a Blueprint-Locked catalog entry.
 */
export function buildEntryFromLangGrammarItem(item: LangGrammarItem): TopicDrillCatalogEntry {
  const validVariants = new Set<string>([
    'toefl-itp',
    'toefl-ibt',
    'ielts',
    'toeic',
    'toafl',
    'topik-1',
    'topik-2',
  ]);
  const examVariants = item.tracks.filter((t) => validVariants.has(t)) as ExamVariantId[];
  const variantId =
    examVariants[0] ??
    (item.lang === 'ar' ? 'toafl' : item.lang === 'ko' ? 'topik-1' : 'toefl-itp');

  const isErrorId =
    item.quiz.questionType === 'error-id' ||
    /\(A\)[\s\S]*\(B\)[\s\S]*\(C\)[\s\S]*\(D\)/i.test(item.quiz.sentence || '');

  const subTypeId = isErrorId
    ? item.lang === 'ar'
      ? 'toafl-error-id'
      : 'written-expression'
    : item.lang === 'ar'
    ? 'toafl-ikmal'
    : item.lang === 'ko'
    ? variantId === 'topik-2'
      ? 'topik2-r-grammar'
      : 'topik1-r-cloze'
    : variantId === 'toeic'
    ? 'toeic-part5'
    : 'structure-completion';

  const canonicalFormat: CanonicalQuestionFormat = isErrorId ? 'error-id' : 'fill-blank';
  const sec = getDefaultSectionForSkill(item.lang, 'grammar');

  const refExample: TopicDrillReferenceExample = {
    title: `Contoh Uji Kaidah: ${item.title}`,
    prompt: item.quiz.sentence || item.examples[0]?.sentence || item.title,
    promptSub: item.quiz.prompt,
    choices: item.quiz.choices,
    correctAnswer: item.quiz.choices[item.quiz.correctIndex],
    breakdown: item.quiz.explanationId || item.explanationId,
  };

  const blueprint: TopicDrillBlueprint = {
    canonicalFormat,
    subTypeId,
    subTypeLabel: `${item.category} · ${item.title}`,
    sectionId: sec.sectionId,
    sectionLabel: sec.sectionLabel,
    formatLabel: FORMAT_LABELS[canonicalFormat],
    formatSummary: FORMAT_SUMMARIES[canonicalFormat],
    officialRubricExample: buildOfficialRubricExample(item.lang, canonicalFormat, subTypeId),
    formulaOrRules: [
      `Rumus: ${item.formula}`,
      `Kaidah: ${item.explanationId}`,
      ...(item.keyTip ? [`Tips Ujian: ${item.keyTip}`] : []),
    ],
    topicFocusSummary: `Uji tepat kaidah "${item.title}" (${item.category}). Semua soal wajib berformat ${FORMAT_LABELS[canonicalFormat]} persis seperti contoh kaidah ini.`,
    referenceExample: refExample,
    includeListening: false,
  };

  return {
    drillTopicKey: makeLangGrammarDrillTopicKey(item.lang, item.id),
    sourceKind: 'grammar-point',
    sourceId: item.id,
    language: item.lang,
    variantId,
    examVariants: examVariants.length > 0 ? examVariants : [variantId],
    skill: 'grammar',
    code: item.category,
    title: item.title,
    subtitle: item.formula,
    categoryLabel: item.category,
    targetSecPerItem: isErrorId ? 40 : 45,
    blueprint,
  };
}

function mapGuideSectionToSkill(sec: ExamSectionBlueprint): TopicDrillSkill | null {
  const cats = sec.skillCategories;
  if (cats.every((c) => c === 'writing' || c === 'speaking')) return null;
  if (cats.includes('listening')) return 'listening';
  if (cats.includes('reading') && !cats.includes('grammar') && !cats.includes('vocab')) {
    return 'reading';
  }
  if (cats.includes('grammar')) return 'grammar';
  if (cats.includes('vocab')) return 'vocab';
  if (cats.includes('reading')) return 'reading';
  return null;
}

/**
 * Converts an official Exam Guide QuestionTypePlaybook into a Blueprint-Locked catalog entry.
 */
export function buildEntryFromGuidePlaybook(
  variantId: ExamVariantId,
  language: SupportedLanguageId,
  examTitle: string,
  section: ExamSectionBlueprint,
  playbook: ExamQuestionTypePlaybook
): TopicDrillCatalogEntry | null {
  const sectionSkill = mapGuideSectionToSkill(section);
  if (!sectionSkill) return null;

  const stLower = (playbook.drillSubTypeId || playbook.id || '').toLowerCase();
  // Skip purely productive writing/speaking playbooks in objective MCQ drill runner
  if (
    /writing|speaking|essay|sseugi|task-1|task-2|independent-speak|integrated-speak|cue-card|insya|kalam|sakubun|kaiwa/.test(
      stLower
    )
  ) {
    return null;
  }

  let skill: TopicDrillSkill = sectionSkill;
  if (/kanji|vocab|moji|synonym|context|mufradat|eohwi/.test(stLower)) skill = 'vocab';
  else if (/bunpou|grammar|structure|written-expression|ikmal|error-id|part5/.test(stLower)) {
    skill = 'grammar';
  } else if (/dokkai|reading|qiraah|part7|ilgi/.test(stLower)) skill = 'reading';
  else if (/choukai|listening|istima|hiwar|deutgi|part1|part2|part3|part4/.test(stLower)) {
    skill = 'listening';
  }

  const ex = playbook.workedExample;
  const hasDialogue = skill === 'listening';
  const hasPassage = skill === 'reading' || (ex.prompt || '').length > 180;

  const { canonicalFormat, resolvedSubTypeId } = inferCanonicalFormatFromExample(
    language,
    skill,
    playbook.drillSubTypeId || playbook.id,
    ex.prompt || '',
    hasDialogue,
    hasPassage
  );

  const refExample: TopicDrillReferenceExample = {
    title: `${playbook.code} · ${playbook.title}`,
    prompt: ex.prompt,
    choices: ex.choices,
    correctAnswer: ex.correctAnswer,
    breakdown: ex.tacticalBreakdown,
  };

  const blueprint: TopicDrillBlueprint = {
    canonicalFormat,
    subTypeId: resolvedSubTypeId,
    subTypeLabel: `${examTitle} · ${playbook.title}`,
    sectionId: playbook.drillSectionId || section.id,
    sectionLabel: section.officialName,
    formatLabel: FORMAT_LABELS[canonicalFormat],
    formatSummary: FORMAT_SUMMARIES[canonicalFormat],
    officialRubricExample: buildOfficialRubricExample(language, canonicalFormat, resolvedSubTypeId),
    formulaOrRules: [
      `Yang Diuji: ${playbook.whatIsTested}`,
      ...playbook.steps.slice(0, 2),
      ...(playbook.commonTraps[0] ? [`Jebakan Resmi: ${playbook.commonTraps[0]}`] : []),
    ],
    topicFocusSummary: `Tipe soal resmi ${examTitle} — ${playbook.code} ${playbook.title}: ${playbook.whatIsTested}`,
    referenceExample: refExample,
    includeListening: canonicalFormat === 'listening',
  };

  return {
    drillTopicKey: makeGuideDrillTopicKey(variantId, playbook.id),
    sourceKind: 'exam-guide-type',
    sourceId: playbook.id,
    language,
    variantId,
    examVariants: [variantId],
    skill,
    code: `${examTitle} · ${playbook.code}`,
    title: playbook.title,
    subtitle: `${section.officialName} · ${playbook.questionCountLabel}`,
    categoryLabel: `${examTitle} · ${section.officialName}`,
    targetSecPerItem: Math.max(20, playbook.idealSecPerItem || section.idealSecPerQuestion || 45),
    blueprint,
  };
}

let cachedSyncEntries: TopicDrillCatalogEntry[] | null = null;

/**
 * Synchronously available entries (Skill Topics + Exam Guide Official Question Types).
 */
export function getSyncTopicDrillCatalog(): TopicDrillCatalogEntry[] {
  if (cachedSyncEntries) return cachedSyncEntries;
  const entries: TopicDrillCatalogEntry[] = [];

  for (const topic of ALL_SKILL_TOPICS) {
    const built = buildEntryFromSkillTopic(topic);
    if (built) entries.push(built);
  }

  for (const guide of Object.values(EXAM_GUIDE_CATALOG)) {
    for (const sec of guide.sections) {
      for (const pb of sec.questionTypes) {
        const built = buildEntryFromGuidePlaybook(
          guide.variantId,
          guide.language,
          guide.title,
          sec,
          pb
        );
        if (built) entries.push(built);
      }
    }
  }

  cachedSyncEntries = entries;
  return entries;
}

const grammarEntriesCache: Partial<Record<SupportedLanguageId, TopicDrillCatalogEntry[]>> = {};

/**
 * Loads Grammar Point entries for a given language (or all 4 languages) with in-memory caching.
 */
export async function loadGrammarDrillEntriesForLanguage(
  language: SupportedLanguageId
): Promise<TopicDrillCatalogEntry[]> {
  if (grammarEntriesCache[language]) {
    return grammarEntriesCache[language]!;
  }

  try {
    if (language === 'ja') {
      const ds = await loadGrammarLevels([5, 4, 3, 2, 1]);
      const built = ds.points.map(buildEntryFromJaGrammarPoint);
      grammarEntriesCache.ja = built;
      return built;
    }
    const items = await getLangGrammarLoader(language).loadAll();
    const built = items.map(buildEntryFromLangGrammarItem);
    grammarEntriesCache[language] = built;
    return built;
  } catch {
    return [];
  }
}

/**
 * Loads the complete Unified Topic Drill Catalog for the selected language scope.
 */
export async function loadUnifiedTopicDrillCatalog(
  scope: 'all' | SupportedLanguageId
): Promise<TopicDrillCatalogEntry[]> {
  const syncAll = getSyncTopicDrillCatalog();
  const syncFiltered =
    scope === 'all' ? syncAll : syncAll.filter((e) => e.language === scope);

  const langsToLoad: SupportedLanguageId[] =
    scope === 'all' ? ['ja', 'en', 'ar', 'ko'] : [scope];

  const grammarChunks = await Promise.all(
    langsToLoad.map((lang) => loadGrammarDrillEntriesForLanguage(lang))
  );

  return [...syncFiltered, ...grammarChunks.flat()];
}

/**
 * Resolves a single TopicDrillCatalogEntry by its stable `drillTopicKey`.
 */
export async function resolveTopicDrillEntryByKey(
  drillTopicKey: string
): Promise<TopicDrillCatalogEntry | null> {
  const syncHit = getSyncTopicDrillCatalog().find((e) => e.drillTopicKey === drillTopicKey);
  if (syncHit) return syncHit;

  if (drillTopicKey.startsWith('grammar:ja:')) {
    const entries = await loadGrammarDrillEntriesForLanguage('ja');
    return entries.find((e) => e.drillTopicKey === drillTopicKey) ?? null;
  }
  if (drillTopicKey.startsWith('grammar:en:')) {
    const entries = await loadGrammarDrillEntriesForLanguage('en');
    return entries.find((e) => e.drillTopicKey === drillTopicKey) ?? null;
  }
  if (drillTopicKey.startsWith('grammar:ar:')) {
    const entries = await loadGrammarDrillEntriesForLanguage('ar');
    return entries.find((e) => e.drillTopicKey === drillTopicKey) ?? null;
  }
  if (drillTopicKey.startsWith('grammar:ko:')) {
    const entries = await loadGrammarDrillEntriesForLanguage('ko');
    return entries.find((e) => e.drillTopicKey === drillTopicKey) ?? null;
  }

  return null;
}
