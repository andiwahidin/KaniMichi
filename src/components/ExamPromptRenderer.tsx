import React from 'react';
import type { ExamPackageQuestion, ExamStarTemplate } from '../types/examPackage';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'];
const TOPIK_CIRCLED = ['①', '②', '③', '④', '⑤'];

/**
 * Returns authentic exam option numbering:
 * - JLPT (ja): 1, 2, 3, 4
 * - TOPIK (ko): ①, ②, ③, ④
 * - TOEFL / IELTS / TOEIC / TOAFL (en / ar): A, B, C, D (or 1..3 for TFNG)
 */
export function getExamChoiceBadge(
  language: string | undefined,
  index: number,
  format?: string
): string {
  if (format === 'tfng') return String(index + 1);
  if (language === 'ja') return String(index + 1);
  if (language === 'ko') return TOPIK_CIRCLED[index] ?? String(index + 1);
  return CHOICE_LETTERS[index] ?? String(index + 1);
}

interface ExamFormattedTextProps {
  text: string;
  /** Optional explicit phrase to underline when text lacks explicit <u>...</u> markup */
  autoUnderlineTarget?: string | null;
  /** Optional transformer (e.g. Arabic harakat toggle) applied to plain text runs */
  transformText?: (raw: string) => string;
  /** When true (e.g. JLPT rubric "＿＿＿のことば..."), render ＿＿＿ as a compact underline cue instead of a fill-in-the-blank gap */
  compactRubric?: boolean;
}

const UNDERLINE_CUE_RE =
  /garis\s*bawah|digaris\s*bawah|bergaris|underlin|밑줄|下線|تحته\s*خط|تحتها\s*خط|読み方|漢字で書|意味に最も近い|closest in meaning|مرادف|تعبير/i;

const INSTRUCTION_START_RE =
  /^(pilihlah|pilih\b|tentukan|lengkapilah|lengkapi\b|identifikasi|cari\b|temukan|susunlah|susun\b|baca\b|bacalah|dengarkan|simaklah|jawablah|arti kata\s*:|makna kata\s*:|choose\b|select\b|identify\b|complete\b|read\b|listen\b|find\b|determine\b|次の|文を聞いて|[＿_]{2,}のことば|（\s*）に入れ|\(\s*\)에|다음을|밑줄|اختر|اقرأ|استمع)/i;

/**
 * Extracts a quoted or parenthesized target word/phrase from an instruction
 * (e.g. "Pilihlah cara baca kanji yang digarisbawahi (今)." -> "今")
 */
function extractTargetFromInstruction(instruction: string): {
  target: string | null;
  cleanedInstruction: string;
} {
  if (!instruction || !UNDERLINE_CUE_RE.test(instruction)) {
    return { target: null, cleanedInstruction: instruction };
  }

  // Pattern 1: trailing or inline parenthesized target like "(今)" or "（今）"
  const parenMatch = instruction.match(/\s*[（(]([^()（）]{1,40})[)）](?=\s*[.。?!؟]?\s*$)/);
  if (parenMatch && parenMatch[1]) {
    const candidate = parenMatch[1].trim();
    // Skip generic option labels like "(A/B/C/D)" or "(1-4)"
    if (candidate && !/^[A-D]([\s/,&-]+[A-D])+$/i.test(candidate) && !/^\d+[-–]\d+$/.test(candidate)) {
      const cleaned = instruction
        .replace(parenMatch[0], '')
        .replace(/\s+([.。?!؟])$/, '$1')
        .trim();
      return { target: candidate, cleanedInstruction: cleaned };
    }
  }

  // Pattern 2: Japanese/Arabic/English quotes 「...」 / «...» / "..." / '...'
  const quoteMatch = instruction.match(/[「『«"']([^「」『』«»"']{1,40})[」』»"']/);
  if (quoteMatch && quoteMatch[1]) {
    const candidate = quoteMatch[1].trim();
    if (candidate && !/^[A-D]$/i.test(candidate)) {
      return { target: candidate, cleanedInstruction: instruction };
    }
  }

  return { target: null, cleanedInstruction: instruction };
}

