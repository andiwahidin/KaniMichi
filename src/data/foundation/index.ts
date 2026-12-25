import type { FoundationPackData } from '../../types/foundation';
import type { SupportedLanguageId } from '../../types/language';

const cache: Partial<Record<SupportedLanguageId, FoundationPackData>> = {};

/**
 * Lazy-load the zero-to-A2 foundation pack (everyday core vocab + 6 basic sentence-building grammar units)
 * for any of the 4 supported languages so the initial bundle stays lightweight.
 */
export async function loadFoundationPack(
  lang: SupportedLanguageId
): Promise<FoundationPackData> {
  const cached = cache[lang];
  if (cached) return cached;

  let loaded: FoundationPackData;
  switch (lang) {
    case 'ja': {
      const m = await import('./jaFoundation');
      loaded = m.JA_FOUNDATION_PACK;
      break;
    }
    case 'en': {
      const m = await import('./enFoundation');
      loaded = m.EN_FOUNDATION_PACK;
      break;
    }
    case 'ar': {
      const m = await import('./arFoundation');
      loaded = m.AR_FOUNDATION_PACK;
      break;
    }
    case 'ko': {
      const m = await import('./koFoundation');
      loaded = m.KO_FOUNDATION_PACK;
      break;
    }
  }
  cache[lang] = loaded;
  return loaded;
}

export const FOUNDATION_UNIT_IDS_BY_LANG: Record<SupportedLanguageId, string[]> = {
  ja: ['FGR-JA-01', 'FGR-JA-02', 'FGR-JA-03', 'FGR-JA-04', 'FGR-JA-05', 'FGR-JA-06'],
  en: ['FGR-EN-01', 'FGR-EN-02', 'FGR-EN-03', 'FGR-EN-04', 'FGR-EN-05', 'FGR-EN-06'],
  ar: ['FGR-AR-01', 'FGR-AR-02', 'FGR-AR-03', 'FGR-AR-04', 'FGR-AR-05', 'FGR-AR-06'],
  ko: ['FGR-KO-01', 'FGR-KO-02', 'FGR-KO-03', 'FGR-KO-04', 'FGR-KO-05', 'FGR-KO-06'],
};

export function getFoundationGrammarMetaSummary(lang: SupportedLanguageId): {
  unitCount: number;
  label: string;
} {
  const labels: Record<SupportedLanguageId, string> = {
    ja: 'Pra-N5 · Rangkai Kalimat SOV & Partikel',
    en: 'Pre-A1/A2 · SVO, To Be, Present & Past',
    ar: 'Pre-A1/A2 · Ismiyyah, Harf Jar & Fi’il',
    ko: 'Pre-A1/A2 · Batchim, Partikel & 아/어요',
  };
  return {
    unitCount: FOUNDATION_UNIT_IDS_BY_LANG[lang].length,
    label: labels[lang],
  };
}
