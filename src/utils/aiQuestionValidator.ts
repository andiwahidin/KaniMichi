import type { ExamVariantId } from '../types/examPackage';
import type { AiGeneratedQuestionItem, ProficiencyTierCode } from '../types/proficiency';

export type SupportedGenLang = 'ja' | 'en' | 'ar' | 'ko';

export type CanonicalQuestionFormat =
  | 'fill-blank'
  | 'underlined'
  | 'error-id'
  | 'star-order'
  | 'comprehension'
  | 'listening';

export interface SubtypeFormatRule {
  canonicalFormat: CanonicalQuestionFormat;
  allowedFormats: CanonicalQuestionFormat[];
  formatInstruction: string;
  requireBlank?: boolean;
  requireUnderline?: boolean;
  requireStar?: boolean;
  requireErrorMarkers?: boolean;
  requirePassage?: boolean;
  requireListening?: boolean;
  forbidStar?: boolean;
  kanjiReadingMode?: boolean;
  kanjiWritingMode?: boolean;
}

export interface BlueprintExampleSpec {
  prompt: string;
  promptSub?: string;
  passageText?: string;
  dialogueLines?: { speaker: string; role: string; text: string }[];
  choices?: string[];
  correctAnswer?: string;
}

export interface QuestionGenRequestSpec {
  mode: 'adaptive-pack' | 'drilling-batch';
  language: SupportedGenLang;
  variantId?: string;
  sectionId?: string;
  subTypeId?: string;
  subTypeLabel?: string;
  topicContext?: string;
  drillTopicKey?: string;
  strictFormat?: CanonicalQuestionFormat;
  blueprintExample?: BlueprintExampleSpec;
  includeListening?: boolean;
  count?: number;
  avoidPrompts?: string[];
}

export const VALID_GENERATED_VARIANTS = new Set<string>([
  'jlpt-n5',
  'jlpt-n4',
  'jlpt-n3',
  'jlpt-n2',
  'jlpt-n1',
  'toefl-itp',
  'toefl-ibt',
  'ielts',
  'toeic',
  'toafl',
  'topik-1',
  'topik-2',
]);

export function resolveFallbackVariant(language: SupportedGenLang, variantId?: string): string {
  const clean = String(variantId || '').trim().toLowerCase();
  if (clean && VALID_GENERATED_VARIANTS.has(clean)) return clean;
  if (language === 'ja') return 'jlpt-n5';
  if (language === 'ar') return 'toafl';
  if (language === 'ko') return 'topik-1';
  return 'toefl-itp';
}