function hasExplicitUnderlineMarkup(text: string): boolean {
  return /<u>[\s\S]+?<\/u>|__[^_\s][^_]*?__/i.test(text);
}

/**
 * Injects <u>...</u> around the first occurrence of `target` if not already marked up.
 */
function applyAutoUnderline(text: string, target: string | null | undefined): {
  text: string;
  applied: boolean;
} {
  if (!target || !text || hasExplicitUnderlineMarkup(text)) {
    return { text, applied: false };
  }
  const idx = text.indexOf(target);
  if (idx === -1) {
    return { text, applied: false };
  }
  const before = text.slice(0, idx);
  const after = text.slice(idx + target.length);
  return {
    text: `${before}<u>${target}</u>${after}`,
    applied: true,
  };
}

/**
 * Detects an inline JLPT star-sorting pattern (e.g. "きのう わたしは ＿＿ ＿＿ ★ ＿＿ 買いました。")
 * and renders authentic 4-slot JLPT exam underlines with highlighted ★ slot.
 */
const INLINE_STAR_SLOTS_RE =
  /(?:(?:[＿_]{2,}|[（(][\s　]*[)）])\s*){1,3}[★☆]\s*(?:(?:[＿_]{2,}|[（(][\s　]*[)）])\s*){0,3}/;

function renderInlineStarSlots(rawSlots: string, keyPrefix: string): React.ReactNode {
  const tokenMatches = rawSlots.match(/[＿_]{2,}|[（(][\s　]*[)）]|[★☆]/g) ?? [];
  if (tokenMatches.length < 2) return rawSlots;
  return (
    <span key={keyPrefix} className="inline-flex flex-wrap items-baseline gap-1.5 mx-1.5 align-baseline">
      {tokenMatches.map((tok, i) => {
        const isStar = tok === '★' || tok === '☆';
        return (
          <span
            key={`${keyPrefix}-s-${i}`}
            className={`inline-flex items-center justify-center min-w-[2.6rem] sm:min-w-[3.1rem] px-2 py-0.5 border-b-2 text-center font-bold leading-none ${
              isStar
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/80 dark:bg-amber-950/50 rounded-t'
                : 'border-slate-500 dark:border-slate-400 text-transparent select-none'
            }`}
          >
            {isStar ? '★' : '＿＿'}
          </span>
        );
      })}
    </span>
  );
}

/**
 * Pure React inline token renderer for authentic exam typography:
 * - <u>...</u> or __...__ (optionally followed by (A)/(B)/(C)/(D) for Error ID)
 * - **...** bold emphasis
 * - Inline JLPT ★ star-sorting bars (＿＿ ＿＿ ★ ＿＿)
 * - Numbered cloze blanks ([ 1 ], [1])
 * - Authentic fill-in-the-blank boxes (（　　　）, (   ), ______)
 */
