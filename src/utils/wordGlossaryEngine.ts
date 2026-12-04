import type { SupportedLanguageId } from '../types/language';
import type { GlossaryEntry, SentenceBreakdownItem } from '../types/scriptBootcamp';
import type { SkillTopicUnit } from '../types/skillTopic';
import { stripArabicDiacritics } from './arabic';

type CompactDictRecord = {
  r?: string; // reading / furigana / vocalized Arabic / IPA hint
  m: string; // Indonesian meaning
  pos?: string; // part of speech
  b?: string; // root or kanji breakdown
};

const EN_CORE_DICT: Record<string, CompactDictRecord> = {
  // Academic & Exam Reading/Listening High-Frequency
  however: { m: 'namun / akan tetapi', pos: 'Konjungsi', b: 'Penanda kontras kuat' },
  although: { m: 'meskipun / walaupun', pos: 'Konjungsi', b: 'Kontras klausa bertingkat' },
  though: { m: 'meskipun / walaupun', pos: 'Konjungsi' },
  whereas: { m: 'sedangkan / padahal', pos: 'Konjungsi', b: 'Perbandingan dua hal berlawanan' },
  nevertheless: { m: 'meskipun demikian / namun begitu', pos: 'Adverbia', b: 'never + the + less' },
  nonetheless: { m: 'namun demikian', pos: 'Adverbia' },
  therefore: { m: 'oleh karena itu / maka', pos: 'Konjungsi', b: 'Penanda sebab-akibat' },
  consequently: { m: 'akibatnya / sebagai konsekuensi', pos: 'Adverbia', b: 'consequence + -ly' },
  furthermore: { m: 'selain itu / lebih lanjut', pos: 'Adverbia', b: 'Penanda argumen tambahan' },
  moreover: { m: 'terlebih lagi / di samping itu', pos: 'Adverbia' },
  despite: { m: 'meskipun / terlepas dari', pos: 'Preposisi', b: 'Diikuti frasa benda (noun phrase)' },
  regardless: { m: 'tanpa memedulikan / terlepas dari', pos: 'Adverbia' },
  substantial: { m: 'besar / signifikan / cukup banyak', pos: 'Adjektiva', b: 'sub- + stance' },
  significant: { m: 'penting / bermakna / signifikan', pos: 'Adjektiva' },
  significantly: { m: 'secara signifikan / drastis', pos: 'Adverbia' },
  decline: { m: 'penurunan / menurun / menolak', pos: 'Verba / Nomina', b: 'de- (turun) + cline' },
  increase: { m: 'peningkatan / meningkat', pos: 'Verba / Nomina' },
  fluctuate: { m: 'berfluktuasi / naik-turun', pos: 'Verba' },
  evidence: { m: 'bukti / petunjuk', pos: 'Nomina', b: 'Uncountable noun (tidak pakai -s)' },
  hypothesis: { m: 'hipotesis / dugaan ilmiah sementara', pos: 'Nomina' },
  phenomenon: { m: 'fenomena / gejala alam atau sosial', pos: 'Nomina', b: 'Jamak: phenomena' },
  sustainable: { m: 'berkelanjutan / ramah jangka panjang', pos: 'Adjektiva', b: 'sustain + -able' },
  urban: { m: 'perkotaan', pos: 'Adjektiva', b: 'Lawan: rural (pedesaan)' },
  rural: { m: 'pedesaan', pos: 'Adjektiva' },
  infrastructure: { m: 'infrastruktur / sarana prasarana', pos: 'Nomina', b: 'infra- (bawah) + structure' },
  policy: { m: 'kebijakan / aturan resmi', pos: 'Nomina' },
  policies: { m: 'kebijakan-kebijakan', pos: 'Nomina' },
  allocate: { m: 'mengalokasikan / membagi anggaran', pos: 'Verba' },
  allocation: { m: 'alokasi / pembagian', pos: 'Nomina' },
  budget: { m: 'anggaran / biaya', pos: 'Nomina' },
  revenue: { m: 'pendapatan / pemasukan', pos: 'Nomina' },
  expenditure: { m: 'pengeluaran / belanja', pos: 'Nomina' },
  schedule: { m: 'jadwal / menjadwalkan', pos: 'Nomina / Verba' },
  postpone: { m: 'menunda', pos: 'Verba', b: 'Sinonim: delay, put off' },
  postponed: { m: 'ditunda', pos: 'Verba (V2/V3)' },
  reschedule: { m: 'menjadwalkan ulang', pos: 'Verba', b: 're- (ulang) + schedule' },
  deadline: { m: 'tenggat waktu / batas akhir', pos: 'Nomina' },
  mandatory: { m: 'wajib / diharuskan', pos: 'Adjektiva', b: 'Sinonim: compulsory, required' },
  optional: { m: 'pilihan / tidak wajib', pos: 'Adjektiva' },
  available: { m: 'tersedia', pos: 'Adjektiva' },
  unavailable: { m: 'tidak tersedia', pos: 'Adjektiva', b: 'un- (tidak) + available' },
  confirm: { m: 'mengonfirmasi / memastikan', pos: 'Verba' },
  confirmation: { m: 'konfirmasi / kepastian', pos: 'Nomina' },
  inquiry: { m: 'pertanyaan / permintaan informasi', pos: 'Nomina' },
  shipment: { m: 'pengiriman barang', pos: 'Nomina', b: 'ship + -ment' },
  inventory: { m: 'persediaan / stok barang', pos: 'Nomina' },
  warehouse: { m: 'gudang penyimpanan', pos: 'Nomina' },
  invoice: { m: 'faktur / tagihan pembayaran', pos: 'Nomina' },
  reimburse: { m: 'mengganti biaya pengeluaran', pos: 'Verba' },
  reimbursement: { m: 'penggantian biaya', pos: 'Nomina' },
  conference: { m: 'konferensi / rapat besar', pos: 'Nomina' },
  proposal: { m: 'usulan / proposal', pos: 'Nomina' },
  implement: { m: 'menerapkan / melaksanakan', pos: 'Verba' },
  implementation: { m: 'penerapan / pelaksanaan', pos: 'Nomina' },
  efficient: { m: 'efisien / hemat sumber daya', pos: 'Adjektiva' },
  efficiency: { m: 'efisiensi / daya guna', pos: 'Nomina' },
  productivity: { m: 'produktivitas / hasil kerja', pos: 'Nomina' },
  collaborate: { m: 'berkolaborasi / bekerja sama', pos: 'Verba', b: 'co- (bersama) + labor' },
  requirement: { m: 'persyaratan / syarat', pos: 'Nomina' },
  requirements: { m: 'persyaratan-persyaratan', pos: 'Nomina' },
  prerequisite: { m: 'prasyarat (mata kuliah/syarat wajib awal)', pos: 'Nomina', b: 'pre- + requisite' },
  tuition: { m: 'biaya kuliah / uang pendidikan', pos: 'Nomina' },
  semester: { m: 'semester', pos: 'Nomina' },
  assignment: { m: 'tugas kuliah / penugasan', pos: 'Nomina' },
  research: { m: 'penelitian / riset', pos: 'Nomina / Verba' },
  researchers: { m: 'para peneliti', pos: 'Nomina' },
  professor: { m: 'profesor / dosen', pos: 'Nomina' },
  lecture: { m: 'kuliah / ceramah akademik', pos: 'Nomina' },
  laboratory: { m: 'laboratorium', pos: 'Nomina' },
  experiment: { m: 'eksperimen / percobaan', pos: 'Nomina' },
  analysis: { m: 'analisis / kajian mendalam', pos: 'Nomina' },
  conclusion: { m: 'kesimpulan', pos: 'Nomina' },
  implication: { m: 'implikasi / dampak tersirat', pos: 'Nomina' },
  infer: { m: 'menyimpulkan secara tersirat', pos: 'Verba' },
  primary: { m: 'utama / pokok', pos: 'Adjektiva' },
  primarily: { m: 'terutama / pada dasarnya', pos: 'Adverbia' },
  crucial: { m: 'sangat penting / krusial', pos: 'Adjektiva' },
  essential: { m: 'esensial / sangat diperlukan', pos: 'Adjektiva' },
  scarce: { m: 'langka / terbatas', pos: 'Adjektiva' },
  abundant: { m: 'melimpah / banyak sekali', pos: 'Adjektiva' },
  mitigate: { m: 'mengurangi / meredam dampak buruk', pos: 'Verba' },
  exacerbate: { m: 'memperburuk / memperparah', pos: 'Verba' },
  deteriorate: { m: 'memburuk / merosot', pos: 'Verba' },
  adapt: { m: 'beradaptasi / menyesuaikan diri', pos: 'Verba' },
  adaptation: { m: 'adaptasi / penyesuaian', pos: 'Nomina' },
  biodiversity: { m: 'keanekaragaman hayati', pos: 'Nomina', b: 'bio- (hidup) + diversity' },
  ecosystem: { m: 'ekosistem', pos: 'Nomina' },
  emissions: { m: 'emisi / gas buang', pos: 'Nomina' },
  renewable: { m: 'terbarukan (energi)', pos: 'Adjektiva', b: 're- + new + -able' },
  fossil: { m: 'fosil', pos: 'Nomina' },
  temperature: { m: 'suhu / temperatur', pos: 'Nomina' },
  agriculture: { m: 'pertanian', pos: 'Nomina' },
  irrigation: { m: 'irigasi / pengairan', pos: 'Nomina' },
  conservation: { m: 'konservasi / pelestarian', pos: 'Nomina' },
  migration: { m: 'migrasi / perpindahan', pos: 'Nomina' },
  ancient: { m: 'kuno / purba', pos: 'Adjektiva' },
  artifact: { m: 'artefak / benda peninggalan sejarah', pos: 'Nomina' },
  archaeological: { m: 'arkeologis / kepurbakalaan', pos: 'Adjektiva' },
  controversial: { m: 'kontroversial / memicu perdebatan', pos: 'Adjektiva' },
  consensus: { m: 'konsensus / kesepakatan umum', pos: 'Nomina' },
  perspective: { m: 'sudut pandang / perspektif', pos: 'Nomina' },
  argument: { m: 'argumen / alasan pendukung', pos: 'Nomina' },
  counterargument: { m: 'argumen tandingan / sanggahan', pos: 'Nomina', b: 'counter- + argument' },
  contrast: { m: 'kontras / perbandingan perbedaan', pos: 'Nomina / Verba' },
  compare: { m: 'membandingkan', pos: 'Verba' },
  comparison: { m: 'perbandingan', pos: 'Nomina' },
  proportion: { m: 'proporsi / persentase bagian', pos: 'Nomina' },
  majority: { m: 'mayoritas / sebagian besar', pos: 'Nomina' },
  minority: { m: 'minoritas / sebagian kecil', pos: 'Nomina' },
  gradually: { m: 'secara bertahap / perlahan', pos: 'Adverbia' },
  rapidly: { m: 'dengan cepat / pesat', pos: 'Adverbia' },
  sharply: { m: 'secara tajam / drastis', pos: 'Adverbia' },
  slightly: { m: 'sedikit / tipis', pos: 'Adverbia' },
  approximately: { m: 'kira-kira / sekitar', pos: 'Adverbia' },
  exceed: { m: 'melampaui / melebihi', pos: 'Verba' },
  remain: { m: 'tetap / tersisa', pos: 'Verba' },
  remained: { m: 'tetap (lampau)', pos: 'Verba (V2)' },
  steady: { m: 'stabil / tetap', pos: 'Adjektiva' },
  peak: { m: 'puncak / mencapai titik tertinggi', pos: 'Nomina / Verba' },
  trend: { m: 'tren / kecenderungan', pos: 'Nomina' },
  survey: { m: 'survei / jajak pendapat', pos: 'Nomina' },
  participants: { m: 'para peserta / responden', pos: 'Nomina' },
  commute: { m: 'perjalanan pulang-pergi kerja', pos: 'Verba / Nomina' },
  transit: { m: 'transportasi umum / transit', pos: 'Nomina' },
  congestion: { m: 'kemacetan lalu lintas', pos: 'Nomina' },
  subsidy: { m: 'subsidi / bantuan dana', pos: 'Nomina' },
  affordable: { m: 'terjangkau (harganya)', pos: 'Adjektiva', b: 'afford + -able' },
  housing: { m: 'perumahan / hunian', pos: 'Nomina' },
  productivity_gain: { m: 'peningkatan produktivitas', pos: 'Frasa' },
  remote: { m: 'jarak jauh / terpencil', pos: 'Adjektiva' },
  flexible: { m: 'fleksibel / luwes', pos: 'Adjektiva' },
  automation: { m: 'otomatisasi', pos: 'Nomina' },
  artificial: { m: 'buatan', pos: 'Adjektiva' },
  intelligence: { m: 'kecerdasan', pos: 'Nomina' },
  algorithm: { m: 'algoritma', pos: 'Nomina' },
  privacy: { m: 'privasi / kerahasiaan data', pos: 'Nomina' },
  regulation: { m: 'regulasi / peraturan resmi', pos: 'Nomina' },
  reliable: { m: 'andal / dapat dipercaya', pos: 'Adjektiva' },
  accurate: { m: 'akurat / tepat', pos: 'Adjektiva' },
  verify: { m: 'memverifikasi / memeriksa kebenaran', pos: 'Verba' },
  assume: { m: 'mengasumsikan / menduga', pos: 'Verba' },
  assumption: { m: 'asumsi / anggapan', pos: 'Nomina' },
  determine: { m: 'menentukan / memastikan', pos: 'Verba' },
  demonstrate: { m: 'menunjukkan / membuktikan', pos: 'Verba' },
  indicate: { m: 'mengindikasikan / menandakan', pos: 'Verba' },
  suggest: { m: 'menyarankan / menunjukkan', pos: 'Verba' },
  recommend: { m: 'merekomendasikan / menganjurkan', pos: 'Verba' },
  require: { m: 'memerlukan / mewajibkan', pos: 'Verba' },
  requires: { m: 'memerlukan / mewajibkan', pos: 'Verba' },
  provide: { m: 'menyediakan / memberikan', pos: 'Verba' },
  provides: { m: 'menyediakan / memberikan', pos: 'Verba' },
  maintain: { m: 'mempertahankan / merawat', pos: 'Verba' },
  maintenance: { m: 'pemeliharaan / perbaikan rutin', pos: 'Nomina' },
  renovation: { m: 'renovasi / perbaikan bangunan', pos: 'Nomina' },
  temporary: { m: 'sementara', pos: 'Adjektiva' },
  temporarily: { m: 'untuk sementara waktu', pos: 'Adverbia' },
  permanent: { m: 'permanen / tetap', pos: 'Adjektiva' },
  alternative: { m: 'alternatif / pilihan lain', pos: 'Nomina / Adjektiva' },
  solution: { m: 'solusi / pemecahan masalah', pos: 'Nomina' },
  challenge: { m: 'tantangan / kendala', pos: 'Nomina' },
  obstacle: { m: 'hambatan / rintangan', pos: 'Nomina' },
  benefit: { m: 'manfaat / keuntungan', pos: 'Nomina' },
  benefits: { m: 'manfaat-manfaat', pos: 'Nomina' },
  drawback: { m: 'kekurangan / sisi negatif', pos: 'Nomina' },
  advantage: { m: 'keunggulan / keuntungan', pos: 'Nomina' },
  disadvantage: { m: 'kerugian / kelemahan', pos: 'Nomina', b: 'dis- + advantage' },
  impact: { m: 'dampak / pengaruh', pos: 'Nomina' },
  factor: { m: 'faktor / unsur penyebab', pos: 'Nomina' },
  factors: { m: 'faktor-faktor', pos: 'Nomina' },
  strategy: { m: 'strategi / rencana taktis', pos: 'Nomina' },
  approach: { m: 'pendekatan / metode', pos: 'Nomina / Verba' },
  evaluate: { m: 'mengevaluasi / menilai', pos: 'Verba' },
  assessment: { m: 'penilaian / asesmen', pos: 'Nomina' },
  feedback: { m: 'umpan balik / masukan', pos: 'Nomina' },
  submit: { m: 'mengumpulkan / menyerahkan', pos: 'Verba' },
  submission: { m: 'pengumpulan / penyerahan', pos: 'Nomina' },
  extend: { m: 'memperpanjang', pos: 'Verba' },
  extension: { m: 'perpanjangan (waktu)', pos: 'Nomina' },
  approve: { m: 'menyetujui', pos: 'Verba' },
  approval: { m: 'persetujuan', pos: 'Nomina' },
  cancel: { m: 'membatalkan', pos: 'Verba' },
  canceled: { m: 'dibatalkan', pos: 'Verba (V2/V3)' },
  cancelled: { m: 'dibatalkan', pos: 'Verba (V2/V3)' },
  refund: { m: 'pengembalian dana', pos: 'Nomina / Verba' },
  warranty: { m: 'garansi produk', pos: 'Nomina' },
  client: { m: 'klien / pelanggan', pos: 'Nomina' },
  department: { m: 'departemen / divisi', pos: 'Nomina' },
  supervisor: { m: 'atasan / penyelia', pos: 'Nomina' },
  colleague: { m: 'rekan kerja', pos: 'Nomina' },
  agenda: { m: 'agenda / susunan acara rapat', pos: 'Nomina' },
  quarterly: { m: 'triwulanan / tiap 3 bulan', pos: 'Adjektiva / Adverbia' },
  annual: { m: 'tahunan', pos: 'Adjektiva' },
  previous: { m: 'sebelumnya', pos: 'Adjektiva' },
  subsequent: { m: 'berikutnya / sesudahnya', pos: 'Adjektiva' },
  prior: { m: 'sebelum / terdahulu', pos: 'Adjektiva' },
  instead: { m: 'sebagai gantinya / malah', pos: 'Adverbia' },
  unless: { m: 'kecuali jika', pos: 'Konjungsi', b: 'Sama dengan "if ... not"' },
  whether: { m: 'apakah', pos: 'Konjungsi' },
  provided: { m: 'asalkan / dengan syarat', pos: 'Konjungsi' },
  whereas_alt: { m: 'padahal / sedangkan', pos: 'Konjungsi' },
  hardly: { m: 'hampir tidak', pos: 'Adverbia', b: 'Makna negatif (memicu inversi di awal kalimat)' },
  rarely: { m: 'jarang sekali', pos: 'Adverbia', b: 'Makna negatif (inversi jika di depan)' },
  seldom: { m: 'jarang', pos: 'Adverbia' },
  never: { m: 'tidak pernah', pos: 'Adverbia' },
  actually: { m: 'sebenarnya / sesungguhnya', pos: 'Adverbia', b: 'Sering menandai koreksi/revisi di Listening' },
  unfortunately: { m: 'sayangnya / malangnya', pos: 'Adverbia', b: 'Penanda penolakan atau perubahan rencana' },
  originally: { m: 'awalnya / semula', pos: 'Adverbia', b: 'Waspada perubahan rencana setelah kata ini!' },
};