export function resolveSubtypeFormatRule(
  language: SupportedGenLang,
  subTypeId?: string,
  sectionId?: string,
  includeListening?: boolean
): SubtypeFormatRule | null {
  const st = String(subTypeId || '').trim().toLowerCase();
  const sec = String(sectionId || '').trim().toLowerCase();

  if (st === 'moji-kanji-read') {
    return {
      canonicalFormat: 'underlined',
      allowedFormats: ['underlined'],
      requireUnderline: true,
      forbidStar: true,
      kanjiReadingMode: true,
      formatInstruction:
        'TIPE WAJIB: JLPT Cara Baca Kanji (漢字読み). Buat kalimat bahasa Jepang alami dengan TEPAT 1 kata kanji dibungkus <u>...</u> (contoh: "あした <u>電気</u> を けして ください。"). promptSub: "Pilihlah cara baca kanji yang digarisbawahi." correctAnswer & 3 distractors WAJIB seluruhnya HIRAGANA (bukan kanji, bukan arti) yang realistis sebagai pengecoh bacaan. DILARANG membuat soal rumpang atau susun kata ★.',
    };
  }

  if (st === 'moji-kanji-write') {
    return {
      canonicalFormat: 'underlined',
      allowedFormats: ['underlined'],
      requireUnderline: true,
      forbidStar: true,
      kanjiWritingMode: true,
      formatInstruction:
        'TIPE WAJIB: JLPT Penulisan Kanji (表記). Buat kalimat bahasa Jepang alami dengan TEPAT 1 kata hiragana dibungkus <u>...</u> (contoh: "毎日 <u>でんしゃ</u> で 学校 へ 行きます。"). promptSub: "Pilihlah penulisan kanji yang tepat untuk kata yang digarisbawahi." correctAnswer & 3 distractors WAJIB berupa penulisan kanji/kana Jepang yang berbeda bentuknya. DILARANG membuat soal rumpang atau susun kata ★.',
    };
  }

  if (st === 'moji-synonym') {
    return {
      canonicalFormat: 'underlined',
      allowedFormats: ['underlined'],
      requireUnderline: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: JLPT Sinonim & Makna (言い換え類義). Buat kalimat bahasa Jepang alami dengan 1 kata/frasa dibungkus <u>...</u>. promptSub: "Pilihlah kata/ungkapan yang maknanya paling dekat dengan bagian yang digarisbawahi." correctAnswer & 3 distractors adalah ungkapan bahasa Jepang yang berbeda dari kata yang digarisbawahi. DILARANG membuat soal susun kata ★.',
    };
  }

  if (st === 'moji-context') {
    return {
      canonicalFormat: 'fill-blank',
      allowedFormats: ['fill-blank'],
      requireBlank: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: JLPT Kosakata Kontekstual (文脈規定). Buat kalimat bahasa Jepang alami dengan TEPAT 1 rumpang （　　　） yang menguji pilihan kosakata. promptSub: "Pilihlah kata yang paling tepat untuk mengisi bagian （　　　）." DILARANG membuat soal susun kata ★.',
    };
  }

  if (st === 'bunpou-star') {
    return {
      canonicalFormat: 'star-order',
      allowedFormats: ['star-order'],
      requireStar: true,
      formatInstruction:
        'TIPE WAJIB: JLPT Susun Kalimat ★ (文の組み立て). Wajib gunakan TEPAT 4 slot kosong dengan tepat 1 tanda ★ (misalnya: "きのう わたしは ＿＿ ＿＿ ★ ＿＿ 買いました。"). WAJIB isi "starOrderedParts" dengan TEPAT 4 potongan frasa UNIK dalam URUTAN KALIMAT YANG BENAR [slot1, slot2, slot3, slot4], dan "starSlotIndex" (0, 1, 2, atau 3) menunjuk posisi ★. Pastikan TIDAK ADA potongan di starOrderedParts yang sudah tertulis di teks sebelum/sesudah 4 slot! "correctAnswer" WAJIB persis sama dengan starOrderedParts[starSlotIndex]. "completedSentence" WAJIB kalimat lengkap yang benar hasil penggabungan.',
    };
  }

  if (st === 'bunpou-sentence' || st === 'bunpou-form') {
    return {
      canonicalFormat: 'fill-blank',
      allowedFormats: ['fill-blank'],
      requireBlank: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: JLPT Tata Bahasa Kalimat (文の文法 — Isian Rumpang). Buat kalimat bahasa Jepang alami dengan TEPAT 1 rumpang （　　　） yang menguji partikel, konjugasi, atau pola tata bahasa target. promptSub: "Pilihlah bentuk tata bahasa yang paling tepat untuk mengisi （　　　）." DILARANG KERAS membuat soal susun kata ★ (star question)!',
    };
  }

  if (st === 'bunpou-passage') {
    return {
      canonicalFormat: 'fill-blank',
      allowedFormats: ['fill-blank'],
      requireBlank: true,
      requirePassage: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: JLPT Tata Bahasa Wacana (文章の文法). Isi passageText dengan paragraf pendek Jepang (2–4 kalimat) yang memiliki 1 rumpang （　　　）, dan prompt menanyakan pengisi rumpang tersebut (atau tampilkan kalimat berumpang di prompt). DILARANG membuat soal susun kata ★.',
    };
  }

  if (
    st === 'written-expression' ||
    st === 'error-identification' ||
    st === 'toafl-error-id'
  ) {
    const isAr = language === 'ar' || st === 'toafl-error-id';
    return {
      canonicalFormat: 'error-id',
      allowedFormats: ['error-id'],
      requireErrorMarkers: true,
      forbidStar: true,
      formatInstruction: isAr
        ? 'TIPE WAJIB: TOAFL Tahlil al-Khatha\' (Error Identification Bahasa Arab Fusha berharakat). Tulis 1 kalimat Arab Fusha berharakat lengkap dengan TEPAT 4 bagian bergaris bawah bertanda (A), (B), (C), (D): contoh "<u>الْمُعَلِّمُونَ</u> (A) <u>يَبْذُلُونَ</u> (B) جُهْدًا <u>كَبِيرَةً</u> (C) فِي <u>تَرْبِيَةِ</u> (D) الأَجْيَالِ." Hanya 1 bagian yang salah secara nahwu/sharf. Isi "choices" persis 4 item berurutan: ["(A) ...", "(B) ...", "(C) ...", "(D) ..."]. "correctAnswer" WAJIB persis sama dengan salah satu item di "choices".'
        : 'TIPE WAJIB: TOEFL ITP Written Expression (Error Identification). Tulis 1 kalimat bahasa Inggris akademik dengan TEPAT 4 frasa bergaris bawah bertanda (A), (B), (C), (D): contoh "The <u>amount of</u> (A) solar energy <u>reaching</u> (B) the Earth <u>have fluctuated</u> (C) slightly <u>over the past decade</u> (D)." Hanya TEPAT 1 bagian yang salah secara tata bahasa. Isi "choices" persis 4 item berurutan: ["(A) ...", "(B) ...", "(C) ...", "(D) ..."]. "correctAnswer" WAJIB persis sama dengan item yang salah di "choices", dan jelaskan pembetulannya di explanationId.',
    };
  }

  if (
    st === 'structure-completion' ||
    st === 'grammar-completion' ||
    st === 'toeic-part5'
  ) {
    return {
      canonicalFormat: 'fill-blank',
      allowedFormats: ['fill-blank'],
      requireBlank: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: Melengkapi Kalimat Grammar Bahasa Inggris (Fill-in-the-Blank). Tulis 1 kalimat bahasa Inggris autentik dengan TEPAT 1 rumpang ______. promptSub: "Pilihlah kata atau frasa yang paling tepat untuk melengkapi kalimat berikut." Pastikan hanya correctAnswer yang membuat kalimat 100% gramatikal dan 3 distractors pasti salah secara tata bahasa/konteks.',
    };
  }

  if (st === 'toeic-part6') {
    return {
      canonicalFormat: 'fill-blank',
      allowedFormats: ['fill-blank'],
      requireBlank: true,
      requirePassage: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: TOEIC Part 6 (Text Completion). Isi passageText dengan memo/email bisnis singkat (2–4 kalimat) yang memiliki 1 rumpang ______, dan tampilkan kalimat rumpang atau instruksi singkat di prompt.',
    };
  }

  if (
    st === 'toafl-ikmal' ||
    st === 'tarakib-nahwu' ||
    st === 'tarakib-sharf' ||
    st === 'mufradat-context'
  ) {
    return {
      canonicalFormat: 'fill-blank',
      allowedFormats: ['fill-blank', 'underlined'],
      requireBlank: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: TOAFL Tarakib / Ikmal al-Jumlah (Bahasa Arab Fusha BERHARAKAT LENGKAP). Tulis 1 kalimat Arab Fusha berharakat penuh dengan TEPAT 1 rumpang ______. promptSub: "Pilihlah kata/bentuk i\'rab atau shorof yang paling tepat untuk melengkapi kalimat berikut." Pastikan correctAnswer & 3 distractors seluruhnya berharakat jelas sehingga perbedaan i\'rab (rafa\'/nashab/jar/jazm) atau wazan terlihat nyata dan hanya 1 jawaban yang mutlak benar.',
    };
  }

  if (
    st === 'topik1-r-cloze' ||
    st === 'topik2-r-grammar' ||
    st === 'topik-vocab-grammar'
  ) {
    return {
      canonicalFormat: 'fill-blank',
      allowedFormats: ['fill-blank', 'underlined'],
      requireBlank: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: TOPIK Kosakata & Tata Bahasa Korea (빈칸 채우기 / 문법). Tulis kalimat Bahasa Korea (Hangul alami) dengan TEPAT 1 rumpang （　　　）. promptSub: "Pilihlah bentuk tata bahasa/kosakata yang paling tepat untuk mengisi （　　　）." Pastikan hanya correctAnswer yang benar secara tata bahasa/nuansa Korea dan 3 distractors jelas salah.',
    };
  }

  if (
    st.startsWith('choukai') ||
    st.startsWith('listening') ||
    st.startsWith('ibt-listen') ||
    st.startsWith('ielts-listen') ||
    st.startsWith('toeic-part1') ||
    st.startsWith('toeic-part2') ||
    st.startsWith('toeic-part3') ||
    st.startsWith('toeic-part4') ||
    st.startsWith('toafl-hiwar') ||
    st.startsWith('toafl-muhadharah') ||
    st.startsWith('topik1-l-') ||
    st.startsWith('topik2-l-') ||
    st.includes('listen') ||
    st.includes('istima')
  ) {
    return {
      canonicalFormat: 'listening',
      allowedFormats: ['listening'],
      requireListening: true,
      forbidStar: true,
      formatInstruction:
        'TIPE WAJIB: Listening / Menyimak (isListening: true). WAJIB isi dialogueLines berisi 3–5 baris percakapan/monolog alami dalam bahasa target (role: "female" | "male" | "narrator", text HANYA ucapan tanpa nama pembicara). prompt berisi pertanyaan pemahaman tentang audio tersebut. Jawaban WAJIB terbukti 100% dari isi dialogueLines.',
    };
  }

  if (
    st.startsWith('dokkai') ||
    st.includes('reading') ||
    st.startsWith('toeic-part7') ||
    st.startsWith('topik1-r-detail') ||
    st.startsWith('topik2-r-main')
  ) {
    const isVocabOrRef = st.includes('vocab') || st.includes('ref');
    return {
      canonicalFormat: 'comprehension',
      allowedFormats: ['comprehension', 'underlined'],
      requirePassage: true,
      requireUnderline: isVocabOrRef,
      forbidStar: true,
      formatInstruction: isVocabOrRef
        ? 'TIPE WAJIB: Reading Vocabulary / Reference. Isi passageText dengan wacana autentik 3–4 kalimat dalam bahasa target dan WAJIB bungkus kata/kata ganti yang ditanyakan dengan <u>...</u> di dalam passageText. prompt menanyakan makna atau rujukan kata bergaris bawah tersebut.'
        : 'TIPE WAJIB: Reading Comprehension. Isi passageText dengan wacana autentik 3–4 kalimat dalam bahasa target. prompt menanyakan gagasan utama, detail faktual, atau inferensi yang 100% terjawab oleh passageText.',
    };
  }

  // Fallback based on sectionId when no specific subTypeId was given
  if (sec && /choukai|chokai|listen|istima|masmu/i.test(sec)) {
    return {
      canonicalFormat: 'listening',
      allowedFormats: ['listening'],
      requireListening: true,
      forbidStar: true,
      formatInstruction:
        'SEKSI WAJIB: Listening / Menyimak (isListening: true). WAJIB isi dialogueLines 3–5 baris percakapan alami dan prompt pertanyaan yang jawabannya jelas dari dialogueLines.',
    };
  }

  if (sec && /dokkai|reading|qiraah|maqru/i.test(sec) && !includeListening) {
    return {
      canonicalFormat: 'comprehension',
      allowedFormats: ['comprehension', 'fill-blank', 'underlined'],
      forbidStar: true,
      formatInstruction:
        'SEKSI WAJIB: Membaca / Pengetahuan Bahasa. Jika soal bacaan, WAJIB sertakan passageText 2–4 kalimat autentik. DILARANG membuat soal susun kata ★ kecuali diminta khusus.',
    };
  }

  if (sec && /structure|tarakib/i.test(sec)) {
    return {
      canonicalFormat: 'fill-blank',
      allowedFormats: ['fill-blank', 'error-id'],
      forbidStar: true,
      formatInstruction:
        'SEKSI WAJIB: Tata Bahasa / Structure / Tarakib. Gunakan format rumpang ______ (fill-blank) atau Error Identification <u>...</u> (A)–(D). Pastikan setiap soal 100% gramatikal dan hanya 1 jawaban benar.',
    };
  }

  return null;
}

