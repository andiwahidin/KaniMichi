import type { SkillTopicUnit } from '../../types/skillTopic';

export const EN_EXTRA_SKILL_TOPICS: SkillTopicUnit[] = [
  {
    id: 'en-read-rhetorical-sentence',
    language: 'en',
    skill: 'reading',
    examTags: ['toefl-ibt', 'ielts', 'toefl-itp'],
    order: 4,
    code: 'Reading · Topik 4',
    title: 'Rhetorical Purpose, Sentence Insertion & Summary Tables (HOTS Academic Reading)',
    subtitle:
      'Kuasai tipe soal tersulit di TOEFL iBT & IELTS Academic Reading: menebak ALASAN penulis menyebut suatu contoh, menyisipkan kalimat di slot [■], dan memilih klaim inti vs detail.',
    estimatedMinutes: 16,
    targetSecPerItem: 75,
    passMinPct: 75,
    concept: {
      overview:
        'Soal Reading tingkat lanjut tidak lagi bertanya "Apa arti kata X?", melainkan "Mengapa penulis menyelipkan studi tahun 1998 di paragraf 3?" atau "Di kotak [A][B][C][D] mana kalimat baru ini paling logis disisipkan?".',
      whatExaminersTest:
        'Pemahaman struktur kohesi antar-kalimat (pronoun, demonstratives, contrast markers) dan fungsi retoris argumen (illustrate, refute, qualify, trace origin).',
      beginnerFoundation: {
        intuition:
          'Bayangkan sebuah paragraf sebagai susunan gerbong kereta yang disambung pengait khusus. Kata seperti "This discrepancy" atau "However, such methods" adalah PENGAIT yang hanya bisa dipasang persis setelah kalimat yang memperkenalkan "discrepancy" atau "methods" tadi!',
        analogy:
          'Saat mengerjakan Sentence Insertion, Anda tidak sedang mengarang indah—Anda sedang mencari sambungan pipa: pipa bertuliskan "This unexpected result..." WAJIB disambung setelah pipa yang berisi eksperimen dan hasilnya!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Untuk soal Rhetorical Purpose ("Why does the author mention X?"), baca 1 kalimat SEBELUM kata X—di situlah klaim topik yang ingin dibuktikan oleh contoh X.',
          'Langkah 2 (Menengah): Untuk soal Sentence Insertion, lingkari kata ganti/penghubung di kalimat sisipan ("However", "These findings", "Consequently", "The former"). Kalimat sisipan tidak mungkin mendahului kata benda yang dirujuknya.',
          'Langkah 3 (HOTS): Untuk soal Prose Summary, tolak opsi yang faktual/benar di teks TAPI hanya mencakup 1 contoh kecil, atau opsi yang menyisipkan sebab-akibat yang tidak pernah diklaim penulis.',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Menghubungkan contoh konkret ke kalimat topik sebelumnya.',
          sample: 'Urban trees dramatically cool neighborhoods. For instance, a shaded street in Phoenix measured 6°C cooler.',
          breakdown:
            'Jika ditanya "Why does the author mention Phoenix?", jawabannya BUKAN untuk membahas wisata Phoenix, melainkan "to provide a concrete example of urban cooling".',
        },
        {
          level: 'Menengah',
          focus: 'Melacak rantai pronomina (This / Such / They) pada Sentence Insertion.',
          sample: '[A] Early batteries corroded rapidly. [B] This limitation confined early EVs to short city trips. [C]',
          breakdown:
            'Frasa "This limitation" menuntut slot tepat sesudah kalimat yang menyebut keterbatasan ("corroded rapidly") → posisi [B].',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Membedakan fungsi "Refute / Qualify" vs "Support" dalam argumen ilmiah.',
          sample: 'Critics contend solar panels degrade fast; nevertheless, field audits across 20 years reveal less than 0.5% annual loss.',
          breakdown:
            'Penulis menyebut "Critics contend..." bukan untuk menyetujuinya, melainkan untuk MEMBANTAH kekhawatiran tersebut dengan data audit lapangan.',
        },
      ],
      corePoints: [
        {
          heading: '1. Peta Kata Kerja Tujuan Retoris (Rhetorical Verbs)',
          detail:
            'Kenali makna cepat pilihan jawaban: to illustrate (memberi contoh), to refute/challenge (membantah klaim), to account for (menjelaskan penyebab), to qualify (memberi batasan/syarat pada klaim sebelumnya), to contrast (membandingkan).',
        },
        {
          heading: '2. Aturan Emas Kohesi [Old Info → New Info]',
          detail:
            'Dalam prosa akademik Inggris, bentuk indefinite ("a novel enzyme") muncul lebih dulu, baru diikuti bentuk definite ("the enzyme / this catalyst"). Kalimat yang memakai "the + noun" hampir selalu berada SETELAH perkenalannya.',
        },
      ],
      formulasOrTemplates: [
        'Rhetorical Purpose: [Topic Claim] → [Signal: For instance / Indeed / However] → [Target Mention X]  ⇒ Jawaban = klaim di kalimat sebelumnya!',
        'Insertion Check: Baca [Kalimat Sebelum Slot] + [Kalimat Sisipan] + [Kalimat Sesudah Slot] untuk memastikan transisi kedua sisi mulus.',
      ],
      signalWords: [
        { term: 'To qualify a previous claim', meaning: 'Membatasi/memberi pengecualian pada pernyataan sebelumnya' },
        { term: 'To refute / undermine', meaning: 'Membantah atau melemahkan teori/argumen lain' },
        { term: 'This / Such + [Abstract Noun]', meaning: 'Wajib merujuk ringkasan kalimat tepat sebelumnya!' },
        { term: 'Nevertheless / Albeit', meaning: 'Menunjukkan batasan/kontras tanpa membatalkan fakta utama' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah HOTS TOEFL iBT: Sentence Insertion & Rhetorical Purpose',
      stimulusText:
        '[A] Deep-sea hydrothermal vents support thriving ecosystems without sunlight. [B] Bacteria near these vents oxidize hydrogen sulfide to produce organic nutrients through chemosynthesis. [C] Yet, because water temperatures near the chimney exceed 350°C, no complex organism can survive directly inside the vent plume. [D]',
      stimulusTranslationId:
        '[A] Lubang hidrotermal laut dalam menopang ekosistem subur tanpa sinar matahari. [B] Bakteri di dekat lubang ini mengoksidasi hidrogen sulfida untuk menghasilkan nutrisi organik lewat kemosintesis. [C] Namun, karena suhu air di dekat cerobong melebihi 350°C, tak ada organisme kompleks yang mampu bertahan langsung di dalam semburan lubang.',
      questionPrompt:
        'Where would the following sentence best fit? "These primary producers then serve as the dietary foundation for giant tube worms, blind shrimp, and clams."',
      choices: ['(A) Slot [A]', '(B) Slot [B]', '(C) Slot [C]', '(D) Slot [D]'],
      correctAnswerLabel: '(C) Slot [C]',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Bedah Pengait di Kalimat Sisipan',
          detail:
            'Kalimat sisipan dibuka dengan frasa "These primary producers then serve as the dietary foundation...". Frasa "These primary producers" menuntut kalimat sebelumnya menyebut suatu produsen makanan!',
        },
        {
          stepTitle: 'Langkah 2 — Cocokkan Referennya di Paragraf',
          detail:
            'Kalimat sebelum [B] membahas lubang hidrotermal (bukan organisme). Kalimat antara [B] dan [C] memperkenalkan "Bacteria... produce organic nutrients" = produsen primer! Maka kalimat sisipan harus langsung mengikuti bakteri di slot [C].',
        },
        {
          stepTitle: 'Langkah 3 — Cek Sambungan ke Kalimat Sesudah Slot [C]',
          detail:
            'Setelah menyebut tube worms, shrimp, dan clams bertahan dari bakteri itu, kalimat setelah [C] ("Yet, ... no complex organism can survive directly inside the vent plume") terasa amat logis karena langsung membatasi di mana organisme kompleks tersebut dapat hidup!',
        },
      ],
      distractorAnalysis: [
        '(A) salah: Tidak ada produsen primer sebelum kalimat pertama.',
        '(B) salah: Belum ada penjelasan tentang bakteri penghasil nutrisi sebelum slot [B].',
        '(D) salah: Jika ditaruh di akhir, kata "Yet... no complex organism can survive inside the plume" menjadi terputus dari rantai makanan yang seharusnya didahulukan.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Pada Sentence Insertion, jangan baca ulang seluruh bacaan—baca 1 kalimat sebelum dan 1 kalimat sesudah tiap slot sambil cek rujukan "This/These/Such/However".',
        'Untuk soal Summary, langsung eliminasi opsi yang mengandung fakta detail spesifik (angka tahun, nama satu kota kecil) jika teksnya membahas fenomena global.',
      ],
      commonTraps: [
        'Tertipu opsi Rhetorical Purpose yang isinya benar secara fakta tetapi salah secara FUNGSI (misal memilih "to describe how X looks" padahal fungsi X di paragraf adalah membantah teori Y).',
        'Menyisipkan kalimat berkontras ("However...") sebelum ide positifnya selesai dijelaskan.',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "True Detail, Wrong Function"',
          baitPattern: 'Pertanyaan: "Why does the author mention the 1974 drought?" — Opsi A menjelaskan definisi kekeringan 1974, padahal kalimat sebelumnya berbunyi: "Even robust ecosystems have tipping points."',
          whyItTraps:
            'Peserta memilih opsi yang paling akurat secara faktual mengenai kejadian 1974, lupa bahwa soal menanyakan TUJUAN retoris penulis (membuktikan adanya tipping point).',
          counterStrategy:
            'Terjemahkan pertanyaan "Why does the author mention X?" menjadi "X dipakai sebagai bukti untuk membuktikan kalimat apa?".',
        },
      ],
      comprehensionCheck: [
        {
          id: 'en-read-rh-chk1',
          question: 'If an insertion sentence begins with "This apparent contradiction is resolved when...", what MUST appear immediately before the slot?',
          choices: [
            '1. A clear explanation of the final solution.',
            '2. Two facts or results that seem to conflict with each other.',
            '3. A list of irrelevant historical dates.',
          ],
          correctIndex: 1,
          explanation: '"This apparent contradiction" refers back to two seemingly conflicting observations presented right before the slot.',
        },
        {
          id: 'en-read-rh-chk2',
          question: 'What is the most common reason an accurate fact from the passage is WRONG in a TOEFL Prose Summary question?',
          choices: [
            '1. It is a minor supporting detail rather than a major section idea.',
            '2. It uses simpler English synonyms.',
            '3. It appears in the final paragraph.',
          ],
          correctIndex: 0,
          explanation: 'Prose Summary items test macro-ideas; minor examples (even if 100% true in the text) are classic HOTS distractors.',
        },
      ],
    },
    practice: {
      instructions: 'Analisis fungsi retoris penulis dan kohesi kalimat untuk menyelesaikan 3 soal HOTS Academic Reading berikut.',
      drillVariantId: 'toefl-ibt',
      drillSectionId: 'reading',
      drillSubTypeId: 'reading-inference',
      questions: [
        {
          id: 'en-read-rh-q1',
          stimulusText:
            'Early linguists assumed that human vocabulary expands primarily through inventing entirely new root words. Yet cross-linguistic corpora tell another story: in modern English, over 60 percent of new technical terms are formed by recombining existing Latin and Greek morphemes, while pure neologisms remain vanishingly rare.',
          prompt: 'Why does the author mention that "over 60 percent of new technical terms are formed by recombining existing Latin and Greek morphemes"?',
          choices: [
            '(A) To argue that modern English is losing its native Germanic grammar',
            '(B) To challenge the earlier assumption that vocabulary grows mainly via wholly new root words',
            '(C) To prove that Greek and Latin are easier to memorize than other languages',
            '(D) To explain why ancient speakers had fewer technical concepts',
          ],
          correctIndex: 1,
          explanationId: 'Kata sambung "Yet" menandai sanggahan terhadap klaim awal ("assumed that human vocabulary expands primarily through inventing entirely new root words"). Maka statistik 60% berfungsi membantah asumsi tersebut.',
        },
        {
          id: 'en-read-rh-q2',
          stimulusText:
            '[A] Honeybees rely on the Sun as a celestial compass during foraging flights. [B] However, the Sun appears to move across the sky at roughly 15 degrees per hour. [C] Bees compensate for this solar drift using an internal circadian clock, continuously updating their flight angle even while resting inside a dark hive. [D]',
          prompt: 'Where would the following sentence best fit? "Without a way to adjust for that shift, a bee returning later in the afternoon would fly toward the wrong patch of flowers."',
          choices: ['(A) Slot [A]', '(B) Slot [B]', '(C) Slot [C]', '(D) Slot [D]'],
          correctIndex: 2,
          explanationId: '"that shift" merujuk pada pergerakan matahari 15 derajat per jam (sebelum [C]), lalu kalimat sesudah [C] langsung memberi solusinya ("Bees compensate for this solar drift...").',
        },
        {
          id: 'en-read-rh-q3',
          stimulusText:
            'Although open-plan offices were championed in the 1990s as catalysts for spontaneous collaboration, controlled sensor studies show that removing physical walls actually reduces face-to-face conversation by nearly 70 percent as workers put on headphones and switch to instant messaging to preserve concentration.',
          prompt: 'Which of the following best describes the author’s purpose in citing the "70 percent" sensor study?',
          choices: [
            '(A) To confirm that open-plan offices boost spontaneous face-to-face talk',
            '(B) To illustrate an unintended behavioral consequence that contradicts the original design goal',
            '(C) To recommend banning headphones in corporate workplaces',
            '(D) To trace the architectural history of 1990s furniture',
          ],
          correctIndex: 1,
          explanationId: 'Kontras "Although... were championed as catalysts" vs "actually reduces... by nearly 70 percent" menunjukkan penulis memakai data untuk memperlihatkan hasil tak terduga yang berlawanan dengan tujuan awalnya.',
        },
      ],
    },
  },

  {
    id: 'en-list-attitude-function',
    language: 'en',
    skill: 'listening',
    examTags: ['toefl-ibt', 'ielts', 'toeic', 'toefl-itp'],
    order: 3,
    code: 'Listening · Topik 3',
    title: 'Speaker Attitude, Pragmatic Function & British/Academic Understatement (HOTS)',
    subtitle:
      'Latih telinga menangkap sikap tersembunyi, sindiran halus, keraguan sopan, dan perubahan sikap pembicara di dialog IELTS Part 3, TOEFL iBT & TOEIC.',
    estimatedMinutes: 14,
    targetSecPerItem: 45,
    passMinPct: 75,
    concept: {
      overview:
        'Pada soal Listening level tinggi, jawaban benar sering berlawanan dengan arti literal satu kalimat jika Anda tidak menangkap nada suara, kata hedging ("I suppose...", "Up to a point..."), atau pertanyaan pragmatis ("Why does the professor say...?").',
      whatExaminersTest:
        'Apakah pendengar memahami fungsi komunikatif (bukan arti kamus belaka): setuju bersyarat, menolak secara halus, mengakui kesalahan, atau mengarahkan ulang diskusi.',
      beginnerFoundation: {
        intuition:
          'Dalam bahasa Inggris alami, penolakan atau ketidaksetujuan jarang diucapkan secara kasar ("You are wrong!"). Pembicara sering mengawalinya dengan pujian kecil atau kata "That makes sense in theory, EXCEPT..." atau "I see what you mean, though...".',
        analogy:
          'Seperti lampu kuning sebelum lampu merah: begitu mendengar frasa "I’m not entirely convinced...", "Well, arguably...", atau "I suppose that works if...", bersiaplah—pembicara hampir pasti punya keberatan!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Fokus pada kata sambung keraguan ("though", "actually", "to be honest", "having said that")—kata-kata ini membatalkan persetujuan basa-basi sebelumnya.',
          'Langkah 2 (Menengah): Untuk pertanyaan Pragmatic Function ("What does the speaker mean when he says...?"), ulang secara mental kalimat tepat sebelum dan sesudahnya untuk tahu maksud situasionalnya.',
          'Langkah 3 (HOTS): Waspadai British/Academic Understatement di IELTS & TOEFL: "not exactly ideal" = sangat buruk; "a bit ambitious" = tidak realistis/terlalu sulit; "I couldn’t agree more" = sangat setuju (bukan tidak bisa setuju!).',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Menangkap penolakan halus dengan pola "Yes, but...".',
          sample: 'A: Should we print 500 brochures?  B: That sounds great, except our budget barely covers 200.',
          breakdown:
            'Jangan tertipu "That sounds great"—kata "except" menggagalkan rencana cetak 500 brosur.',
        },
        {
          level: 'Menengah',
          focus: 'Memahami ungkapan idiomatik sikap (I doubt / might as well / beat me to it).',
          sample: 'A: Did you finish the lab report?  B: I wouldn’t hold my breath if I were you.',
          breakdown:
            'Artinya laporan tersebut kemungkinan besar TIDAK akan selesai dalam waktu dekat.',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Understatement & Polite Disagreement di diskusi IELTS Part 3 / TOEFL.',
          sample: 'Tutor: Your hypothesis is certainly bold, though I wonder whether a sample of 12 participants can really support it.',
          breakdown:
            'Makna sebenarnya: sampel terlalu kecil sehingga hipotesisnya tidak cukup terbukti (skeptis/kritis, bukan memuji).',
        },
      ],
      corePoints: [
        {
          heading: '1. Kamus Cepat Understatement Ujian Resmi',
          detail:
            '"A little bit steep" = terlalu mahal; "Not the best timing" = waktu yang buruk; "Could do with some work" = masih jauh dari memuaskan; "I stand corrected" = saya mengaku salah / menerima koreksi.',
        },
        {
          heading: '2. Pertanyaan Retoris di Dialog Kampus',
          detail:
            'Jika mahasiswa bertanya "Do we really have to cite every figure?" atau dosen menjawab "What do you think happened to the control group?", itu berfungsi untuk mengarahkan mahasiswa menemukan kesalahan sendiri.',
        },
      ],
      formulasOrTemplates: [
        'Basa-basi setuju ("Fair enough / Good point") + Pivot ("however / though / having said that") + Sikap Asli!',
        '"I couldn’t care less / couldn’t agree more" → Bentuk negatif justru bermakna MAKSIMAL!',
      ],
      signalWords: [
        { term: 'Having said that / Mind you', meaning: 'Namun perlu diingat / walaupun begitu (membalik arah!)' },
        { term: 'Up to a point / To some extent', meaning: 'Setuju sebagian saja, tidak sepenuhnya' },
        { term: 'Not necessarily / Hardly', meaning: 'Belum tentu / hampir tidak (negasi halus)' },
        { term: 'I stand corrected', meaning: 'Saya mengaku salah setelah dikoreksi' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Audio HOTS: Polite Criticism di Bimbingan Riset',
      dialogueLines: [
        {
          speaker: 'Student (Liam)',
          role: 'male',
          text: 'Dr. Evans, I’ve finished drafting the questionnaire on urban cycling habits. I included 45 detailed questions so we won’t miss a single variable.',
          translationId: 'Dr. Evans, saya sudah selesai menyusun draf kuesioner tentang kebiasaan bersepeda kota. Saya memasukkan 45 pertanyaan rinci agar kita tidak melewatkan satu variabel pun.',
        },
        {
          speaker: 'Professor (Dr. Evans)',
          role: 'female',
          text: 'Well, it’s certainly thorough, Liam. Still, putting myself in a busy commuter’s shoes, I wonder how many people would actually make it past question fifteen without abandoning the form.',
          translationId: 'Yah, itu tentu sangat menyeluruh, Liam. Meski begitu, kalau membayangkan posisi komuter yang sibuk, saya bertanya-tanya berapa banyak orang yang benar-benar sanggup melewati pertanyaan ke-15 tanpa meninggalkan formulir.',
        },
      ],
      questionPrompt: 'What is Dr. Evans’s attitude toward Liam’s questionnaire?',
      choices: [
        '(A) She believes every single one of the 45 questions is essential for commuters.',
        '(B) She doubts commuters will complete such a long questionnaire.',
        '(C) She wants Liam to add fifteen more variables to make it thorough.',
        '(D) She prefers interviewing pedestrians instead of cyclists.',
      ],
      correctAnswerLabel: '(B) She doubts commuters will complete such a long questionnaire.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Kenali Pujian Basa-Basi Awal',
          detail:
            'Profesor berkata "Well, it’s certainly thorough" (= sangat rinci), lalu langsung memasukkan penanda pivot "Still,".',
        },
        {
          stepTitle: 'Langkah 2 — Terjemahkan Kalimat Tidak Langsung',
          detail:
            '"I wonder how many people would actually make it past question fifteen without abandoning the form" adalah cara sopan akademis mengatakan bahwa kuesionernya TERLALU PANJANG dan orang akan berhenti mengisi.',
        },
        {
          stepTitle: 'Langkah 3 — Pilih Parafrase Sikap yang Tepat',
          detail:
            'Opsi (B) memparafrasekan keraguan itu dengan tepat: "doubts commuters will complete such a long questionnaire".',
        },
      ],
      distractorAnalysis: [
        '(A) salah: Berlawanan dengan keberatan sang profesor.',
        '(C) salah (Jebakan Angka): Menangkap angka "fifteen" dari dialog lalu memelintirnya menjadi perintah menambah 15 variabel.',
        '(D) salah: Tidak ada pembahasan pejalan kaki.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Begitu mendengar kata "Still," "Mind you," "Actually," atau "I suppose so, but...", tajamkan fokus penuh pada klausa berikutnya.',
        'Pada pertanyaan sikap ("What does the speaker imply?"), hindari opsi yang mengambil kalimat pembuka pembicara secara harfiah jika diakhiri keraguan.',
      ],
      commonTraps: [
        'Tertipu kalimat pujian awal sebelum kata "though / yet / still" (polite sandwich feedback).',
        'Mengira "I couldn’t agree more" berarti "saya tidak setuju" karena ada kata "couldn’t".',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "Negasi Ganda / Litotes" & Pujian Pengalih',
          baitPattern: 'Speaker A: "The new scheduling app is terrible!" Speaker B: "I couldn’t agree with you more."',
          whyItTraps:
            'Telinga pemula menangkap kata "couldn’t agree" dan menyangka Pembicara B membela aplikasi tersebut.',
          counterStrategy:
            '"Couldn’t agree more" = mustahil bisa lebih setuju dari ini = 100% SETUJU!',
        },
      ],
      comprehensionCheck: [
        {
          id: 'en-list-af-chk1',
          question: 'If a reviewer says, "The proposal is ambitious, though I wonder if the timeline is realistic," what does she actually mean?',
          choices: [
            '1. She thinks the schedule is likely too short to succeed.',
            '2. She is confident the project will finish ahead of schedule.',
            '3. She refuses to read the proposal.',
          ],
          correctIndex: 0,
          explanation: '"Though I wonder if X is realistic" is polite academic skepticism meaning X does not seem achievable in the proposed time.',
        },
        {
          id: 'en-list-af-chk2',
          question: 'What does "I’d take that article’s conclusion with a grain of salt" mean?',
          choices: [
            '1. The conclusion is completely proven.',
            '2. One should stay skeptical and not accept the conclusion uncritically.',
            '3. The article is about culinary nutrition.',
          ],
          correctIndex: 1,
          explanation: '"With a grain of salt" means viewing a claim cautiously without trusting it completely.',
        },
      ],
    },
    practice: {
      instructions: 'Dengarkan dialog dan monolog berikut untuk menangkap maksud pragmatis serta sikap tersirat pembicara.',
      drillVariantId: 'toefl-ibt',
      drillSectionId: 'listening',
      drillSubTypeId: 'listening-lecture',
      questions: [
        {
          id: 'en-list-af-q1',
          dialogueLines: [
            {
              speaker: 'Maya',
              role: 'female',
              text: 'Did the committee approve our request to extend the library hours during finals week?',
              translationId: 'Apakah komite menyetujui permintaan kita memperpanjang jam perpustakaan selama minggu ujian akhir?',
            },
            {
              speaker: 'Noah',
              role: 'male',
              text: 'They seemed sympathetic in principle, yet pointed out that overtime staffing costs alone would eat up half the semester’s facilities budget.',
              translationId: 'Mereka tampak bersimpati secara prinsip, namun menekankan bahwa biaya lembur staf saja akan menghabiskan setengah anggaran fasilitas satu semester.',
            },
          ],
          prompt: 'What does Noah imply about the committee’s reaction?',
          choices: [
            '(A) The committee is unlikely to approve the full extension due to staffing costs.',
            '(B) The committee already hired extra night staff for finals week.',
            '(C) Half the facilities budget has been set aside for library hours.',
            '(D) Maya forgot to submit the request before the deadline.',
          ],
          correctIndex: 0,
          explanationId: 'Frasa "sympathetic in principle, yet..." diikuti alasan anggaran besar menunjukkan keberatan kuat sehingga permintaan kemungkinan ditolak atau tidak disetujui penuh.',
        },
        {
          id: 'en-list-af-q2',
          dialogueLines: [
            {
              speaker: 'Lecturer',
              role: 'male',
              text: 'Now, many textbooks claim medieval guilds were purely anti-competitive monopolies. That’s true up to a point. Having said that, recent archival studies reveal they also standardized apprenticeships and reduced fraud across long-distance trade.',
              translationId: 'Nah, banyak buku teks mengklaim gilda abad pertengahan murni monopoli antipersaingan. Itu benar sampai batas tertentu. Meski begitu, studi arsip terbaru mengungkap mereka juga menstandarkan magang dan menekan penipuan perdagangan jarak jauh.',
            },
          ],
          prompt: 'What is the lecturer’s stance on the textbook claim about medieval guilds?',
          choices: [
            '(A) He dismisses the textbook claim as completely fabricated.',
            '(B) He accepts it partially while arguing it overlooks their positive economic roles.',
            '(C) He believes archival studies confirm guilds only harmed trade.',
            '(D) He advises students to skip the textbook chapter on guilds.',
          ],
          correctIndex: 1,
          explanationId: '"True up to a point. Having said that..." adalah sinyal klasik sikap seimbang: membenarkan sebagian lalu melengkapi sisi positif yang terlewat.',
        },
        {
          id: 'en-list-af-q3',
          dialogueLines: [
            {
              speaker: 'Claire',
              role: 'female',
              text: 'I was planning to present all twelve case studies in fifteen minutes.',
              translationId: 'Aku berencana mempresentasikan seluruh dua belas studi kasus dalam lima belas menit.',
            },
            {
              speaker: 'Daniel',
              role: 'male',
              text: 'Twelve cases in fifteen minutes? You’ll barely have a minute apiece—unless you enjoy speed-reading without catching a breath.',
              translationId: 'Dua belas kasus dalam lima belas menit? Kamu nyaris tak punya satu menit per kasus—kecuali kamu senang membaca cepat tanpa tarik napas.',
            },
          ],
          prompt: 'Why does Daniel say, "unless you enjoy speed-reading without catching a breath"?',
          choices: [
            '(A) To praise Claire’s fast speaking pace',
            '(B) To suggest she trim the number of case studies for the 15-minute slot',
            '(C) To remind her to drink water before presenting',
            '(D) To ask for an extra fifteen minutes from the organizer',
          ],
          correctIndex: 1,
          explanationId: 'Komentar bernada humor/sindiran halus ini bertujuan menyarankan Claire mengurangi jumlah studi kasus karena 12 kasus tidak realistis dalam 15 menit.',
        },
      ],
    },
  },

  {
    id: 'en-gram-inversion-subjunctive',
    language: 'en',
    skill: 'grammar',
    examTags: ['toefl-itp', 'ielts', 'toeic', 'toefl-ibt'],
    order: 3,
    code: 'Grammar · Topik 3',
    title: 'Negative Inversion, Subjunctive, Cleft Sentences & Dangling Participles (HOTS)',
    subtitle:
      'Kuasai materi tata bahasa tingkat elite yang paling sering menjebak peserta di skor TOEFL 550–650+ dan IELTS Band 7.5–8.5.',
    estimatedMinutes: 16,
    targetSecPerItem: 35,
    passMinPct: 75,
    concept: {
      overview:
        'Ketika soal Structure tidak lagi menguji tenses sederhana, penguji menggunakan 4 pola HOTS utama: Inversi Negatif (Not only did...), Inversi Kondisional (Had/Were/Should...), Subjunctive (insist that S + V1), dan Reduksi Klausa Partisip (Dangling Modifier).',
      whatExaminersTest:
        'Kemampuan mengenali pembalikan posisi Auxiliary + Subject, penggunaan kata kerja bentuk dasar (bare infinitive) tanpa "-s/-ed" setelah kata perintah, serta kecocokan subjek di depan dan belakang koma pada klausa partisip.',
      beginnerFoundation: {
        intuition:
          'Biasanya bahasa Inggris selalu berpola [Subject + Verb]. Namun, jika sebuah kalimat MEMULAI dengan kata negatif yang sangat menekan (seperti "Never", "Seldom", "Not only") atau menghapus kata "If" pada pengandaian, bahasa Inggris meminjam urutan kalimat TANYA: [Auxiliary + Subject + Main Verb]—meski kalimatnya bukan pertanyaan!',
        analogy:
          'Pikirkan seperti saklar alarm darurat: begitu kata negatif seperti "Never" atau "Only after..." melompat ke kursi terdepan kalimat, ia menekan tombol "tukar tempat", memaksa "did / has / can / should" maju mendahului subjek!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Cek kata pertama kalimat. Jika diawali Never / Seldom / Rarely / Hardly / Not only / Only after → jangan pilih [Subject + Verb], pilih [Aux + Subject + Verb]!',
          'Langkah 2 (Menengah): Untuk Subjunctive (suggest, demand, recommend, insist, essential, vital) + that + Subject → kata kerja setelah subjek SELALU V1 murni ("be" atau "go", bukan "is" atau "goes" meski subjeknya tunggal!).',
          'Langkah 3 (HOTS): Jika kalimat dimulai dengan V-ing atau V3 di depan koma ("Walking down the hall, ..."), benda pertama tepat SETELAH koma HARUS pelaku asli V-ing/V3 tersebut!',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Memahami Subjunctive V1 murni (Mandatory Verbs/Adjectives).',
          sample: 'The board insisted that the director submit (bukan submits) the audit today.',
          breakdown:
            'Kata "insisted that..." mewajibkan bare infinitive "submit" tanpa akhiran "-s" meskipun "the director" orang ketiga tunggal.',
        },
        {
          level: 'Menengah',
          focus: 'Negative Inversion & Only + Preposition/Clause Inversion.',
          sample: 'Only after the data was verified did the researchers publish the report.',
          breakdown:
            'Jebakan! Pada pola "Only after + [Sub-klausa]", inversi TIDAK terjadi di klausa pertama, melainkan di KLAUSA UTAMA ("did the researchers publish")!',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Inverted Conditionals (Had / Were / Should) & Dangling Participles.',
          sample: 'Built in 1890, the bridge still carries daily traffic.  vs  SALAH: Built in 1890, engineers still inspect the bridge.',
          breakdown:
            'Pada kalimat kedua, subjek setelah koma adalah "engineers" (yang tidak mungkin "built in 1890")—itulah jebakan Dangling Modifier yang paling sering muncul di Error-ID TOEFL!',
        },
      ],
      corePoints: [
        {
          heading: '1. Posisi Inversi pada "Only after / Only when / Not until"',
          detail:
            'Aturan kritis: "Not until 1990 DID the city build..." dan "Only when he arrived DID she leave." Jangan pernah membalik klausa pengantarnya!',
        },
        {
          heading: '2. Tiga Kata Pengganti "If" pada Inversi Kondisional',
          detail:
            'Tipe 1: Should you need help (= If you need help). Tipe 2: Were I in charge (= If I were in charge). Tipe 3: Had they acted earlier (= If they had acted earlier). Perhatikan: kata "if" HARUS DIHAPUS saat memakai inversi.',
        },
        {
          heading: '3. Cleft Sentence (It is/was X that...) untuk Penekanan',
          detail:
            'Digunakan di IELTS Writing & TOEFL untuk menyorot satu unsur: "It was lack of funding—not poor design—that halted the project." Pastikan kata kerja cocok dengan X jika memakai relative clause.',
        },
      ],
      formulasOrTemplates: [
        'Negative Adverbial di Awal: [Never / Rarely / Not only / Under no circumstances] + Aux (do/does/did/has/have/can/was) + Subject + Verb',
        'Subjunctive: [recommend / urge / insist / vital / essential] + that + S + (should) + V1 / be / not + V1',
        'Participle Check: [V-ing / V3 ...], [Subject yg melakukan/menerima aksi V-ing/V3 tersebut] + Verb',
      ],
      signalWords: [
        { term: 'Not only did S V1, but S also...', meaning: 'Wajib inversi di klausa Not only; klausa kedua normal' },
        { term: 'Had + S + V3, S would have V3', meaning: 'Kondisional Tipe 3 tanpa "If"' },
        { term: 'Vital / Essential that S + (not) V1', meaning: 'Subjunctive (dilarang memakai is/are/s)' },
        { term: 'No sooner had S V3 THAN...', meaning: 'Pasangan wajib "No sooner" = "than" (bukan when!)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah HOTS TOEFL Structure: Only After + Inversion',
      stimulusText: 'Only after the final calibration was completed ______ accurate temperature readings.',
      questionPrompt: 'Choose the best option to complete the sentence.',
      choices: [
        '(A) the thermometer produced',
        '(B) did the thermometer produce',
        '(C) produced the thermometer',
        '(D) had produced the thermometer',
      ],
      correctAnswerLabel: '(B) did the thermometer produce',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Deteksi Pemicu Inversi di Awal Kalimat',
          detail:
            'Kalimat diawali "Only after the final calibration was completed...". Ungkapan "Only after..." di awal kalimat memicu inversi pada klausa utama setelahnya.',
        },
        {
          stepTitle: 'Langkah 2 — Bentuk Struktur Inversi Masa Lampau yang Benar',
          detail:
            'Karena konteks lampau ("was completed"), kita harus meletakkan auxiliary "did" sebelum subjek "the thermometer", diikuti V1 murni "produce".',
        },
        {
          stepTitle: 'Langkah 3 — Eliminasi Opsi Tanpa Auxiliary & Tanpa Inversi',
          detail:
            '(A) tidak melakukan inversi. (C) membalik kata kerja utama langsung tanpa "did" (salah dalam bahasa Inggris modern kecuali "be"). (D) kehilangan posisi subjek sebelum kata kerja.',
        },
      ],
      distractorAnalysis: [
        '(A) salah: Susunan normal [Subject + Verb] keliru karena kalimat dibuka frasa "Only after...".',
        '(C) salah: Kata kerja leksikal "produced" tidak boleh melompat ke depan subjek tanpa auxiliary "did".',
        '(D) salah: "had produced" mendahului subjek secara tidak gramatikal.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Hafal pasangan tetap ujian: Hardly / Scarcely ... WHEN ...; No sooner ... THAN ...; Not only ... BUT ALSO ...',
        'Saat melihat "recommend/suggest/insist + that" pada soal Error-ID, cek langsung bentuk kata kerja setelah "that"—hindari jebakan "is/was" atau akhiran "-s"!',
      ],
      commonTraps: [
        'Membalik urutan kata pada KLAUSA PERTAMA setelah "Only when / Not until" (contoh salah: "Not until did the rain stop we went out").',
        'Menulis "If had I known..." (menggabungkan "If" dengan inversi sekaligus—padahal harus pilih salah satu!).',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "Dangling Modifier" di Soal Error-ID & Sentence Completion',
          baitPattern: 'Written in 1928, (A) many economists (B) still cite the paper (C) as a milestone (D).',
          whyItTraps:
            'Secara sepintas semua kata terasa cocok ("Written in 1928" nyambung dengan "the paper"). Namun karena "the paper" baru muncul di bagian (C) sebagai objek, maka tepat di belakang koma berdiri "many economists"—yang berarti ekonom-ekonom itulah yang ditulis pada 1928!',
          counterStrategy:
            'Selalu uji kalimat partisip depan koma dengan formula: [Subjek tepat setelah koma] + [adalah pelaku/objek dari V-ing/V3]. Jika tidak masuk akal, bagian itulah yang salah!',
        },
      ],
      comprehensionCheck: [
        {
          id: 'en-gram-is-chk1',
          question: 'Which sentence uses the Subjunctive correctly?',
          choices: [
            '1. The regulation requires that every applicant submits two photos.',
            '2. The regulation requires that every applicant be verified in person.',
            '3. The regulation requires every applicant is verified in person.',
          ],
          correctIndex: 1,
          explanation: 'After "requires that", use bare infinitive "be" (not "is" or "submits").',
        },
        {
          id: 'en-gram-is-chk2',
          question: 'Identify the grammatical error in: "No sooner had the train departed when the announcement echoed."',
          choices: [
            '1. "had the train" should be "the train had"',
            '2. "when" should be "than"',
            '3. "departed" should be "departing"',
          ],
          correctIndex: 1,
          explanation: 'The correlative pair is "No sooner ... than", whereas "Hardly / Scarcely" pairs with "when".',
        },
      ],
    },
    practice: {
      instructions: 'Selesaikan 3 soal Structure & Error Identification HOTS berikut dengan menerapkan aturan inversi, subjunctive, dan partisip.',
      drillVariantId: 'toefl-itp',
      drillSectionId: 'structure',
      drillSubTypeId: 'structure-completion',
      questions: [
        {
          id: 'en-gram-is-q1',
          stimulusText: 'Not until the coastal sensors detected a pressure drop ______ the evacuation alert.',
          prompt: 'Choose the best option to complete the sentence.',
          choices: [
            '(A) the officials issued',
            '(B) did the officials issue',
            '(C) issued the officials',
            '(D) were the officials issuing',
          ],
          correctIndex: 1,
          explanationId: '"Not until + sub-clause" di awal kalimat memicu inversi pada klausa utama setelahnya: auxiliary "did" + subject "the officials" + V1 "issue".',
        },
        {
          id: 'en-gram-is-q2',
          stimulusText: '______ earlier, the engineering team could have prevented the server outage.',
          prompt: 'Choose the best option to complete the sentence.',
          choices: [
            '(A) If they tested the patch',
            '(B) Had they tested the patch',
            '(C) Were they tested the patch',
            '(D) Should they have tested the patch',
          ],
          correctIndex: 1,
          explanationId: 'Klausa hasil memakai "could have prevented" (Kondisional Tipe 3). Bentuk inversi tanpa "If" yang tepat adalah "Had + S + V3".',
        },
        {
          id: 'en-gram-is-q3',
          stimulusText: 'The safety inspector recommended that the faulty valve <u>is replaced</u> before the turbine restarts.',
          prompt: 'Which choice best corrects the underlined portion?',
          choices: [
            '(A) be replaced',
            '(B) was replaced',
            '(C) replaces',
            '(D) will be replaced',
          ],
          correctIndex: 0,
          explanationId: 'Kata kerja "recommended that..." menuntut bentuk Subjunctive bare infinitive passive: "be replaced".',
        },
      ],
    },
  },

  {
    id: 'en-vocab-nuance-idiom',
    language: 'en',
    skill: 'vocab',
    examTags: ['toeic', 'ielts', 'toefl-ibt', 'toefl-itp'],
    order: 2,
    code: 'Vocabulary · Topik 2',
    title: 'Phrasal Verbs, Register Nuance & Qualifier Traps (TOEIC / IELTS HOTS)',
    subtitle:
      'Bedah kata kerja frasa bisnis-akademik serta kata pembatas intensitas ("solely", "hardly", "albeit") yang sering membalik kebenaran jawaban di ujian resmi.',
    estimatedMinutes: 14,
    targetSecPerItem: 30,
    passMinPct: 75,
    concept: {
      overview:
        'Pada level menengah-atas, kesalahan kosakata jarang terjadi pada kata tunggal dasar, melainkan pada partikel phrasal verb (put off vs put up with), pasangan preposisi tetap, dan kata pembatas derajat (qualifiers).',
      whatExaminersTest:
        'Ketepatan memilih phrasal verb yang berlawanan hanya karena berbeda 1 preposisi, serta sensitivitas terhadap kata ekstrem vs moderat dalam parafrase.',
      beginnerFoundation: {
        intuition:
          'Satu kata kerja dasar seperti "call", "turn", atau "draw" bisa berubah arti total begitu digandeng partikel kecil ("off", "down", "up"). Jangan terjemahkan kata demi kata; anggap "call + off" sebagai satu kata baru yang berarti "membatalkan"!',
        analogy:
          'Phrasal verb itu seperti kombinasi warna cat: biru ("look") dicampur kuning ("after") bukan lagi berarti "melihat di belakang", melainkan menjadi warna baru: "merawat/mengasuh"!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Kuasai logika arah partikel umum: "OFF" sering berarti batal/putus (call off, put off, lay off); "OUT" sering berarti habis/selesai (run out, phase out, carry out).',
          'Langkah 2 (Menengah): Bedakan pasangan jebakan TOEIC paling sering: "put off" (menunda = postpone) vs "put up with" (menoleransi/bersabar) vs "turn down" (menolak tawaran).',
          'Langkah 3 (HOTS): Latih radar "Qualifier Check" — selalu cek apakah kata keterangan membawa arti positif-moderat ("fairly", "merely", "predominantly") atau negatif-ekstrem ("solely", "invariably", "negligible").',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Memahami partikel pembentuk phrasal verb paling sering di TOEIC.',
          sample: 'The board had to call off the summit due to flight cancellations.',
          breakdown:
            'call off = cancel (membatalkan); berbeda total dari "call on" (mengunjungi/meminta berbicara).',
        },
        {
          level: 'Menengah',
          focus: 'Membedakan kata mirip bentuk & beda register (compromise vs jeopardize, negligible vs negligent).',
          sample: 'Ignoring backup routines could jeopardize (bukan negligent) client records.',
          breakdown:
            'negligent = lalai (kata sifat untuk orang); negligible = sangat kecil hingga bisa diabaikan; jeopardize = membahayakan (kata kerja).',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Hedging & Qualifier traps dalam parafrase IELTS/TOEFL.',
          sample: 'Teks: "The policy curtailed emissions somewhat." vs Pengecoh: "The policy eradicated emissions altogether."',
          breakdown:
            '"curtailed somewhat" = mengurangi sebagian; "eradicated altogether" = menghapus total. Beda derajat = jebakan HOTS!',
        },
      ],
      corePoints: [
        {
          heading: '1. Daftar Phrasal Verbs Wajib TOEIC Part 5–6',
          detail:
            'carry out (melaksanakan), draw up (menyusun draf kontrak), phase out (menghentikan bertahap), step down (mengundurkan diri), bring about (menyebabkan), account for (menjelaskan porsi/%).',
        },
        {
          heading: '2. False Friends & Confusable Pairs Akademik',
          detail:
            'eminent (terkenal/terpandang) vs imminent (segera terjadi); complement (melengkapi) vs compliment (memuji); stationery (alat tulis) vs stationary (diam tak bergerak).',
        },
      ],
      formulasOrTemplates: [
        'account FOR (% / alasan)  |  comply WITH (aturan)  |  refrain FROM (tindakan)  |  be attributed TO (penyebab)',
        'Uji Derajat Qualifier: Always/Solely/Never (100%/0%) ≠ Typically/Largely/Seldom (Sebagian/Kecenderungan)',
      ],
      signalWords: [
        { term: 'Phase out vs Carry out', meaning: 'Menghentikan bertahap vs Melaksanakan rencana' },
        { term: 'Draw up', meaning: 'Menyusun dokumen/kontrak/rencana resmi' },
        { term: 'Negligible vs Negligent', meaning: 'Tak signifikan/kecil sekali vs Lalai/ceroboh' },
        { term: 'Albeit', meaning: 'Meskipun (diikuti frasa singkat tanpa verb lengkap, misal "albeit slowly")' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah HOTS Kosakata & Phrasal Verb (TOEIC / IELTS)',
      stimulusText: 'To comply with new emissions rules, the plant will gradually ______ its older diesel generators over three years.',
      questionPrompt: 'Choose the best option to complete the sentence.',
      choices: ['(A) phase out', '(B) carry out', '(C) put off', '(D) draw up'],
      correctAnswerLabel: '(A) phase out',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Petunjuk Konteks "gradually ... over three years"',
          detail:
            'Frasa "gradually" (secara bertahap) + "over three years" + konteks mengganti generator diesel tua demi aturan emisi baru menuntut arti "menghentikan/menghapus secara bertahap".',
        },
        {
          stepTitle: 'Langkah 2 — Cocokkan Makna Phrasal Verbs',
          detail:
            '"phase out" secara harfiah berarti menghentikan penggunaan suatu alat/kebijakan tahap demi tahap.',
        },
        {
          stepTitle: 'Langkah 3 — Eliminasi Pengecoh',
          detail:
            '"carry out" (melaksanakan, biasanya untuk riset/rencana), "put off" (menunda pertemuan/jadwal), dan "draw up" (menulis kontrak) tidak cocok untuk objek "older diesel generators".',
        },
      ],
      distractorAnalysis: [
        '(B) carry out: Dipakai bersama objek seperti "a survey / an audit / repairs", bukan mesin tua.',
        '(C) put off: Menunda acara atau tugas, bukan menghentikan pemakaian peralatan bertahap.',
        '(D) draw up: Menyusun dokumen tertulis seperti "a contract / blueprint".',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Pada TOEIC Part 5, periksa preposisi tepat sesudah titik-titik: "comply ____" otomatis "with"; "refrain ____" otomatis "from".',
        'Catat kata kerja berpasangan bisnis: draw up a contract, incur expenses, mitigate risks, yield results.',
      ],
      commonTraps: [
        'Tertukar kata mirip bunyi namun beda fungsi: adverse (merugikan) vs averse (enggan/tidak suka).',
        'Mengabaikan perbedaan derajat antara "curb/alleviate" (meredam/mengurangi) dengan "eliminate" (menghapus 100%).',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan Qualifier "Moderat vs Mutlak"',
          baitPattern: 'Kalimat asal menyebut "Water shortages are largely confined to arid provinces"; opsi sinonim menulis "Water shortages affect solely arid provinces."',
          whyItTraps:
            'Struktur kalimat nyaris identik sehingga pembaca melewatkan pergeseran "largely" (sebagian besar) menjadi "solely" (hanya itu saja, tanpa pengecualian).',
          counterStrategy:
            'Selalu lingkari kata keterangan derajat (largely, chiefly, somewhat vs solely, exclusively, invariably) sebelum memilih jawaban parafrase.',
        },
      ],
      comprehensionCheck: [
        {
          id: 'en-voc-ni-chk1',
          question: 'Which phrase means "to prepare a formal written agreement or plan"?',
          choices: ['1. phase out', '2. draw up', '3. turn down'],
          correctIndex: 1,
          explanation: '"Draw up" is standard business collocation for drafting contracts, proposals, or schedules.',
        },
        {
          id: 'en-voc-ni-chk2',
          question: 'What is the difference between "negligible" and "negligent"?',
          choices: [
            '1. Negligible means too small to matter; negligent means careless or failing in duty.',
            '2. Both mean extremely careless.',
            '3. Negligible applies only to people; negligent applies only to numbers.',
          ],
          correctIndex: 0,
          explanation: 'A "negligible fee" is tiny/unimportant; a "negligent operator" fails to take proper care.',
        },
      ],
    },
    practice: {
      instructions: 'Pilih phrasal verb, kata berkolokasi, atau qualifier paling akurat sesuai konteks bisnis dan akademik.',
      drillVariantId: 'toeic',
      drillSectionId: 'reading',
      drillSubTypeId: 'reading-vocab',
      questions: [
        {
          id: 'en-voc-ni-q1',
          stimulusText: 'Although the quarterly adjustment added a minor processing cost, its impact on overall profit margins was ______.',
          prompt: 'Choose the best option to complete the sentence.',
          choices: ['(A) negligent', '(B) negligible', '(C) imminent', '(D) adverse'],
          correctIndex: 1,
          explanationId: 'Konteks "minor processing cost" + "Although" (meskipun ada biaya kecil, dampaknya sangat kecil/tak berarti) menuntut kata sifat "negligible".',
        },
        {
          id: 'en-voc-ni-q2',
          stimulusText: 'The legal team will ______ a revised non-disclosure agreement before next week’s partner meeting.',
          prompt: 'Choose the best option to complete the sentence.',
          choices: ['(A) draw up', '(B) put up with', '(C) call off', '(D) run out of'],
          correctIndex: 0,
          explanationId: 'Kolokasi baku untuk menyiapkan dokumen perjanjian resmi (non-disclosure agreement) adalah "draw up".',
        },
        {
          id: 'en-voc-ni-q3',
          stimulusText: 'The museum completed its gallery renovation on schedule, ______ on a tighter budget than originally planned.',
          prompt: 'Choose the best option to complete the sentence.',
          choices: ['(A) despite', '(B) albeit', '(C) whereas', '(D) provided'],
          correctIndex: 1,
          explanationId: '"Albeit + frasa preposisi/kata sifat (on a tighter budget)" berarti "meskipun dengan anggaran lebih ketat". "Whereas" membutuhkan klausa S+V lengkap, dan "despite" tidak disusul preposisi "on" langsung untuk konsesi sifat seperti ini.',
        },
      ],
    },
  },
];
