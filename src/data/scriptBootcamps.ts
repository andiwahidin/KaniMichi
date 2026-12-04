import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type {
  PhaseSkipDiagnostic,
  ScriptBootcampUnit,
} from '../types/scriptBootcamp';

export const SCRIPT_BOOTCAMP_UNITS: ScriptBootcampUnit[] = [
  // =========================================================================
  // JAPANESE SCRIPT BOOTCAMP (PHASE 0: HIRAGANA & KATAKANA)
  // =========================================================================
  {
    id: 'ja-script-hira-1',
    language: 'ja',
    order: 1,
    code: 'AKS-JA-01',
    categoryLabel: 'Hiragana Bag. 1',
    title: 'Hiragana Baris A, Ka, Sa, Ta, Na (25 Huruf Inti)',
    subtitle: 'Menguasai separuh pertama huruf Hiragana yang menjadi tulang punggung partikel, akhiran kata kerja, dan teks JLPT N5.',
    estimatedMinutes: 20,
    passMinPct: 80,
    conceptNotes: [
      'Hiragana dipakai untuk kata asli Jepang, partikel tata bahasa (は・が・を・に・で), dan akhiran konjugasi kata kerja.',
      'Bahasa Jepang hanya memiliki 5 vokal murni yang selalu dibaca konsisten: a (あ), i (い), u (う), e (え), o (お).',
      'Perhatikan perbedaan bunyi khas pada baris Sa dan Ta: し dibaca "shi" (bukan si), ち dibaca "chi", dan つ dibaca "tsu".',
    ],
    characters: [
      { symbol: 'あ', name: 'a', pronunciation: 'a', exampleWord: 'あめ', exampleReading: 'ame', exampleMeaningId: 'hujan / permen', tip: 'Garis melintang + lengkung vertikal + simpul bulat.' },
      { symbol: 'い', name: 'i', pronunciation: 'i', exampleWord: 'いぬ', exampleReading: 'inu', exampleMeaningId: 'anjing', tip: 'Dua garis tegak melengkung, kiri lebih panjang.' },
      { symbol: 'う', name: 'u', pronunciation: 'u', exampleWord: 'うみ', exampleReading: 'umi', exampleMeaningId: 'laut', tip: 'Garis pendek di atas, lalu busur melengkung ke bawah.' },
      { symbol: 'え', name: 'e', pronunciation: 'e', exampleWord: 'えき', exampleReading: 'eki', exampleMeaningId: 'stasiun kereta', tip: 'Mirip huruf Z bergelombang dengan goresan pendek di atas.' },
      { symbol: 'お', name: 'o', pronunciation: 'o', exampleWord: 'おちゃ', exampleReading: 'ocha', exampleMeaningId: 'teh', tip: 'Mirip あ tetapi ada titik kecil di kanan atas.' },
      { symbol: 'か', name: 'ka', pronunciation: 'ka', exampleWord: 'かさ', exampleReading: 'kasa', exampleMeaningId: 'payung', tip: 'Goresan kait melengkung + garis potong + titik kanan.' },
      { symbol: 'き', name: 'ki', pronunciation: 'ki', exampleWord: 'きって', exampleReading: 'kitte', exampleMeaningId: 'perangko', tip: 'Dua garis sejajar dipotong batang miring + lengkung bawah.' },
      { symbol: 'く', name: 'ku', pronunciation: 'ku', exampleWord: 'くつ', exampleReading: 'kutsu', exampleMeaningId: 'sepatu', tip: 'Satu goresan bersudut seperti paruh burung (<).' },
      { symbol: 'け', name: 'ke', pronunciation: 'ke', exampleWord: 'けさ', exampleReading: 'kesa', exampleMeaningId: 'pagi ini', tip: 'Batang kiri + tanda plus melengkung di sisi kanan.' },
      { symbol: 'こ', name: 'ko', pronunciation: 'ko', exampleWord: 'こえ', exampleReading: 'koe', exampleMeaningId: 'suara', tip: 'Dua garis mendatar melengkung saling berhadapan.' },
      { symbol: 'さ', name: 'sa', pronunciation: 'sa', exampleWord: 'さくら', exampleReading: 'sakura', exampleMeaningId: 'bunga sakura', tip: 'Seperti き tetapi hanya memiliki satu garis mendatar.' },
      { symbol: 'し', name: 'shi', pronunciation: 'shi', exampleWord: 'しろ', exampleReading: 'shiro', exampleMeaningId: 'putih / kastel', tip: 'Satu goresan turun lurus lalu melengkung ke kanan atas seperti kail.' },
      { symbol: 'す', name: 'su', pronunciation: 'su', exampleWord: 'すし', exampleReading: 'sushi', exampleMeaningId: 'sushi', tip: 'Garis atas + batang vertikal dengan simpul kecil di tengah.' },
      { symbol: 'せ', name: 'se', pronunciation: 'se', exampleWord: 'せかい', exampleReading: 'sekai', exampleMeaningId: 'dunia', tip: 'Garis atas melintang memotong dua batang tegak.' },
      { symbol: 'そ', name: 'so', pronunciation: 'so', exampleWord: 'そら', exampleReading: 'sora', exampleMeaningId: 'langit', tip: 'Satu goresan zig-zag atas yang langsung menyambung lengkung C.' },
      { symbol: 'た', name: 'ta', pronunciation: 'ta', exampleWord: 'たべる', exampleReading: 'taberu', exampleMeaningId: 'makan', tip: 'Tanda silang di kiri + dua garis kecil seperti こ di kanan.' },
      { symbol: 'ち', name: 'chi', pronunciation: 'chi', exampleWord: 'ちず', exampleReading: 'chizu', exampleMeaningId: 'peta', tip: 'Mirip angka 5 dengan perut membulat ke kanan.' },
      { symbol: 'つ', name: 'tsu', pronunciation: 'tsu', exampleWord: 'つき', exampleReading: 'tsuki', exampleMeaningId: 'bulan', tip: 'Satu lengkung besar menyapu ke kanan lalu melingkar ke bawah.' },
      { symbol: 'て', name: 'te', pronunciation: 'te', exampleWord: 'てがみ', exampleReading: 'tegami', exampleMeaningId: 'surat', tip: 'Garis atas ke kanan lalu langsung melengkung ke bawah.' },
      { symbol: 'と', name: 'to', pronunciation: 'to', exampleWord: 'とり', exampleReading: 'tori', exampleMeaningId: 'burung', tip: 'Garis miring kecil ditopang lengkung C besar.' },
      { symbol: 'な', name: 'na', pronunciation: 'na', exampleWord: 'なつ', exampleReading: 'natsu', exampleMeaningId: 'musim panas', tip: 'Tanda silang kiri + titik kanan + simpul di bagian bawah.' },
      { symbol: 'に', name: 'ni', pronunciation: 'ni', exampleWord: 'にほん', exampleReading: 'nihon', exampleMeaningId: 'Jepang', tip: 'Batang vertikal di kiri + bentuk こ di sebelah kanan.' },
      { symbol: 'ぬ', name: 'nu', pronunciation: 'nu', exampleWord: 'ぬの', exampleReading: 'nuno', exampleMeaningId: 'kain', tip: 'Seperti め tetapi memiliki simpul kecil di ujung ekor.' },
      { symbol: 'ね', name: 'ne', pronunciation: 'ne', exampleWord: 'ねこ', exampleReading: 'neko', exampleMeaningId: 'kucing', tip: 'Batang tegak dipotong zig-zag dan diakhiri simpul kecil.' },
      { symbol: 'の', name: 'no', pronunciation: 'no', exampleWord: 'のむ', exampleReading: 'nomu', exampleMeaningId: 'minum', tip: 'Satu spiral bulat seperti tanda larangan; sangat sering dipakai sebagai partikel kepemilikan.' },
    ],
    quiz: [
      { id: 'ja-h1-q1', prompt: 'Bagaimana cara membaca kata Hiragana berikut?', stimulus: 'えき', audioText: 'えき', choices: ['eki (stasiun)', 'aki (musim gugur)', 'ike (kolam)', 'oku (seratus juta)'], correctIndex: 0, explanationId: 'え = e dan き = ki, sehingga えき dibaca "eki" yang berarti stasiun.' },
      { id: 'ja-h1-q2', prompt: 'Huruf manakah yang berbunyi "shi"?', choices: ['つ', 'し', 'ち', 'く'], correctIndex: 1, explanationId: 'し dibaca "shi" (seperti kail pancing). つ = tsu, ち = chi, く = ku.' },
      { id: 'ja-h1-q3', prompt: 'Bagaimana cara membaca kata berikut?', stimulus: 'ねこ', audioText: 'ねこ', choices: ['nuno (kain)', 'neko (kucing)', 'niku (daging)', 'natsu (musim panas)'], correctIndex: 1, explanationId: 'ね = ne dan こ = ko → ねこ (neko = kucing).' },
      { id: 'ja-h1-q4', prompt: 'Kata manakah yang dibaca "tsuki" (bulan)?', choices: ['ちず', 'つき', 'くつ', 'てがみ'], correctIndex: 1, explanationId: 'つ (tsu) + き (ki) = つき (tsuki = bulan).' },
      { id: 'ja-h1-q5', prompt: 'Huruf Hiragana yang sangat sering berfungsi sebagai partikel kepemilikan ("no") adalah...', choices: ['ぬ', 'ね', 'の', 'な'], correctIndex: 2, explanationId: 'の dibaca "no" dan merupakan partikel paling sering muncul untuk menghubungkan dua kata benda.' },
    ],
  },
  {
    id: 'ja-script-hira-2',
    language: 'ja',
    order: 2,
    code: 'AKS-JA-02',
    categoryLabel: 'Hiragana Bag. 2',
    title: 'Hiragana Baris Ha, Ma, Ya, Ra, Wa, N (21 Huruf Penutup)',
    subtitle: 'Menuntaskan seluruh 46 huruf Hiragana dasar termasuk partikel は (wa) dan を (o) agar siap membaca kalimat utuh.',
    estimatedMinutes: 20,
    passMinPct: 80,
    conceptNotes: [
      'Huruf は dibaca "ha" di dalam kata (はな = hana), tetapi dibaca "wa" saat berfungsi sebagai partikel topik kalimat!',
      'Huruf を hampir eksklusif dipakai sebagai partikel penanda objek langsung dan dibaca "o" (mis. ほんをよむ = hon o yomu).',
      'Huruf ん adalah satu-satunya konsonan tunggal tanpa vokal (dibaca "n" atau "m" sebelum bunyi b/p/m).',
    ],
    characters: [
      { symbol: 'は', name: 'ha / wa', pronunciation: 'ha', exampleWord: 'はな', exampleReading: 'hana', exampleMeaningId: 'bunga / hidung', tip: 'Batang kiri + garis mendatar + batang bersimpul di kanan.' },
      { symbol: 'ひ', name: 'hi', pronunciation: 'hi', exampleWord: 'ひと', exampleReading: 'hito', exampleMeaningId: 'orang', tip: 'Bentuk U lebar seperti senyuman.' },
      { symbol: 'ふ', name: 'fu', pronunciation: 'fu', exampleWord: 'ふゆ', exampleReading: 'fuyu', exampleMeaningId: 'musim dingin', tip: 'Dibaca lembut antara f dan h (seperti meniup lilin).' },
      { symbol: 'へ', name: 'he / e', pronunciation: 'he', exampleWord: 'へや', exampleReading: 'heya', exampleMeaningId: 'kamar', tip: 'Satu goresan puncak gunung; sebagai partikel arah dibaca "e".' },
      { symbol: 'ほ', name: 'ho', pronunciation: 'ho', exampleWord: 'ほし', exampleReading: 'hoshi', exampleMeaningId: 'bintang', tip: 'Seperti は tetapi memiliki DUA garis mendatar di kanan.' },
      { symbol: 'ま', name: 'ma', pronunciation: 'ma', exampleWord: 'まち', exampleReading: 'machi', exampleMeaningId: 'kota', tip: 'Dua garis mendatar dipotong batang vertikal bersimpul.' },
      { symbol: 'み', name: 'mi', pronunciation: 'mi', exampleWord: 'みず', exampleReading: 'mizu', exampleMeaningId: 'air', tip: 'Mirip angka 21 yang disambung.' },
      { symbol: 'む', name: 'mu', pronunciation: 'mu', exampleWord: 'むし', exampleReading: 'mushi', exampleMeaningId: 'serangga', tip: 'Simpul kecil menyapu ke kanan atas + titik di kanan.' },
      { symbol: 'め', name: 'me', pronunciation: 'me', exampleWord: 'めがね', exampleReading: 'megane', exampleMeaningId: 'kacamata', tip: 'Seperti ぬ tanpa simpul akhir.' },
      { symbol: 'も', name: 'mo', pronunciation: 'mo', exampleWord: 'もり', exampleReading: 'mori', exampleMeaningId: 'hutan', tip: 'Kail vertikal dipotong dua garis mendatar.' },
      { symbol: 'や', name: 'ya', pronunciation: 'ya', exampleWord: 'やま', exampleReading: 'yama', exampleMeaningId: 'gunung', tip: 'Lengkung ke kanan + titik atas + batang miring.' },
      { symbol: 'ゆ', name: 'yu', pronunciation: 'yu', exampleWord: 'ゆき', exampleReading: 'yuki', exampleMeaningId: 'salju', tip: 'Lengkung bulat seperti ikan dipotong garis vertikal tengah.' },
      { symbol: 'よ', name: 'yo', pronunciation: 'yo', exampleWord: 'よる', exampleReading: 'yoru', exampleMeaningId: 'malam', tip: 'Garis pendek kanan + batang vertikal bersimpul.' },
      { symbol: 'ら', name: 'ra', pronunciation: 'ra', exampleWord: 'らいねん', exampleReading: 'rainen', exampleMeaningId: 'tahun depan', tip: 'Bunyi "r" Jepang ringan di ujung lidah (antara r dan l).' },
      { symbol: 'り', name: 'ri', pronunciation: 'ri', exampleWord: 'りんご', exampleReading: 'ringo', exampleMeaningId: 'apel', tip: 'Dua garis tegak melengkung, kanan lebih panjang.' },
      { symbol: 'る', name: 'ru', pronunciation: 'ru', exampleWord: 'るす', exampleReading: 'rusu', exampleMeaningId: 'tidak ada di rumah', tip: 'Seperti angka 3 dengan simpul tertutup di ujung bawah.' },
      { symbol: 'れ', name: 're', pronunciation: 're', exampleWord: 'れきし', exampleReading: 'rekishi', exampleMeaningId: 'sejarah', tip: 'Mirip わ tetapi ujungnya menjentik ke luar kanan.' },
      { symbol: 'ろ', name: 'ro', pronunciation: 'ro', exampleWord: 'ろく', exampleReading: 'roku', exampleMeaningId: 'enam (6)', tip: 'Seperti る (angka 3) tanpa simpul penutup.' },
      { symbol: 'わ', name: 'wa', pronunciation: 'wa', exampleWord: 'わたし', exampleReading: 'watashi', exampleMeaningId: 'saya', tip: 'Batang tegak dipotong lengkung lebar menutup ke dalam.' },
      { symbol: 'を', name: 'wo / o', pronunciation: 'o', exampleWord: 'みずをのむ', exampleReading: 'mizu o nomu', exampleMeaningId: 'minum air', tip: 'Khusus untuk partikel objek kalimat.' },
      { symbol: 'ん', name: 'n', pronunciation: 'n', exampleWord: 'ほん', exampleReading: 'hon', exampleMeaningId: 'buku', tip: 'Mirip huruf h kecil Latin.' },
    ],
    quiz: [
      { id: 'ja-h2-q1', prompt: 'Bagaimana cara membaca kata Hiragana berikut?', stimulus: 'やま', audioText: 'やま', choices: ['yama (gunung)', 'yume (mimpi)', 'yoru (malam)', 'yuki (salju)'], correctIndex: 0, explanationId: 'や = ya dan ま = ma → やま (yama = gunung).' },
      { id: 'ja-h2-q2', prompt: 'Manakah pasangan yang tepat antara る dan ろ?', choices: ['る = ro, ろ = ru', 'る = ru (ada simpul), ろ = ro (terbuka)', 'Keduanya dibaca re', 'る = wa, ろ = re'], correctIndex: 1, explanationId: 'る memiliki simpul tertutup di ujung bawah (ru), sedangkan ろ terbuka tanpa simpul (ro).' },
      { id: 'ja-h2-q3', prompt: 'Baca kalimat pendek berikut dengan benar:', stimulus: 'わたしはほんをよむ', audioText: 'わたしはほんをよむ', choices: ['watashi ha hon wo yomu', 'watashi wa hon o yomu (Saya membaca buku)', 'watashi wa hana o nomu', 'watashi no hon o miru'], correctIndex: 1, explanationId: 'Partikel は dibaca "wa" dan partikel を dibaca "o", sehingga dibaca "watashi wa hon o yomu".' },
      { id: 'ja-h2-q4', prompt: 'Huruf Hiragana manakah yang dibaca "ho"?', choices: ['は', 'ほ', 'ま', 'も'], correctIndex: 1, explanationId: 'ほ memiliki dua garis horizontal di sisi kanan dan dibaca "ho" (contoh: ほし = bintang).' },
      { id: 'ja-h2-q5', prompt: 'Bagaimana cara membaca kata berikut?', stimulus: 'へや', audioText: 'へや', choices: ['heya (kamar)', 'hito (orang)', 'hana (bunga)', 'hoshi (bintang)'], correctIndex: 0, explanationId: 'へ (he) + や (ya) = へや (heya = kamar).' },
    ],
  },
  {
    id: 'ja-script-hira-3',
    language: 'ja',
    order: 3,
    code: 'AKS-JA-03',
    categoryLabel: 'Bunyi Modifikasi',
    title: 'Dakuten (゛), Handakuten (゜), Sokuon (っ) & Yōon (きゃ)',
    subtitle: 'Menguasai variasi bunyi g/z/d/b/p, konsonan ganda (jeda 1 ketukan), dan vokal panjang yang sangat krusial untuk Chōkai JLPT.',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Dakuten (゛) mengubah bunyi tak bersuara jadi bersuara: か→が (ga), さ→ざ (za), た→だ (da), は→ば (ba). Handakuten (゜) khusus baris Ha: は→ぱ (pa).',
      'Sokuon (っ kecil) menggandakan konsonan berikutnya dan memberi jeda 1 ketukan: きって (kitte = perangko) berbeda arti dari きて (kite = datanglah)!',
      'Yōon menggabungkan huruf bervokal -i dengan ゃ/ゅ/ょ kecil menjadi 1 suku kata: きゃ (kya), しゅ (shu), ちょ (cho).',
    ],
    characters: [
      { symbol: 'が', name: 'ga', pronunciation: 'ga', exampleWord: 'がっこう', exampleReading: 'gakkou', exampleMeaningId: 'sekolah', tip: 'か + ゛ = ga; sering juga jadi partikel subjek.' },
      { symbol: 'じ', name: 'ji', pronunciation: 'ji', exampleWord: 'じかん', exampleReading: 'jikan', exampleMeaningId: 'waktu', tip: 'し + ゛ = ji (paling umum untuk bunyi ji).' },
      { symbol: 'で', name: 'de', pronunciation: 'de', exampleWord: 'でんしゃ', exampleReading: 'densha', exampleMeaningId: 'kereta api', tip: 'て + ゛ = de; sering jadi partikel tempat aktivitas/alat.' },
      { symbol: 'ば', name: 'ba', pronunciation: 'ba', exampleWord: 'かばん', exampleReading: 'kaban', exampleMeaningId: 'tas', tip: 'は + ゛ = ba.' },
      { symbol: 'ぱ', name: 'pa', pronunciation: 'pa', exampleWord: 'しんぱい', exampleReading: 'shinpai', exampleMeaningId: 'khawatir', tip: 'は + ゜ = pa (hanya dipakai pada baris Ha).' },
      { symbol: 'っ', name: 'sokuon (っ kecil)', pronunciation: 'jeda konsonan ganda', exampleWord: 'きって', exampleReading: 'kitte', exampleMeaningId: 'perangko', tip: 'Tahan 1 ketukan sebelum mengucapkan konsonan setelahnya.' },
      { symbol: 'きゃ', name: 'kya', pronunciation: 'kya', exampleWord: 'おきゃく', exampleReading: 'okyaku', exampleMeaningId: 'tamu / pelanggan', tip: 'き + ゃ kecil dibaca menyatu "kya" (bukan ki-ya).' },
      { symbol: 'しゅ', name: 'shu', pronunciation: 'shu', exampleWord: 'しゅみ', exampleReading: 'shumi', exampleMeaningId: 'hobi', tip: 'し + ゅ kecil dibaca "shu".' },
      { symbol: 'ちょ', name: 'cho', pronunciation: 'cho', exampleWord: 'ちょっと', exampleReading: 'chotto', exampleMeaningId: 'sebentar / sedikit', tip: 'ち + ょ kecil dibaca "cho".' },
    ],
    quiz: [
      { id: 'ja-h3-q1', prompt: 'Apa perbedaan arti antara きて (kite) dan きって (kitte)?', stimulus: 'きて vs きって', audioText: 'きって', choices: ['Keduanya berarti perangko', 'きて = datanglah, きって = perangko (ada jeda っ)', 'きて = sekolah, きって = kereta', 'Tidak ada perbedaan bunyi'], correctIndex: 1, explanationId: 'っ kecil (sokuon) menggandakan konsonan t dan mengubah total arti kata.' },
      { id: 'ja-h3-q2', prompt: 'Bagaimana cara membaca kata berikut?', stimulus: 'でんしゃ', audioText: 'でんしゃ', choices: ['tensha', 'densha (kereta listrik)', 'denshiya', 'tenya'], correctIndex: 1, explanationId: 'で = de, ん = n, しゃ (し+ゃ kecil) = sha → densha.' },
      { id: 'ja-h3-q3', prompt: 'Tanda bulatan kecil Handakuten (゜) pada baris Ha menghasilkan bunyi...', choices: ['ba, bi, bu, be, bo', 'pa, pi, pu, pe, po', 'ga, gi, gu, ge, go', 'da, ji, zu, de, do'], correctIndex: 1, explanationId: 'Handakuten (゜) mengubah はひふへほ menjadi ぱぴぷぺぽ (pa, pi, pu, pe, po).' },
      { id: 'ja-h3-q4', prompt: 'Manakah bacaan yang tepat untuk しゅくだい?', stimulus: 'しゅくだい', audioText: 'しゅくだい', choices: ['shiyukudai', 'shukudai (PR / pekerjaan rumah)', 'sukudai', 'chokudai'], correctIndex: 1, explanationId: 'しゅ (shu) + く (ku) + だ (da) + い (i) = shukudai (PR).' },
    ],
  },
  {
    id: 'ja-script-kata-1',
    language: 'ja',
    order: 4,
    code: 'AKS-JA-04',
    categoryLabel: 'Katakana Bag. 1',
    title: 'Katakana Dasar & Pembeda Pasangan Mirip (シ/ツ · ソ/ン)',
    subtitle: 'Menguasai huruf Katakana bersudut tegas yang wajib muncul pada kata serapan, nama tempat, dan soal pengumuman JLPT.',
    estimatedMinutes: 20,
    passMinPct: 80,
    conceptNotes: [
      'Katakana digunakan untuk kata serapan bahasa asing (カメラ kamera, レストラン restoran), nama orang/negara asing, dan penekanan istilah.',
      'Pasangan paling sering tertukar: シ (shi) titiknya tersusun VERTIKAL dan garisnya menyapu KE ATAS; ツ (tsu) titiknya HORIZONTAL dan garisnya menyapu KE BAWAH!',
      'Aturan sama berlaku pada ン (n — menyapu KE ATAS seperti シ) dan ソ (so — menyapu KE BAWAH seperti ツ).',
    ],
    characters: [
      { symbol: 'ア', name: 'a', pronunciation: 'a', exampleWord: 'アイス', exampleReading: 'aisu', exampleMeaningId: 'es krim', tip: 'Sudut tegas seperti kapak kecil.' },
      { symbol: 'イ', name: 'i', pronunciation: 'i', exampleWord: 'インド', exampleReading: 'indo', exampleMeaningId: 'India', tip: 'Miring kiri + batang vertikal.' },
      { symbol: 'ウ', name: 'u', pronunciation: 'u', exampleWord: 'ウイルス', exampleReading: 'uirusu', exampleMeaningId: 'virus', tip: 'Mirip versi tajam dari Hiragana う.' },
      { symbol: 'エ', name: 'e', pronunciation: 'e', exampleWord: 'エアコン', exampleReading: 'eakon', exampleMeaningId: 'AC (pendingin ruangan)', tip: 'Seperti huruf kapital I dengan balok atas-bawah.' },
      { symbol: 'オ', name: 'o', pronunciation: 'o', exampleWord: 'オレンジ', exampleReading: 'orenji', exampleMeaningId: 'jeruk', tip: 'Seperti silang dengan goresan miring kiri bawah.' },
      { symbol: 'カ', name: 'ka', pronunciation: 'ka', exampleWord: 'カメラ', exampleReading: 'kamera', exampleMeaningId: 'kamera', tip: 'Sama persis dengan Hiragana か tetapi tajam tanpa titik.' },
      { symbol: 'キ', name: 'ki', pronunciation: 'ki', exampleWord: 'キッチン', exampleReading: 'kicchin', exampleMeaningId: 'dapur', tip: 'Dua garis mendatar dipotong batang miring tanpa lengkung.' },
      { symbol: 'ク', name: 'ku', pronunciation: 'ku', exampleWord: 'クラス', exampleReading: 'kurasu', exampleMeaningId: 'kelas', tip: 'Seperti angka 7 dengan goresan kecil kiri.' },
      { symbol: 'シ', name: 'shi', pronunciation: 'shi', exampleWord: 'シャツ', exampleReading: 'shatsu', exampleMeaningId: 'kemeja', tip: '2 titik BERTUMPUK vertikal + garis menyapu KE ATAS (lihat ke kanan).' },
      { symbol: 'ツ', name: 'tsu', pronunciation: 'tsu', exampleWord: 'ツアー', exampleReading: 'tsuaa', exampleMeaningId: 'tur wisata', tip: '2 titik SEJAJAR di atas + garis menyapu KE BAWAH (lihat ke bawah).' },
      { symbol: 'ソ', name: 'so', pronunciation: 'so', exampleWord: 'ソファ', exampleReading: 'sofa', exampleMeaningId: 'sofa', tip: '1 titik atas + garis menyapu KE BAWAH (sama arahnya dengan ツ).' },
      { symbol: 'ン', name: 'n', pronunciation: 'n', exampleWord: 'パン', exampleReading: 'pan', exampleMeaningId: 'roti', tip: '1 titik kiri + garis menyapu KE ATAS (sama arahnya dengan シ).' },
      { symbol: 'テ', name: 'te', pronunciation: 'te', exampleWord: 'テスト', exampleReading: 'tesuto', exampleMeaningId: 'tes / ujian', tip: 'Dua garis atas + batang melengkung turun.' },
      { symbol: 'ト', name: 'to', pronunciation: 'to', exampleWord: 'トマト', exampleReading: 'tomato', exampleMeaningId: 'tomat', tip: 'Batang tegak dengan cabang pendek ke kanan.' },
      { symbol: 'ノ', name: 'no', pronunciation: 'no', exampleWord: 'ノート', exampleReading: 'nooto', exampleMeaningId: 'buku catatan', tip: 'Satu garis miring menyapu dari kanan atas ke kiri bawah.' },
    ],
    quiz: [
      { id: 'ja-k1-q1', prompt: 'Bagaimana cara membaca kata Katakana berikut?', stimulus: 'テスト', audioText: 'テスト', choices: ['tesuto (tes/ujian)', 'tomato (tomat)', 'takushii (taksi)', 'terebi (TV)'], correctIndex: 0, explanationId: 'テ (te) + ス (su) + ト (to) = tesuto (ujian).' },
      { id: 'ja-k1-q2', prompt: 'Manakah huruf Katakana untuk "shi" dan "tsu" secara berurutan?', choices: ['ツ lalu シ', 'シ lalu ツ', 'ン lalu ソ', 'ソ lalu ン'], correctIndex: 1, explanationId: 'シ (shi) titiknya bertumpuk vertikal menyapu ke atas; ツ (tsu) titiknya sejajar di atas menyapu ke bawah.' },
      { id: 'ja-k1-q3', prompt: 'Kata serapan apakah yang tertulis di bawah ini?', stimulus: 'カメラ', audioText: 'カメラ', choices: ['kafe', 'kamera', 'kurasu', 'karenda'], correctIndex: 1, explanationId: 'カ (ka) + メ (me) + ラ (ra) = kamera.' },
      { id: 'ja-k1-q4', prompt: 'Bagaimana cara membaca kata Katakana ini?', stimulus: 'エアコン', audioText: 'エアコン', choices: ['eakon (AC)', 'orenji (jeruk)', 'aisu (es krim)', 'apuri (aplikasi)'], correctIndex: 0, explanationId: 'エ (e) + ア (a) + コ (ko) + ン (n) = eakon (air conditioner / AC).' },
    ],
  },
  {
    id: 'ja-script-kata-2',
    language: 'ja',
    order: 5,
    code: 'AKS-JA-05',
    categoryLabel: 'Katakana Bag. 2',
    title: 'Katakana Penutup, Tanda Panjang (ー) & Kosakata Serapan JLPT',
    subtitle: 'Menuntaskan seluruh Katakana dan membaca tanda perpanjangan vokal (ー) yang selalu muncul pada papan pengumuman dan soal Dokkai.',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Garis datar panjang (ー / Chōonpu) memperpanjang bunyi vokal huruf tepat sebelumnya sebanyak 1 ketukan: コーヒー (koohii = kopi), スーパー (suupaa = supermarket).',
      'Kombinasi modern Katakana membantu melafalkan bunyi asing: ファ (fa), ティ (ti), ウィ (wi), ジェ (je).',
      'Setelah lulus unit ini, Anda telah menguasai 100% aksara Kana dan siap membangun 100–2.136 Kanji secara bertahap!',
    ],
    characters: [
      { symbol: 'ハ', name: 'ha', pronunciation: 'ha', exampleWord: 'バス', exampleReading: 'basu', exampleMeaningId: 'bus', tip: 'Dua goresan menyebar seperti atap terbuka.' },
      { symbol: 'ホ', name: 'ho', pronunciation: 'ho', exampleWord: 'ホテル', exampleReading: 'hoteru', exampleMeaningId: 'hotel', tip: 'Seperti kanji pohon (木) dengan titik kiri-kanan.' },
      { symbol: 'マ', name: 'ma', pronunciation: 'ma', exampleWord: 'マスク', exampleReading: 'masuku', exampleMeaningId: 'masker', tip: 'Garis atas berbalik tajam + goresan penahan bawah.' },
      { symbol: 'メ', name: 'me', pronunciation: 'me', exampleWord: 'メニュー', exampleReading: 'menyuu', exampleMeaningId: 'menu', tip: 'Tanda silang miring.' },
      { symbol: 'ラ', name: 'ra', pronunciation: 'ra', exampleWord: 'ラジオ', exampleReading: 'rajio', exampleMeaningId: 'radio', tip: 'Garis pendek atas + bentuk フ di bawah.' },
      { symbol: 'ル', name: 'ru', pronunciation: 'ru', exampleWord: 'ルール', exampleReading: 'ruuru', exampleMeaningId: 'aturan', tip: 'Goresan kiri turun melengkung + kanan turun lalu menjentik ke atas.' },
      { symbol: 'レ', name: 're', pronunciation: 're', exampleWord: 'レストラン', exampleReading: 'resutoran', exampleMeaningId: 'restoran', tip: 'Satu goresan turun lalu menyapu tajam ke kanan atas (seperti bagian kanan ル).' },
      { symbol: 'ロ', name: 'ro', pronunciation: 'ro', exampleWord: 'ロボット', exampleReading: 'robotto', exampleMeaningId: 'robot', tip: 'Bentuk kotak persegi sempurna.' },
      { symbol: 'ー', name: 'chōonpu', pronunciation: 'vokal panjang', exampleWord: 'コーヒー', exampleReading: 'koohii', exampleMeaningId: 'kopi', tip: 'Memperpanjang vokal huruf Katakana sebelumnya 1 ketukan.' },
    ],
    quiz: [
      { id: 'ja-k2-q1', prompt: 'Apa arti dan cara baca kata Katakana berikut?', stimulus: 'ホテル', audioText: 'ホテル', choices: ['hoteru (hotel)', 'hosupitaru (rumah sakit)', 'hooru (aula)', 'hotto (panas)'], correctIndex: 0, explanationId: 'ホ (ho) + テ (te) + ル (ru) = hoteru (hotel).' },
      { id: 'ja-k2-q2', prompt: 'Fungsi tanda garis panjang (ー) pada kata スーパー (suupaa) adalah...', choices: ['Menghentikan bacaan', 'Memperpanjang bunyi vokal sebelumnya 1 ketukan', 'Mengubah huruf menjadi konsonan ganda', 'Menandai akhir kalimat'], correctIndex: 1, explanationId: 'Chōonpu (ー) memperpanjang vokal huruf sebelumnya: スー = suu, パー = paa.' },
      { id: 'ja-k2-q3', prompt: 'Baca kata Katakana yang sering muncul di soal Dokkai JLPT berikut:', stimulus: 'レストラン', audioText: 'resutoran', choices: ['resutoran (restoran)', 'reshipi (resep)', 'rentakaa (sewa mobil)', 'reji (kasir)'], correctIndex: 0, explanationId: 'レ (re) + ス (su) + ト (to) + ラ (ra) + ン (n) = resutoran (restoran).' },
      { id: 'ja-k2-q4', prompt: 'Bagaimana cara membaca kata Katakana berikut?', stimulus: 'コーヒー', audioText: 'コーヒー', choices: ['koohii (kopi)', 'keeki (kue)', 'koora (kola)', 'kaado (kartu)'], correctIndex: 0, explanationId: 'コ (ko) + ー + ヒ (hi) + ー = koohii (kopi).' },
    ],
  },

  // =========================================================================
  // ARABIC SCRIPT BOOTCAMP (PHASE 0: HIJAIYAH, 4 FORMS, HARAKAT & GUNDUL)
  // =========================================================================
  {
    id: 'ar-script-hijaiyah-1',
    language: 'ar',
    order: 1,
    code: 'AKS-AR-01',
    categoryLabel: 'Hijaiyah Bag. 1',
    title: 'Huruf Hijaiyah 1–14 (ا – ص) & Bentuk Sambung 4 Posisi',
    subtitle: 'Mempelajari bentuk Terpisah, Awal, Tengah, dan Akhir dari 14 huruf pertama serta mengenali 5 huruf yang TIDAK menyambung ke kiri.',
    estimatedMinutes: 20,
    passMinPct: 80,
    conceptNotes: [
      'Tulisan Arab dibaca dan ditulis dari KANAN KE KIRI (RTL). Setiap huruf berubah bentuk sesuai posisinya: Terpisah, Awal, Tengah, atau Akhir.',
      'Aturan Emas: Ada 6 huruf Hijaiyah yang TIDAK BISA menyambung ke huruf di sebelah kirinya (ا د ذ ر ز و). Lima di antaranya ada di unit ini!',
      'Huruf yang bentuk badannya kembar (ب ت ث dan ج ح خ) dibedakan secara mutlak dari jumlah dan posisi titiknya.',
    ],
    characters: [
      { symbol: 'ا', name: 'Alif', pronunciation: 'a / panjang', arabicForms: { isolated: 'ا', initial: 'ا', medial: 'ـا', final: 'ـا', connectsLeft: false }, exampleWord: 'أُسْتَاذٌ', exampleReading: 'ustādzun', exampleMeaningId: 'guru / dosen', tip: 'Tidak menyambung ke kiri; hanya menerima sambungan dari kanan.' },
      { symbol: 'ب', name: 'Ba', pronunciation: 'b', arabicForms: { isolated: 'ب', initial: 'بـ', medial: 'ـبـ', final: 'ـب', connectsLeft: true }, exampleWord: 'بَيْتٌ', exampleReading: 'baytun', exampleMeaningId: 'rumah', tip: 'Satu titik di BAWAH mangkuk.' },
      { symbol: 'ت', name: 'Ta', pronunciation: 't', arabicForms: { isolated: 'ت', initial: 'تـ', medial: 'ـتـ', final: 'ـت', connectsLeft: true }, exampleWord: 'تَعْلِيمٌ', exampleReading: 'ta‘līmun', exampleMeaningId: 'pendidikan', tip: 'Dua titik di ATAS mangkuk.' },
      { symbol: 'ث', name: 'Tsa', pronunciation: 'ts (th)', arabicForms: { isolated: 'ث', initial: 'ثـ', medial: 'ـثـ', final: 'ـث', connectsLeft: true }, exampleWord: 'ثَقَافَةٌ', exampleReading: 'tsaqāfatun', exampleMeaningId: 'budaya', tip: 'Tiga titik di atas; ujung lidah di antara gigi (seperti "think").' },
      { symbol: 'ج', name: 'Jim', pronunciation: 'j', arabicForms: { isolated: 'ج', initial: 'جـ', medial: 'ـجـ', final: 'ـج', connectsLeft: true }, exampleWord: 'جَامِعَةٌ', exampleReading: 'jāmi‘atun', exampleMeaningId: 'universitas', tip: 'Satu titik di tengah/bawah.' },
      { symbol: 'ح', name: 'Ha (halus)', pronunciation: 'ḥ', arabicForms: { isolated: 'ح', initial: 'حـ', medial: 'ـحـ', final: 'ـح', connectsLeft: true }, exampleWord: 'حِوَارٌ', exampleReading: 'ḥiwārun', exampleMeaningId: 'dialog / percakapan', tip: 'Tanpa titik; keluar jernih dari tengah tenggorokan.' },
      { symbol: 'خ', name: 'Kha', pronunciation: 'kh', arabicForms: { isolated: 'خ', initial: 'خـ', medial: 'ـخـ', final: 'ـخ', connectsLeft: true }, exampleWord: 'خَبَرٌ', exampleReading: 'khabarun', exampleMeaningId: 'berita / predikat', tip: 'Satu titik di atas.' },
      { symbol: 'د', name: 'Dal', pronunciation: 'd', arabicForms: { isolated: 'د', initial: 'د', medial: 'ـد', final: 'ـد', connectsLeft: false }, exampleWord: 'دَرْسٌ', exampleReading: 'darsun', exampleMeaningId: 'pelajaran', tip: 'Tidak menyambung ke kiri.' },
      { symbol: 'ذ', name: 'Dzal', pronunciation: 'dz', arabicForms: { isolated: 'ذ', initial: 'ذ', medial: 'ـذ', final: 'ـذ', connectsLeft: false }, exampleWord: 'ذِكْرٌ', exampleReading: 'dzikrun', exampleMeaningId: 'ingatan / sebutan', tip: 'Sama seperti د dengan satu titik di atas; tidak menyambung ke kiri.' },
      { symbol: 'ر', name: 'Ra', pronunciation: 'r', arabicForms: { isolated: 'ر', initial: 'ر', medial: 'ـر', final: 'ـر', connectsLeft: false }, exampleWord: 'رِسَالَةٌ', exampleReading: 'risālatun', exampleMeaningId: 'surat / tesis', tip: 'Melengkung di bawah garis; tidak menyambung ke kiri.' },
      { symbol: 'ز', name: 'Zay', pronunciation: 'z', arabicForms: { isolated: 'ز', initial: 'ز', medial: 'ـز', final: 'ـز', connectsLeft: false }, exampleWord: 'زَمَنٌ', exampleReading: 'zamanun', exampleMeaningId: 'waktu / masa', tip: 'Seperti ر dengan satu titik di atas; tidak menyambung ke kiri.' },
      { symbol: 'س', name: 'Sin', pronunciation: 's', arabicForms: { isolated: 'س', initial: 'سـ', medial: 'ـسـ', final: 'ـس', connectsLeft: true }, exampleWord: 'سُؤَالٌ', exampleReading: 'su’ālun', exampleMeaningId: 'pertanyaan', tip: 'Tiga gigi kecil tanpa titik.' },
      { symbol: 'ش', name: 'Syin', pronunciation: 'sy (sh)', arabicForms: { isolated: 'ش', initial: 'شـ', medial: 'ـشـ', final: 'ـش', connectsLeft: true }, exampleWord: 'شَهْرٌ', exampleReading: 'syahrun', exampleMeaningId: 'bulan (kalender)', tip: 'Seperti س dengan tiga titik di atas.' },
      { symbol: 'ص', name: 'Shad', pronunciation: 'ṣ (tebal)', arabicForms: { isolated: 'ص', initial: 'صـ', medial: 'ـصـ', final: 'ـص', connectsLeft: true }, exampleWord: 'صَفْحَةٌ', exampleReading: 'ṣafḥatun', exampleMeaningId: 'halaman', tip: 'Huruf tebal (tafkhim); bunyinya berat dan penuh.' },
    ],
    quiz: [
      { id: 'ar-h1-q1', prompt: 'Manakah kelompok huruf yang TIDAK DAPAT menyambung ke huruf di sebelah kirinya?', choices: ['ب ت ث س', 'ا د ذ ر ز', 'ج ح خ ص', 'س ش ص ب'], correctIndex: 1, explanationId: 'ا د ذ ر ز (plus و) hanya menerima sambungan dari kanan dan selalu putus ke kiri.' },
      { id: 'ar-h1-q2', prompt: 'Bentuk sambung huruf ب + ح + ث jika digabungkan menjadi kata "riset/penelitian" adalah...', choices: ['ب ح ث', 'بَحْثٌ', 'تَحْثٌ', 'بَجْثٌ'], correctIndex: 1, explanationId: 'Ketiga huruf menyambung: بـ (1 titik bawah) + ـحـ (tanpa titik) + ـث (3 titik atas) = بَحْثٌ (baḥtsun).' },
      { id: 'ar-h1-q3', prompt: 'Kata manakah yang mengandung huruf د (tidak menyambung ke kiri) di awal kata?', stimulus: 'دَرْسٌ', audioText: 'دَرْسٌ', choices: ['جَامِعَةٌ', 'دَرْسٌ (pelajaran)', 'بَيْتٌ', 'سُؤَالٌ'], correctIndex: 1, explanationId: 'دَرْسٌ diawali د yang tidak tersambung dengan ر, dan ر juga tidak tersambung dengan س.' },
      { id: 'ar-h1-q4', prompt: 'Huruf manakah yang berada di tengah kata «تَحْسِين» (perbaikan)?', stimulus: 'تَحْسِين', choices: ['ح (Ha) dan س (Sin)', 'خ (Kha) dan ش (Syin)', 'ج (Jim) dan ص (Shad)', 'د (Dal) dan ز (Zay)'], correctIndex: 0, explanationId: 'ـحـ tanpa titik adalah Ha, dan ـسـ tanpa titik adalah Sin.' },
    ],
  },
  {
    id: 'ar-script-hijaiyah-2',
    language: 'ar',
    order: 2,
    code: 'AKS-AR-02',
    categoryLabel: 'Hijaiyah Bag. 2',
    title: 'Huruf Hijaiyah 15–28 (ض – ي) & Ta Marbuthah (ة)',
    subtitle: 'Menuntaskan seluruh 28 huruf Hijaiyah termasuk huruf tenggorokan (ع غ), huruf tebal (ط ظ ض ق), dan penanda mu’annats (ة).',
    estimatedMinutes: 20,
    passMinPct: 80,
    conceptNotes: [
      'Huruf ع (Ain) dan غ (Ghain) berubah bentuk cukup drastis di posisi tengah (ـعـ / ـغـ) menjadi segitiga kecil tertutup.',
      'Huruf ق (Qaf, 2 titik atas) berbunyi berat dari pangkal lidah, sangat berbeda dengan ك (Kaf) yang ringan: قَلْب (hati) vs كَلْب (anjing)!',
      'Ta Marbuthah (ة / ـة) hanya muncul di akhir kata benda dan merupakan penanda utama kata berjenis mu’annats (perempuan) dalam Nahwu TOAFL.',
    ],
    characters: [
      { symbol: 'ض', name: 'Dhad', pronunciation: 'ḍ (tebal)', arabicForms: { isolated: 'ض', initial: 'ضـ', medial: 'ـضـ', final: 'ـض', connectsLeft: true }, exampleWord: 'ضَمِيرٌ', exampleReading: 'ḍamīrun', exampleMeaningId: 'kata ganti (dhamir)', tip: 'Seperti ص dengan satu titik di atas.' },
      { symbol: 'ط', name: 'Tha (tebal)', pronunciation: 'ṭ', arabicForms: { isolated: 'ط', initial: 'طـ', medial: 'ـطـ', final: 'ـط', connectsLeft: true }, exampleWord: 'طَالِبٌ', exampleReading: 'ṭālibun', exampleMeaningId: 'mahasiswa / siswa', tip: 'Bentuknya tetap konsisten di semua posisi.' },
      { symbol: 'ظ', name: 'Zha (tebal)', pronunciation: 'ẓ', arabicForms: { isolated: 'ظ', initial: 'ظـ', medial: 'ـظـ', final: 'ـظ', connectsLeft: true }, exampleWord: 'ظَرْفٌ', exampleReading: 'ẓarfun', exampleMeaningId: 'keterangan waktu/tempat', tip: 'Seperti ط dengan satu titik di atas.' },
      { symbol: 'ع', name: '‘Ain', pronunciation: '‘a', arabicForms: { isolated: 'ع', initial: 'عـ', medial: 'ـعـ', final: 'ـع', connectsLeft: true }, exampleWord: 'عِلْمٌ', exampleReading: '‘ilmun', exampleMeaningId: 'ilmu pengetahuan', tip: 'Di tengah kata berubah menjadi bentuk kepala segitiga tertutup (ـعـ).' },
      { symbol: 'غ', name: 'Ghain', pronunciation: 'gh', arabicForms: { isolated: 'غ', initial: 'غـ', medial: 'ـغـ', final: 'ـغ', connectsLeft: true }, exampleWord: 'لُغَةٌ', exampleReading: 'lughatun', exampleMeaningId: 'bahasa', tip: 'Seperti ع dengan satu titik di atas.' },
      { symbol: 'ف', name: 'Fa', pronunciation: 'f', arabicForms: { isolated: 'ف', initial: 'فـ', medial: 'ـفـ', final: 'ـف', connectsLeft: true }, exampleWord: 'فِكْرَةٌ', exampleReading: 'fikratun', exampleMeaningId: 'ide / gagasan', tip: 'Satu titik di atas lingkaran kepala.' },
      { symbol: 'ق', name: 'Qaf', pronunciation: 'q (tebal)', arabicForms: { isolated: 'ق', initial: 'قـ', medial: 'ـقـ', final: 'ـق', connectsLeft: true }, exampleWord: 'قِرَاءَةٌ', exampleReading: 'qirā’atun', exampleMeaningId: 'bacaan / reading', tip: 'Dua titik di atas; makhraj dari pangkal lidah.' },
      { symbol: 'ك', name: 'Kaf', pronunciation: 'k', arabicForms: { isolated: 'ك', initial: 'كـ', medial: 'ـكـ', final: 'ـك', connectsLeft: true }, exampleWord: 'كِتَابٌ', exampleReading: 'kitābun', exampleMeaningId: 'buku', tip: 'Di awal/tengah berbentuk miring tajam (كـ / ـكـ).' },
      { symbol: 'ل', name: 'Lam', pronunciation: 'l', arabicForms: { isolated: 'ل', initial: 'لـ', medial: 'ـلـ', final: 'ـل', connectsLeft: true }, exampleWord: 'لَا / لُغَةٌ', exampleReading: 'lā / lughatun', exampleMeaningId: 'tidak / bahasa', tip: 'Menyambung ke kiri (berbeda dari ا yang tidak menyambung ke kiri!).' },
      { symbol: 'م', name: 'Mim', pronunciation: 'm', arabicForms: { isolated: 'م', initial: 'مـ', medial: 'ـمـ', final: 'ـم', connectsLeft: true }, exampleWord: 'مَكْتَبَةٌ', exampleReading: 'maktabatun', exampleMeaningId: 'perpustakaan', tip: 'Lingkaran kecil; sering jadi awalan isim tempat/pelaku.' },
      { symbol: 'ن', name: 'Nun', pronunciation: 'n', arabicForms: { isolated: 'ن', initial: 'نـ', medial: 'ـنـ', final: 'ـن', connectsLeft: true }, exampleWord: 'نَصٌّ', exampleReading: 'naṣṣun', exampleMeaningId: 'teks / naskah', tip: 'Satu titik di atas.' },
      { symbol: 'ه', name: 'Ha', pronunciation: 'h', arabicForms: { isolated: 'ه', initial: 'هـ', medial: 'ـهـ', final: 'ـه', connectsLeft: true }, exampleWord: 'هٰذَا', exampleReading: 'hādzā', exampleMeaningId: 'ini (mudzakkar)', tip: 'Di akhir kata (ـه) sangat sering menjadi dhamir "-nya" (mudzakkar).' },
      { symbol: 'و', name: 'Wawu', pronunciation: 'w / ū', arabicForms: { isolated: 'و', initial: 'و', medial: 'ـو', final: 'ـو', connectsLeft: false }, exampleWord: 'وَقْتٌ', exampleReading: 'waqtun', exampleMeaningId: 'waktu', tip: 'Huruf ke-6 yang TIDAK menyambung ke kiri.' },
      { symbol: 'ي', name: 'Ya', pronunciation: 'y / ī', arabicForms: { isolated: 'ي', initial: 'يـ', medial: 'ـيـ', final: 'ـي', connectsLeft: true }, exampleWord: 'يَوْمٌ', exampleReading: 'yawmun', exampleMeaningId: 'hari', tip: 'Dua titik di bawah.' },
    ],
    quiz: [
      { id: 'ar-h2-q1', prompt: 'Bagaimana cara membedakan huruf ل (Lam) dan ا (Alif) di tengah sebuah kata?', choices: ['ل tidak menyambung ke kiri, ا menyambung ke kiri', 'ل menyambung ke huruf kiri (ـلـ), sedangkan ا selalu putus ke kiri (ـا)', 'Keduanya identik dan tidak bisa dibedakan', 'ا memiliki titik di bawah'], correctIndex: 1, explanationId: 'Alif tidak pernah menyambung ke huruf setelahnya (kiri), sedangkan Lam selalu menyambung ke kiri (mis. عِلْم).' },
      { id: 'ar-h2-q2', prompt: 'Manakah ejaan sambung yang benar untuk ك + ت + ا + ب ("buku")?', choices: ['كِتَابٌ', 'قِتَابٌ', 'كِتَالٌ', 'لِتَابٌ'], correctIndex: 0, explanationId: 'كـ (awal) + ـتـ (tengah) + ـا (putus ke kiri) + ب (terpisah) = كِتَابٌ (kitābun).' },
      { id: 'ar-h2-q3', prompt: 'Apa fungsi tanda ة (Ta Marbuthah) di akhir kata seperti مَكْتَبَةٌ atau جَامِعَةٌ?', choices: ['Menandakan kata kerja lampau', 'Penanda umum kata benda berjenis mu’annats (perempuan)', 'Menandakan bilangan jamak', 'Mengubah bunyi menjadi Qaf'], correctIndex: 1, explanationId: 'Ta Marbuthah (ة) adalah penanda utama isim mu’annats yang sangat penting saat mencocokkan dhamir dan sifat di TOAFL.' },
      { id: 'ar-h2-q4', prompt: 'Huruf apakah yang tertulis di tengah kata «مَعْرِفَةٌ» (pengetahuan)?', stimulus: 'مَعْرِفَةٌ', audioText: 'مَعْرِفَةٌ', choices: ['ـعـ (‘Ain)', 'ـغـ (Ghain)', 'ـفـ (Fa)', 'ـقـ (Qaf)'], correctIndex: 0, explanationId: 'Bentuk segitiga tertutup tanpa titik di tengah adalah ‘Ain (ـعـ): م + ع + ر + ف + ة.' },
    ],
  },
  {
    id: 'ar-script-harakat',
    language: 'ar',
    order: 3,
    code: 'AKS-AR-03',
    categoryLabel: 'Harakat & Bunyi',
    title: 'Harakat Dasar (Fathah, Kasrah, Dhammah, Sukun, Tasydid, Tanwin)',
    subtitle: 'Menguasai tanda baca vokal yang bukan hanya menentukan cara membaca, tetapi juga menentukan posisi Subjek (Marfu’) dan Objek (Manshub) di Nahwu!',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Tiga vokal pendek: Fathah (ـَ = a), Kasrah (ـِ = i), Dhammah (ـُ = u). Sukun (ـْ) mematikan konsonan.',
      'Tasydid (ـّ) menggandakan huruf konsonan (mis. مُدَرِّسٌ = mudarrisun, huruf r dibaca ganda).',
      'Tanwin (ـً an, ـٍ in, ـٌ un) muncul di akhir kata benda tak tentu (nakirah). Dalam Nahwu: Dhammah = Subjek (Marfu’), Fathah = Objek (Manshub), Kasrah = Setelah Huruf Jar (Majrur)!',
    ],
    characters: [
      { symbol: 'ـَ', name: 'Fathah', pronunciation: 'a', exampleWord: 'كَتَبَ', exampleReading: 'kataba', exampleMeaningId: 'dia telah menulis', tip: 'Garis miring kecil di atas huruf; juga tanda Manshub (Objek).' },
      { symbol: 'ـِ', name: 'Kasrah', pronunciation: 'i', exampleWord: 'فِي الكِتَابِ', exampleReading: 'fīl-kitābi', exampleMeaningId: 'di dalam buku', tip: 'Garis miring kecil di bawah huruf; juga tanda Majrur.' },
      { symbol: 'ـُ', name: 'Dhammah', pronunciation: 'u', exampleWord: 'يَكْتُبُ', exampleReading: 'yaktubu', exampleMeaningId: 'sedang menulis', tip: 'Seperti wawu kecil di atas huruf; juga tanda Marfu’ (Subjek).' },
      { symbol: 'ـْ', name: 'Sukun', pronunciation: 'mati', exampleWord: 'مَكْتَبٌ', exampleReading: 'maktabun', exampleMeaningId: 'meja / kantor', tip: 'Bulatan kecil di atas huruf menandakan konsonan mati.' },
      { symbol: 'ـّ', name: 'Tasydid (Syaddah)', pronunciation: 'ganda', exampleWord: 'مُعَلِّمٌ', exampleReading: 'mu‘allimun', exampleMeaningId: 'guru / pengajar', tip: 'Seperti huruf w kecil; huruf dibaca ganda/ditekan.' },
      { symbol: 'ـٌ / ـً / ـٍ', name: 'Tanwin', pronunciation: 'un / an / in', exampleWord: 'كِتَابًا', exampleReading: 'kitāban', exampleMeaningId: 'sebuah buku (objek)', tip: 'Tanwin tidak pernah bertemu awalan ال (Alif Lam).' },
    ],
    quiz: [
      { id: 'ar-hr-q1', prompt: 'Bagaimana cara membaca kata berharakat berikut?', stimulus: 'مُدَرِّسٌ', audioText: 'مُدَرِّسٌ', choices: ['madrasatun', 'mudarrisun (pengajar)', 'darsun', 'yadrusu'], correctIndex: 1, explanationId: 'مُ (mu) + دَ (da) + رِّ (rri, bertasydid) + سٌ (sun) = mudarrisun.' },
      { id: 'ar-hr-q2', prompt: 'Manakah pasangan yang BENAR antara harakat akhir kata benda dan fungsinya di Nahwu?', choices: ['Kasrah = Subjek, Dhammah = Objek', 'Dhammah = Marfu’ (Subjek), Fathah = Manshub (Objek), Kasrah = Majrur', 'Sukun selalu menandakan Subjek', 'Tanwin hanya dipakai bersama ال'], correctIndex: 1, explanationId: 'Tanda i’rab asal: Dhammah (Marfu’), Fathah (Manshub), Kasrah (Majrur).' },
      { id: 'ar-hr-q3', prompt: 'Mengapa penulisan «الكِتَابٌ» SALAH secara kaidah bahasa Arab?', choices: ['Karena huruf ك salah', 'Karena awalan ال (ma’rifah) tidak boleh bertemu tanwin (ـٌ)', 'Karena tidak ada huruf mad', 'Karena harus memakai tasydid'], correctIndex: 1, explanationId: 'Alif Lam (ال) menandakan kata tentu (definit), sedangkan tanwin menandakan kata tak tentu—keduanya tidak pernah bergabung.' },
      { id: 'ar-hr-q4', prompt: 'Apa arti tanda Tasydid (ـّ) pada kata «دَرَّسَ» (mengajar) dibanding «دَرَسَ» (belajar)?', choices: ['Menghilangkan huruf ر', 'Menggandakan huruf ر sehingga maknanya berubah dari "belajar" jadi "mengajar"', 'Memanjangkan huruf د', 'Membuat kata menjadi jamak'], correctIndex: 1, explanationId: 'Tasydid pada huruf tengah (wazan فَعَّلَ) mengubah makna kata kerja secara drastis!' },
    ],
  },
  {
    id: 'ar-script-mad-al',
    language: 'ar',
    order: 4,
    code: 'AKS-AR-04',
    categoryLabel: 'Mad & Alif Lam',
    title: 'Vokal Panjang (Mad ا/و/ي) & Al-Syamsiyah vs Al-Qamariyah',
    subtitle: 'Membedakan vokal panjang vs pendek dan membaca awalan ال dengan lancar layaknya penutur Fusha di Istima’ TOAFL.',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Mad (vokal panjang 2 harakat): Fathah + ا = ā (كَاتِب = penulis), Kasrah + ي = ī (كَبِير = besar), Dhammah + و = ū (عُلُوم = ilmu-ilmu).',
      'Panjang-pendek mengubah arti: كَتَبَ (kataba = menulis) vs كَاتِبٌ (kātibun = penulis); جَمَل (unta) vs جَمَال (keindahan)!',
      'Al-Qamariyah: huruf ل pada ال dibaca jelas (القَمَر = al-qamaru, الكِتَاب = al-kitābu). Al-Syamsiyah: huruf ل melebur ke huruf berikutnya yang bertasydid (الشَّمْس = asy-syamsu, الطَّالِب = aṭ-ṭālibu).',
    ],
    characters: [
      { symbol: 'ـَا', name: 'Mad Alif', pronunciation: 'ā (panjang)', exampleWord: 'كَاتِبٌ', exampleReading: 'kātibun', exampleMeaningId: 'penulis', tip: 'Fathah bertemu Alif dibaca panjang 2 ketukan.' },
      { symbol: 'ـِي', name: 'Mad Ya', pronunciation: 'ī (panjang)', exampleWord: 'جَدِيدٌ', exampleReading: 'jadīdun', exampleMeaningId: 'baru', tip: 'Kasrah bertemu Ya sukun dibaca panjang ī.' },
      { symbol: 'ـُو', name: 'Mad Wawu', pronunciation: 'ū (panjang)', exampleWord: 'عُلُومٌ', exampleReading: '‘ulūmun', exampleMeaningId: 'ilmu-ilmu', tip: 'Dhammah bertemu Wawu sukun dibaca panjang ū.' },
      { symbol: 'الْـ', name: 'Al-Qamariyah', pronunciation: 'al- (jelas)', exampleWord: 'الجَامِعَةُ', exampleReading: 'al-jāmi‘atu', exampleMeaningId: 'universitas itu', tip: 'Lam dibaca jelas sebelum 14 huruf Qamariyah (ا ب ج ح خ ع غ ف ق ك م ه و ي).' },
      { symbol: 'الـّ', name: 'Al-Syamsiyah', pronunciation: 'a + ganda', exampleWord: 'التَّعْلِيمُ', exampleReading: 'at-ta‘līmu', exampleMeaningId: 'pendidikan itu', tip: 'Lam tidak dibaca; langsung masuk ke huruf bertasydid setelahnya.' },
    ],
    quiz: [
      { id: 'ar-md-q1', prompt: 'Bagaimana cara membaca kata berawalan Al-Syamsiyah berikut?', stimulus: 'الطَّالِبُ', audioText: 'الطَّالِبُ', choices: ['al-ṭālibu', 'aṭ-ṭālibu (mahasiswa itu)', 'al-ṭalabu', 'at-tālibu'], correctIndex: 1, explanationId: 'Huruf ط adalah huruf Syamsiyah sehingga ل melebur dan dibaca "aṭ-ṭālibu".' },
      { id: 'ar-md-q2', prompt: 'Manakah kata yang mengandung Al-Qamariyah (huruf Lam dibaca jelas "al-")?', choices: ['الشَّمْسُ', 'النَّصُّ', 'المَكْتَبَةُ', 'الدَّرْسُ'], correctIndex: 2, explanationId: 'م adalah huruf Qamariyah → المَكْتَبَةُ dibaca "al-maktabatu".' },
      { id: 'ar-md-q3', prompt: 'Apa perbedaan arti antara كَتَبَ (pendek) dan كَاتِبٌ (panjang dengan Mad Alif)?', choices: ['Keduanya kata kerja', 'كَتَبَ = telah menulis (fi’il), كَاتِبٌ = penulis (isim fa’il)', 'كَاتِبٌ = buku-buku', 'Tidak ada beda arti'], correctIndex: 1, explanationId: 'Mad Alif setelah huruf pertama mengubah fi’il menjadi isim fa’il (pelaku): kataba → kātib (penulis).' },
      { id: 'ar-md-q4', prompt: 'Bacaan yang tepat untuk kata «المَعْلُومَاتُ» (informasi) adalah...', stimulus: 'المَعْلُومَاتُ', audioText: 'المَعْلُومَاتُ', choices: ['al-ma‘lumatu', 'al-ma‘lūmātu (dua vokal panjang: ū dan ā)', 'am-ma‘lūmatu', 'al-mu‘allimātu'], correctIndex: 1, explanationId: 'Terdapat Mad Wawu (لُو = lū) dan Mad Alif (مَا = mā) serta Al-Qamariyah (al-).' },
    ],
  },
  {
    id: 'ar-script-gundul-bridge',
    language: 'ar',
    order: 5,
    code: 'AKS-AR-05',
    categoryLabel: 'Jembatan Teks Gundul',
    title: 'Membaca Teks Arab Gundul (Tanpa Harakat) via Pola Wazan',
    subtitle: 'Langkah krusial sebelum masuk Fase Mufradat & Qira’ah TOAFL: melatih otak menebak harakat otomatis dari bentuk huruf dan wazan.',
    estimatedMinutes: 20,
    passMinPct: 80,
    conceptNotes: [
      'Soal TOAFL resmi dicetak tanpa harakat (teks gundul). Penutur Arab membaca teks gundul bukan dengan menebak acak, melainkan dengan mengenali POLA WAZAN (cetakan kata).',
      'Contoh pola paling sering muncul: مَفْعَل/مَفْعَلَة (tempat: مكتب maktab, مدرسة madrasah), فَاعِل (pelaku: طالب thālib, كاتب kātib), تَفْعِيل (proses: تعليم ta‘līm, تطوير taṭwīr).',
      'Saat melihat kata gundul «تطوير», kenali awalan ت dan sisipan ي sebelum huruf akhir → pasti dibaca taṭwīr (pengembangan)!',
    ],
    characters: [
      { symbol: 'مكتب', name: 'Pola مَفْعَل (Tempat)', pronunciation: 'maktab', exampleWord: 'مَكْتَبَة', exampleReading: 'maktabah', exampleMeaningId: 'perpustakaan', tip: 'Awalan م + 3 huruf akar sering menunjuk tempat (مَدْرَسَة، مَسْجِد، مَكْتَب).' },
      { symbol: 'طالب', name: 'Pola فَاعِل (Pelaku)', pronunciation: 'ṭālib', exampleWord: 'بَاحِث', exampleReading: 'bāḥits', exampleMeaningId: 'peneliti', tip: 'Alif di posisi huruf ke-2 selalu dibaca ā dan menunjuk pelaku.' },
      { symbol: 'تعليم', name: 'Pola تَفْعِيل (Proses)', pronunciation: 'ta‘līm', exampleWord: 'تَطْوِير', exampleReading: 'taṭwīr', exampleMeaningId: 'pengembangan', tip: 'Awalan ت + ي sebelum huruf terakhir = pola ta-f‘īl (proses/aktivitas).' },
      { symbol: 'معلومات', name: 'Pola مَفْعُولَات (Objek Jamak)', pronunciation: 'ma‘lūmāt', exampleWord: 'مَخْطُوطَات', exampleReading: 'makhṭūṭāt', exampleMeaningId: 'manuskrip-manuskrip', tip: 'Awalan م + و + akhiran ات = jamak benda yang dikenai pekerjaan.' },
    ],
    quiz: [
      { id: 'ar-gn-q1', prompt: 'Bagaimana membaca kata gundul «تنظيم» dengan mengenali pola تَفْعِيل?', stimulus: 'تنظيم', audioText: 'تَنْظِيم', choices: ['tanẓīm (pengaturan/organisasi)', 'naẓama', 'munẓim', 'niẓām'], correctIndex: 0, explanationId: 'Awalan ت + sisipan ي sebelum huruf terakhir mengikuti pola تَفْعِيل → tanẓīm.' },
      { id: 'ar-gn-q2', prompt: 'Kata gundul «باحث» (akar ب-ح-ث = meneliti) mengikuti pola فَاعِل, sehingga artinya adalah...', stimulus: 'باحث', audioText: 'بَاحِث', choices: ['tempat penelitian', 'peneliti (pelaku)', 'sudah diteliti', 'tidak meneliti'], correctIndex: 1, explanationId: 'Alif pada posisi huruf kedua membentuk isim fa’il (فَاعِل) yang bermakna pelaku → bāḥits (peneliti).' },
      { id: 'ar-gn-q3', prompt: 'Kata gundul «مدرسة» diawali م dan berakhiran ة, menunjukkan...', stimulus: 'مدرسة', audioText: 'مَدْرَسَة', choices: ['madrasah (tempat belajar / sekolah)', 'mudarris (guru)', 'darasa (telah belajar)', 'durūs (pelajaran-pelajaran)'], correctIndex: 0, explanationId: 'Akar د-ر-س (belajar) dalam pola مَفْعَلَة menghasilkan madrasah (tempat belajar).' },
      { id: 'ar-gn-q4', prompt: 'Tentukan arti dan bacaan kalimat gundul sederhana ini: «يكتب الطالب الدرس»', stimulus: 'يكتب الطالب الدرس', audioText: 'يَكْتُبُ الطَّالِبُ الدَّرْسَ', choices: ['yaktubuṭ-ṭālibud-darsa (Mahasiswa itu sedang menulis pelajaran)', 'kataba al-kitāb', 'al-ṭālibu yadrusu al-maktabah', 'al-darsu yaktubu aṭ-ṭālib'], correctIndex: 0, explanationId: 'يكتب (sedang menulis) + الطالب (mahasiswa itu) + الدرس (pelajaran itu).' },
    ],
  },

  // =========================================================================
  // ENGLISH FOUNDATION BOOTCAMP (PHASE 0: PHONICS, MINIMAL PAIRS, CORE SYNTAX)
  // =========================================================================
  {
    id: 'en-script-phonics',
    language: 'en',
    order: 1,
    code: 'FND-EN-01',
    categoryLabel: 'Fonetik & Bunyi Mirip',
    title: 'Minimal Pairs & Bunyi Jebakan Listening (TOEFL · IELTS · TOEIC)',
    subtitle: 'Melatih telinga membedakan vokal panjang/pendek, angka 13 vs 30, dan homofon yang paling sering menjebak peserta Indonesia.',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Dalam bahasa Inggris, ejaan dan bunyi sering berbeda. Membedakan vokal panjang (/iː/ leave) vs pendek (/ɪ/ live) mencegah salah pilih jawaban di Listening.',
      'Angka belasan (-teen: thirteen, fifteen) memiliki tekanan di suku kata KEDUA, sedangkan puluhan (-ty: thirty, fifty) memiliki tekanan di suku kata PERTAMA!',
      'Perhatikan bunyi akhir -s, -ed (/t/, /d/, /ɪd/), dan konsonan p/b, f/v, th (/θ/ vs /ð/) yang sering hilang saat berbicara cepat.',
    ],
    characters: [
      { symbol: '/iː/ vs /ɪ/', name: 'Leave vs Live', pronunciation: 'liːv vs lɪv', exampleWord: 'leave / live', exampleReading: 'liːv / lɪv', exampleMeaningId: 'berangkat / tinggal', tip: 'Vokal panjang /iː/ lebih tegang; /ɪ/ pendek dan rileks.' },
      { symbol: '-teen vs -ty', name: '15 vs 50', pronunciation: 'fif-TEEN vs FIF-ty', exampleWord: 'fifteen / fifty', exampleReading: 'ˌfɪfˈtiːn / ˈfɪfti', exampleMeaningId: '15 (tekan akhir) / 50 (tekan awal)', tip: 'Dengar letak tekanan (stress) dan bunyi /n/ akhir pada belasan.' },
      { symbol: '/ɔː/ vs /ɜː/', name: 'Walk vs Work', pronunciation: 'wɔːk vs wɜːrk', exampleWord: 'walk / work', exampleReading: 'wɔːk / wɜːrk', exampleMeaningId: 'berjalan / bekerja', tip: 'Walk berbunyi "o" terbuka; work berbunyi "er" tengah.' },
      { symbol: '-ed endings', name: 'Worked / Played / Needed', pronunciation: '/t/ · /d/ · /ɪd/', exampleWord: 'developed / decided', exampleReading: 'dɪˈveləpt / dɪˈsaɪdɪd', exampleMeaningId: 'mengembangkan / memutuskan', tip: 'Hanya kata kerja berakhiran bunyi t/d yang menambah suku kata /ɪd/.' },
      { symbol: 'Homophones', name: 'Accept vs Except', pronunciation: 'əkˈsept vs ɪkˈsept', exampleWord: 'accept / except', exampleReading: 'menerima / kecuali', exampleMeaningId: 'menerima vs kecuali', tip: 'Konteks kalimat langsung menentukan apakah kata kerja (accept) atau preposisi (except).' },
    ],
    quiz: [
      { id: 'en-ph-q1', prompt: 'Bagaimana cara paling akurat membedakan angka "14" (fourteen) dan "40" (forty) saat mendengar audio cepat?', choices: ['Fourteen bertekanan di awal, forty di akhir', 'Fourteen bertekanan di suku kata akhir (-TEEN) dan berakhir bunyi /n/; forty bertekanan di awal (FOR-ty)', 'Keduanya dibaca sama persis', 'Forty selalu lebih panjang durasinya'], correctIndex: 1, explanationId: 'Belasan (-teen) menekankan suku kata kedua, sedangkan puluhan (-ty) menekankan suku kata pertama.' },
      { id: 'en-ph-q2', prompt: 'Dengarkan kata berikut lalu pilih arti yang tepat:', audioText: 'The train will leave at seven thirty.', stimulus: 'Audio kalimat pendek (klik Putar)', choices: ['Kereta akan berangkat pukul 07.30', 'Kereta tinggal di stasiun pukul 07.13', 'Kereta datang pukul 07.13', 'Kereta terlambat 30 menit'], correctIndex: 0, explanationId: '"leave" = berangkat, "seven thirty" = 07.30.' },
      { id: 'en-ph-q3', prompt: 'Pada kata kerja lampau berikut, manakah yang akhiran -ed-nya menambah satu suku kata /ɪd/?', choices: ['worked', 'stopped', 'decided', 'watched'], correctIndex: 2, explanationId: '"decide" berakhir bunyi /d/, sehingga "decided" dibaca /dɪˈsaɪ.dɪd/ (3 suku kata).' },
      { id: 'en-ph-q4', prompt: 'Pilih pasangan makna yang benar untuk kalimat: "Everyone attended the seminar except Maria."', choices: ['Semua hadir menerima Maria', 'Semua menghadiri seminar kecuali Maria', 'Hanya Maria yang hadir', 'Seminar dibatalkan karena Maria'], correctIndex: 1, explanationId: '"except" berarti "kecuali" (preposisi pengecualian), berbeda dari "accept" (menerima).' },
    ],
  },
  {
    id: 'en-script-svo',
    language: 'en',
    order: 2,
    code: 'FND-EN-02',
    categoryLabel: 'Fondasi Kalimat & Tenses',
    title: 'Struktur Inti S-V-O, Kelas Kata (Part of Speech) & 4 Tenses Utama',
    subtitle: 'Membedah tulang punggung setiap kalimat bahasa Inggris agar mampu menguraikan bacaan panjang tanpa kebingungan.',
    estimatedMinutes: 20,
    passMinPct: 80,
    conceptNotes: [
      'Setiap kalimat bahasa Inggris WAJIB memiliki minimal 1 Subject (pelaku/topik) dan 1 Finite Verb (kata kerja utama bertenses).',
      'Kenali 4 kelas kata inti lewat akhiran (suffix): Noun (-tion/-ment/-ity), Verb (-ize/-ate/-ify), Adjective (-al/-ive/-ous), Adverb (-ly).',
      'Empat tenses yang mencakup >85% teks TOEFL/IELTS/TOEIC: Simple Present (fakta/rutin), Simple Past (kejadian lampau), Present Perfect (has/have + V3: dampak hingga kini), dan Passive Voice (be + V3).',
    ],
    characters: [
      { symbol: 'S + V + O', name: 'Pola Kalimat Dasar', pronunciation: 'Subject + Verb + Object', exampleWord: 'Researchers analyzed the data.', exampleReading: 'S + V2 + O', exampleMeaningId: 'Para peneliti menganalisis data itu.', tip: 'Cari kata kerja utama dulu untuk membelah kalimat panjang jadi dua bagian.' },
      { symbol: 'Noun (-tion)', name: 'Kata Benda', pronunciation: 'production / decision', exampleWord: 'innovation', exampleReading: 'ˌɪn.əˈveɪ.ʃən', exampleMeaningId: 'inovasi', tip: 'Selalu bisa menduduki posisi Subject atau Object setelah "the/a/of".' },
      { symbol: 'Adj (-ive/-al)', name: 'Kata Sifat', pronunciation: 'effective / global', exampleWord: 'significant', exampleReading: 'sɪɡˈnɪf.ɪ.kənt', exampleMeaningId: 'signifikan / penting', tip: 'Menerangkan kata benda (significant increase) atau muncul setelah "be/become".' },
      { symbol: 'Adv (-ly)', name: 'Kata Keterangan', pronunciation: 'rapidly / clearly', exampleWord: 'dramatically', exampleReading: 'drəˈmæt.ɪ.kli', exampleMeaningId: 'secara drastis', tip: 'Menerangkan kata kerja atau kata sifat (increased dramatically).' },
      { symbol: 'be + V3', name: 'Kalimat Pasif', pronunciation: 'is/was/has been + V3', exampleWord: 'was discovered', exampleReading: 'wəz dɪˈskʌv.ərd', exampleMeaningId: 'ditemukan', tip: 'Sangat dominan dalam teks sains TOEFL/IELTS dan laporan TOEIC.' },
    ],
    quiz: [
      { id: 'en-sv-q1', prompt: 'Dalam kalimat "The rapid expansion of urban transit has reduced traffic congestion", apakah Subject inti dan Verb utamanya?', choices: ['urban transit / expansion', 'expansion / has reduced', 'traffic congestion / rapid', 'of urban / reduced'], correctIndex: 1, explanationId: '"of urban transit" hanyalah frasa preposisi; Subject intinya adalah "expansion" (tunggal) dengan verb "has reduced".' },
      { id: 'en-sv-q2', prompt: 'Manakah kelas kata yang tepat untuk melengkapi "The committee made a very _____ decision"?', choices: ['effectively (Adverb)', 'effect (Noun)', 'effective (Adjective)', 'effected (Verb)'], correctIndex: 2, explanationId: 'Sebelum kata benda "decision" dibutuhkan kata sifat (Adjective) → "effective".' },
      { id: 'en-sv-q3', prompt: 'Apa arti yang paling akurat dari kalimat pasif "The new policy will be implemented next quarter"?', choices: ['Kebijakan baru akan menerapkan kuartal depan', 'Kebijakan baru akan diterapkan pada kuartal depan', 'Kebijakan baru sudah selesai tahun lalu', 'Kuartal depan menolak kebijakan baru'], correctIndex: 1, explanationId: '"will be + V3 (implemented)" adalah bentuk pasif masa depan ("akan diterapkan").' },
      { id: 'en-sv-q4', prompt: 'Akhiran kata manakah yang hampir selalu menandakan Kata Benda (Noun)?', choices: ['-ly', '-tion / -ment / -ity', '-ing saja', '-ful'], correctIndex: 1, explanationId: 'Sufiks -tion (solution), -ment (development), dan -ity (capacity) adalah penanda kuat Noun.' },
    ],
  },
  {
    id: 'en-script-core-vocab',
    language: 'en',
    order: 3,
    code: 'FND-EN-03',
    categoryLabel: 'Kata Sambung & Logika Kalimat',
    title: 'Kata Sambung Logika (Contrast, Cause, Addition) & Referensi',
    subtitle: 'Menguasai kata penghubung yang menentukan arah makna seluruh paragraf Reading dan alur percakapan Listening.',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Penanda Kontras (however, although, despite, whereas, nevertheless) membalik arah argumen—jawaban ujian hampir selalu tersembunyi tepat setelah kata ini!',
      'Bedakan kata sambung klausa (Although + S + V; Because + S + V) vs preposisi frasa benda (Despite + Noun/V-ing; Because of + Noun).',
      'Penanda Sebab-Akibat: consequently, therefore, thus, lead to, result in, stem from.',
    ],
    characters: [
      { symbol: 'Although / Despite', name: 'Kontras (Meskipun)', pronunciation: 'ɔːlˈðoʊ / dɪˈspaɪt', exampleWord: 'Despite the rain...', exampleReading: 'Despite + Noun', exampleMeaningId: 'Meskipun hujan...', tip: 'Although diikuti S+V; Despite diikuti Noun/V-ing (jangan tulis "despite of"!).' },
      { symbol: 'However / Yet', name: 'Pembalik Arah (Namun)', pronunciation: 'haʊˈev.ər', exampleWord: 'However, sales rose.', exampleReading: 'Transisi kalimat', exampleMeaningId: 'Namun, penjualan naik.', tip: 'Sinyal paling kuat perubahan opini penulis di Reading & Listening.' },
      { symbol: 'Therefore / Thus', name: 'Kesimpulan (Oleh karena itu)', pronunciation: 'ˈðer.fɔːr', exampleWord: 'Therefore, costs fell.', exampleReading: 'Penanda akibat', exampleMeaningId: 'Oleh karena itu, biaya turun.', tip: 'Menandai kesimpulan inti yang sering ditanyakan pada soal Main Idea.' },
      { symbol: 'Whereas / While', name: 'Perbandingan (Sedangkan)', pronunciation: 'weərˈæz', exampleWord: 'A rose, whereas B fell.', exampleReading: 'Kontras 2 data', exampleMeaningId: 'A naik, sedangkan B turun.', tip: 'Sangat sering dipakai di IELTS Task 1 dan TOEFL Reading.' },
    ],
    quiz: [
      { id: 'en-cv-q1', prompt: 'Pilih penghubung yang benar secara tata bahasa: "_____ the high cost, the team completed the prototype on time."', choices: ['Although', 'Despite', 'Because', 'However'], correctIndex: 1, explanationId: '"the high cost" adalah frasa benda (tanpa Verb), sehingga wajib memakai preposisi "Despite".' },
      { id: 'en-cv-q2', prompt: 'Jika sebuah kalimat berbunyi "The study appeared promising; nevertheless, the sample size was too small", sikap penulis adalah...', choices: ['Sepenuhnya yakin dengan hasil studi', 'Menunjukkan keterbatasan/kelemahan penting pada studi tersebut', 'Menambah dukungan data baru', 'Menyatakan sampelnya sangat besar'], correctIndex: 1, explanationId: '"nevertheless" (namun demikian) membalik pujian awal menjadi kritik/keterbatasan.' },
      { id: 'en-cv-q3', prompt: 'Kata manakah yang berfungsi menunjukkan SEBAB (Cause), bukan AKIBAT (Effect)?', choices: ['therefore', 'consequently', 'due to', 'thus'], correctIndex: 2, explanationId: '"due to" berarti "disebabkan oleh" (sebab), sedangkan therefore/consequently/thus berarti "oleh karena itu" (akibat).' },
      { id: 'en-cv-q4', prompt: 'Arti kalimat "Solar energy expanded rapidly, whereas coal consumption declined" adalah...', choices: ['Energi surya dan batu bara sama-sama turun', 'Energi surya berkembang pesat, sedangkan konsumsi batu bara menurun', 'Batu bara menyebabkan energi surya berkembang', 'Keduanya tidak berubah'], correctIndex: 1, explanationId: '"whereas" membandingkan dua tren yang berlawanan (berkembang pesat vs menurun).' },
    ],
  },
  {
    id: 'en-script-academic-bridge',
    language: 'en',
    order: 4,
    code: 'FND-EN-04',
    categoryLabel: 'Akar Kata & Parafrasa',
    title: 'Prefiks, Akar Kata Latin/Yunani & Teknik Parafrasa Ujian',
    subtitle: 'Membongkar arti ribuan kosakata akademik baru tanpa kamus serta mengenali parafrasa kunci di soal TOEFL & IELTS.',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Lebih dari 60% kosakata akademik TOEFL/IELTS tersusun dari prefiks + akar kata: un-/in-/im- (tidak), pre- (sebelum), re- (kembali), sub- (di bawah), inter- (antar).',
      'Soal Reading & Listening jarang mengulang kata persis; mereka memparafrasakan lewat sinonim (increase → surge/rise) atau perubahan struktur kalimat.',
      'Jika bertemu kata asing seperti "unprecedented", pecah jadi: un- (tidak) + preced- (mendahului) + -ed → "belum pernah terjadi sebelumnya"!',
    ],
    characters: [
      { symbol: 'un- / in- / dis-', name: 'Prefiks Negasi', pronunciation: 'tidak / lawan', exampleWord: 'insufficient', exampleReading: 'ˌɪn.səˈfɪʃ.ənt', exampleMeaningId: 'tidak mencukupi', tip: 'Membalik makna kata dasar (sufficient → insufficient).' },
      { symbol: 'pre- / post-', name: 'Sebelum / Sesudah', pronunciation: 'waktu/urutan', exampleWord: 'preliminary', exampleReading: 'prɪˈlɪm.ɪ.ner.i', exampleMeaningId: 'pendahuluan / awal', tip: 'pre- = sebelum (predict, prevent); post- = sesudah (postpone).' },
      { symbol: 'sub- / inter-', name: 'Di Bawah / Antar', pronunciation: 'posisi/hubungan', exampleWord: 'subsequent', exampleReading: 'ˈsʌb.sɪ.kwənt', exampleMeaningId: 'berikutnya / menyusul', tip: 'inter- = di antara (international, interact).' },
      { symbol: 'Paraphrase', name: 'Sinonim Akademik', pronunciation: 'ubah kata, makna tetap', exampleWord: 'crucial = vital = essential', exampleReading: 'sangat penting', exampleMeaningId: 'krusial / sangat penting', tip: 'Selalu cari kesamaan MAKNA, bukan kesamaan kata permukaan.' },
    ],
    quiz: [
      { id: 'en-ab-q1', prompt: 'Dengan memecah prefiks dan akar kata, apa arti kata "irreversible"?', choices: ['Dapat dibalik dengan mudah', 'Tidak dapat dibalikkan / tidak bisa kembali seperti semula', 'Dibalikkan berulang kali', 'Sebelum dibalikkan'], correctIndex: 1, explanationId: 'ir- (tidak) + reverse (balik) + -ible (dapat) = tidak dapat dibalikkan.' },
      { id: 'en-ab-q2', prompt: 'Frasa manakah yang merupakan parafrasa paling tepat dari "a sharp decline in annual rainfall"?', choices: ['curah hujan tahunan meningkat tajam', 'penurunan drastis pada curah hujan tahunan', 'curah hujan tetap stabil setiap tahun', 'hujan hanya turun di musim panas'], correctIndex: 1, explanationId: '"sharp decline" = penurunan tajam/drastis; "annual rainfall" = curah hujan tahunan.' },
      { id: 'en-ab-q3', prompt: 'Prefiks "sub-" pada kata "subterranean" (di bawah tanah) dan "subsequent" berkaitan dengan makna...', choices: ['di atas / berlebihan', 'di bawah / mengikuti sesudahnya', 'melawan / menentang', 'bersama-sama'], correctIndex: 1, explanationId: 'sub- bermakna di bawah atau mengikuti tepat setelahnya.' },
      { id: 'en-ab-q4', prompt: 'Sinonim akademik yang paling dekat dengan "mitigate" (mis. mitigate the risk) adalah...', choices: ['memperparah risiko', 'mengurangi / meredakan dampak buruk', 'mengabaikan sepenuhnya', 'menggandakan biaya'], correctIndex: 1, explanationId: '"mitigate" = mengurangi keparahan/dampak buruk (alleviate / reduce).' },
    ],
  },

  // =========================================================================
  // KOREAN SCRIPT BOOTCAMP (PHASE 0: HANGUL, BATCHIM & SOUND RULES)
  // =========================================================================
  {
    id: 'ko-script-vowels',
    language: 'ko',
    order: 1,
    code: 'HGL-01',
    categoryLabel: 'Vokal Hangul (모음)',
    title: '10 Vokal Dasar & Vokal Gabung Hangul (기본 모음 · 이중 모음)',
    subtitle: 'Menguasai seluruh vokal Hangul dengan konsonan penyangga ㅇ sehingga langsung bisa membaca suku kata vokal murni.',
    estimatedMinutes: 16,
    passMinPct: 80,
    conceptNotes: [
      'Aksara Hangul (한글) diciptakan secara ilmiah pada abad ke-15 oleh Raja Sejong: huruf-hurufnya disusun dalam BLOK suku kata, bukan berderet linear seperti Latin.',
      'Vokal Hangul tidak pernah berdiri sendiri di awal suku kata—selalu ditemani huruf ㅇ (ieung) yang TIDAK berbunyi di awal: 아 (a), 어 (eo), 오 (o), 우 (u), 으 (eu), 이 (i).',
      'Perhatikan pasangan pendek & bunyi y-: menambah satu garis pendek menambahkan bunyi "y" (ㅏ a → ㅑ ya, ㅓ eo → ㅕ yeo, ㅗ o → ㅛ yo, ㅜ u → ㅠ yu).',
    ],
    characters: [
      { symbol: '아 / 야', name: 'ㅏ (a) · ㅑ (ya)', pronunciation: 'a / ya', exampleWord: '아이', exampleReading: 'a-i', exampleMeaningId: 'anak kecil', tip: 'Garis pendek ke kanan = a; dua garis ke kanan = ya.' },
      { symbol: '어 / 여', name: 'ㅓ (eo) · ㅕ (yeo)', pronunciation: 'eo / yeo', exampleWord: '어머니', exampleReading: 'eo-meo-ni', exampleMeaningId: 'ibu', tip: 'ㅓ seperti "o" terbuka (mulut agak lebar tanpa membulat).' },
      { symbol: '오 / 요', name: 'ㅗ (o) · ㅛ (yo)', pronunciation: 'o / yo', exampleWord: '오이', exampleReading: 'o-i', exampleMeaningId: 'mentimun', tip: 'ㅗ bibir membulat rapat ke depan.' },
      { symbol: '우 / 유', name: 'ㅜ (u) · ㅠ (yu)', pronunciation: 'u / yu', exampleWord: '우유', exampleReading: 'u-yu', exampleMeaningId: 'susu', tip: 'Garis pendek ke bawah = u; dua garis ke bawah = yu.' },
      { symbol: '으 / 이', name: 'ㅡ (eu) · ㅣ (i)', pronunciation: 'eu / i', exampleWord: '이유', exampleReading: 'i-yu', exampleMeaningId: 'alasan', tip: 'ㅡ seperti "e" pada kata "emas" dengan bibir mendatar.' },
      { symbol: '애 / 에', name: 'ㅐ (ae) · ㅔ (e)', pronunciation: 'e / e', exampleWord: '에어컨', exampleReading: 'e-eo-keon', exampleMeaningId: 'AC', tip: 'Dalam bahasa Korea modern, bunyi ㅐ dan ㅔ hampir identik ("e" seperti "enak").' },
      { symbol: '와 / 워', name: 'ㅘ (wa) · ㅝ (wo)', pronunciation: 'wa / wo', exampleWord: '과일', exampleReading: 'gwa-il', exampleMeaningId: 'buah-buahan', tip: 'Gabungan ㅗ+ㅏ=와 (wa) dan ㅜ+ㅓ=워 (wo).' },
      { symbol: '의 / 위', name: 'ㅢ (ui) · ㅟ (wi)', pronunciation: 'ui / wi', exampleWord: '의사', exampleReading: 'ui-sa', exampleMeaningId: 'dokter', tip: '의 di awal kata dibaca eu-i; sebagai partikel milik sering dibaca [에].' },
    ],
    quiz: [
      { id: 'ko-v-q1', prompt: 'Bagaimana cara membaca kata Hangul berikut?', stimulus: '우유', choices: ['u-yu (susu)', 'o-i (mentimun)', 'a-i (anak)', 'i-yu (alasan)'], correctIndex: 0, explanationId: '우 (u) + 유 (yu) = u-yu (susu).' },
      { id: 'ko-v-q2', prompt: 'Apa fungsi huruf ㅇ (ieung) pada awal suku kata «아» dan «어»?', choices: ['Berbunyi "ng" di awal', 'Penyangga vokal tanpa bunyi (silent)', 'Berbunyi "h"', 'Memanjangkan vokal'], correctIndex: 1, explanationId: 'ㅇ di posisi awal tidak berbunyi; ia hanya berbunyi "ng" jika berada di posisi bawah (batchim).' },
      { id: 'ko-v-q3', prompt: 'Bagaimana bacaan vokal gabung pada kata «의사» (dokter)?', stimulus: '의사', choices: ['ui-sa', 'wa-sa', 'wo-sa', 'yeo-sa'], correctIndex: 0, explanationId: '의 (ui) + 사 (sa) = ui-sa (dokter).' },
      { id: 'ko-v-q4', prompt: 'Manakah pasangan vokal «eo» dan «o» yang benar?', choices: ['ㅓ (eo) dan ㅗ (o)', 'ㅏ (eo) dan ㅜ (o)', 'ㅡ (eo) dan ㅣ (o)', 'ㅑ (eo) dan ㅠ (o)'], correctIndex: 0, explanationId: 'ㅓ berbunyi "eo" (mulut terbuka), sedangkan ㅗ berbunyi "o" (bibir membulat).' },
    ],
  },
  {
    id: 'ko-script-consonants',
    language: 'ko',
    order: 2,
    code: 'HGL-02',
    categoryLabel: 'Konsonan Dasar (자음)',
    title: '14 Konsonan Dasar & Penyusunan Blok Suku Kata',
    subtitle: 'Menguasai bentuk 14 konsonan dasar (ㄱ–ㅎ), perbedaan bunyi awal vs tengah kata, dan cara menyusun blok C+V.',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Bentuk konsonan Hangul meniru bentuk alat ucap: ㄱ (lidah menyentuh langit-langit belakang), ㄴ (ujung lidah ke gusi atas), ㅁ (bentuk mulut), ㅅ (gigi), ㅇ (tenggorokan).',
      'Konsonan dasar ㄱ, ㄷ, ㅂ, ㅈ terdengar sedikit lunak (g/k, d/t, b/p, j/ch) di awal kata dan menjadi bersuara jelas (g, d, b, j) di antara vokal.',
      'Konsonan berhembus (aspirasi) ㅋ, ㅌ, ㅍ, ㅊ selalu diucapkan dengan embusan napas kuat (k!, t!, p!, ch!).',
    ],
    characters: [
      { symbol: 'ㄱ / ㅋ', name: 'giyeok / kieuk', pronunciation: 'g·k / kh', exampleWord: '가방 / 커피', exampleReading: 'ga-bang / keo-pi', exampleMeaningId: 'tas / kopi', tip: 'ㅋ adalah versi aspirasi (berhembus kuat) dari ㄱ.' },
      { symbol: 'ㄴ / ㄷ / ㅌ', name: 'nieun / digeut / tieut', pronunciation: 'n / d·t / th', exampleWord: '나라 / 도시', exampleReading: 'na-ra / do-si', exampleMeaningId: 'negara / kota', tip: 'ㅌ menambah garis tengah pada ㄷ → embusan napas kuat.' },
      { symbol: 'ㄹ / ㅁ', name: 'rieul / mieum', pronunciation: 'r·l / m', exampleWord: '라디오 / 마음', exampleReading: 'ra-di-o / ma-eum', exampleMeaningId: 'radio / hati', tip: 'ㄹ di awal/tengah = r ringan; di posisi batchim (bawah) = l.' },
      { symbol: 'ㅂ / ㅍ', name: 'bieup / pieup', pronunciation: 'b·p / ph', exampleWord: '바다 / 포도', exampleReading: 'ba-da / po-do', exampleMeaningId: 'laut / anggur', tip: 'ㅍ selalu diucapkan p berhembus kuat.' },
      { symbol: 'ㅅ / ㅈ / ㅊ', name: 'siot / jieut / chieut', pronunciation: 's·sy / j / ch', exampleWord: '시간 / 지하철', exampleReading: 'si-gan / ji-ha-cheol', exampleMeaningId: 'waktu / subway', tip: 'ㅅ sebelum vokal ㅣ/ㅑ/ㅕ/ㅛ/ㅠ dibaca halus seperti "sy" (시 = syi).' },
      { symbol: 'ㅎ', name: 'hieut', pronunciation: 'h', exampleWord: '한국', exampleReading: 'han-guk', exampleMeaningId: 'Korea', tip: 'ㅎ di tengah kata di antara vokal sering terdengar sangat ringan.' },
    ],
    quiz: [
      { id: 'ko-c-q1', prompt: 'Bagaimana cara membaca kata Hangul ini?', stimulus: '바다', choices: ['ba-da (laut)', 'pa-ta', 'ma-da', 'ga-da'], correctIndex: 0, explanationId: 'ㅂ+ㅏ (ba) + ㄷ+ㅏ (da) = ba-da (laut).' },
      { id: 'ko-c-q2', prompt: 'Apa bunyi huruf «시» (ㅅ + ㅣ) dalam bahasa Korea standar?', choices: ['si keras', 'syi halus (seperti "shi")', 'ji', 'chi'], correctIndex: 1, explanationId: 'Konsonan ㅅ bertemu vokal ㅣ selalu terpalatalisasi menjadi bunyi "syi" (시간 = syi-gan).' },
      { id: 'ko-c-q3', prompt: 'Manakah kata yang berarti «kopi» (keo-pi)?', choices: ['커피', '거비', '허피', '터비'], correctIndex: 0, explanationId: 'ㅋ+ㅓ (keo) + ㅍ+ㅣ (pi) = 커피.' },
      { id: 'ko-c-q4', prompt: 'Bagaimana cara membaca «도시»?', stimulus: '도시', choices: ['do-si (kota)', 'to-ji', 'no-si', 'ro-si'], correctIndex: 0, explanationId: 'ㄷ+ㅗ (do) + ㅅ+ㅣ (si) = do-si (kota).' },
    ],
  },
  {
    id: 'ko-script-double',
    language: 'ko',
    order: 3,
    code: 'HGL-03',
    categoryLabel: 'Konsonan Ganda (쌍자음)',
    title: '5 Konsonan Ganda (ㄲ ㄸ ㅃ ㅆ ㅉ) vs Konsonan Aspirasi',
    subtitle: 'Membedakan ketegangan pita suara (tense) agar tidak salah arti pada soal Listening TOPIK (mis. 자다 vs 짜다 vs 차다).',
    estimatedMinutes: 15,
    passMinPct: 80,
    conceptNotes: [
      'Bahasa Korea punya 3 kelompok konsonan untuk posisi mulut yang sama: Biasa (ㄱ ㄷ ㅂ ㅅ ㅈ), Aspirasi/Berhembus (ㅋ ㅌ ㅍ ㅊ), dan Ganda/Tegang (ㄲ ㄸ ㅃ ㅆ ㅉ).',
      'Konsonan ganda diucapkan dengan menegangkan tenggorokan TANPA hembusan napas keluar — bunyinya lebih tajam dan bernada sedikit lebih tinggi.',
      'Kesalahan membedakan 3 seri ini langsung mengubah arti kata: 불 (api) · 풀 (rumput) · 뿔 (tanduk); 자다 (tidur) · 차다 (dingin/menendang) · 짜다 (asin).',
    ],
    characters: [
      { symbol: 'ㄲ', name: 'ssang-giyeok', pronunciation: 'kk (tegang)', exampleWord: '꼬리 / 아끼다', exampleReading: 'kko-ri / a-kki-da', exampleMeaningId: 'ekor / menghemat', tip: 'Tanpa napas keluar, beda dari ㅋ (k+h).' },
      { symbol: 'ㄸ', name: 'ssang-digeut', pronunciation: 'tt (tegang)', exampleWord: '따뜻하다', exampleReading: 'tta-tteu-ta-da', exampleMeaningId: 'hangat', tip: 'Bandingkan 달 (bulan) · 탈 (topeng) · 딸 (anak perempuan).' },
      { symbol: 'ㅃ', name: 'ssang-bieup', pronunciation: 'pp (tegang)', exampleWord: '빵 / 빠르다', exampleReading: 'ppang / ppa-reu-da', exampleMeaningId: 'roti / cepat', tip: 'Bibir terkatup rapat lalu meletup tajam tanpa hembusan.' },
      { symbol: 'ㅆ', name: 'ssang-siot', pronunciation: 'ss (tajam)', exampleWord: '쓰다 / 비싸다', exampleReading: 'sseu-da / bi-ssa-da', exampleMeaningId: 'menulis / mahal', tip: 'Desisan "s" sangat tajam & tegas.' },
      { symbol: 'ㅉ', name: 'ssang-jieut', pronunciation: 'jj (tegang)', exampleWord: '짜다 / 쪽', exampleReading: 'jja-da / jjok', exampleMeaningId: 'asin / arah·sisi', tip: 'Bandingkan 자다 (tidur), 차다 (dingin), 짜다 (asin).' },
    ],
    quiz: [
      { id: 'ko-d-q1', prompt: 'Manakah kata yang berarti «anak perempuan» (ttal)?', choices: ['딸', '달', '탈', '날'], correctIndex: 0, explanationId: '딸 (ttal = anak perempuan), 달 (dal = bulan), 탈 (tal = topeng).' },
      { id: 'ko-d-q2', prompt: 'Apa arti kata «비싸다» yang mengandung konsonan ganda ㅆ?', stimulus: '비싸다', choices: ['mahal', 'murah', 'cepat', 'hangat'], correctIndex: 0, explanationId: '비싸다 (bi-ssa-da) berarti mahal; lawan katanya adalah 싸다 (murah).' },
      { id: 'ko-d-q3', prompt: 'Bagaimana cara mengucapkan konsonan ganda (ㄲ, ㄸ, ㅃ, ㅆ, ㅉ) dengan benar?', choices: ['Dengan hembusan napas sekuat mungkin', 'Menegangkan pita suara secara tajam tanpa hembusan napas', 'Sangat pelan hampir tidak terdengar', 'Selalu dibaca dua suku kata'], correctIndex: 1, explanationId: 'Konsonan ganda bersifat tegang (fortis/tense) tanpa aspirasi.' },
      { id: 'ko-d-q4', prompt: 'Apa arti kata «빵» (ppang)?', stimulus: '빵', choices: ['roti', 'kamar', 'malam', 'nasi'], correctIndex: 0, explanationId: '빵 (roti), sedangkan 방 (bang = kamar), 밤 (bam = malam), 밥 (bap = nasi).' },
    ],
  },
  {
    id: 'ko-script-batchim',
    language: 'ko',
    order: 4,
    code: 'HGL-04',
    categoryLabel: 'Konsonan Akhir (받침)',
    title: 'Batchim (받침) & Aturan 7 Bunyi Akhir Suku Kata',
    subtitle: 'Memahami mengapa 27 konsonan akhir mengerucut menjadi hanya 7 bunyi saat dibaca di akhir kata/sebelum konsonan.',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Batchim (받침) adalah konsonan yang diletakkan di bagian BAWAH blok suku kata (contoh: 한 memiliki batchim ㄴ, 국 memiliki batchim ㄱ).',
      'Kabar baiknya: meski ada banyak konsonan yang bisa menjadi batchim, di akhir kata semuanya HANYA menghasilkan 7 bunyi akhir: ㄱ[k], ㄴ[n], ㄷ[t], ㄹ[l], ㅁ[m], ㅂ[p], ㅇ[ng]!',
      'Contoh penting: ㅅ, ㅆ, ㅈ, ㅊ, ㅌ di akhir suku kata semuanya mengatup menjadi bunyi [t] tertahan (옷 → [옫], 꽃 → [꼳], 낮 → [낟]).',
    ],
    characters: [
      { symbol: 'ㄱ ㅋ ㄲ → [k]', name: 'Bunyi akhir -k', pronunciation: '-k tertahan', exampleWord: '한국 / 부엌', exampleReading: 'han-guk / bu-eok', exampleMeaningId: 'Korea / dapur', tip: 'Jangan lepaskan bunyi k di akhir—cukup tahan pangkal lidah.' },
      { symbol: 'ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ → [t]', name: 'Bunyi akhir -t', pronunciation: '-t tertahan', exampleWord: '옷 / 꽃 / 낮', exampleReading: 'ot / kkot / nat', exampleMeaningId: 'baju / bunga / siang', tip: 'Paling sering mengecoh pemula! 옷 dibaca [ot], BUKAN [os].' },
      { symbol: 'ㅂ ㅍ → [p]', name: 'Bunyi akhir -p', pronunciation: '-p tertahan', exampleWord: '밥 / 앞', exampleReading: 'bap / ap', exampleMeaningId: 'nasi / depan', tip: 'Bibir menutup rapat di akhir.' },
      { symbol: 'ㄴ / ㅁ / ㅇ', name: 'Bunyi nasal', pronunciation: '-n / -m / -ng', exampleWord: '산 / 밤 / 방', exampleReading: 'san / bam / bang', exampleMeaningId: 'gunung / malam / kamar', tip: 'ㅇ di posisi bawah (batchim) barulah berbunyi "ng"!' },
      { symbol: 'ㄹ → [l]', name: 'Bunyi akhir -l', pronunciation: '-l lembut', exampleWord: '물 / 학교 앞길', exampleReading: 'mul / gil', exampleMeaningId: 'air / jalan', tip: 'ㄹ di bawah selalu dibaca L, bukan R.' },
      { symbol: 'ㄺ ㄻ ㅄ', name: 'Batchim Ganda (겹받침)', pronunciation: '1 huruf utama dibaca', exampleWord: '읽다 / 없다', exampleReading: 'ik-tta / eop-tta', exampleMeaningId: 'membaca / tidak ada', tip: 'Pada kata berdiri sendiri, hanya 1 konsonan yang berbunyi: 읽다 [익따], 없다 [업따].' },
    ],
    quiz: [
      { id: 'ko-b-q1', prompt: 'Bagaimana cara membaca kata «꽃» (bunga) saat berdiri sendiri?', stimulus: '꽃', choices: ['kkot (bunyi akhir -t tertahan)', 'kkoch', 'kkos', 'kkok'], correctIndex: 0, explanationId: 'Batchim ㅊ mengerucut menjadi bunyi [t] tertahan → [꼳] (kkot).' },
      { id: 'ko-b-q2', prompt: 'Bagaimana cara membaca huruf ㅇ pada kata «방» (kamar)?', stimulus: '방', choices: ['bang (ㅇ di bawah berbunyi -ng)', 'ba (ㅇ selalu diam)', 'bak', 'ban'], correctIndex: 0, explanationId: 'ㅇ diam di awal suku kata, tetapi berbunyi "ng" saat menjadi batchim di bawah.' },
      { id: 'ko-b-q3', prompt: 'Bagaimana pelafalan baku dari kata «없다» (tidak ada)?', stimulus: '없다', choices: ['eop-tta [업따]', 'eos-da', 'eol-da', 'eom-da'], correctIndex: 0, explanationId: 'Pada batchim ganda ㅄ, ㅂ yang berbunyi dan memicu ㄷ mengeras → [업따].' },
      { id: 'ko-b-q4', prompt: 'Berapa jumlah bunyi akhir (representatif) dari seluruh batchim bahasa Korea?', choices: ['7 bunyi (ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ)', '14 bunyi', '27 bunyi', '5 bunyi'], correctIndex: 0, explanationId: 'Seluruh batchim bahasa Korea tereduksi menjadi 7 bunyi akhir: ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅇ.' },
    ],
  },
  {
    id: 'ko-script-sound-rules',
    language: 'ko',
    order: 5,
    code: 'HGL-05',
    categoryLabel: 'Aturan Pelafalan TOPIK',
    title: 'Hukum Pelafalan Kritis: Liaison (연음), Nasalisasi & Palatalisasi',
    subtitle: 'Rahasia mendengar audio Listening TOPIK dengan jernih—mengapa «한국어» terdengar [한구거] dan «학년» terdengar [항년].',
    estimatedMinutes: 18,
    passMinPct: 80,
    conceptNotes: [
      'Liaison (연음화): Jika suku kata ber-batchim bertemu suku kata berikutnya yang diawali ㅇ (vokal), bunyi batchim langsung PINDAH ke suku kata berikutnya! Contoh: 한국어 → [한구거], 먹어요 → [머거요], 이름이 → [이르미].',
      'Nasalisasi (비음화): Jika batchim ㄱ/ㄷ/ㅂ bertemu ㄴ atau ㅁ, bunyi keras berubah menjadi sengau (ㄱ→ㅇ, ㄷ→ㄴ, ㅂ→ㅁ). Contoh: 학년 → [항년], 입니다 → [임니다], 못 먹어요 → [몬 머거요].',
      'Palatalisasi & Aspirasi: ㄷ/ㅌ bertemu 이 menjadi ㅈ/ㅊ (같이 → [가치]); ㄱ/ㄷ/ㅂ/ㅈ bertemu ㅎ melebur jadi ㅋ/ㅌ/ㅍ/ㅊ (축하 → [추카], 좋다 → [조타]).',
    ],
    characters: [
      { symbol: '한국어 → [한구거]', name: 'Liaison (연음화)', pronunciation: 'han-gu-geo', exampleWord: '도서관에', exampleReading: 'do-seo-gwa-ne', exampleMeaningId: 'ke perpustakaan', tip: 'Batchim ㄱ pindah ke ㅇ → 거; batchim ㄴ pindah ke ㅇ → 네.' },
      { symbol: '입니다 → [임니다]', name: 'Nasalisasi (비음화)', pronunciation: 'im-ni-da', exampleWord: '작년 / 감사합니다', exampleReading: 'jang-nyeon / gam-sa-ham-ni-da', exampleMeaningId: 'tahun lalu / terima kasih', tip: 'ㅂ + ㄴ selalu dibaca [ㅁ + ㄴ] → -im-ni-da, BUKAN -ip-ni-da!' },
      { symbol: '같이 → [가치]', name: 'Palatalisasi (구개음화)', pronunciation: 'ga-chi', exampleWord: '해돋이', exampleReading: 'hae-do-ji', exampleMeaningId: 'matahari terbit', tip: 'ㅌ + ㅣ → 치; ㄷ + ㅣ → 지.' },
      { symbol: '축하 → [추카]', name: 'Aspirasi ㅎ (거센소리되기)', pronunciation: 'chu-ka', exampleWord: '좋다 / 많다', exampleReading: 'jo-ta / man-ta', exampleMeaningId: 'bagus / banyak', tip: 'ㅎ melebur dengan ㄱ/ㄷ/ㅂ/ㅈ menjadi ㅋ/ㅌ/ㅍ/ㅊ.' },
      { symbol: '신라 → [실라]', name: 'Liquidasi (유음화)', pronunciation: 'sil-la', exampleWord: '편리하다 / 연락', exampleReading: 'pyeol-li-ha-da / yeol-lak', exampleMeaningId: 'praktis / kontak', tip: 'ㄴ bertemu ㄹ (atau sebaliknya) melebur menjadi [ㄹㄹ].' },
    ],
    quiz: [
      { id: 'ko-s-q1', prompt: 'Bagaimana pelafalan alami penutur asli untuk «감사합니다»?', stimulus: '감사합니다', choices: ['gam-sa-ham-ni-da [감사함니다]', 'gam-sa-hap-ni-da', 'gam-sa-ha-bi-da', 'gam-sa-han-da'], correctIndex: 0, explanationId: 'Nasalisasi: batchim ㅂ bertemu ㄴ berubah menjadi ㅁ → [감사함니다].' },
      { id: 'ko-s-q2', prompt: 'Bagaimana bunyi kata «같이» (bersama) saat terdengar di Listening TOPIK?', stimulus: '같이', choices: ['ga-chi [가치]', 'gat-i', 'ga-ti', 'ga-si'], correctIndex: 0, explanationId: 'Aturan palatalisasi: batchim ㅌ bertemu 이 selalu berbunyi [치] → [가치].' },
      { id: 'ko-s-q3', prompt: 'Mengapa «한국어» terdengar seperti [한구거] (han-gu-geo)?', choices: ['Karena aturan Liaison (연음화): batchim ㄱ berpindah ke suku kata vokal 어', 'Karena huruf ㄱ hilang', 'Karena aksen daerah', 'Karena tanda baca'], correctIndex: 0, explanationId: 'Batchim ㄱ bertemu suku kata diawali ㅇ langsung berpindah sebagai konsonan awal [거].' },
      { id: 'ko-s-q4', prompt: 'Bagaimana pelafalan standar dari kata «편리하다» (praktis)?', stimulus: '편리하다', choices: ['pyeol-li-ha-da [펼리하다]', 'pyeon-ri-ha-da', 'pyeo-ni-ha-da', 'pyeol-gi-ha-da'], correctIndex: 0, explanationId: 'Aturan 유음화 (ㄴ+ㄹ → ㄹㄹ): 편리하다 dibaca [펼리하다].' },
    ],
  },
];