export function buildVerifiedQuestionGenPrompt(
  spec: QuestionGenRequestSpec,
  requestCount: number
): string {
  const { mode, language, sectionId, subTypeId, subTypeLabel } = spec;
  const variantId = resolveFallbackVariant(language, spec.variantId);
  const includeListening = spec.includeListening !== false;
  const subtypeRule = resolveSubtypeFormatRule(language, subTypeId, sectionId, includeListening);
  const cleanTopic = String(spec.topicContext || '').trim().slice(0, 1600);
  const avoidPrompts = Array.isArray(spec.avoidPrompts) ? spec.avoidPrompts : [];
  const effectiveFormat: CanonicalQuestionFormat | undefined =
    spec.strictFormat || subtypeRule?.canonicalFormat;

  const avoidBlock =
    avoidPrompts.length > 0
      ? `\nHINDARI mengulang kalimat/konteks berikut:\n- ${avoidPrompts
          .slice(0, 18)
          .map((p) => String(p).slice(0, 90))
          .join('\n- ')}`
      : '';

  const topicBlock = cleanTopic
    ? `\nFOKUS MATERI / KAIDAH WAJIB (SELURUH ${requestCount} soal WAJIB menguji kaidah/pola/topik spesifik ini — JANGAN melenceng ke topik lain):\n${cleanTopic}\n`
    : '';

  const ref = spec.blueprintExample;
  const blueprintBlock =
    ref && ref.prompt
      ? `\nCONTOH FORMAT RUJUKAN ASLI MATERI (WAJIB TIRU PERSIS 1:1 STRUKTUR, MARKUP <u>/BLANK/★/(A)-(D), GAYA OPSI, DAN POLA PERTANYAANNYA — TAPI BUAT KALIMAT & KONTEKS BARU, JANGAN MENYALIN KALIMAT CONTOH):\n${
          ref.passageText ? `- Contoh Wacana: ${String(ref.passageText).slice(0, 420)}\n` : ''
        }${
          Array.isArray(ref.dialogueLines) && ref.dialogueLines.length > 0
            ? `- Contoh Dialog:\n${ref.dialogueLines
                .slice(0, 5)
                .map((l) => `  ${l.speaker}: ${l.text}`)
                .join('\n')}\n`
            : ''
        }- Contoh Soal: ${String(ref.prompt).slice(0, 380)}\n${
          ref.promptSub ? `- Contoh Instruksi: ${String(ref.promptSub).slice(0, 200)}\n` : ''
        }${
          Array.isArray(ref.choices) && ref.choices.length > 0
            ? `- Contoh Pilihan: ${ref.choices.slice(0, 4).join(' | ')}\n`
            : ''
        }${ref.correctAnswer ? `- Contoh Jawaban Benar: ${String(ref.correctAnswer).slice(0, 120)}\n` : ''}`
      : '';

  const strictFormatLock = effectiveFormat
    ? `\nKUNCI FORMAT WAJIB: questionFormat untuk SEMUA ${requestCount} soal WAJIB "${effectiveFormat}".\n`
    : '';

  const subtypeBlock = subtypeRule
    ? `\nATURAN TIPE SOAL KETAT (WAJIB DIPATUHI 100% UNTUK SEMUA ${requestCount} SOAL):\n${subtypeRule.formatInstruction}\n`
    : '\nCATATAN FORMAT: Untuk soal tata bahasa biasa, prioritaskan format isian rumpang （　　　） / ______ atau garis bawah <u>...</u>. HANYA buat soal susun kata ★ (star-order) jika tipe soal secara eksplisit meminta bunpou-star.\n';

  const langSpec =
    language === 'ja'
      ? `BAHASA JEPANG — STANDAR RESMI JLPT N5–N1:
- difficultyRank 1 = JLPT N5 (variantId: "jlpt-n5", difficultyTier: "N5")
- difficultyRank 2 = JLPT N4 (variantId: "jlpt-n4", difficultyTier: "N4")
- difficultyRank 3 = JLPT N3 (variantId: "jlpt-n3", difficultyTier: "N3")
- difficultyRank 4 = JLPT N2 (variantId: "jlpt-n2", difficultyTier: "N2")
- difficultyRank 5 = JLPT N1 (variantId: "jlpt-n1", difficultyTier: "N1")
- Pastikan kanji, kosakata, dan pola tata bahasa 100% sesuai level target dan alami seperti soal JLPT resmi.
- Gunakan rumpang （　　　） untuk isian, <u>...</u> untuk kata yang ditanyakan.`
      : language === 'en'
      ? `BAHASA INGGRIS — STANDAR RESMI CEFR A1–C1 & ${variantId.toUpperCase()}:
- difficultyRank 1 = A1, 2 = A2, 3 = B1, 4 = B2, 5 = C1
- Gunakan bahasa Inggris akademik/bisnis alami sesuai ujian ${variantId.toUpperCase()}.
- Gunakan ______ untuk isian rumpang, dan <u>frasa</u> (A) ... (D) untuk Error Identification.`
      : language === 'ko'
      ? `BAHASA KOREA — STANDAR RESMI TOPIK I (1–2급) & TOPIK II (3–6급):
- difficultyRank 1 = 1급 (topik-1), 2 = 2급 (topik-1), 3 = 3급 (topik-2), 4 = 4급 (topik-2), 5 = 5급 (topik-2)
- Gunakan Hangul alami sesuai level TOPIK target. Gunakan （　　　） untuk isian rumpang dan <u>...</u> untuk ungkapan yang digarisbawahi.`
      : `BAHASA ARAB FUSHA — STANDAR RESMI CEFR A1–C1 & TOAFL:
- difficultyRank 1 = A1, 2 = A2, 3 = B1, 4 = B2, 5 = C1 (variantId: "toafl")
- WAJIB gunakan Bahasa Arab Fusha BERHARAKAT LENGKAP dan BENAR I'RAB-NYA (fathah, kasrah, dhammah, sukun, syaddah, tanwin) baik di soal maupun di semua pilihan jawaban!
- Gunakan ______ untuk isian rumpang dan <u>...</u> (A)..(D) untuk Tahlil al-Khatha'.`;

  const modeInstructions =
    mode === 'adaptive-pack'
      ? `BUAT PAKET TES PENEMPATAN ADAPTIF berisi TEPAT ${requestCount} soal segar berjenjang lintas 5 tingkat kesulitan (difficultyRank 1..5).${
          includeListening
            ? ' Sertakan 3 soal Listening (questionFormat: "listening", isListening: true) tersebar di rank 1..4.'
            : ' Semua soal berbasis teks (isListening: false).'
        }`
      : `BUAT BATCH SOAL LATIHAN berisi TEPAT ${requestCount} soal segar untuk ujian "${variantId}"${
          sectionId && sectionId !== 'all' ? ` seksi "${sectionId}"` : ''
        }${
          subTypeId && subTypeId !== 'all' ? ` tipe "${subTypeLabel || subTypeId}"` : ''
        }.${
          includeListening && !subtypeRule?.forbidStar && (!subtypeRule || subtypeRule.requireListening)
            ? ' Sertakan soal Listening (isListening: true) dengan dialogueLines jika relevan.'
            : ' Semua soal berbasis teks (isListening: false, dialogueLines: []).'
        }`;

  return `Kamu adalah penyusun soal ujian sertifikasi bahasa internasional senior (JLPT / TOEFL / IELTS / TOEIC / TOAFL / TOPIK) yang terkenal 100% akurat tanpa pernah salah kunci jawaban.
${modeInstructions}

${langSpec}
${strictFormatLock}${subtypeBlock}${blueprintBlock}${topicBlock}${avoidBlock}

PROSEDUR VERIFIKASI WAJIB SEBELUM MENULIS SETIAP SOAL (JANGAN PERNAH DILANGGAR):
1. Tulis "completedSentence" terlebih dahulu: kalimat lengkap yang 100% benar secara tata bahasa & makna alami.
2. Dari "completedSentence", buat "prompt" (dengan blank （　　　） / ______, atau <u>...</u>, atau 4 slot ★ untuk star-order, atau 4 penanda (A)-(D) untuk error-id).
3. Tentukan "correctAnswer" = SATU-SATUNYA jawaban yang mutlak benar.
4. Untuk format SELAIN "error-id" dan "star-order":
   - Isi "distractors" dengan TEPAT 3 pengecoh yang semuanya UNIK, masuk akal, TIDAK BOLEH sama dengan correctAnswer, dan TIDAK BOLEH juga membuat kalimat menjadi benar (nol ambiguitas!).
   - Kamu boleh mengosongkan "choices" atau mengisinya, karena server akan mengacak [correctAnswer, ...distractors] secara otomatis!
5. Untuk format "error-id" (Error Identification):
   - "prompt" WAJIB memuat tepat 4 segmen: <u>...</u> (A) ... <u>...</u> (B) ... <u>...</u> (C) ... <u>...</u> (D).
   - "choices" WAJIB tepat 4 item berurutan: ["(A) ...", "(B) ...", "(C) ...", "(D) ..."].
   - "correctAnswer" WAJIB persis sama dengan 1 item yang salah di "choices".
6. Untuk format "star-order" (HANYA jika tipe bunpou-star):
   - "starOrderedParts" WAJIB tepat 4 potongan frasa UNIK dalam URUTAN KALIMAT YANG BENAR [slot1, slot2, slot3, slot4].
   - "starSlotIndex" adalah 0, 1, 2, atau 3 (posisi ★).
   - "prompt" WAJIB memuat persis 4 slot dengan ★ di indeks starSlotIndex (contoh jika starSlotIndex=2: "＿＿ ＿＿ ★ ＿＿").
   - DILARANG ada potongan di starOrderedParts yang sudah muncul di teks luar slot!
   - "correctAnswer" WAJIB persis sama dengan starOrderedParts[starSlotIndex].
7. ATURAN "explanationId" (WAJIB BAHASA INDONESIA):
   - Tulis 2 kalimat jelas: (1) terjemahan Bahasa Indonesia kalimat yang sudah lengkap + alasan mengapa "correctAnswer" (sebutkan kata/frasa aslinya, JANGAN menyebut huruf/nomor opsi seperti "pilihan A" atau "nomor 2" kecuali untuk error-id!), dan (2) mengapa pola/kaidah tersebut tepat.
   - Pastikan "explanationId" 100% KONSISTEN dengan "correctAnswer" dan "completedSentence"!
8. "promptSub" adalah 1 kalimat instruksi singkat Bahasa Indonesia seperti buku soal ujian asli (JANGAN bocorkan kata target di tanda kurung jika sudah digarisbawahi dengan <u>...</u>).
9. Jika isListening=true, WAJIB isi dialogueLines (3–5 baris percakapan alami) dan situationId singkat. Jika isListening=false, dialogueLines wajib [].`;
}