// Keys are stripped of Arabic harakat so BOTH vocalized and gundul Arabic match instantly!
const AR_CORE_DICT: Record<string, CompactDictRecord> = {
  'الجامعة': { r: 'الْجَامِعَةُ', m: 'universitas / kampus', pos: 'Isim', b: 'Akar: ج-م-ع (berkumpul)' },
  'جامعة': { r: 'جَامِعَةٌ', m: 'universitas', pos: 'Isim', b: 'Akar: ج-م-ع' },
  'الطالب': { r: 'الطَّالِبُ', m: 'mahasiswa / pelajar (lk)', pos: 'Isim', b: 'Akar: ط-ل-ب (mencari ilmu)' },
  'الطلاب': { r: 'الطُّلَّابُ', m: 'para mahasiswa / pelajar', pos: 'Isim (Jamak)', b: 'Jamak taksir dari طَالِب' },
  'الطالبة': { r: 'الطَّالِبَةُ', m: 'mahasiswi / siswi', pos: 'Isim', b: 'Muannats dari طَالِب' },
  'الأستاذ': { r: 'الْأُسْتَاذُ', m: 'dosen / guru / profesor', pos: 'Isim' },
  'المعلم': { r: 'الْمُعَلِّمُ', m: 'pengajar / guru', pos: 'Isim', b: 'Akar: ع-ل-م (ilmu)' },
  'المكتبة': { r: 'الْمَكْتَبَةُ', m: 'perpustakaan / toko buku', pos: 'Isim', b: 'Akar: ك-ت-ب (menulis)' },
  'مكتبة': { r: 'مَكْتَبَةٌ', m: 'perpustakaan', pos: 'Isim', b: 'Akar: ك-ت-ب' },
  'الكتاب': { r: 'الْكِتَابُ', m: 'buku / kitab', pos: 'Isim', b: 'Akar: ك-ت-ب' },
  'كتاب': { r: 'كِتَابٌ', m: 'sebuah buku', pos: 'Isim', b: 'Akar: ك-ت-ب' },
  'الكتب': { r: 'الْكُتُبُ', m: 'buku-buku', pos: 'Isim (Jamak)', b: 'Jamak taksir dari كِتَاب' },
  'كتب': { r: 'كَتَبَ / كُتُبٌ', m: 'menulis (fi’il) / buku-buku (isim)', pos: 'Fi’il / Isim', b: 'Akar: ك-ت-ب' },
  'يكتب': { r: 'يَكْتُبُ', m: 'sedang / akan menulis', pos: 'Fi’il Mudhari’', b: 'Akar: ك-ت-ب' },
  'العلم': { r: 'الْعِلْمُ', m: 'ilmu pengetahuan', pos: 'Isim', b: 'Akar: ع-ل-م' },
  'التعليم': { r: 'التَّعْلِيمُ', m: 'pendidikan / pengajaran', pos: 'Mashdar', b: 'Wazan تَفْعِيل dari ع-ل-م' },
  'الدراسة': { r: 'الدِّرَاسَةُ', m: 'studi / pembelajaran', pos: 'Isim', b: 'Akar: د-ر-س' },
  'المدرسة': { r: 'الْمَدْرَسَةُ', m: 'sekolah', pos: 'Isim Makan', b: 'Akar: د-ر-س' },
  'المحاضرة': { r: 'الْمُحَاضَرَةُ', m: 'perkuliahan / ceramah', pos: 'Isim', b: 'Akar: ح-ض-ر' },
  'الامتحان': { r: 'الِامْتِحَانُ', m: 'ujian / tes', pos: 'Isim', b: 'Akar: م-ح-ن' },
  'الاختبار': { r: 'الِاخْتِبَارُ', m: 'ujian / evaluasi', pos: 'Isim', b: 'Akar: خ-ب-ر' },
  'البحث': { r: 'الْبَحْثُ', m: 'penelitian / makalah riset', pos: 'Isim', b: 'Akar: ب-ح-ث' },
  'النتائج': { r: 'النَّتَائِجُ', m: 'hasil-hasil / temuan', pos: 'Isim (Jamak)', b: 'Tunggal: نَتِيجَة' },
  'التقرير': { r: 'التَّقْرِيرُ', m: 'laporan resmi', pos: 'Isim', b: 'Akar: ق-ر-ر' },
  'الموعد': { r: 'الْمَوْعِدُ', m: 'jadwal / janji temu', pos: 'Isim', b: 'Akar: و-ع-د' },
  'موعد': { r: 'مَوْعِدٌ', m: 'jadwal / waktu janji', pos: 'Isim', b: 'Akar: و-ع-د' },
  'الساعة': { r: 'السَّاعَةُ', m: 'jam / pukul', pos: 'Isim' },
  'اليوم': { r: 'الْيَوْمَ', m: 'hari ini', pos: 'Zharaf Zaman' },
  'غدا': { r: 'غَدًا', m: 'besok', pos: 'Zharaf Zaman' },
  'أمس': { r: 'أَمْسِ', m: 'kemarin', pos: 'Zharaf Zaman' },
  'الأسبوع': { r: 'الْأُسْبُوعُ', m: 'pekan / minggu', pos: 'Isim' },
  'الشهر': { r: 'الشَّهْرُ', m: 'bulan', pos: 'Isim' },
  'السنة': { r: 'السَّنَةُ', m: 'tahun', pos: 'Isim' },
  'صباحا': { r: 'صَبَاحًا', m: 'pada pagi hari', pos: 'Zharaf Zaman' },
  'مساء': { r: 'مَسَاءً', m: 'pada sore/malam hari', pos: 'Zharaf Zaman' },
  'تأجيل': { r: 'تَأْجِيلٌ', m: 'penundaan', pos: 'Mashdar', b: 'Akar: أ-ج-ل' },
  'تأجل': { r: 'تَأَجَّلَ', m: 'ditunda', pos: 'Fi’il Madhi', b: 'Akar: أ-ج-ل' },
  'إلغاء': { r: 'إِلْغَاءٌ', m: 'pembatalan', pos: 'Mashdar' },
  'التسجيل': { r: 'التَّسْجِيلُ', m: 'pendaftaran / registrasi', pos: 'Mashdar', b: 'Akar: س-ج-ل' },
  'القرآن': { r: 'الْقُرْآنُ', m: 'Al-Qur’an', pos: 'Isim' },
  'اللغة': { r: 'اللُّغَةُ', m: 'bahasa', pos: 'Isim' },
  'العربية': { r: 'الْعَرَبِيَّةُ', m: 'Bahasa Arab / Arab', pos: 'Adjektiva' },
  'الثقافة': { r: 'الثَّقَافَةُ', m: 'budaya / kebudayaan', pos: 'Isim' },
  'المجتمع': { r: 'الْمُجْتَمَعُ', m: 'masyarakat', pos: 'Isim', b: 'Akar: ج-م-ع' },
  'الاقتصاد': { r: 'الِاقْتِصَادُ', m: 'ekonomi', pos: 'Isim', b: 'Akar: ق-ص-د' },
  'البيئة': { r: 'الْبِيئَةُ', m: 'lingkungan hidup', pos: 'Isim' },
  'الصحة': { r: 'الصِّحَّةُ', m: 'kesehatan', pos: 'Isim' },
  'التكنولوجيا': { r: 'التِّكْنُولُوجِيَا', m: 'teknologi', pos: 'Isim' },
  'المعلومات': { r: 'الْمَعْلُومَاتُ', m: 'informasi', pos: 'Isim (Jamak)', b: 'Akar: ع-ل-م' },
  'الشباب': { r: 'الشَّبَابُ', m: 'kaum muda / pemuda', pos: 'Isim' },
  'التنمية': { r: 'التَّنْمِيَةُ', m: 'pembangunan / pengembangan', pos: 'Mashdar', b: 'Akar: ن-م-و' },
  'المشكلة': { r: 'الْمُشْكِلَةُ', m: 'masalah / persoalan', pos: 'Isim' },
  'الحل': { r: 'الْحَلُّ', m: 'solusi / pemecahan', pos: 'Isim' },
  'السبب': { r: 'السَّبَبُ', m: 'sebab / alasan', pos: 'Isim' },
  'الأسباب': { r: 'الْأَسْبَابُ', m: 'sebab-sebab / alasan', pos: 'Isim (Jamak)' },
  'الهدف': { r: 'الْهَدَفُ', m: 'tujuan / sasaran', pos: 'Isim' },
  'الفكرة': { r: 'الْفِكْرَةُ', m: 'gagasan / ide', pos: 'Isim' },
  'الرئيسية': { r: 'الرَّئِيسِيَّةُ', m: 'utama / pokok', pos: 'Sifat' },
  'الأهمية': { r: 'الْأَهَمِّيَّةُ', m: 'kepentingan / urgensi', pos: 'Isim' },
  'مهم': { r: 'مُهِمٌّ', m: 'penting', pos: 'Sifat' },
  'مهمة': { r: 'مُهِمَّةٌ', m: 'penting (muannats) / tugas', pos: 'Sifat / Isim' },
  'جديد': { r: 'جَدِيدٌ', m: 'baru', pos: 'Sifat' },
  'جديدة': { r: 'جَدِيدَةٌ', m: 'baru (muannats)', pos: 'Sifat' },
  'كبير': { r: 'كَبِيرٌ', m: 'besar', pos: 'Sifat' },
  'كبيرة': { r: 'كَبِيرَةٌ', m: 'besar (muannats)', pos: 'Sifat' },
  'لكن': { r: 'لٰكِنَّ / لٰكِنْ', m: 'tetapi / akan tetapi', pos: 'Harf Istidrak', b: 'Penanda kontras / revisi informasi!' },
  'ولكن': { r: 'وَلٰكِنَّ', m: 'akan tetapi / namun', pos: 'Harf', b: 'Saudara إِنَّ (menashabkan isim)' },
  'إن': { r: 'إِنَّ / إِنْ', m: 'sesungguhnya (إِنَّ) / jika (إِنْ)', pos: 'Harf', b: 'إِنَّ menashabkan Mubtada & merafa’kan Khabar' },
  'أن': { r: 'أَنَّ / أَنْ', m: 'bahwa (أَنَّ) / untuk (أَنْ)', pos: 'Harf' },
  'لأن': { r: 'لِأَنَّ', m: 'karena / disebabkan', pos: 'Harf Ta’lil' },
  'كان': { r: 'كَانَ', m: 'adalah / dahulu (lampau)', pos: 'Fi’il Naqish', b: 'Merafa’kan Isim & menashabkan Khabar' },
  'كانت': { r: 'كَانَتْ', m: 'adalah / dahulu (muannats)', pos: 'Fi’il Naqish' },
  'ليس': { r: 'لَيْسَ', m: 'bukan / tidak', pos: 'Fi’il Naqish', b: 'Saudara كَانَ untuk penyangkalan' },
  'لم': { r: 'لَمْ', m: 'tidak / belum (lampau)', pos: 'Harf Jazm', b: 'Menjazamkan Fi’il Mudhari’' },
  'لن': { r: 'لَنْ', m: 'tidak akan (masa depan)', pos: 'Harf Nashab', b: 'Menashabkan Fi’il Mudhari’' },
  'لا': { r: 'لَا', m: 'tidak / jangan', pos: 'Harf Nafi/Nahi' },
  'ما': { r: 'مَا', m: 'apa / tidak / yang', pos: 'Isim / Harf' },
  'من': { r: 'مِنْ / مَنْ', m: 'dari (مِنْ) / siapa (مَنْ)', pos: 'Harf Jar / Isim' },
  'إلى': { r: 'إِلَى', m: 'ke / menuju / sampai', pos: 'Harf Jar' },
  'في': { r: 'فِي', m: 'di / di dalam / mengenai', pos: 'Harf Jar' },
  'على': { r: 'عَلَى', m: 'di atas / terhadap / wajib atas', pos: 'Harf Jar' },
  'عن': { r: 'عَنْ', m: 'tentang / dari', pos: 'Harf Jar' },
  'مع': { r: 'مَعَ', m: 'bersama / dengan', pos: 'Zharaf' },
  'بين': { r: 'بَيْنَ', m: 'di antara', pos: 'Zharaf' },
  'قبل': { r: 'قَبْلَ', m: 'sebelum', pos: 'Zharaf' },
  'بعد': { r: 'بَعْدَ', m: 'sesudah / setelah', pos: 'Zharaf' },
  'أمام': { r: 'أَمَامَ', m: 'di depan', pos: 'Zharaf' },
  'خلال': { r: 'خِلَالَ', m: 'selama / melalui', pos: 'Zharaf' },
  'لذلك': { r: 'لِذٰلِكَ', m: 'oleh karena itu', pos: 'Konjungsi' },
  'أيضا': { r: 'أَيْضًا', m: 'juga / pula', pos: 'Adverbia' },
  'جدا': { r: 'جِدًّا', m: 'sangat / sekali', pos: 'Adverbia' },
  'فقط': { r: 'فَقَطْ', m: 'hanya / saja', pos: 'Adverbia' },
  'ذهب': { r: 'ذَهَبَ', m: 'pergi (telah)', pos: 'Fi’il Madhi' },
  'يذهب': { r: 'يَذْهَبُ', m: 'pergi (sedang/akan)', pos: 'Fi’il Mudhari’' },
  'قرأ': { r: 'قَرَأَ', m: 'membaca (telah)', pos: 'Fi’il Madhi' },
  'يقرأ': { r: 'يَقْرَأُ', m: 'membaca (sedang/akan)', pos: 'Fi’il Mudhari’' },
  'استطاع': { r: 'اِسْتَطَاعَ', m: 'mampu / bisa', pos: 'Fi’il Madhi' },
  'يستطيع': { r: 'يَسْتَطِيعُ', m: 'mampu / dapat', pos: 'Fi’il Mudhari’' },
  'يجب': { r: 'يَجِبُ', m: 'wajib / harus', pos: 'Fi’il Mudhari’' },
  'يمكن': { r: 'يُمْكِنُ', m: 'mungkin / bisa', pos: 'Fi’il Mudhari’' },
  'يساعد': { r: 'يُسَاعِدُ', m: 'membantu', pos: 'Fi’il Mudhari’', b: 'Akar: س-ع-د' },
  'تؤدي': { r: 'تُؤَدِّي', m: 'menyebabkan / mengarah pada', pos: 'Fi’il Mudhari’' },
  'يؤثر': { r: 'يُؤَثِّرُ', m: 'memengaruhi', pos: 'Fi’il Mudhari’', b: 'Akar: أ-ث-ر' },
  'بسبب': { r: 'بِسَبَبِ', m: 'karena / disebabkan oleh', pos: 'Frasa Jar' },
  'رغم': { r: 'رَغْمَ', m: 'meskipun / kendati', pos: 'Konjungsi' },
  'بالرغم': { r: 'بِالرَّغْمِ مِنْ', m: 'meskipun / walaupun', pos: 'Frasa Kontras' },
};

