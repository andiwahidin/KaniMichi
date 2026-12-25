import type { CefrLevel, DualLabelMeta, UsageScope } from '../types/foundation';
import type { GrammarPoint, JlptLevel } from '../types/grammar';
import type { KanaVocabItem } from '../types/kanaVocab';
import type { LangGrammarItem, LangVocabItem, NonJaLanguageId } from '../types/language';
import type { CurriculumItem } from '../types/curriculum';

export const USAGE_SCOPE_LABEL: Record<UsageScope, string> = {
  'umum-dasar': 'Umum/Dasar',
  'umum-dan-ujian': 'Harian + Ujian',
  'khusus-ujian': 'Khusus Ujian',
};

export const CEFR_ORDER: CefrLevel[] = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function jlptToCefr(jlpt?: number): CefrLevel {
  switch (jlpt) {
    case 5:
      return 'A1';
    case 4:
      return 'A2';
    case 3:
      return 'B1';
    case 2:
      return 'B2';
    case 1:
      return 'C1';
    default:
      return 'A2';
  }
}

export function jlptToUsageScope(jlpt?: number): UsageScope {
  if (jlpt === 5) return 'umum-dasar';
  if (jlpt === 4 || jlpt === 3) return 'umum-dan-ujian';
  return 'khusus-ujian';
}

export function formatDualLabelLine(meta: Pick<DualLabelMeta, 'usageScope' | 'cefrLevel' | 'examLevelLabel'>): string {
  const parts = [USAGE_SCOPE_LABEL[meta.usageScope], meta.cefrLevel];
  if (meta.examLevelLabel) parts.push(meta.examLevelLabel);
  return parts.join(' · ');
}

export function getDualLabelForJaCurriculum(item: CurriculumItem): DualLabelMeta {
  if (item.usageScope && item.cefrLevel) {
    return {
      usageScope: item.usageScope,
      cefrLevel: item.cefrLevel,
      examLevelLabel: item.examLevelLabel ?? (item.jlpt ? `JLPT N${item.jlpt}` : null),
      frequencyRank: item.frequencyRank,
    };
  }
  const jlpt =
    item.jlpt ??
    (item.level <= 10 ? 5 : item.level <= 24 ? 4 : item.level <= 38 ? 3 : item.level <= 50 ? 2 : 1);
  return {
    usageScope: jlptToUsageScope(jlpt),
    cefrLevel: jlptToCefr(jlpt),
    examLevelLabel: `JLPT N${jlpt}`,
    frequencyRank: item.level * 100,
  };
}

export function getDualLabelForKanaVocab(item: KanaVocabItem): DualLabelMeta {
  if (item.usageScope && item.cefrLevel) {
    return {
      usageScope: item.usageScope,
      cefrLevel: item.cefrLevel,
      examLevelLabel: item.examLevelLabel ?? `JLPT N${item.jlpt}`,
      frequencyRank: item.frequencyRank,
    };
  }
  return {
    usageScope: item.jlpt >= 4 ? 'umum-dan-ujian' : item.jlpt === 3 ? 'umum-dan-ujian' : 'khusus-ujian',
    cefrLevel: jlptToCefr(item.jlpt),
    examLevelLabel: `JLPT N${item.jlpt}`,
    frequencyRank: (6 - item.jlpt) * 200 + item.order,
  };
}

export function getDualLabelForJaGrammar(point: GrammarPoint): DualLabelMeta {
  if (point.usageScope && point.cefrLevel) {
    return {
      usageScope: point.usageScope,
      cefrLevel: point.cefrLevel,
      examLevelLabel: point.examLevelLabel ?? `JLPT N${point.jlpt}`,
    };
  }
  const lvl = point.jlpt as JlptLevel;
  return {
    usageScope: lvl === 5 ? 'umum-dasar' : lvl >= 3 ? 'umum-dan-ujian' : 'khusus-ujian',
    cefrLevel: jlptToCefr(lvl),
    examLevelLabel: `JLPT N${lvl}`,
  };
}