export function getScriptBootcampUnits(language: SupportedLanguageId): ScriptBootcampUnit[] {
  return SCRIPT_BOOTCAMP_UNITS.filter((u) => u.language === language).sort(
    (a, b) => a.order - b.order
  );
}

export function getScriptBootcampUnitById(
  unitId: string | undefined | null
): ScriptBootcampUnit | undefined {
  if (!unitId) return undefined;
  return SCRIPT_BOOTCAMP_UNITS.find((u) => u.id === unitId);
}

/**
 * Verified Phase-Skip Placement Diagnostics (>= 80% pass required to jump ahead).
 */
export function getPhaseSkipDiagnostic(
  variantId: ExamVariantId,
  language: SupportedLanguageId,
  targetPhaseNumber: number,
  targetStartDay: number,
  targetPhaseTitle: string
): PhaseSkipDiagnostic {
  if (language === 'ja') {
    if (targetPhaseNumber === 1) {
      return {
        targetPhaseNumber,
        targetStartDay,
        title: `Tes Lompat ke ${targetPhaseTitle} (Verifikasi Hiragana & Katakana)`,
        description:
          'Buktikan bahwa Anda sudah lancar membaca Hiragana, Katakana, dakuten, sokuon, dan kata serapan (lulus minimal 80%) untuk langsung memulai dari Fase Kanji & Kosakata.',
        passMinPct: 80,
        questions: [
          { id: 'skip-ja-p1-1', prompt: 'Bagaimana bacaan dan arti kata Hiragana ini?', stimulus: 'がっこう', choices: ['gakkou (sekolah)', 'ginkou (bank)', 'gaikoku (luar negeri)', 'gakusei (pelajar)'], correctIndex: 0, explanationId: 'がっ (ga + jeda k) + こ + う = gakkou (sekolah).' },
          { id: 'skip-ja-p1-2', prompt: 'Bagaimana bacaan kata Katakana berikut?', stimulus: 'レストラン', choices: ['resutoran (restoran)', 'reshipi (resep)', 'terebi (TV)', 'suupaa (supermarket)'], correctIndex: 0, explanationId: 'レ(re) ス(su) ト(to) ラ(ra) ン(n) = resutoran.' },
          { id: 'skip-ja-p1-3', prompt: 'Manakah pasangan huruf Katakana "shi" dan "n" yang benar?', choices: ['ツ dan ソ', 'シ dan ン', 'シ dan ソ', 'ツ dan ン'], correctIndex: 1, explanationId: 'シ (shi) dan ン (n) sama-sama memiliki sapuan garis ke atas.' },
          { id: 'skip-ja-p1-4', prompt: 'Baca kalimat Hiragana ini secara alami:', stimulus: 'まいにちにほんごをべんきょうします', choices: ['mainichi nihongo o benkyou shimasu', 'maiasa eigo o yomimasu', 'mainichi nihon e ikimasu', 'maiban gohan o tabemasu'], correctIndex: 0, explanationId: 'まいにち (setiap hari) にほんごを (bahasa Jepang) べんきょうします (belajar).' },
          { id: 'skip-ja-p1-5', prompt: 'Kata manakah yang mengandung bunyi Yōon (vokal gabung) yang tepat untuk "perpustakaan"?', choices: ['としょかん (toshokan)', 'としよかん (toshiyokan)', 'としょうかん (toshoukan)', 'とそかん (tosokan)'], correctIndex: 0, explanationId: 'し + ょ kecil = しょ (sho) → としょかん (toshokan).' },
          { id: 'skip-ja-p1-6', prompt: 'Apa bacaan kata Katakana ini?', stimulus: 'スケジュール', choices: ['sukejuuru (jadwal)', 'supootsu (olahraga)', 'sukaato (rok)', 'sutoa (toko)'], correctIndex: 0, explanationId: 'ス(su) ケ(ke) ジュ(ju) ー ル(ru) = sukejuuru (schedule).' },
        ],
      };
    }
    return {
      targetPhaseNumber,
      targetStartDay,
      title: `Tes Lompat ke ${targetPhaseTitle} (Verifikasi Fondasi JLPT)`,
      description:
        'Uji cepat Kanji, partikel, dan tata bahasa dasar JLPT (lulus ≥ 80%) agar Anda dapat langsung belajar di level menengah/lanjut tanpa mengulang dari awal.',
      passMinPct: 80,
      questions: [
        { id: 'skip-ja-px-1', prompt: 'Pilih partikel tepat: きのう ともだち ___ あいました。', choices: ['を', 'に', 'で', 'へ'], correctIndex: 1, explanationId: 'Kata kerja 会う (bertemu seseorang) selalu menggunakan partikel に.' },
        { id: 'skip-ja-px-2', prompt: 'Apa cara baca dan arti Kanji 「図書館」?', choices: ['toshokan (perpustakaan)', 'byouin (rumah sakit)', 'eigakan (bioskop)', 'taishikan (kedutaan)'], correctIndex: 0, explanationId: '図 (gambar/peta) + 書 (tulis/buku) + 館 (gedung) = toshokan (perpustakaan).' },
        { id: 'skip-ja-px-3', prompt: 'Bentuk sopan halus dari "bolehkah saya melihat?" adalah...', choices: ['みてもいいですか', 'みてはいけません', 'みなければなりません', 'みたことがあります'], correctIndex: 0, explanationId: '〜てもいいですか menyatakan meminta izin ("bolehkah...").' },
        { id: 'skip-ja-px-4', prompt: 'Arti kalimat 「雨が降ってきたので、傘を買いました」 adalah...', choices: ['Karena hujan mulai turun, saya membeli payung', 'Meskipun hujan, saya tidak beli payung', 'Sebelum hujan berhenti, saya pulang', 'Kalau hujan turun, saya tidur'], correctIndex: 0, explanationId: '降ってきた (mulai turun) + ので (karena) + 傘を買いました (membeli payung).' },
        { id: 'skip-ja-px-5', prompt: 'Apa arti kata 「経験」 (けいけん)?', choices: ['pengalaman', 'kesehatan', 'ekonomi', 'hubungan'], correctIndex: 0, explanationId: '経験 (keiken) berarti pengalaman.' },
        { id: 'skip-ja-px-6', prompt: 'Pilih bentuk kata kerja tepat: 日本語が すこし ___ ようになりました。', choices: ['はなせる', 'はなすの', 'はなして', 'はなします'], correctIndex: 0, explanationId: '〜ようになる (menjadi bisa) dipasangkan dengan bentuk potensial (話せる).' },
      ],
    };
  }

  if (language === 'ar') {
    if (targetPhaseNumber === 1) {
      return {
        targetPhaseNumber,
        targetStartDay,
        title: `Tes Lompat ke ${targetPhaseTitle} (Verifikasi Hijaiyah & Harakat)`,
        description:
          'Buktikan Anda sudah lancar membaca huruf Hijaiyah sambung, harakat, mad, dan Al-Syamsiyah/Qamariyah (lulus ≥ 80%) untuk langsung ke Fase Mufradat & Nahwu.',
        passMinPct: 80,
        questions: [
          { id: 'skip-ar-p1-1', prompt: 'Manakah 6 huruf Hijaiyah yang TIDAK menyambung ke kiri?', choices: ['ا د ذ ر ز و', 'ب ت ث ج ح خ', 'س ش ص ض ط ظ', 'ع غ ف ق ك ل'], correctIndex: 0, explanationId: 'Keenam huruf tersebut hanya menerima sambungan dari kanan dan selalu putus ke kiri.' },
          { id: 'skip-ar-p1-2', prompt: 'Bagaimana cara membaca kata berikut?', stimulus: 'المُحَاضَرَةُ', choices: ['al-muḥāḍaratu (kuliah/ceramah)', 'am-muḥāḍaratu', 'al-maḥḍaratu', 'al-muḥāwiru'], correctIndex: 0, explanationId: 'م adalah huruf Qamariyah → dibaca al-muḥāḍaratu.' },
          { id: 'skip-ar-p1-3', prompt: 'Bagaimana membaca kata berawalan Al-Syamsiyah ini?', stimulus: 'الدِّرَاسَةُ', choices: ['al-dirāsatu', 'ad-dirāsatu (studi/pembelajaran)', 'al-darsu', 'ar-risālatu'], correctIndex: 1, explanationId: 'د adalah huruf Syamsiyah sehingga ل melebur → ad-dirāsatu.' },
          { id: 'skip-ar-p1-4', prompt: 'Apa arti dan bacaan kata gundul berpola مَفْعَلَة ini: «مكتبة»?', choices: ['maktabah (perpustakaan)', 'kātib (penulis)', 'kutub (buku-buku)', 'yaktubu (menulis)'], correctIndex: 0, explanationId: 'مكتبة = maktabah (perpustakaan).' },
          { id: 'skip-ar-p1-5', prompt: 'Apa makna akhiran ة pada kata «جَامِعَة»?', choices: ['Penanda kata benda mu’annats (universitas)', 'Penanda kata kerja lampau', 'Penanda dhamir jamak', 'Huruf jar'], correctIndex: 0, explanationId: 'Ta Marbuthah (ة) menandakan isim mu’annats.' },
          { id: 'skip-ar-p1-6', prompt: 'Manakah terjemahan tepat untuk «يَقْرَأُ الطَّالِبُ الكِتَابَ»?', choices: ['Mahasiswa itu sedang membaca buku', 'Buku itu dibeli mahasiswa', 'Dosen sedang menulis buku', 'Mahasiswa pergi ke perpustakaan'], correctIndex: 0, explanationId: 'يَقْرَأُ (sedang membaca) + الطَّالِبُ (mahasiswa itu) + الكِتَابَ (buku itu).' },
        ],
      };
    }
    return {
      targetPhaseNumber,
      targetStartDay,
      title: `Tes Lompat ke ${targetPhaseTitle} (Verifikasi Mufradat & Nahwu Dasar)`,
      description:
        'Uji cepat Nahwu/Sharaf dasar dan bacaan Fusha (lulus ≥ 80%) untuk langsung melompat ke fase lanjutan TOAFL.',
      passMinPct: 80,
      questions: [
        { id: 'skip-ar-px-1', prompt: 'Lengkapi kalimat: إِنَّ _____ مُجْتَهِدُونَ.', choices: ['الطُّلَّابُ', 'الطُّلَّابَ', 'طَالِبٌ', 'الطَّالِبَانِ'], correctIndex: 1, explanationId: 'إِنَّ menashabkan isimnya → الطُّلَّابَ (manshub dengan fathah).' },
        { id: 'skip-ar-px-2', prompt: 'Bentuk idhafah yang benar untuk "para guru sekolah" adalah...', choices: ['مُعَلِّمُونَ المَدْرَسَةِ', 'مُعَلِّمُو المَدْرَسَةِ', 'المُعَلِّمُو المَدْرَسَةِ', 'مُعَلِّمُو المَدْرَسَةُ'], correctIndex: 1, explanationId: 'Mudhaf wajib tanpa ال dan tanpa nun jamak; mudhaf ilaih wajib majrur.' },
        { id: 'skip-ar-px-3', prompt: 'Dhamir rujukan untuk jamak tak berakal seperti «الكُتُب» (buku-buku) adalah...', choices: ['ـهُ', 'ـهَا / هِيَ', 'ـهُمْ', 'ـهُنَّ'], correctIndex: 1, explanationId: 'Jamak tak berakal dihukumi mu’annats mufrad (ـهَا / هِيَ).' },
        { id: 'skip-ar-px-4', prompt: 'Setelah huruf لَمْ, bentuk benar dari يَحْضُرُونَ adalah...', choices: ['يَحْضُرُونَ', 'يَحْضُرُوا', 'يَحْضُرُ', 'حَضَرُوا'], correctIndex: 1, explanationId: 'لَمْ menjazmkan af’alul khamsah dengan membuang huruf nun → يَحْضُرُوا.' },
        { id: 'skip-ar-px-5', prompt: 'Bentuk bilangan tepat untuk "3 buku" (كِتَاب mudzakkar) adalah...', choices: ['ثَلَاثُ كُتُبٍ', 'ثَلَاثَةُ كُتُبٍ', 'ثَلَاثَةُ كِتَابٍ', 'ثَلَاثُ كُتُبًا'], correctIndex: 1, explanationId: 'Bilangan 3–10 berlawanan gender dengan mufradnya (كِتَاب mudzakkar → ثَلَاثَةُ mu’annats) + jamak majrur.' },
        { id: 'skip-ar-px-6', prompt: 'Sinonim (مُرَادِف) dari kata «نَادِر» (langka) adalah...', choices: ['كَثِير', 'قَلِيل الوُجُود', 'رَخِيص', 'مَشْهُور'], correctIndex: 1, explanationId: 'نَادِر berarti langka / jarang keberadaannya (قَلِيل الوُجُود).' },
      ],
    };
  }

  if (language === 'ko') {
    if (targetPhaseNumber === 1) {
      return {
        targetPhaseNumber,
        targetStartDay,
        title: `Tes Lompat ke ${targetPhaseTitle} (Verifikasi Hangul, Batchim & Pelafalan)`,
        description:
          'Buktikan bahwa Anda sudah lancar membaca Hangul, batchim, konsonan ganda, dan aturan pelafalan 연음화/비음화 (lulus ≥ 80%) untuk langsung ke Fase Kosakata & Tata Bahasa TOPIK.',
        passMinPct: 80,
        questions: [
          { id: 'skip-ko-p1-1', prompt: 'Bagaimana bacaan dan arti kata berikut?', stimulus: '도서관', choices: ['do-seo-gwan (perpustakaan)', 'hak-gyo (sekolah)', 'byeong-won (rumah sakit)', 'u-che-guk (kantor pos)'], correctIndex: 0, explanationId: '도(do) 서(seo) 관(gwan) = perpustakaan.' },
          { id: 'skip-ko-p1-2', prompt: 'Bagaimana pelafalan alami kata «감사합니다» menurut hukum nasalisasi?', stimulus: '감사합니다', choices: ['gam-sa-ham-ni-da [감사함니다]', 'gam-sa-hap-ni-da', 'gam-sa-ha-mi-da', 'gam-sa-han-ni-da'], correctIndex: 0, explanationId: 'Batchim ㅂ + ㄴ mengalami nasalisasi menjadi ㅁ + ㄴ → [감사함니다].' },
          { id: 'skip-ko-p1-3', prompt: 'Bagaimana bunyi batchim pada kata «꽃» (bunga) saat berdiri sendiri?', stimulus: '꽃', choices: ['kkot [꼳] (-t tertahan)', 'kkoch', 'kkos', 'kkok'], correctIndex: 0, explanationId: 'Batchim ㅊ di akhir kata tereduksi menjadi bunyi [t] tertahan.' },
          { id: 'skip-ko-p1-4', prompt: 'Manakah pelafalan baku dari «같이» (bersama) dan «편리하다» (praktis)?', choices: ['[가치] dan [펼리하다]', '[가티] dan [편리하다]', '[가시] dan [편니하다]', '[가지] dan [펼니하다]'], correctIndex: 0, explanationId: 'Palatalisasi ㅌ+ㅣ→치 ([가치]) dan liquidasi ㄴ+ㄹ→ㄹㄹ ([펼리하다]).' },
          { id: 'skip-ko-p1-5', prompt: 'Apa arti kata dengan konsonan ganda «딸» vs «빵»?', choices: ['anak perempuan / roti', 'bulan / kamar', 'topeng / malam', 'air / nasi'], correctIndex: 0, explanationId: '딸 = anak perempuan, 빵 = roti.' },
          { id: 'skip-ko-p1-6', prompt: 'Bagaimana bunyi penghubungan (연음화) dari «한국어»?', stimulus: '한국어', choices: ['[한구거] (han-gu-geo)', '[항구거]', '[한쿠거]', '[한구어]'], correctIndex: 0, explanationId: 'Batchim ㄱ pindah ke suku kata 어 menjadi [거] → [한구거].' },
        ],
      };
    }
    return {
      targetPhaseNumber,
      targetStartDay,
      title: `Tes Lompat ke ${targetPhaseTitle} (Verifikasi Fondasi TOPIK)`,
      description:
        'Uji cepat partikel, penghubung sebab-akibat, dan gaya tulis formal TOPIK (lulus ≥ 80%) untuk langsung melompat ke fase menengah/lanjut.',
      passMinPct: 80,
      questions: [
        { id: 'skip-ko-px-1', prompt: 'Pilih penghubung sebab yang tepat: 시간이 별로 _____ 빨리 출발합시다.', choices: ['없으니까', '없어서', '없고', '없지만'], correctIndex: 0, explanationId: 'Klausa kedua adalah ajakan (출발합시다) sehingga wajib memakai -(으)니까.' },
        { id: 'skip-ko-px-2', prompt: 'Pilih partikel lokasi yang tepat: 어제 백화점___ 가서 식당___ 점심을 먹었어요.', choices: ['에 / 에서', '에서 / 에', '에 / 에', '에서 / 에서'], correctIndex: 0, explanationId: '가다 memakai 에; 먹다 (aksi di lokasi) memakai 에서.' },
        { id: 'skip-ko-px-3', prompt: 'Pilih ungkapan sebab negatif mendadak: 갑자기 비가 쏟아지_____ 행사가 취소되었다.', choices: ['는 바람에', '는 덕분에', '기 위해서', '는 반면에'], correctIndex: 0, explanationId: 'Hasil negatif tak terduga (acara batal) memakai -는 바람에.' },
        { id: 'skip-ko-px-4', prompt: 'Apa antonim dari «증가하다» (meningkat) dan «장점» (kelebihan)?', choices: ['감소하다 / 단점', '유지하다 / 초점', '참여하다 / 시점', '극복하다 / 지점'], correctIndex: 0, explanationId: '증가하다 ↔ 감소하다 (menurun); 장점 ↔ 단점 (kekurangan).' },
        { id: 'skip-ko-px-5', prompt: 'Bentuk 한다체 yang benar untuk esai TOPIK II No. 54 dari «중요하다» & «노력하다» adalah:', choices: ['중요하다 / 노력한다', '중요한다 / 노력하다', '중요해요 / 노력해요', '중요합니다 / 노력합니다'], correctIndex: 0, explanationId: 'Kata sifat tetap bentuk kamus (중요하다); kata kerja sekarang mendapat -ㄴ다 (노력한다).' },
        { id: 'skip-ko-px-6', prompt: 'Apa arti kolokasi «영향을 미치다»?', choices: ['memberikan pengaruh/dampak', 'membatalkan jadwal', 'meminjam buku', 'menghubungi teman'], correctIndex: 0, explanationId: '영향을 미치다 = memberikan dampak/pengaruh.' },
      ],
    };
  }

  // English Phase-Skip Diagnostics (TOEFL / IELTS / TOEIC)
  return {
    targetPhaseNumber,
    targetStartDay,
    title: `Tes Lompat ke ${targetPhaseTitle} (${variantId.toUpperCase()})`,
    description:
      'Uji cepat struktur kalimat inti, kelas kata, penghubung logika, dan parafrasa dasar (lulus ≥ 80%) untuk melewati fase fondasi awal.',
    passMinPct: 80,
    questions: [
      { id: 'skip-en-1', prompt: 'Choose the grammatically correct sentence:', choices: ['Despite it rained heavily, the match continued.', 'Although the heavy rain, the match continued.', 'Despite the heavy rain, the match continued.', 'However the heavy rain, the match continued.'], correctIndex: 2, explanationId: 'Despite + Noun Phrase ("the heavy rain"); Although + Subject + Verb.' },
      { id: 'skip-en-2', prompt: 'Identify the main subject & verb: "The results of the longitudinal survey suggest a clear shift."', choices: ['survey / suggest', 'results / suggest', 'longitudinal / shift', 'of / clear'], correctIndex: 1, explanationId: '"results" (jamak) adalah Subject inti yang cocok dengan Verb "suggest".' },
      { id: 'skip-en-3', prompt: 'Select the best word: "The new software _____ improved team productivity."', choices: ['significant', 'significance', 'significantly', 'signify'], correctIndex: 2, explanationId: 'Dibutuhkan Adverb (-ly) untuk menerangkan kata kerja "improved" → significantly.' },
      { id: 'skip-en-4', prompt: 'What is the closest paraphrase of "mitigate environmental damage"?', choices: ['increase pollution levels', 'reduce harm to the environment', 'ignore ecological regulations', 'measure annual rainfall'], correctIndex: 1, explanationId: 'mitigate = mengurangi dampak buruk; environmental damage = kerusakan lingkungan.' },
      { id: 'skip-en-5', prompt: 'Which connector signals a CONTRAST between two clauses?', choices: ['furthermore', 'consequently', 'whereas', 'therefore'], correctIndex: 2, explanationId: '"whereas" (sedangkan) menandakan kontras/perbandingan berlawanan.' },
      { id: 'skip-en-6', prompt: 'Complete the passive sentence: "All applications must _____ before Friday at 5 p.m."', choices: ['submit', 'be submitted', 'submitting', 'submitted'], correctIndex: 1, explanationId: 'Modal pasif wajib berpola "must + be + V3" → must be submitted.' },
    ],
  };
}