const JA_CORE_DICT: Record<string, CompactDictRecord> = {
  // High-frequency JLPT N5-N1 Kanji Compounds, Reading/Listening & Grammar Expressions
  'しかし': { r: 'しかし', m: 'namun / akan tetapi', pos: 'Konjungsi', b: 'Penanda kontras utama penulis di Dokkai' },
  'けれども': { r: 'けれども', m: 'tetapi / meskipun', pos: 'Konjungsi' },
  'ところが': { r: 'ところが', m: 'padahal / namun tak terduga', pos: 'Konjungsi' },
  'つまり': { r: 'つまり', m: 'dengan kata lain / intinya', pos: 'Konjungsi', b: 'Kalimat sesudah つまり sering menjadi ide pokok!' },
  'したがって': { r: 'したがって', m: 'oleh karena itu / maka', pos: 'Konjungsi' },
  'そのため': { r: 'そのため', m: 'karena hal itu / akibatnya', pos: 'Konjungsi' },
  'たとえば': { r: 'たとえば', m: 'misalnya / sebagai contoh', pos: 'Konjungsi' },
  '例えば': { r: 'たとえば', m: 'misalnya / sebagai contoh', pos: 'Konjungsi', b: '例 (contoh)' },
  'もっとも': { r: 'もっとも', m: 'meskipun begitu / paling', pos: 'Konjungsi / Adv' },
  'むしろ': { r: 'むしろ', m: 'justru / lebih tepatnya', pos: 'Adverbia', b: 'Menegaskan pendapat utama penulis' },
  'ただ': { r: 'ただ', m: 'hanya saja / namun', pos: 'Konjungsi', b: 'Penanda pengecualian' },
  'ただし': { r: 'ただし', m: 'dengan catatan / namun', pos: 'Konjungsi' },
  'まず': { r: 'まず', m: 'pertama-tama', pos: 'Adverbia', b: 'Kunci urutan tugas di Chōkai (Listening)' },
  '次に': { r: 'つぎに', m: 'berikutnya / selanjutnya', pos: 'Adverbia', b: '次 (berikutnya)' },
  '最後に': { r: 'さいごに', m: 'terakhir / akhirnya', pos: 'Adverbia', b: '最 (paling) + 後 (belakang)' },
  '実は': { r: 'じつは', m: 'sebenarnya / sejujurnya', pos: 'Adverbia', b: 'Sering mendahului alasan/revisi di Chōkai' },
  'やはり': { r: 'やはり', m: 'memang / seperti diduga / tetap saja', pos: 'Adverbia' },
  'やっぱり': { r: 'やっぱり', m: 'memang / tetap saja (lisan)', pos: 'Adverbia' },
  'せっかく': { r: 'せっかく', m: 'sudah susah-susah / mumpung', pos: 'Adverbia' },
  '会議': { r: 'かいぎ', m: 'rapat / pertemuan', pos: 'Nomina', b: '会 (bertemu) + 議 (diskusi)' },
  '資料': { r: 'しりょう', m: 'dokumen / bahan presentasi', pos: 'Nomina', b: '資 (sumber) + 料 (bahan)' },
  '予定': { r: 'よてい', m: 'jadwal / rencana', pos: 'Nomina', b: '予 (sebelum) + 定 (tetap)' },
  '変更': { r: 'へんこう', m: 'perubahan (jadwal/rencana)', pos: 'Nomina / Suru', b: '変 (ubah) + 更 (ganti)' },
  '確認': { r: 'かくにん', m: 'konfirmasi / pengecekan', pos: 'Nomina / Suru', b: '確 (pasti) + 認 (akui)' },
  '連絡': { r: 'れんらく', m: 'menghubungi / kontak', pos: 'Nomina / Suru', b: '連 (hubung) + 絡 (jalin)' },
  '準備': { r: 'じゅんび', m: 'persiapan', pos: 'Nomina / Suru' },
  '参加': { r: 'さんか', m: 'ikut serta / partisipasi', pos: 'Nomina / Suru' },
  '申込': { r: 'もうしこみ', m: 'pendaftaran / aplikasi', pos: 'Nomina' },
  '申し込み': { r: 'もうしこみ', m: 'pendaftaran / pengajuan', pos: 'Nomina' },
  '締切': { r: 'しめきり', m: 'tenggat waktu / batas akhir', pos: 'Nomina', b: '締 (tutup) + 切 (potong)' },
  '締め切り': { r: 'しめきり', m: 'tenggat waktu / batas akhir', pos: 'Nomina' },
  '時間': { r: 'じかん', m: 'waktu / jam', pos: 'Nomina', b: '時 (waktu) + 間 (selang)' },
  '場所': { r: 'ばしょ', m: 'tempat / lokasi', pos: 'Nomina' },
  '費用': { r: 'ひよう', m: 'biaya / ongkos', pos: 'Nomina', b: '費 (biaya) + 用 (pakai)' },
  '無料': { r: 'むりょう', m: 'gratis / tanpa biaya', pos: 'Nomina', b: '無 (tiada) + 料 (tarif)' },
  '必要': { r: 'ひつよう', m: 'perlu / dibutuhkan', pos: 'Na-Adj', b: '必 (pasti) + 要 (butuh)' },
  '重要': { r: 'じゅうよう', m: 'penting / krusial', pos: 'Na-Adj', b: '重 (berat) + 要 (inti)' },
  '大切': { r: 'たいせつ', m: 'penting / berharga', pos: 'Na-Adj' },
  '問題': { r: 'もんだい', m: 'masalah / soal ujian', pos: 'Nomina', b: '問 (tanya) + 題 (topik)' },
  '解決': { r: 'かいけつ', m: 'penyelesaian / solusi', pos: 'Nomina / Suru' },
  '原因': { r: 'げんいん', m: 'penyebab / asal mula', pos: 'Nomina', b: '原 (asal) + 因 (sebab)' },
  '理由': { r: 'りゆう', m: 'alasan', pos: 'Nomina' },
  '結果': { r: 'けっか', m: 'hasil / akibat', pos: 'Nomina', b: '結 (ikat) + 果 (buah)' },
  '影響': { r: 'えいきょう', m: 'pengaruh / dampak', pos: 'Nomina / Suru' },
  '環境': { r: 'かんきょう', m: 'lingkungan', pos: 'Nomina' },
  '社会': { r: 'しゃかい', m: 'masyarakat / sosial', pos: 'Nomina' },
  '経済': { r: 'けいざい', m: 'ekonomi', pos: 'Nomina' },
  '文化': { r: 'ぶんか', m: 'budaya', pos: 'Nomina', b: '文 (tulisan) + 化 (ubah)' },
  '生活': { r: 'せいかつ', m: 'kehidupan sehari-hari', pos: 'Nomina' },
  '健康': { r: 'けんこう', m: 'kesehatan', pos: 'Nomina' },
  '研究': { r: 'けんきゅう', m: 'penelitian / riset', pos: 'Nomina / Suru' },
  '調査': { r: 'ちょうさ', m: 'survei / investigasi', pos: 'Nomina / Suru' },
  '経験': { r: 'けいけん', m: 'pengalaman', pos: 'Nomina / Suru' },
  '意見': { r: 'いけん', m: 'pendapat / opini', pos: 'Nomina', b: '意 (maksud) + 見 (lihat)' },
  '考え': { r: 'かんがえ', m: 'pemikiran / gagasan', pos: 'Nomina' },
  '筆者': { r: 'ひっしゃ', m: 'penulis (teks bacaan)', pos: 'Nomina', b: '筆 (kuas/pena) + 者 (orang)' },
  '大学': { r: 'だいがく', m: 'universitas', pos: 'Nomina', b: '大 (besar) + 学 (belajar)' },
  '学生': { r: 'がくせい', m: 'pelajar / mahasiswa', pos: 'Nomina' },
  '先生': { r: 'せんせい', m: 'guru / dosen', pos: 'Nomina' },
  '会社': { r: 'かいしゃ', m: 'perusahaan', pos: 'Nomina' },
  '仕事': { r: 'しごと', m: 'pekerjaan', pos: 'Nomina' },
  '図書館': { r: 'としょかん', m: 'perpustakaan', pos: 'Nomina', b: '図 (peta) + 書 (buku) + 館 (gedung)' },
  '駅': { r: 'えき', m: 'stasiun kereta', pos: 'Nomina' },
  '電車': { r: 'でんしゃ', m: 'kereta listrik', pos: 'Nomina', b: '電 (listrik) + 車 (kendaraan)' },
  '天気': { r: 'てんき', m: 'cuaca', pos: 'Nomina', b: '天 (langit) + 気 (udara)' },
  '明日': { r: 'あした / あす', m: 'besok', pos: 'Nomina', b: '明 (terang) + 日 (hari)' },
  '今日': { r: 'きょう', m: 'hari ini', pos: 'Nomina', b: '今 (sekarang) + 日 (hari)' },
  '昨日': { r: 'きのう', m: 'kemarin', pos: 'Nomina' },
  '今週': { r: 'こんしゅう', m: 'minggu ini', pos: 'Nomina' },
  '来週': { r: 'らいしゅう', m: 'minggu depan', pos: 'Nomina' },
  '最近': { r: 'さいきん', m: 'akhir-akhir ini / belakangan', pos: 'Nomina / Adv' },
  '増加': { r: 'ぞうか', m: 'peningkatan / bertambah', pos: 'Nomina / Suru' },
  '減少': { r: 'げんしょう', m: 'penurunan / berkurang', pos: 'Nomina / Suru' },
  '比較': { r: 'ひかく', m: 'perbandingan', pos: 'Nomina / Suru' },
  '利用': { r: 'りよう', m: 'pemanfaatan / penggunaan', pos: 'Nomina / Suru' },
  '注意': { r: 'ちゅうい', m: 'perhatian / peringatan', pos: 'Nomina / Suru' },
  '予約': { r: 'よやく', m: 'reservasi / pemesanan', pos: 'Nomina / Suru' },
  '中止': { r: 'ちゅうし', m: 'pembatalan / dihentikan', pos: 'Nomina / Suru' },
  '延期': { r: 'えんき', m: 'penundaan jadwal', pos: 'Nomina / Suru', b: '延 (perpanjang) + 期 (masa)' },
  '提出': { r: 'ていしゅつ', m: 'pengumpulan (tugas/berkas)', pos: 'Nomina / Suru' },
  '説明': { r: 'せつめい', m: 'penjelasan', pos: 'Nomina / Suru' },
  '質問': { r: 'しつもん', m: 'pertanyaan', pos: 'Nomina / Suru' },
  '連絡先': { r: 'れんらくさき', m: 'alamat/nomor kontak', pos: 'Nomina' },
  '受付': { r: 'うけつけ', m: 'resepsionis / loket pendaftaran', pos: 'Nomina' },
  '午前': { r: 'ごぜん', m: 'pagi (AM)', pos: 'Nomina' },
  '午後': { r: 'ごご', m: 'siang/sore (PM)', pos: 'Nomina' },
  '以上': { r: 'いじょう', m: 'lebih dari / sekian', pos: 'Nomina' },
  '以下': { r: 'いか', m: 'kurang dari / berikut ini', pos: 'Nomina' },
  '以内': { r: 'いない', m: 'dalam batas / tidak lebih dari', pos: 'Nomina' },
  '可能': { r: 'かのう', m: 'memungkinkan / bisa', pos: 'Na-Adj' },
  '不可能': { r: 'ふかのう', m: 'tidak mungkin', pos: 'Na-Adj' },
  '反対': { r: 'はんたい', m: 'menentang / berlawanan', pos: 'Nomina' },
  '賛成': { r: 'さんせい', m: 'setuju / mendukung', pos: 'Nomina' },
  '安心': { r: 'あんしん', m: 'lega / tenang', pos: 'Nomina / Suru' },
  '心配': { r: 'しんぱい', m: 'khawatir / cemas', pos: 'Nomina / Suru' },
  '便利': { r: 'べんり', m: 'praktis / nyaman', pos: 'Na-Adj' },
  '不便': { r: 'ふべん', m: 'tidak praktis / merepotkan', pos: 'Na-Adj' },
  '忙しい': { r: 'いそがしい', m: 'sibuk', pos: 'I-Adj' },
  '難しい': { r: 'むずかしい', m: 'sulit', pos: 'I-Adj' },
  '新しい': { r: 'あたらしい', m: 'baru', pos: 'I-Adj' },
  '多い': { r: 'おおい', m: 'banyak', pos: 'I-Adj' },
  '少ない': { r: 'すくない', m: 'sedikit', pos: 'I-Adj' },
  '食べる': { r: 'たべる', m: 'makan', pos: 'Verba' },
  '読む': { r: 'よむ', m: 'membaca', pos: 'Verba' },
  '書く': { r: 'かく', m: 'menulis', pos: 'Verba' },
  '聞く': { r: 'きく', m: 'mendengar / bertanya', pos: 'Verba' },
  '話す': { r: 'はなす', m: 'berbicara', pos: 'Verba' },
  '行く': { r: 'いく', m: 'pergi', pos: 'Verba' },
  '来る': { r: 'くる', m: 'datang', pos: 'Verba' },
  '見る': { r: 'みる', m: 'melihat', pos: 'Verba' },
  '分かる': { r: 'わかる', m: 'mengerti / paham', pos: 'Verba' },
  'わかる': { r: 'わかる', m: 'mengerti / paham', pos: 'Verba' },
  '考える': { r: 'かんがえる', m: 'berpikir / mempertimbangkan', pos: 'Verba' },
  '決める': { r: 'きめる', m: 'memutuskan', pos: 'Verba' },
  '変わる': { r: 'かわる', m: 'berubah', pos: 'Verba' },
  '続ける': { r: 'つづける', m: 'melanjutkan / meneruskan', pos: 'Verba' },
  '手伝う': { r: 'てつだう', m: 'membantu', pos: 'Verba' },
  '間に合う': { r: 'まにあう', m: 'sempat / tepat waktu', pos: 'Verba' },
  'わけではない': { r: 'わけではない', m: 'bukan berarti bahwa...', pos: 'Tata Bahasa N3', b: 'Penyangkalan parsial' },
  'だけでなく': { r: 'だけでなく', m: 'tidak hanya..., tetapi juga...', pos: 'Tata Bahasa N3' },
  'にもかかわらず': { r: 'にもかかわらず', m: 'meskipun / walaupun', pos: 'Tata Bahasa N2' },
  'に対して': { r: 'にたいして', m: 'terhadap / berbanding terbalik dengan', pos: 'Tata Bahasa N3' },
  'について': { r: 'について', m: 'tentang / mengenai', pos: 'Tata Bahasa N4' },
  'によって': { r: 'によって', m: 'oleh / tergantung pada / melalui', pos: 'Tata Bahasa N3' },
  'ために': { r: 'ために', m: 'demi / untuk / karena', pos: 'Tata Bahasa N4' },
  'ように': { r: 'ように', m: 'agar / supaya / seperti', pos: 'Tata Bahasa N4' },
};

