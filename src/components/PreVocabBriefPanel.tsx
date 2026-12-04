import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookMarked,
  ChevronDown,
  ChevronUp,
  Languages,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SupportedLanguageId } from '../types/language';
import type { GlossaryEntry } from '../types/scriptBootcamp';
import { formatArabicDisplay } from '../utils/arabic';
import { speakText } from '../utils/audio';
import { buildSentenceBreakdown } from '../utils/wordGlossaryEngine';

const LANG_LOCALE: Record<SupportedLanguageId, string> = {
  ja: 'ja-JP',
  en: 'en-US',
  ar: 'ar-SA',
  ko: 'ko-KR',
};

interface PreVocabBriefPanelProps {
  entries: GlossaryEntry[];
  language: SupportedLanguageId;
  showHarakat?: boolean;
  defaultOpen?: boolean;
  subtitle?: string;
}

export const PreVocabBriefPanel: React.FC<PreVocabBriefPanelProps> = ({
  entries,
  language,
  showHarakat = true,
  defaultOpen = true,
  subtitle = 'Pelajari kosakata kunci berikut terlebih dahulu agar Anda memahami makna penuh bacaan, percakapan audio, dan opsi soal tanpa menebak-nebak.',
}) => {
  const { state, toggleSavedGlossaryWord } = useApp();
  const [open, setOpen] = useState(defaultOpen);

  if (entries.length === 0) return null;

  const isArabic = language === 'ar';
  const locale = LANG_LOCALE[language];
  const savedList = state.savedGlossaryWords ?? [];

  const isSaved = (entry: GlossaryEntry) =>
    savedList.some(
      (w) => w.language === entry.language && w.term.toLowerCase() === entry.term.toLowerCase()
    );

  return (
    <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/45 dark:border-indigo-900/70 dark:bg-indigo-950/25">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <BookMarked className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
              Bekal Kosakata Kunci (Pra-Kosakata · {entries.length} Istilah)
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
              {subtitle}
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="border-t border-indigo-200/70 px-4 py-3.5 dark:border-indigo-900/60">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {entries.map((entry, idx) => {
              const bookmarked = isSaved(entry);
              const displayTerm = isArabic
                ? formatArabicDisplay(entry.term, showHarakat)
                : entry.term;
              return (
                <div
                  key={`${entry.term}-${idx}`}
                  className="flex items-start justify-between gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <span
                        dir={isArabic ? 'rtl' : 'ltr'}
                        className={`font-bold text-slate-900 dark:text-white ${
                          isArabic ? 'font-arabic text-base' : 'text-sm'
                        }`}
                      >
                        {displayTerm}
                      </span>
                      {entry.reading && entry.reading !== entry.term && (
                        <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                          {entry.reading}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                      {entry.meaningId}
                    </p>
                    {entry.rootOrBreakdown && (
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {entry.rootOrBreakdown}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakText(entry.term, locale, 0.88)}
                      aria-label={`Putar pengucapan ${entry.term}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-300"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSavedGlossaryWord(entry)}
                      aria-label={bookmarked ? 'Hapus dari catatan' : 'Simpan ke catatan review'}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition ${
                        bookmarked
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {bookmarked ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface SentenceBreakdownPanelProps {
  text: string;
  translationId?: string;
  language: SupportedLanguageId;
  showHarakat?: boolean;
  extraEntries?: GlossaryEntry[];
}

export const SentenceBreakdownPanel: React.FC<SentenceBreakdownPanelProps> = ({
  text,
  translationId,
  language,
  showHarakat = true,
  extraEntries,
}) => {
  const [open, setOpen] = useState(false);

  const items = useMemo(
    () => buildSentenceBreakdown(text, translationId, language, extraEntries),
    [text, translationId, language, extraEntries]
  );

  if (items.length === 0) return null;
  const isArabic = language === 'ar';

  return (
    <div className="pt-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
      >
        <Languages className="h-3.5 w-3.5" />
        <span>
          {open
            ? 'Tutup Bedah Arti Per Kalimat'
            : `Bedah Arti Per Kalimat (${items.length} kalimat)`}
        </span>
      </button>

      {open && (
        <div className="mt-2.5 space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-100 bg-slate-50/75 p-3 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div className="text-[11px] font-bold text-slate-400 tabular-nums">
                Kalimat {idx + 1}
              </div>
              <p
                dir={isArabic ? 'rtl' : 'ltr'}
                className={`mt-1 font-medium text-slate-900 dark:text-white ${
                  isArabic ? 'font-arabic text-base leading-loose text-right' : 'text-sm'
                }`}
              >
                {isArabic ? formatArabicDisplay(item.original, showHarakat) : item.original}
              </p>
              <p className="mt-1.5 text-xs text-indigo-700 dark:text-indigo-300">
                <span className="font-semibold">Unsur & Frasa: </span>
                {item.chunks}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Arti Utuh:{' '}
                </span>
                {item.translationId}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