function normalizeCmp(s: string): string {
  return s.replace(/\s+/g, ' ').trim().toLowerCase();
}

function hasBlankSlot(text: string): boolean {
  return /（[\s　]*）|\([\s　]{1,}\)|_{2,}|＿{2,}|\[[\s　]*\]/.test(text);
}

function hasUnderlineTag(text: string): boolean {
  return /<u>[\s\S]+?<\/u>/i.test(text);
}

function extractUnderlinedText(text: string): string {
  const m = text.match(/<u>([\s\S]+?)<\/u>/i);
  return m ? m[1].trim() : '';
}

function containsJapaneseKanji(text: string): boolean {
  return /[\u4E00-\u9FFF]/.test(text);
}

function hasAllErrorMarkers(text: string): boolean {
  return /\(A\)/i.test(text) && /\(B\)/i.test(text) && /\(C\)/i.test(text) && /\(D\)/i.test(text);
}

function shuffleDeterministicButVaried<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = Math.abs(seed) || 1;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function rebuildStarBarInPrompt(prompt: string, starSlotIndex: number): string | null {
  const starBar = [0, 1, 2, 3].map((i) => (i === starSlotIndex ? '★' : '＿＿')).join(' ');
  // Replace an existing 4-slot sequence containing ★ and blanks
  const starPattern = /(?:[＿_]{1,}|★)(?:\s*[　 ]+\s*(?:[＿_]{1,}|★)){2,4}/;
  if (starPattern.test(prompt)) {
    return prompt.replace(starPattern, starBar);
  }
  if (prompt.includes('★')) {
    return prompt.replace(/★/, starBar);
  }
  return null;
}