function normalizeEnglishToken(raw: string): string {
  return raw.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/gi, '');
}

function normalizeArabicToken(raw: string): string {
  return stripArabicDiacritics(raw)
    .replace(/[^\u0621-\u064A]/g, '')
    .trim();
}

function normalizeKoreanToken(raw: string): string {
  return raw
    .replace(/[^\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/g, '')
    .trim();
}

const KO_CORE_DICT: Record<string, { r?: string; m: string; pos?: string; b?: string }> = {
  학교: { r: 'hak-gyo', m: 'sekolah', pos: '명사 (Nomina)', b: '學校 (belajar + sekolah)' },
  도서관: { r: 'do-seo-gwan', m: 'perpustakaan', pos: '명사', b: '圖書館' },
  열람실: { r: 'yeol-lam-sil', m: 'ruang baca', pos: '명사' },
  약속: { r: 'yak-sok', m: 'janji / pertemuan', pos: '명사', b: '約束' },
  지하철: { r: 'ji-ha-cheol', m: 'kereta bawah tanah (subway)', pos: '명사', b: '地下鐵' },
  준비: { r: 'jun-bi', m: 'persiapan', pos: '명사' },
  준비하다: { r: 'jun-bi-ha-da', m: 'mempersiapkan', pos: '동사 (Verba)' },
  편리하다: { r: 'pyeol-li-ha-da', m: 'praktis / nyaman', pos: '형용사 (Adjektiva)', b: 'pelafalan: [펼리하다]' },
  불편하다: { r: 'bul-pyeon-ha-da', m: 'tidak praktis / tidak nyaman', pos: '형용사' },
  건강: { r: 'geon-gang', m: 'kesehatan', pos: '명사' },
  날씨: { r: 'nal-ssi', m: 'cuaca', pos: '명사' },
  연락하다: { r: 'yeol-lak-ha-da', m: 'menghubungi', pos: '동사', b: 'pelafalan: [열라카다]' },
  신청: { r: 'sin-cheong', m: 'pendaftaran / permohonan', pos: '명사' },
  경험: { r: 'gyeong-heom', m: 'pengalaman', pos: '명사' },
  이용: { r: 'i-yong', m: 'penggunaan / pemanfaatan', pos: '명사' },
  이용자: { r: 'i-yong-ja', m: 'pengguna', pos: '명사', b: '이용 (guna) + 자 (orang)' },
  관심: { r: 'gwan-sim', m: 'minat / perhatian', pos: '명사' },
  변화: { r: 'byeon-hwa', m: 'perubahan', pos: '명사' },
  증가: { r: 'jeung-ga', m: 'peningkatan / pertambahan', pos: '명사' },
  증가하다: { r: 'jeung-ga-ha-da', m: 'meningkat / bertambah', pos: '동사' },
  감소: { r: 'gam-so', m: 'penurunan / pengurangan', pos: '명사' },
  감소하다: { r: 'gam-so-ha-da', m: 'menurun / berkurang', pos: '동사' },
  원인: { r: 'won-in', m: 'penyebab / akar masalah', pos: '명사' },
  영향: { r: 'yeong-hyang', m: 'pengaruh / dampak', pos: '명사' },
  해결: { r: 'hae-gyeol', m: 'penyelesaian / pemecahan', pos: '명사' },
  환경: { r: 'hwan-gyeong', m: 'lingkungan', pos: '명사' },
  참여: { r: 'cham-yeo', m: 'partisipasi', pos: '명사' },
  유지: { r: 'yu-ji', m: 'pemeliharaan / kestabilan', pos: '명사' },
  효과: { r: 'hyo-gwa', m: 'efek / khasiat / hasil nyata', pos: '명사' },
  비교: { r: 'bi-gyo', m: 'perbandingan', pos: '명사' },
  장점: { r: 'jang-jeom', m: 'kelebihan / keunggulan', pos: '명사', b: '長點 ↔ 단점' },
  단점: { r: 'dan-jeom', m: 'kekurangan / kelemahan', pos: '명사', b: '短點 ↔ 장점' },
  조사: { r: 'jo-sa', m: 'survei / investigasi', pos: '명사' },
  전통: { r: 'jeon-tong', m: 'tradisi', pos: '명사' },
  노력: { r: 'no-ryeok', m: 'usaha / upaya', pos: '명사' },
  극복: { r: 'geuk-bok', m: 'mengatasi / menaklukkan', pos: '명사' },
  공유: { r: 'gong-yu', m: 'berbagi (sharing)', pos: '명사' },
  자전거: { r: 'ja-jeon-geo', m: 'sepeda', pos: '명사' },
  대도시: { r: 'dae-do-si', m: 'kota besar / metropolitan', pos: '명사' },
  교통: { r: 'gyo-tong', m: 'lalu lintas / transportasi', pos: '명사' },
  혼잡: { r: 'hon-jap', m: 'kemacetan / kepadatan', pos: '명사' },
  대기: { r: 'dae-gi', m: 'udara / atmosfer', pos: '명사' },
  개선: { r: 'gae-seon', m: 'perbaikan / peningkatan kualitas', pos: '명사' },
  긍정적인: { r: 'geung-jeong-jeo-gin', m: 'yang positif', pos: '관형사/형용사' },
  부정적인: { r: 'bu-jeong-jeo-gin', m: 'yang negatif', pos: '관형사/형용사' },
  그러나: { r: 'geu-reo-na', m: 'namun / tetapi', pos: '접속사 (Konjungsi)' },
  하지만: { r: 'ha-ji-man', m: 'tetapi / akan tetapi', pos: '접속사' },
  따라서: { r: 'tta-ra-seo', m: 'oleh karena itu / maka', pos: '접속사' },
  그래서: { r: 'geu-rae-seo', m: 'jadi / oleh sebab itu', pos: '접속사' },
  그런데: { r: 'geu-reon-de', m: 'namun / ngomong-ngomong', pos: '접속사' },
  반면에: { r: 'ban-myeo-ne', m: 'sebaliknya / sedangkan', pos: '접속 표현' },
  덕분에: { r: 'deok-bu-ne', m: 'berkat (hasil positif)', pos: '표현' },
  바람에: { r: 'ba-ra-me', m: 'gara-gara (hasil negatif)', pos: '표현' },
  전용: { r: 'jeon-yong', m: 'khusus untuk', pos: '명사' },
  도로: { r: 'do-ro', m: 'jalan raya', pos: '명사' },
  부족: { r: 'bu-jok', m: 'kekurangan / kurang', pos: '명사' },
  무분별한: { r: 'mu-bun-byeol-han', m: 'sembarangan / tanpa aturan', pos: '형용사' },
  주차: { r: 'ju-cha', m: 'parkir', pos: '명사' },
  문제: { r: 'mun-je', m: 'masalah / persoalan', pos: '명사' },
  전문가: { r: 'jeon-mun-ga', m: 'ahli / pakar', pos: '명사' },
  지속: { r: 'ji-sok', m: 'keberlanjutan', pos: '명사' },
  안전: { r: 'an-jeon', m: 'keselamatan / keamanan', pos: '명사' },
  인프라: { r: 'in-peu-ra', m: 'infrastruktur', pos: '명사' },
  확충: { r: 'hwak-chung', m: 'perluasan / penambahan kapasitas', pos: '명사' },
  시민: { r: 'si-min', m: 'warga kota', pos: '명사' },
  의식: { r: 'ui-sik', m: 'kesadaran', pos: '명사' },
  강조한다: { r: 'gang-jo-han-da', m: 'menekankan', pos: '동사 (한다체)' },
  스마트폰: { r: 'seu-ma-teu-pon', m: 'ponsel pintar', pos: '명사' },
  알림: { r: 'al-lim', m: 'notifikasi / pemberitahuan', pos: '명사' },
  디지털: { r: 'di-ji-teol', m: 'digital', pos: '명사' },
  디톡스: { r: 'di-tok-seu', m: 'detoks / jeda istirahat', pos: '명사' },
  습관: { r: 'seup-gwan', m: 'kebiasaan', pos: '명사' },
  독서: { r: 'dok-seo', m: 'membaca buku', pos: '명사' },
  산책: { r: 'san-chaek', m: 'jalan santai', pos: '명사' },
  취침: { r: 'chwi-chim', m: 'waktu tidur', pos: '명사' },
  수면: { r: 'su-myeon', m: 'tidur', pos: '명사' },
  집중력: { r: 'jip-jung-nyeok', m: 'daya konsentrasi', pos: '명사' },
  정신적: { r: 'jeong-sin-jeok', m: 'mental / psikologis', pos: '명사' },
  여유: { r: 'yeo-yu', m: 'kelonggaran / ketenangan', pos: '명사' },
  회복: { r: 'hoe-bok', m: 'pemulihan', pos: '명사' },
  한옥: { r: 'ha-nok', m: 'rumah tradisional Korea', pos: '명사' },
  온돌: { r: 'on-dol', m: 'sistem pemanas lantai tradisional Korea', pos: '명사' },
  대청마루: { r: 'dae-cheong-ma-ru', m: 'serambi kayu terbuka tradisional Korea', pos: '명사' },
  바닥: { r: 'ba-dak', m: 'lantai / dasar', pos: '명사' },
  열기: { r: 'yeol-gi', m: 'hawa panas', pos: '명사' },
  방출: { r: 'bang-chul', m: 'pelepasan / pemancaran', pos: '명사' },
  연료: { r: 'yeol-lyo', m: 'bahan bakar', pos: '명사' },
  바람: { r: 'ba-ram', m: 'angin', pos: '명사' },
  여름: { r: 'yeo-reum', m: 'musim panas', pos: '명사' },
  겨울: { r: 'gyeo-ul', m: 'musim dingin', pos: '명사' },
  봄: { r: 'bom', m: 'musim semi', pos: '명사' },
  가을: { r: 'ga-eul', m: 'musim gugur', pos: '명사' },
  기후: { r: 'gi-hu', m: 'iklim', pos: '명사' },
  직장인: { r: 'jik-jang-in', m: 'pekerja kantoran / karyawan', pos: '명사' },
  운영: { r: 'un-yeong', m: 'operasional / pengelolaan', pos: '명사' },
  시간: { r: 'si-gan', m: 'waktu / jam', pos: '명사' },
  연장: { r: 'yeon-jang', m: 'perpanjangan', pos: '명사' },
  대출: { r: 'dae-chul', m: 'peminjaman (buku/dana)', pos: '명사' },
  반납: { r: 'ban-nap', m: 'pengembalian', pos: '명사' },
  무료: { r: 'mu-ryo', m: 'gratis / bebas biaya', pos: '명사' },
  도시락: { r: 'do-si-rak', m: 'bekal makan siang', pos: '명사' },
  등산: { r: 'deung-san', m: 'mendaki gunung', pos: '명사' },
  동호회: { r: 'dong-ho-hoe', m: 'klub hobi / komunitas', pos: '명사' },
  연기: { r: 'yeon-gi', m: 'penundaan', pos: '명사' },
  취소: { r: 'chwi-so', m: 'pembatalan', pos: '명사' },
  회의: { r: 'hoe-ui', m: 'rapat / pertemuan', pos: '명사' },
  우체국: { r: 'u-che-guk', m: 'kantor pos', pos: '명사' },
  상자: { r: 'sang-ja', m: 'kotak / kardus', pos: '명사' },
  주소: { r: 'ju-so', m: 'alamat', pos: '명사' },
  전화번호: { r: 'jeon-hwa-beon-ho', m: 'nomor telepon', pos: '명사' },
  미술관: { r: 'mi-sul-gwan', m: 'galeri seni', pos: '명사' },
  우산: { r: 'u-san', m: 'payung', pos: '명사' },
  편의점: { r: 'pyeon-ui-jeom', m: 'minimarket (24 jam)', pos: '명사' },
  야근: { r: 'ya-geun', m: 'kerja lembur malam', pos: '명사' },
  시험: { r: 'si-heom', m: 'ujian', pos: '명사' },
  합격: { r: 'hap-gyeok', m: 'lulus ujian', pos: '명사' },
  위기: { r: 'wi-gi', m: 'krisis', pos: '명사' },
  기술: { r: 'gi-sul', m: 'teknologi / keterampilan', pos: '명사' },
  혁신: { r: 'hyeok-sin', m: 'inovasi', pos: '명사' },
  인공지능: { r: 'in-gong-ji-neung', m: 'kecerdasan buatan (AI)', pos: '명사' },
  친환경: { r: 'chin-hwan-gyeong', m: 'ramah lingkungan', pos: '명사' },
  최근: { r: 'choe-geun', m: 'akhir-akhir ini / baru-baru ini', pos: '명사' },
  꾸준히: { r: 'kku-jun-hi', m: 'secara konsisten / terus-menerus', pos: '부사 (Adverbia)' },
  갑자기: { r: 'gap-ja-gi', m: 'tiba-tiba / mendadak', pos: '부사' },
  먼저: { r: 'meon-jeo', m: 'terlebih dahulu / duluan', pos: '부사' },
  대신: { r: 'dae-sin', m: 'sebagai gantinya', pos: '명사/부사' },
};

const KO_PARTICLE_SUFFIXES = [
  '에서는', '에서도', '에게는', '으로부터', '으로', '에서', '에게', '까지', '부터', '보다', '처럼', '들은', '들이', '들을', '들의',
  '이나', '하고', '과의', '와의', '에도', '에는', '로는', '으로의',
  '은', '는', '이', '가', '을', '를', '의', '에', '로', '와', '과', '도', '만', '들',
  '합니다', '했습니다', '했다', '한다', '하고', '하는', '하여', '합니다', '입니다', '이다', '되는', '된다', '됩니다',
];

function buildExtraMap(
  language: SupportedLanguageId,
  extraEntries?: GlossaryEntry[]
): Map<string, GlossaryEntry> {
  const map = new Map<string, GlossaryEntry>();
  if (!extraEntries) return map;
  for (const e of extraEntries) {
    if (language === 'en') {
      map.set(normalizeEnglishToken(e.term), e);
    } else if (language === 'ar') {
      map.set(normalizeArabicToken(e.term), e);
    } else if (language === 'ko') {
      map.set(normalizeKoreanToken(e.term), e);
    } else {
      map.set(e.term.trim(), e);
    }
  }
  return map;
}

export function lookupGlossaryWord(
  rawToken: string,
  language: SupportedLanguageId,
  extraEntries?: GlossaryEntry[]
): GlossaryEntry | null {
  const trimmed = rawToken.trim();
  if (!trimmed) return null;

  const extraMap = buildExtraMap(language, extraEntries);

  if (language === 'en') {
    const key = normalizeEnglishToken(trimmed);
    if (!key || key.length < 2) return null;
    if (extraMap.has(key)) return extraMap.get(key)!;

    const direct = EN_CORE_DICT[key];
    if (direct) {
      return {
        term: trimmed.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''),
        language: 'en',
        reading: direct.r,
        meaningId: direct.m,
        partOfSpeech: direct.pos,
        rootOrBreakdown: direct.b,
      };
    }

    // Simple morphological fallback (-s, -es, -ed, -ing)
    const stems = [
      key.endsWith('ies') ? `${key.slice(0, -3)}y` : '',
      key.endsWith('es') ? key.slice(0, -2) : '',
      key.endsWith('s') ? key.slice(0, -1) : '',
      key.endsWith('ed') ? key.slice(0, -2) : '',
      key.endsWith('ed') ? `${key.slice(0, -2)}e` : '',
      key.endsWith('ing') ? key.slice(0, -3) : '',
      key.endsWith('ing') ? `${key.slice(0, -3)}e` : '',
    ].filter(Boolean);

    for (const stem of stems) {
      if (extraMap.has(stem)) return extraMap.get(stem)!;
      const hit = EN_CORE_DICT[stem];
      if (hit) {
        return {
          term: trimmed.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''),
          language: 'en',
          reading: hit.r,
          meaningId: hit.m,
          partOfSpeech: hit.pos,
          rootOrBreakdown: hit.b ? `${hit.b} (bentuk dasar: ${stem})` : `Bentuk dasar: ${stem}`,
        };
      }
    }
    return null;
  }

  if (language === 'ar') {
    const norm = normalizeArabicToken(trimmed);
    if (!norm || norm.length < 2) return null;
    if (extraMap.has(norm)) return extraMap.get(norm)!;

    const direct = AR_CORE_DICT[norm];
    if (direct) {
      return {
        term: direct.r ?? trimmed,
        language: 'ar',
        reading: direct.r,
        meaningId: direct.m,
        partOfSpeech: direct.pos,
        rootOrBreakdown: direct.b,
      };
    }

    // Strip common Arabic proclitics (و، ف، ب، ل، ك) + optional ال
    const candidates: string[] = [];
    if (norm.startsWith('ال') && norm.length > 3) {
      candidates.push(norm.slice(2));
    } else {
      candidates.push(`ال${norm}`);
    }
    if (/^[وفبلك]/.test(norm) && norm.length > 3) {
      const stripped = norm.slice(1);
      candidates.push(stripped);
      if (stripped.startsWith('ال') && stripped.length > 3) {
        candidates.push(stripped.slice(2));
      } else {
        candidates.push(`ال${stripped}`);
      }
    }

    for (const c of candidates) {
      if (extraMap.has(c)) return extraMap.get(c)!;
      const hit = AR_CORE_DICT[c];
      if (hit) {
        return {
          term: hit.r ?? trimmed,
          language: 'ar',
          reading: hit.r,
          meaningId: hit.m,
          partOfSpeech: hit.pos,
          rootOrBreakdown: hit.b,
        };
      }
    }
    return null;
  }

  if (language === 'ko') {
    const norm = normalizeKoreanToken(trimmed);
    if (!norm || norm.length < 1) return null;
    if (extraMap.has(norm)) return extraMap.get(norm)!;
    const direct = KO_CORE_DICT[norm];
    if (direct) {
      return {
        term: norm,
        language: 'ko',
        reading: direct.r,
        meaningId: direct.m,
        partOfSpeech: direct.pos,
        rootOrBreakdown: direct.b,
      };
    }

    // Strip common Korean particles & verb endings (-은/는/이/가/을/를/에서/한다/했다/...)
    for (const suf of KO_PARTICLE_SUFFIXES) {
      if (norm.endsWith(suf) && norm.length > suf.length) {
        const stem = norm.slice(0, -suf.length);
        if (extraMap.has(stem)) return extraMap.get(stem)!;
        const hit = KO_CORE_DICT[stem];
        if (hit) {
          return {
            term: norm,
            language: 'ko',
            reading: hit.r,
            meaningId: hit.m,
            partOfSpeech: hit.pos,
            rootOrBreakdown: hit.b
              ? `${hit.b} (${stem} + -${suf})`
              : `Akar: ${stem} + akhiran -${suf}`,
          };
        }
      }
    }
    return null;
  }

  // Japanese direct lookup
  if (extraMap.has(trimmed)) return extraMap.get(trimmed)!;
  const hit = JA_CORE_DICT[trimmed];
  if (hit) {
    return {
      term: trimmed,
      language: 'ja',
      reading: hit.r,
      meaningId: hit.m,
      partOfSpeech: hit.pos,
      rootOrBreakdown: hit.b,
    };
  }
  return null;
}