export const ExamFormattedText: React.FC<ExamFormattedTextProps> = ({
  text,
  autoUnderlineTarget,
  transformText,
  compactRubric = false,
}) => {
  const safeTransform = transformText ?? ((s: string) => s);
  const { text: processed } = applyAutoUnderline(text, autoUnderlineTarget);

  // Combined tokenizer ordered by specificity
  const TOKEN_RE = new RegExp(
    [
      // 1. <u>...</u> optionally followed by error-id label (A)/(B)/(C)/(D)
      '(<u>([\\s\\S]+?)<\\/u>(?:\\s*[（(]([A-D])[)）])?)',
      // 2. __...__ markdown-style underline (not pure blank ____) optionally followed by (A)-(D)
      '(__([^_\\s][^_]*?)__(?:\\s*[（(]([A-D])[)）])?)',
      // 3. Inline JLPT star-sorting bar
      `(${INLINE_STAR_SLOTS_RE.source})`,
      // 4. **...** bold
      '(\\*\\*([^\\*]+?)\\*\\*)',
      // 5. Numbered cloze blank [ 1 ] or [1]
      '(\\[\\s*(\\d{1,2})\\s*\\])',
      // 6. Parenthesized blank （　　　） or (   )
      '([（(][\\s　]{2,}[)）])',
      // 7. Underscore blank ___ or ______
      '([_＿]{3,})',
    ].join('|'),
    'gi'
  );

  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = TOKEN_RE.exec(processed)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(
        <React.Fragment key={`t-${tokenIdx++}`}>
          {safeTransform(processed.slice(lastIdx, match.index))}
        </React.Fragment>
      );
    }

    const full = match[0];

    if (match[1] !== undefined) {
      // <u>...</u> (+ optional (A)-(D))
      const inner = match[2] ?? '';
      const segLabel = match[3];
      if (segLabel) {
        nodes.push(
          <span
            key={`u-${tokenIdx++}`}
            className="inline-flex flex-col items-center align-top mx-1 leading-snug"
          >
            <span className="border-b-2 border-slate-900 dark:border-sky-400 px-1 pb-0.5 font-bold text-slate-950 dark:text-white">
              {safeTransform(inner)}
            </span>
            <span className="text-[11px] font-mono-num font-extrabold text-sky-700 dark:text-sky-300 mt-0.5 leading-none">
              ({segLabel.toUpperCase()})
            </span>
          </span>
        );
      } else {
        nodes.push(
          <span
            key={`u-${tokenIdx++}`}
            className="inline border-b-2 border-slate-900 dark:border-sky-400 pb-[2px] px-[1px] font-extrabold text-slate-950 dark:text-white"
          >
            {safeTransform(inner)}
          </span>
        );
      }
    } else if (match[4] !== undefined) {
      // __...__ (+ optional (A)-(D))
      const inner = match[5] ?? '';
      const segLabel = match[6];
      if (segLabel) {
        nodes.push(
          <span
            key={`u2-${tokenIdx++}`}
            className="inline-flex flex-col items-center align-top mx-1 leading-snug"
          >
            <span className="border-b-2 border-slate-900 dark:border-sky-400 px-1 pb-0.5 font-bold text-slate-950 dark:text-white">
              {safeTransform(inner)}
            </span>
            <span className="text-[11px] font-mono-num font-extrabold text-sky-700 dark:text-sky-300 mt-0.5 leading-none">
              ({segLabel.toUpperCase()})
            </span>
          </span>
        );
      } else {
        nodes.push(
          <span
            key={`u2-${tokenIdx++}`}
            className="inline border-b-2 border-slate-900 dark:border-sky-400 pb-[2px] px-[1px] font-extrabold text-slate-950 dark:text-white"
          >
            {safeTransform(inner)}
          </span>
        );
      }
    } else if (match[7] !== undefined && /[★☆]/.test(match[7])) {
      nodes.push(renderInlineStarSlots(match[7], `star-${tokenIdx++}`));
    } else if (match[8] !== undefined) {
      nodes.push(
        <strong key={`b-${tokenIdx++}`} className="font-extrabold text-slate-950 dark:text-white">
          {safeTransform(match[9] ?? '')}
        </strong>
      );
    } else if (match[10] !== undefined) {
      const num = match[11] ?? '';
      nodes.push(
        <span
          key={`clz-${tokenIdx++}`}
          className="inline-flex items-center justify-center min-w-[2.1rem] px-1.5 py-0.5 mx-1 rounded border-2 border-slate-700 dark:border-sky-400 bg-white dark:bg-slate-900 text-xs font-mono-num font-extrabold text-slate-900 dark:text-sky-200 align-baseline"
        >
          {num}
        </span>
      );
    } else if (match[12] !== undefined) {
      nodes.push(
        <span
          key={`pblank-${tokenIdx++}`}
          aria-label="bagian kosong"
          className="inline-flex items-center justify-center min-w-[3.4rem] px-2 py-0.5 mx-1 rounded border border-slate-400 dark:border-slate-500 bg-white dark:bg-slate-900/90 text-xs font-mono-num text-slate-400 dark:text-slate-500 align-baseline select-none"
        >
          (&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)
        </span>
      );
    } else if (match[13] !== undefined) {
      nodes.push(
        <span
          key={`ublank-${tokenIdx++}`}
          aria-label="bagian bergaris bawah"
          className={
            compactRubric
              ? 'inline-block w-8 mx-0.5 border-b-2 border-slate-700 dark:border-sky-400 align-baseline select-none'
              : 'inline-block min-w-[4.5rem] mx-1.5 border-b-2 border-slate-700 dark:border-slate-300 align-baseline select-none'
          }
        >
          &nbsp;
        </span>
      );
    } else {
      nodes.push(<React.Fragment key={`f-${tokenIdx++}`}>{safeTransform(full)}</React.Fragment>);
    }

    lastIdx = TOKEN_RE.lastIndex;
  }

  if (lastIdx < processed.length) {
    nodes.push(
      <React.Fragment key={`tail-${tokenIdx++}`}>
        {safeTransform(processed.slice(lastIdx))}
      </React.Fragment>
    );
  }

  return <>{nodes}</>;
};