function inferExamLabelForNonJa(lang: NonJaLanguageId, tracks: string[]): string | null {
  if (tracks.length === 0) return null;
  if (lang === 'ko') {
    if (tracks.some((t) => /topik-?1/i.test(t))) return 'TOPIK I';
    if (tracks.some((t) => /topik-?2/i.test(t))) return 'TOPIK II';
    return 'TOPIK';
  }
  if (lang === 'ar') {
    if (tracks.some((t) => /toafl/i.test(t))) return 'TOAFL';
    return null;
  }
  // English
  const labels: string[] = [];
  if (tracks.some((t) => /toeic/i.test(t))) labels.push('TOEIC');
  if (tracks.some((t) => /toefl-itp/i.test(t))) labels.push('TOEFL ITP');
  if (tracks.some((t) => /toefl-ibt/i.test(t))) labels.push('TOEFL iBT');
  if (tracks.some((t) => /ielts/i.test(t))) labels.push('IELTS');
  return labels.slice(0, 2).join(' / ') || null;
}

export function getDualLabelForLangVocab(item: LangVocabItem): DualLabelMeta {
  if (item.usageScope && item.cefrLevel) {
    return {
      usageScope: item.usageScope,
      cefrLevel: item.cefrLevel,
      examLevelLabel: item.examLevelLabel ?? inferExamLabelForNonJa(item.lang, item.tracks),
      frequencyRank: item.frequencyRank ?? item.order,
    };
  }
  const examLevelLabel = inferExamLabelForNonJa(item.lang, item.tracks);
  if (item.lang === 'ko') {
    const isTopik1 = item.tracks.some((t) => /topik-?1/i.test(t));
    return {
      usageScope: isTopik1 ? 'umum-dan-ujian' : 'khusus-ujian',
      cefrLevel: isTopik1 ? 'A2' : item.order > 40 ? 'C1' : 'B2',
      examLevelLabel,
      frequencyRank: item.order,
    };
  }
  if (item.lang === 'ar') {
    const isBasic = item.order <= 30;
    return {
      usageScope: isBasic ? 'umum-dan-ujian' : 'khusus-ujian',
      cefrLevel: isBasic ? 'B1' : item.order <= 70 ? 'B2' : 'C1',
      examLevelLabel,
      frequencyRank: item.order,
    };
  }
  // EN legacy items are mostly B1-C1 exam-track
  const isAcademic = item.tracks.some((t) => /ielts|toefl/i.test(t));
  return {
    usageScope: item.order <= 35 ? 'umum-dan-ujian' : 'khusus-ujian',
    cefrLevel: item.order <= 30 ? 'B1' : isAcademic && item.order > 80 ? 'C1' : 'B2',
    examLevelLabel,
    frequencyRank: item.order,
  };
}

export function getDualLabelForLangGrammar(item: LangGrammarItem): DualLabelMeta {
  if (item.usageScope && item.cefrLevel) {
    return {
      usageScope: item.usageScope,
      cefrLevel: item.cefrLevel,
      examLevelLabel: item.examLevelLabel ?? inferExamLabelForNonJa(item.lang, item.tracks),
    };
  }
  const examLevelLabel = inferExamLabelForNonJa(item.lang, item.tracks);
  if (item.lang === 'ko') {
    const isTopik1 = item.tracks.some((t) => /topik-?1/i.test(t));
    return {
      usageScope: isTopik1 ? 'umum-dan-ujian' : 'khusus-ujian',
      cefrLevel: isTopik1 ? 'A2' : 'B2',
      examLevelLabel,
    };
  }
  if (item.lang === 'ar') {
    return {
      usageScope: item.order <= 20 ? 'umum-dan-ujian' : 'khusus-ujian',
      cefrLevel: item.order <= 20 ? 'B1' : item.order <= 45 ? 'B2' : 'C1',
      examLevelLabel,
    };
  }
  return {
    usageScope: item.order <= 20 ? 'umum-dan-ujian' : 'khusus-ujian',
    cefrLevel: item.order <= 20 ? 'B1' : item.order <= 45 ? 'B2' : 'C1',
    examLevelLabel,
  };
}

/**
 * Normalize/compare array of tokens deterministically for Word Assembly checks.
 */
export function isTokenSequenceEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].trim() !== b[i].trim()) return false;
  }
  return true;
}