export interface ClickableToken {
  text: string;
  entry?: GlossaryEntry;
}

/**
 * Splits any passage/dialogue into renderable spans where recognized words or
 * Japanese compounds carry an attached GlossaryEntry for instant tap-to-define.
 */
export function tokenizeClickableText(
  text: string,
  language: SupportedLanguageId,
  extraEntries?: GlossaryEntry[]
): ClickableToken[] {
  if (!text) return [];

  if (language === 'ja') {
    // Longest-first substring matching across JA_CORE_DICT + extraEntries
    const keys = new Set<string>(Object.keys(JA_CORE_DICT));
    const extraMap = new Map<string, GlossaryEntry>();
    if (extraEntries) {
      for (const e of extraEntries) {
        const clean = e.term.trim();
        if (clean.length >= 2) {
          keys.add(clean);
          extraMap.set(clean, e);
        }
      }
    }
    const sortedKeys = Array.from(keys).sort((a, b) => b.length - a.length);
    const tokens: ClickableToken[] = [];
    let buffer = '';
    let i = 0;

    while (i < text.length) {
      let matchedKey: string | null = null;
      for (const k of sortedKeys) {
        if (text.startsWith(k, i)) {
          matchedKey = k;
          break;
        }
      }
      if (matchedKey) {
        if (buffer) {
          tokens.push({ text: buffer });
          buffer = '';
        }
        const entry =
          extraMap.get(matchedKey) ?? lookupGlossaryWord(matchedKey, 'ja', extraEntries) ?? undefined;
        tokens.push({ text: matchedKey, entry });
        i += matchedKey.length;
      } else {
        buffer += text[i];
        i += 1;
      }
    }
    if (buffer) tokens.push({ text: buffer });
    return tokens;
  }

  // Space-delimited languages (English & Arabic)
  const parts = text.split(/(\s+)/);
  return parts.map((part) => {
    if (!part || /^\s+$/.test(part)) return { text: part };
    const entry = lookupGlossaryWord(part, language, extraEntries) ?? undefined;
    return { text: part, entry };
  });
}

