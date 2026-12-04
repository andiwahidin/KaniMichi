import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Volume2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SupportedLanguageId } from '../types/language';
import type { GlossaryEntry } from '../types/scriptBootcamp';
import { formatArabicDisplay, hasArabicScript } from '../utils/arabic';
import { speakText } from '../utils/audio';
import { tokenizeClickableText } from '../utils/wordGlossaryEngine';

interface InteractiveGlossaryTextProps {
  text: string;
  language: SupportedLanguageId;
  showHarakat?: boolean;
  extraEntries?: GlossaryEntry[];
  className?: string;
  showHintFooter?: boolean;
}

const LANG_LOCALE: Record<SupportedLanguageId, string> = {
  ja: 'ja-JP',
  en: 'en-US',
  ar: 'ar-SA',
  ko: 'ko-KR',
};

export const InteractiveGlossaryText: React.FC<InteractiveGlossaryTextProps> = ({
  text,
  language,
  showHarakat = true,
  extraEntries,
  className = '',
  showHintFooter = false,
}) => {
  const { state, toggleSavedGlossaryWord } = useApp();
  const [selectedEntry, setSelectedEntry] = useState<GlossaryEntry | null>(null);

  const tokens = useMemo(
    () => tokenizeClickableText(text, language, extraEntries),
    [text, language, extraEntries]
  );

  const hasClickableWords = useMemo(() => tokens.some((t) => Boolean(t.entry)), [tokens]);
  const isArabic = language === 'ar' || hasArabicScript(text);
  const locale = LANG_LOCALE[language];

  const savedList = state.savedGlossaryWords ?? [];
  const isEntrySaved = (entry: GlossaryEntry): boolean =>
    savedList.some(
      (w) => w.language === entry.language && w.term.toLowerCase() === entry.term.toLowerCase()
    );

  return (
    <div className="space-y-2.5">
      <div
        dir={isArabic ? 'rtl' : 'ltr'}
        className={`${
          isArabic
            ? 'font-arabic text-lg sm:text-xl leading-[2.15] text-right'
            : 'text-sm sm:text-base leading-relaxed'
        } ${className}`}
      >
        {tokens.map((tk, idx) => {
          const display =
            language === 'ar' ? formatArabicDisplay(tk.text, showHarakat) : tk.text;
          if (!tk.entry) {
            return <React.Fragment key={idx}>{display}</React.Fragment>;
          }
          const isSelected = selectedEntry?.term === tk.entry.term;
          return (
            <button
              key={idx}
              type="button"
              onClick={() =>
                setSelectedEntry((prev) =>
                  prev?.term === tk.entry!.term ? null : tk.entry!
                )
              }
              title={`Klik untuk arti: ${tk.entry.meaningId}`}
              className={`inline cursor-pointer rounded-xs border-b border-dotted px-0.5 transition-colors ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-100/80 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-900/60 dark:text-indigo-100'
                  : 'border-indigo-400/70 hover:bg-indigo-50 dark:border-indigo-400/50 dark:hover:bg-indigo-950/50'
              }`}
            >
              {display}
            </button>
          );
        })}
      </div>

      {showHintFooter && hasClickableWords && !selectedEntry && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Klik kata bergaris titik-titik untuk melihat arti Bahasa Indonesia, cara baca, dan simpan ke catatan review.
        </p>
      )}

      {/* Zero-Latency Inline Popover Card */}
      {selectedEntry && (
        <div
          role="region"
          aria-label="Kamus Klik-Kata"
          className="rounded-xl border border-indigo-200 bg-indigo-50/75 p-3.5 text-left shadow-xs dark:border-indigo-800 dark:bg-indigo-950/50"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-2">
                <span
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`font-bold text-slate-900 dark:text-white ${
                    isArabic ? 'font-arabic text-xl' : 'text-base'
                  }`}
                >
                  {selectedEntry.term}
                </span>
                {selectedEntry.reading && selectedEntry.reading !== selectedEntry.term && (
                  <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                    {selectedEntry.reading}
                  </span>
                )}
                {selectedEntry.partOfSpeech && (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    · {selectedEntry.partOfSpeech}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {selectedEntry.meaningId}
              </p>
              {selectedEntry.rootOrBreakdown && (
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Bedah unsur: {selectedEntry.rootOrBreakdown}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => speakText(selectedEntry.term, locale, 0.88)}
                aria-label="Putar pengucapan kata"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => toggleSavedGlossaryWord(selectedEntry)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  isEntrySaved(selectedEntry)
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300'
                }`}
              >
                {isEntrySaved(selectedEntry) ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    <span>Tersimpan</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>Simpan</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                aria-label="Tutup kamus kata"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