interface ExamPromptRendererProps {
  prompt: string;
  promptSub?: string;
  format?: string;
  errorSentenceParts?: ExamPackageQuestion['errorSentenceParts'];
  starTemplate?: ExamStarTemplate;
  isArabic?: boolean;
  transformText?: (raw: string) => string;
}

/**
 * Renders exam questions in authentic test-booklet layout:
 * - Rubric / instruction neatly at top
 * - Actual exam sentence inside prominent paper-like box with real underlines,
 *   fill-in-the-blank boxes, JLPT ★ slots, or TOEFL/TOAFL (A)-(D) underlined segments.
 */
export const ExamPromptRenderer: React.FC<ExamPromptRendererProps> = ({
  prompt,
  promptSub,
  format,
  errorSentenceParts,
  starTemplate,
  isArabic = false,
  transformText,
}) => {
  const safeTransform = transformText ?? ((s: string) => s);
  const trimmedPrompt = (prompt || '').trim();
  const trimmedSub = (promptSub || '').trim();

  // Detect whether `promptSub` is an Indonesian/English instruction while `prompt` is the actual exam sentence
  // (e.g. AI Bank: prompt = "今、何時ですか。", promptSub = "Pilihlah cara baca kanji yang digarisbawahi (今).")
  const subIsInstruction =
    Boolean(trimmedSub) &&
    !errorSentenceParts &&
    !starTemplate &&
    INSTRUCTION_START_RE.test(trimmedSub) &&
    !INSTRUCTION_START_RE.test(trimmedPrompt);

  // Extract auto-underline target from whichever field acts as the instruction
  const extractedFromSub = extractTargetFromInstruction(trimmedSub);
  const extractedFromPrompt = extractTargetFromInstruction(trimmedPrompt);

  // Case A: prompt = actual exam sentence, promptSub = instruction (AI Bank / Drilling)
  if (subIsInstruction) {
    const inferred = applyAutoUnderline(trimmedPrompt, extractedFromSub.target);
    const displayInstruction = inferred.applied ? extractedFromSub.cleanedInstruction : trimmedSub;

    return (
      <div className="space-y-3 min-w-0">
        <p
          dir="ltr"
          className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed break-words"
        >
          {displayInstruction}
        </p>

        <div
          dir={isArabic ? 'rtl' : 'ltr'}
          className={`p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white leading-loose break-words whitespace-pre-line ${
            isArabic
              ? 'font-arabic text-xl sm:text-2xl text-right'
              : 'text-base sm:text-xl font-semibold tracking-wide'
          }`}
        >
          <ExamFormattedText
            text={inferred.text}
            transformText={safeTransform}
          />
        </div>
      </div>
    );
  }

  // Case B: Official exam package layout (prompt = rubric/question, optional structured parts or promptSub sentence)
  const promptAutoUnderline =
    !hasExplicitUnderlineMarkup(trimmedPrompt) && extractedFromPrompt.target
      ? extractedFromPrompt.target
      : null;

  const subAutoUnderline =
    trimmedSub && !hasExplicitUnderlineMarkup(trimmedSub)
      ? extractedFromPrompt.target || extractedFromSub.target
      : null;

  const subIsGloss = /^arti kata\s*:|^makna kata\s*:/i.test(trimmedSub);

  const hasSeparateSentenceBox =
    Boolean(trimmedSub && !subIsGloss) ||
    Boolean(format === 'error-id' && errorSentenceParts) ||
    Boolean(format === 'star-order' && starTemplate);
  const promptIsRubric = hasSeparateSentenceBox && INSTRUCTION_START_RE.test(trimmedPrompt);

  return (
    <div dir={isArabic ? 'rtl' : 'ltr'} className="space-y-3 min-w-0">
      <p
        className={`leading-relaxed break-words whitespace-pre-line ${
          promptIsRubric
            ? isArabic
              ? 'font-arabic text-base font-medium text-slate-600 dark:text-slate-300'
              : 'text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300'
            : isArabic
            ? 'font-arabic text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-loose'
            : 'text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-loose'
        }`}
      >
        <ExamFormattedText
          text={trimmedPrompt}
          autoUnderlineTarget={promptAutoUnderline}
          transformText={safeTransform}
          compactRubric={promptIsRubric}
        />
      </p>

      {format === 'error-id' && errorSentenceParts && (
        <div
          dir={isArabic ? 'rtl' : 'ltr'}
          className={`p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 leading-[2.4] break-words ${
            isArabic ? 'font-arabic text-xl text-right' : 'text-base sm:text-lg'
          }`}
        >
          {errorSentenceParts.map((part, idx) =>
            part.segment ? (
              <span
                key={idx}
                className="inline-flex flex-col items-center align-top mx-1 leading-snug"
              >
                <span className="border-b-2 border-slate-900 dark:border-sky-400 px-1 pb-0.5 font-bold text-slate-950 dark:text-white">
                  {safeTransform(part.text)}
                </span>
                <span className="text-[11px] font-mono-num font-extrabold text-sky-700 dark:text-sky-300 mt-0.5 leading-none">
                  ({part.segment})
                </span>
              </span>
            ) : (
              <span key={idx}>{safeTransform(part.text)}</span>
            )
          )}
        </div>
      )}

      {format === 'star-order' && starTemplate && (
        <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-base sm:text-xl font-semibold tracking-wide text-slate-900 dark:text-white leading-loose flex flex-wrap items-center gap-1.5 break-words">
          <span>{starTemplate.before}</span>
          {[0, 1, 2, 3].map((slot) => (
            <span
              key={slot}
              className={`inline-flex items-center justify-center min-w-[2.8rem] sm:min-w-[3.3rem] px-2 py-0.5 border-b-2 text-center font-bold ${
                slot === starTemplate.starSlotIndex
                  ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/80 dark:bg-amber-950/50 rounded-t'
                  : 'border-slate-500 dark:border-slate-400 text-transparent select-none'
              }`}
            >
              {slot === starTemplate.starSlotIndex ? '★' : '＿＿'}
            </span>
          ))}
          <span>{starTemplate.after}</span>
        </div>
      )}

      {trimmedSub && (
        subIsGloss ? (
          <p
            dir="ltr"
            className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400"
          >
            {trimmedSub}
          </p>
        ) : (
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className={`p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white leading-loose break-words whitespace-pre-line ${
              isArabic
                ? 'font-arabic text-xl sm:text-2xl text-right'
                : 'text-base sm:text-xl font-semibold tracking-wide'
            }`}
          >
            <ExamFormattedText
              text={trimmedSub}
              autoUnderlineTarget={subAutoUnderline}
              transformText={safeTransform}
            />
          </div>
        )
      )}
    </div>
  );
};