function rankToTierCode(lang: SupportedGenLang, r: number): ProficiencyTierCode {
  if (lang === 'ja') {
    return (['N5', 'N4', 'N3', 'N2', 'N1'][Math.max(0, Math.min(4, r - 1))] ||
      'N5') as ProficiencyTierCode;
  }
  if (lang === 'ko') {
    return (['1급', '2급', '3급', '4급', '5급'][Math.max(0, Math.min(4, r - 1))] ||
      '1급') as ProficiencyTierCode;
  }
  return (['A1', 'A2', 'B1', 'B2', 'C1'][Math.max(0, Math.min(4, r - 1))] ||
    'B1') as ProficiencyTierCode;
}

export function sanitizeAndVerifyGeneratedQuestions(
  rawPayload: unknown,
  spec: QuestionGenRequestSpec
): AiGeneratedQuestionItem[] {
  const rawQuestions: Record<string, unknown>[] = Array.isArray(rawPayload)
    ? (rawPayload as Record<string, unknown>[])
    : rawPayload && typeof rawPayload === 'object'
    ? Array.isArray((rawPayload as { questions?: unknown }).questions)
      ? ((rawPayload as { questions: Record<string, unknown>[] }).questions)
      : Array.isArray((rawPayload as { q?: unknown }).q)
      ? ((rawPayload as { q: Record<string, unknown>[] }).q)
      : []
    : [];

  const safeLang = spec.language;
  const fallbackVariant = resolveFallbackVariant(safeLang, spec.variantId);
  const baseRule = resolveSubtypeFormatRule(
    safeLang,
    spec.subTypeId,
    spec.sectionId,
    spec.includeListening !== false
  );
  const strictFmt = spec.strictFormat;
  const subtypeRule: SubtypeFormatRule | null = strictFmt
    ? {
        canonicalFormat: strictFmt,
        allowedFormats: [strictFmt],
        formatInstruction: baseRule?.formatInstruction || '',
        requireBlank: strictFmt === 'fill-blank' || baseRule?.requireBlank,
        requireUnderline: strictFmt === 'underlined' || baseRule?.requireUnderline,
        requireStar: strictFmt === 'star-order',
        requireErrorMarkers: strictFmt === 'error-id',
        requirePassage: strictFmt === 'comprehension' || baseRule?.requirePassage,
        requireListening: strictFmt === 'listening',
        forbidStar: strictFmt !== 'star-order',
        kanjiReadingMode: baseRule?.kanjiReadingMode,
        kanjiWritingMode: baseRule?.kanjiWritingMode,
      }
    : baseRule;
  const targetMax = Math.max(1, Math.min(16, Number(spec.count) || (spec.mode === 'adaptive-pack' ? 15 : 8)));
  const nowStamp = Date.now();
  const seenPrompts = new Set<string>(
    (Array.isArray(spec.avoidPrompts) ? spec.avoidPrompts : [])
      .map((p) => normalizeCmp(String(p || '').replace(/<\/?u>/gi, '')))
      .filter(Boolean)
  );
  const out: AiGeneratedQuestionItem[] = [];

  for (let idx = 0; idx < rawQuestions.length; idx += 1) {
    const q = rawQuestions[idx];
    if (!q || typeof q !== 'object') continue;

    let promptVal = String(q.prompt ?? q.p ?? '').trim();
    const promptSub = String(q.promptSub ?? q.ps ?? '').trim() || undefined;
    const passageText = String(q.passageText ?? q.t ?? '').trim() || undefined;
    const explanationId = String(q.explanationId ?? q.e ?? '').trim();
    const completedSentence = String(q.completedSentence ?? q.cs ?? '').trim();
    if (!promptVal || !explanationId) continue;

    // Parse dialogue lines
    const rawDialogueSrc = Array.isArray(q.dialogueLines)
      ? q.dialogueLines
      : Array.isArray(q.d)
      ? q.d
      : [];
    const rawLines = rawDialogueSrc
      .map((ln: unknown) => {
        if (!ln || typeof ln !== 'object') return null;
        const row = ln as Record<string, unknown>;
        const lineText = String(row.text ?? row.x ?? '').trim();
        if (!lineText) return null;
        const roleRaw = String(row.role ?? row.o ?? 'narrator').toLowerCase();
        const role: 'female' | 'male' | 'narrator' =
          roleRaw === 'female' || roleRaw === 'f'
            ? 'female'
            : roleRaw === 'male' || roleRaw === 'm'
            ? 'male'
            : 'narrator';
        const speaker =
          String(row.speaker ?? '').trim() ||
          (role === 'female' ? 'Woman' : role === 'male' ? 'Man' : 'Narrator');
        return { speaker, role, text: lineText };
      })
      .filter(
        (x): x is { speaker: string; role: 'female' | 'male' | 'narrator'; text: string } =>
          x !== null
      );

    const isListening = Boolean(q.isListening ?? q.l) && rawLines.length >= 2;
    const combinedText = `${passageText || ''}\n${promptVal}`;
    const rawFormat = String(q.questionFormat ?? q.fmt ?? '').trim().toLowerCase();
    const isStarCandidate =
      rawFormat === 'star-order' ||
      promptVal.includes('★') ||
      (Array.isArray(q.starOrderedParts) && q.starOrderedParts.length === 4);

    // Enforce subtype rules strictly
    if (subtypeRule?.forbidStar && isStarCandidate) continue;
    if (subtypeRule?.requireStar && !isStarCandidate) continue;
    if (subtypeRule?.requireListening && !isListening) continue;
    if (spec.includeListening === false && isListening) continue;
    if (subtypeRule?.requirePassage && !passageText) continue;
    if (subtypeRule?.requireUnderline && !hasUnderlineTag(combinedText)) continue;
    if (subtypeRule?.requireBlank && !hasBlankSlot(combinedText) && !hasUnderlineTag(combinedText)) {
      continue;
    }
    if (subtypeRule?.requireErrorMarkers && !hasAllErrorMarkers(combinedText)) continue;

    // Build choices + answerIndex DETERMINISTICALLY
    let choices: string[] = [];
    let answerIndex = -1;
    let finalExplanation = explanationId;

    const rawCorrectAnswer = String(q.correctAnswer ?? q.ca ?? '').trim();
    const rawDistractors = Array.isArray(q.distractors)
      ? q.distractors.map((d) => String(d ?? '').trim()).filter(Boolean)
      : Array.isArray(q.ds)
      ? q.ds.map((d) => String(d ?? '').trim()).filter(Boolean)
      : [];
    const rawChoices = Array.isArray(q.choices)
      ? q.choices.map((c) => String(c ?? '').trim()).filter(Boolean)
      : Array.isArray(q.c)
      ? q.c.map((c) => String(c ?? '').trim()).filter(Boolean)
      : [];

    if (isStarCandidate) {
      const orderedParts = Array.isArray(q.starOrderedParts)
        ? q.starOrderedParts.map((p) => String(p ?? '').trim()).filter(Boolean)
        : [];
      const starSlotIdx = Number(q.starSlotIndex);
      if (orderedParts.length !== 4) continue;
      if (new Set(orderedParts.map(normalizeCmp)).size !== 4) continue;
      if (!Number.isInteger(starSlotIdx) || starSlotIdx < 0 || starSlotIdx > 3) continue;

      const rebuiltPrompt = rebuildStarBarInPrompt(promptVal, starSlotIdx);
      if (!rebuiltPrompt) continue;

      // Guard against duplicate outer-sentence word accidentally repeated as a tile (e.g. "あの 人 ____ ... 4. あの")
      const outsideBar = rebuiltPrompt
        .replace(/(?:[＿_]{1,}|★)(?:\s*[　 ]+\s*(?:[＿_]{1,}|★)){3}/, ' ')
        .trim();
      const duplicateOutside = orderedParts.some((part) => {
        if (part.length < 2) return false;
        const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(?:^|[\\s　、。])${escaped}(?:$|[\\s　、。])`).test(outsideBar);
      });
      if (duplicateOutside) continue;

      promptVal = rebuiltPrompt;
      const starAnswer = orderedParts[starSlotIdx];
      // Shuffle until order differs from [0,1,2,3]
      let shuffled = shuffleDeterministicButVaried(orderedParts, nowStamp + idx * 97 + 13);
      if (shuffled.every((v, i) => v === orderedParts[i])) {
        shuffled = [orderedParts[2], orderedParts[0], orderedParts[3], orderedParts[1]];
      }
      choices = shuffled;
      answerIndex = choices.indexOf(starAnswer);
      if (answerIndex < 0) continue;

      // Guarantee explanation cites the true ordered sequence and ★ piece
      if (!finalExplanation.includes(starAnswer)) {
        finalExplanation = `Urutan yang benar: ${orderedParts.join(' → ')} (posisi ★ ditempati oleh 「${starAnswer}」). ${finalExplanation}`;
      }
    } else if (rawFormat === 'error-id' || subtypeRule?.requireErrorMarkers || hasAllErrorMarkers(combinedText)) {
      if (rawChoices.length !== 4 || new Set(rawChoices.map(normalizeCmp)).size !== 4) continue;
      choices = rawChoices;

      if (rawCorrectAnswer) {
        const normCA = normalizeCmp(rawCorrectAnswer);
        answerIndex = choices.findIndex((c) => normalizeCmp(c) === normCA);
        if (answerIndex < 0) {
          const letterMatch = rawCorrectAnswer.match(/\(([A-D])\)|^([A-D])[\s.):-]/i);
          if (letterMatch) {
            const letter = (letterMatch[1] || letterMatch[2]).toUpperCase();
            answerIndex = choices.findIndex((c) =>
              new RegExp(`^\\(?${letter}\\)?(?:\\s|$|[.)])`, 'i').test(c.trim())
            );
          }
        }
      } else {
        const fallbackIdx = Number(q.answerIndex ?? q.a);
        if (Number.isInteger(fallbackIdx) && fallbackIdx >= 0 && fallbackIdx <= 3) {
          answerIndex = fallbackIdx;
        }
      }
      if (answerIndex < 0 || answerIndex > 3) continue;
    } else {
      // Standard 4-choice format: prefer explicit correctAnswer + 3 distractors (eliminates index hallucination!)
      const distinctDistractors: string[] = [];
      const seenOpts = new Set<string>();

      if (rawCorrectAnswer) {
        seenOpts.add(normalizeCmp(rawCorrectAnswer));
        const pool = rawDistractors.length >= 3 ? rawDistractors : rawChoices;
        for (const cand of pool) {
          const norm = normalizeCmp(cand);
          if (!norm || seenOpts.has(norm)) continue;
          seenOpts.add(norm);
          distinctDistractors.push(cand);
          if (distinctDistractors.length === 3) break;
        }

        if (distinctDistractors.length !== 3) continue;
        const combined = [rawCorrectAnswer, ...distinctDistractors];
        choices = shuffleDeterministicButVaried(combined, nowStamp + idx * 131 + rawCorrectAnswer.length * 17);
        answerIndex = choices.indexOf(rawCorrectAnswer);
        if (answerIndex < 0) continue;
      } else {
        // Legacy fallback: choices + answerIndex
        if (rawChoices.length !== 4 || new Set(rawChoices.map(normalizeCmp)).size !== 4) continue;
        const legacyIdx = Number(q.answerIndex ?? q.a);
        if (!Number.isInteger(legacyIdx) || legacyIdx < 0 || legacyIdx > 3) continue;
        choices = rawChoices;
        answerIndex = legacyIdx;
      }
    }

    const correctChoiceText = choices[answerIndex];

    // Extra format-specific integrity checks
    if (subtypeRule?.kanjiReadingMode) {
      // Kanji reading choices must not contain Kanji themselves
      if (containsJapaneseKanji(correctChoiceText)) continue;
      const ul = extractUnderlinedText(combinedText);
      if (ul && normalizeCmp(ul) === normalizeCmp(correctChoiceText)) continue;
    }
    if (subtypeRule?.kanjiWritingMode) {
      const ul = extractUnderlinedText(combinedText);
      if (ul && normalizeCmp(ul) === normalizeCmp(correctChoiceText)) continue;
    }

    // Deduplicate within batch
    const dedupKey = normalizeCmp(promptVal.replace(/<\/?u>/gi, ''));
    if (seenPrompts.has(dedupKey)) continue;
    seenPrompts.add(dedupKey);

    // Enrich explanation with completedSentence if helpful and not already present
    if (
      completedSentence &&
      !isListening &&
      !subtypeRule?.requireErrorMarkers &&
      !finalExplanation.includes(completedSentence) &&
      finalExplanation.length < 220
    ) {
      finalExplanation = `${finalExplanation} (${completedSentence})`;
    }

    const rank = Math.max(
      1,
      Math.min(5, Math.round(Number(q.difficultyRank ?? q.r) || 2))
    ) as 1 | 2 | 3 | 4 | 5;
    const rawVar = String(q.variantId ?? fallbackVariant).trim().toLowerCase();
    let resolvedVariant = VALID_GENERATED_VARIANTS.has(rawVar) ? rawVar : fallbackVariant;
    if (safeLang === 'ja' && !resolvedVariant.startsWith('jlpt-')) {
      resolvedVariant = `jlpt-n${6 - rank}`;
    } else if (safeLang === 'ar') {
      resolvedVariant = 'toafl';
    } else if (safeLang === 'ko' && !resolvedVariant.startsWith('topik-')) {
      resolvedVariant = rank <= 2 ? 'topik-1' : 'topik-2';
    } else if (
      safeLang === 'en' &&
      (resolvedVariant.startsWith('jlpt-') ||
        resolvedVariant === 'toafl' ||
        resolvedVariant.startsWith('topik-'))
    ) {
      resolvedVariant = 'toefl-itp';
    }

    out.push({
      id: `aiq-${safeLang}-${nowStamp}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      language: safeLang,
      variantId: resolvedVariant as ExamVariantId,
      difficultyRank: rank,
      difficultyTier: rankToTierCode(safeLang, rank),
      sectionId: String(
        spec.sectionId && spec.sectionId !== 'all'
          ? spec.sectionId
          : q.sectionId ?? q.s ?? (isListening ? 'listening' : 'general')
      ).trim(),
      sectionTitle: String(
        q.sectionTitle ?? (isListening ? 'Listening' : 'Pengetahuan Bahasa')
      ).trim(),
      subTypeId: String(
        spec.subTypeId && spec.subTypeId !== 'all'
          ? spec.subTypeId
          : q.subTypeId ?? 'ai-mixed'
      ).trim(),
      subTypeLabel: String(
        q.subTypeLabel ?? q.st ?? (spec.subTypeLabel || 'Soal Segar Ujian')
      ).trim(),
      isListening,
      passageTitle: String(q.passageTitle ?? '').trim() || undefined,
      passageText,
      situationId: String(q.situationId ?? '').trim() || undefined,
      dialogueLines: isListening ? rawLines : undefined,
      prompt: promptVal,
      promptSub,
      choices,
      answerIndex,
      explanationId: finalExplanation,
      createdAt: nowStamp,
      origin:
        spec.mode === 'adaptive-pack'
          ? 'adaptive-placement'
          : spec.drillTopicKey
          ? 'topic-drilling'
          : 'drilling-generator',
      drillTopicKey: spec.drillTopicKey || undefined,
      canonicalFormat:
        (strictFmt ||
          (isStarCandidate
            ? 'star-order'
            : hasAllErrorMarkers(combinedText)
            ? 'error-id'
            : isListening
            ? 'listening'
            : passageText
            ? 'comprehension'
            : hasUnderlineTag(combinedText)
            ? 'underlined'
            : 'fill-blank')),
      timesPracticed: 0,
      timesCorrect: 0,
    });

    if (out.length >= targetMax) break;
  }

  return out;
}