/**
 * Builds the curated Pre-Vocab Brief (6–10 high-value words) for a SkillTopicUnit
 * by combining topic signal words with recognized vocabulary from its example & practice passages.
 */
export function getPreVocabForTopic(topic: SkillTopicUnit): GlossaryEntry[] {
  const seen = new Set<string>();
  const results: GlossaryEntry[] = [];

  const pushUnique = (entry: GlossaryEntry) => {
    const normKey =
      topic.language === 'en'
        ? normalizeEnglishToken(entry.term)
        : topic.language === 'ar'
        ? normalizeArabicToken(entry.term)
        : topic.language === 'ko'
        ? normalizeKoreanToken(entry.term)
        : entry.term.trim();
    if (!normKey || seen.has(normKey)) return;
    seen.add(normKey);
    results.push(entry);
  };

  // 1. First pull topic's curated signalWords (always 100% tailored to this exact topic!)
  for (const sw of topic.concept.signalWords) {
    // Split slash/comma variants lightly for display while keeping the core term clean
    const cleanTerm = sw.term.split(/[/(（]/)[0].trim();
    if (cleanTerm.length >= 2) {
      const dictHit = lookupGlossaryWord(cleanTerm, topic.language);
      pushUnique({
        term: sw.term,
        language: topic.language,
        reading: dictHit?.reading,
        meaningId: sw.meaning,
        partOfSpeech: dictHit?.partOfSpeech ?? 'Kata Kunci Topik',
        rootOrBreakdown: dictHit?.rootOrBreakdown,
      });
    }
  }

  // 2. Scan worked example & practice passages/dialogues for dictionary vocabulary
  const corpusParts: string[] = [];
  if (topic.workedExample.stimulusText) corpusParts.push(topic.workedExample.stimulusText);
  if (topic.workedExample.dialogueLines) {
    corpusParts.push(...topic.workedExample.dialogueLines.map((l) => l.text));
  }
  for (const q of topic.practice.questions) {
    if (q.stimulusText) corpusParts.push(q.stimulusText);
    if (q.dialogueLines) corpusParts.push(...q.dialogueLines.map((l) => l.text));
  }

  const corpus = corpusParts.join(' ');
  const tokens = tokenizeClickableText(corpus, topic.language);
  for (const tk of tokens) {
    if (tk.entry) {
      pushUnique(tk.entry);
      if (results.length >= 10) break;
    }
  }

  return results.slice(0, 10);
}

/**
 * Extracts topic-specific GlossaryEntries from signalWords so InteractiveGlossaryText
 * highlights them too.
 */
export function getTopicExtraGlossary(topic: SkillTopicUnit): GlossaryEntry[] {
  const entries: GlossaryEntry[] = [];
  for (const sw of topic.concept.signalWords) {
    const primary = sw.term.split(/[/(（,、]/)[0].trim();
    if (!primary || primary.length < 2) continue;
    entries.push({
      term: primary,
      language: topic.language,
      meaningId: sw.meaning,
      partOfSpeech: 'Kata Kunci Topik',
    });
  }
  return entries;
}

/**
 * Splits a passage into sentence-by-sentence structural chunks + Indonesian meaning
 * for the "Bedah Arti Per Kalimat" drawer/toggle.
 */
export function buildSentenceBreakdown(
  text: string,
  translationId: string | undefined,
  language: SupportedLanguageId,
  extraEntries?: GlossaryEntry[]
): SentenceBreakdownItem[] {
  if (!text.trim()) return [];

  const splitRegex =
    language === 'ja'
      ? /(?<=[。！？])\s*/
      : language === 'ar'
      ? /(?<=[.؟!،\n])\s+/
      : /(?<=[.!?])\s+/;

  const origSentences = text
    .split(splitRegex)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const transSentences = (translationId ?? '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  return origSentences.map((sentence, idx) => {
    const tokens = tokenizeClickableText(sentence, language, extraEntries);
    const keyGlosses: string[] = [];
    const seenTerms = new Set<string>();
    for (const tk of tokens) {
      if (tk.entry && !seenTerms.has(tk.entry.term)) {
        seenTerms.add(tk.entry.term);
        const readingPart =
          tk.entry.reading && tk.entry.reading !== tk.entry.term ? ` (${tk.entry.reading})` : '';
        keyGlosses.push(`${tk.entry.term}${readingPart} = ${tk.entry.meaningId}`);
        if (keyGlosses.length >= 4) break;
      }
    }

    const chunks =
      keyGlosses.length > 0
        ? keyGlosses.join(' · ')
        : language === 'ja'
        ? 'Perhatikan partikel (は/が/を/に/で) & predikat di akhir kalimat.'
        : language === 'ar'
        ? 'Identifikasi Fi’il + Fa’il atau Mubtada + Khabar pada kalimat ini.'
        : language === 'ko'
        ? 'Perhatikan partikel (은/는/이/가/을/를) & predikat/penghubung di akhir kalimat.'
        : 'Identifikasi Subjek utama, Kata Kerja inti, dan kata hubung logika.';

    const mappedTranslation =
      transSentences[idx] ??
      (origSentences.length === 1 && translationId ? translationId : '') ??
      '';

    return {
      original: sentence,
      chunks,
      translationId:
        mappedTranslation ||
        (translationId && idx === 0
          ? translationId
          : 'Klik kata bergaris bawah putus-putus di atas untuk melihat arti detail tiap kata.'),
    };
  });
}
