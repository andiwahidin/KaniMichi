import type { SkillTopicUnit } from '../../types/skillTopic';

export const EN_SKILL_TOPICS: SkillTopicUnit[] = [
  // =========================================================================
  // ENGLISH READING (TOEFL ITP / iBT / IELTS / TOEIC)
  // =========================================================================
  {
    id: 'en-read-main-idea',
    language: 'en',
    skill: 'reading',
    examTags: ['toefl-itp', 'toefl-ibt', 'ielts', 'toeic'],
    order: 1,
    code: 'Reading · Topik 1',
    title: 'Main Idea, Primary Purpose & Matching Headings',
    subtitle: 'Menangkap gagasan utama wacana akademik maupun dokumen bisnis dalam ≤ 45 detik.',
    estimatedMinutes: 15,
    targetSecPerItem: 45,
    passMinPct: 75,
    concept: {
      overview:
        'Soal Main Idea menanyakan tema sentral keseluruhan teks atau tujuan utama penulis menulis paragraf. Kesalahan terbesar peserta adalah membaca kata demi kata dari awal sampai akhir lalu terkecoh oleh detail kecil di tengah paragraf.',
      whatExaminersTest:
        'Kemampuan membedakan gagasan payung (umbrella statement) yang merangkum seluruh teks dibandingkan contoh spesifik atau klaim yang terlalu luas.',
      corePoints: [
        {
          heading: 'Struktur Kalimat Topik Akademik (Deduktif)',
          detail:
            'Pada 80% wacana TOEFL/IELTS, gagasan utama berada di kalimat ke-1 atau ke-2 paragraf pertama, lalu ditegaskan ulang di kalimat penutup paragraf terakhir.',
        },
        {
          heading: 'Pola Kontras (Namun / However Pivot)',
          detail:
            'Jika kalimat pertama menyatakan opini lama lalu kalimat ke-2 memakai "However", "Yet", atau "In reality", gagasan utama ada SETELAH kata kontras tersebut.',
        },
        {
          heading: 'Uji Skala: Terlalu Sempit vs Terlalu Luas',
          detail:
            'Opsi yang hanya menyebut 1 contoh dari paragraf 2 terlalu sempit; opsi yang memakai kata ekstrem ("all", "always", "proves forever") terlalu luas.',
        },
      ],
      formulasOrTemplates: [
        'Skim 3 Titik: Kalimat 1 Paragraf 1 + Kalimat 1 Tiap Paragraf Tengah + Kalimat Terakhir Teks',
        'Rumus Eliminasi: Coret opsi Too Narrow (1 detail) & Too Broad (klaim berlebih)',
      ],
      signalWords: [
        { term: 'However / Yet / Nevertheless', meaning: 'Penanda pergeseran ke argumen inti penulis' },
        { term: 'Primarily / Chiefly / Mainly', meaning: 'Kata kunci soal Main Idea / Purpose' },
        { term: 'Therefore / Consequently', meaning: 'Simpulan utama yang merangkum sebab-akibat' },
        { term: 'For instance / Such as', meaning: 'Detail pendukung — JANGAN jadikan Main Idea' },
      ],
    },
    workedExample: {
      title: 'Contoh Soal Main Idea (Gaya TOEFL & IELTS)',
      stimulusText:
        'For decades, urban planners treated rainwater as a nuisance to be drained away as quickly as possible through concrete pipes. However, as extreme storms intensify, cities like Rotterdam and Singapore are redesigning streets into "sponge corridors"—porous pavements, sunken plazas, and bioswales that absorb runoff locally. Beyond preventing flash floods, these green infrastructures replenish groundwater and cool urban heat islands during dry summers.',
      questionPrompt: 'What is the main idea of the passage?',
      choices: [
        '(A) Concrete drainage pipes are no longer manufactured in Rotterdam.',
        '(B) Modern cities are replacing rapid-drainage models with absorbent green infrastructure to manage storms and heat.',
        '(C) Singapore has hotter summers than most European cities.',
        '(D) Sunken plazas are cheaper to build than traditional highways.',
      ],
      correctAnswerLabel: '(B) Modern cities are replacing rapid-drainage models with absorbent green infrastructure to manage storms and heat.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Baca Kalimat Pertama & Cari Kata Pivot',
          detail:
            'Kalimat 1 menyebut pendekatan lama (concrete pipes). Kalimat 2 langsung dibuka dengan "However"—tanda gagasan utama dimulai di sini: kota modern beralih ke "sponge corridors" yang menyerap air.',
        },
        {
          stepTitle: 'Langkah 2 — Cek Kalimat Penutup untuk Cakupan Utuh',
          detail:
            'Kalimat terakhir menambahkan manfaat ganda: mencegah banjir bandang + mengisi air tanah + mendinginkan panas kota.',
        },
        {
          stepTitle: 'Langkah 3 — Cocokkan Cakupan dengan Opsi',
          detail:
            'Opsi (B) merangkum pergeseran dari drainase cepat ke infrastruktur hijau penyerap air beserta manfaat badai & panas—persis mencakup seluruh paragraf.',
        },
      ],
      distractorAnalysis: [
        '(A) Salah (Fakta menyimpang): Teks tidak menyebut pipa beton berhenti diproduksi.',
        '(C) Salah (Perbandingan tak berdasar): Tidak ada perbandingan suhu Singapura vs Eropa.',
        '(D) Salah (Detail tak disebut): Biaya pembangunan dibandingkan jalan tol tidak dibahas.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Kerjakan soal Main Idea paling terakhir jika berada dalam satu set wacana panjang—setelah mengerjakan soal detail, otak Anda sudah otomatis memahami garis besar teks.',
        'Garis bawahi subjek berulang (repeated nouns/synonyms); jawaban Main Idea hampir selalu mengandung parafrase subjek yang paling sering muncul.',
        'Batasi waktu maksimal 45 detik per nomor Main Idea agar tidak menggerus waktu soal inferensi.',
      ],
      commonTraps: [
        'Terjebak opsi yang kalimatnya persis sama (copy-paste) dengan teks, padahal hanya membahas contoh kecil di tengah paragraf.',
        'Memilih opsi yang hanya benar untuk paragraf pertama namun mengabaikan pergeseran "However" di paragraf kedua.',
      ],
      comprehensionCheck: [
        {
          id: 'en-read-mi-chk1',
          question:
            'Jika kalimat 1 paragraf menyatakan teori lama dan kalimat 2 diawali kata "However, recent studies reveal...", di mana gagasan utama penulis berada?',
          choices: [
            'Pada kalimat 1 saja karena selalu paling penting',
            'Setelah kata kontras "However" yang memuat temuan baru penulis',
            'Pada contoh angka di tengah paragraf',
          ],
          correctIndex: 1,
          explanation:
            'Kata pivot kontras ("However", "Yet", "In contrast") menandakan pergeseran ke argumen sentral penulis.',
        },
        {
          id: 'en-read-mi-chk2',
          question: 'Mengapa opsi yang hanya mengulang contoh "For instance, ..." harus dicoret pada soal Main Idea?',
          choices: [
            'Karena termasuk kategori Too Narrow (detail pendukung, bukan payung utama)',
            'Karena selalu menggunakan tata bahasa yang salah',
            'Karena panjang kalimatnya terlalu pendek',
          ],
          correctIndex: 0,
          explanation:
            'Detail contoh hanya mendukung argumen, tidak merangkum keseluruhan wacana.',
        },
      ],
    },
    practice: {
      instructions:
        'Terapkan teknik Skim 3 Titik dan uji Too Narrow vs Too Broad pada 4 soal tipe Main Idea & Purpose berikut. Target lulus minimal 75% (3/4 benar).',
      drillVariantId: 'toefl-itp',
      questions: [
        {
          id: 'en-read-mi-q1',
          stimulusText:
            'Although bees receive most of the credit for pollinating crops, nocturnal moths play an equally vital role that scientists have only recently quantified. Working in darkness across meadows and orchards, moths carry pollen over longer distances than daytime insects, connecting isolated plant populations and boosting genetic diversity.',
          prompt: 'What is the main purpose of this passage?',
          choices: [
            'To argue that bees are declining due to pesticides',
            'To highlight the overlooked ecological importance of nocturnal moths in pollination',
            'To compare the wing anatomy of moths and bees',
            'To explain why orchards should remain unlit at night',
          ],
          correctIndex: 1,
          explanationId:
            'Setelah kata "Although", gagasan utamanya menyoroti peran vital ngengat malam yang baru terukur dalam penyerbukan jarak jauh dan keanekaragaman genetik.',
        },
        {
          id: 'en-read-mi-q2',
          stimulusText:
            'MEMO — To: All Logistics Staff. Starting May 1, warehouse scanners will switch from paper manifests to real-time RFID tagging. While the transition requires a two-hour training session this Friday, the new system will cut inventory audit times by 60% and eliminate manual entry errors.',
          prompt: 'Why was this memo written?',
          choices: [
            'To announce a company-wide holiday on May 1',
            'To inform staff about switching to an RFID inventory system and its training',
            'To complain about staff making manual errors',
            'To advertise RFID scanners to external clients',
          ],
          correctIndex: 1,
          explanationId:
            'Memo bisnis selalu menempatkan tujuan utama di kalimat awal: mengumumkan peralihan ke sistem RFID beserta jadwal pelatihan singkat.',
        },
        {
          id: 'en-read-mi-q3',
          stimulusText:
            'Early silent films were rarely watched in silence. Theaters hired live pianists, percussionists, or full orchestras to interpret emotional shifts and mask the loud whirr of early projectors. Over time, studios even distributed official musical cue sheets so audiences nationwide experienced consistent dramatic pacing.',
          prompt: 'Which title best summarizes the passage?',
          choices: [
            'How Live Music Shaped the Silent Film Experience',
            'The Invention of Modern Digital Projectors',
            'Why Pianists Earned More Than Film Directors',
            'The Decline of Symphony Orchestras in Europe',
          ],
          correctIndex: 0,
          explanationId:
            'Seluruh kalimat membahas peran musik langsung (pianis, orkestra, cue sheets) dalam membentuk pengalaman menonton film bisu.',
        },
        {
          id: 'en-read-mi-q4',
          stimulusText:
            'Deep-sea hydrothermal vents were once thought too toxic and dark to sustain complex life. Yet expeditions since 1977 have uncovered thriving ecosystems of tube worms and blind shrimp fueled not by sunlight, but by chemosynthetic bacteria converting sulfur compounds into energy.',
          prompt: 'What is the central idea of the paragraph?',
          choices: [
            'Sunlight penetrates deeper into the ocean than previously believed.',
            'Tube worms migrate to shallow reefs during winter.',
            'Thriving deep-sea ecosystems survive without sunlight through bacterial chemosynthesis.',
            'Deep-sea expeditions ended after 1977 due to high costs.',
          ],
          correctIndex: 2,
          explanationId:
            'Kata pivot "Yet" memperkenalkan temuan utama: ekosistem laut dalam dapat berkembang tanpa sinar matahari berkat bakteri kemosintesis.',
        },
      ],
    },
  },
  {
    id: 'en-read-detail-tfng',
    language: 'en',
    skill: 'reading',
    examTags: ['ielts', 'toefl-itp', 'toefl-ibt', 'toeic'],
    order: 2,
    code: 'Reading · Topik 2',
    title: 'Factual Detail, Scanning & True / False / Not Given',
    subtitle: 'Membedakan pernyataan Benar, Salah (Kontradiksi), dan Tidak Disebutkan tanpa terkecoh asumsi pribadi.',
    estimatedMinutes: 16,
    targetSecPerItem: 55,
    passMinPct: 75,
    concept: {
      overview:
        'Soal Detail (TOEFL/TOEIC) dan True/False/Not Given (IELTS) menguji ketelitian memverifikasi fakta teks. Kunci mutlaknya: dilarang memakai pengetahuan umum di luar teks—semua bukti harus ditemukan melalui parafrase di dalam paragraf.',
      whatExaminersTest:
        'Ketepatan membedakan FALSE (teks secara langsung membantah pernyataan) dari NOT GIVEN (teks sama sekali tidak memberi informasi untuk mengonfirmasi maupun membantah).',
      corePoints: [
        {
          heading: 'Teknik Anchor Keyword Scanning',
          detail:
            'Cari kata jangkar yang sulit diparafrase di pertanyaan terlebih dahulu: nama orang, tahun, angka, istilah teknis, atau huruf kapital—lalu pindai teks cepat untuk menemukan lokasinya.',
        },
        {
          heading: 'Aturan Emas TRUE vs FALSE vs NOT GIVEN',
          detail:
            'TRUE = makna sama persis dalam bentuk sinonim/parafrase. FALSE = teks menyatakan kebalikannya (misal "only" vs "several", "increased" vs "fell"). NOT GIVEN = topik mungkin disebut, tapi hubungan/perbandingannya tidak ada di teks.',
        },
        {
          heading: 'Waspadai Qualifier (Pengubah Mutlak)',
          detail:
            'Kata seperti "all", "only", "never", "solely", "always" sering dipakai pembuat soal untuk mengubah pernyataan benar menjadi FALSE.',
        },
      ],
      formulasOrTemplates: [
        'Alur Scanning: Baca Soal → Pilih 2 Kata Jangkar → Pindai Lokasi Teks → Baca 1 Kalimat Sebelum & Sesudah → Bandingkan Qualifier',
        'Tes FALSE vs NOT GIVEN: Jika Anda bisa menulis kalimat teks yang bertentangan langsung = FALSE. Jika hanya menebak = NOT GIVEN.',
      ],
      signalWords: [
        { term: 'Only / Solely / Exclusively', meaning: 'Qualifier sempit — cek apakah teks menyebut faktor lain' },
        { term: 'More than / Less than / Outnumber', meaning: 'Perbandingan — sering jadi jebakan NOT GIVEN jika teks tidak membandingkan' },
        { term: 'According to the passage', meaning: 'Soal detail eksplisit — jawab berdasarkan parafrase langsung' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah True / False / Not Given (Gaya IELTS Academic)',
      stimulusText:
        'In 2019, archaeologists in Jordan unearthed charred crumbs of flatbread dating back 14,400 years—roughly 4,000 years before the emergence of settled agriculture. Chemical analysis showed the bread was baked from wild einkorn wheat and club-rush tubers, though researchers remain uncertain whether it was eaten daily or reserved for ceremonial feasts.',
      questionPrompt:
        'Statement: "The 14,400-year-old flatbread discovered in Jordan was consumed primarily as an everyday meal." — Determine whether this is TRUE, FALSE, or NOT GIVEN.',
      choices: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswerLabel: 'NOT GIVEN',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Pindai Kata Jangkar',
          detail: 'Kata jangkar "14,400", "Jordan", dan "everyday meal" mengarahkan mata langsung ke kalimat terakhir ("eaten daily or reserved for ceremonial feasts").',
        },
        {
          stepTitle: 'Langkah 2 — Cek Fakta Eksplisit',
          detail: 'Teks menulis "researchers remain uncertain whether it was eaten daily..." artinya peneliti BELUM tahu apakah dimakan sehari-hari atau khusus upacara.',
        },
        {
          stepTitle: 'Langkah 3 — Putuskan FALSE atau NOT GIVEN',
          detail: 'Karena teks tidak membantah bahwa roti itu dimakan sehari-hari (melainkan menyatakan ketidakpastian), pernyataan tidak bisa dibuktikan benar maupun salah → NOT GIVEN.',
        },
      ],
      distractorAnalysis: [
        'TRUE salah karena tidak ada bukti bahwa roti itu makanan harian utama.',
        'FALSE salah karena teks tidak menyatakan "it was NEVER eaten daily".',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Pada IELTS, urutan jawaban True/False/Not Given SELALU berurutan dari atas ke bawah teks—jika soal #2 ada di paragraf 2, soal #3 pasti di bawahnya.',
        'Jangan membaca seluruh teks jika soal hanya menanyakan detail spesifik—langsung scan angka/nama jangkar.',
      ],
      commonTraps: [
        'Menganggap FALSE padahal informasinya tidak pernah dibandingkan di teks (seharusnya NOT GIVEN).',
        'Terkecoh kata yang sama persis tapi subjek atau waktunya ditukar (misal "before agriculture" diubah menjadi "after agriculture").',
      ],
      comprehensionCheck: [
        {
          id: 'en-read-tfng-chk1',
          question:
            'Teks menyebut: "Solar panels were installed on three municipal libraries in 2022." Pernyataan soal: "Solar panels reduced the libraries’ electricity bills by half." Apa status pernyataan ini?',
          choices: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctIndex: 2,
          explanation:
            'Teks hanya menyebut pemasangan panel surya, sama sekali tidak membahas besaran penghematan tagihan listrik → NOT GIVEN.',
        },
        {
          id: 'en-read-tfng-chk2',
          question:
            'Teks menyebut: "The museum is open to visitors from Tuesday through Sunday." Pernyataan: "Visitors can enter the museum every day of the week." Apa statusnya?',
          choices: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctIndex: 1,
          explanation:
            'Karena hanya buka Selasa–Minggu (Senin tutup), klaim "every day of the week" bertentangan langsung dengan teks → FALSE.',
        },
      ],
    },
    practice: {
      instructions:
        'Latih ketelitian Scanning dan pembedaan TRUE/FALSE/NOT GIVEN pada 4 soal berikut. Fokus pada qualifier dan fakta eksplisit. Target lulus ≥ 75%.',
      drillVariantId: 'ielts',
      questions: [
        {
          id: 'en-read-tfng-q1',
          stimulusText:
            'Unlike most migratory birds that rely solely on magnetic fields or stars, homing pigeons combine geomagnetic cues with low-frequency infrasound and olfactory maps of familiar odors.',
          prompt: 'Statement: "Homing pigeons navigate using only the Earth’s magnetic field."',
          choices: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctIndex: 1,
          explanationId:
            'Kata qualifier "only" bertentangan langsung dengan teks yang menyebut merpati menggabungkan isyarat geomagnetik, infrasound, dan peta penciuman → FALSE.',
        },
        {
          id: 'en-read-tfng-q2',
          stimulusText:
            'The harbor ferry operates every 30 minutes between 06:00 and 20:00. Bicycles are permitted on the lower deck at no extra charge, provided space is available.',
          prompt: 'Statement: "Passengers must pay a small fee to bring a bicycle aboard the ferry."',
          choices: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctIndex: 1,
          explanationId:
            'Teks menyatakan "at no extra charge" (gratis tanpa biaya tambahan), berkebalikan langsung dengan "must pay a small fee" → FALSE.',
        },
        {
          id: 'en-read-tfng-q3',
          stimulusText:
            'Botanists at Kew Gardens have digitized over 800,000 plant specimens collected across three centuries so researchers globally can inspect rare leaves without shipping fragile samples.',
          prompt: 'Statement: "Kew Gardens received funding from European universities to complete the digitization project."',
          choices: ['TRUE', 'FALSE', 'NOT GIVEN'],
          correctIndex: 2,
          explanationId:
            'Teks membahas jumlah spesimen dan tujuan digitalisasi, tetapi sama sekali tidak menyinggung sumber pendanaan → NOT GIVEN.',
        },
        {
          id: 'en-read-tfng-q4',
          stimulusText:
            'While early electric trams in Melbourne drew power from overhead wires installed in 1906, cable cars continued serving several steep routes until 1940.',
          prompt: 'According to the passage, when did cable cars stop operating on steep routes in Melbourne?',
          choices: ['In 1906', 'In 1940', 'Before electric trams arrived', 'The passage does not specify'],
          correctIndex: 1,
          explanationId:
            'Scan kata jangkar "cable cars" dan "steep routes" → tertulis langsung "continued serving several steep routes until 1940".',
        },
      ],
    },
  },
  {
    id: 'en-read-inference-vocab',
    language: 'en',
    skill: 'reading',
    examTags: ['toefl-itp', 'toefl-ibt', 'ielts', 'toeic'],
    order: 3,
    code: 'Reading · Topik 3',
    title: 'Inference, Reference & Vocabulary in Context',
    subtitle: 'Menarik simpulan logis yang tak tertulis langsung dan menebak makna kata asing dari konteks kalimat.',
    estimatedMinutes: 15,
    targetSecPerItem: 50,
    passMinPct: 75,
    concept: {
      overview:
        'Soal Inference ("can be inferred / implied") meminta kesimpulan 1 langkah logis dari fakta teks, sedangkan Vocabulary in Context menanyakan arti kata berdasarkan kalimat—bukan arti kamus yang paling populer.',
      whatExaminersTest:
        'Kemampuan membaca logika tersirat (sebab-akibat, kontras waktu, rujukan kata ganti) tanpa melompat ke asumsi liar.',
      corePoints: [
        {
          heading: 'Aturan 1-Langkah Logis (Inference)',
          detail:
            'Jika teks menulis "Unlike earlier models, Version 4 operates offline", maka inferensi 1 langkah yang sah adalah: "Model sebelumnya membutuhkan koneksi internet". Jangan melompat lebih jauh!',
        },
        {
          heading: 'Tebak Makna dari Tanda Baca & Kontras',
          detail:
            'Perhatikan aposisi koma (, ... ,), tanda pisah (—), atau kata kontras ("whereas", "unlike"). Penulis akademik sering mendefinisikan istilah sulit tepat di sebelah kata tersebut.',
        },
        {
          heading: 'Uji Substitusi (Plug-In Test)',
          detail:
            'Masukkan opsi sinonim ke dalam kalimat asli. Jika makna dan alur logika kalimat tetap utuh, itulah jawabannya.',
        },
      ],
      formulasOrTemplates: [
        'Inference Kontras: "Unlike X, Y is [sifat]" ⟹ X memiliki sifat kebalikan dari Y',
        'Vocab Plug-In: Ganti kata target dengan tiap opsi → pilih yang menjaga nada (positif/negatif) & logika kalimat',
      ],
      signalWords: [
        { term: 'Implied / Inferred / Suggests', meaning: 'Penanda soal inferensi 1 langkah logis' },
        { term: 'Unlike / Previously / No longer', meaning: 'Petunjuk kuat keadaan masa lalu/pihak lawan' },
        { term: 'Closest in meaning to', meaning: 'Soal Vocabulary in Context — wajib pakai Plug-In Test' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Inference & Vocab in Context',
      stimulusText:
        'Although the newly enacted zoning rule was intended to spur affordable housing, its labyrinthine permitting process deterred smaller builders, leaving only large developers with dedicated legal teams able to proceed.',
      questionPrompt:
        '1) What does "labyrinthine" most nearly mean? 2) What can be inferred about smaller builders?',
      choices: [
        '(A) Simple and fast; smaller builders preferred larger projects.',
        '(B) Overly complex and hard to navigate; smaller builders lacked dedicated legal teams.',
        '(C) Inexpensive; smaller builders supported the new rule.',
        '(D) Temporary; smaller builders waited until next year.',
      ],
      correctAnswerLabel: '(B) Overly complex and hard to navigate; smaller builders lacked dedicated legal teams.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Nada Kata dari Akibatnya',
          detail:
            'Proses izin yang "labyrinthine" membuat kontraktor kecil mundur ("deterred") dan hanya yang punya tim hukum khusus bisa maju → maknanya pasti negatif: sangat berbelit/rumit.',
        },
        {
          stepTitle: 'Langkah 2 — Tarik Inferensi 1 Langkah',
          detail:
            'Karena "only large developers with dedicated legal teams" sanggup lanjut, simpulan logis langsungnya: kontraktor kecil tidak memiliki tim hukum khusus untuk menembus birokrasi izin itu.',
        },
      ],
      distractorAnalysis: [
        '(A) & (C) Salah nada: maknanya positif padahal kata "deterred" bernada hambatan negatif.',
        '(D) Salah asumsi: teks tidak menyebut aturan itu sementara.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Untuk soal rujukan kata ganti ("they", "it", "which"), baca kalimat tempat kata itu berada dan 1 kalimat tepat sebelumnya, lalu cocokkan jumlah tunggal/jamaknya.',
        'Jangan terpaku pada arti pertama yang Anda hafal jika kata tersebut punya arti sekunder akademik (misal "harbor" = menyimpan rasa/menyembunyikan, bukan hanya pelabuhan).',
      ],
      commonTraps: [
        'Memilih inferensi yang terlalu jauh (over-inference) dan memakai kata absolut seperti "must", "always", "impossible".',
        'Memilih arti kamus paling umum yang justru merusak logika kalimat.',
      ],
      comprehensionCheck: [
        {
          id: 'en-read-inf-chk1',
          question:
            'Teks: "Before 1995, the archive was accessible solely to tenured professors." Inferensi 1 langkah yang paling tepat adalah...',
          choices: [
            'Mahasiswa S1 tidak diizinkan mengakses arsip tersebut sebelum 1995.',
            'Profesor tidak menyukai koleksi di dalam arsip tersebut.',
            'Arsip tersebut tutup permanen setelah 1995.',
          ],
          correctIndex: 0,
          explanation:
            'Kata "solely to tenured professors" menyiratkan pihak selain profesor tetap (termasuk mahasiswa) tidak memiliki akses sebelum 1995.',
        },
        {
          id: 'en-read-inf-chk2',
          question: 'Apa langkah terbaik saat melihat kata sulit pada soal "closest in meaning to"?',
          choices: [
            'Lewati langsung karena tidak hafal kamus',
            'Cek konteks sekitar (nada positif/negatif & kontras) lalu lakukan uji substitusi opsi',
            'Pilih opsi yang ejaannya paling mirip',
          ],
          correctIndex: 1,
          explanation:
            'Uji substitusi (Plug-In Test) berbasis konteks adalah metode paling akurat bahkan untuk kata yang belum pernah ditemui.',
        },
      ],
    },
    practice: {
      instructions:
        'Kerjakan 4 soal Inference, Reference & Vocabulary in Context berikut. Gunakan Plug-In Test dan aturan 1-langkah logis. Target lulus ≥ 75%.',
      drillVariantId: 'toefl-ibt',
      questions: [
        {
          id: 'en-read-inf-q1',
          stimulusText:
            'The committee praised Dr. Lin’s proposal for its pragmatic timeline, noting that unlike earlier ambitious drafts, her phases matched the laboratory’s actual staffing.',
          prompt: 'The word "pragmatic" in the passage is closest in meaning to...',
          choices: ['practical and realistic', 'experimental', 'expensive', 'controversial'],
          correctIndex: 0,
          explanationId:
            'Kontras dengan "earlier ambitious drafts" + cocok dengan jumlah staf nyata menunjukkan makna praktis & realistis.',
        },
        {
          id: 'en-read-inf-q2',
          stimulusText:
            'The committee praised Dr. Lin’s proposal for its pragmatic timeline, noting that unlike earlier ambitious drafts, her phases matched the laboratory’s actual staffing.',
          prompt: 'What can be inferred about the earlier drafts?',
          choices: [
            'They were written by Dr. Lin herself.',
            'They required more staff or time than the laboratory actually had.',
            'They were approved immediately by the committee.',
            'They focused only on budget cuts.',
          ],
          correctIndex: 1,
          explanationId:
            'Kata "unlike earlier ambitious drafts, her phases matched actual staffing" menyiratkan draf lama tidak realistis terhadap kapasitas staf laboratorium.',
        },
        {
          id: 'en-read-inf-q3',
          stimulusText:
            'Coral reefs shelter nearly a quarter of marine species, yet they cover less than one percent of the ocean floor.',
          prompt: 'In this sentence, what does the pronoun "they" refer to?',
          choices: ['marine species', 'coral reefs', 'ocean currents', 'coastal cities'],
          correctIndex: 1,
          explanationId:
            'Subjek utama klausa pertama yang menutupi <1% dasar laut adalah "coral reefs".',
        },
        {
          id: 'en-read-inf-q4',
          stimulusText:
            'Because desert frogs remain dormant underground for months until heavy rain arrives, their brief breeding window is unusually frantic.',
          prompt: 'The word "dormant" is closest in meaning to...',
          choices: ['inactive', 'aggressive', 'visible', 'migrating'],
          correctIndex: 0,
          explanationId:
            'Tinggal di bawah tanah berbulan-bulan menunggu hujan sebelum aktif berkembang biak berarti tidak aktif / tidur (inactive).',
        },
      ],
    },
  },

  // =========================================================================
  // ENGLISH LISTENING (TOEFL ITP / iBT / IELTS / TOEIC)
  // =========================================================================
  {
    id: 'en-list-short-distractors',
    language: 'en',
    skill: 'listening',
    examTags: ['toefl-itp', 'toeic', 'ielts'],
    order: 1,
    code: 'Listening · Topik 1',
    title: 'Short Dialogues, Second Speaker Focus & Self-Correction',
    subtitle: 'Menangkap jawaban inti di pembicara kedua dan lolos dari jebakan revisi angka/jadwal.',
    estimatedMinutes: 14,
    targetSecPerItem: 20,
    passMinPct: 75,
    concept: {
      overview:
        'Pada Listening TOEFL ITP Part A, IELTS Section 1, dan TOEIC Part 2–3, audio diputar HANYA SATU KALI. Pembuat soal sengaja meletakkan informasi pengecoh di awal, lalu merevisinya di tengah atau akhir kalimat.',
      whatExaminersTest:
        'Fokus pada makna tersirat (idiom, saran, penolakan halus) dari Pembicara Kedua dan kepekaan terhadap koreksi mendadak ("Actually", "Wait", "Oh, sorry").',
      corePoints: [
        {
          heading: 'Hukum Pembicara Kedua (TOEFL ITP Part A)',
          detail:
            'Pada 85% dialog pendek dua baris, jawaban benar adalah parafrase/sinonim dari ucapan Pembicara Kedua. Jika Anda mendengar kata persis sama di opsi, waspadalah—sering kali itu pengecoh bunyi (similar-sound trap).',
        },
        {
          heading: 'Jebakan Self-Correction (Koreksi Diri)',
          detail:
            'Pembicara menyebut harga/jam/ruangan A, lalu meralatnya dengan "Wait, that was last semester—now it’s B" atau "Actually, let’s make it Thursday". Yang berlaku SELALU informasi terakhir!',
        },
        {
          heading: 'Penolakan & Saran Halus',
          detail:
            '"Why not...?", "If I were you...", "I wish I could, but..." bukan sekadar pertanyaan—melainkan saran atau penolakan sopan.',
        },
      ],
      formulasOrTemplates: [
        'Fokus Emas: Dengarkan Pembicara 2 → Cari Parafrase Makna (BUKAN kata yang bunyinya sama persis)',
        'Sinyal Revisi: "Actually / Wait / Oh, sorry / Used to be... now..." → Coret angka/jadwal pertama!',
      ],
      signalWords: [
        { term: 'Actually / Wait a second', meaning: 'Informasi sebelumnya dibatalkan — catat yang baru!' },
        { term: 'I wish I could, but...', meaning: 'Penolakan sopan (pembicara TIDAK bisa ikut)' },
        { term: 'Why don’t we / You might want to', meaning: 'Saran / rekomendasi tindakan' },
      ],
    },
    workedExample: {
      title: 'Contoh Dialog Pendek & Bedah Distraktor (Putar Audio Neural)',
      dialogueLines: [
        {
          speaker: 'Woman',
          role: 'female',
          text: 'Are we still meeting the client in Conference Room B at two o’clock?',
          translationId: 'Apakah kita masih bertemu klien di Ruang Rapat B jam dua?',
        },
        {
          speaker: 'Man',
          role: 'male',
          text: 'Actually, facilities moved us to Room D because the projector broke, and the client asked to push it back thirty minutes.',
          translationId: 'Sebenarnya bagian fasilitas memindahkan kita ke Ruang D karena proyektor rusak, dan klien minta mundur 30 menit.',
        },
      ],
      questionPrompt: 'Where and when will the meeting take place?',
      choices: [
        '(A) Conference Room B at 2:00',
        '(B) Conference Room D at 2:00',
        '(C) Conference Room B at 2:30',
        '(D) Conference Room D at 2:30',
      ],
      correctAnswerLabel: '(D) Conference Room D at 2:30',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Catat Informasi Awal sebagai Sementara',
          detail: 'Wanita menyebut "Room B" dan "2:00". Jangan langsung mengunci jawaban ini.',
        },
        {
          stepTitle: 'Langkah 2 — Tangkap Sinyal Koreksi "Actually"',
          detail: 'Pria membatalkan Room B → pindah ke "Room D".',
        },
        {
          stepTitle: 'Langkah 3 — Hitung Idiom Waktu "push it back thirty minutes"',
          detail: '"Push back 30 minutes" berarti diundur 30 menit dari 2:00 → menjadi 2:30.',
        },
      ],
      distractorAnalysis: [
        '(A) Jebakan info awal sebelum koreksi.',
        '(B) & (C) Hanya menangkap separuh revisi (ruangan saja atau waktu saja).',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Manfaatkan 5 detik sebelum audio diputar untuk memindai opsi jawaban agar tahu apakah harus fokus pada tempat, waktu, alasan, atau saran.',
        'Jangan menuliskan kalimat panjang saat mencatat—cukup simbol cepat: "Rm B → D | 2:00 +30m".',
      ],
      commonTraps: [
        'Similar-sound trap: Audio menyebut "plane" (pesawat), opsi mengecoh dengan "plan" atau "plain".',
        'Terlalu lama memikirkan soal sebelumnya saat audio nomor berikutnya sudah mulai diputar.',
      ],
      comprehensionCheck: [
        {
          id: 'en-list-sd-chk1',
          question: 'Pada dialog pendek TOEFL ITP, opsi yang memakai kata persis sama atau bunyi mirip dengan audio sering kali merupakan...',
          choices: [
            'Jawaban paling aman',
            'Pengecoh (distraktor); jawaban benar biasanya berbentuk parafrase/sinonim',
            'Tanda audio akan diulang',
          ],
          correctIndex: 1,
          explanation:
            'Ujian Listening menguji pemahaman makna lewat parafrase, bukan sekadar pengulangan bunyi kata.',
        },
        {
          id: 'en-list-sd-chk2',
          question: 'Jika pembicara berkata "Let’s push the deadline forward by two days" vs "push it back two days", apa arti "push it back"?',
          choices: [
            'Diundur lebih lambat 2 hari',
            'Dimajukan lebih cepat 2 hari',
            'Dibatalkan seluruhnya',
          ],
          correctIndex: 0,
          explanation: '"Push back" berarti menunda/mengundur jadwal ke waktu lebih lambat.',
        },
      ],
    },
    practice: {
      instructions:
        'Dengarkan setiap dialog neural (usahakan cukup 1x putar seperti ujian asli) dan pilih jawaban yang paling tepat. Target lulus ≥ 75%.',
      drillVariantId: 'toefl-itp',
      questions: [
        {
          id: 'en-list-sd-q1',
          dialogueLines: [
            { speaker: 'Man', role: 'male', text: 'Did you manage to finish reading all three chapters for Professor Clark’s seminar?' },
            { speaker: 'Woman', role: 'female', text: 'I barely got through the first one before the library closed.' },
          ],
          prompt: 'What does the woman mean?',
          choices: [
            'She finished all three chapters early.',
            'She completed almost none of the remaining two chapters.',
            'She lost her textbook at the library.',
            'She thought the first chapter was too easy.',
          ],
          correctIndex: 1,
          explanationId:
            '"Barely got through the first one" berarti ia baru nyaris menyelesaikan bab pertama dan belum menyelesaikan dua bab lainnya.',
        },
        {
          id: 'en-list-sd-q2',
          dialogueLines: [
            { speaker: 'Woman', role: 'female', text: 'Should I reserve the hotel for forty-five dollars a night?' },
            { speaker: 'Man', role: 'male', text: 'Wait—that rate expired yesterday. The conference discount brings it to fifty-five, or sixty-five without breakfast.' },
          ],
          prompt: 'How much is the hotel rate with the conference discount?',
          choices: ['$45', '$55', '$65', '$75'],
          correctIndex: 1,
          explanationId:
            'Sinyal revisi "Wait—that rate expired" membatalkan $45. Tarif diskon konferensi adalah $55.',
        },
        {
          id: 'en-list-sd-q3',
          dialogueLines: [
            { speaker: 'Man', role: 'male', text: 'Are you coming to the orchestra rehearsal tonight?' },
            { speaker: 'Woman', role: 'female', text: 'I’d love to, if only my lab report weren’t due at midnight.' },
          ],
          prompt: 'What will the woman probably do tonight?',
          choices: [
            'Perform with the orchestra',
            'Stay and finish her laboratory report',
            'Ask the man to write her report',
            'Cancel her lab class tomorrow',
          ],
          correctIndex: 1,
          explanationId:
            '"I’d love to, if only..." adalah penolakan halus—ia tidak bisa ikut latihan karena harus menyelesaikan laporan lab sebelum tengah malam.',
        },
        {
          id: 'en-list-sd-q4',
          dialogueLines: [
            { speaker: 'Woman', role: 'female', text: 'My laptop keeps freezing whenever I open the design software.' },
            { speaker: 'Man', role: 'male', text: 'Why don’t you take it down to the IT desk before your presentation?' },
          ],
          prompt: 'What does the man suggest?',
          choices: [
            'Buying a brand-new computer immediately',
            'Having the IT support team inspect her laptop',
            'Canceling her presentation',
            'Deleting the design software permanently',
          ],
          correctIndex: 1,
          explanationId:
            '"Why don’t you..." adalah pola saran langsung agar ia membawa laptopnya ke meja bantuan IT.',
        },
      ],
    },
  },
  {
    id: 'en-list-lectures-notes',
    language: 'en',
    skill: 'listening',
    examTags: ['toefl-ibt', 'ielts', 'toefl-itp'],
    order: 2,
    code: 'Listening · Topik 2',
    title: 'Academic Lectures, Signpost Words & Structured Note-Taking',
    subtitle: 'Menangkap struktur kuliah panjang dan contoh kunci tanpa kewalahan mencatat setiap kata.',
    estimatedMinutes: 16,
    targetSecPerItem: 40,
    passMinPct: 75,
    concept: {
      overview:
        'Pada kuliah akademik (TOEFL iBT Lectures & IELTS Section 4), pembicara berbicara 2–4 menit tanpa henti. Anda tidak mungkin mencatat semua kalimat—Anda hanya perlu menangkap **Signpost Words** (penanda struktur) yang mengantar topik, daftar poin, pengecualian, dan contoh.',
      whatExaminersTest:
        'Pemahaman ide utama kuliah, fungsi suatu contoh ("Why does the professor mention X?"), serta perbandingan dua konsep atau teori.',
      corePoints: [
        {
          heading: 'Catat Hanya 4 Unsur Penting',
          detail:
            '1) Topik pembuka ("Today we’ll examine..."), 2) Daftar poin ("First..., Second..."), 3) Contoh konkret ("Take X for example..."), 4) Pergeseran/pengecualian ("However, one problem was...").',
        },
        {
          heading: 'Pertanyaan Fungsi Contoh ("Why does the professor mention...")',
          detail:
            'Jawabannya SELALU berada tepat SEBELUM contoh itu disebut—contoh selalu dipakai untuk membuktikan atau mengilustrasikan poin teori sebelumnya.',
        },
        {
          heading: 'Gunakan Kolom Split untuk Perbandingan',
          detail:
            'Jika dosen membandingkan dua hal (misal Teori A vs Teori B), bagi kertas catatan menjadi 2 kolom kiri–kanan dengan tanda panah (↑ naik, ↓ turun, ≠ berbeda).',
        },
      ],
      formulasOrTemplates: [
        'Struktur Catatan 3 Baris: [TOPIK] → [POIN + CONTOH] → [MASALAH / SIMPULAN]',
        'Rumus "Why mention X?": Hubungkan X ke kalimat teori 1 langkah SEBELUMNYA',
      ],
      signalWords: [
        { term: 'Today we’re going to focus on', meaning: 'Ide utama kuliah — catat langsung!' },
        { term: 'Take ... for instance', meaning: 'Contoh penguat teori sebelumnya' },
        { term: 'What’s surprising is / The catch is', meaning: 'Pengecualian atau masalah utama (sering keluar di soal!)' },
      ],
    },
    workedExample: {
      title: 'Contoh Kuliah Singkat & Bedah Pertanyaan Fungsi Contoh',
      dialogueLines: [
        {
          speaker: 'Professor',
          role: 'narrator',
          text: 'Today we are looking at biomimicry—how engineers borrow designs from nature to solve human problems. Take the Shinkansen bullet train in Japan. Early versions produced a booming shockwave when exiting tunnels. Engineers modeled the train’s nose after the kingfisher bird’s beak, which slices cleanly into water without a splash. As a result, tunnel noise dropped sharply and energy use fell by fifteen percent.',
        },
      ],
      questionPrompt: 'Why does the professor mention the kingfisher bird?',
      choices: [
        '(A) To explain how birds adapt to noisy railway stations',
        '(B) To illustrate how a natural design inspired an engineering solution for the bullet train',
        '(C) To compare the flight speed of kingfishers with trains',
        '(D) To argue that tunnels harm wildlife habitats',
      ],
      correctAnswerLabel: '(B) To illustrate how a natural design inspired an engineering solution for the bullet train',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Definisi Awal',
          detail: 'Kalimat pembuka mendefinisikan topik: "biomimicry = engineers borrow designs from nature".',
        },
        {
          stepTitle: 'Langkah 2 — Hubungkan Contoh ke Teori',
          detail: 'Burung kingfisher disebut untuk menjelaskan bagaimana bentuk paruhnya memecahkan masalah suara bising terowongan pada kereta Shinkansen.',
        },
      ],
      distractorAnalysis: [
        '(A) & (D) Salah konteks: fokusnya rekayasa kereta, bukan perilaku/habitat burung di rel.',
        '(C) Tidak ada perbandingan kecepatan terbang burung dengan kereta.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Gunakan singkatan konsisten saat mencatat: w/ (with), b/c (because), ex: (example), ↑ (increase), → (leads to).',
        'Jangan panik jika tertinggal 1 kata istilah asing—dengarkan definisi yang biasanya langsung dijelaskan dosen sesudahnya.',
      ],
      commonTraps: [
        'Terlalu sibuk menulis kata demi kata sehingga telinga melewatkan kalimat simpulan.',
        'Memilih jawaban yang hanya membahas sisi literal contohnya (misal "habitat burung"), bukan tujuan akademik dosen menyebut contoh tersebut.',
      ],
      comprehensionCheck: [
        {
          id: 'en-list-lec-chk1',
          question: 'Saat dosen berkata "Now, the catch with this theory is...", informasi apa yang sedang ia sampaikan?',
          choices: [
            'Kelemahan atau kendala utama dari teori tersebut',
            'Jadwal ujian minggu depan',
            'Bukti bahwa teori tersebut 100% sempurna',
          ],
          correctIndex: 0,
          explanation: '"The catch is..." adalah penanda klasik kelemahan/masalah yang hampir selalu ditanyakan di soal kuliah.',
        },
        {
          id: 'en-list-lec-chk2',
          question: 'Di mana Anda menemukan jawaban untuk pertanyaan "Why does the speaker mention Example X?"',
          choices: [
            'Pada prinsip/poin teori tepat sebelum Contoh X diperkenalkan',
            'Hanya dari pengetahuan pribadi tentang X',
            'Di judul bab buku teks',
          ],
          correctIndex: 0,
          explanation: 'Contoh selalu digunakan pembicara untuk mengilustrasikan konsep yang baru saja dijelaskan.',
        },
      ],
    },
    practice: {
      instructions:
        'Dengarkan 4 potongan kuliah akademik berikut dan fokuslah pada signpost words, tujuan contoh, serta simpulan akhir. Target lulus ≥ 75%.',
      drillVariantId: 'toefl-ibt',
      questions: [
        {
          id: 'en-list-lec-q1',
          dialogueLines: [
            {
              speaker: 'Professor',
              role: 'narrator',
              text: 'Many people assume ancient Roman concrete lasted two millennia purely because of volcanic ash. However, recent microscopic scans revealed tiny white lime clasts previously dismissed as poor mixing. When cracks form and rainwater enters, these clasts dissolve and recrystallize, automatically sealing the cracks.',
            },
          ],
          prompt: 'What new discovery explains the durability of Roman concrete?',
          choices: [
            'It was reinforced with steel bars.',
            'Tiny lime clasts react with water to self-heal cracks.',
            'Romans rebuilt every structure every fifty years.',
            'Volcanic ash prevented rainwater from touching the walls.',
          ],
          correctIndex: 1,
          explanationId:
            'Setelah sinyal "However, recent microscopic scans revealed", dijelaskan bahwa butiran kapur (lime clasts) larut saat terkena air hujan dan menutup retakan secara otomatis.',
        },
        {
          id: 'en-list-lec-q2',
          dialogueLines: [
            {
              speaker: 'Professor',
              role: 'narrator',
              text: 'Let’s contrast two pricing strategies. Penetration pricing sets a very low initial price to capture market share rapidly—think of streaming platforms offering a one-dollar trial. Price skimming does the exact opposite, launching high to target early adopters willing to pay a premium for new tech.',
            },
          ],
          prompt: 'Why does the professor mention streaming platforms offering a one-dollar trial?',
          choices: [
            'To complain about subscription fees',
            'To give a concrete example of penetration pricing',
            'To illustrate price skimming',
            'To explain why early adopters avoid streaming services',
          ],
          correctIndex: 1,
          explanationId:
            'Penanda "think of..." memperkenalkan contoh konkret untuk strategi yang baru saja dijelaskan tepat sebelumnya, yaitu penetration pricing.',
        },
        {
          id: 'en-list-lec-q3',
          dialogueLines: [
            {
              speaker: 'Professor',
              role: 'narrator',
              text: 'Urban tree canopies do far more than provide shade. Studies show neighborhoods with thirty percent tree cover record summer temperatures up to four degrees cooler, significantly cutting peak air-conditioning demand.',
            },
          ],
          prompt: 'According to the speaker, what economic or energy benefit do urban trees provide?',
          choices: [
            'They increase timber revenue for cities.',
            'They lower peak air-conditioning energy demand in summer.',
            'They replace the need for public parks.',
            'They warm buildings during winter storms.',
          ],
          correctIndex: 1,
          explanationId:
            'Dosen menekankan hasil akhir: suhu lebih sejuk hingga 4 derajat yang menurunkan permintaan puncak pendingin ruangan (AC).',
        },
        {
          id: 'en-list-lec-q4',
          dialogueLines: [
            {
              speaker: 'Professor',
              role: 'narrator',
              text: 'Remember, a correlation between two variables never automatically proves causation. For example, ice cream sales and sunburn rates both climb in July—not because ice cream causes sunburn, of course, but because hot summer weather drives both.',
            },
          ],
          prompt: 'What is the professor’s main point in using the ice cream example?',
          choices: [
            'Eating ice cream protects skin from sunlight.',
            'Two rising trends can share a hidden third cause rather than causing each other.',
            'Summer sales data is usually inaccurate.',
            'Researchers should stop studying seasonal habits.',
          ],
          correctIndex: 1,
          explanationId:
            'Contoh es krim dan sunburn mengilustrasikan prinsip utama di kalimat pertama: korelasi tidak sama dengan sebab-akibat karena bisa didorong faktor ketiga (cuaca panas).',
        },
      ],
    },
  },

  // =========================================================================
  // ENGLISH GRAMMAR (TOEFL ITP Structure & Written Expression / TOEIC Part 5)
  // =========================================================================
  {
    id: 'en-gram-clause-sv',
    language: 'en',
    skill: 'grammar',
    examTags: ['toefl-itp', 'toeic', 'ielts'],
    order: 1,
    code: 'Grammar · Topik 1',
    title: 'Core Clause, Subject-Verb Agreement & Appositives',
    subtitle: 'Menemukan subjek & kata kerja utama dalam 20 detik tanpa terkecoh frasa preposisi panjang.',
    estimatedMinutes: 14,
    targetSecPerItem: 25,
    passMinPct: 75,
    concept: {
      overview:
        'Lebih dari 40% soal Structure TOEFL ITP dan TOEIC Part 5 menguji kerangka dasar kalimat: setiap klausa wajib punya TEPAT SATU Subjek (S) dan SATU Kata Kerja Utama (V) yang cocok jumlah tunggal/jamaknya.',
      whatExaminersTest:
        'Kemampuan membuang "pengganggu" (frasa preposisi `of/in/with`, apositif di antara dua koma) agar mata langsung melihat Subjek sejati dan Verb utamanya.',
      corePoints: [
        {
          heading: 'Coret Frasa Preposisi (Prepositional Phrase Trap)',
          detail:
            'Kata benda setelah `of, in, on, with, between, along with` BUKAN subjek kalimat! Contoh: "The collection [of rare stamps] **is** valuable" (Subjek = collection → tunggal → is).',
        },
        {
          heading: 'Apositif di Antara Dua Koma (, ... ,)',
          detail:
            'Frasa penjelasan di antara dua koma tidak mengandung Verb utama kalimat. Jika sudah ada Subjek + Koma + Keterangan + Koma, yang dicari kemungkinan besar adalah Verb utama.',
        },
        {
          heading: 'Participle (V-ing / V-3) Bukan Verb Utama Tanpa Auxiliary',
          detail:
            '"Running" atau "built" sendirian adalah kata sifat (modifier), BUKAN Verb utama, kecuali didahului `is/are/was/were/has/have`.',
        },
      ],
      formulasOrTemplates: [
        'Kerangka Wajib: [Subjek] + (, Apositif ,) + [of/in Frasa Preposisi] + [VERB UTAMA]',
        'Subjek Tunggal: Each / Every / Neither / The number of + Verb Tunggal (is/has/V-s)',
        'Subjek Jamak: A number of / Both / Several + Verb Jamak (are/have/V1)',
      ],
      signalWords: [
        { term: 'The number of vs A number of', meaning: '"The number of" = Tunggal (is); "A number of" = Jamak (are)' },
        { term: 'Along with / As well as / Together with', meaning: 'TIDAK mengubah subjek tunggal menjadi jamak' },
        { term: ', ..., (Dua Koma)', meaning: 'Apositif — coba tutup bagian ini untuk melihat S + V asli' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Structure TOEFL ITP / TOEIC',
      stimulusText:
        'The chief architect, together with her three junior engineers, ______ reviewing the revised bridge blueprint right now.',
      questionPrompt: 'Choose the grammatically correct word to complete the sentence.',
      choices: ['(A) are', '(B) is', '(C) were', '(D) have been'],
      correctAnswerLabel: '(B) is',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tutup Frasa Pengganggu di Antara Koma',
          detail: 'Coret ", together with her three junior engineers,". Kalimat tersisa: "The chief architect ______ reviewing ... right now."',
        },
        {
          stepTitle: 'Langkah 2 — Cek Jumlah Subjek & Penanda Waktu',
          detail: 'Subjek = "The chief architect" (tunggal). Penanda waktu = "right now" (present continuous).',
        },
        {
          stepTitle: 'Langkah 3 — Pasangkan Auxiliary yang Tepat',
          detail: 'Tunggal + Present + V-ing ("reviewing") → wajib pakai "is".',
        },
      ],
      distractorAnalysis: [
        '(A) are & (D) have been salah karena mengira subjeknya jamak ("three junior engineers").',
        '(C) were salah bentuk waktu (lampau) sekaligus jamak.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Jangan menerjemahkan seluruh kalimat ke Bahasa Indonesia terlebih dulu—langsung scan Subjek & Verb dalam 10 detik pertama.',
        'Jika kalimat sudah punya 1 Subjek dan 1 Verb utama lengkap, maka rumpang di antara dua koma pasti butuh Appositive/Participle (BUKAN tambahan Verb utama!).',
      ],
      commonTraps: [
        'Melihat kata jamak tepat di sebelah kiri titik-titik ("...of the students ___") lalu otomatis memilih "are", padahal subjek sejatinya adalah kata sebelum "of" ("Each of the students **is**").',
        'Double Verb error: memilih opsi yang mengandung Verb kedua tanpa kata hubung (conjunction).',
      ],
      comprehensionCheck: [
        {
          id: 'en-gram-sv-chk1',
          question: 'Pada kalimat "The number of applicants for the scholarship ___ doubled this year", mana auxiliary yang benar?',
          choices: ['has', 'have', 'are'],
          correctIndex: 0,
          explanation: '"The number of ..." selalu dihitung TUNGGAL (merujuk pada angkanya) sehingga memakai "has".',
        },
        {
          id: 'en-gram-sv-chk2',
          question: 'Mengapa kata "located" pada "The museum located downtown opens at nine" BUKAN Verb utama kalimat?',
          choices: [
            'Karena "located" adalah bentuk past participle yang berfungsi sebagai modifier, sedangkan Verb utamanya adalah "opens"',
            'Karena "located" bukan kata bahasa Inggris',
            'Karena terletak di depan kata "downtown"',
          ],
          correctIndex: 0,
          explanation: 'Past participle (V3) tanpa auxiliary (is/was/has) bertindak sebagai reduced relative clause (modifier), bukan predikat utama.',
        },
      ],
    },
    practice: {
      instructions:
        'Terapkan teknik coret pengganggu (preposisi & apositif) pada 4 soal Structure berikut. Target cepat ≤ 25 detik/soal, lulus minimal 75%.',
      drillVariantId: 'toefl-itp',
      questions: [
        {
          id: 'en-gram-sv-q1',
          prompt: 'A series of volcanic eruptions in the Pacific Rim ______ scientists to update regional tsunami alerts.',
          choices: ['has prompted', 'have prompted', 'prompting', 'were prompted'],
          correctIndex: 0,
          explanationId:
            'Subjek sejati adalah "A series" (tunggal); "of volcanic eruptions in the Pacific Rim" adalah frasa preposisi pengganggu → has prompted.',
        },
        {
          id: 'en-gram-sv-q2',
          prompt: 'Marie Curie, ______ to win Nobel Prizes in two different sciences, pioneered research on radioactivity.',
          choices: [
            'she was the first person',
            'the first person',
            'was the first person',
            'who the first person',
          ],
          correctIndex: 1,
          explanationId:
            'Kalimat sudah memiliki S ("Marie Curie") dan V utama ("pioneered"). Rumpang di antara dua koma hanya butuh frasa benda apositif ("the first person") tanpa Verb tambahan.',
        },
        {
          id: 'en-gram-sv-q3',
          prompt: 'Neither the regional manager nor the branch supervisors ______ received the updated quarterly budget yet.',
          choices: ['has', 'have', 'is', 'was'],
          correctIndex: 1,
          explanationId:
            'Pada pola "Neither A nor B", kata kerja mengikuti subjek yang PALING DEKAT dengan Verb ("branch supervisors" = jamak) → have.',
        },
        {
          id: 'en-gram-sv-q4',
          prompt: 'Each of the laboratory instruments calibrated yesterday ______ a digital verification certificate.',
          choices: ['require', 'requires', 'requiring', 'are requiring'],
          correctIndex: 1,
          explanationId:
            'Subjek utama = "Each" (selalu tunggal). "calibrated yesterday" hanyalah participle modifier → Verb utama tunggal: requires.',
        },
      ],
    },
  },
  {
    id: 'en-gram-error-parallel',
    language: 'en',
    skill: 'grammar',
    examTags: ['toefl-itp', 'toeic'],
    order: 2,
    code: 'Grammar · Topik 2',
    title: 'Error Identification, Parallel Structure & Word Forms',
    subtitle: 'Memburu kesalahan tata bahasa pada Written Expression & membedakan Noun/Verb/Adjective/Adverb.',
    estimatedMinutes: 15,
    targetSecPerItem: 25,
    passMinPct: 75,
    concept: {
      overview:
        'Soal Written Expression (TOEFL ITP nomor 16–40) dan Word Family (TOEIC Part 5) adalah tambang skor paling cepat jika Anda hafal 3 pola kerusakan utama: Paralelisme, Bentuk Kata (Suffix), dan Inversi Negatif.',
      whatExaminersTest:
        'Ketelitian melihat ketidakselarasan bentuk dalam daftar (`and/or/but`), salah kelas kata (memakai Adjective padahal harus Adverb), serta kesalahan pasangan korelatif (`not only... but also`, `both... and`).',
      corePoints: [
        {
          heading: 'Hukum Paralelisme (Simetri Kiri = Kanan)',
          detail:
            'Setiap kata yang dihubungkan `and`, `or`, `but`, atau `than` WAJIB memiliki bentuk gramatikal setara: V-ing & V-ing, Noun & Noun, atau Adj & Adj.',
        },
        {
          heading: 'Deteksi Cepat Akhiran Kata (Word Form Suffixes)',
          detail:
            'Noun (`-tion, -ment, -ity, -ness`) duduk setelah `the/a/of/adj`. Adjective (`-al, -ive, -ous, -ful`) menjelaskan Noun. Adverb (`-ly`) menjelaskan Verb atau Adjective.',
        },
        {
          heading: 'Inversi Setelah Negatif di Awal Kalimat',
          detail:
            'Jika kalimat dibuka dengan `Not only`, `Never`, `Rarely`, `Seldom`, atau `Only after`, susunannya dibalik seperti kalimat tanya: **Auxiliary + Subject + Verb** ("Not only **did she** pass...").',
        },
      ],
      formulasOrTemplates: [
        'Paralel: A, B, and C (semua Noun / semua V-ing / semua to-V)',
        'Pasangan Korelatif Wajib: Both...and | Either...or | Neither...nor | Not only...but also',
        'Inversi Negatif: [Never / Rarely / Not only] + [do/does/did/has/can] + [Subjek] + [Verb]',
      ],
      signalWords: [
        { term: 'and / or / as well as / than', meaning: 'Cek paralelisme bentuk di sisi kiri dan kanan!' },
        { term: 'Not only / Rarely / Seldom (di awal)', meaning: 'Wajib Inversi: Aux + Subjek + Verb' },
        { term: '-tion / -ive / -ly', meaning: 'Cek posisi kelas kata (Noun / Adj / Adv)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Error Identification (Written Expression)',
      stimulusText:
        'The new software helps analysts [A: collect] customer data, [B: organizing] regional trends, and [C: generate] automated forecasts [D: efficiently].',
      questionPrompt: 'Identify the underlined segment (A, B, C, or D) that must be changed for the sentence to be correct.',
      choices: ['(A) collect', '(B) organizing', '(C) generate', '(D) efficiently'],
      correctAnswerLabel: '(B) organizing',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Lihat Daftar 3 Item Dihubungkan "and"',
          detail: 'Ada rangkaian tiga tindakan setelah "helps analysts": (1) collect, (2) organizing, (3) generate.',
        },
        {
          stepTitle: 'Langkah 2 — Cek Simetri Bentuk',
          detail: '"collect" = V1 dasar, "generate" = V1 dasar, tetapi "organizing" = V-ing (tidak sejajar!).',
        },
        {
          stepTitle: 'Langkah 3 — Verifikasi Opsi Lain',
          detail: '"efficiently" (Adverb) sudah benar karena menjelaskan Verb "generate". Maka kesalahan mutlak ada di (B) — seharusnya "organize".',
        },
      ],
      distractorAnalysis: [
        '(A) & (C) Benar — keduanya paralel bentuk bare infinitive setelah "helps + objek".',
        '(D) Benar — Adverb "-ly" tepat memodifikasi kata kerja.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Pada Written Expression, langsung cek 4 potongan bergaris bawah—jangan buang waktu memikirkan bagian kalimat yang tidak digarisbawahi.',
        'Jika melihat kata "between", cek apakah pasangannya "and" (bukan "to" atau "or").',
      ],
      commonTraps: [
        'Mengira kata berakhiran "-ly" selalu Adverb—hati-hati dengan Adjective seperti "friendly", "costly", "timely", "likely"!',
        'Lupa membalik Auxiliary sebelum Subjek pada kalimat yang diawali "Not only" atau "Rarely".',
      ],
      comprehensionCheck: [
        {
          id: 'en-gram-err-chk1',
          question: 'Mana kalimat inversi yang benar?',
          choices: [
            'Rarely the committee approves late applications.',
            'Rarely does the committee approve late applications.',
            'Rarely approves the committee late applications.',
          ],
          correctIndex: 1,
          explanation: 'Kata negatif "Rarely" di awal kalimat mewajibkan pola Auxiliary (does) + Subject (the committee) + V1 (approve).',
        },
        {
          id: 'en-gram-err-chk2',
          question: 'Pada "The report was both accurate and ___", bentuk kata apa yang wajib mengisi rumpang?',
          choices: ['thoroughly (Adverb)', 'thoroughness (Noun)', 'thorough (Adjective)'],
          correctIndex: 2,
          explanation: '"accurate" adalah Adjective, sehingga sisi kanan "both ... and ..." wajib sejajar memakai Adjective ("thorough").',
        },
      ],
    },
    practice: {
      instructions:
        'Kerjakan 4 soal Error Identification, Parallelism & Word Form berikut dengan cepat. Target lulus ≥ 75%.',
      drillVariantId: 'toeic',
      questions: [
        {
          id: 'en-gram-err-q1',
          prompt: 'Ms. Sato explained the merger proposal so ______ that every shareholder voted in favor.',
          choices: ['clarity', 'clear', 'clearly', 'clarify'],
          correctIndex: 2,
          explanationId:
            'Kata yang dibutuhkan menjelaskan Verb "explained" → wajib memakai Adverb ("clearly").',
        },
        {
          id: 'en-gram-err-q2',
          prompt: 'Not only ______ the production cost, but the new turbine also doubled energy output.',
          choices: [
            'the design reduced',
            'did the design reduce',
            'reduced the design',
            'was the design reduce',
          ],
          correctIndex: 1,
          explanationId:
            '"Not only" di awal kalimat memicu inversi lampau: did + Subject (the design) + V1 (reduce).',
        },
        {
          id: 'en-gram-err-q3',
          prompt:
            'Find the error: "Good technical writing demands [A: precision], [B: logical organization], and [C: to revise] drafts [D: carefully]."',
          choices: ['(A) precision', '(B) logical organization', '(C) to revise', '(D) carefully'],
          correctIndex: 2,
          explanationId:
            'Item 1 ("precision") dan item 2 ("logical organization") berupa Noun phrase, maka item 3 harus sejajar ("careful revision"), bukan infinitive "to revise".',
        },
        {
          id: 'en-gram-err-q4',
          prompt: 'Applicants must submit ______ a certified transcript or an official enrollment verification letter.',
          choices: ['neither', 'both', 'either', 'not only'],
          correctIndex: 2,
          explanationId:
            'Kata hubung pasangannya adalah "or", sehingga pasangan korelatif yang tepat adalah "either ... or".',
        },
      ],
    },
  },

  // =========================================================================
  // ENGLISH VOCABULARY (Academic & Business Exam Lexicon)
  // =========================================================================
  {
    id: 'en-vocab-collocation-register',
    language: 'en',
    skill: 'vocab',
    examTags: ['ielts', 'toefl-ibt', 'toefl-itp', 'toeic'],
    order: 1,
    code: 'Vocabulary · Topik 1',
    title: 'Academic Word Families, Collocations & Exam Paraphrasing',
    subtitle: 'Menguasai pasangan kata alami (collocation) dan sinonim tingkat tinggi untuk Reading, Listening, dan Writing.',
    estimatedMinutes: 14,
    targetSecPerItem: 25,
    passMinPct: 75,
    concept: {
      overview:
        'Di IELTS, TOEFL, dan TOEIC, menghafal satu kata terpisah tidak cukup—penguji menilai **Collocation** (pasangan kata yang alami dipakai penutur asli, misal "conduct research", bukan "do a research") dan kemampuan mengenali **Parafrase Akademik**.',
      whatExaminersTest:
        'Ketepatan memilih kata sesuai konteks formal/akademik/bisnis serta kemampuan memetakan sinonim antara soal dan teks.',
      corePoints: [
        {
          heading: 'Hafalkan Frasa Kolokasi, Bukan Kata Tunggal',
          detail:
            'Misal: "mitigate risks" (mengurangi risiko), "allocate resources" (mengalokasikan sumber daya), "pose a threat" (menimbulkan ancaman), "reach a consensus" (mencapai kesepakatan).',
        },
        {
          heading: 'Peta Parafrase Ujian (Word Swap)',
          detail:
            'Teks sering memakai "scarce / finite", sementara soal memakai "limited". Teks memakai "bolster / foster", soal memakai "encourage / support".',
        },
        {
          heading: 'Akar & Prefiks Akademik (Latin/Yunani)',
          detail:
            '`sub-` (di bawah), `counter-` (melawan), `un-/in-/ir-` (tidak), `pre-` (sebelum), `re-` (kembali/ulang) membantu menebak ratusan kata baru secara instan.',
        },
      ],
      formulasOrTemplates: [
        'Verb + Noun Collocation: conduct/carry out + study | implement + policy | alleviate/mitigate + problem',
        'Adj + Noun Collocation: viable + alternative | compelling + evidence | substantial + decline',
      ],
      signalWords: [
        { term: 'Mitigate / Alleviate', meaning: 'Meredakan / mengurangi dampak buruk' },
        { term: 'Viable / Feasible', meaning: 'Layak & mungkin dijalankan secara praktis' },
        { term: 'Substantial / Considerable', meaning: 'Besar / signifikan (lebih akademik dari "very big")' },
      ],
    },
    workedExample: {
      title: 'Contoh Soal Collocation & Business/Academic Context',
      stimulusText:
        'To ______ the disruption caused by the supply-chain delay, the operations director arranged backup shipments from two regional depots.',
      questionPrompt: 'Select the most natural and accurate verb to complete the sentence.',
      choices: ['(A) mitigate', '(B) exaggerate', '(C) comply', '(D) hesitate'],
      correctAnswerLabel: '(A) mitigate',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Identifikasi Objek & Tujuan Tindakan',
          detail: 'Objeknya "disruption" (gangguan negatif). Mengatur pengiriman cadangan bertujuan mengurangi dampak gangguan tersebut.',
        },
        {
          stepTitle: 'Langkah 2 — Cocokkan Kolokasi Resmi',
          detail: '"mitigate + disruption/risk/damage" adalah kolokasi baku di TOEIC, TOEFL, dan IELTS.',
        },
      ],
      distractorAnalysis: [
        '(B) exaggerate berarti melebih-lebihkan (berlawanan dengan tujuan).',
        '(C) comply membutuhkan preposisi "with" (comply with rules).',
        '(D) hesitate berarti ragu-ragu (kata kerja intransitif, tidak menerima objek langsung).',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Cek preposisi setelah rumpang! "comply WITH", "adhere TO", "contribute TO", "result IN" langsung mengeliminasi 2–3 opsi salah dalam 5 detik.',
        'Kelompokkan kosakata berdasarkan tema ujian: Lingkungan, Teknologi, Pendidikan, Ekonomi, dan Kantor/Logistik.',
      ],
      commonTraps: [
        'False Friends / Terjemahan literal Bahasa Indonesia: "make a research" (salah) → seharusnya "conduct research".',
        'Memilih kata yang artinya mirip tetapi kelas katanya atau preposisinya tidak cocok dengan struktur kalimat.',
      ],
      comprehensionCheck: [
        {
          id: 'en-vocab-col-chk1',
          question: 'Pasangan kolokasi akademik manakah yang paling tepat untuk arti "melakukan penelitian"?',
          choices: ['make a research', 'conduct research', 'open a research'],
          correctIndex: 1,
          explanation: '"Research" adalah uncountable noun dan kolokasi resminya adalah "conduct / carry out research".',
        },
        {
          id: 'en-vocab-col-chk2',
          question: 'Jika teks Reading menulis "a viable solution", frasa parafrase mana di pilihan jawaban yang maknanya sama?',
          choices: ['a workable and practical solution', 'an outdated solution', 'a secret solution'],
          correctIndex: 0,
          explanation: '"Viable" bermakna layak dijalankan dan praktis (workable/feasible).',
        },
      ],
    },
    practice: {
      instructions:
        'Uji ketepatan kolokasi, preposisi pasangan, dan parafrase akademik pada 4 soal berikut. Target lulus ≥ 75%.',
      drillVariantId: 'toeic',
      questions: [
        {
          id: 'en-vocab-col-q1',
          prompt: 'All contractors working on the construction site must strictly ______ with the revised safety regulations.',
          choices: ['adhere', 'comply', 'implement', 'mitigate'],
          correctIndex: 1,
          explanationId:
            'Preposisi setelah rumpang adalah "with" → pasangan kolokasi baku adalah "comply with" ("adhere" memakai "to").',
        },
        {
          id: 'en-vocab-col-q2',
          prompt: 'The board decided to ______ additional funds to the renewable energy research division.',
          choices: ['allocate', 'hesitate', 'deter', 'fluctuate'],
          correctIndex: 0,
          explanationId:
            '"Allocate funds/resources to..." adalah kolokasi bisnis/akademik untuk mengalokasikan dana.',
        },
        {
          id: 'en-vocab-col-q3',
          prompt: 'Recent clinical trials have produced ______ evidence that regular sleep boosts memory consolidation.',
          choices: ['compelling', 'fragile', 'redundant', 'ambiguous'],
          correctIndex: 0,
          explanationId:
            '"Compelling evidence" (bukti yang sangat meyakinkan) adalah kolokasi standar IELTS & TOEFL.',
        },
        {
          id: 'en-vocab-col-q4',
          prompt: 'Because freshwater reserves are finite in arid regions, governments must encourage conservation. ("finite" ≈ ...)',
          choices: ['unlimited', 'limited', 'polluted', 'underground'],
          correctIndex: 1,
          explanationId:
            '"Finite" berarti terbatas (limited), lawan kata dari "infinite".',
        },
      ],
    },
  },

  // =========================================================================
  // ENGLISH WRITING & SPEAKING STUDIO (IELTS / TOEFL iBT)
  // =========================================================================
  {
    id: 'en-studio-essay-task2',
    language: 'en',
    skill: 'studio',
    subSkillLabel: 'Writing',
    examTags: ['ielts', 'toefl-ibt'],
    order: 1,
    code: 'Writing · Topik 1',
    title: 'Opinion & Discussion Essay (IELTS Task 2 & TOEFL Discussion)',
    subtitle: 'Kerangka 4 paragraf PEEL yang jelas, koheren, dan memenuhi 4 kriteria rubrik Band 7.0+.',
    estimatedMinutes: 18,
    targetSecPerItem: 180,
    passMinPct: 65,
    isProductive: true,
    concept: {
      overview:
        'Kesalahan terbesar di Writing bukan sekadar grammar, melainkan esai yang tidak punya posisi jelas (thesis statement) dan paragraf yang melompat-lompat tanpa contoh konkret. Gunakan struktur 4 paragraf baku + rumus **PEEL** agar skor Task Response dan Coherence melonjak.',
      whatExaminersTest:
        '4 Kriteria Resmi: (1) Task Response (menjawab semua bagian prompt + posisi konsisten), (2) Coherence & Cohesion (alur paragraf & transisi alami), (3) Lexical Resource (kolokasi akademik), (4) Grammatical Range & Accuracy (variasi kalimat majemuk).',
      corePoints: [
        {
          heading: 'Struktur 4 Paragraf Anti-Gagal',
          detail:
            'P1: Pendahuluan (Parafrase topik + Thesis/Posisi jelas). P2: Argumen Utama 1 (PEEL). P3: Argumen Utama 2 / Pandangan Lawan + Bantahan (PEEL). P4: Kesimpulan (Tegaskan ulang posisi tanpa ide baru).',
        },
        {
          heading: 'Rumus Paragraf Tubuh: P - E - E - L',
          detail:
            'P (Point / Kalimat topik) → E (Explain / Jelaskan mengapa) → E (Example / Contoh konkret nyata) → L (Link / Kaitkan kembali ke tesis).',
        },
        {
          heading: 'Alokasi Waktu 40 Menit (IELTS Task 2)',
          detail:
            '5 menit Outline ide & kosakata → 30 menit Menulis (target 265–290 kata) → 5 menit Proofreading (cek S-V, artikel a/the, ejaan).',
        },
      ],
      formulasOrTemplates: [
        'Intro: [Paraphrase issue]. While some argue [Side A], I firmly contend that [Your Position] due to [Reason 1] and [Reason 2].',
        'Body PEEL: Firstly, [Main Point]. This is primarily because [Explanation]. For example, [Concrete Example]. Consequently, [Link to Thesis].',
        'Conclusion: In conclusion, although [Concession], [Restate Thesis] remains the more sustainable approach.',
      ],
      signalWords: [
        { term: 'While / Although / Admittedly', meaning: 'Memperkenalkan pandangan lawan secara berimbang (Complex Sentence!)' },
        { term: 'Furthermore / In addition', meaning: 'Menambah argumen pendukung tanpa mengulang "Also"' },
        { term: 'Consequently / As a result', meaning: 'Menunjukkan dampak logis pada kalimat Link' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Esai Band 7.5+ (Struktur PEEL)',
      stimulusText:
        'Prompt: Some people believe remote work increases employee productivity, while others think it weakens team collaboration. Discuss both views and give your own opinion.',
      questionPrompt: 'Bagaimana menyusun 1 paragraf tubuh (Body Paragraph) yang memenuhi kriteria Band 7.5?',
      correctAnswerLabel: 'Paragraf dengan 1 Ide Utama + Penjelasan Logis + Contoh Spesifik + Kalimat Link',
      modelResponse:
        '[P] Proponents of remote work rightly highlight its substantial impact on focused productivity. [E-Explain] Eliminating daily commutes saves workers up to two hours per day, allowing them to channel greater mental energy into deep analytical tasks without frequent office interruptions. [E-Example] For instance, a 2023 study of software teams adopting flexible schedules reported a 13% rise in completed deliverables alongside lower employee burnout. [L-Link] Thus, giving professionals autonomy over their workspace can directly enhance output quality.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tulis Kalimat Topik Singkat [P]',
          detail: 'Langsung nyatakan 1 ide utama paragraf ("impact on focused productivity") tanpa bertele-tele.',
        },
        {
          stepTitle: 'Langkah 2 — Jelaskan Mekanisme Sebab-Akibat [E-Explain]',
          detail: 'Jelaskan MENGAPA kerja jarak jauh meningkatkan fokus (hemat waktu komuter + minim gangguan kantor).',
        },
        {
          stepTitle: 'Langkah 3 — Kunci dengan Contoh & Link [E-Example + L]',
          detail: 'Berikan ilustrasi nyata tim perangkat lunak lalu tutup dengan "Thus,..." yang mengaitkan ke topik.',
        },
      ],
      distractorAnalysis: [
        'Hindari memasukkan 3–4 ide berbeda dalam 1 paragraf tanpa penjelasan mendalam (skor Coherence tertahan di Band 5.5–6.0).',
        'Hindari klise hafalan seperti "Nowadays, in this modern era, every coin has two sides".',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Selalu luangkan 4–5 menit pertama untuk membuat kerangka 2 argumen + 2 contoh sebelum mengetik kalimat pertama—ini menghemat 10 menit kebuntuan di tengah esai.',
        'Sisakan 3–5 menit terakhir khusus memeriksa kesalahan paling mahal: Subject-Verb agreement, bentuk singular/plural, dan tanda baca koma.',
      ],
      commonTraps: [
        'Menulis di bawah 250 kata (IELTS Task 2) atau hanya membahas 1 sisi padahal prompt meminta "Discuss both views and give your own opinion".',
        'Memakai kata hubung berlebihan di setiap kalimat ("Firstly... Moreover... Furthermore... In addition...").',
      ],
      comprehensionCheck: [
        {
          id: 'en-studio-w-chk1',
          question: 'Apa urutan elemen yang benar dalam rumus paragraf tubuh PEEL?',
          choices: [
            'Point → Explain → Example → Link',
            'Paragraph → Ending → Essay → List',
            'Quote → Opinion → Joke → Conclusion',
          ],
          correctIndex: 0,
          explanation: 'PEEL (Point, Explain, Example, Link) memastikan setiap paragraf utuh, logis, dan didukung bukti nyata.',
        },
        {
          id: 'en-studio-w-chk2',
          question: 'Jika prompt meminta "Discuss both views and give your own opinion", apa syarat wajib agar tidak terkena penalti Task Response?',
          choices: [
            'Cukup bahas pendapat yang Anda setujui saja',
            'Membahas kedua sudut pandang secara berimbang DAN menyatakan opini pribadi Anda dengan jelas',
            'Menulis kesimpulan dengan 2 argumen baru',
          ],
          correctIndex: 1,
          explanation: 'Semua bagian perintah soal (both views + own opinion) wajib dijawab tuntas, dan kesimpulan tidak boleh memperkenalkan ide baru.',
        },
      ],
    },
    practice: {
      instructions:
        'Latih pemahaman struktur esai & uji cepat rubrik Writing di bawah ini (atau lanjut praktik menulis penuh di tab Studio AI setelahnya). Target lulus ≥ 65%.',
      questions: [
        {
          id: 'en-studio-w-q1',
          prompt:
            'Prompt: "Governments should invest more in public transit than in building new highways. To what extent do you agree?" — Mana Thesis Statement terbaik untuk Band 7.5+?',
          choices: [
            'In this essay I will talk about buses and highways in modern society.',
            'I strongly agree that prioritizing public transit over highway expansion is far more effective for cutting urban congestion and carbon emissions.',
            'Public transport is good and highways are also good depending on people.',
            'Every coin has two sides when discussing transportation.',
          ],
          correctIndex: 1,
          explanationId:
            'Thesis yang kuat langsung menyatakan tingkat persetujuan ("strongly agree") sekaligus memetakan 2 alasan utama (kemacetan & emisi karbon).',
        },
        {
          id: 'en-studio-w-q2',
          prompt: 'Kalimat mana yang merupakan contoh Complex Sentence dengan konsesi (Concession) yang meningkatkan skor Grammatical Range?',
          choices: [
            'Online courses are cheap. Many students like them.',
            'Although online courses lack face-to-face supervision, they expand higher education access to remote learners.',
            'Online courses are good and cheap and fast and flexible.',
            'Because online courses are cheap.',
          ],
          correctIndex: 1,
          explanationId:
            'Memakai klausa subordinat "Although..." menggabungkan konsesi dan argumen utama secara akurat tanpa fragment.',
        },
        {
          id: 'en-studio-w-q3',
          prompt: 'Apa kesalahan fatal pada paragraf kesimpulan (Conclusion) esai akademik?',
          choices: [
            'Memparafrase ulang thesis statement',
            'Merangkum dua poin utama secara singkat',
            'Memperkenalkan argumen atau statistik yang sama sekali baru',
            'Menulis 2–3 kalimat yang tegas dan ringkas',
          ],
          correctIndex: 2,
          explanationId:
            'Kesimpulan hanya merangkum & menegaskan posisi, tidak pernah boleh membawa argumen baru yang tidak dibahas di paragraf tubuh.',
        },
      ],
    },
  },
  {
    id: 'en-studio-speaking-fluency',
    language: 'en',
    skill: 'studio',
    subSkillLabel: 'Speaking',
    examTags: ['ielts', 'toefl-ibt'],
    order: 2,
    code: 'Speaking · Topik 2',
    title: 'Structured Speaking Response (IELTS Part 1–3 & TOEFL Speaking)',
    subtitle: 'Kerangka bicara A-R-E-E dan Storytelling 2 Menit agar lancar, terstruktur, dan bebas jeda gugup.',
    estimatedMinutes: 16,
    targetSecPerItem: 90,
    passMinPct: 65,
    isProductive: true,
    concept: {
      overview:
        'Penguji Speaking IELTS & TOEFL iBT tidak menilai apakah aksen Anda seperti orang Inggris/Amerika—mereka menilai **Kelancaran (Fluency)**, **Pengembangan Ide**, **Ketepatan Kosakata**, dan **Kejelasan Pelafalan (Intelligibility)**.',
      whatExaminersTest:
        'Kemampuan menjawab spontan lebih dari 1 kalimat pendek, menjaga alur logis dengan discourse markers alami, dan menggunakan variasi tenses (Past/Present/Future) secara akurat.',
      corePoints: [
        {
          heading: 'Rumus A-R-E-E untuk Jawaban Singkat & Opini (Part 1 & 3 / TOEFL Q1)',
          detail:
            'A (Answer directly) → R (Reason) → E (Example nyata) → E (Extra contrast/future thought). Ini menjamin jawaban berdurasi ideal 25–45 detik tanpa kehabisan kata.',
        },
        {
          heading: 'Peta 1 Menit untuk IELTS Cue Card (Part 2 — Bicara 2 Menit)',
          detail:
            'Jangan tulis kalimat penuh saat 1 menit persiapan! Tulis hanya 4 titik kata kunci: Latar Belakang (Past) → Deskripsi Detail → Pengalaman Spesifik → Perasaan/Pelajaran (Present/Future).',
        },
        {
          heading: 'Natural Fillers vs Dead Silence',
          detail:
            'Gunakan jeda pemikir alami ("That’s an interesting question...", "Off the top of my head...", "What stands out most is...") daripada diam lama atau mengulang "ehh... umm...".',
        },
      ],
      formulasOrTemplates: [
        'A-R-E-E: "Definitely yes / Personally, I lean toward [A], mainly because [R]. For instance, [E]. That said, [Extra nuance]."',
        'Part 2 Opening: "I’d like to talk about [Topic], which happened back when [Context]."',
      ],
      signalWords: [
        { term: 'Off the top of my head', meaning: 'Beli waktu berpikir 2 detik secara natural' },
        { term: 'What stands out most is', meaning: 'Menyoroti detail utama dalam cerita Part 2' },
        { term: 'Having said that / On the flip side', meaning: 'Menunjukkan kedewasaan berpikir di Part 3' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Respons Speaking Band 7.5+ (Rumus A-R-E-E)',
      stimulusText: 'Examiner Question (Part 3 / TOEFL Independent): "Do you think public libraries will still be important in the digital age?"',
      questionPrompt: 'Bagaimana mengembangkan jawaban selama ~40 detik secara terstruktur?',
      correctAnswerLabel: 'Direct Answer + Reason + Specific Example + Nuanced Closing',
      modelResponse:
        '[A] Absolutely, I believe public libraries will remain vital even as e-books dominate. [R] Beyond lending books, they serve as free, quiet community hubs where anyone can access high-speed internet and study space regardless of income. [E] For example, in my hometown, university students and remote freelancers rely on the municipal library every afternoon during exam seasons. [E-Extra] So while the format of information is shifting digitally, the social role of libraries is actually expanding.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Jawab Tegas di Detik 1–4 [A]',
          detail: 'Jangan berputar-putar: langsung nyatakan sikap ("Absolutely, I believe...").',
        },
        {
          stepTitle: 'Langkah 2 — Berikan Alasan Inti [R] + Contoh Lokal [E]',
          detail: 'Sebut fungsi sosial perpustakaan sebagai ruang belajar gratis, lalu kuatkan dengan contoh kota Anda sendiri.',
        },
        {
          stepTitle: 'Langkah 3 — Tutup dengan Kalimat Sintesis [E-Extra]',
          detail: 'Kalimat penutup ("So while...") memberi kesan jawaban selesai dengan mulus, bukan berhenti mendadak.',
        },
      ],
      distractorAnalysis: [
        'Hindari jawaban 1 kalimat ("Yes, libraries are good for reading books.") yang membuat penguji harus terus memancing.',
        'Hindari mengulang kata persis pertanyaan penguji; ganti "important" → "vital", "digital age" → "as e-books dominate".',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Jika salah ucap grammar di tengah kalimat, perbaiki cepat 1 kali ("he go—sorry, he went") lalu lanjutkan bicara—jangan berhenti total.',
        'Rekam suaramu di Studio AI dan cek apakah intonasimu naik-turun alami (tidak datar seperti membaca teks).',
      ],
      commonTraps: [
        'Menghafal skrip panjang kata demi kata: penguji IELTS langsung mengenali jawaban hafalan dan menurunkan skor Fluency.',
        'Lupa memakai Past Tense saat menceritakan kejadian masa lalu di Cue Card Part 2.',
      ],
      comprehensionCheck: [
        {
          id: 'en-studio-s-chk1',
          question: 'Apa yang sebaiknya Anda tulis selama 1 menit persiapan pada IELTS Speaking Part 2?',
          choices: [
            'Kalimat pembuka lengkap sepanjang 2 paragraf',
            '4–6 kata kunci alur (Latar, Detail, Cerita, Kesan) agar mudah dikembangkan alami',
            'Tidak perlu mencatat apa pun sama sekali',
          ],
          correctIndex: 1,
          explanation: 'Catatan kata kunci menjaga struktur 2 menit tanpa membuat Anda terdengar seperti membaca naskah.',
        },
        {
          id: 'en-studio-s-chk2',
          question: 'Apakah Anda harus memakai aksen British atau American murni untuk mendapat Band 8.0 di IELTS Speaking?',
          choices: [
            'Ya, aksen lokal langsung menurunkan skor',
            'Tidak—yang dinilai adalah kejelasan artikulasi, tekanan kata (word stress), dan intonasi yang mudah dipahami',
            'Hanya aksen British yang diterima',
          ],
          correctIndex: 1,
          explanation: 'Rubrik resmi IELTS & TOEFL menilai intelligibility (kejelasan dipahami), bukan aksen geografis tertentu.',
        },
      ],
    },
    practice: {
      instructions:
        'Uji pengambilan keputusan strategi Speaking pada 3 skenario berikut (lalu lanjutkan praktik rekam suara langsung di Studio AI). Target lulus ≥ 65%.',
      questions: [
        {
          id: 'en-studio-s-q1',
          prompt:
            'Penguji bertanya di Part 1: "Do you enjoy cooking?" — Respons mana yang paling tepat menerapkan pola A-R-E-E?',
          choices: [
            'Yes, I like cooking very much.',
            'Actually, I really enjoy it, mainly because it helps me unwind after work. Just last Sunday, I tried making homemade ramen from scratch, though I still keep weekday meals super quick.',
            'Cooking is a process of heating food using gas or electricity.',
            'No, I don’t know.',
          ],
          correctIndex: 1,
          explanationId:
            'Respons tersebut memberi jawaban langsung, alasan emosional, contoh nyata hari Minggu lalu, dan nuansa tambahan—alami & kaya kosakata.',
        },
        {
          id: 'en-studio-s-q2',
          prompt:
            'Saat ditanya pertanyaan sulit di IELTS Part 3 ("How will AI affect rural economies?"), apa yang paling cerdas dilakukan jika butuh 2 detik berpikir?',
          choices: [
            'Diam membisu selama 8 detik',
            'Berkata "That’s a fascinating question—off the top of my head, I’d say two shifts stand out..."',
            'Berkata "I have no idea, next question please"',
            'Mengulang pertanyaan 3 kali dengan suara pelan',
          ],
          correctIndex: 1,
          explanationId:
            'Natural filler memberi jeda berpikir yang mulus sekaligus langsung memetakan struktur jawaban ("two shifts stand out").',
        },
        {
          id: 'en-studio-s-q3',
          prompt: 'Saat berbicara di TOEFL Speaking, Anda sadar baru saja salah menyebut tense ("Yesterday I go..."). Apa tindakan terbaik?',
          choices: [
            'Berhenti 5 detik dan mengulang seluruh jawaban dari kalimat pertama',
            'Lakukan self-correction cepat ("...I went to the lab") lalu lanjutkan bicara dengan percaya diri',
            'Panik dan langsung mengakhiri rekaman',
            'Berbicara sepelan mungkin agar kesalahan tidak terdengar',
          ],
          correctIndex: 1,
          explanationId:
            'Self-correction singkat justru menunjukkan kontrol bahasa yang baik tanpa merusak kelancaran (fluency).',
        },
      ],
    },
  },
];
