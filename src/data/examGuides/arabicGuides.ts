import type { ExamGuideBlueprint } from '../../types/examGuide';

export const ARABIC_GUIDES: Record<'toafl', ExamGuideBlueprint> = {
  toafl: {
    variantId: 'toafl',
    language: 'ar',
    title: 'Panduan Lengkap & Strategi Lulus TOAFL (Standar PTKIN/UIN)',
    subtitle: 'Bahasa Arab Fusha Akademik · 3 Seksi Resmi · 140 Soal · ~115–120 Menit',
    formatVersionLabel: 'Standar Baku Pusat Pengembangan Bahasa (P2B) UIN / PTKIN',
    totalQuestionsLabel: '140 soal pilihan ganda (50 Istima\' + 40 Tarakib + 50 Qira\'ah)',
    totalDurationMinutes: 115,
    officialOverview:
      'TOAFL (Test of Arabic as a Foreign Language) menguji kecakapan bahasa Arab Fusha standar akademik dalam 3 seksi utama (Istima\', Tarakib wa Qawaid, dan Qira\'ah teks tanpa harakat/gundul). Menjadi syarat utama kelulusan S1 (munaqasyah), masuk S2/S3 PTKIN/UIN, serta seleksi beasiswa Timur Tengah.',
    productiveNote:
      'TOAFL reguler berbentuk pilihan ganda 3 seksi tanpa sesi menulis/bicara. Untuk persiapan wawancara beasiswa Timur Tengah (Al-Azhar, Arab Saudi, Maroko), gunakan pula Studio AI Insya\' & Muhadatsah Leksika.',
    sections: [
      {
        id: 'toafl-istima',
        order: 1,
        officialName: 'Qism 1: Fahm al-Masmu\' (Istima\' / Menyimak)',
        nativeName: 'فَهْمُ الْمَسْمُوعِ (الِاسْتِمَاعُ)',
        skillCategories: ['listening'],
        questionCount: 50,
        questionCountNote: 'Bagian 1: Dialog Pendek (30) · Bagian 2: Dialog Panjang (8–10) · Bagian 3: Narasi/Berita/Kuliah Fusha (10–12)',
        durationMinutes: 35,
        idealSecPerQuestion: 42,
        scoringMax: 68,
        coreStudyTopics: [
          'Pelafalan Fusha baku (bedakan bunyi berdekatan: س/ص, ت/ط, د/ض, ح/ه, ق/ك, ذ/ز/ظ).',
          'Dialog pendek kampus & sehari-hari: menangkap maksud pembicara kedua, sinonim Fusha (مُرَادِف), dan ungkapan idiomatis Arab modern.',
          'Angka Arab lisan (satuan, belasan, puluhan, ratusan, jam, tanggal, dan nomor peron/gerbang).',
          'Narasi sejarah Islam, berita budaya, dan kuliah singkat Fusha (Bagian 3).',
        ],
        keyFormulasOrFrameworks: [
          'Di Bagian 1, 80% jawaban terletak pada respons PEMBICARA KEDUA — fokus pada kata kerja kunci dan sinonim Fusha-nya, bukan pengulangan bunyi kata.',
          'Waspadai angka mirip dalam bahasa Arab lisan: 8 (ثَمَانِيَة), 18 (ثَمَانِيَةَ عَشَرَ), dan 80 (ثَمَانُونَ)!',
        ],
        practiceViewTarget: 'lang-listening',
        practiceViewLabel: 'Buka Modul Istima\' TOAFL',
        questionTypes: [
          {
            id: 'toafl-l-all',
            code: 'Qism 1 (Bagian 1–3)',
            title: 'Dialog Pendek, Dialog Kampus & Narasi Berita Fusha',
            questionCountLabel: '50 soal',
            idealSecPerItem: 42,
            whatIsTested: 'Pemahaman cepat Fusha lisan, sinonim ungkapan, detail angka/waktu, dan gagasan utama narasi.',
            steps: [
              'Pindai sekilas 4 opsi Arab di lembar soal untuk memprediksi apakah pertanyaan menanyakan tempat (أَيْنَ), waktu (مَتَى), sebab (لِمَاذَا), atau tindakan.',
              'Catat angka/hari di kepala dan awasi kata pembalik seperti لٰكِنْ (tetapi), غَيْرَ أَنَّ (namun), dan بَلْ (bahkan/melainkan).',
            ],
            commonTraps: [
              'Distraktor angka: audio menyebut dua angka (mis. 200 penerbit dari 20 negara) lalu menanyakan angka yang kedua.',
              'Kata berbunyi mirip (جِنَاس صَوْتِيّ) seperti قَلْب (hati) vs كَلْب (anjing), atau أَلَم (sakit) vs عَلَم (bendera).',
            ],
            workedExample: {
              prompt: 'Audio: «أُجِّلَتِ الْمُحَاضَرَةُ إِلَى يَوْمِ الْخَمِيسِ فِي نَفْسِ الْمَوْعِدِ السَّاعَةَ التَّاسِعَةَ صَبَاحًا.»',
              choices: [
                'أ. الْيَوْمَ السَّاعَةَ التَّاسِعَةَ',
                'ب. يَوْمَ الْخَمِيسِ السَّاعَةَ التَّاسِعَةَ صَبَاحًا',
                'ج. أُلْغِيَتِ الْمُحَاضَرَةُ نِهَائِيًّا',
                'د. يَوْمَ الْخَمِيسِ مَسَاءً',
              ],
              correctAnswer: 'ب. يَوْمَ الْخَمِيسِ السَّاعَةَ التَّاسِعَةَ صَبَاحًا',
              tacticalBreakdown:
                'Kata kerja pasif «أُجِّلَتْ» (ditunda — BUKAN dibatalkan «أُلْغِيَتْ») digabung «فِي نَفْسِ الْمَوْعِدِ» mengunci opsi ب.',
            },
            drillSectionId: 'istima',
            drillSubTypeId: 'short-dialogue',
          },
        ],
      },
      {
        id: 'toafl-tarakib',
        order: 2,
        officialName: 'Qism 2: Tarakib al-Lughah & Qawaid (Nahwu–Sharaf)',
        nativeName: 'التَّرَاكِيبُ وَالْقَوَاعِدُ (النَّحْوُ وَالصَّرْفُ)',
        skillCategories: ['grammar'],
        questionCount: 40,
        questionCountNote: 'Ikmal al-Jumlah / Lengkapi Kalimat (15–20) · Tahlil al-Khatha\' / Analisis Kesalahan (20–25)',
        durationMinutes: 25,
        idealSecPerQuestion: 37,
        scoringMax: 68,
        coreStudyTopics: [
          'Kaidah Emas Nahwu TOAFL: Inna wa Akhawatuha (manshub + marfu\') vs Kana wa Akhawatuha (marfu\' + manshub).',
          'Muthabaqah (kesesuaian): Fi\'il di depan Fa\'il jamak WAJIB TUNGGAL («ذَهَبَ الطُّلَّابُ», BUKAN «ذَهَبُوا الطُّلَّابُ»!); Na\'at mengikuti Man\'ut (4 aspek); Jamak Taksir non-berakal diperlakukan MUFRAD MUANNATS («الْكُتُبُ الْجَدِيدَةُ»).',
          'Idhafah (Mudhaf tanpa Alif-Lam & tanpa tanwin; Mudhaf Ilaih selalu majrur) & Al-Asma\' al-Khamsah (و / ا / ي).',
          'Adad wa Ma\'dud (3–10 berlawanan gender + jamak majrur; 11–99 mufrad manshub), Manshubat (Hal, Tamyiz, Maf\'ul Muthlaq, Maf\'ul li-Ajlih), Mamnu\' minash-Sharf, serta Wazan Sharaf & Mashdar.',
        ],
        keyFormulasOrFrameworks: [
          'Anggaran 25 menit ketat: 35–37 detik/soal! Tarakib adalah ladang poin tercepat untuk menembus skor 500+.',
          'Checklist 4 Detik Tahlil al-Khatha\': (1) Cek jenis Mudzakkar/Muannats, (2) Cek Fi\'il di awal kalimat (harus tunggal), (3) Cek Jamak Mudzakkar Salim (ـون marfu\' vs ـين manshub/majrur), (4) Cek harakat/huruf setelah huruf Jar, Inna, Kana, لَمْ (Jazm), atau لَنْ/أَنْ (Nashab).',
        ],
        practiceViewTarget: 'lang-grammar',
        practiceViewLabel: 'Buka Modul Qawaid (Nahwu-Sharaf)',
        questionTypes: [
          {
            id: 'toafl-t-ikmal',
            code: 'Bagian A (Ikmal al-Jumlah)',
            title: 'Melengkapi Struktur Kalimat Fusha',
            questionCountLabel: '15–20 soal',
            idealSecPerItem: 35,
            whatIsTested: 'Ketepatan memilih kata kerja, isim manshub/marfu\'/majrur, huruf jar, dan adawat syarth.',
            steps: [
              'Identifikasi jenis kalimat: Jumlah Ismiyyah (Mubtada\'+Khabar) atau Jumlah Fi\'liyyah (Fi\'il+Fa\'il+Maf\'ul).',
              'Cek amil tepat sebelum bagian rumpang (إِنَّ / كَانَ / لَمْ / أَنْ / huruf jar / عَدَد).',
            ],
            commonTraps: [
              'Khabar Muqaddam (didahulukan) membuat Mubtada\' di belakang tetap MARFU\' (contoh: «فِي الْفَصْلِ طَالِبَانِ» bukan «طَالِبَيْنِ»).',
            ],
            workedExample: {
              prompt: 'إِنَّ ___ الْمُجْتَهِدِينَ يَنْجَحُونَ فِي الِاخْتِبَارِ.',
              choices: ['أ. الطُّلَّابُ', 'ب. الطُّلَّابَ', 'ج. الطُّلَّابِ', 'د. طُلَّابٍ'],
              correctAnswer: 'ب. الطُّلَّابَ',
              tacticalBreakdown:
                'Amil «إِنَّ» menashabkan isimnya → «الطُّلَّابَ» (manshub dengan fathah, cocok dengan na\'at manshub «الْمُجْتَهِدِينَ»).',
            },
            drillSectionId: 'tarakib',
            drillSubTypeId: 'ikmal-jumlah',
          },
          {
            id: 'toafl-t-khatha',
            code: 'Bagian B (Tahlil al-Khatha\')',
            title: 'Analisis Kesalahan Gramatikal (Error Identification)',
            questionCountLabel: '20–25 soal',
            idealSecPerItem: 38,
            whatIsTested: 'Menemukan 1 dari 4 kata bergaris bawah yang melanggar kaidah Nahwu/Sharaf.',
            steps: [
              'Periksa huruf tanda I\'rab yang terlihat tanpa harakat: و/ا/ي pada Mutsanna, Jamak Mudzakkar Salim, dan Asma\' Khamsah.',
              'Cek apakah Mudhaf memakai ال atau نون yang seharusnya dibuang (contoh salah: «مُدَرِّسُونَ الْجَامِعَةِ» → seharusnya «مُدَرِّسُو الْجَامِعَةِ»).',
            ],
            commonTraps: [
              'Karena soal TOAFL asli sering TANPA harakat, kesalahan hampir selalu terlihat jelas dari HURUF (و vs ي, ا vs ي, ة mudzakkar/muannats, atau nun yang tidak dibuang).',
            ],
            workedExample: {
              prompt: 'Temukan bagian salah: [أ] ذَهَبُوا [ب] الطُّلَّابُ [ج] إِلَى الْمَكْتَبَةِ [د] صَبَاحًا.',
              choices: ['أ. ذَهَبُوا', 'ب. الطُّلَّابُ', 'ج. إِلَى الْمَكْتَبَةِ', 'د. صَبَاحًا'],
              correctAnswer: 'أ. ذَهَبُوا',
              tacticalBreakdown:
                'Fi\'il di awal kalimat sebelum fa\'il zhahir jamak WAJIB berbentuk tunggal: seharusnya «ذَهَبَ الطُّلَّابُ».',
            },
            drillSectionId: 'tarakib',
            drillSubTypeId: 'tahlil-khatha',
          },
        ],
      },
      {
        id: 'toafl-qiraah',
        order: 3,
        officialName: 'Qism 3: Fahm al-Maqru\' (Qira\'ah & Mufradat Teks Gundul)',
        nativeName: 'فَهْمُ الْمَقْرُوءِ (الْقِرَاءَةُ وَالْمُفْرَدَاتُ)',
        skillCategories: ['reading', 'vocab'],
        questionCount: 50,
        questionCountNote: '5–6 wacana Fusha akademik, sejarah peradaban, sains, dan berita (sering TANPA harakat / gundul)',
        durationMinutes: 55,
        idealSecPerQuestion: 66,
        scoringMax: 67,
        coreStudyTopics: [
          'Teknik menaklukkan TEKS ARAB GUNDUL (tanpa harakat): kenali akar 3 huruf (Jadzr / جَذْر) dan pola wazan (فَعَلَ, فَاعِل, مَفْعُول, اِسْتِفْعَال) untuk langsung menebak makna meski baru bertemu katanya.',
          'Kosakata akademik Fusha berfrekuensi tinggi (Mufradat TOAFL: مَنْهَج, ظَاهِرَة, تَحَدٍّ, مُعَاصِر, اِسْتِدَامَة, تَوْثِيق) serta kata penghubung wacana (غَيْرَ أَنَّ, بِالْإِضَافَةِ إِلَى, لِذٰلِكَ, رَغْمَ).',
          '5 tipe soal Qira\'ah: Ide Pokok (الْفِكْرَةُ الرَّئِيسِيَّةُ), Detail Tersurat, Sinonim/Antonim Kontekstual (مُرَادِف / مُضَادّ), Rujukan Dhamir (يَعُودُ الضَّمِيرُ إِلَى), dan Kesimpulan Tersirat.',
        ],
        keyFormulasOrFrameworks: [
          'Anggaran 55 menit untuk 5 wacana = 10–11 menit per wacana! Latih membaca dengan mode Harakat OFF di modul Qira\'ah Leksika sejak minggu ke-2.',
          'Pada soal Rujukan Dhamir (هـ / ها / هم), cek kesesuaian GENDER & JUMLAH dhamir lalu mundur ke kata benda terdekat sebelumnya!',
        ],
        practiceViewTarget: 'lang-reading',
        practiceViewLabel: 'Buka Modul Qira\'ah (Toggle Harakat) & Mufradat',
        questionTypes: [
          {
            id: 'toafl-r-all',
            code: 'Qism 3 (50 Soal)',
            title: 'Ide Pokok, Detail, Muradif/Mudhad & Marji\' Dhamir (Teks Gundul)',
            questionCountLabel: '50 soal',
            idealSecPerItem: 66,
            whatIsTested: 'Kecepatan membaca teks Fusha tanpa harakat, analisis akar kata, dan akurasi pemahaman akademik.',
            steps: [
              'Baca pertanyaan terlebih dahulu untuk mengetahui kata kunci paragraf yang harus dipindai.',
              'Untuk soal Muradif (sinonim) atau Mudhad (antonim), pastikan dulu apakah soal meminta SINONIM (مُرَادِف / مَعْنَى) atau ANTONIM (مُضَادّ / عَكْس)!',
              'Saat bertemu kata baru tanpa harakat, buang imbuhan (ال، بـ، لـ، و، ة، ون، ين) lalu cari akar 3 hurufnya.',
            ],
            commonTraps: [
              'Tertukar antara perintah مَعْنَى/مُرَادِف (sinonim) dengan ضِدّ/عَكْس (antonim) karena terburu-buru!',
            ],
            workedExample: {
              prompt: 'Teks: «تَتَمَيَّزُ الطَّاقَةُ الشَّمْسِيَّةُ بِأَنَّهَا نَظِيفَةٌ وَلَا تَنْضُبُ.» مَا مُرَادِفُ عِبَارَةِ «لَا تَنْضُبُ»؟',
              choices: ['أ. سَرِيعَةُ النَّفَادِ', 'ب. لَا تَنْتَهِي وَلَا تَفْنَى', 'ج. مُكَلِّفَةٌ جِدًّا', 'د. تَضُرُّ بِالْبِيئَةِ'],
              correctAnswer: 'ب. لَا تَنْتَهِي وَلَا تَفْنَى',
              tacticalBreakdown:
                'Konteks energi surya yang terbarukan + kata «تَنْضُبُ» (mengering/habis) dengan «لَا» bermakna tidak pernah habis (لَا تَنْتَهِي).',
            },
            drillSectionId: 'qiraah',
            drillSubTypeId: 'reading-vocab',
          },
        ],
      },
    ],
    scoring: {
      mode: 'scaled-677',
      scaleLabel: 'Skala 310–677 (S1 ≥ 400 · S2/S3 & Prodi Arab ≥ 500)',
      passingRuleSummary:
        'Mengadopsi sistem konversi skala 310–677: ((Skor Istima\' + Skor Tarakib + Skor Qira\'ah) × 10) ÷ 3. Syarat kelulusan ditetapkan masing-masing PTKIN/UIN (S1 umumnya 350–400, Prodi Bahasa Arab & S2/S3 450–500+).',
      totalPassMin: 450,
      totalMax: 677,
      noWrongPenalty: true,
      mechanismBullets: [
        'Tiga seksi dikonversi ke skala 31–68 (Istima\' & Tarakib) dan 31–67 (Qira\'ah), lalu dihitung rata-rata × 10.',
        'Tidak ada pengurangan nilai untuk jawaban salah — seluruh 140 soal wajib terisi penuh.',
        'Target cepat menembus 500+: kuasai Qism 2 Tarakib (30+/40 benar) dan biasakan membaca Qira\'ah tanpa harakat.',
      ],
      benchmarks: [
        { scoreRange: '350 – 425', label: 'Standar S1 Umum PTKIN/UIN', usage: 'Syarat pendaftaran Ujian Komprehensif / Munaqasyah (Sidang Skripsi) prodi non-Arab.' },
        { scoreRange: '450 – 500', label: 'Standar S2 & Prodi Bahasa Arab', usage: 'Syarat Magister (S2), Prodi Pendidikan/Sastra Arab, & seleksi beasiswa.' },
        { scoreRange: '525 – 677', label: 'Mahir / Doktoral (S3)', usage: 'Syarat Program Doktor (S3), dosen bahasa Arab, & studi pascasarjana Timur Tengah.' },
      ],
      calculatorSections: [
        { id: 's1', label: 'Qism 1: Fahm al-Masmu\' (Istima\')', maxRaw: 50, maxScaled: 68, unitLabel: 'soal benar' },
        { id: 's2', label: 'Qism 2: Tarakib & Qawaid (Nahwu-Sharaf)', maxRaw: 40, maxScaled: 68, unitLabel: 'soal benar' },
        { id: 's3', label: 'Qism 3: Fahm al-Maqru\' (Qira\'ah)', maxRaw: 50, maxScaled: 67, unitLabel: 'soal benar' },
      ],
    },
    strategyQuiz: [
      {
        id: 'toafl-sq1',
        category: 'distractor',
        scenario: 'Di Qism 2 Tahlil al-Khatha\' (tanpa harakat), tertulis: «يَشْتَرِكُونَ الطُّلَّابُ فِي النَّدْوَةِ الْعِلْمِيَّةِ.» Mengapa kata pertama pasti salah?',
        choices: [
          'Karena kata kerja di depan subjek jamak nyata (fa\'il zhahir) WAJIB berbentuk tunggal: «يَشْتَرِكُ الطُّلَّابُ».',
          'Karena kata «الطُّلَّابُ» harusnya tunggal.',
          'Karena tidak boleh ada huruf jar «فِي».',
          'Karena kata «النَّدْوَةِ» adalah mudzakkar.',
        ],
        correctIndex: 0,
        explanation: 'Aturan emas #1 Nahwu TOAFL: Fi\'il di awal kalimat sebelum fa\'il zhahir jamak/mutsanna tetap tunggal (hanya menyesuaikan mudzakkar/muannats).',
      },
      {
        id: 'toafl-sq2',
        category: 'execution',
        scenario: 'Anda menghadapi teks Qira\'ah gundul (tanpa harakat) dan bertemu kata asing «الِاسْتِخْرَاجِ». Strategi tercepat memahami maknanya adalah...',
        choices: [
          'Langsung melewatkan seluruh wacana.',
          'Lepas awalan «ال» dan pola wazan X «اِسْتِـ...ـا...» untuk menemukan akar 3 huruf خ-ر-ج (keluar) → "ekstraksi / pengeluaran".',
          'Mengira itu nama kota di Timur Tengah.',
          'Membaca teks dari kiri ke kanan.',
        ],
        correctIndex: 1,
        explanation: 'Menguasai 10 wazan Sharaf + akar 3 huruf (Jadzr) memungkinkan Anda memecahkan ribuan kata gundul tanpa kamus.',
      },
      {
        id: 'toafl-sq3',
        category: 'distractor',
        scenario: 'Di Qira\'ah, soal bertanya: «مَا مُضَادُّ كَلِمَةِ الِازْدِهَارِ؟» Apa jebakan yang paling sering membuat peserta keliru?',
        choices: [
          'Tergesa-gesa memilih SINONIM (kemajuan/kejayaan) padahal «مُضَادّ» meminta ANTONIM (kemunduran/تَرَاجُع)!',
          'Mencari arti kata di paragraf terakhir.',
          'Menghitung jumlah huruf kata tersebut.',
          'Membaca dengan suara keras.',
        ],
        correctIndex: 0,
        explanation: 'Selalu cek kata kunci perintah: مُرَادِف / مَعْنَى = sinonim; مُضَادّ / ضِدّ / عَكْس = antonim.',
      },
      {
        id: 'toafl-sq4',
        category: 'pacing',
        scenario: 'Untuk Qism 3 Qira\'ah (50 soal dalam 55 menit), berapa batas waktu maksimal per wacana (isi ~10 soal)?',
        choices: ['20 menit per wacana', '10–11 menit per wacana agar seluruh 5 wacana sempat diselesaikan', '5 menit saja untuk seluruh 50 soal', '30 menit untuk wacana pertama'],
        correctIndex: 1,
        explanation: 'Menjaga batas ketat 10–11 menit/wacana mencegah kehabisan waktu di 2 wacana terakhir yang sering berisi soal kosakata mudah.',
      },
      {
        id: 'toafl-sq5',
        category: 'scoring',
        scenario: 'Dalam TOAFL, jika waktu Qism 2 Tarakib tersisa 30 detik dan masih ada 3 soal belum dijawab, apa yang harus dilakukan?',
        choices: [
          'Biarkan kosong karena takut nilai dikurangi.',
          'Isi ketiganya dengan eliminasi cepat karena TOAFL tidak memiliki penalti minus untuk jawaban salah.',
          'Minta tambahan waktu 5 menit kepada pengawas.',
          'Hapus jawaban Qism 1 yang ragu.',
        ],
        correctIndex: 1,
        explanation: 'Tidak ada pengurangan nilai pada jawaban salah di TOAFL; seluruh 140 nomor wajib terisi.',
      },
    ],
    logistics: {
      deliveryFormats: [
        'Tes Luring (Paper-Based / CBT Lab Bahasa) di Pusat Pengembangan Bahasa (P2B) UIN / PTKIN.',
        'TOAFL Online / Computer-Based di sejumlah P2B UIN dengan pengawasan daring (Zoom/LMS kampus).',
      ],
      scheduleSummary:
        'Diselenggarakan sangat rutin (mingguan hingga bulanan) sepanjang tahun akademik oleh Pusat Pengembangan Bahasa tiap kampus UIN/PTKIN.',
      registrationWindow:
        'Pendaftaran dibuka berkala via portal P2B kampus dan ditutup saat kuota sesi penuh (biasanya H-3 hingga H-7).',
      indonesiaOrganizers: [
        {
          name: 'Pusat Pengembangan Bahasa (P2B) UIN Syarif Hidayatullah Jakarta',
          role: 'Salah satu pelopor & rujukan nasional standar TOAFL di Indonesia',
          portalLabel: 'ppb.uinjkt.ac.id',
        },
        {
          name: 'P2B UIN Sunan Kalijaga Yogyakarta, UIN Maulana Malik Ibrahim Malang, UIN Sunan Ampel Surabaya, & PTKIN lainnya',
          role: 'Penyelenggara resmi TOAFL bagi mahasiswa internal maupun peserta umum',
          portalLabel: 'Portal P2B masing-masing kampus UIN/PTKIN',
        },
      ],
      feesIndonesia: [
        { item: 'Mahasiswa / Civitas Internal UIN', priceIdr: 'Rp50.000 – Rp75.000', note: 'Tarif subsidi kampus (sesuai kebijakan P2B masing-masing UIN).' },
        { item: 'Peserta Umum / Eksternal', priceIdr: 'Rp100.000 – Rp150.000', note: 'Sudah termasuk sertifikat resmi TOAFL dari Pusat Bahasa kampus.' },
      ],
      feesGlobal: [
        { region: 'Pembanding Global (ALPT / Standar Arab Internasional)', price: 'USD $75 – $150', note: 'TOAFL adalah standar nasional Indonesia; untuk standar global internasional tersedia ALPT / Emsat Arabic.' },
      ],
      testDayRules: [
        'Bawa KTM (mahasiswa internal) atau KTP asli serta bukti bayar / kartu peserta dari P2B.',
        'Periksa apakah kampus tujuan mensyaratkan sertifikat khusus dari P2B kampus tersebut atau menerima sertifikat lintas-UIN.',
        'Latih mata membaca teks Arab tanpa harakat (gundul) karena naskah TOAFL resmi umumnya tidak berharakat penuh.',
      ],
      antiFraudNotice:
        'Daftar HANYA melalui portal resmi Pusat Pengembangan Bahasa (P2B) UIN/PTKIN. Pastikan sertifikat memiliki QR code / nomor register resmi yang dapat diverifikasi kampus.',
      checklistItems: [
        { id: 'toafl-c1', phase: 'H-30', text: 'Cek syarat skor minimal TOAFL di prodi/beasiswa tujuan (S1 350–400 vs S2/Prodi Arab 450–500+).' },
        { id: 'toafl-c2', phase: 'H-30', text: 'Aktifkan mode Harakat OFF saat berlatih Qira\'ah agar mata terbiasa dengan teks Arab gundul.' },
        { id: 'toafl-c3', phase: 'H-7', text: 'Selesaikan minimal 2 paket simulasi penuh TOAFL (140 soal / 115 menit) dan bedah kesalahan Tarakib.' },
        { id: 'toafl-c4', phase: 'H-1', text: 'Siapkan KTM/KTP asli, bukti transfer registrasi P2B, dan pensil 2B (jika PBT).' },
        { id: 'toafl-c5', phase: 'Hari-H', text: 'Hadir 30 menit lebih awal dan jaga fokus sejak awal audio Istima\'.' },
      ],
    },
  },
};
