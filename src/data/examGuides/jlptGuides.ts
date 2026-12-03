import type { ExamGuideBlueprint, ExamLogisticsInfo, ExamStrategyQuizItem } from '../../types/examGuide';

function buildJlptLogistics(level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'): ExamLogisticsInfo {
  const isHigh = level === 'N1' || level === 'N2';
  return {
    deliveryFormats: [
      'Tes resmi berbasis kertas (LJK / lembar jawab komputer) dengan pensil kayu HB/2B dan penghapus bersih.',
      'Seluruh soal berbentuk pilihan ganda (4 opsi, khusus Sokuji Outou Choukai 3 opsi) — tidak ada sesi menulis esai atau wawancara lisan.',
      'Audio Choukai diputar serentak lewat pengeras suara ruangan HANYA 1 kali tanpa pengulangan.',
    ],
    scheduleSummary:
      'Dilaksanakan 2 kali setahun secara serentak di seluruh dunia: Minggu pertama bulan Juli dan Minggu pertama bulan Desember.',
    registrationWindow:
      'Periode Juli: pendaftaran dibuka sekitar awal–akhir April. Periode Desember: pendaftaran dibuka sekitar akhir Agustus–September. Kuota kota besar (Jakarta, Bandung, Surabaya, Yogyakarta, Medan, Bali) sering habis dalam hitungan hari.',
    indonesiaOrganizers: [
      {
        name: 'The Japan Foundation, Jakarta (JF Jakarta)',
        role: 'Penyelenggara nasional resmi JLPT Indonesia',
        portalLabel: 'jlptonline.or.id',
      },
      {
        name: 'Panitia Lokal Wilayah (Jakarta, Bandung, Surabaya, Yogyakarta, Medan, Padang, Makassar, Manado, Denpasar, Malang, Palembang, Semarang)',
        role: 'Pelaksana ruang tes & distribusi sertifikat resmi',
        portalLabel: 'jlptonline.or.id (pilih lokasi kota)',
      },
    ],
    feesIndonesia: [
      {
        item: `Pendaftaran Resmi JLPT ${level} (Indonesia)`,
        priceIdr: isHigh ? 'Rp350.000' : 'Rp250.000',
        note: 'Tarif resmi JLPT Indonesia (belum termasuk biaya admin Virtual Account / QRIS sekitar Rp4.000–Rp10.000; dapat berubah tiap periode).',
      },
      {
        item: 'Pengiriman Sertifikat / Pengambilan',
        priceIdr: 'Rp0 – Rp35.000',
        note: 'Tergantung kebijakan panitia kota (ambil langsung di lokasi atau ekspedisi).',
      },
    ],
    feesGlobal: [
      {
        region: 'Jepang (JEES)',
        price: '¥7.500 (~Rp780.000)',
        note: 'Berlaku sama untuk seluruh level N5–N1 di Jepang.',
      },
      {
        region: 'Amerika Serikat / Eropa / Australia',
        price: 'USD $100 – $110 / EUR €65 – €85',
        note: 'Ditetapkan oleh masing-masing host institution lokal.',
      },
    ],
    testDayRules: [
      'Wajib membawa Kartu Peserta Ujian tercetak (Test Voucher) dan identitas resmi asli berfoto (KTP / Paspor / Kartu Pelajar yang masih berlaku).',
      'Bawa minimal 2 pensil kayu 2B/HB, peraut, penghapus karet bersih, dan jam tangan analog (jam pintar/smartwatch dilarang keras).',
      'Ponsel wajib dimatikan total (bukan mode senyap) dan dimasukkan ke tas sebelum masuk ruang ujian; pelanggaran memicu diskualifikasi (Kartu Merah).',
      'Tidak boleh membuka soal sebelum aba-aba dan wajib langsung meletakkan pensil saat bel berhenti berbunyi.',
    ],
    antiFraudNotice:
      'Pendaftaran JLPT di Indonesia HANYA melalui portal resmi jlptonline.or.id. The Japan Foundation melarang keras jasa joki atau jual-beli soal/sertifikat; sertifikat resmi diverifikasi dengan kode registrasi & nomor seri pusat Jepang.',
    checklistItems: [
      {
        id: `jlpt-${level.toLowerCase()}-c1`,
        phase: 'H-30',
        text: `Daftar akun & amankan kuota lokasi ${level} di jlptonline.or.id segera saat registrasi dibuka.`,
      },
      {
        id: `jlpt-${level.toLowerCase()}-c2`,
        phase: 'H-30',
        text: `Selesaikan minimal 2 paket simulasi utuh ${level} dengan batas waktu ketat dan cek nilai shuten tiap seksi.`,
      },
      {
        id: `jlpt-${level.toLowerCase()}-c3`,
        phase: 'H-7',
        text: 'Unduh & cetak Kartu Peserta Ujian (Test Voucher), lalu cek alamat gedung & estimasi waktu tempuh.',
      },
      {
        id: `jlpt-${level.toLowerCase()}-c4`,
        phase: 'H-7',
        text: 'Latih tempo pengisian bulatan LJK dengan pensil 2B agar tidak kehabisan waktu di 5 menit terakhir.',
      },
      {
        id: `jlpt-${level.toLowerCase()}-c5`,
        phase: 'H-1',
        text: 'Siapkan KTP/Paspor asli, Kartu Peserta, 2 pensil 2B/HB, penghapus, jam tangan analog, dan tidur 7–8 jam.',
      },
      {
        id: `jlpt-${level.toLowerCase()}-c6`,
        phase: 'Hari-H',
        text: 'Tiba di lokasi 45 menit sebelum masuk ruangan; sarapan cukup agar fokus penuh hingga sesi Choukai selesai.',
      },
    ],
  };
}

function buildJlptStrategyQuiz(level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1'): ExamStrategyQuizItem[] {
  const isBasic = level === 'N5' || level === 'N4';
  const passScore =
    level === 'N5' ? 80 : level === 'N4' ? 90 : level === 'N3' ? 95 : level === 'N2' ? 90 : 100;
  return [
    {
      id: `jlpt-${level.toLowerCase()}-sq1`,
      category: 'scoring',
      scenario: isBasic
        ? `Di JLPT ${level}, seorang peserta meraih skor Pengetahuan Bahasa & Membaca 105/120 dan Mendengar 17/60 (Total 122/180, jauh di atas passing score ${passScore}). Apa status kelulusannya?`
        : `Di JLPT ${level}, seorang peserta meraih Pengetahuan Bahasa 50/60, Membaca 48/60, dan Mendengar 18/60 (Total 116/180, melampaui syarat total ${passScore}). Apa status kelulusannya?`,
      choices: [
        'LULUS karena skor totalnya jauh di atas batas kelulusan.',
        'GAGAL karena skor Mendengar di bawah nilai minimal seksi (shuten 19/60).',
        'LULUS BERSYARAT dan cukup mengulang bagian Mendengar saja.',
        'Ditentukan oleh usia dan pengalaman kerja peserta.',
      ],
      correctIndex: 1,
      explanation:
        'JLPT menerapkan aturan ganda mutlak: total skor harus mencapai batas lulus DAN setiap seksi penilaian tidak boleh kurang dari shuten (19/60 untuk Choukai). Gagal di satu seksi berarti gagal keseluruhan.',
    },
    {
      id: `jlpt-${level.toLowerCase()}-sq2`,
      category: 'execution',
      scenario:
        'Saat mengerjakan Soal Bintang ★ (Kumitate / Susun Kalimat), langkah pertama paling akurat dan cepat adalah...',
      choices: [
        'Menebak kata yang paling cocok berdiri sendiri di posisi ★ tanpa menyusun urutan lengkap.',
        'Membaca potongan sebelum dan sesudah garis kosong, kunci pasangan partikel/konjugasi yang pasti berdekatan, lalu susun urutan 1-2-3-4 sebelum memilih posisi ★.',
        'Menerjemahkan keempat pilihan kata ke bahasa Indonesia terlebih dahulu satu per satu.',
        'Melewati semua soal ★ karena bobot nilainya nol.',
      ],
      correctIndex: 1,
      explanation:
        'Kunci emas Soal ★ adalah menemukan "pasangan wajib" (misal kata kerja bentuk-te + pola bantu, atau partikel の + nomina) dan mencocokkan ekor sebelum garis kosong serta kepala sesudah garis kosong.',
    },
    {
      id: `jlpt-${level.toLowerCase()}-sq3`,
      category: 'pacing',
      scenario:
        'Sisa waktu sesi Membaca (Dokkai) tinggal 10 menit, dan masih ada 1 wacana panjang (3 soal) serta 1 soal pencarian informasi brosur/tabel (Jouhou Kensaku, 2 soal). Urutan mana yang paling menguntungkan skor?',
      choices: [
        'Baca wacana panjang pelan-pelan dari kalimat pertama sampai selesai.',
        'Kerjakan soal Pencarian Informasi (Jouhou Kensaku) terlebih dahulu dengan teknik scanning syarat tabel/jadwal, lalu sisanya alokasikan untuk wacana panjang.',
        'Kosongkan soal yang belum sempat dibaca agar tidak terkena pengurangan nilai.',
        'Hapus jawaban sesi sebelumnya untuk mengecek ulang ejaan.',
      ],
      correctIndex: 1,
      explanation:
        'Jouhou Kensaku (brosur/jadwal) tidak perlu dibaca seluruhnya—cukup cek syarat penanya lalu eliminasi tabel dalam 2–3 menit untuk mengamankan 2 poin mudah, dan ingat JLPT TIDAK ada penalti minus sehingga semua nomor wajib terisi.',
    },
    {
      id: `jlpt-${level.toLowerCase()}-sq4`,
      category: 'distractor',
      scenario:
        'Pada Choukai Mondai 1 (Kadai Rikai), pembicara pria berkata: "Kalau begitu saya pesan ruang rapat dulu, eh tunggu—kata manajer kita harus revisi proposal dulu baru pesan ruangan." Apa tindakan yang harus Anda pilih?',
      choices: [
        'Memesan ruang rapat terlebih dahulu karena disebut paling awal.',
        'Merevisi proposal terlebih dahulu — perhatikan kata pembalik ("eh tunggu" / あ、ちょっと待って / でも) yang selalu menandai jawaban sebenarnya.',
        'Menghubungi manajer besok pagi.',
        'Membatalkan rapat karena ada dua perintah berbeda.',
      ],
      correctIndex: 1,
      explanation:
        'Pola jebakan paling klasik Choukai JLPT adalah "penyebutan opsi pertama lalu dibatalkan/diubah". Selalu waspadai kata sinyal pembalik seperti でも、あ、やっぱり、その前に、ところが.',
    },
    {
      id: `jlpt-${level.toLowerCase()}-sq5`,
      category: 'scoring',
      scenario:
        'Waktu sesi tersisa 1 menit dan masih ada 4 nomor pilihan ganda yang belum sempat Anda kerjakan di LJK. Keputusan terbaik adalah...',
      choices: [
        'Biarkan kosong agar sistem IRT tidak memotong skor Anda.',
        'Hitamkan jawaban terdidik pada keempat nomor tersebut karena JLPT tidak menerapkan sistem minus untuk jawaban salah.',
        'Tulis tanda tanya di samping nomor agar pengawas tahu waktu kurang.',
        'Berhenti mengisi dan mulai membaca soal sesi berikutnya.',
      ],
      correctIndex: 1,
      explanation:
        'JLPT tidak memiliki penalti jawaban salah. Membiarkan kosong berarti peluang 0%, sedangkan mengisi dengan eliminasi cepat memberi peluang 25%–50% menambah poin.',
    },
  ];
}

