import type { ExamGuideBlueprint } from '../../types/examGuide';

export const ENGLISH_GUIDES: Record<'toefl-itp' | 'toefl-ibt' | 'ielts' | 'toeic', ExamGuideBlueprint> = {
  'toefl-itp': {
    variantId: 'toefl-itp',
    language: 'en',
    title: 'Panduan Lengkap & Strategi Lulus TOEFL ITP Level 1',
    subtitle: 'ETS Paper-Based & Digital Remote · 3 Seksi Resmi · 140 Soal · 115 Menit',
    formatVersionLabel: 'Standar Resmi ETS / IIEF Indonesia (Level 1)',
    totalQuestionsLabel: '140 soal pilihan ganda (50 + 40 + 50)',
    totalDurationMinutes: 115,
    officialOverview:
      'TOEFL ITP mengukur kemampuan bahasa Inggris akademik pada 3 seksi ketat tanpa sesi Speaking/Writing. Sangat luas digunakan di Indonesia untuk syarat kelulusan S1/S2, CPNS/BUMN, dan beasiswa dalam negeri maupun LPDP tertentu.',
    productiveNote:
      'TOEFL ITP tidak menguji Speaking atau Writing secara resmi. Jika tujuan Anda adalah universitas luar negeri yang meminta Speaking/Writing, pilih jalur TOEFL iBT atau IELTS Academic.',
    sections: [
      {
        id: 'itp-listening',
        order: 1,
        officialName: 'Section 1: Listening Comprehension',
        skillCategories: ['listening'],
        questionCount: 50,
        questionCountNote: 'Part A: 30 Short Dialogues · Part B: 7–8 Longer Conversations · Part C: 12–13 Academic Talks',
        durationMinutes: 35,
        idealSecPerQuestion: 42,
        scoringMax: 68,
        coreStudyTopics: [
          'Part A (No. 1–30): Fokus pada pembicara kedua, sinonim/parafrase (restatement), idiom kampus, kalimat negatif/double negative, passive, dan saran/ungkapan setuju (So do I / Neither did I).',
          'Part B (No. 31–38): 2 dialog panjang mahasiswa-dosen atau antar-mahasiswa (topik pendaftaran kelas, riset, perpustakaan).',
          'Part C (No. 39–50): 3 kuliah akademik singkat (biologi, sejarah AS, geologi, seni, astronomi).',
        ],
        keyFormulasOrFrameworks: [
          'Aturan Emas Part A: 80% jawaban terletak pada ucapan PEMBICARA KEDUA — cari parafrase makna, BUKAN kata yang bunyinya sama persis (sound-alike distractor)!',
          'Di Part B & C, pindai cepat 4 pilihan jawaban saat jeda 12 detik untuk memprediksi topik & pertanyaan (biasanya berurutan mengikuti alur audio).',
        ],
        practiceViewTarget: 'lang-listening',
        practiceViewLabel: 'Buka Modul Listening TOEFL',
        questionTypes: [
          {
            id: 'itp-l-parta',
            code: 'Part A (No. 1–30)',
            title: 'Short Dialogues (Restatement, Negatives, Idioms)',
            questionCountLabel: '30 soal',
            idealSecPerItem: 12,
            whatIsTested: 'Memahami maksud tersirat, idiom sehari-hari kampus, dan parafrase cepat dari 2 baris dialog.',
            steps: [
              'Dengarkan kalimat pertama sebagai konteks, lalu konsentrasi 100% pada kalimat pembicara kedua.',
              'Eliminasi opsi yang meniru bunyi kata (mis. audio "tall" → pengecoh "call/hall") atau mengulang kata persis dengan makna keliru.',
            ],
            commonTraps: [
              'Sound-alike distractor: kata berbunyi mirip sengaja dipasang pada 2 dari 4 opsi.',
              'Kalimat pengandaian (If only / I wish) selalu bermakna SEBALIKNYA dari kenyataan.',
            ],
            workedExample: {
              prompt: 'Man: "Did Mark pass the chemistry exam?" Woman: "He couldn\'t have been happier with his grade!"',
              choices: [
                '(A) Mark failed the exam.',
                '(B) Mark was extremely pleased with his score.',
                '(C) Mark could not take the test.',
                '(D) Mark was unhappy about the class.',
              ],
              correctAnswer: '(B) Mark was extremely pleased with his score.',
              tacticalBreakdown:
                'Pola komparatif negatif "couldn\'t have been happier" berarti superlatif positif = sangat gembira sekali!',
            },
            drillSectionId: 'listening',
            drillSubTypeId: 'short-dialogue',
          },
          {
            id: 'itp-l-partbc',
            code: 'Part B & C (No. 31–50)',
            title: 'Longer Conversations & Academic Talks',
            questionCountLabel: '20 soal',
            idealSecPerItem: 15,
            whatIsTested: 'Ide pokok, detail penting, dan implikasi dari percakapan panjang serta kuliah singkat 1–2 menit.',
            steps: [
              'Jangan menulis catatan panjang — di TOEFL ITP kertas, mencoret lembar soal dilarang! Gunakan teknik visualisasi & antisipasi lewat opsi jawaban.',
              'Perhatikan kalimat pembuka kuliah (menjawab soal "What is the main topic?") dan kalimat penutup (sering menjawab "What will happen next?").',
            ],
            commonTraps: [
              'Terjebak 1 detail terlewat lalu kehilangan fokus untuk 3 soal berikutnya.',
            ],
            workedExample: {
              prompt: 'Lecture opening: "Today we\'ll examine why coral reefs bleach when ocean temperatures rise by even two degrees."',
              choices: [
                '(A) How to dive safely near coral reefs',
                '(B) The causes of coral bleaching',
                '(C) Fishing regulations in tropical seas',
                '(D) How ocean currents form islands',
              ],
              correctAnswer: '(B) The causes of coral bleaching',
              tacticalBreakdown:
                'Kalimat pembuka dosen hampir selalu langsung memberi jawaban soal pertama tentang topik utama.',
            },
            drillSectionId: 'listening',
            drillSubTypeId: 'academic-talk',
          },
        ],
      },
      {
        id: 'itp-structure',
        order: 2,
        officialName: 'Section 2: Structure & Written Expression',
        skillCategories: ['grammar'],
        questionCount: 40,
        questionCountNote: 'Structure (No. 1–15) · Written Expression / Error ID (No. 16–40)',
        durationMinutes: 25,
        idealSecPerQuestion: 37,
        scoringMax: 68,
        coreStudyTopics: [
          'Seksi PALING CEPAT menaikkan skor TOEFL ITP! Kuasai 12 pola emas: Subject–Verb Agreement (jebakan prepositional phrase), Appositives, Present/Past Participle (Reduced Clause), Parallel Structure, Inversion (Not only / Never / Rarely), Word Form (Noun/Adj/Adv/Verb), dan Comparison.',
          'Paired Conjunctions (both...and, either...or, neither...nor, not only...but also) & Countable vs Uncountable (much/many, fewer/less, number/amount).',
        ],
        keyFormulasOrFrameworks: [
          'Anggaran 25 menit ketat: No. 1–15 maksimal 9 menit (36 dtk/soal) → No. 16–40 maksimal 14 menit (33 dtk/soal) → Cek LJK 2 menit.',
          'Checklist 3 Detik Structure: (1) Cari MAIN VERB dulu, (2) Cari SUBJECT sejati (abaikan frasa preposisi in/of/with...), (3) Cek apakah butuh connector.',
        ],
        practiceViewTarget: 'lang-grammar',
        practiceViewLabel: 'Buka Modul Grammar & Structure TOEFL',
        questionTypes: [
          {
            id: 'itp-s-parta',
            code: 'Part A (No. 1–15)',
            title: 'Sentence Completion (Structure)',
            questionCountLabel: '15 soal',
            idealSecPerItem: 36,
            whatIsTested: 'Kelengkapan klausa utama, klausa subordinat, appositive, inversi, dan reduksi klausa.',
            steps: [
              'Identifikasi Subject & Verb yang sudah ada di kalimat.',
              'Jika sudah ada 1 Verb utama, jangan pilih opsi yang menambah Verb baru tanpa Connector (which/that/because).',
              'Waspadai awal kalimat berfrasa negatif (Never, Rarely, Only after) → wajib INVERSI (Aux + S + V).',
            ],
            commonTraps: [
              'Double subject (mis. "The professor, he explained...") atau double verb tanpa kata hubung.',
            ],
            workedExample: {
              prompt: 'Rarely ___ such rapid coastal erosion in a single decade.',
              choices: [
                '(A) geologists have observed',
                '(B) have geologists observed',
                '(C) geologists observing',
                '(D) observed geologists',
              ],
              correctAnswer: '(B) have geologists observed',
              tacticalBreakdown:
                'Adverbia negatif "Rarely" di awal kalimat mewajibkan inversi: Auxiliary (have) + Subject (geologists) + V3 (observed).',
            },
            drillSectionId: 'structure',
            drillSubTypeId: 'sentence-completion',
          },
          {
            id: 'itp-s-partb',
            code: 'Part B (No. 16–40)',
            title: 'Written Expression (Error Identification)',
            questionCountLabel: '25 soal',
            idealSecPerItem: 34,
            whatIsTested: 'Menemukan 1 dari 4 bagian bergaris bawah (A/B/C/D) yang keliru secara tata bahasa baku.',
            steps: [
              'Langsung audit 4 garis bawah dengan urutan frekuensi kesalahan: (1) Word Form (Noun/Adj/Adv), (2) Subject-Verb Agreement, (3) Parallelism setelah and/or/but, (4) Pronoun & Preposition.',
              'Ingat: kata yang TIDAK digarisbawahi adalah petunjuk benar yang mengunci bentuk bagian bergaris bawah!',
            ],
            commonTraps: [
              'Mengira kalimat salah karena terdengar panjang padahal kesalahan sebenarnya sangat lokal (mis. "their" merujuk subjek tunggal "each student").',
            ],
            workedExample: {
              prompt: 'The museum [A] displays ancient [B] ceramic vessels, bronze tools, and [C] intricately carved [D] wooding sculptures.',
              choices: ['(A) displays', '(B) ceramic', '(C) intricately', '(D) wooding'],
              correctAnswer: '(D) wooding',
              tacticalBreakdown:
                'Kesalahan Word Form: kata sifat dari kayu adalah "wooden" (bukan "wooding").',
            },
            drillSectionId: 'structure',
            drillSubTypeId: 'error-identification',
          },
        ],
      },
      {
        id: 'itp-reading',
        order: 3,
        officialName: 'Section 3: Reading Comprehension & Academic Vocabulary',
        skillCategories: ['reading', 'vocab'],
        questionCount: 50,
        questionCountNote: '5 wacana akademik (masing-masing 9–11 soal)',
        durationMinutes: 55,
        idealSecPerQuestion: 66,
        scoringMax: 67,
        coreStudyTopics: [
          '5 topik utama ETS: Ilmu Alam/Biologi, Geologi/Astronomi, Sejarah & Budaya AS, Seni/Arsitektur, dan Ilmu Sosial.',
          'Academic Word List (AWL): ~570 keluarga kata akademik berfrekuensi tinggi yang selalu muncul pada soal Vocabulary in Context.',
          '6 tipe soal wajib: Main Idea, Stated Detail, Unstated (NOT/EXCEPT), Pronoun Reference, Vocabulary in Context, dan Inference.',
        ],
        keyFormulasOrFrameworks: [
          'Anggaran 55 menit untuk 5 wacana = TEPAT 10–11 menit per wacana! Jangan pernah lewat 12 menit di wacana 1–2.',
          'Urutan soal Reading TOEFL ITP selalu BERURUTAN dari paragraf 1 sampai akhir — jangan baca seluruh wacana dulu; baca kalimat topik lalu kerjakan soal sambil memindai baris yang dirujuk.',
        ],
        practiceViewTarget: 'lang-reading',
        practiceViewLabel: 'Buka Modul Reading & AWL Vocab',
        questionTypes: [
          {
            id: 'itp-r-all',
            code: '5 Passages (No. 1–50)',
            title: 'Main Idea, Detail, NOT/EXCEPT, Vocab & Inference',
            questionCountLabel: '50 soal',
            idealSecPerItem: 66,
            whatIsTested: 'Kecepatan memindai ide pokok, parafrase fakta, referensi pronomina, dan kosakata dalam konteks.',
            steps: [
              'Baca kalimat pertama tiap paragraf (~45 detik) untuk memetakan alur teks dan langsung menjawab soal Main Idea.',
              'Untuk soal Vocab in Context & Reference, langsung lompat ke nomor baris yang disebut, baca 1 kalimat utuh, lalu uji substitusi opsi.',
              'Untuk soal NOT/EXCEPT, cari 3 opsi yang benar-benar disebut di teks lalu pilih 1 yang tidak disebut/bertentangan.',
            ],
            commonTraps: [
              'Soal Vocab in Context menguji arti KEDUA/kontekstual (mis. "account for" = menjelaskan, bukan akun bank).',
            ],
            workedExample: {
              prompt: 'Text: "Volcanic ash deposits account for the unusually fertile soil surrounding the basin." The phrase "account for" is closest in meaning to...',
              choices: ['(A) calculate', '(B) explain', '(C) eliminate', '(D) borrow'],
              correctAnswer: '(B) explain',
              tacticalBreakdown:
                'Substitusi ke kalimat: endapan abu vulkanik "menjelaskan / menjadi penyebab" tanah subur → "explain".',
            },
            drillSectionId: 'reading',
            drillSubTypeId: 'vocab-in-context',
          },
        ],
      },
    ],
    scoring: {
      mode: 'scaled-677',
      scaleLabel: 'Skala 310–677 (Target Umum ≥ 500 / Beasiswa ≥ 550)',
      passingRuleSummary:
        'Tidak ada batas lulus tunggal dari ETS; skor total = ((Skor S1 + Skor S2 + Skor S3) × 10) ÷ 3. Institusi Indonesia umumnya mensyaratkan 450–500 (S1/CPNS) dan 550+ (S2/LPDP).',
      totalPassMin: 500,
      totalMax: 677,
      noWrongPenalty: true,
      mechanismBullets: [
        'Jumlah benar tiap seksi dikonversi ke Scaled Score: Section 1 (31–68), Section 2 (31–68), Section 3 (31–67).',
        'Total = ((S1 + S2 + S3) × 10) / 3, dibulatkan ke angka terdekat (rentang 310–677).',
        'Strategi tercepat naik ke 550+: kejar 34+/40 di Section 2 Structure (paling terpola) sambil menjaga S1 & S3 minimal 36+/50.',
      ],
      benchmarks: [
        { scoreRange: '460 – 542', label: 'CEFR B1 (Silver / Bronze)', usage: 'Syarat kelulusan S1 mayoritas kampus & rekrutmen staf/CPNS.' },
        { scoreRange: '543 – 626', label: 'CEFR B2 (Gold Certificate)', usage: 'Syarat beasiswa S2/LPDP dalam negeri & program pascasarjana.' },
        { scoreRange: '627 – 677', label: 'CEFR C1 (Superior)', usage: 'Penguasaan akademik sangat kuat setara profesional internasional.' },
      ],
      calculatorSections: [
        { id: 's1', label: 'Section 1: Listening Comprehension', maxRaw: 50, maxScaled: 68, unitLabel: 'soal benar' },
        { id: 's2', label: 'Section 2: Structure & Written Expression', maxRaw: 40, maxScaled: 68, unitLabel: 'soal benar' },
        { id: 's3', label: 'Section 3: Reading Comprehension', maxRaw: 50, maxScaled: 67, unitLabel: 'soal benar' },
      ],
    },
    strategyQuiz: [
      {
        id: 'itp-sq1',
        category: 'distractor',
        scenario: 'Di Listening Part A, pembicara kedua berkata cepat "I\'ll have to pass on the concert tonight." Pilihan (A) menyebut "pass the hall", (B) menyebut "decline to attend the concert". Mana pilihan yang benar?',
        choices: [
          '(A) karena mengulang kata "pass" yang terdengar jelas.',
          '(B) karena "pass on" adalah idiom yang berarti melewatkan/menolak undangan, sedangkan (A) adalah sound-alike distractor.',
          'Keduanya salah karena tidak menyebut harga tiket.',
          'Tunggu audio diputar ulang kedua kalinya.',
        ],
        correctIndex: 1,
        explanation: 'Di TOEFL ITP Part A, opsi yang meniru bunyi kata hampir selalu jebakan; jawaban benar adalah parafrase makna idiom.',
      },
      {
        id: 'itp-sq2',
        category: 'pacing',
        scenario: 'Anda sedang di Section 2 (Structure, 25 menit untuk 40 soal) dan sudah menghabiskan 14 menit padahal baru di nomor 15. Apa langkah perbaikan tercepat?',
        choices: [
          'Percepat ritme ke ~25–30 detik/soal untuk Error Identification (No. 16–40) dengan langsung mengaudit 4 frasa bergaris bawah (Word Form → S-V → Parallel).',
          'Tetap baca pelan setiap kalimat 3 kali agar 100% yakin.',
          'Kosongkan 10 nomor terakhir agar tidak kena pengurangan nilai.',
          'Pindah mengerjakan Section 3 Reading terlebih dahulu.',
        ],
        correctIndex: 0,
        explanation: 'Di TOEFL ITP, peserta dilarang keras pindah seksi sebelum waktu habis, dan tidak ada penalti salah. Audit cepat 4 pola error tersering menyelamatkan 25 soal tersisa.',
      },
      {
        id: 'itp-sq3',
        category: 'execution',
        scenario: 'Saat mengerjakan Reading (5 wacana, 55 menit), strategi membaca mana yang paling konsisten menghasilkan skor ≥ 550?',
        choices: [
          'Baca seluruh wacana 1 sampai 5 dulu baru menjawab soal.',
          'Skim kalimat pertama tiap paragraf (~45 detik), lalu langsung jawab soal secara berurutan karena nomor soal mengikuti urutan paragraf.',
          'Kerjakan soal Inference paling pertama sebelum membaca satu kata pun.',
          'Hanya baca paragraf terakhir pada setiap wacana.',
        ],
        correctIndex: 1,
        explanation: 'Urutan soal TOEFL ITP mengikuti alur teks dari atas ke bawah. Skimming kalimat topik + mengerjakan berurutan menghemat 10–15 menit.',
      },
      {
        id: 'itp-sq4',
        category: 'scoring',
        scenario: 'Jika seorang peserta menjawab benar 38/50 Listening, 34/40 Structure, dan 38/50 Reading, mengapa meningkatkan Structure dari 25 ke 35 sering terasa paling mudah?',
        choices: [
          'Karena Structure hanya menguji ~15 pola tata bahasa berulang yang sangat dapat diprediksi dan dilatih lewat drilling.',
          'Karena Structure punya bobot 3 kali lebih besar daripada Reading.',
          'Karena semua jawaban Structure selalu huruf B atau C.',
          'Karena Structure boleh membuka kamus.',
        ],
        correctIndex: 0,
        explanation: 'Ketiga seksi berbobot seimbang di rumus konversi, namun Section 2 paling terpola secara matematis sehingga paling cepat didongkrak lewat latihan intensif.',
      },
      {
        id: 'itp-sq5',
        category: 'execution',
        scenario: 'Di Error Identification, kalimat berbunyi: "The quality of these imported coffee beans [A] are [B] carefully inspected [C] before [D] packaging." Mengapa [A] salah?',
        choices: [
          'Karena subjek sejatinya adalah "The quality" (tunggal), bukan "coffee beans" (objek preposisi "of"), sehingga harus "is".',
          'Karena kata "beans" tidak boleh jamak.',
          'Karena "carefully" harus menjadi "careful".',
          'Karena kalimat seharusnya tidak memakai "before".',
        ],
        correctIndex: 0,
        explanation: 'Jebakan #1 TOEFL ITP: menyisipkan frasa preposisi jamak ("of these imported coffee beans") di antara subjek tunggal dan verb-nya.',
      },
    ],
    logistics: {
      deliveryFormats: [
        'Paper-Based Test (PBT) dengan LJK di Authorized Test Center (kampus/pusat bahasa).',
        'TOEFL ITP Digital / Remote Proctoring (tes online resmi berpengawas dari rumah/pusat tes dengan hasil cepat).',
      ],
      scheduleSummary:
        'Tersedia rutin sepanjang tahun (1–4 kali per bulan) mengikuti jadwal masing-masing Authorized Test Center di seluruh Indonesia.',
      registrationWindow:
        'Pendaftaran umumnya ditutup 3–7 hari kerja sebelum tanggal ujian sesuai kuota pusat bahasa.',
      indonesiaOrganizers: [
        {
          name: 'IIEF (Indonesian International Education Foundation)',
          role: 'Country Master Distributor resmi ETS untuk TOEFL ITP di Indonesia',
          portalLabel: 'iief.or.id',
        },
        {
          name: 'Authorized Test Centers (LBI FIB UI, PPB UGM, CILACS UII, UPT Bahasa ITB/Unair/Unpad/UIN, dll.)',
          role: 'Pelaksana resmi ujian & penerbit Score Report resmi ETS',
          portalLabel: 'Cek direktori resmi di iief.or.id',
        },
      ],
      feesIndonesia: [
        {
          item: 'TOEFL ITP Official Test (PBT / Digital di Indonesia)',
          priceIdr: 'Rp550.000 – Rp750.000',
          note: 'Bervariasi tergantung test center, format luring/daring, dan layanan sertifikat resmi (Silver/Gold).',
        },
      ],
      feesGlobal: [
        {
          region: 'Internasional (Institusi Mitra ETS)',
          price: 'USD $45 – $65',
          note: 'Harga institusional berbeda di tiap negara.',
        },
      ],
      testDayRules: [
        'Bawa KTP/Paspor asli yang namanya identik dengan formulir pendaftaran.',
        'Dilarang keras mencoret buku soal (test booklet) pada format PBT; semua tanda dikerjakan hanya pada LJK.',
        'Dilarang membuka seksi sebelumnya atau melompat ke seksi berikutnya sebelum instruksi pengawas.',
        'Untuk versi Digital Remote, pastikan ruang sunyi, kamera menyala, mikrofon berfungsi, dan tidak ada layar kedua.',
      ],
      antiFraudNotice:
        'Waspada tawaran "TOEFL ITP Prediction" murah yang tidak diakui LPDP/BUMN! Pastikan pusat tes terdaftar di direktori resmi IIEF (iief.or.id) dan menerbitkan ETS Official Score Report.',
      checklistItems: [
        { id: 'itp-c1', phase: 'H-30', text: 'Pastikan instansi/kampus tujuan menerima TOEFL ITP (bukan TOEFL iBT/IELTS) dan cek skor minimalnya.' },
        { id: 'itp-c2', phase: 'H-30', text: 'Daftar melalui Authorized Test Center resmi yang tercantum di iief.or.id.' },
        { id: 'itp-c3', phase: 'H-7', text: 'Kerjakan minimal 2 simulasi 115 menit penuh tanpa jeda antar seksi untuk melatih stamina.' },
        { id: 'itp-c4', phase: 'H-1', text: 'Siapkan KTP/Paspor, pensil 2B + penghapus (untuk PBT) atau cek kestabilan internet & browser (untuk Digital).' },
        { id: 'itp-c5', phase: 'Hari-H', text: 'Hadir/login 30 menit lebih awal dan jaga fokus penuh sejak nomor 1 Listening.' },
      ],
    },
  },

  'toefl-ibt': {
    variantId: 'toefl-ibt',
    language: 'en',
    title: 'Panduan Lengkap & Strategi Lulus TOEFL iBT (Format 2026 + Transisi 0–120)',
    subtitle: 'ETS Computer-Adaptive · 4 Seksi (Reading, Listening, Writing, Speaking) · ~90 Menit',
    formatVersionLabel: 'Pembaruan Resmi ETS Januari 2026 (Skala 1.0–6.0 & Transisi 0–120)',
    totalQuestionsLabel: '~120 item adaptif & linear (4 seksi)',
    totalDurationMinutes: 90,
    officialOverview:
      'Mulai 21 Januari 2026, ETS merampingkan TOEFL iBT menjadi ~90 menit tanpa jeda dengan desain adaptif 2 tahap pada Reading & Listening, tugas Writing & Speaking yang lebih ringkas dan autentik, serta skala 1.0–6.0 (CEFR) yang selama masa transisi dilaporkan berdampingan dengan konversi 0–120.',
    sections: [
      {
        id: 'ibt-reading',
        order: 1,
        officialName: 'Section 1: Reading (Adaptive 2-Stage)',
        skillCategories: ['reading', 'vocab'],
        questionCount: 50,
        questionCountNote: 'Modul 1 (Routing) → Modul 2 (Adaptif): Complete the Words, Read in Daily Life, Academic Passage',
        durationMinutes: 30,
        idealSecPerQuestion: 36,
        scoringMax: 6,
        coreStudyTopics: [
          'Complete the Words (C-Test): melengkapi separuh akhir kata dalam paragraf akademik berdasarkan konteks makna, kolokasi, dan morfologi (-tion, -ive, -ed).',
          'Read in Daily Life: memahami email kampus, jadwal kegiatan, pengumuman beasiswa, dan pesan singkat secara cepat.',
          'Read an Academic Passage: ide pokok, detail tersurat, inferensi, fungsi retoris, dan kosakata akademik (AWL).',
        ],
        keyFormulasOrFrameworks: [
          'Kunci Adaptif Modul 1: akurasi di Modul 1 menentukan apakah Anda masuk jalur Modul 2 tingkat atas (potensi skor 5.0–6.0 / 100–120) — jangan terburu-buru di Modul 1!',
          'Pada Complete the Words, cek Part of Speech (Noun/Verb/Adj/Adv) sebelum menebak huruf akhir kata.',
        ],
        practiceViewTarget: 'lang-reading',
        practiceViewLabel: 'Buka Modul Reading & Vocab TOEFL iBT',
        questionTypes: [
          {
            id: 'ibt-r-ctw',
            code: 'Reading Task 1–3',
            title: 'Complete the Words, Daily Life Notices & Academic Passages',
            questionCountLabel: '~50 item',
            idealSecPerItem: 36,
            whatIsTested: 'Penguasaan ejaan/morfologi akademik, kecepatan baca teks harian, dan analisis paragraf ilmiah.',
            steps: [
              'Pada Complete the Words, baca 1 kalimat penuh sebelum melengkapi potongan huruf; perhatikan akhiran jamak (-s) dan tenses (-ed/-ing).',
              'Pada Academic Passage, petakan argumen utama tiap paragraf dan langsung eliminasi opsi yang menambahkan informasi di luar teks.',
            ],
            commonTraps: [
              'Salah menuliskan bentuk tunggal/jamak pada Complete the Words (mis. "researcher" padahal verb-nya "argue" → harus "researchers").',
            ],
            workedExample: {
              prompt: 'Complete the word: "Recent marine surveys indic___ that kelp forests absorb carbon rapidly."',
              choices: ['indicate', 'indicated', 'indication', 'indicating'],
              correctAnswer: 'indicate',
              tacticalBreakdown:
                'Subjek jamak "Recent marine surveys" diikuti fakta kini ("absorb") memerlukan kata kerja present jamak: "indicate".',
            },
            drillSectionId: 'reading',
            drillSubTypeId: 'reading-academic',
          },
        ],
      },
      {
        id: 'ibt-listening',
        order: 2,
        officialName: 'Section 2: Listening (Adaptive 2-Stage)',
        skillCategories: ['listening'],
        questionCount: 47,
        questionCountNote: 'Modul 1 → Modul 2: Choose a Response, Conversations, Announcements, Academic Talks',
        durationMinutes: 29,
        idealSecPerQuestion: 37,
        scoringMax: 6,
        coreStudyTopics: [
          'Listen & Choose a Response: memilih respons paling alami terhadap 1 kalimat kampus/sosial yang diucapkan sekali.',
          'Campus Conversations & Announcements: masalah mahasiswa (registrasi, lab, perpustakaan) dan detail jadwal/perubahan kebijakan.',
          'Academic Lectures: menangkap struktur kuliah (definisi → contoh → pengecualian) dan sikap/intonasi dosen (pragmatic understanding).',
        ],
        keyFormulasOrFrameworks: [
          'Catat dengan sistem 2 kolom pada kertas coretan resmi: [Konsep / Poin Utama] di kiri | [Contoh / Sikap Dosen] di kanan.',
          'Ingat: di TOEFL iBT, setelah klik Next di Listening Anda TIDAK bisa kembali ke nomor sebelumnya!',
        ],
        practiceViewTarget: 'lang-listening',
        practiceViewLabel: 'Buka Modul Listening TOEFL iBT',
        questionTypes: [
          {
            id: 'ibt-l-all',
            code: 'Listening Task 1–4',
            title: 'Responses, Campus Dialogs, Announcements & Lectures',
            questionCountLabel: '~47 item',
            idealSecPerItem: 37,
            whatIsTested: 'Pemahaman pragmatis, detail pengumuman, serta hubungan antar konsep dalam kuliah.',
            steps: [
              'Jangan menuliskan setiap kata dosen; catat kata benda inti, kata kontras ("However / Actually"), dan alasan contoh diberikan.',
              'Perhatikan nada suara saat dosen berhenti sejenak atau tertawa ringan — sering menjadi soal "Why does the professor say this?"',
            ],
            commonTraps: [
              'Memilih opsi yang terdengar benar secara umum namun tidak pernah disebutkan di kuliah.',
            ],
            workedExample: {
              prompt: 'Professor: "Vertical farms slash water use by 95%—sounds great, right? Until you look at the electricity bill for LEDs." What is the professor\'s attitude?',
              choices: [
                'Fully enthusiastic about vertical farming',
                'Skeptical because high electricity demand offsets water savings',
                'Confused about how LED lights work',
                'Uninterested in water conservation',
              ],
              correctAnswer: 'Skeptical because high electricity demand offsets water savings',
              tacticalBreakdown:
                'Pertanyaan retoris "sounds great, right? Until..." adalah sinyal kontras klasik bahwa dosen bersikap kritis/skeptis.',
            },
            drillSectionId: 'listening',
            drillSubTypeId: 'listening-lecture',
          },
        ],
      },
      {
        id: 'ibt-writing',
        order: 3,
        officialName: 'Section 3: Writing (Linear)',
        skillCategories: ['writing', 'grammar'],
        questionCount: 12,
        questionCountNote: 'Build a Sentence (~10 item) · Write an Email (1) · Write for an Academic Discussion (1) [+ Referensi Integrated Task]',
        durationMinutes: 23,
        idealSecPerQuestion: 115,
        scoringMax: 6,
        coreStudyTopics: [
          'Build a Sentence: menyusun potongan kata acak menjadi kalimat gramatikal sempurna (menguji sintaksis, klausa relatif, dan urutan adverbia).',
          'Write an Email: menulis email kampus/profesional ringkas yang menjawab seluruh 3 poin instruksi dengan register sopan.',
          'Write for an Academic Discussion (10 mnt, ≥ 110 kata): menanggapi pertanyaan profesor + minimal 1 pendapat teman sekelas dengan argumen dan contoh baru yang tajam.',
          'Referensi Integrated Writing (Format Klasik): membandingkan 3 klaim Reading vs 3 bantahan Lecture secara objektif.',
        ],
        keyFormulasOrFrameworks: [
          'Template Academic Discussion (10 menit): 1 mnt baca → 7 mnt tulis (Posisi + rujuk teman kelas → Alasan utama + contoh konkret → Antisipasi argumen lawan) → 2 mnt cek grammar & ejaan.',
          'Jangan mengulang kata teman sekelas secara mentah; tambahkan perspektif konkret dari dunia nyata/kampus.',
        ],
        practiceViewTarget: 'lang-studio',
        practiceViewLabel: 'Buka Studio Writing TOEFL iBT',
        questionTypes: [
          {
            id: 'ibt-w-all',
            code: 'Writing Task 1–3',
            title: 'Build a Sentence, Email & Academic Discussion',
            questionCountLabel: '~12 item',
            idealSecPerItem: 115,
            whatIsTested: 'Ketepatan sintaksis, kejelasan komunikasi email, serta kohesi & elaborasi argumen akademik.',
            steps: [
              'Pada Write an Email, buat ceklis mental 3 poin permintaan prompt agar tidak ada satu pun yang terlewat.',
              'Pada Academic Discussion, langsung nyatakan posisi di kalimat pertama sambil menyebut nama teman sekelas (mis. "While Omar raises a valid concern...").',
              'Sisakan 90 detik terakhir khusus memeriksa Subject-Verb Agreement, tenses, dan salah ketik.',
            ],
            commonTraps: [
              'Menulis di bawah 100 kata pada Academic Discussion atau hanya merangkum ulang pendapat teman tanpa kontribusi ide baru.',
            ],
            workedExample: {
              prompt: 'Academic Discussion: Should universities mandate an AI literacy course?',
              correctAnswer: 'I agree with Claire that a mandatory course is valuable, even though Omar notes tools evolve fast. Focusing on durable verification principles rather than one app keeps the course relevant...',
              tacticalBreakdown:
                'Langsung merujuk dua teman kelas dengan struktur konsesif ("even though..."), lalu menghadirkan sudut pandang orisinal ("durable principles").',
            },
            drillSectionId: 'writing',
            drillSubTypeId: 'writing-discussion',
          },
        ],
      },
      {
        id: 'ibt-speaking',
        order: 4,
        officialName: 'Section 4: Speaking (Linear)',
        skillCategories: ['speaking'],
        questionCount: 11,
        questionCountNote: 'Listen & Repeat (~7 item) · Take an Interview (~4 pertanyaan) [+ Latihan Independent/Integrated di Studio]',
        durationMinutes: 8,
        idealSecPerQuestion: 44,
        scoringMax: 6,
        coreStudyTopics: [
          'Listen & Repeat: mengulang kalimat kampus/akademik secara persis dengan intonasi, word stress, dan artikulasi bersih.',
          'Take an Interview: menjawab rangkaian pertanyaan wawancara autentik secara spontan, runtut, dan penuh alasan/contoh.',
          'Penguatan Delivery (tempo stabil, minim "umm/uh"), Language Use (variasi grammar lisan), dan Topic Development.',
        ],
        keyFormulasOrFrameworks: [
          'Trik Listen & Repeat: pecah kalimat menjadi 2–3 "chunks" (frasa bermakna) di kepala — jangan menghafal huruf per huruf!',
          'Trik Interview / Independent (45 dtk): Detik 0–10 Jawaban langsung → Detik 10–30 Alasan + contoh singkat → Detik 30–45 Penutup/alasan kedua.',
        ],
        practiceViewTarget: 'lang-studio',
        practiceViewLabel: 'Buka Studio Speaking TOEFL iBT',
        questionTypes: [
          {
            id: 'ibt-sp-all',
            code: 'Speaking Task 1–2',
            title: 'Listen & Repeat + Take an Interview',
            questionCountLabel: '~11 item',
            idealSecPerItem: 44,
            whatIsTested: 'Kejelasan pengucapan, akurasi sintaksis spontan, kelancaran, dan pengembangan ide lisan.',
            steps: [
              'Berbicara dengan volume stabil menghadap mikrofon (jangan terlalu dekat hingga berdesis).',
              'Jika salah ucap satu kata, langsung perbaiki singkat dan terus maju — jangan berhenti diam lebih dari 2 detik.',
            ],
            commonTraps: [
              'Mencoba berbicara terlalu cepat sehingga konsonan akhir (-s, -ed, -t) hilang dan menurunkan skor Delivery.',
            ],
            workedExample: {
              prompt: 'Interview Q: "Do you prefer studying alone or in a small group?"',
              correctAnswer: 'Personally, I prefer studying alone first for two reasons. First, I can control my own pace on difficult topics like statistics. Second, solo sessions minimize off-topic distractions.',
              tacticalBreakdown:
                'Posisi langsung tegas ("for two reasons"), disertai penanda urutan ("First... Second...") dan contoh spesifik yang mudah dinilai penilai ETS.',
            },
            drillSectionId: 'speaking',
            drillSubTypeId: 'speaking-independent',
          },
        ],
      },
    ],
    scoring: {
      mode: 'ibt-adaptive-2026',
      scaleLabel: 'Skala 1.0–6.0 (CEFR) & Transisi 0–120',
      passingRuleSummary:
        'Skor per seksi & rata-rata keseluruhan berskala 1.0–6.0 (kelipatan 0.5) yang setara langsung dengan CEFR, disertai konversi 0–120 selama masa transisi. Kampus global umumnya mensyaratkan 4.5–5.0 (setara 85–100/120).',
      totalPassMin: 4.5,
      totalMax: 6.0,
      noWrongPenalty: true,
      mechanismBullets: [
        'Skor keseluruhan = rata-rata 4 seksi (Reading, Listening, Writing, Speaking) dibulatkan ke kelipatan 0.5 terdekat (1.0–6.0).',
        'Masa transisi ETS menampilkan skor pembanding 0–120 (tiap seksi 0–30) sehingga pelamar universitas tetap mudah mencocokkan syarat lama maupun baru.',
        'MyBest Scores menggabungkan skor seksi tertinggi Anda dari semua tes resmi dalam 2 tahun terakhir.',
      ],
      benchmarks: [
        { scoreRange: '4.0 (≈ 72–84 / 120)', label: 'CEFR B2 Awal', usage: 'Syarat minimal program S1 & pertukaran pelajar internasional.' },
        { scoreRange: '4.5 – 5.0 (≈ 85–104 / 120)', label: 'CEFR B2+ / C1', usage: 'Syarat mayoritas S2/S3 global, LPDP Luar Negeri, & Fulbright.' },
        { scoreRange: '5.5 – 6.0 (≈ 105–120 / 120)', label: 'CEFR C1+ / C2', usage: 'Kompetitif untuk universitas Ivy League, Oxford/Cambridge, & fellowship riset.' },
      ],
      calculatorSections: [
        { id: 'r', label: 'Reading (Skala 1.0–6.0)', maxRaw: 60, maxScaled: 6, unitLabel: 'poin (×0.1)' },
        { id: 'l', label: 'Listening (Skala 1.0–6.0)', maxRaw: 60, maxScaled: 6, unitLabel: 'poin (×0.1)' },
        { id: 'w', label: 'Writing (Skala 1.0–6.0)', maxRaw: 60, maxScaled: 6, unitLabel: 'poin (×0.1)' },
        { id: 's', label: 'Speaking (Skala 1.0–6.0)', maxRaw: 60, maxScaled: 6, unitLabel: 'poin (×0.1)' },
      ],
    },
    strategyQuiz: [
      {
        id: 'ibt-sq1',
        category: 'scoring',
        scenario: 'Pada format TOEFL iBT adaptif 2026, mengapa akurasi tinggi pada Modul 1 Reading & Listening sangat krusial?',
        choices: [
          'Karena Modul 1 menentukan apakah Anda diarahkan ke Modul 2 tingkat atas yang membuka plafon skor tertinggi (5.0–6.0 / 100+).',
          'Karena Modul 2 tidak dinilai sama sekali.',
          'Karena Modul 1 boleh dikerjakan sambil membuka kamus.',
          'Karena jawaban salah di Modul 1 mengurangi skor Speaking.',
        ],
        correctIndex: 0,
        explanation: 'Pada desain multistage adaptive, performa Modul 1 bertindak sebagai routing menuju Modul 2 mudah atau sulit; masuk jalur atas sangat menentukan potensi skor maksimum.',
      },
      {
        id: 'ibt-sq2',
        category: 'pacing',
        scenario: 'Di TOEFL iBT Writing Academic Discussion (10 menit), waktu tersisa 2 menit dan Anda sudah menulis 135 kata. Apa yang paling baik dilakukan?',
        choices: [
          'Terus menambah 1 paragraf baru secara tergesa-gesa hingga detik ke-0 tanpa membaca ulang.',
          'Hentikan penambahan ide baru, lalu gunakan 2 menit terakhir untuk menyunting grammar (tenses, S-V, artikel) dan ejaan.',
          'Hapus kalimat pembuka dan ganti seluruh opini Anda.',
          'Biarkan saja dan langsung tekan Submit.',
        ],
        correctIndex: 1,
        explanation: '135 kata yang padat, terstruktur, dan bersih dari kesalahan grammar jauh lebih tinggi skornya dibanding 200 kata yang penuh salah ketik dan kalimat terputus.',
      },
      {
        id: 'ibt-sq3',
        category: 'execution',
        scenario: 'Saat menghadapi soal Listen & Repeat di Speaking TOEFL iBT, teknik terbaik agar tidak lupa bagian belakang kalimat adalah...',
        choices: [
          'Mencoba menghafal huruf ejaan setiap kata satu per satu.',
          'Memecah kalimat menjadi 2–3 kelompok makna (chunking) dan meniru ritme intonasi pembicara.',
          'Menerjemahkan kalimat ke bahasa Indonesia lalu menerjemahkannya kembali ke bahasa Inggris.',
          'Menulis seluruh kalimat terlebih dahulu di kertas.',
        ],
        correctIndex: 1,
        explanation: 'Memori kerja manusia jauh lebih efektif menyimpan 2–3 frasa bermakna (chunks) daripada 14 kata lepas.',
      },
      {
        id: 'ibt-sq4',
        category: 'distractor',
        scenario: 'Pada Listening TOEFL iBT, mengapa Anda harus benar-benar yakin sebelum menekan tombol Next & Confirm?',
        choices: [
          'Karena di seksi Listening TOEFL iBT, peserta tidak dapat kembali ke pertanyaan sebelumnya.',
          'Karena menekan Next memotong waktu seksi Writing.',
          'Karena suara akan diulang otomatis jika ragu.',
          'Karena opsi jawaban akan berubah acak.',
        ],
        correctIndex: 0,
        explanation: 'Berbeda dengan Reading di dalam satu modul, Listening bersifat maju searah tanpa tombol Back.',
      },
      {
        id: 'ibt-sq5',
        category: 'execution',
        scenario: 'Saat tes TOEFL iBT di pusat tes, peserta lain mulai berbicara keras di seksi Speaking sementara Anda masih mengerjakan Listening/Writing. Cara terbaik mengatasinya adalah...',
        choices: [
          'Meminta pengawas menghentikan tes peserta lain.',
          'Memakai headset peredam suara dengan pas, berlatih simulasi dengan suara latar tipis sebelum Hari-H, dan fokus pada catatan Anda.',
          'Melepas headset dan menunggu ruangan sunyi.',
          'Berbicara pelan seperti berbisik saat giliran Speaking Anda.',
        ],
        correctIndex: 1,
        explanation: 'Di ruang tes iBT, peserta bisa mulai di menit berbeda; membiasakan fokus dengan headset & volume suara mantap adalah persiapan wajib Hari-H.',
      },
    ],
    logistics: {
      deliveryFormats: [
        'TOEFL iBT Test Center (berbasis komputer di pusat tes resmi ETS seluruh Indonesia).',
        'TOEFL iBT Home Edition (daring dari rumah dengan pengawas live online 24/7 — pastikan kampus tujuan menerimanya).',
      ],
      scheduleSummary:
        'Tersedia hampir setiap minggu sepanjang tahun (> 60 jadwal tes/tahun di test center, dan hampir tiap hari untuk Home Edition).',
      registrationWindow:
        'Disarankan mendaftar minimal 1–2 bulan sebelum batas akhir pendaftaran universitas/beasiswa (pendaftaran < 7 hari kena biaya keterlambatan ~$40).',
      indonesiaOrganizers: [
        {
          name: 'ETS (Educational Testing Service) — Portal Resmi Global',
          role: 'Pemilik ujian, akun pendaftaran utama, & pengiriman skor ke kampus',
          portalLabel: 'ets.org/toefl',
        },
        {
          name: 'ITC Indonesia & Jaringan ETS Preferred Network',
          role: 'Mitra resmi pembelian voucher IDR & jaringan test center di Indonesia',
          portalLabel: 'itc-indonesia.com',
        },
      ],
      feesIndonesia: [
        {
          item: 'Pendaftaran Resmi TOEFL iBT (Indonesia)',
          priceIdr: 'Rp3.300.000 – Rp3.750.000',
          note: 'Tergantung kurs USD (~$205–$225) atau voucher resmi IDR mitra ETS.',
        },
        {
          item: 'Biaya Reschedule / Late Registration (Opsional)',
          priceIdr: '~$40 (Late) / ~$60 (Reschedule)',
          note: 'Ubah jadwal minimal 4 hari penuh sebelum hari tes.',
        },
      ],
      feesGlobal: [
        {
          region: 'Amerika Serikat / Global Standar',
          price: 'USD $205 – $275',
          note: 'Tarif berbeda per negara lokasi tes di situs ETS.',
        },
      ],
      testDayRules: [
        'Wajib membawa PASPOR asli yang masih berlaku (ID utama paling aman untuk TOEFL iBT di Indonesia) dengan nama persis seperti akun ETS.',
        'Tidak ada jeda istirahat terjadwal pada format ringkas ~90 menit — gunakan toilet sebelum check-in.',
        'Kertas coretan & pensil disediakan pusat tes (untuk Home Edition wajib memakai papan tulis mini/kertas dalam map plastik + spidol hapus).',
      ],
      antiFraudNotice:
        'Daftar HANYA melalui akun pribadi di ets.org atau voucher resmi ITC Indonesia. Skor TOEFL iBT dikirim langsung secara elektronik dari ETS ke universitas (maksimal 4 kampus gratis saat pendaftaran).',
      checklistItems: [
        { id: 'ibt-c1', phase: 'H-30', text: 'Pastikan paspor masih berlaku minimal 6 bulan & nama di akun ETS 100% identik.' },
        { id: 'ibt-c2', phase: 'H-30', text: 'Pilih 4 kode institusi penerima skor gratis sebelum hari ujian di akun ETS.' },
        { id: 'ibt-c3', phase: 'H-7', text: 'Latih 2 kali simulasi penuh ~90 menit tanpa jeda termasuk mengetik cepat (Writing) & berbicara keras (Speaking).' },
        { id: 'ibt-c4', phase: 'H-1', text: 'Cek konfirmasi lokasi test center atau lakukan Equipment Check (Home Edition).' },
        { id: 'ibt-c5', phase: 'Hari-H', text: 'Tiba 30 menit lebih awal dengan Paspor asli dan lakukan pemanasan 5 menit bahasa Inggris sebelum masuk.' },
      ],
    },
  },

  ielts: {
    variantId: 'ielts',
    language: 'en',
    title: 'Panduan Lengkap & Strategi Lulus IELTS Academic',
    subtitle: 'IDP & British Council · 4 Seksi (L-R-W-S) · Band 0.0–9.0 · ~2 Jam 45 Menit',
    formatVersionLabel: 'Standar Resmi IELTS Academic (+ Fitur One Skill Retake)',
    totalQuestionsLabel: '40 Listening + 40 Reading + 2 Writing + 3 Part Speaking',
    totalDurationMinutes: 165,
    officialOverview:
      'IELTS Academic menguji 4 keterampilan bahasa Inggris secara menyeluruh dengan beragam aksen (UK, Australia, Amerika Utara, Selandia Baru) dan wawancara Speaking tatap muka langsung dengan penguji resmi.',
    sections: [
      {
        id: 'ielts-listening',
        order: 1,
        officialName: 'Section 1: Listening (Part 1–4)',
        skillCategories: ['listening'],
        questionCount: 40,
        questionCountNote: '4 Bagian × 10 soal (berurutan dari mudah ke sulit: Sosial → Monolog Umum → Diskusi Kampus → Kuliah Akademik)',
        durationMinutes: 30,
        idealSecPerQuestion: 45,
        scoringMax: 9,
        coreStudyTopics: [
          'Part 1 (Dialog Sosial): ejaan nama, nomor telepon, kode pos, tanggal, harga, & koreksi mendadak pembicara ("Actually, make that 15th").',
          'Part 2 (Monolog Umum): Map/Plan Labelling (arah mata angin, opposite, adjacent to, beyond) & fasilitas publik.',
          'Part 3 (Diskusi 2–3 Mahasiswa/Dosen): sikap setuju/tidak setuju, Matching, dan Multiple Choice berparafrase.',
          'Part 4 (Kuliah Akademik Tanpa Jeda): Note/Summary Completion mengikuti kata penanda struktur (signposting).',
        ],
        keyFormulasOrFrameworks: [
          'Cek BATAS KATA di instruksi sebelum audio jalan (mis. "ONE WORD AND/OR A NUMBER") — kelebihan 1 kata = langsung salah!',
          'Mode Komputer: hanya ada 2 menit cek di akhir (ketik langsung saat mendengar). Mode Kertas: ada +10 menit menyalin ke lembar jawab.',
        ],
        practiceViewTarget: 'lang-listening',
        practiceViewLabel: 'Buka Modul Listening IELTS',
        questionTypes: [
          {
            id: 'ielts-l-types',
            code: 'Part 1–4 (40 Soal)',
            title: 'Form/Note Completion, Map Labelling & Multiple Choice',
            questionCountLabel: '40 soal',
            idealSecPerItem: 45,
            whatIsTested: 'Ketelitian ejaan, orientasi peta, pengenalan parafrase, dan penangkapan koreksi pembicara.',
            steps: [
              'Manfaatkan 30 detik pra-baca untuk menggarisbawahi kata kunci & memprediksi kelas kata yang hilang (Noun/Number/Adj).',
              'Pada Map Labelling, langsung cari titik "You are here / Entrance" sebelum audio dimulai.',
              'Perhatikan ejaan Inggris/Amerika (keduanya diterima) serta huruf -s untuk kata benda jamak.',
            ],
            commonTraps: [
              'Self-correction trap: pembicara menyebut angka/hari pertama lalu meralatnya 2 detik kemudian.',
              'Lupa huruf jamak (-s) pada Note Completion saat kalimat menuntut bentuk plural.',
            ],
            workedExample: {
              prompt: 'Audio: "The workshop fee was £45 last term, oh wait—for student members it\'s reduced to £32." Note: Student fee: £___',
              correctAnswer: '32',
              tacticalBreakdown:
                '£45 adalah tarif lama (distraktor); frasa koreksi "oh wait—for student members" mengunci jawaban £32.',
            },
            drillSectionId: 'listening',
            drillSubTypeId: 'form-completion',
          },
        ],
      },
      {
        id: 'ielts-reading',
        order: 2,
        officialName: 'Section 2: Academic Reading (Passage 1–3)',
        skillCategories: ['reading', 'vocab'],
        questionCount: 40,
        questionCountNote: '3 Wacana Panjang (13 + 13 + 14 soal) — TIDAK ada waktu tambahan transfer jawaban!',
        durationMinutes: 60,
        idealSecPerQuestion: 90,
        scoringMax: 9,
        coreStudyTopics: [
          'True / False / Not Given (fakta) vs Yes / No / Not Given (opini penulis) — pembeda PALING sering menjatuhkan skor peserta!',
          'Matching Headings (cocokkan ide pokok seluruh paragraf, bukan 1 kata yang kebetulan sama).',
          'Summary Completion, Matching Features/Information, Diagram Labelling, dan Multiple Choice.',
          'Kosakata parafrase akademik (sinonim konteks: rapid → dramatic, decline → dwindle, trigger → prompt).',
        ],
        keyFormulasOrFrameworks: [
          'Anggaran 60 menit progresif (karena teks makin sulit): Passage 1 = 15 mnt → Passage 2 = 20 mnt → Passage 3 = 23 mnt → Cek 2 mnt.',
          'Beda FALSE vs NOT GIVEN: FALSE = teks secara tegas MENYANGKAL/BERTENTANGAN dengan pernyataan; NOT GIVEN = teks TIDAK MEMBERI CUKUP INFO untuk membuktikan benar atau salah (jangan pakai pengetahuan luar!).',
        ],
        practiceViewTarget: 'lang-reading',
        practiceViewLabel: 'Buka Modul Reading & Vocab IELTS',
        questionTypes: [
          {
            id: 'ielts-r-tfng',
            code: 'Passage 1–3 (TFNG / Headings / Summary)',
            title: 'True/False/Not Given, Matching Headings & Summary Completion',
            questionCountLabel: '40 soal',
            idealSecPerItem: 90,
            whatIsTested: 'Ketepatan verifikasi klaim, pemetaan gagasan utama paragraf, dan pengenalan parafrase.',
            steps: [
              'Jangan baca seluruh wacana terlebih dahulu — pindai judul + paragraf 1 (30 dtk), lalu baca 2–3 pertanyaan dulu dan lakukan scanning nama/angka/istilah kunci.',
              'Pada TFNG, perhatikan kata penentu tingkat ("all", "only", "first", "more than") — satu kata pengubah ekstrem sering mengubah TRUE menjadi FALSE.',
              'Pada Matching Headings, baca kalimat pertama, kedua, dan kalimat terakhir paragraf lalu cocokkan maknanya secara utuh.',
            ],
            commonTraps: [
              'Memilih FALSE padahal teks sama sekali tidak membandingkan kedua hal tersebut (seharusnya NOT GIVEN).',
              'Pada Matching Headings, terjebak memilih judul yang sekadar mengulang 1 kata contoh di tengah paragraf.',
            ],
            workedExample: {
              prompt: 'Text: "Solar output surged from 6% in 2010 to 35% in 2024." Statement: "Solar energy became the cheapest source of electricity in 2024." (T/F/NG?)',
              choices: ['TRUE', 'FALSE', 'NOT GIVEN'],
              correctAnswer: 'NOT GIVEN',
              tacticalBreakdown:
                'Teks hanya menyebut lonjakan pangsa listrik (6% → 35%), TIDAK membahas harga/biaya termurah sama sekali → NOT GIVEN.',
            },
            drillSectionId: 'reading',
            drillSubTypeId: 'tfng',
          },
        ],
      },
      {
        id: 'ielts-writing',
        order: 3,
        officialName: 'Section 3: Academic Writing (Task 1 & Task 2)',
        skillCategories: ['writing', 'grammar'],
        questionCount: 2,
        questionCountNote: 'Task 1 (≥ 150 kata · bobot 1/3 · 20 mnt) + Task 2 (≥ 250 kata · bobot 2/3 · 40 mnt)',
        durationMinutes: 60,
        idealSecPerQuestion: 1800,
        scoringMax: 9,
        coreStudyTopics: [
          'Task 1 Report: Line/Bar/Pie Chart, Table, Process Diagram (Passive Voice), dan Map Comparison — WAJIB memuat paragraf OVERVIEW yang jelas dan nol opini pribadi!',
          'Task 2 Essay: 5 tipe wajib (Opinion, Discussion Both Views, Advantages/Disadvantages, Problem-Solution, Two-Part Question).',
          '4 Kriteria Rubrik Resmi (masing-masing 25%): Task Achievement/Response (TA/TR), Coherence & Cohesion (CC), Lexical Resource (LR), Grammatical Range & Accuracy (GRA).',
        ],
        keyFormulasOrFrameworks: [
          'Bobot Task 2 adalah 2 KALI LIPAT Task 1! Disarankan alokasikan 40 menit penuh untuk Task 2 (boleh kerjakan Task 2 dulu agar tidak kehabisan waktu) dan 20 menit untuk Task 1.',
          'Rumus Task 2 Band 7.5+: Paragraf 1 (Parafrase + Thesis jelas) → Paragraf 2 (Ide 1 + Alasan + Contoh) → Paragraf 3 (Ide 2 / Kontras + Contoh) → Paragraf 4 (Kesimpulan tanpa ide baru).',
        ],
        practiceViewTarget: 'lang-studio',
        practiceViewLabel: 'Buka Studio Writing IELTS',
        questionTypes: [
          {
            id: 'ielts-w-t12',
            code: 'Task 1 & Task 2',
            title: 'Academic Data/Process Report & Discursive Essay',
            questionCountLabel: '2 tugas (150+ & 250+ kata)',
            idealSecPerItem: 1800,
            whatIsTested: 'Kemampuan merangkum tren data secara objektif dan membangun argumen esai kohesif berstandar akademik.',
            steps: [
              'Gunakan 3–5 menit pertama untuk merancang kerangka poin sebelum mengetik/menulis.',
              'Di Task 1, wajib tulis paragraf "Overall, ..." yang merangkum 2–3 tren terbesar tanpa mencantumkan angka detail dulu.',
              'Di Task 2, gunakan hedging akademik ("tends to", "may contribute to") dan variasi kalimat kompleks (klausa relatif, konsesif, kondisional).',
            ],
            commonTraps: [
              'Task 1 tanpa paragraf Overview langsung membatasi Task Achievement di Band 5!',
              'Menghafal frasa klise kaku ("Nowadays, with the rapid development of technology...") yang tidak nyambung dengan prompt.',
            ],
            workedExample: {
              prompt: 'Task 1 Overview contoh (Data Energi 2010–2024):',
              correctAnswer: 'Overall, the energy mix underwent a decisive shift away from coal toward solar and wind power, while hydropower remained completely unchanged throughout the period.',
              tacticalBreakdown:
                'Langsung menangkap 2 tren utama terbesar tanpa membanjiri angka mentah — syarat wajib Band 7.0–8.0.',
            },
            drillSectionId: 'writing',
            drillSubTypeId: 'writing-essay',
          },
        ],
      },
      {
        id: 'ielts-speaking',
        order: 4,
        officialName: 'Section 4: Speaking (Wawancara 3 Part)',
        skillCategories: ['speaking'],
        questionCount: 3,
        questionCountNote: 'Part 1 Intro (4–5 mnt) · Part 2 Cue Card (1 mnt prep + 2 mnt bicara) · Part 3 Abstract Discussion (4–5 mnt)',
        durationMinutes: 14,
        idealSecPerQuestion: 280,
        scoringMax: 9,
        coreStudyTopics: [
          'Part 1: Pertanyaan keseharian (rumah, studi/kerja, hobi, rutinitas) — jawab 2–4 kalimat memakai rumus P-R-E (Point + Reason + Example).',
          'Part 2: Monolog 2 menit penuh dari Cue Card (4 bullet points) dengan 1 menit persiapan catatan kata kunci.',
          'Part 3: Diskusi analitis dua arah tentang isu masyarakat/pendidikan/teknologi — berbicara secara umum & komparatif, bukan cerita pribadi.',
          '4 Kriteria Band: Fluency & Coherence (FC), Lexical Resource (LR), Grammatical Range & Accuracy (GRA), Pronunciation (P).',
        ],
        keyFormulasOrFrameworks: [
          'Di Part 2, gunakan 60 detik persiapan untuk menulis 4 kata kunci + 1 cerita momen spesifik (bukan kalimat panjang) agar lancar sampai tanda berhenti penguji di menit ke-2.',
          'Aksen lokal (Indonesia) TIDAK mengurangi skor Pronunciation selama kejelasan bunyi, word stress, dan intonasi mudah dipahami!',
        ],
        practiceViewTarget: 'lang-studio',
        practiceViewLabel: 'Buka Studio Speaking IELTS',
        questionTypes: [
          {
            id: 'ielts-sp-parts',
            code: 'Part 1, 2 & 3',
            title: 'Interview, 2-Minute Cue Card & Abstract Discussion',
            questionCountLabel: '3 bagian (11–14 menit)',
            idealSecPerItem: 280,
            whatIsTested: 'Kelancaran alami, kekayaan kolokasi idiomatik, fleksibilitas tenses, dan intonasi yang jelas.',
            steps: [
              'Di Part 1, hindari jawaban satu kata ("Yes" / "Reading") — kembangkan dengan alasan & kebiasaan konkret.',
              'Di Part 2, jika 4 poin cue card selesai di menit 1:30, lanjutkan dengan refleksi perasaan atau rencana masa depan hingga penguji memotong.',
              'Di Part 3, gunakan struktur seimbang ("On the one hand... At the same time...") untuk menunjukkan kedalaman analitis.',
            ],
            commonTraps: [
              'Menghafal skrip jawaban utuh — penguji terlatih langsung mendeteksi nada hafalan dan menurunkan skor Fluency.',
            ],
            workedExample: {
              prompt: 'Part 3: "Should employers pay for staff training, or should workers manage it themselves?"',
              correctAnswer: 'I\'d say it has to be a shared responsibility. Employers benefit directly when retraining existing staff on new systems, while individuals should keep building transferable skills to stay resilient.',
              tacticalBreakdown:
                'Langsung mengambil posisi bernuansa ("shared responsibility") dan memakai kolokasi Band 8 ("transferable skills", "stay resilient").',
            },
            drillSectionId: 'speaking',
            drillSubTypeId: 'speaking-cue-card',
          },
        ],
      },
    ],
    scoring: {
      mode: 'ielts-band-9',
      scaleLabel: 'Band 0.0–9.0 (Target Umum ≥ 6.5 / Pascasarjana ≥ 7.0)',
      passingRuleSummary:
        'Skor Overall = rata-rata 4 Band (L, R, W, S) dibulatkan ke kelipatan 0.5 terdekat (.25 → .5; .75 → naik 1.0). Banyak kampus/beasiswa juga menetapkan minimal sub-band (mis. tiap skill ≥ 6.0).',
      totalPassMin: 6.5,
      totalMax: 9.0,
      noWrongPenalty: true,
      mechanismBullets: [
        'Contoh pembulatan resmi: L 7.0 + R 7.0 + W 6.0 + S 6.5 = 26.5 ÷ 4 = 6.625 → dibulatkan menjadi Band 6.5 (sedangkan 6.75 dibulatkan ke 7.0!).',
        'IELTS Reading Academic butuh sekitar 23/40 untuk Band 6.0, 27/40 untuk Band 6.5, dan 30/40 untuk Band 7.0.',
        'Fitur One Skill Retake memungkinkan mengulang 1 skill saja (pada tes komputer) dalam 60 hari tanpa mengulang 3 skill lainnya.',
      ],
      benchmarks: [
        { scoreRange: 'Band 6.0', label: 'Competent User (B2)', usage: 'Syarat minimal S1 luar negeri & program fondasi.' },
        { scoreRange: 'Band 6.5', label: 'Competent–Good (B2+)', usage: 'Syarat mayoritas S2 luar negeri (UK, Australia, Eropa) & LPDP.' },
        { scoreRange: 'Band 7.0 – 8.0+', label: 'Good–Very Good (C1)', usage: 'Syarat S3/PhD, kedokteran/hukum, beasiswa AAS/Chevening, & imigrasi.' },
      ],
      calculatorSections: [
        { id: 'l', label: 'Listening (0–40 benar → Band)', maxRaw: 40, maxScaled: 9, minPassScaled: 6, unitLabel: 'soal benar' },
        { id: 'r', label: 'Reading (0–40 benar → Band)', maxRaw: 40, maxScaled: 9, minPassScaled: 6, unitLabel: 'soal benar' },
        { id: 'w', label: 'Writing (Estimasi Band 0–9)', maxRaw: 18, maxScaled: 9, minPassScaled: 6, unitLabel: '×0.5 Band' },
        { id: 's', label: 'Speaking (Estimasi Band 0–9)', maxRaw: 18, maxScaled: 9, minPassScaled: 6, unitLabel: '×0.5 Band' },
      ],
    },
    strategyQuiz: [
      {
        id: 'ielts-sq1',
        category: 'distractor',
        scenario: 'Di IELTS Reading, teks hanya menyatakan "Perpustakaan baru dibuka pukul 08.00." Pernyataan soal: "Perpustakaan baru lebih besar daripada perpustakaan lama." Apa jawabannya?',
        choices: ['TRUE', 'FALSE', 'NOT GIVEN', 'NO'],
        correctIndex: 2,
        explanation: 'Teks sama sekali tidak menyebut ukuran kedua perpustakaan. Jangan berasumsi "baru pasti lebih besar" → jawabannya NOT GIVEN.',
      },
      {
        id: 'ielts-sq2',
        category: 'pacing',
        scenario: 'Di IELTS Writing (60 menit total untuk Task 1 & Task 2), mengapa banyak mentor menyarankan membatasi Task 1 ketat di 20 menit atau mengerjakan Task 2 dulu?',
        choices: [
          'Karena Task 2 berbobot 2/3 (67%) dari nilai Writing, sementara Task 1 hanya 1/3 (33%).',
          'Karena Task 1 tidak dinilai jika Task 2 selesai.',
          'Karena Task 2 hanya butuh 100 kata.',
          'Karena Task 1 selalu berupa pilihan ganda.',
        ],
        correctIndex: 0,
        explanation: 'Kehabisan waktu di Task 2 langsung menjatuhkan skor Writing secara drastis karena bobotnya dua kali lipat Task 1.',
      },
      {
        id: 'ielts-sq3',
        category: 'scoring',
        scenario: 'Peserta meraih L 7.0, R 6.5, W 6.5, S 7.0 (rata-rata 6.75). Berapa Band Overall resminya?',
        choices: ['Band 6.5', 'Band 6.75', 'Band 7.0', 'Band 7.5'],
        correctIndex: 2,
        explanation: 'Sesuai aturan pembulatan IELTS, angka .75 selalu dibulatkan ke atas menuju bilangan bulat berikutnya (6.75 → Band 7.0).',
      },
      {
        id: 'ielts-sq4',
        category: 'execution',
        scenario: 'Pada IELTS Listening mode Komputer (Computer-delivered), berapa menit waktu tambahan untuk mengecek jawaban di akhir audio?',
        choices: ['10 menit seperti mode kertas', '2 menit saja — jawaban harus langsung diketik sambil mendengarkan', '15 menit', 'Tidak ada waktu cek sama sekali'],
        correctIndex: 1,
        explanation: 'Di IELTS komputer Anda mengetik langsung di layar, sehingga hanya diberi 2 menit pemeriksaan akhir (sedangkan mode kertas diberi 10 menit menyalin ke LJK).',
      },
      {
        id: 'ielts-sq5',
        category: 'execution',
        scenario: 'Di IELTS Writing Task 1 Academic, elemen tunggal apa yang JIKA tidak ada hampir pasti menahan skor Task Achievement di Band 5?',
        choices: [
          'Opini pribadi penulis tentang penyebab data.',
          'Paragraf Overview yang merangkum tren/fitur utama secara menyeluruh.',
          'Menyebutkan 100% setiap angka kecil yang ada di tabel.',
          'Menuliskan kesimpulan sepanjang 100 kata.',
        ],
        correctIndex: 1,
        explanation: 'Rubrik resmi IELTS mewajibkan "clear overview" untuk mencapai Band 7+, dan melarang memasukkan opini pribadi pada Task 1.',
      },
    ],
    logistics: {
      deliveryFormats: [
        'IELTS on Computer (hasil keluar cepat 1–5 hari, tersedia hampir setiap hari, mendukung fitur One Skill Retake).',
        'IELTS on Paper (hasil ~13 hari; Speaking tetap tatap muka atau panggilan video HD di pusat tes).',
      ],
      scheduleSummary:
        'Sangat fleksibel — format komputer tersedia hampir setiap hari (hingga 3 sesi/hari) di kota-kota besar Indonesia; format kertas 2–4 kali/bulan.',
      registrationWindow:
        'Disarankan daftar 3–4 minggu sebelum tanggal pilihan agar mendapat slot jam Speaking yang nyaman.',
      indonesiaOrganizers: [
        {
          name: 'IDP Education Indonesia',
          role: 'Penyelenggara & pemilik resmi IELTS di Indonesia',
          portalLabel: 'ielts.idp.com/indonesia',
        },
        {
          name: 'British Council Indonesia (termasuk mitra IALF)',
          role: 'Penyelenggara & pemilik resmi IELTS di Indonesia',
          portalLabel: 'britishcouncilfoundation.id/ujian/ielts',
        },
      ],
      feesIndonesia: [
        { item: 'IELTS Regular (Academic / General Training)', priceIdr: 'Rp3.600.000', note: 'Tarif sama untuk mode Computer maupun Paper (tarif resmi dapat disesuaikan berkala).' },
        { item: 'IELTS for UKVI (Visa Inggris)', priceIdr: '~Rp4.060.000', note: 'Khusus keperluan aplikasi visa studi/kerja UKVI.' },
        { item: 'IELTS One Skill Retake (Opsional)', priceIdr: '~Rp1.800.000 – Rp2.100.000', note: 'Khusus tes komputer bila ingin memperbaiki 1 skill dalam 60 hari.' },
      ],
      feesGlobal: [
        { region: 'Inggris / Australia / Amerika Serikat', price: '£205 – £220 / AUD $445 / USD $255 – $310', note: 'Disesuaikan oleh pusat tes lokal.' },
      ],
      testDayRules: [
        'Wajib membawa identitas yang dipakai saat pendaftaran (sangat disarankan Paspor asli bagi pelamar luar negeri/beasiswa).',
        'Tidak ada jeda antara Listening, Reading, dan Writing (~2 jam 40 menit beruntun); sesi Speaking dilaksanakan di hari yang sama atau ±7 hari dari tes tulis.',
        'Foto biometrik dan pemindaian sidik jari dilakukan saat check-in di pusat tes.',
      ],
      antiFraudNotice:
        'Pendaftaran IELTS di Indonesia hanya sah melalui IDP Indonesia, British Council Indonesia, atau mitra tes resminya (seperti IALF). TRF resmi diverifikasi institusi langsung melalui IELTS Results Service.',
      checklistItems: [
        { id: 'ielts-c1', phase: 'H-30', text: 'Pastikan memilih IELTS Academic (bukan General Training) dan cek apakah kampus membutuhkan UKVI.' },
        { id: 'ielts-c2', phase: 'H-30', text: 'Tentukan mode Computer vs Paper dan berlatih simulasi sesuai mode pilihan tersebut.' },
        { id: 'ielts-c3', phase: 'H-7', text: 'Lakukan 2 kali simulasi penuh L+R+W (160 menit nonstop) + 2 sesi latihan Speaking 14 menit.' },
        { id: 'ielts-c4', phase: 'H-1', text: 'Cek email konfirmasi jadwal tes tulis & jam wawancara Speaking serta siapkan Paspor/KTP asli.' },
        { id: 'ielts-c5', phase: 'Hari-H', text: 'Hadir 45 menit sebelum sesi registrasi biometrik; bawa botol minum bening tanpa label.' },
      ],
    },
  },

  toeic: {
    variantId: 'toeic',
    language: 'en',
    title: 'Panduan Lengkap & Strategi Lulus TOEIC Listening & Reading',
    subtitle: 'ETS / ITC Indonesia · 7 Part Resmi · 200 Soal · 120 Menit · Skala 10–990',
    formatVersionLabel: 'Standar Resmi ETS TOEIC L&R (Format Mutakhir 4 Aksen)',
    totalQuestionsLabel: '200 soal pilihan ganda (100 Listening + 100 Reading)',
    totalDurationMinutes: 120,
    officialOverview:
      'TOEIC Listening & Reading mengukur kecakapan komunikasi bahasa Inggris di dunia kerja internasional (kantor, rapat, perjalanan dinas, logistik, SDM, keuangan) dengan tempo 200 soal dalam 120 menit — ujian ketahanan fokus & kecepatan baca tertinggi.',
    productiveNote:
      'ETS/ITC juga menyediakan tes terpisah TOEIC Speaking & Writing. Di Leksika Anda dapat mengasah simulasi L&R penuh sekaligus kosakata bisnis & korespondensi.',
    sections: [
      {
        id: 'toeic-listening',
        order: 1,
        officialName: 'Section 1: Listening (Part 1–4 · 100 Soal)',
        skillCategories: ['listening'],
        questionCount: 100,
        questionCountNote: 'Part 1 Foto (6) · Part 2 Q-Response (25) · Part 3 Conversations (39) · Part 4 Short Talks (30)',
        durationMinutes: 45,
        idealSecPerQuestion: 27,
        scoringMax: 495,
        coreStudyTopics: [
          '4 aksen resmi ETS: Amerika (US), Inggris (UK), Kanada (CA), dan Australia (AU).',
          'Part 1 (6 foto): pembedaan aksi berlangsung ("is being loaded") vs keadaan diam ("are stacked on the shelf").',
          'Part 2 (25 Q-Response): 3 opsi (A/B/C) tanpa teks — kuasai WH-questions & jawaban tidak langsung ("Where is the report?" → "Ask Linda, she had it last").',
          'Part 3 & 4 (69 soal): dialog 2–3 orang + pengumuman kantor/pesan suara/rapat, termasuk soal grafik/tabel & maksud tersirat ("What does the speaker mean when he says...?").',
        ],
        keyFormulasOrFrameworks: [
          'Kunci Part 3 & 4 (WAJIB): Baca 3 pertanyaan SEBELUM audio diputar (saat audio membacakan instruksi/pertanyaan set sebelumnya) — selalu melangkah 1 langkah di depan kaset!',
          'Di Part 2, jika sebuah opsi mengulang kata persis atau bunyi mirip dari pertanyaan, curigai 90% sebagai jebakan!',
        ],
        practiceViewTarget: 'lang-listening',
        practiceViewLabel: 'Buka Modul Listening TOEIC',
        questionTypes: [
          {
            id: 'toeic-l-p12',
            code: 'Part 1 & Part 2 (No. 1–31)',
            title: 'Photographs & Question-Response',
            questionCountLabel: '31 soal',
            idealSecPerItem: 18,
            whatIsTested: 'Verifikasi detail visual kerja dan keluwesan menangkap jawaban langsung maupun tidak langsung.',
            steps: [
              'Di Part 1, pindai objek utama & posisi orang sebelum audio jalan; eliminasi kalimat "is being + V3" jika tidak ada manusia di foto!',
              'Di Part 2, fokus 2 kata pertama pertanyaan (Who/When/Where/Why/How long/Did/Could) lalu waspadai jawaban tak langsung yang logis.',
            ],
            commonTraps: [
              'Homophone / similar sound: "coffee" vs "copy", "hire" vs "higher", "board" vs "bored".',
            ],
            workedExample: {
              prompt: 'Part 2 Audio: "Didn\'t you reserve the conference room for 2 PM?"',
              choices: [
                '(A) Yes, it\'s a very large room.',
                '(B) Actually, Sarah moved the meeting online.',
                '(C) At the reception desk.',
              ],
              correctAnswer: '(B) Actually, Sarah moved the meeting online.',
              tacticalBreakdown:
                '(A) mengulang kata "room" tapi tidak menjawab soal reservasi; (C) menjawab "Where"; (B) adalah jawaban tidak langsung yang alami khas TOEIC Part 2.',
            },
            drillSectionId: 'listening',
            drillSubTypeId: 'part2-response',
          },
          {
            id: 'toeic-l-p34',
            code: 'Part 3 & Part 4 (No. 32–100)',
            title: 'Workplace Conversations, Short Talks & Graphic Questions',
            questionCountLabel: '69 soal',
            idealSecPerItem: 28,
            whatIsTested: 'Menangkap peran pembicara, masalah kerja, tindakan lanjutan, serta menghubungkan audio dengan tabel/grafik.',
            steps: [
              'Gunakan 8 detik jeda untuk membaca 3 pertanyaan (abaikan dulu 4 opsi kecuali sangat pendek).',
              'Pada soal Grafik, lihat bagian grafik yang TIDAK disebut langsung di audio — audio akan menyebut kolom kiri, jawaban ada di kolom kanan (mis. audio sebut "Room B" → jawaban "2:30 PM").',
            ],
            commonTraps: [
              'Tertinggal di 1 soal lalu gagal membaca pertanyaan set berikutnya (efek domino). Jika terlewat, segera tebak dan pindah ke set berikutnya!',
            ],
            workedExample: {
              prompt: 'Schedule Table: Workshop A (10:00), Workshop B (13:30), Workshop C (15:00). Audio: "Since our flight lands at noon, let\'s attend the earliest session after lunch."',
              choices: ['(A) Workshop A', '(B) Workshop B', '(C) Workshop C', '(D) Keynote'],
              correctAnswer: '(B) Workshop B',
              tacticalBreakdown:
                'Audio tidak menyebut huruf "B", melainkan syarat waktu "earliest after noon/lunch" yang merujuk ke 13:30 = Workshop B.',
            },
            drillSectionId: 'listening',
            drillSubTypeId: 'part3-conversation',
          },
        ],
      },
      {
        id: 'toeic-reading',
        order: 2,
        officialName: 'Section 2: Reading (Part 5–7 · 100 Soal)',
        skillCategories: ['grammar', 'vocab', 'reading'],
        questionCount: 100,
        questionCountNote: 'Part 5 Incomplete Sentences (30) · Part 6 Text Completion (16) · Part 7 Passages (54: Single 29 + Double/Triple 25)',
        durationMinutes: 75,
        idealSecPerQuestion: 45,
        scoringMax: 495,
        coreStudyTopics: [
          'Kosakata bisnis inti: invoice, reimbursement, itinerary, renovation, deadline, compliance, merger, warranty, vacancy, dispatch.',
          'Part 5 (30 soal): 60% soal Grammar (Part of Speech / Word Family, Preposition vs Conjunction, Pronoun, Verb Tense/Voice) + 40% Kosakata Bisnis.',
          'Part 6 (4 teks × 4 soal): melengkapi email/memo termasuk 1 soal sisipan 1 kalimat utuh per teks.',
          'Part 7 (54 soal): Single Passages (chat, iklan, email, artikel) + 2 Double Passages + 3 Triple Passages (cross-referencing 3 dokumen sekaligus!).',
        ],
        keyFormulasOrFrameworks: [
          'Anggaran WAJIB 75 Menit (kunci tembus 800+!): Part 5 MAKSIMAL 10–12 menit (20–24 dtk/soal!) → Part 6 MAKSIMAL 8 menit → Part 7 PENUH 55 menit (1 mnt/soal)!',
          'Trik 5 Detik Part 5: LIHAT 4 OPSI DULU! Jika keempat opsi satu akar kata (produce / product / productive / productively), itu soal Part of Speech — cukup lihat 2 kata kiri & kanan blank tanpa membaca seluruh kalimat!',
        ],
        practiceViewTarget: 'lang-reading',
        practiceViewLabel: 'Buka Modul Reading & Grammar TOEIC',
        questionTypes: [
          {
            id: 'toeic-r-p56',
            code: 'Part 5 & Part 6 (No. 101–146)',
            title: 'Incomplete Sentences (Trik 20 Detik) & Text Completion',
            questionCountLabel: '46 soal',
            idealSecPerItem: 24,
            whatIsTested: 'Kecepatan analisis kelas kata (Word Family), konjungsi vs preposisi, dan kohesi paragraf email.',
            steps: [
              'Lihat opsi dulu: Word Family? Cek posisi sintaksis kiri-kanan (mis. "the ___ report" → butuh Adjective).',
              'Bedakan Preposisi + Noun Phrase (despite, because of, during) vs Konjungsi + Klausa S+V (although, because, while).',
              'Di Part 6 soal sisipan kalimat, baca tepat 1 kalimat sebelum dan 1 kalimat sesudah blank (cek kata tunjuk "This / However / Therefore").',
            ],
            commonTraps: [
              'Membaca seluruh kalimat panjang Part 5 berulang kali hingga menghabiskan 25 menit dan kehabisan waktu di Part 7!',
            ],
            workedExample: {
              prompt: 'All regional managers must submit their quarterly forecasts ___ Friday at 5:00 PM.',
              choices: ['(A) until', '(B) by', '(C) during', '(D) while'],
              correctAnswer: '(B) by',
              tacticalBreakdown:
                'Untuk tenggat waktu 1 kali aksi ("submit"), wajib pakai "by" (paling lambat), sedangkan "until" untuk aksi berkelanjutan (stay/work until).',
            },
            drillSectionId: 'reading',
            drillSubTypeId: 'part5-grammar',
          },
          {
            id: 'toeic-r-p7',
            code: 'Part 7 (No. 147–200)',
            title: 'Single, Double & Triple Business Passages',
            questionCountLabel: '54 soal',
            idealSecPerItem: 60,
            whatIsTested: 'Memindai detail dokumen kantor dan menyilangkan informasi antar 2–3 dokumen (email + faktur + jadwal).',
            steps: [
              'Cek jenis dokumen dulu (Header: To/From/Date/Subject) lalu baca pertanyaan sebelum memindai teks.',
              'Pada Double/Triple Passages, hampir selalu ada 1–2 soal lintas-dokumen (mis. nama pelanggan di Email 1 dicocokkan ke tabel harga di Dokumen 2 untuk mencari kode diskon di Dokumen 3).',
            ],
            commonTraps: [
              'Membaca tanggal/nama pada email pertama tanpa mengecek revisi/pembatalan di email balasan kedua!',
            ],
            workedExample: {
              prompt: 'Doc 1 (Catalog): Model X = $400 (10% off orders > 5 units). Doc 2 (Order Email): "Please ship 8 units of Model X." How much discount applies?',
              choices: ['0%', '5%', '10%', '20%'],
              correctAnswer: '10%',
              tacticalBreakdown:
                'Cross-reference: jumlah pesanan (8 unit di Dokumen 2) > batas syarat (5 unit di Dokumen 1) → diskon 10%.',
            },
            drillSectionId: 'reading',
            drillSubTypeId: 'part7-reading',
          },
        ],
      },
    ],
    scoring: {
      mode: 'toeic-990',
      scaleLabel: 'Skala 10–990 (Target Kerja ≥ 650 / Profesional ≥ 785)',
      passingRuleSummary:
        'Skor Total = Listening (5–495) + Reading (5–495). Tidak ada penalti salah; target kompetitif BUMN/multinasional Indonesia umumnya 650–800+.',
      totalPassMin: 700,
      totalMax: 990,
      noWrongPenalty: true,
      mechanismBullets: [
        'Skor Listening (5–495) dan Reading (5–495) dihitung dengan kelipatan 5 berbasis konversi IRT ETS.',
        'Rata-rata peserta Indonesia jauh lebih mudah meraih 400+ di Listening daripada di Reading karena kehabisan waktu di 20 soal terakhir Part 7.',
        'Menjaga ritme Part 5–6 ≤ 20 menit adalah kunci tunggal menaikkan skor Reading hingga +80–120 poin.',
      ],
      benchmarks: [
        { scoreRange: '550 – 780', label: 'CEFR B1 (Working Proficiency)', usage: 'Syarat kelulusan politeknik/kampus vokasi & rekrutmen staf perusahaan.' },
        { scoreRange: '785 – 940', label: 'CEFR B2 (International Professional)', usage: 'Standar manajerial, maskapai, perbankan, & perusahaan Jepang/global.' },
        { scoreRange: '945 – 990', label: 'CEFR C1 (Executive Fluency)', usage: 'Komunikasi bisnis lintas negara tanpa hambatan.' },
      ],
      calculatorSections: [
        { id: 'l', label: 'Listening (Part 1–4 · 100 soal)', maxRaw: 100, maxScaled: 495, unitLabel: 'soal benar' },
        { id: 'r', label: 'Reading (Part 5–7 · 100 soal)', maxRaw: 100, maxScaled: 495, unitLabel: 'soal benar' },
      ],
    },
    strategyQuiz: [
      {
        id: 'toeic-sq1',
        category: 'pacing',
        scenario: 'Berapa alokasi waktu ideal untuk menyelesaikan Part 5 (30 soal) dan Part 6 (16 soal) agar tidak kehabisan waktu di Part 7 (54 soal)?',
        choices: [
          '40 menit untuk Part 5–6 dan 35 menit untuk Part 7.',
          'Maksimal 20 menit total untuk Part 5–6 (Part 5 ≤ 12 mnt, Part 6 ≤ 8 mnt), menyisakan 55 menit penuh untuk Part 7.',
          'Kerjakan Part 5 saja pelan-pelan selama 30 menit.',
          'Lewati Part 5 dan baru kerjakan di 5 menit terakhir.',
        ],
        correctIndex: 1,
        explanation: 'Part 7 menyumbang 54% soal Reading dengan teks panjang & multi-dokumen; memangkas waktu Part 5 lewat trik Part of Speech adalah kunci menuntaskan 100 soal.',
      },
      {
        id: 'toeic-sq2',
        category: 'execution',
        scenario: 'Di Part 5, keempat opsi adalah (A) negotiate, (B) negotiation, (C) negotiable, (D) negotiably. Apa langkah tercepat menjawabnya?',
        choices: [
          'Baca seluruh kalimat dari awal sampai akhir dua kali.',
          'Cek 2 kata tepat sebelum & sesudah titik-titik untuk menentukan Part of Speech (Noun/Verb/Adj/Adv) yang dibutuhkan dalam 10 detik.',
          'Cari kata yang paling panjang hurufnya.',
          'Terjemahkan semua kata bisnis di kalimat ke bahasa Indonesia.',
        ],
        correctIndex: 1,
        explanation: 'Saat 4 opsi berasal dari satu Word Family, Anda tidak perlu menerjemahkan seluruh kalimat — struktur sintaksis di sekitar blank langsung menentukan jawabannya.',
      },
      {
        id: 'toeic-sq3',
        category: 'distractor',
        scenario: 'Di TOEIC Listening Part 1, sebuah foto menunjukkan ruang rapat KOSONG dengan kursi tertata rapi. Audio berkata: "(A) Chairs are being arranged around a table." Benar atau salah?',
        choices: [
          'BENAR karena kursi memang tersusun rapi.',
          'SALAH — bentuk pasif progresif "are being + V3" mewajibkan ada ORANG yang sedang melakukan aksi tersebut di foto!',
          'BENAR jika ada proyektor di ruangan.',
          'Tergantung aksen pembicara.',
        ],
        correctIndex: 1,
        explanation: 'Jebakan klasik Part 1: "are being arranged" berarti sedang ditata oleh seseorang saat ini; foto kosong seharusnya memakai "have been arranged / are arranged".',
      },
      {
        id: 'toeic-sq4',
        category: 'execution',
        scenario: 'Kapan waktu terbaik membaca 3 pertanyaan Part 3 & Part 4 Listening?',
        choices: [
          'Setelah audio dialog selesai diputar sepenuhnya.',
          'Sebelum audio dimulai (memanfaatkan jeda 8 detik instruksi atau akhir set sebelumnya).',
          'Bersamaan dengan saat menandai jawaban Part 5.',
          'Tidak perlu membaca pertanyaan, cukup hafalkan audio.',
        ],
        correctIndex: 1,
        explanation: 'Membaca 3 pertanyaan sebelum audio diputar membuat telinga Anda langsung menyaring informasi target begitu pembicara menyebutkannya.',
      },
      {
        id: 'toeic-sq5',
        category: 'distractor',
        scenario: 'Di Part 7 Double Passage, mengapa Anda selalu harus memeriksa tanggal & catatan pada Dokumen 2 sebelum menjawab?',
        choices: [
          'Karena Dokumen 2 sering berisi koreksi, perubahan jadwal, atau balasan yang membatalkan sebagian isi Dokumen 1.',
          'Karena Dokumen 1 tidak pernah memiliki jawaban.',
          'Karena semua soal hanya menanyakan nama pengirim.',
          'Karena Dokumen 2 selalu lebih pendek.',
        ],
        correctIndex: 0,
        explanation: 'Soal lintas-dokumen (cross-referencing) hampir selalu menguji ketelitian melihat pembaruan/revisi antara dua dokumen bisnis.',
      },
    ],
    logistics: {
      deliveryFormats: [
        'TOEIC Listening & Reading Public Test (berbasis kertas/LJK atau komputer di pusat tes ITC & mitra universitas).',
        'TOEIC Institutional Test (khusus kampus/perusahaan lewat ITC Indonesia).',
      ],
      scheduleSummary:
        'Public Test tersedia rutin tiap bulan di kota besar Indonesia melalui ITC Indonesia; Institutional Test sesuai jadwal kampus/perusahaan.',
      registrationWindow:
        'Pendaftaran online ditutup sekitar 5–7 hari kerja sebelum tanggal ujian melalui platform resmi ITC.',
      indonesiaOrganizers: [
        {
          name: 'ITC (International Test Center) Indonesia',
          role: 'Perwakilan & Country Master Distributor resmi ETS untuk TOEIC di Indonesia',
          portalLabel: 'itc-indonesia.com / smartcart.itc-indonesia.com',
        },
      ],
      feesIndonesia: [
        { item: 'TOEIC Listening & Reading (Public Test)', priceIdr: 'Rp675.000', note: 'Tarif resmi ITC Indonesia (dapat berubah sesuai kebijakan ETS/ITC).' },
        { item: 'TOEIC Speaking & Writing (Terpisah)', priceIdr: 'Rp1.452.000', note: 'Speaking saja Rp990.000 · Writing saja Rp770.000.' },
      ],
      feesGlobal: [
        { region: 'Jepang / Korea Selatan / Eropa', price: '¥7.810 (~Rp810rb) / USD $100 – $150', note: 'Sangat populer di Jepang & Korea sebagai syarat rekrutmen.' },
      ],
      testDayRules: [
        'Bawa KTP/SIM/Paspor asli yang masih berlaku dan bukti pendaftaran resmi.',
        'Dilarang mencoret buku soal (test booklet) pada format LJK; seluruh jawaban diisi menggunakan pensil 2B.',
        'Tidak ada jeda istirahat antara Listening (45 mnt) dan Reading (75 mnt) — total 2 jam nonstop!',
      ],
      antiFraudNotice:
        'Sertifikat TOEIC resmi (Official Score Report / Certificate) di Indonesia diterbitkan oleh ETS melalui ITC Indonesia dengan kode verifikasi resmi.',
      checklistItems: [
        { id: 'toeic-c1', phase: 'H-30', text: 'Daftar jadwal Public Test resmi via portal ITC Indonesia.' },
        { id: 'toeic-c2', phase: 'H-30', text: 'Latih stamina 200 soal penuh (120 menit) minimal 2 kali dengan batas Part 5–6 ≤ 20 menit.' },
        { id: 'toeic-c3', phase: 'H-7', text: 'Biasakan telinga dengan aksen UK & Australia (bukan hanya aksen US) di modul Listening.' },
        { id: 'toeic-c4', phase: 'H-1', text: 'Siapkan KTP/Paspor asli, pensil 2B, penghapus, dan istirahat penuh agar fokus 2 jam nonstop.' },
        { id: 'toeic-c5', phase: 'Hari-H', text: 'Tiba 30 menit lebih awal dan jaga ritme baca pertanyaan Part 3–4 sebelum audio berjalan.' },
      ],
    },
  },
};