export const JLPT_GUIDES: Record<'jlpt-n5' | 'jlpt-n4' | 'jlpt-n3' | 'jlpt-n2' | 'jlpt-n1', ExamGuideBlueprint> = {
  'jlpt-n5': {
    variantId: 'jlpt-n5',
    language: 'ja',
    title: 'Panduan Lengkap & Strategi Lulus JLPT N5',
    subtitle: 'Level Dasar · ~100 Kanji & ~800 Kosakata · 3 Sesi Resmi (90 Menit)',
    formatVersionLabel: 'Standar Resmi JLPT (Revisi Durasi 2020–Sekarang)',
    totalQuestionsLabel: '~85 soal (3 sesi ujian)',
    totalDurationMinutes: 90,
    officialOverview:
      'JLPT N5 mengukur kemampuan memahami bahasa Jepang dasar yang dipakai dalam situasi sehari-hari: membaca ungkapan Hiragana, Katakana, dan ~100 Kanji dasar, serta menangkap percakapan yang diucapkan perlahan.',
    productiveNote:
      'JLPT resmi tidak menguji sesi menulis esai (Sakubun) maupun berbicara (Kaiwa). Namun Anda tetap dapat berlatih produksi aktif N5–N3 di Studio AI Leksika untuk memperkuat daya ingat.',
    sections: [
      {
        id: 'n5-moji-goi',
        order: 1,
        officialName: 'Seksi 1: Pengetahuan Bahasa (Moji・Goi / Kosakata & Kanji)',
        nativeName: '言語知識（文字・語彙）',
        skillCategories: ['vocab'],
        questionCount: 30,
        questionCountNote: 'Mondai 1 (9–12), Mondai 2 (6–8), Mondai 3 (8–10), Mondai 4 (4–5)',
        durationMinutes: 20,
        idealSecPerQuestion: 36,
        scoringMax: 120,
        sectionPassMin: 38,
        coreStudyTopics: [
          'Penguasaan penuh 46 Hiragana + 46 Katakana (termasuk dakuten, youon, sokuon っ, dan vokal panjang ー).',
          '~100–120 Kanji dasar N5: angka, waktu/hari (月火水木金土日), arah (上下左右), anggota keluarga, sekolah, dan kata kerja inti.',
          '~800 kosakata dasar: kata benda harian, kata sifat-i & sifat-na, kata kerja Kelompok 1/2/3, kata keterangan frekuensi (いつも、ときどき).',
          'Pembedaan bunyi mirip (vokal panjang vs pendek: おばさん vs おばあさん, konsonan ganda: きて vs きって).',
        ],
        keyFormulasOrFrameworks: [
          'Target tempo Moji・Goi N5: maksimal 30–35 detik per nomor agar tersisa 2–3 menit untuk memeriksa LJK.',
          'Jangan membaca terlalu lama di soal Kanji: jika tahu langsung tandai, jika ragu eliminasi vokal panjang/pendek lalu lanjut.',
        ],
        practiceViewTarget: 'kana-vocab',
        practiceViewLabel: 'Buka Modul Kana & Kosakata N5',
        questionTypes: [
          {
            id: 'n5-mg-m1',
            code: 'Mondai 1',
            title: 'Bacaan Kanji (Kanji Yomi)',
            questionCountLabel: '9–12 soal',
            idealSecPerItem: 25,
            whatIsTested: 'Memilih bacaan Hiragana yang tepat untuk kata ber-Kanji yang digarisbawahi.',
            steps: [
              'Fokus pada kata yang digarisbawahi terlebih dahulu; baca kalimat hanya jika butuh konteks bacaan.',
              'Periksa jebakan vokal panjang (う/い), konsonan ganda (っ), dan dakuten (てんてん).',
              'Cocokkan apakah Kanji berdiri sendiri (biasanya Kun\'yomi) atau majemuk (biasanya On\'yomi).',
            ],
            commonTraps: [
              'Tertukar vokal panjang: 先生 (せんせい bukan せんせ), 学校 (がっこう bukan がこう).',
              'Tertukar bacaan angka/hari khusus: 一日 (ついたち vs いちにち), 二十日 (はつか).',
            ],
            workedExample: {
              prompt: 'あした <u>電気</u> を けして ください。',
              choices: ['1. てんき', '2. でんき', '3. てんぎ', '4. でんぎ'],
              correctAnswer: '2. でんき',
              tacticalBreakdown:
                'Konteks "けして (mematikan)" memastikan maknanya listrik (電気 = でんき), bukan cuaca (天気 = てんき). Cek dakuten pada huruf pertama (で) dan tanpa dakuten di huruf akhir (き).',
            },
            drillSectionId: 'moji-goi',
            drillSubTypeId: 'kanji-reading',
          },
          {
            id: 'n5-mg-m2',
            code: 'Mondai 2',
            title: 'Penulisan Kanji / Katakana (Hyouki)',
            questionCountLabel: '6–8 soal',
            idealSecPerItem: 30,
            whatIsTested: 'Memilih bentuk Kanji atau Katakana yang benar dari kata Hiragana yang digarisbawahi.',
            steps: [
              'Pahami arti kata dalam kalimat untuk membedakan homofon (misal あめ = 雨 hujan vs 飴 permen).',
              'Periksa detail goresan Kanji mirip (misal 休 vs 体, 右 vs 左, 午 vs 牛).',
              'Untuk Katakana, bedakan シ vs ツ dan ソ vs ン dengan melihat arah goresan titik.',
            ],
            commonTraps: [
              'Kanji dengan bentuk visual hampir kembar: 待 vs 持, 昼 vs 書, 土 vs 士.',
              'Katakana tertukar urutan huruf atau tanda panjang 「ー」.',
            ],
            workedExample: {
              prompt: 'きのう <u>しろい</u> シャツ を かいました。',
              choices: ['1. 百い', '2. 白い', '3. 自い', '4. 日い'],
              correctAnswer: '2. 白い',
              tacticalBreakdown:
                'Keempat kanji sekilas mirip kotak! 百=seratus, 自=diri sendiri, 日=hari, sedangkan 白 (kotak dengan garis atas kecil) berarti putih.',
            },
            drillSectionId: 'moji-goi',
            drillSubTypeId: 'kanji-writing',
          },
          {
            id: 'n5-mg-m3',
            code: 'Mondai 3 & 4',
            title: 'Konteks Kalimat & Parafrase (Bunmyaku・Iikae)',
            questionCountLabel: '12–15 soal',
            idealSecPerItem: 40,
            whatIsTested: 'Mengisi kata paling alami sesuai konteks (Mondai 3) dan memilih kalimat bermakna sama (Mondai 4).',
            steps: [
              'Cari petunjuk kata kerja/benda pasangan (kolokasi): misalnya 薬 → のみます, 靴 → はきます, 自転車 → のります.',
              'Pada Mondai 4 (Parafrase), fokus pada satu kata inti yang digarisbawahi lalu cari sinonim atau padanan definisinya.',
            ],
            commonTraps: [
              'Kata kerja memakai/mengenakan di bahasa Jepang dibedakan berdasarkan bagian tubuh (きる/はく/かぶる/かける).',
              'Antonim sering diletakkan sebagai pengecoh di Mondai 4.',
            ],
            workedExample: {
              prompt: 'わたしの へや は <u>ひろい</u> です。(Pilih kalimat bermakna paling dekat)',
              choices: [
                '1. わたしの へや は おおきい です。',
                '2. わたしの へや は あたらしい です。',
                '3. わたしの へや は きれい です。',
                '4. わたしの へや は あかるい です。',
              ],
              correctAnswer: '1. わたしの へや は おおきい です。',
              tacticalBreakdown:
                'ひろい (luas) paling dekat maknanya dengan おおきい (besar) dalam konteks ruangan, bukan baru (あたらしい), bersih (きれい), atau terang (あかるい).',
            },
            drillSectionId: 'moji-goi',
            drillSubTypeId: 'context-vocab',
          },
        ],
      },
      {
        id: 'n5-bunpou-dokkai',
        order: 2,
        officialName: 'Seksi 2: Tata Bahasa & Membaca (Bunpou・Dokkai)',
        nativeName: '言語知識（文法）・読解',
        skillCategories: ['grammar', 'reading'],
        questionCount: 31,
        questionCountNote: 'Bunpou ~25 soal (Mondai 1–3) + Dokkai ~6 soal (Mondai 4–6)',
        durationMinutes: 40,
        idealSecPerQuestion: 75,
        scoringMax: 120,
        sectionPassMin: 38,
        coreStudyTopics: [
          'Partikel dasar wajib: は, が, を, に, で, へ, と, から, まで, も, の, よ, ね.',
          'Konjugasi inti N5: bentuk ます, ない, た, て (てください, てもいい, てはいけない, ている), bentuk kamus + ことができる / つもり.',
          'Perbandingan (A は B より..., A と B と どちらが...), pemberi/penerima (あげる/もらう/くれる).',
          'Membaca memo harian, email pendek, jadwal kegiatan, dan pengumuman toko (Tanbun, Chuubun, Jouhou Kensaku).',
        ],
        keyFormulasOrFrameworks: [
          'Pembagian waktu ideal 40 menit: Bunpou Mondai 1–3 maksimal 18 menit → Dokkai Mondai 4–6 penuh 20 menit → Cek LJK 2 menit.',
          'Rumus Soal Bintang ★: Temukan pasangan pasti (mis. きのう + lampau, kata benda + の + kata benda) lalu kunci urutan 1-2-3-4.',
        ],
        practiceViewTarget: 'grammar',
        practiceViewLabel: 'Buka Modul Grammar & Dokkai N5',
        questionTypes: [
          {
            id: 'n5-bd-m1',
            code: 'Bunpou Mondai 1–3',
            title: 'Partikel, Soal Bintang ★ (Kumitate) & Wacana Rumpang',
            questionCountLabel: '~25 soal',
            idealSecPerItem: 42,
            whatIsTested: 'Ketepatan partikel/konjugasi, urutan sintaksis kalimat (★), dan kohesi paragraf.',
            steps: [
              'Di Mondai 1, cek kata kerja di akhir kalimat (mis. いきます pakai に/へ, たべます di tempat pakai で).',
              'Di Mondai 2 (Soal ★), baca ujung kiri & ujung kanan garis kosong, susun seluruh 4 potongan, baru baca isi di bintang ★.',
              'Di Mondai 3 (Wacana), baca kalimat sebelum & sesudah nomor rumpang untuk menangkap kata hubung (そして/でも/だから).',
            ],
            commonTraps: [
              'Tertukar partikel tempat で (aksi terjadi) vs に (keberadaan いる/ある atau tujuan).',
              'Salah memilih opsi karena hanya mencocokkan posisi ★ tanpa mengecek keseluruhan kalimat.',
            ],
            workedExample: {
              prompt: 'きのう ＿＿ ＿＿ ★ ＿＿ いきました。(1. ともだち / 2. えいがかん / 3. と / 4. へ)',
              choices: ['1. ともだち', '2. えいがかん', '3. と', '4. へ'],
              correctAnswer: '2. えいがかん',
              tacticalBreakdown:
                'Pasangan wajib: ともだち + と (bersama teman) dan えいがかん + へ (ke bioskop, sebelum いきました). Urutan: ともだち(1) と(3) えいがかん(2) へ(4) いきました. Posisi ★ adalah slot ke-3 = えいがかん.',
            },
            drillSectionId: 'bunpou-dokkai',
            drillSubTypeId: 'star-order',
          },
          {
            id: 'n5-bd-m4',
            code: 'Dokkai Mondai 4–6',
            title: 'Wacana Pendek, Menengah & Pencarian Info (Jouhou Kensaku)',
            questionCountLabel: '6 soal (4 bacaan)',
            idealSecPerItem: 180,
            whatIsTested: 'Memahami isi memo/email, urutan kejadian, dan mencari data spesifik pada jadwal/brosur.',
            steps: [
              'SELALU baca pertanyaan terlebih dahulu sebelum membaca teks agar tahu kata kunci yang dicari.',
              'Pada Jouhou Kensaku, lingkari syarat penanya (hari, jam, biaya, syarat usia) lalu coret pilihan yang melanggar syarat pada tabel.',
            ],
            commonTraps: [
              'Catatan kaki bertanda ※ di bawah brosur (mis. "※Senin tutup" atau "※Khusus mahasiswa") sering membalikkan jawaban.',
              'Tertukar subjek pengirim vs penerima pada surat/memo.',
            ],
            workedExample: {
              prompt: 'Teks brosur perpustakaan: 開館 9:00–18:00 (※月曜日は休み). Pertanyaan: Kapan mahasiswa bisa meminjam buku?',
              choices: ['Senin jam 10:00', 'Selasa jam 14:00', 'Rabu jam 19:00', 'Minggu jam 08:00'],
              correctAnswer: 'Selasa jam 14:00',
              tacticalBreakdown:
                'Senin gugur karena catatan ※休み; Rabu 19:00 & Minggu 08:00 di luar jam buka 9:00–18:00. Selasa 14:00 memenuhi semua syarat.',
            },
            drillSectionId: 'bunpou-dokkai',
            drillSubTypeId: 'reading-short',
          },
        ],
      },
      {
        id: 'n5-choukai',
        order: 3,
        officialName: 'Seksi 3: Mendengarkan (Choukai)',
        nativeName: '聴解',
        skillCategories: ['listening'],
        questionCount: 24,
        questionCountNote: 'Mondai 1 (7), Mondai 2 (6), Mondai 3 (5), Mondai 4 (6)',
        durationMinutes: 30,
        idealSecPerQuestion: 75,
        scoringMax: 60,
        sectionPassMin: 19,
        coreStudyTopics: [
          'Angka, jam, tanggal, harga, lantai gedung, dan lokasi benda (上・下・前・後ろ・隣).',
          'Urutan aktivitas (～てから, ～まえに, まず, つぎに) pada Kadai Rikai.',
          'Ungkapan sapaan, permintaan maaf, terima kasih, dan respons harian (Mondai 3 Hatsuwahyougen & Mondai 4 Sokuji Outou).',
        ],
        keyFormulasOrFrameworks: [
          'Prinsip Choukai: Pertanyaan disebutkan DUA KALI (sebelum dan sesudah dialog). Fokus dengar SIAPA (おとこのひと/おんなのひと) dan KAPAN (これから/まず).',
          'Mondai 4 (Sokuji Outou) hanya punya 3 pilihan (1, 2, 3) tanpa teks di lembar soal — jangan salah lingkari nomor 4!',
        ],
        practiceViewTarget: 'listening',
        practiceViewLabel: 'Buka Modul Choukai N5',
        questionTypes: [
          {
            id: 'n5-ch-m1',
            code: 'Mondai 1 & 2',
            title: 'Kadai Rikai (Tugas) & Pointo Rikai (Poin Penting)',
            questionCountLabel: '13 soal',
            idealSecPerItem: 80,
            whatIsTested: 'Menangkap tindakan konkret yang akan dilakukan pembicara atau alasan/fakta spesifik.',
            steps: [
              'Saat jeda instruksi, pindai cepat 4 gambar/pilihan di lembar soal untuk memprediksi perbedaan kunci.',
              'Catat singkat simbol (✓ / ✗) di atas gambar saat audio diputar; awasi kata pembalik seperti でも / じゃ.',
            ],
            commonTraps: [
              'Semua 4 opsi biasanya disebut dalam audio! Opsi pertama sering dibatalkan di tengah dialog.',
              'Salah mendengar subjek yang ditanya (pria vs wanita).',
            ],
            workedExample: {
              prompt: 'Pria: "Minum kopi?" Wanita: "Saya biasanya minum kopi, tapi hari ini sedang sakit perut, jadi teh hangat saja."',
              choices: ['1. Kopi panas', '2. Kopi dingin', '3. Teh hangat', '4. Jus jeruk'],
              correctAnswer: '3. Teh hangat',
              tacticalBreakdown:
                'Kata "kopi" disebut dua kali sebagai distraktor, namun penanda alasan "tapi hari ini sakit perut, jadi..." mengunci pilihan 3.',
            },
            drillSectionId: 'choukai',
            drillSubTypeId: 'listening-task',
          },
          {
            id: 'n5-ch-m3',
            code: 'Mondai 3 & 4',
            title: 'Hatsuwahyougen (Ungkapan Gambar) & Sokuji Outou (Respons Cepat)',
            questionCountLabel: '11 soal',
            idealSecPerItem: 50,
            whatIsTested: 'Memilih ungkapan alami sesuai ilustrasi panah (Mondai 3) dan respons cepat 1 kalimat (Mondai 4).',
            steps: [
              'Di Mondai 3, pastikan siapa yang ditunjuk panah (pembicara) dan apa tujuannya (meminta, menawarkan, menyapa).',
              'Di Mondai 4, tangkap kata tanya (だれ/どこ/いつ/いくら/どう) atau nada ajakan (～ませんか) pada kalimat pertama.',
            ],
            commonTraps: [
              'Di Mondai 4, opsi pengecoh sering mengulang kata yang sama persis dari pertanyaan tetapi tidak nyambung secara makna.',
            ],
            workedExample: {
              prompt: 'Audio: 「すみません、ちょっと ペン を かして くれませんか。」',
              choices: ['1. いいえ、ペン です。', '2. はい、どうぞ。', '3. どういたしまして。'],
              correctAnswer: '2. はい、どうぞ。',
              tacticalBreakdown:
                'Kalimat meminta izin meminjam pulpen (～かしてくれませんか) dijawab sopan saat menyerahkan barang dengan 「はい、どうぞ」.',
            },
            drillSectionId: 'choukai',
            drillSubTypeId: 'listening-quick',
          },
        ],
      },
    ],
    scoring: {
      mode: 'jlpt-irt-180',
      scaleLabel: 'Skala IRT 0–180 (Lulus ≥ 80)',
      passingRuleSummary:
        'Wajib Total ≥ 80/180 DAN Pengetahuan Bahasa + Membaca ≥ 38/120 DAN Mendengar ≥ 19/60.',
      totalPassMin: 80,
      totalMax: 180,
      noWrongPenalty: true,
      mechanismBullets: [
        'Skor dihitung dengan Item Response Theory (IRT / Scaled Score), bukan sekadar jumlah benar dikali bobot tetap.',
        'Pada N5, Moji-Goi, Bunpou, dan Dokkai digabung menjadi 1 kategori nilai (0–120, minimal 38), sementara Choukai dinilai terpisah (0–60, minimal 19).',
        'Tidak ada pengurangan nilai untuk jawaban salah — pastikan 100% bulatan LJK terisi sebelum waktu berakhir.',
      ],
      benchmarks: [
        { scoreRange: '80 – 109', label: 'Lulus Standar N5', usage: 'Syarat dasar visa sekolah bahasa / pelatihan magang awal.' },
        { scoreRange: '110 – 149', label: 'Lulus Kuat N5', usage: 'Fondasi sangat siap naik ke kurikulum JLPT N4 dalam 3–4 bulan.' },
        { scoreRange: '150 – 180', label: 'Penguasaan Istimewa', usage: 'Kosakata, struktur dasar, dan pendengaran N5 telah otomatis.' },
      ],
      calculatorSections: [
        { id: 'lang-read', label: 'Pengetahuan Bahasa & Membaca (Moji-Goi + Bunpou + Dokkai)', maxRaw: 61, maxScaled: 120, minPassScaled: 38, unitLabel: 'soal benar' },
        { id: 'listening', label: 'Mendengarkan (Choukai)', maxRaw: 24, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
      ],
    },
    strategyQuiz: buildJlptStrategyQuiz('N5'),
    logistics: buildJlptLogistics('N5'),
  },

  'jlpt-n4': {
    variantId: 'jlpt-n4',
    language: 'ja',
    title: 'Panduan Lengkap & Strategi Lulus JLPT N4',
    subtitle: 'Dasar-Menengah · ~300 Kanji & ~1.500 Kosakata · 3 Sesi Resmi (115 Menit)',
    formatVersionLabel: 'Standar Resmi JLPT (Revisi Durasi 2020–Sekarang)',
    totalQuestionsLabel: '~95 soal (3 sesi ujian)',
    totalDurationMinutes: 115,
    officialOverview:
      'JLPT N4 menguji pemahaman bahasa Jepang dasar tingkat lanjut (~300 Kanji, ~1.500 kosakata) — menjadi syarat utama program Tokutei Ginou (SSW) dan fondasi menuju level menengah N3.',
    productiveNote:
      'JLPT resmi tidak menguji Writing/Speaking, namun latihan wawancara Tokutei Ginou / Kaiwa tersedia di Studio AI Leksika.',
    sections: [
      {
        id: 'n4-moji-goi',
        order: 1,
        officialName: 'Seksi 1: Pengetahuan Bahasa (Moji・Goi)',
        nativeName: '言語知識（文字・語彙）',
        skillCategories: ['vocab'],
        questionCount: 35,
        questionCountNote: 'Mondai 1–5 (Baca Kanji, Tulis Kanji, Konteks, Parafrase, Penggunaan/Youhou)',
        durationMinutes: 25,
        idealSecPerQuestion: 40,
        scoringMax: 120,
        sectionPassMin: 38,
        coreStudyTopics: [
          '~300 Kanji N4 termasuk pasangan transitif–intransitif (開ける/開く, 閉める/閉まる, 止める/止まる).',
          '~1.500 kosakata sehari-hari, transportasi, kesehatan, pekerjaan paruh waktu, dan ungkapan sopan dasar.',
          'Mondai 5 (Youhou / Ketepatan Pemakaian Kata): mulai diujikan penuh sejak N4!',
        ],
        keyFormulasOrFrameworks: [
          'Mondai 1–2 harus selesai dalam 8 menit agar Mondai 5 (Youhou, baca 4 kalimat lengkap per soal) punya cukup waktu.',
          'Pada kata kerja transitif/intransitif, cek partikel を (transitif) vs が (intransitif).',
        ],
        practiceViewTarget: 'kana-vocab',
        practiceViewLabel: 'Buka Modul Kosakata & Kanji N4',
        questionTypes: [
          {
            id: 'n4-mg-m1',
            code: 'Mondai 1–4',
            title: 'Kanji Yomi, Hyouki, Konteks & Parafrase',
            questionCountLabel: '30 soal',
            idealSecPerItem: 34,
            whatIsTested: 'Penguasaan bacaan/tulisan 300 Kanji N4, kolokasi konteks, dan sinonim kalimat.',
            steps: [
              'Bedakan bacaan khusus (Jukujikun) seperti 今日 (きょう), 大人 (おとな), 上手 (じょうず).',
              'Cek akhiran okurigana (misal 走る はしる vs 起きる おきる) untuk menyingkirkan opsi keliru cepat.',
            ],
            commonTraps: [
              'Kanji majemuk dengan perubahan bunyi rendaku atau sokuon (misal 出発 しゅっぱつ, 計画 けいかく).',
            ],
            workedExample: {
              prompt: 'あした <u>会議</u> が あります。',
              choices: ['1. かいき', '2. かいぎ', '3. がいき', '4. がいぎ'],
              correctAnswer: '2. かいぎ',
              tacticalBreakdown:
                '会 = かい (tanpa dakuten), 議 = ぎ (dengan dakuten) → かいぎ (rapat).',
            },
            drillSectionId: 'moji-goi',
            drillSubTypeId: 'kanji-reading',
          },
          {
            id: 'n4-mg-m5',
            code: 'Mondai 5',
            title: 'Ketepatan Pemakaian Kata (Youhou)',
            questionCountLabel: '5 soal',
            idealSecPerItem: 75,
            whatIsTested: 'Memilih 1 dari 4 kalimat yang memakai kosakata target secara tepat baik secara makna maupun tata bahasa.',
            steps: [
              'Tentukan kelas kata target (kata benda, sifat-na, kerja transitif/intransitif, atau adverbia).',
              'Coret kalimat yang menyalahi kelas kata atau partikel sebelum menganalisis nuansa makna.',
            ],
            commonTraps: [
              'Arti kamus Indonesia terasa masuk akal, tetapi melanggar kolokasi/partikel bahasa Jepang.',
            ],
            workedExample: {
              prompt: 'Kata target: <u>かならず</u> (pasti / tanpa kecuali)',
              choices: [
                '1. きのう かならず 雨 が ふりました。',
                '2. あした かならず 電話 して ください。',
                '3. この ケーキ は かならず おいしい です。',
                '4. かならず へや に だれか います。',
              ],
              correctAnswer: '2. あした かならず 電話 して ください。',
              tacticalBreakdown:
                'かならず dipakai untuk tekad, janji, permintaan, atau kebiasaan pasti (masa depan/umum), bukan untuk kejadian lampau tunggal (1) atau dugaan (4).',
            },
            drillSectionId: 'moji-goi',
            drillSubTypeId: 'word-usage',
          },
        ],
      },
      {
        id: 'n4-bunpou-dokkai',
        order: 2,
        officialName: 'Seksi 2: Tata Bahasa & Membaca (Bunpou・Dokkai)',
        nativeName: '言語知識（文法）・読解',
        skillCategories: ['grammar', 'reading'],
        questionCount: 32,
        questionCountNote: 'Bunpou ~24 soal + Dokkai ~8 soal',
        durationMinutes: 55,
        idealSecPerQuestion: 100,
        scoringMax: 120,
        sectionPassMin: 38,
        coreStudyTopics: [
          'Bentuk Potensial (～られる/～える), Pasif (～られる), Kausatif (～させる), dan Kondisional (と・ば・たら・なら).',
          'Keigo dasar: Sonkeigo (お～になる, いらっしゃる) vs Kenjougo (お～する, まいる, いただく).',
          'Pola dugaan & sumber info: ～そうだ (kelihatan vs katanya), ～ようだ, ～らしい, ～かもしれない, ～はずだ.',
          'Dokkai N4: bacaan pendek (4 teks), menengah (1 teks), dan pencarian info jadwal/pengumuman (1 teks).',
        ],
        keyFormulasOrFrameworks: [
          'Anggaran 55 menit: Bunpou Mondai 1–3 selesai dalam 22 menit → Dokkai 30 menit → Cek LJK 3 menit.',
          'Hafal pembeda Keigo: Subjek = Orang lain yang dihormati → Sonkeigo; Subjek = Saya/keluarga saya → Kenjougo.',
        ],
        practiceViewTarget: 'grammar',
        practiceViewLabel: 'Buka Modul Grammar & Dokkai N4',
        questionTypes: [
          {
            id: 'n4-bd-gram',
            code: 'Bunpou Mondai 1–3',
            title: 'Pola N4, Soal Bintang ★ & Tata Bahasa Wacana',
            questionCountLabel: '~24 soal',
            idealSecPerItem: 52,
            whatIsTested: 'Ketepatan konjugasi pasif/kausatif/kondisional, Keigo dasar, susun kalimat ★, dan alur paragraf.',
            steps: [
              'Identifikasi subjek kalimat terlebih dahulu untuk menentukan aktif/pasif dan Sonkeigo/Kenjougo.',
              'Pada Bunshou no Bunpou (Mondai 3), perhatikan rujukan kata tunjuk (これ/それ/その) dan penghubung antarparagraf.',
            ],
            commonTraps: [
              'Tertukar そうだ (kelihatan — sambung stem ます/sifat tanpa い) vs そうだ (katanya — sambung bentuk biasa).',
            ],
            workedExample: {
              prompt: '天気予報 に よると、あした は 雪 が 降る ＿＿ です。',
              choices: ['1. よう', '2. そう', '3. みたい', '4. はず'],
              correctAnswer: '2. そう',
              tacticalBreakdown:
                'Penanda sumber berita 「～によると (menurut prakiraan cuaca)」 berpasangan baku dengan 「bentuk biasa + そうだ (katanya)」.',
            },
            drillSectionId: 'bunpou-dokkai',
            drillSubTypeId: 'grammar-choice',
          },
          {
            id: 'n4-bd-read',
            code: 'Dokkai Mondai 4–6',
            title: 'Tanbun, Chuubun & Jouhou Kensaku N4',
            questionCountLabel: '8 soal',
            idealSecPerItem: 210,
            whatIsTested: 'Menangkap alasan penulis, inti email/pengumuman, dan detail syarat pada brosur.',
            steps: [
              'Baca pertanyaan dulu lalu temukan kalimat yang berisi kata kunci pertanyaan.',
              'Perhatikan kalimat setelah しかし / でも / けれども karena opini inti penulis hampir selalu ada di sana.',
            ],
            commonTraps: [
              'Opsi yang menggunakan kata persis dari teks tetapi membalikkan makna sebab-akibat atau meniadakan kata negatif di akhir kalimat.',
            ],
            workedExample: {
              prompt: 'Teks: 「最初は漢字が難しかったが、毎日少しずつ覚えたら楽しくなった。」 Pertanyaan: Bagaimana perasaan penulis sekarang?',
              choices: ['Masih merasa sulit', 'Menjadi menyenangkan setelah berlatih sedikit demi sedikit', 'Berhenti belajar kanji', 'Tidak suka belajar tiap hari'],
              correctAnswer: 'Menjadi menyenangkan setelah berlatih sedikit demi sedikit',
              tacticalBreakdown:
                'Klausa sebelum が adalah kondisi awal (distraktor); kondisi sekarang ada setelah が yaitu 楽しくなった.',
            },
            drillSectionId: 'bunpou-dokkai',
            drillSubTypeId: 'reading-medium',
          },
        ],
      },
      {
        id: 'n4-choukai',
        order: 3,
        officialName: 'Seksi 3: Mendengarkan (Choukai)',
        nativeName: '聴解',
        skillCategories: ['listening'],
        questionCount: 28,
        questionCountNote: 'Mondai 1 (8), Mondai 2 (7), Mondai 3 (5), Mondai 4 (8)',
        durationMinutes: 35,
        idealSecPerQuestion: 75,
        scoringMax: 60,
        sectionPassMin: 19,
        coreStudyTopics: [
          'Kecepatan percakapan sedikit lebih alami dibanding N5 dengan bentuk pendek (ふつうけい) di dialog teman.',
          'Ungkapan pemberian izin, permohonan sopan (～ていただけませんか), dan perubahan jadwal/lokasi.',
        ],
        keyFormulasOrFrameworks: [
          'Tulis inisial singkat (P/W, jam, angka) di pinggir soal — jangan menulis kalimat panjang saat audio berjalan.',
        ],
        practiceViewTarget: 'listening',
        practiceViewLabel: 'Buka Modul Choukai N4',
        questionTypes: [
          {
            id: 'n4-ch-all',
            code: 'Mondai 1–4',
            title: 'Kadai, Pointo, Hatsuwahyougen & Sokuji Outou',
            questionCountLabel: '28 soal',
            idealSecPerItem: 75,
            whatIsTested: 'Memahami tindakan berikutnya, alasan utama, ungkapan situasi sopan, dan respons instan 3 opsi.',
            steps: [
              'Pahami pertanyaan pembuka sebelum dialog dimulai; tandai opsi yang gugur secara langsung saat disebut.',
              'Di Mondai 3–4, bedakan siapa yang memberi/menerima kebaikan (あげる vs くれる vs もらう).',
            ],
            commonTraps: [
              'Penolakan halus khas Jepang (ちょっと…, せっかくですが…) yang tidak memakai kata いいえ secara eksplisit.',
            ],
            workedExample: {
              prompt: 'A: 「今晩、一緒にご飯を食べませんか。」 B: 「すみません、今晩はちょっと…」',
              choices: ['1. B setuju makan bersama', '2. B menolak dengan halus karena ada halangan', '3. B meminta A menunggu sebentar'],
              correctAnswer: '2. B menolak dengan halus karena ada halangan',
              tacticalBreakdown:
                'Ungkapan 「～はちょっと…」 diikuti jeda adalah cara penolakan halus standar dalam bahasa Jepang.',
            },
            drillSectionId: 'choukai',
            drillSubTypeId: 'listening-task',
          },
        ],
      },
    ],
    scoring: {
      mode: 'jlpt-irt-180',
      scaleLabel: 'Skala IRT 0–180 (Lulus ≥ 90)',
      passingRuleSummary:
        'Wajib Total ≥ 90/180 DAN Pengetahuan Bahasa + Membaca ≥ 38/120 DAN Mendengar ≥ 19/60.',
      totalPassMin: 90,
      totalMax: 180,
      noWrongPenalty: true,
      mechanismBullets: [
        'Batas lulus total N4 adalah 90/180 (naik 10 poin dibanding N5), dengan sistem IRT.',
        'Nilai minimal seksi tetap ketat: Gabungan Pengetahuan Bahasa & Membaca minimal 38/120 dan Mendengar minimal 19/60.',
        'Tidak ada pengurangan nilai salah — wajib isi seluruh nomor.',
      ],
      benchmarks: [
        { scoreRange: '90 – 119', label: 'Lulus Standar N4', usage: 'Memenuhi syarat sertifikat bahasa Tokutei Ginou (SSW) Jepang.' },
        { scoreRange: '120 – 149', label: 'Lulus Kuat N4', usage: 'Siap masuk fase transisi menuju JLPT N3.' },
        { scoreRange: '150 – 180', label: 'Sangat Mahir N4', usage: 'Penguasaan dasar menyeluruh tanpa celah.' },
      ],
      calculatorSections: [
        { id: 'lang-read', label: 'Pengetahuan Bahasa & Membaca', maxRaw: 67, maxScaled: 120, minPassScaled: 38, unitLabel: 'soal benar' },
        { id: 'listening', label: 'Mendengarkan (Choukai)', maxRaw: 28, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
      ],
    },
    strategyQuiz: buildJlptStrategyQuiz('N4'),
    logistics: buildJlptLogistics('N4'),
  },

  'jlpt-n3': {
    variantId: 'jlpt-n3',
    language: 'ja',
    title: 'Panduan Lengkap & Strategi Lulus JLPT N3',
    subtitle: 'Level Menengah · ~650 Kanji & ~3.750 Kosakata · 3 Sesi Resmi (140 Menit)',
    formatVersionLabel: 'Standar Resmi JLPT (3 Kategori Nilai Terpisah)',
    totalQuestionsLabel: '~102 soal (3 sesi ujian)',
    totalDurationMinutes: 140,
    officialOverview:
      'JLPT N3 adalah jembatan besar dari dasar ke menengah: teks artikel berita ringkas, percakapan kecepatan alami, serta pemisahan 3 skor seksi terpisah (Pengetahuan Bahasa, Membaca, Mendengar — masing-masing shuten 19/60).',
    productiveNote:
      'Gunakan Studio AI (Sakubun & Kaiwa N3) untuk membiasakan produksi pola N3 agar lebih cepat dikenali saat Dokkai dan Choukai.',
    sections: [
      {
        id: 'n3-moji-goi',
        order: 1,
        officialName: 'Seksi 1: Pengetahuan Bahasa (Moji・Goi)',
        nativeName: '言語知識（文字・語彙）',
        skillCategories: ['vocab'],
        questionCount: 35,
        questionCountNote: 'Mondai 1 (8), Mondai 2 (6), Mondai 3 (11), Mondai 4 (5), Mondai 5 (5)',
        durationMinutes: 30,
        idealSecPerQuestion: 48,
        scoringMax: 60,
        sectionPassMin: 19,
        coreStudyTopics: [
          '~650 Kanji N3 termasuk kata majemuk Kango 2 kanji (経験, 確認, 解決, 参加, 準備).',
          'Kata kerja majemuk (～出す, ～始める, ～続ける, ～直す) dan onomatope (はっきり, びっくり, しっかり).',
          'Sinonim & nuansa konteks (Mondai 4–5) untuk kata kerja dan kata sifat abstrak.',
        ],
        keyFormulasOrFrameworks: [
          'Target 30 menit: Mondai 1–2 (7 mnt) → Mondai 3 (9 mnt) → Mondai 4 (5 mnt) → Mondai 5 Youhou (7 mnt) → Cek (2 mnt).',
        ],
        practiceViewTarget: 'kana-vocab',
        practiceViewLabel: 'Buka Modul Kanji & Kosakata N3',
        questionTypes: [
          {
            id: 'n3-mg-m1',
            code: 'Mondai 1–5',
            title: 'Kanji N3, Konteks, Sinonim & Penggunaan (Youhou)',
            questionCountLabel: '35 soal',
            idealSecPerItem: 48,
            whatIsTested: 'Akurasi bacaan Kango, pemilihan kata tepat konteks, parafrase, dan pemakaian kata dalam kalimat.',
            steps: [
              'Di Mondai 1–2, kenali radikal/komponen penyusun Kanji untuk menebak makna & bunyi On\'yomi dengan cepat.',
              'Di Mondai 5 (Youhou), pastikan subjek (manusia vs benda) dan konotasi (positif vs negatif) cocok dengan kata target.',
            ],
            commonTraps: [
              'Homofon 2-kanji N3 (mis. 関心 ketertarikan vs 感心 kagum, 以外 selain vs 意外 tak terduga).',
            ],
            workedExample: {
              prompt: '結果 は <u>いがい</u> だった。 (Makna: Hasilnya di luar dugaan)',
              choices: ['1. 以外', '2. 意外', '3. 異外', '4. 違外'],
              correctAnswer: '2. 意外',
              tacticalBreakdown:
                '以外 berarti "selain/kecuali", sedangkan 意外 (di luar pikiran 意) berarti "tak terduga".',
            },
            drillSectionId: 'moji-goi',
            drillSubTypeId: 'context-vocab',
          },
        ],
      },
      {
        id: 'n3-bunpou-dokkai',
        order: 2,
        officialName: 'Seksi 2: Tata Bahasa & Membaca (Bunpou・Dokkai)',
        nativeName: '言語知識（文法）・読解',
        skillCategories: ['grammar', 'reading'],
        questionCount: 39,
        questionCountNote: 'Bunpou ~23 soal (Mondai 1–3) + Dokkai ~16 soal (Mondai 4–7)',
        durationMinutes: 70,
        idealSecPerQuestion: 105,
        scoringMax: 60,
        sectionPassMin: 19,
        coreStudyTopics: [
          '~120 pola tata bahasa N3: sebab-akibat (～おかげで/～せいで/～ために), kontras (～わりに/～くせに/～にもかかわらず), konteks (～によって/～について/～に対して), dan perubahan kondisi (～ようになる/～ことにする).',
          'Dokkai N3 memiliki 4 format: Tanbun (4 teks), Chuubun (2 teks), Choubun (1 teks panjang), dan Jouhou Kensaku (brosur).',
        ],
        keyFormulasOrFrameworks: [
          'Aturan emas 70 menit N3: Bunpou MAKSIMAL 20–22 menit! Sisakan 45 menit penuh untuk Dokkai karena skor Dokkai dinilai terpisah (wajib ≥ 19/60).',
          'Kerjakan Jouhou Kensaku (Mondai 7) tepat setelah Bunpou saat otak masih segar untuk mengamankan poin cepat.',
        ],
        practiceViewTarget: 'reading',
        practiceViewLabel: 'Buka Modul Grammar & Dokkai N3',
        questionTypes: [
          {
            id: 'n3-bd-bunpou',
            code: 'Bunpou Mondai 1–3',
            title: 'Pola N3, Soal Bintang ★ & Tata Bahasa Wacana',
            questionCountLabel: '23 soal',
            idealSecPerItem: 52,
            whatIsTested: 'Penggunaan pola tata bahasa N3, urutan sintaksis kompleks (★), dan kohesi teks.',
            steps: [
              'Kenali pasangan konotasi: おかげで (dampak positif) vs せいで (dampak negatif).',
              'Di Soal ★, cari pola tetap seperti ～によって, ～だけでなく～も, atau ～わけにはいかない sebagai jangkar urutan.',
            ],
            commonTraps: [
              'Tertukar sambungan bentuk kata (kata benda + の + pola vs bentuk kamus + pola).',
            ],
            workedExample: {
              prompt: '台風 の ＿＿、電車 が 止まって しまった。',
              choices: ['1. おかげで', '2. せいで', '3. ために', '4. わりに'],
              correctAnswer: '2. せいで',
              tacticalBreakdown:
                'Dampaknya negatif dan ada penyesalan (～てしまった), sehingga 「せいで (gara-gara)」 paling akurat.',
            },
            drillSectionId: 'bunpou-dokkai',
            drillSubTypeId: 'star-order',
          },
          {
            id: 'n3-bd-dokkai',
            code: 'Dokkai Mondai 4–7',
            title: 'Tanbun, Chuubun, Choubun & Jouhou Kensaku',
            questionCountLabel: '16 soal',
            idealSecPerItem: 165,
            whatIsTested: 'Gagasan utama penulis, rujukan kata tunjuk (それ/このような), alasan tersirat, dan pencarian info.',
            steps: [
              'Baca pertanyaan dulu → pindai kalimat yang mengandung garis bawah atau kata kunci → baca 1 kalimat sebelum & sesudahnya.',
              'Cari kalimat kesimpulan penulis: つまり, 要するに, ～のではないか, ～べきだ, ～と思う.',
            ],
            commonTraps: [
              'Opsi terlalu ekstrem (必ず, ぜんぶ, まったく) padahal penulis memakai nada hati-hati (～こともある, ～やすい).',
            ],
            workedExample: {
              prompt: 'Teks: 「便利な道具が増えた。しかし、自分で考える力を失ってはいけない。」 Apa pesan inti penulis?',
              choices: [
                'Semua alat modern harus dilarang',
                'Meski alat praktis bertambah, kita tidak boleh kehilangan daya pikir sendiri',
                'Alat modern membuat manusia lebih pintar',
                'Orang zaman dulu lebih bahagia',
              ],
              correctAnswer: 'Meski alat praktis bertambah, kita tidak boleh kehilangan daya pikir sendiri',
              tacticalBreakdown:
                'Kalimat setelah しかし + pola penegasan ～てはいけない langsung menyatakan pesan utama penulis.',
            },
            drillSectionId: 'bunpou-dokkai',
            drillSubTypeId: 'reading-long',
          },
        ],
      },
      {
        id: 'n3-choukai',
        order: 3,
        officialName: 'Seksi 3: Mendengarkan (Choukai)',
        nativeName: '聴解',
        skillCategories: ['listening'],
        questionCount: 28,
        questionCountNote: 'Mondai 1 (6), Mondai 2 (6), Mondai 3 (3), Mondai 4 (4), Mondai 5 (9)',
        durationMinutes: 40,
        idealSecPerQuestion: 85,
        scoringMax: 60,
        sectionPassMin: 19,
        coreStudyTopics: [
          'Mondai 3 (Gaiyou Rikai / Pemahaman Garis Besar): TIDAK ada teks pertanyaan maupun opsi di kertas soal — wajib dengarkan tema & kesimpulan pembicara.',
          'Kontraksi ucapan sehari-hari: ～ちゃう (～てしまう), ～とく (～ておく), ～なきゃ (～なければ), ～って (～という).',
        ],
        keyFormulasOrFrameworks: [
          'Di Mondai 3 (Gaiyou Rikai), jangan fokus detail kecil; tanyakan ke diri sendiri: "Apa topik utama dan sikap/tujuan pembicara?"',
        ],
        practiceViewTarget: 'listening',
        practiceViewLabel: 'Buka Modul Choukai N3',
        questionTypes: [
          {
            id: 'n3-ch-all',
            code: 'Mondai 1–5',
            title: 'Kadai, Pointo, Gaiyou, Hatsuwahyougen & Sokuji Outou',
            questionCountLabel: '28 soal',
            idealSecPerItem: 85,
            whatIsTested: 'Pemahaman tugas, detail, inti monolog/dialog tanpa teks (Mondai 3), ungkapan, dan respons cepat.',
            steps: [
              'Biasakan mengenali bentuk kasual kontrak (～てる, ～じゃん, ～とく) agar tidak tertinggal kecepatan audio.',
              'Pada Mondai 3, dengarkan pertanyaan di AKHIR audio karena sering menanyakan "Apa yang paling ingin disampaikan pembicara?"',
            ],
            commonTraps: [
              'Mengira contoh ilustratif di tengah monolog sebagai ide utama.',
            ],
            workedExample: {
              prompt: 'Audio Sokuji Outou: 「あ、資料コピーしといたよ。」',
              choices: ['1. あ、ありがとう。助かったよ。', '2. うん、これからコピーするよ。', '3. 資料はそこにあるよ。'],
              correctAnswer: '1. あ、ありがとう。助かったよ。',
              tacticalBreakdown:
                'しといた = しておいた (sudah saya fotokopikan sebelumnya untukmu) → respons alami adalah berterima kasih 「ありがとう、助かったよ」.',
            },
            drillSectionId: 'choukai',
            drillSubTypeId: 'listening-gist',
          },
        ],
      },
    ],
    scoring: {
      mode: 'jlpt-irt-180',
      scaleLabel: 'Skala IRT 0–180 (Lulus ≥ 95)',
      passingRuleSummary:
        'Wajib Total ≥ 95/180 DAN Pengetahuan Bahasa ≥ 19/60 DAN Membaca ≥ 19/60 DAN Mendengar ≥ 19/60.',
      totalPassMin: 95,
      totalMax: 180,
      noWrongPenalty: true,
      mechanismBullets: [
        'Mulai level N3, skor dibagi menjadi 3 kategori terpisah (masing-masing 0–60, minimal 19).',
        'Total kelulusan N3 adalah 95/180 (sedikit lebih tinggi dari N2 karena skala kurva IRT).',
        'Sering kali peserta gagal di Dokkai (< 19/60) karena terlalu lama di bagian Bunpou.',
      ],
      benchmarks: [
        { scoreRange: '95 – 124', label: 'Lulus Standar N3', usage: 'Syarat kerja teknis di Jepang, magang profesional, dan studi sarjana tertentu.' },
        { scoreRange: '125 – 154', label: 'Lulus Kuat N3', usage: 'Komunikasi kerja harian solid dan siap masuk kurikulum N2.' },
        { scoreRange: '155 – 180', label: 'Penguasaan Istimewa', usage: 'Siap langsung berakselerasi ke JLPT N2.' },
      ],
      calculatorSections: [
        { id: 'lang', label: 'Pengetahuan Bahasa (Moji-Goi + Bunpou)', maxRaw: 58, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
        { id: 'read', label: 'Membaca (Dokkai)', maxRaw: 16, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
        { id: 'listen', label: 'Mendengarkan (Choukai)', maxRaw: 28, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
      ],
    },
    strategyQuiz: buildJlptStrategyQuiz('N3'),
    logistics: buildJlptLogistics('N3'),
  },

  'jlpt-n2': {
    variantId: 'jlpt-n2',
    language: 'ja',
    title: 'Panduan Lengkap & Strategi Lulus JLPT N2',
    subtitle: 'Menengah-Atas / Profesional · ~1.000 Kanji & ~6.000 Kosakata · 2 Sesi Besar (155 Menit)',
    formatVersionLabel: 'Standar Resmi JLPT (2 Blok Waktu · 3 Kategori Nilai)',
    totalQuestionsLabel: '~106 soal (2 sesi besar)',
    totalDurationMinutes: 155,
    officialOverview:
      'JLPT N2 adalah standar utama perekrutan kerja perusahaan Jepang, universitas di Jepang, dan beasiswa. Pada N2, Moji-Goi, Bunpou, dan Dokkai digabung dalam SATU blok 105 menit tanpa jeda, menuntut disiplin pacing super ketat.',
    productiveNote:
      'Latih juga Sakubun & Kaiwa Bisnis (Ho-Ren-So) di Studio AI Leksika untuk menghadapi wawancara kerja perusahaan Jepang yang mensyaratkan N2.',
    sections: [
      {
        id: 'n2-lang-read',
        order: 1,
        officialName: 'Sesi 1: Pengetahuan Bahasa & Membaca (Moji-Goi + Bunpou + Dokkai)',
        nativeName: '言語知識（文字・語彙・文法）・読解',
        skillCategories: ['vocab', 'grammar', 'reading'],
        questionCount: 75,
        questionCountNote: 'Moji-Goi 32 (Mondai 1–6) + Bunpou 22 (Mondai 7–9) + Dokkai 21 (Mondai 10–14)',
        durationMinutes: 105,
        idealSecPerQuestion: 84,
        scoringMax: 120,
        sectionPassMin: 38,
        coreStudyTopics: [
          '~1.000 Kanji & ~6.000 kosakata (termasuk Mondai 3 Gokeisei / Pembentukan Kata: awalan & akhiran seperti 不・無・非・的・化・性・済み).',
          '~160 pola tata bahasa N2 formal tertulis: ～に伴い, ～に応じて, ～にかかわらず, ～ざるを得ない, ～わけにはいかない, ～をもとに.',
          '5 format Dokkai N2: Tanbun (5), Chuubun (9), Tougo Rikai / Perbandingan 2 Teks A vs B (2), Choubun (3), dan Jouhou Kensaku (2).',
        ],
        keyFormulasOrFrameworks: [
          'Pembagian WAJIB 105 menit: Moji-Goi 20 mnt → Bunpou 20 mnt → Dokkai 60 mnt (Jouhou Kensaku dulu 5 mnt, Tanbun 12 mnt, Chuubun 20 mnt, Tougo 10 mnt, Choubun 13 mnt) → Cek LJK 5 mnt.',
          'Jangan habiskan > 45 menit di Moji-Goi + Bunpou, karena Dokkai punya 21 soal bernilai 60 poin penuh!',
        ],
        practiceViewTarget: 'reading',
        practiceViewLabel: 'Buka Modul Grammar & Dokkai N2',
        questionTypes: [
          {
            id: 'n2-mg-gokeisei',
            code: 'Mondai 1–6 (Moji-Goi)',
            title: 'Kanji, Pembentukan Kata (Gokeisei), Konteks, Sinonim & Youhou',
            questionCountLabel: '32 soal',
            idealSecPerItem: 38,
            whatIsTested: 'Penguasaan 1.000 Kanji, afiks pembentukan kata (Mondai 3), dan nuansa Kango formal.',
            steps: [
              'Pada Mondai 3 (Gokeisei), ingat fungsi afiks: 済(ず)み=sudah selesai, 制=sistem, 的=bersifat, 上=dari sudut pandang.',
              'Jangan berhenti lama pada 1 soal Kanji sulit — beri tanda dan segera maju agar jadwal Dokkai aman.',
            ],
            commonTraps: [
              'Tertukar awalan negatif 不・無・非・未 (mis. 未完成 belum selesai vs 不可能 mustahil vs 非常 luar biasa).',
            ],
            workedExample: {
              prompt: 'このチケットは 使用（　） なので、もう使えません。',
              choices: ['1. 済み', '2. 向け', '3. 勝ち', '4. 込み'],
              correctAnswer: '1. 済み',
              tacticalBreakdown:
                '使用済み (sudah terpakai) cocok dengan alasan "tidak bisa dipakai lagi". 向け=ditujukan untuk, 込み=termasuk.',
            },
            drillSectionId: 'lang-read',
            drillSubTypeId: 'word-formation',
          },
          {
            id: 'n2-dokkai-tougo',
            code: 'Mondai 7–14 (Bunpou & Dokkai)',
            title: 'Bunpou N2, Tougo Rikai (2 Teks A & B) & Choubun',
            questionCountLabel: '43 soal',
            idealSecPerItem: 110,
            whatIsTested: 'Pola N2 formal, membandingkan sikap dua penulis (A vs B), serta analisis esai panjang.',
            steps: [
              'Pada Tougo Rikai (A & B), buat tabel mini di pinggir kertas: [Topik] | Sikap A (+/-) | Sikap B (+/-) | Titik Sepakat vs Berbeda.',
              'Perhatikan penanda opini penulis di akhir paragraf (～と言えよう, ～にほかならない, ～のではないか).',
            ],
            commonTraps: [
              'Opsi yang benar untuk Teks A tetapi salah untuk Teks B saat pertanyaan meminta persamaan KEDUANYA.',
            ],
            workedExample: {
              prompt: 'Teks A setuju kerja jarak jauh demi efisiensi, Teks B setuju kerja jarak jauh namun khawatir kolaborasi menurun. Apa persamaan A dan B?',
              choices: [
                'Keduanya menolak kerja jarak jauh',
                'Keduanya mengakui kerja jarak jauh memiliki nilai manfaat',
                'Keduanya fokus pada masalah biaya transportasi',
                'Keduanya menyarankan kantor ditutup permanen',
              ],
              correctAnswer: 'Keduanya mengakui kerja jarak jauh memiliki nilai manfaat',
              tacticalBreakdown:
                'Meski B memberi catatan risiko, baik A maupun B menyetujui manfaat dasar kerja jarak jauh.',
            },
            drillSectionId: 'lang-read',
            drillSubTypeId: 'reading-comparison',
          },
        ],
      },
      {
        id: 'n2-choukai',
        order: 2,
        officialName: 'Sesi 2: Mendengarkan (Choukai)',
        nativeName: '聴解',
        skillCategories: ['listening'],
        questionCount: 31,
        questionCountNote: 'Mondai 1 (5), Mondai 2 (6), Mondai 3 (5), Mondai 4 (11), Mondai 5 (4)',
        durationMinutes: 50,
        idealSecPerQuestion: 95,
        scoringMax: 60,
        sectionPassMin: 19,
        coreStudyTopics: [
          'Keigo dunia kerja, diskusi rapat, wawancara radio, dan kuliah umum berkecepatan normal.',
          'Mondai 5 (Tougo Rikai): dialog panjang 3 pembicara atau presentasi 4 opsi barang/kursus lalu menentukan pilihan akhir tiap pembicara.',
        ],
        keyFormulasOrFrameworks: [
          'Di Mondai 5 (Tougo Rikai), siapkan matriks catatan 4 kolom [1 | 2 | 3 | 4] sebelum audio dimulai; catat harga/kelebihan/kekurangan lalu cek syarat akhir pembicara.',
        ],
        practiceViewTarget: 'listening',
        practiceViewLabel: 'Buka Modul Choukai N2',
        questionTypes: [
          {
            id: 'n2-ch-tougo',
            code: 'Mondai 1–5',
            title: 'Kadai, Pointo, Gaiyou, Sokuji Outou & Tougo Rikai',
            questionCountLabel: '31 soal',
            idealSecPerItem: 95,
            whatIsTested: 'Pengambilan keputusan dari banyak syarat (Mondai 5), Keigo bisnis (Mondai 4), dan ide utama (Mondai 3).',
            steps: [
              'Pada Mondai 4 (11 soal Sokuji Outou), jaga konsentrasi penuh karena jeda antar soal sangat singkat (~4 detik).',
              'Pada Mondai 5 nomor akhir (2 pertanyaan dari 1 audio), pastikan menandai keputusan PRIA dan WANITA secara terpisah.',
            ],
            commonTraps: [
              'Salah menukar pilihan pembicara pria dan wanita pada soal terakhir Mondai 5.',
            ],
            workedExample: {
              prompt: 'Pria butuh kursus malam + murah (Opsi 2). Wanita butuh akhir pekan + online (Opsi 4).',
              choices: ['Pria: 2, Wanita: 4', 'Pria: 4, Wanita: 2', 'Keduanya: 1', 'Keduanya: 3'],
              correctAnswer: 'Pria: 2, Wanita: 4',
              tacticalBreakdown:
                'Mencatat syarat per pembicara dalam kolom 1-2-3-4 mencegah lupa saat audio sepanjang 2 menit berakhir.',
            },
            drillSectionId: 'choukai',
            drillSubTypeId: 'listening-integrated',
          },
        ],
      },
    ],
    scoring: {
      mode: 'jlpt-irt-180',
      scaleLabel: 'Skala IRT 0–180 (Lulus ≥ 90)',
      passingRuleSummary:
        'Wajib Total ≥ 90/180 DAN Pengetahuan Bahasa ≥ 19/60 DAN Membaca ≥ 19/60 DAN Mendengar ≥ 19/60.',
      totalPassMin: 90,
      totalMax: 180,
      noWrongPenalty: true,
      mechanismBullets: [
        'Meski Moji-Goi, Bunpou, dan Dokkai dikerjakan dalam 1 sesi 105 menit, laporan skor tetap memisahkan Pengetahuan Bahasa (0–60) dan Membaca (0–60).',
        'Batas lulus total 90/180 dengan shuten 19/60 di masing-masing dari 3 kategori.',
      ],
      benchmarks: [
        { scoreRange: '90 – 119', label: 'Lulus Standar N2', usage: 'Memenuhi syarat minimal kerja profesional & universitas Jepang.' },
        { scoreRange: '120 – 149', label: 'N2 Kompetitif', usage: 'Sangat dicari perusahaan Jepang & siap melangkah ke N1.' },
        { scoreRange: '150 – 180', label: 'N2 Superior', usage: 'Kesiapan akademik dan bisnis setingkat profesional.' },
      ],
      calculatorSections: [
        { id: 'lang', label: 'Pengetahuan Bahasa (Moji-Goi + Bunpou)', maxRaw: 54, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
        { id: 'read', label: 'Membaca (Dokkai)', maxRaw: 21, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
        { id: 'listen', label: 'Mendengarkan (Choukai)', maxRaw: 31, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
      ],
    },
    strategyQuiz: buildJlptStrategyQuiz('N2'),
    logistics: buildJlptLogistics('N2'),
  },

  'jlpt-n1': {
    variantId: 'jlpt-n1',
    language: 'ja',
    title: 'Panduan Lengkap & Strategi Lulus JLPT N1',
    subtitle: 'Level Mahir · ~2.000+ Kanji & ~10.000 Kosakata · 2 Sesi Besar (165 Menit)',
    formatVersionLabel: 'Standar Resmi JLPT (Revisi Choukai N1 55 Menit)',
    totalQuestionsLabel: '~105 soal (2 sesi besar)',
    totalDurationMinutes: 165,
    officialOverview:
      'JLPT N1 adalah tingkat tertinggi yang menguji pemahaman tajuk rencana surat kabar, kritik sastra/filsafat, nuansa tata bahasa klasik-modern, dan diskusi/kuliah akademik berkecepatan penuh.',
    productiveNote:
      'Untuk melatih ketajaman retorika dan analisis N1, kombinasikan latihan Dokkai dengan penulisan esai opini di Studio AI.',
    sections: [
      {
        id: 'n1-lang-read',
        order: 1,
        officialName: 'Sesi 1: Pengetahuan Bahasa & Membaca (Moji-Goi + Bunpou + Dokkai)',
        nativeName: '言語知識（文字・語彙・文法）・読解',
        skillCategories: ['vocab', 'grammar', 'reading'],
        questionCount: 70,
        questionCountNote: 'Moji-Goi 25 (Mondai 1–4) + Bunpou 20 (Mondai 5–7) + Dokkai 25 (Mondai 8–13)',
        durationMinutes: 110,
        idealSecPerQuestion: 94,
        scoringMax: 120,
        sectionPassMin: 38,
        coreStudyTopics: [
          '~2.000+ Joyo Kanji dan kosakata abstrak/sastra/hukum/ekonomi (Kango langka, Wago bernuansa halus, Yojijukugo).',
          '~180 pola tata bahasa N1 tertulis/formal (～にあたって, ～を余儀なくされる, ～いかんによらず, ～ものなら, ～ともなると, ～ずにはおかない).',
          '6 format Dokkai N1: Tanbun (4), Chuubun (9), Choubun Opini (4), Tougo Rikai 2 Teks (2), Choubun Esai Filosofis/Ilmiah (4), dan Jouhou Kensaku (2).',
        ],
        keyFormulasOrFrameworks: [
          'Pembagian WAJIB 110 menit N1: Moji-Goi 15 mnt → Bunpou 18 mnt → Dokkai 72 mnt (6 format bacaan penuh!) → Cek LJK 5 mnt.',
          'Pada Dokkai N1, hindari terjemahan kata demi kata; petakan struktur argumen: [Anggapan Umum 一般論] → [Sanggahan Penulis しかし] → [Tesis Penulis つまり].',
        ],
        practiceViewTarget: 'reading',
        practiceViewLabel: 'Buka Modul Dokkai & Grammar N1',
        questionTypes: [
          {
            id: 'n1-mg-bunpou',
            code: 'Mondai 1–7 (Moji-Goi & Bunpou)',
            title: 'Kanji Abstrak, Youhou N1, Pola N1 & Soal Bintang ★',
            questionCountLabel: '45 soal',
            idealSecPerItem: 44,
            whatIsTested: 'Presisi makna kata bernuansa halus dan penguasaan sintaksis formal tingkat mahir.',
            steps: [
              'Selesaikan Mondai 1–4 maksimal dalam 15 menit; jangan terpaku jika bertemu 1 Kanji asing — gunakan radikal + konteks.',
              'Pada Bunpou N1, perhatikan pasangan akhir kalimat wajib (misal いくら～たところで selalu diikuti hasil negatif/sia-sia).',
            ],
            commonTraps: [
              'Kata kerja mirip secara terjemahan Indonesia namun berbeda kolokasi objek (misal 施す vs 講じる vs 遂げる).',
            ],
            workedExample: {
              prompt: 'どんなに 反対 された ＿＿、この計画 は 変更 できない。',
              choices: ['1. ところで', '2. からには', '3. だけに', '4. ばかりに'],
              correctAnswer: '1. ところで',
              tacticalBreakdown:
                'Pasangan 「どんなに～たところで + kalimat negatif (tidak bisa diubah)」 bermakna "seberapa pun ditentang, tetap percuma/tidak berubah".',
            },
            drillSectionId: 'lang-read',
            drillSubTypeId: 'grammar-choice',
          },
          {
            id: 'n1-dokkai',
            code: 'Mondai 8–13 (Dokkai N1)',
            title: 'Esai Kritis, Perbandingan 2 Teks & Analisis Abstrak',
            questionCountLabel: '25 soal',
            idealSecPerItem: 170,
            whatIsTested: 'Menangkap metafora, sikap kritis implisit penulis, dan perbandingan argumen dua artikel.',
            steps: [
              'Tandai kata pembalik argumen (ところが, むしろ, とはいえ, 一方で) dan kata penegas (だからこそ, 肝心なのは).',
              'Bandingkan setiap opsi jawaban dengan teks untuk membuang opsi yang terlalu sempit, terlalu umum, atau melenceng dari nada penulis.',
            ],
            commonTraps: [
              'Opsi pengecoh sering mengutip "anggapan umum" di paragraf awal yang justru dikritik penulis di paragraf berikutnya.',
            ],
            workedExample: {
              prompt: 'Teks: 「効率ばかり追求する風潮があるが、無駄に見える試行錯誤こそが創造性を育む。」 Inti argumen penulis?',
              choices: [
                'Efisiensi adalah syarat tunggal kreativitas',
                'Proses coba-coba yang tampak sia-sia justru menumbuhkan kreativitas',
                'Semua pekerjaan harus dibuat tidak efisien',
                'Masyarakat modern tidak membutuhkan kreativitas',
              ],
              correctAnswer: 'Proses coba-coba yang tampak sia-sia justru menumbuhkan kreativitas',
              tacticalBreakdown:
                'Partikel penegas こそ (justru itulah) langsung menunjuk tesis utama penulis setelah sanggahan が.',
            },
            drillSectionId: 'lang-read',
            drillSubTypeId: 'reading-long',
          },
        ],
      },
      {
        id: 'n1-choukai',
        order: 2,
        officialName: 'Sesi 2: Mendengarkan (Choukai)',
        nativeName: '聴解',
        skillCategories: ['listening'],
        questionCount: 35,
        questionCountNote: 'Mondai 1 (5), Mondai 2 (6), Mondai 3 (5), Mondai 4 (13), Mondai 5 (4 soal / 3 audio)',
        durationMinutes: 55,
        idealSecPerQuestion: 94,
        scoringMax: 60,
        sectionPassMin: 19,
        coreStudyTopics: [
          'Kuliah universitas, wawancara pakar, debat kebijakan, dan ungkapan idiomatik/ironi halus (Mondai 4 Sokuji Outou 13 soal!).',
          'Mondai 5 (Tougo Rikai): menganalisis presentasi panjang tanpa teks opsi dan memetakan pro-kontra 3 pembicara.',
        ],
        keyFormulasOrFrameworks: [
          'Pada Mondai 3 & 5, catat kata kunci kata benda + simbol panah/plus-minus (↑/↓/+/-) alih-alih menulis huruf penuh.',
        ],
        practiceViewTarget: 'listening',
        practiceViewLabel: 'Buka Modul Choukai N1',
        questionTypes: [
          {
            id: 'n1-ch-all',
            code: 'Mondai 1–5',
            title: 'Choukai Tingkat Mahir & Tougo Rikai N1',
            questionCountLabel: '35 soal',
            idealSecPerItem: 94,
            whatIsTested: 'Menangkap maksud implisit, ironi/idiom (Mondai 4), dan sintesis diskusi panjang (Mondai 5).',
            steps: [
              'Di Mondai 4, pahami idiom populer (耳が痛い, 手が回らない, 話にならない) dan nada kalimat (memuji vs mengeluh).',
              'Di Mondai 5, pisahkan fakta objektif di awal dari evaluasi subjektif pembicara di akhir dialog.',
            ],
            commonTraps: [
              'Mengartikan idiom secara harfiah (mis. 「手が回らない」 berarti terlalu sibuk hingga tak sempat menangani, bukan tangan tak bisa diputar).',
            ],
            workedExample: {
              prompt: 'Audio: 「人手が足りなくて、新しい企画まで手が回らないんだよ。」',
              choices: [
                '1. 病院に行ったほうがいいよ。',
                '2. そんなに忙しいなら、手伝おうか。',
                '3. 新しい企画、楽しみだね。',
              ],
              correctAnswer: '2. そんなに忙しいなら、手伝おうか。',
              tacticalBreakdown:
                'Idiom 「手が回らない」 bermakna kewalahan/tidak terkejar karena kurang staf → respons paling tepat adalah menawarkan bantuan (2).',
            },
            drillSectionId: 'choukai',
            drillSubTypeId: 'listening-integrated',
          },
        ],
      },
    ],
    scoring: {
      mode: 'jlpt-irt-180',
      scaleLabel: 'Skala IRT 0–180 (Lulus ≥ 100)',
      passingRuleSummary:
        'Wajib Total ≥ 100/180 DAN Pengetahuan Bahasa ≥ 19/60 DAN Membaca ≥ 19/60 DAN Mendengar ≥ 19/60.',
      totalPassMin: 100,
      totalMax: 180,
      noWrongPenalty: true,
      mechanismBullets: [
        'Syarat lulus tertinggi JLPT: total minimal 100/180 dengan shuten 19/60 pada ketiga kategori skor.',
        'Memberi tambahan +15 poin pada sistem poin Visa Highly Skilled Professional (HSP) Jepang.',
      ],
      benchmarks: [
        { scoreRange: '100 – 129', label: 'Lulus JLPT N1', usage: 'Memenuhi syarat penerjemah, pascasarjana Jepang, & poin HSP +15.' },
        { scoreRange: '130 – 159', label: 'N1 Unggul', usage: 'Kompetitif untuk posisi korporasi Jepang, riset, & pengajar.' },
        { scoreRange: '160 – 180', label: 'N1 Mendekati Penutur Asli', usage: 'Penguasaan bacaan abstrak & wacana lisan tingkat tertinggi.' },
      ],
      calculatorSections: [
        { id: 'lang', label: 'Pengetahuan Bahasa (Moji-Goi + Bunpou)', maxRaw: 45, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
        { id: 'read', label: 'Membaca (Dokkai)', maxRaw: 25, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
        { id: 'listen', label: 'Mendengarkan (Choukai)', maxRaw: 35, maxScaled: 60, minPassScaled: 19, unitLabel: 'soal benar' },
      ],
    },
    strategyQuiz: buildJlptStrategyQuiz('N1'),
    logistics: buildJlptLogistics('N1'),
  },
};
