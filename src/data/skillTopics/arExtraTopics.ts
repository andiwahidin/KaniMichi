import type { SkillTopicUnit } from '../../types/skillTopic';

export const AR_EXTRA_SKILL_TOPICS: SkillTopicUnit[] = [
  {
    id: 'ar-reading-inference-stance',
    language: 'ar',
    skill: 'reading',
    examTags: ['toafl'],
    order: 3,
    code: 'QIR-03',
    title: 'Istinbath al-Ma’na, Sikap Penulis & Teks Gundul Lanjutan (الِاسْتِنْبَاطُ وَمَوْقِفُ الكَاتِبِ)',
    subtitle:
      'Latih kemampuan menyimpulkan maksud tersirat, membedakan fakta dari opini penulis, serta membedah jebakan pengecualian (إِلَّا) dan negasi ganda pada Qira’ah TOAFL.',
    estimatedMinutes: 16,
    targetSecPerItem: 70,
    passMinPct: 75,
    concept: {
      overview:
        'Soal Qira’ah tingkat tinggi dalam TOAFL tidak menanyakan kata yang tersurat persis di teks, melainkan menguji Istinbath (kesimpulan logis tersirat), sikap penulis (مَوْقِفُ الكَاتِبِ), dan keakuratan pernyataan dengan pengecualian atau syarat.',
      whatExaminersTest:
        'Ketepatan membaca tanda batasan makna dalam teks Arab: أَدَوَاتُ الحَصْرِ (إِنَّمَا، فَقَطْ، لَا... إِلَّا), ungkapan sanggahan (غَيْرَ أَنَّ، إِلَّا أَنَّ), dan kalimat syarat atau penafian parsial.',
      beginnerFoundation: {
        intuition:
          'Pemula sering terjebak saat membaca teks Arab karena hanya mengenali kata-kata benda inti (misal "ilmu", "teknologi", "masyarakat") lalu menebak maknanya secara umum, tanpa memeriksa "saklar pembalik" seperti غَيْرَ أَنَّ (akan tetapi) atau لَيْسَ كُلُّ... (tidak semua...).',
        analogy:
          'Saklar kalimat Arab mirip rambu belokan di jalan raya: kata كَثِيرٌ (banyak) atau عَادَةً (biasanya) berarti jalan terus sedang, tetapi begitu muncul إِلَّا أَنَّ (namun demikian) atau بَلْ (bahkan sebaliknya), mobil argumen langsung berbelok 180 derajat!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Baca teks gundul dengan mencari pola subjek-predikat dulu, lalu lingkari kata penyambung utama (بِسَبَبِ = karena, عَلَى الرَّغْمِ مِنْ = meskipun, إِلَّا أَنَّ = namun).',
          'Langkah 2 (Menengah): Bedakan pernyataan FAKTA (مَعْلُومَةٌ تَارِيخِيَّةٌ / إِحْصَائِيَّةٌ) dengan OPINI/SIKAP PENULIS (يَرَى الكَاتِبُ، لَا بُدَّ مِنْ، مِنْ الضَّرُورِيِّ).',
          'Langkah 3 (HOTS): Jika ada soal "مَا العِبَارَةُ الصَّحِيحَةُ وَفْقَ النَّصِّ؟" (Manakah pernyataan yang sesuai teks?), cek setiap kata pembatas: apakah teks menyebut "بَعْضُ" (sebagian) lalu opsi menyulapnya menjadi "جَمِيعُ" (seluruhnya)?',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Memahami pembalik arah argumen sederhana (لَكِنَّ، غَيْرَ أَنَّ، بَيْنَمَا).',
          sample: 'تُوفِّرُ الشَّبَكَةُ العَنْكَبُوتِيَّةُ المَعْلُومَاتِ بِسُرْعَةٍ، غَيْرَ أَنَّهَا تَتَطَلَّبُ تَحَقُّقًا دَقِيقًا مِنَ المَصَادِرِ.',
          breakdown:
            'Pernyataan awal positif (menyediakan informasi cepat), tetapi غَيْرَ أَنَّهَا menekankan kewaspadaan penulis: harus ada verifikasi sumber secara teliti.',
        },
        {
          level: 'Menengah',
          focus: 'Menangkap makna tidak langsung dari pola الحَصْرُ وَالنَّفْيُ (لَا يَعْنِي... بَلْ...).',
          sample: 'لَا يَعْنِي التَّقَدُّمُ التِّقْنِيُّ الِاسْتِغْنَاءَ عَنِ الكِتَابِ الوَرَقِيِّ، بَلْ يُعَزِّزُ تَنَوُّعَ القِرَاءَةِ.',
          breakdown:
            'Bentuk "لَا يَعْنِي X، بَلْ Y" menolak anggapan ekstrem (hilangnya buku cetak) dan menegaskan peran komplementer (memperkaya ragam bacaan).',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Mengidentifikasi sikap kritis-seimbang penulis (مَوْقِفٌ نَقْدِيٌّ مُعْتَدِلٌ / مُؤَيِّدٌ بِشُرُوطٍ).',
          sample: 'يَبْدُو المُقْتَرَحُ جَذَّابًا مِنْ حَيْثُ النَّظَرِيَّةُ، إِلَّا أَنَّ تَطْبِيقَهُ يَصْطَدِمُ بِقِلَّةِ التَّمُويلِ.',
          breakdown:
            'Sikap penulis bukan "مُعَارِضٌ مُطْلَقٌ" (menolak mentah-mentah), melainkan mengapresiasi sisi teoretis sambil menyorot kendala implementasi (تَحَفُّظٌ عَمَلِيٌّ).',
        },
      ],
      corePoints: [
        {
          heading: '1. Daftar Penanda Sikap Penulis dalam Teks Akademik Arab',
          detail:
            'مُؤَيِّدٌ (mendukung: يَدْعَمُ، يُشِيدُ بِـ), مُعَارِضٌ (menolak: يَرْفُضُ، يَنْتَقِدُ), مُتَحَفِّظٌ / مُحَايِدٌ (bersyarat/netral: يَتَحَفَّظُ، يُوَازِنُ بَيْنَ), مُتَفَائِلٌ vs مُتَشَائِمٌ (optimis vs pesimis).',
        },
        {
          heading: '2. Anatomi Soal "Semua Kecuali..." (كُلُّ مَا يَلِي صَحِيحٌ مَا عَدَا)',
          detail:
            'Soal HOTS TOAFL sering meminta Anda mencari SATU opsi yang SALAH/TIDAK DISEBUTKAN. Wajib beri tanda √ pada 3 opsi yang akurat menurut teks sebelum memilih 1 opsi yang menyimpang.',
        },
      ],
      formulasOrTemplates: [
        'لَا يَقْتَصِرُ عَلَى [A]، بَلْ يَتَعَدَّى إِلَى [B]  ＝  Bukan hanya A, melainkan meluas mencakup B!',
        'عَلَى الرَّغْمِ مِنْ [A]، فَإِنَّ [B]  ＝  Meskipun A benar, fokus penekanan ada pada klausa B.',
      ],
      signalWords: [
        { term: 'غَيْرَ أَنَّ / إِلَّا أَنَّ / بَيْدَ أَنَّ', meaning: 'Namun demikian / akan tetapi (pembalik fokus utama)' },
        { term: 'لَا سِيَّمَا / خَاصَّةً', meaning: 'Terlebih lagi / khususnya (sering ditanyakan sebagai inti contoh)' },
        { term: 'فَحَسْبُ / فَقَطْ', meaning: 'Hanya / semata-mata (waspadai jebakan pembatasan mutlak!)' },
        { term: 'يُفْهَمُ / يُسْتَنْتَجُ مِنَ النَّصِّ', meaning: 'Dapat dipahami / disimpulkan secara tersirat dari teks' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Qira’ah HOTS TOAFL: Sikap Penulis & Negasi Parsial',
      stimulusText:
        'يَرَى كَثِيرٌ مِنَ البَاحِثِينَ أَنَّ التَّرْجَمَةَ الآلِيَّةَ قَدْ تُسَاعِدُ القَارِئَ عَلَى فَهْمِ المَعْنَى العَامِّ لِلنُّصُوصِ الأَجْنَبِيَّةِ بِسُرْعَةٍ فَائِقَةٍ. غَيْرَ أَنَّ الاعْتِمَادَ الكُلِّيَّ عَلَيْهَا فِي النُّصُوصِ الأَدَبِيَّةِ وَالقَانُونِيَّةِ قَدْ يُؤَدِّي إِلَى التِبَاسَاتٍ دَلَالِيَّةٍ خَطِيرَةٍ؛ إِذْ تَعْجِزُ الخَوَارِزْمِيَّاتُ أَحْيَانًا عَنْ إِدْرَاكِ السِّيَاقِ الثَّقَافِيِّ الدَّقِيقِ.',
      stimulusTranslationId:
        'Banyak peneliti berpandangan bahwa terjemahan mesin dapat membantu pembaca memahami makna umum teks asing dengan sangat cepat. Akan tetapi, ketergantungan penuh padanya pada teks sastra dan hukum dapat menimbulkan kerancuan makna yang serius; sebab algoritma terkadang gagal menangkap konteks budaya yang halus.',
      questionPrompt: 'مَا المَوْقِفُ الصَّحِيحُ الَّذِي يَعْكِسُهُ النَّصُّ تُجَاهَ التَّرْجَمَةِ الآلِيَّةِ؟',
      choices: [
        'أ. يَرْفُضُ النَّصُّ اسْتِخْدَامَ التَّرْجَمَةِ الآلِيَّةِ فِي جَمِيعِ المَجَالَاتِ رَفْضًا تَامًّا.',
        'ب. يَرَى النَّصُّ أَنَّ التَّرْجَمَةَ الآلِيَّةَ نَافِعَةٌ لِلْفَهْمِ العَامِّ، لَكِنَّهَا غَيْرُ كَافِيَةٍ وَحْدَهَا فِي النُّصُوصِ الدَّقِيقَةِ.',
        'ج. يُؤَكِّدُ النَّصُّ أَنَّ الخَوَارِزْمِيَّاتِ أَدَقُّ مِنَ المُتَرْجِمِ البَشَرِيِّ فِي القَانُونِ.',
        'د. يَقْتَصِرُ دَوْرُ التَّرْجَمَةِ الآلِيَّةِ عَلَى النُّصُوصِ الأَدَبِيَّةِ فَقَطْ.',
      ],
      correctAnswerLabel: 'ب. يَرَى النَّصُّ أَنَّ التَّرْجَمَةَ الآلِيَّةَ نَافِعَةٌ لِلْفَهْمِ العَامِّ، لَكِنَّهَا غَيْرُ كَافِيَةٍ وَحْدَهَا فِي النُّصُوصِ الدَّقِيقَةِ.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Dua Sisi Argumen Sebelum & Sesudah غَيْرَ أَنَّ',
          detail:
            'Sebelum غَيْرَ أَنَّ: diakui berguna untuk فَهْمُ المَعْنَى العَامِّ بِسُرْعَةٍ (pemahaman umum secara cepat). Sesudah غَيْرَ أَنَّ: الِاعْتِمَادُ الكُلِّيُّ (ketergantungan penuh) berbahaya di teks sastra dan hukum.',
        },
        {
          stepTitle: 'Langkah 2 — Eliminasi Pernyataan Ekstrem (جَمِيعِ / فَقَطْ / تَامًّا)',
          detail:
            'Opsi (أ) memakai kata رَفْضًا تَامًّا وَفِي جَمِيعِ المَجَالَاتِ (menolak total di semua bidang), padahal teks mengakui manfaatnya untuk makna umum. Opsi (د) membatasi hanya untuk sastra (فَقَطْ), padahal justru sastra & hukum berisiko!',
        },
        {
          stepTitle: 'Langkah 3 — Kunci Parafrase Seimbang di Opsi ب',
          detail:
            'Opsi (ب) merangkum persis keseimbangan teks: berguna untuk pemahaman umum, tetapi tidak memadai bila dipakai sendirian pada teks presisi (sastra/hukum).',
        },
      ],
      distractorAnalysis: [
        'Opsi أ salah (Jebakan Ekstrem Mutlak): Mengubah kritik bersyarat menjadi penolakan total.',
        'Opsi ج salah (Jebakan Pembalikan Fakta): Kebalikan dari teks yang menyatakan algoritma gagal menangkap konteks halus.',
        'Opsi د salah (Jebakan Terbalik): Sastra dan hukum disebut sebagai bidang yang rawan kerancuan jika bergantung penuh pada mesin, bukan satu-satunya ranah penggunaannya.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Saat membaca soal "مَا يُسْتَنْتَجُ مِنَ النَّصِّ" (apa yang disimpulkan), curigai opsi yang mengandung جَمِيع، دَائِمًا، أَبَدًا، فَقَطْ—dalam teks akademik hampir selalu salah kecuali teks juga memakai kata pembatas mutlak tersebut.',
        'Kenali kata sinomim parafrase TOAFL: الاعْتِمَادُ الكُلِّيُّ = الِاتِّكَالُ التَّامُّ; يَعْجِزُ عَنْ = لَا يَسْتَطِيعُ; التِبَاسٌ دَلَالِيٌّ = غُمُوضٌ فِي المَعْنَى.',
      ],
      commonTraps: [
        'Menganggap kalimat pengantar yang diawali قِيلَ atau يَظُنُّ البَعْضُ sebagai kesimpulan resmi penulis.',
        'Keliru memahami dhamir pada عَدَمُ... yang membalik arti seluruh klausa.',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "مَا عَدَا" & Kata Pembatas Kuantitas (بَعْضُ vs كُلُّ)',
          baitPattern: 'Teks: "تَغَلَّبَتْ بَعْضُ الدُّوَلِ النَّامِيَةِ عَلَى المَدْيُونِيَّةِ" vs Opsi: "تَخَلَّصَتْ جَمِيعُ الدُّوَلِ النَّامِيَةِ مِنَ الدُّيُونِ".',
          whyItTraps:
            'Kata kunci subjek dan predikat hampir 100% identik, hanya berubah dari بَعْضُ (sebagian) menjadi جَمِيعُ (semua).',
          counterStrategy:
            'Beri garis bawah pada setiap penentu jumlah/frekuensi (بَعْضُ، مُعْظَمُ، قَلِيلٌ، أَحْيَانًا، غَالِبًا) saat membandingkan opsi.',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ar-read-inf-chk1',
          question: 'Dalam kalimat「لَا يَقْتَصِرُ دَوْرُ الجَامِعَةِ عَلَى التَّعْلِيمِ النَّظَرِيِّ، بَلْ يَمْتَدُّ إِلَى خِدْمَةِ المُجْتَمَعِ」, apa maksud utamanya?',
          choices: [
            '1. Universitas tidak perlu mengajar teori lagi.',
            '2. Peran universitas mencakup teori sekaligus pengabdian masyarakat.',
            '3. Pengabdian masyarakat hanya tugas tambahan mahasiswa.',
          ],
          correctIndex: 1,
          explanation: 'Pola「لَا يَقْتَصِرُ عَلَى A بَلْ يَمْتَدُّ إِلَى B」menyatakan gabungan keduanya: bukan cuma A, melainkan juga B.',
        },
        {
          id: 'ar-read-inf-chk2',
          question: 'Jika pertanyaan Qira’ah berakhiran「مَا عَدَا」(kecuali), maka pilihan jawaban yang harus dipilih adalah...',
          choices: [
            '1. Pernyataan yang paling sesuai dengan paragraf pertama.',
            '2. Pernyataan yang bertentangan atau tidak didukung oleh isi teks.',
            '3. Sinonim dari judul bacaan.',
          ],
          correctIndex: 1,
          explanation: 'Kata「مَا عَدَا / غَيْرَ الصَّحِيحِ」meminta kita mencari satu pengecoh yang salah/tidak disebut di teks.',
        },
      ],
    },
    practice: {
      instructions: 'Analisis makna tersirat, pengecualian, dan sikap penulis pada 3 wacana Qira’ah TOAFL berikut.',
      drillVariantId: 'toafl',
      drillSectionId: 'qiraah',
      drillSubTypeId: 'toafl-reading-inference',
      questions: [
        {
          id: 'ar-read-inf-q1',
          stimulusText:
            'عَلَى الرَّغْمِ مِنْ أَنَّ الذَّكَاءَ الاصْطِنَاعِيَّ قَدْ يُقَلِّصُ الحَاجَةَ إِلَى بَعْضِ الوَظَائِفِ الرُّوتِينِيَّةِ، فَإِنَّهُ فِي الوَقْتِ نَفْسِهِ يَفْتَحُ آفَاقًا جَدِيدَةً لِتَخَصُّصَاتٍ تَتَطَلَّبُ التَّفْكِيرَ الإِبْدَاعِيَّ وَإِدَارَةَ البَيَانَاتِ.',
          stimulusTranslationId:
            'Meskipun kecerdasan buatan dapat mengurangi kebutuhan terhadap sebagian pekerjaan rutin, pada saat yang sama ia membuka cakrawala baru bagi keahlian yang menuntut pemikiran kreatif dan pengelolaan data.',
          prompt: 'مَا الفِكْرَةُ الَّتِي يُؤَكِّدُهَا النَّصُّ؟',
          choices: [
            'أ. الذَّكَاءُ الاصْطِنَاعِيُّ سَيَقْضِي عَلَى جَمِيعِ الوَظَائِفِ البَشَرِيَّةِ دُونَ اسْتِثْنَاءٍ.',
            'ب. تَأْثِيرُ الذَّكَاءِ الاصْطِنَاعِيِّ فِي سُوقِ العَمَلِ مُزْدَوَجٌ بَيْنَ تَقْلِيصِ وَظَائِفَ وَخَلْقِ أُخْرَى.',
            'ج. التَّفْكِيرُ الإِبْدَاعِيُّ لَمْ يَعُدْ مَطْلُوبًا فِي عَصْرِ البَيَانَاتِ.',
            'د. الوَظَائِفُ الرُّوتِينِيَّةُ سَتَزْدَادُ أَهَمِّيَّتُهَا بِسَبَبِ التِّقْنِيَّةِ الحَدِيثَةِ.',
          ],
          correctIndex: 1,
          explanationId: 'Struktur「عَلَى الرَّغْمِ مِنْ... فَإِنَّهُ فِي الوَقْتِ نَفْسِهِ...」memperlihatkan dampak ganda (تَأْثِيرٌ مُزْدَوَجٌ): memangkas sebagian pekerjaan rutin sekaligus membuka peluang keahlian baru.',
        },
        {
          id: 'ar-read-inf-q2',
          stimulusText:
            'أَشَارَتِ الدِّرَاسَةُ إِلَى أَنَّ القِرَاءَةَ الجَمَاعِيَّةَ فِي الأَنْدِيَةِ الثَّقَافِيَّةِ تَرْفَعُ الدَّافِعِيَّةَ لَدَى الشَّبَابِ، بِشَرْطِ أَنْ تُتْرَكَ لَهُمْ حُرِّيَّةُ اخْتِيَارِ الكُتُبِ، بَدَلًا مِنْ فَرْضِ قَوَائِمَ مُحَدَّدَةٍ مُسْبَقًا.',
          stimulusTranslationId:
            'Studi tersebut menunjukkan bahwa membaca berkelompok di klub budaya meningkatkan motivasi kaum muda, dengan syarat mereka diberi kebebasan memilih buku, alih-alih memaksakan daftar tertentu sebelumnya.',
          prompt: 'كُلُّ مَا يَلِي يَتَّفِقُ مَعَ النَّصِّ مَا عَدَا:',
          choices: [
            'أ. القِرَاءَةُ الجَمَاعِيَّةُ قَدْ تُعَزِّزُ حَمَاسَ الشَّبَابِ لِلْمُطَالَعَةِ.',
            'ب. حُرِّيَّةُ اخْتِيَارِ الكُتُبِ عَامِلٌ مُهِمٌّ لِنَجَاحِ النَّادِي الثَّقَافِيِّ.',
            'ج. يَجِبُ إِلْزَامُ الشَّبَابِ بِقَائِمَةٍ مُوَحَّدَةٍ تَفْرِضُهَا الإِدَارَةُ لِضَمَانِ التَّفَاعُلِ.',
            'د. تُوَجَّهُ هَذِهِ التَّوْصِيَةُ بِشَكْلٍ رَئِيسٍ إِلَى الأَنْدِيَةِ الثَّقَافِيَّةِ وَالشَّبَابِ.',
          ],
          correctIndex: 2,
          explanationId: 'Soal meminta「مَا عَدَا」(yang bertentangan). Teks justru menolak「فَرْضِ قَوَائِمَ مُحَدَّدَةٍ」(memaksakan daftar tertentu), sehingga opsi ج ("harus mewajibkan daftar seragam") bertentangan langsung!',
        },
        {
          id: 'ar-read-inf-q3',
          stimulusText:
            'قَدْ يَظُنُّ البَعْضُ أَنَّ نَدْرَةَ الأَمْطَارِ وَحْدَهَا هِيَ السَّبَبُ فِي تَصَحُّرِ الأَرَاضِي الزِّرَاعِيَّةِ، إِلَّا أَنَّ الرَّعْيَ الجَائِرَ وَسُوءَ تَصْرِيفِ المِيَاهِ يُضَاعِفَانِ هَذِهِ الظَّاهِرَةَ بِدَرَجَةٍ لَا تَقِلُّ خُطُورَةً.',
          stimulusTranslationId:
            'Sebagian orang mungkin mengira minimnya curah hujan saja yang menjadi sebab penggurunan lahan pertanian; padahal penggembalaan liar dan buruknya tata kelola air melipatgandakan fenomena ini dengan tingkat bahaya yang tak kalah besar.',
          prompt: 'مَا غَرَضُ الكَاتِبِ مِنْ ذِكْرِ «نَدْرَةِ الأَمْطَارِ» فِي بِدَايَةِ الفَقْرَةِ؟',
          choices: [
            'أ. إِثْبَاتُ أَنَّ المُنَاخَ هُوَ السَّبَبُ الوَحِيدُ لِلتَّصَحُّرِ.',
            'ب. تَصْحِيحُ تَصَوُّرٍ نَاقِصٍ يَحْصُرُ التَّصَحُّرَ فِي عَامِلٍ وَاحِدٍ فَقَطْ.',
            'ج. الدَّعْوَةُ إِلَى التَّوَقُّفِ عَنِ الزِّرَاعَةِ فِي المَنَاطِقِ الجَافَّةِ.',
            'د. بَيَانُ أَنَّ الرَّعْيَ الجَائِرَ لَا عَلَاقَةَ لَهُ بِالتَّصَحُّرِ.',
          ],
          correctIndex: 1,
          explanationId: 'Frasa「قَدْ يَظُنُّ البَعْضُ أَنَّ... وَحْدَهَا، إِلَّا أَنَّ...」dipakai untuk meluruskan anggapan parsial yang hanya menyalahkan satu faktor padahal faktor ulah manusia sama bahayanya.',
        },
      ],
    },
  },

  {
    id: 'ar-listening-nuance-idiom',
    language: 'ar',
    skill: 'listening',
    examTags: ['toafl'],
    order: 3,
    code: 'IST-03',
    title: 'Ta’birat Ishtilahiyah, Majaz & Nadwah Ilmiyah (التَّعْبِيرَاتُ الاصْطِلَاحِيَّةُ وَالنَّدْوَةُ)',
    subtitle:
      'Kuasai ungkapan idiomatik Arab Fusha dan diskusi dua pembicara dalam Istima’ TOAFL agar tidak salah menangkap makna kiasan maupun kritik sopan.',
    estimatedMinutes: 14,
    targetSecPerItem: 45,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam Istima’ TOAFL bagian lanjut, penutur Fusha sering menggunakan ungkapan idiomatik (التَّعْبِيرَاتُ الاصْطِلَاحِيَّةُ) seperti «عَلَى قَدَمٍ وَسَاقٍ» (berjalan sangat pesat) atau «فِي مَتْنَاوَلِ اليَدِ» (mudah dijangkau), serta kesepakatan tidak langsung.',
      whatExaminersTest:
        'Apakah pendengar menerjemahkan ungkapan secara harfiah (kaki dan betis!) atau memahami arti idiomatiknya di tengah percakapan atau simposium.',
      beginnerFoundation: {
        intuition:
          'Sama seperti "gulung tikar" dalam bahasa Indonesia tidak berarti melipat karpet, ungkapan Arab Fusha di radio atau ujian kampus punya makna kiasan baku. Mendengar kata "يَد" (tangan) atau "قَدَم" (kaki) di tengah kalimat berita hampir pasti sedang memakai idiom!',
        analogy:
          'Jika seorang profesor berkata «هَذَا الكَلَامُ بَعِيدٌ كُلَّ البُعْدِ عَنِ الصَّوَابِ», jangan membayangkan jarak kilometer—ia sedang berkata dengan sangat sopan bahwa pendapat itu "jauh panggang dari api / keliru total"!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Hafal 8 idiom Fusha super-sering TOAFL (عَلَى قَدَمٍ وَسَاقٍ, نُقْطَةُ التَّحَوُّلِ, رَفْعُ السِّتَارِ, بِكُلِّ حَذَافِيرِهِ).',
          'Langkah 2 (Menengah): Pada dialog dua pembicara, tangkap kalimat balasan kedua—biasanya di situlah ungkapan sikap ("لَا غُبَارَ عَلَيْهِ" = tidak diragukan lagi kualitasnya!) muncul.',
          'Langkah 3 (HOTS): Waspadai ungkapan pengakuan berbalut kritik: «الفِكْرَةُ وَجِيهَةٌ، إِلَّا أَنَّهَا سَابِقَةٌ لِأَوَانِهَا» (idenya bagus, tapi terlalu dini/belum realistis sekarang).',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Memahami ungkapan sapaan & respon sopan Fusha.',
          sample: 'أَشْكُرُكَ عَلَى كَرَمِ ضِيَافَتِكَ. — عَلَى الرَّحْبِ وَالسَّعَةِ!',
          breakdown:
            '«عَلَى الرَّحْبِ وَالسَّعَةِ» adalah respon hangat "dengan senang hati / sama-sama".',
        },
        {
          level: 'Menengah',
          focus: 'Idiom berita dan suasana kampus dalam siaran Fusha.',
          sample: 'تَجْرِي الِاسْتِعْدَادَاتُ لِلْمُؤْتَمَرِ عَلَى قَدَمٍ وَسَاقٍ.',
          breakdown:
            '«عَلَى قَدَمٍ وَسَاقٍ» berarti persiapan berlangsung "secara giat, serius, dan serentak penuh semangat".',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Menangkap evaluasi akademik dengan idiom pujian vs keraguan.',
          sample: 'بَحْثُكَ جَيِّدٌ، وَلَكِنَّهُ يَفْتَقِرُ إِلَى التَّوَازُنِ المَنْهَجِيِّ وَمَا زَالَ قَيْدَ الدِّرَاسَةِ.',
          breakdown:
            '«قَيْدَ الدِّرَاسَةِ» = masih dalam tahap kajian/belum final; «يَفْتَقِرُ إِلَى» = kekurangan/masih butuh pembenahan.',
        },
      ],
      corePoints: [
        {
          heading: '1. Daftar Idiom Kiasan Wajib Fahm al-Masmu’',
          detail:
            '«عَلَى مِحَكِّ التَّجْرِبَةِ» (diuji di lapangan), «حَلَّ مَحَلَّ» (menggantikan posisi), «لَا غُبَارَ عَلَيْهِ» (sangat baik/tak tercela), «وَضَعَ الحَجَرَ الأَسَاسَ» (meletakkan batu pertama/memulai fondasi), «قَيْدَ التَّنْفِيذِ» (sedang berjalan pelaksanaannya).',
        },
        {
          heading: '2. Nada Negosiasi pada Diskusi Panel (نَدْوَةٌ عِلْمِيَّةٌ)',
          detail:
            'Saat moderator menanyakan kesepakatan dua narasumber, perhatikan apakah pembicara kedua berkata «أُشَاطِرُكَ الرَّأْيَ تَمَامًا» (setuju penuh) atau «لَا أَتَّفِقُ مَعَكَ فِي هَذِهِ النُّقْطَةِ» (berbeda pendapat di poin ini).',
        },
      ],
      formulasOrTemplates: [
        'لَا غُبَارَ عَلَيْهِ / لَا شَائِبَةَ فِيهِ  ＝  Sangat bagus & bebas dari cacat (pujian penuh)',
        'قَيْدَ + [مَصْدَر: الدِّرَاسَةِ / التَّنْفِيذِ / الإِنْشَاءِ]  ＝  Masih dalam proses...',
      ],
      signalWords: [
        { term: 'عَلَى قَدَمٍ وَسَاقٍ', meaning: 'Berlangsung sangat giat & intensif' },
        { term: 'لَا غُبَارَ عَلَيْهِ', meaning: 'Tak bercela / dapat diandalkan sepenuhnya' },
        { term: 'سَابِقٌ لِأَوَانِهِ', meaning: 'Terlalu dini untuk diterapkan saat ini' },
        { term: 'حَلَّ مَحَلَّ', meaning: 'Menggantikan kedudukan / peran sesuatu' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Audio Istima’: Idiom & Penilaian Proposal Riset',
      dialogueLines: [
        {
          speaker: 'المُشْرِفُ (Dosen Pembimbing)',
          role: 'male',
          text: 'قَرَأْتُ مُسَوَّدَةَ بَحْثِكَ يَا طَارِقُ. الحَقِيقَةُ أَنَّ الأُسْلُوبَ اللُّغَوِيَّ لَا غُبَارَ عَلَيْهِ، غَيْرَ أَنَّ الجَدْوَلَ الزَّمَنِيَّ يَبْدُو لِي سَابِقًا لِأَوَانِهِ قَبْلَ اسْتِكْمَالِ الِاسْتِبْيَانَاتِ.',
          translationId:
            'Saya sudah membaca draf penelitianmu, Thariq. Sejujurnya gaya bahasanya sangat baik tak bercela, hanya saja jadwal waktunya tampak terlalu terburu-buru sebelum pengisian kuesioner rampung.',
        },
        {
          speaker: 'الطَّالِبُ طَارِقٌ (Mahasiswa)',
          role: 'male',
          text: 'فَهِمْتُ يَا أُسْتَاذُ، سَأُعِيدُ تَرْتِيبَ الخُطَّةِ الزَّمَنِيَّةِ إِذَنْ وَأُجْمِعُ البَيَانَاتِ أَوَّلًا.',
          translationId: 'Saya paham Prof, kalau begitu saya akan menyusun ulang jadwalnya dan mengumpulkan data lebih dulu.',
        },
      ],
      questionPrompt: 'مَاذَا يَعْنِي المُشْرِفُ بِقَوْلِهِ «الأُسْلُوبُ اللُّغَوِيُّ لَا غُبَارَ عَلَيْهِ»؟',
      choices: [
        'أ. أَنَّ الأَوْرَاقَ مُتَّسِخَةٌ وَتَحْتَاجُ إِلَى تَنْظِيفٍ.',
        'ب. أَنَّ الصِّيَاغَةَ اللُّغَوِيَّةَ مُمْتَازَةٌ وَسَلِيمَةٌ تَمَامًا.',
        'ج. أَنَّ اللُّغَةَ غَيْرُ وَاضِحَةٍ وَمَلِيئَةٌ بِالأَخْطَاءِ.',
        'د. أَنَّ البَحْثَ لَمْ يُكْتَبْ بِاللُّغَةِ العَرَبِيَّةِ الفُصْحَى.',
      ],
      correctAnswerLabel: 'ب. أَنَّ الصِّيَاغَةَ اللُّغَوِيَّةَ مُمْتَازَةٌ وَسَلِيمَةٌ تَمَامًا.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tolak Terjemahan Harfiah "Tidak Ada Debu"',
          detail:
            'Secara harfiah غُبَار berarti debu, sehingga opsi (أ) sengaja memasang umpan literal "kertasnya kotor/debu"!',
        },
        {
          stepTitle: 'Langkah 2 — Gunakan Kontras غَيْرَ أَنَّ Sebagai Konfirmasi Positif',
          detail:
            'Struktur pujian sebelum غَيْرَ أَنَّ berarti klausa pertama pasti bernada POSITIF. Ungkapan «لَا غُبَارَ عَلَيْهِ» dalam Fusha bermakna "bersih dari cacat / sangat baik kualitasnya".',
        },
        {
          stepTitle: 'Langkah 3 — Kunci Jawaban Parafrase di Opsi ب',
          detail:
            'Opsi (ب) menyatakan gaya bahasanya sangat baik dan benar secara utuh (مُمْتَازَةٌ وَسَلِيمَةٌ تَمَامًا).',
        },
      ],
      distractorAnalysis: [
        'Opsi أ salah (Jebakan Literal): Mengartikan kata غُبَار (debu) secara fisik.',
        'Opsi ج salah: Mengira idiom berisi kata نَفْي (لَا) otomatis bernada negatif.',
        'Opsi د salah: Tidak ada keterangan mengenai penggunaan bahasa non-Fusha.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Jika mendengar ungkapan asing dalam dialog, langsung tangkap nada positif/negatifnya dari kata hubung sesudahnya (وَكَذَلِكَ = searah vs غَيْرَ أَنَّ = berlawanan arah).',
        'Catat kata benda penanda status proyek: قَيْدَ التَّنْفِيذِ (berjalan), مَوْضِعَ التَّطْبِيقِ (mulai diterapkan), طَيَّ النِّسْيَانِ (terlupakan).',
      ],
      commonTraps: [
        'Mengartikan idiom berunsur negasi seperti «لَا غُبَارَ عَلَيْهِ» atau «لَا يُشَقُّ لَهُ غُبَارٌ» sebagai makna negatif, padahal keduanya PUJIAN TERTINGGI!',
        'Tertukar antara ucapan pembicara pertama dan kesimpulan pembicara kedua.',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "Nafi Sebagai Pujian Maksimal"',
          baitPattern: '«هَذَا المُعْجَمُ لَا يُضَاهَى فِي دِقَّتِهِ» atau «لَا يُسْتَهَانُ بِدَوْرِهِ».',
          whyItTraps:
            'Ada awalan لَا di depan kata kerja, membuat peserta mengira maknanya negatif ("tidak akurat / tidak berperan").',
          counterStrategy:
            'Kenali pola nafi + kata bermakna "menandingi / meremehkan": لَا يُضَاهَى (tak tertandingi = terbaik!), لَا يُسْتَهَانُ بِهِ (tidak boleh diremehkan = sangat penting!).',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ar-list-ni-chk1',
          question: 'Apa arti ungkapan「تَسِيرُ أَعْمَالُ البِنَاءِ عَلَى قَدَمٍ وَسَاقٍ」dalam berita radio Arab?',
          choices: [
            '1. Pekerjaan pembangunan terhenti karena cedera kaki.',
            '2. Pekerjaan pembangunan berjalan sangat giat, cepat, dan penuh semangat.',
            '3. Pekerja hanya bekerja sambil berjalan kaki.',
          ],
          correctIndex: 1,
          explanation: '«عَلَى قَدَمٍ وَسَاقٍ» adalah idiom klasik Fusha untuk aktivitas yang dikerjakan dengan kesungguhan dan kecepatan penuh.',
        },
        {
          id: 'ar-list-ni-chk2',
          question: 'Jika dosen berkata「لَا يُسْتَهَانُ بِأَهَمِّيَّةِ التَّشْكِيلِ فِي ضَبْطِ المَعْنَى」, maksudnya adalah...',
          choices: [
            '1. Harakat sangat penting dan tidak boleh diremehkan.',
            '2. Harakat boleh diabaikan seluruhnya.',
            '3. Harakat hanya dipakai dalam puisi lama.',
          ],
          correctIndex: 0,
          explanation: 'لَا يُسْتَهَانُ بِـ = tidak bisa diremehkan / peranannya sangat vital.',
        },
      ],
    },
    practice: {
      instructions: 'Putar audio dialog/siaran berikut dan pilih makna paling tepat tanpa terjebak terjemahan literal.',
      drillVariantId: 'toafl',
      drillSectionId: 'istima',
      drillSubTypeId: 'toafl-hiwar-qasir',
      questions: [
        {
          id: 'ar-list-ni-q1',
          dialogueLines: [
            {
              speaker: 'المُذِيعَةُ (Penyiar)',
              role: 'female',
              text: 'بَدَأَتِ اللَّجْنَةُ المُنَظِّمَةُ التَّحْضِيرَ لِمَعْرِضِ الكِتَابِ الدَّوْلِيِّ عَلَى قَدَمٍ وَسَاقٍ قَبْلَ افْتِتَاحِهِ بِشَهْرٍ كَامِلٍ.',
              translationId: 'Panitia penyelenggara telah memulai persiapan Pameran Buku Internasional secara giat dan intensif sebulan penuh sebelum pembukaannya.',
            },
          ],
          prompt: 'مَاذَا يُفْهَمُ مِنْ قَوْلِ المُذِيعَةِ عَنِ التَّحْضِيرِ لِلْمَعْرِضِ؟',
          choices: [
            'أ. إِنَّ اللَّجْنَةَ لَمْ تَبْدَأِ العَمَلَ بَعْدُ.',
            'ب. إِنَّ الِاسْتِعْدَادَاتِ تَجْرِي بِنَشَاطٍ كَبِيرٍ وَجِدِّيَّةٍ.',
            'ج. إِنَّ المَعْرِضَ سَيُؤَجَّلُ شَهْرًا كَامِلًا.',
            'د. إِنَّ الزُّوَّارَ سَيَسِيرُونَ مَسَافَةً طَوِيلَةً.',
          ],
          correctIndex: 1,
          explanationId: '«عَلَى قَدَمٍ وَسَاقٍ» berarti persiapan berlangsung penuh semangat dan keseriusan tinggi.',
        },
        {
          id: 'ar-list-ni-q2',
          dialogueLines: [
            {
              speaker: 'سَلْمَى (Salma)',
              role: 'female',
              text: 'هَلِ افْتَتَحَتِ الجَامِعَةُ المَخْتَبَرَ اللُّغَوِيَّ الجَدِيدَ؟',
              translationId: 'Apakah universitas sudah meresmikan laboratorium bahasa yang baru?',
            },
            {
              speaker: 'يُوسُفُ (Yusuf)',
              role: 'male',
              text: 'لَيْسَ بَعْدُ، المَشْرُوعُ مَا زَالَ قَيْدَ التَّجْهِيزِ، وَمِنَ المُتَوَقَّعِ تَدْشِينُهُ مَطْلَعَ الفَصْلِ القَادِمِ.',
              translationId: 'Belum, proyeknya masih dalam tahap penyiapan perlengkapan, dan diperkirakan peresmiannya awal semester depan.',
            },
          ],
          prompt: 'مَا وَضْعُ المَخْتَبَرِ اللُّغَوِيِّ حَالِيًّا؟',
          choices: [
            'أ. بَدَأَ الطُّلَّابُ اسْتِخْدَامَهُ مُنْذُ بِدَايَةِ الفَصْلِ الحَالِيِّ.',
            'ب. أُغْلِقَ المَخْتَبَرُ لِقِلَّةِ التَّجْهِيزَاتِ.',
            'ج. لَا يَزَالُ فِي مَرْحَلَةِ الإِعْدَادِ وَلَمْ يُفْتَتَحْ بَعْدُ.',
            'د. تَمَّ إِلْغَاءُ المَشْرُوعِ نِهَائِيًّا.',
          ],
          correctIndex: 2,
          explanationId: 'Frasa「مَا زَالَ قَيْدَ التَّجْهِيزِ」(masih dalam tahap persiapan) +「لَيْسَ بَعْدُ」menegaskan laboratorium belum resmi dibuka.',
        },
        {
          id: 'ar-list-ni-q3',
          dialogueLines: [
            {
              speaker: 'الأُسْتَاذُ (Profesor)',
              role: 'male',
              text: 'عَلَى الرَّغْمِ مِنْ وُجُودِ بَعْضِ الهَفَوَاتِ الإِمْلَائِيَّةِ القَلِيلَةِ، فَإِنَّ عُمْقَ التَّحْلِيلِ فِي هَذِهِ المَقَالَةِ لَا يُسْتَهَانُ بِهِ أَبَدًا.',
              translationId: 'Meskipun ada beberapa kesalahan ketik ringan yang sedikit, kedalaman analisis dalam makalah ini sama sekali tidak boleh diremehkan.',
            },
          ],
          prompt: 'مَا تَقْيِيمُ الأُسْتَاذِ لِلْمَقَالَةِ؟',
          choices: [
            'أ. يَرَى أَنَّ الأَخْطَاءَ الإِمْلَائِيَّةَ أَفْسَدَتِ المَقَالَةَ كُلِّيًّا.',
            'ب. يُقَدِّرُ قُوَّةَ التَّحْلِيلِ العِلْمِيِّ فِيهَا رَغْمَ بِضْعِ هَفَوَاتٍ بَسِيطَةٍ.',
            'ج. يَطْلُبُ كِتَابَةَ مَقَالَةٍ جَدِيدَةٍ بِمَوْضُوعٍ مُخْتَلِفٍ.',
            'د. يَعْتَبِرُ التَّحْلِيلَ سَطْحِيًّا وَضَعِيفًا.',
          ],
          correctIndex: 1,
          explanationId: '«لَا يُسْتَهَانُ بِهِ» bermakna sangat kuat/berbobot, sedangkan «هَفَوَاتِ قَلِيلَةٍ» hanya catatan kecil.',
        },
      ],
    },
  },

  {
    id: 'ar-grammar-manshubat-tawabi',
    language: 'ar',
    skill: 'grammar',
    examTags: ['toafl'],
    order: 3,
    code: 'TRK-03',
    title: 'Manshubat (الحَالُ، التَّمْيِيزُ، المَفْعُولُ لِأَجْلِهِ) & Istitsna’ HOTS (إِلَّا)',
    subtitle:
      'Pahami mengapa kata benda dalam bahasa Arab berubah berakhiran fathah/manshub beserta jebakan i’rab Istitsna’ (Muttashil vs Mufarragh) di Tarakib TOAFL.',
    estimatedMinutes: 16,
    targetSecPerItem: 38,
    passMinPct: 75,
    concept: {
      overview:
        'Selain Maf’ul Bih dan Khabar Kana, Tarakib TOAFL tingkat lanjut sangat sering menguji empat kedudukan Manshub yang sekilas mirip karena sama-sama berakhiran tanwin fathah (ـًا): Hal (keadaan), Tamyiz (penjelas zat/angka/perbandingan), Maf’ul li-Ajlih (tujuan), dan Mustatsna bi-Illa.',
      whatExaminersTest:
        'Kemampuan membedakan jenis Manshub secara makna & ciri bentuk (isim musytaq/sifat vs isim jamid/masdar), serta menentukan i’rab kata setelah إِلَّا berdasarkan apakah kalimatnya positif/negatif dan lengkap/tidak lengkap.',
      beginnerFoundation: {
        intuition:
          'Dalam bahasa Arab, akhiran "-an" (ـًا) di belakang kata benda bukan hanya milik objek! Coba tanya 3 pertanyaan ajaib ini: (1) "BAGAIMANA kondisinya saat melakukan?" → الحَالُ (misal: ضَاحِكًا = sambil tertawa); (2) "MENGAPA dilakukan?" → المَفْعُولُ لِأَجْلِهِ (misal: طَلَبًا لِلْعِلْمِ = demi menuntut ilmu); (3) "LEBIH APA / BERAPA?" → التَّمْيِيزُ (misal: أَكْثَرُ عِلْمًا = lebih banyak ilmunya).',
        analogy:
          'Ketiga Manshub ini ibarat 3 stiker jawaban cepat: Hal menjawab "Bagaimana kondisinya?", Maf’ul li-Ajlih menjawab "Apa niat/tujuannya?", sedangkan Tamyiz menjawab "Dalam hal apa perbandingan/hitungan itu?"',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Untuk الحَالُ (keadaan), cari kata SIFAT (isim fa’il/maf’ul) yang nakirah + manshub (جَاءَ الطَّالِبُ مُبْتَسِمًا = datang dalam keadaan tersenyum) dan merujuk ke kata ma’rifat sebelumnya.',
          'Langkah 2 (Menengah): Jika melihat Isim Tafdhil (أَفْعَلُ: أَكْثَرُ، أَجْمَلُ، أَشَدُّ) diikuti kata benda nakirah, kata benda itu PASTI Tamyiz Manshub (أَكْثَرُ اجْتِهَادًا)!',
          'Langkah 3 (HOTS): Untuk Istitsna’ (إِلَّا): tutuplah kata negasi (مَا/لَا/لَمْ) dan إِلَّا dengan jari Anda! Jika sisa kalimatnya MASIH utuh maknanya (contoh: مَا حَضَرَ إِلَّا زَيْدٌ → حَضَرَ زَيْدٌ), maka kata sesudah إِلَّا mengikuti i’rab biasa (Fa’il rafa’: زَيْدٌ)!',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Membedakan Hal (kata sifat keadaan) vs Maf’ul li-Ajlih (masdar hati/tujuan).',
          sample: 'وَصَلَ المُسَافِرُ مُتْعَبًا.  |  سَافَرَ طَلَبًا لِلْعِلْمِ.',
          breakdown:
            'مُتْعَبًا = dalam keadaan lelah (Sifat → Hal). طَلَبًا = demi/karena menuntut ilmu (Masdar alasan hati → Maf’ul li-Ajlih).',
        },
        {
          level: 'Menengah',
          focus: 'Tamyiz setelah Isim Tafdhil, كَمْ Istifhamiyah, dan angka 11–99.',
          sample: 'هَذِهِ المَدِينَةُ أَكْثَرُ هُدُوءًا وَفِيهَا عِشْرُونَ مَكْتَبَةً.',
          breakdown:
            'هُدُوءًا (Tamyiz setelah أَكْثَرُ) dan مَكْتَبَةً (Tamyiz mufrad manshub untuk bilangan 11–99).',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'I’rab Mustatsna dengan إِلَّا (Tamm Mutsbat vs Tamm Manfi vs Mufarragh).',
          sample: 'حَضَرَ الطُّلَّابُ إِلَّا خَالِدًا.  vs  مَا حَضَرَ إِلَّا خَالِدٌ.',
          breakdown:
            'Kalimat 1 positif lengkap (Tamm Mutsbat) → خَالِدًا wajib Nashab. Kalimat 2 negatif dan kosong mustatsna minhu (Mufarragh) → خَالِدٌ menjadi Fa’il Rafa’!',
        },
      ],
      corePoints: [
        {
          heading: '1. Kunci Cepat Menentukan I’rab Kata Setelah إِلَّا',
          detail:
            'Ada 3 keadaan: (a) Positif lengkap (حَضَرَ القَوْمُ إِلَّا...) → WAJIB Nashab. (b) Negatif lengkap (مَا حَضَرَ القَوْمُ إِلَّا...) → BOLEH Nashab atau Badal mengikuti kata sebelumnya. (c) Negatif tanpa mustatsna minhu (مَا حَضَرَ إِلَّا...) → Dii’rab sesuai posisinya seolah-olah مَا dan إِلَّا tidak ada!',
        },
        {
          heading: '2. Hal Bisa Berupa Jumlah Ismiyah/Fi’liyah (وَ + دَمِير)',
          detail:
            'Contoh: دَخَلَ الأُسْتَاذُ وَهُوَ يَبْتَسِمُ (Guru masuk sambil tersenyum). Huruf و di sini adalah Waw al-Hal (bukan dan biasa!), sangat sering diuji di Tarakib.',
        },
      ],
      formulasOrTemplates: [
        'Tamyiz: أَفْعَلُ (أَكْثَرُ / أَقَلُّ / أَفْضَلُ) + نَكِرَةٌ مَنْصُوبَةٌ  |  الأَعْدَادُ (١١–٩٩) + مُفْرَدٌ مَنْصُوبٌ',
        'Istitsna’ Mufarragh: [نَفْي: مَا/لَا/لَمْ/لَنْ] + فِعْلٌ + إِلَّا + [مَعْمُولٌ حَسَبَ مَوْقِعِهِ]',
      ],
      signalWords: [
        { term: 'أَكْثَرُ / أَشَدُّ + مَنْصُوبًا', meaning: 'Tamyiz Manshub (lebih banyak/kuat dalam hal...)' },
        { term: 'وَقَفَ احْتِرَامًا لِـ / رَغْبَةً فِي', meaning: 'Maf’ul li-Ajlih (berdiri sebagai bentuk hormat / karena ingin)' },
        { term: 'وَهُوَ يَبْتَسِمُ (وَاوُ الحَالِ)', meaning: 'Dalam keadaan beliau sedang tersenyum' },
        { term: 'مَا ... إِلَّا (مُفَرَّغٌ)', meaning: 'Hanya ... (i’rab mengikuti struktur asli tanpa مَا & إِلَّا)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Tarakib TOAFL HOTS: Istitsna’ Mufarragh & Tamyiz',
      stimulusText: 'لَمْ يَنْجَحْ فِي الِاخْتِبَارِ الصَّعْبِ إِلَّا (......) المُثَابِرُونَ.',
      stimulusTranslationId: 'Tidak ada yang lulus dalam ujian yang sulit itu kecuali para mahasiswa yang tekun.',
      questionPrompt: 'اخْتَرِ الإِجَابَةَ الصَّحِيحَةَ لِإِكْمَالِ الجُمْلَةِ:',
      choices: ['أ. الطُّلَّابَ', 'ب. الطُّلَّابُ', 'ج. الطُّلَّابِ', 'د. طُلَّابًا'],
      correctAnswerLabel: 'ب. الطُّلَّابُ',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Periksa Apakah Kalimat Positif atau Negatif Lengkap',
          detail:
            'Kalimat dimulai dengan huruf jazm-negatif「لَمْ يَنْجَحْ」dan SEBELUM「إِلَّا」TIDAK ADA kelompok induk (mustatsna minhu, seperti الطُّلَّاب). Artinya ini adalah Istitsna’ Mufarragh (المُفَرَّغُ)!',
        },
        {
          stepTitle: 'Langkah 2 — Terapkan Teknik "Tutup لَمْ & إِلَّا"',
          detail:
            'Hapus sementara لَمْ dan إِلَّا: يَنْجَحْ فِي الِاخْتِبَارِ (......) المُثَابِرُونَ. Siapa yang lulus? Pelaku (Fa’il)! Selain itu, na’at sesudahnya berbunyi「المُثَابِرُونَ」(Rafa’ dengan Waw!).',
        },
        {
          stepTitle: 'Langkah 3 — Kunci Bentuk Rafa’',
          detail:
            'Fa’il dan Man’ut dari المُثَابِرُونَ harus Rafa’ dengan dhammah →「الطُّلَّابُ」(Opsi ب).',
        },
      ],
      distractorAnalysis: [
        'Opsi أ (الطُّلَّابَ) salah: Terjebak hafalan kaku "setelah إِلَّا selalu nashab" tanpa mengecek bahwa kalimatnya Mufarragh dan na’at di belakangnya المُثَابِرُونَ (rafa’).',
        'Opsi ج (الطُّلَّابِ) salah: Tidak ada huruf jar sebelum titik-titik.',
        'Opsi د (طُلَّابًا) salah: Nakirah manshub padahal na’at-nya ma’rifat rafa’ (المُثَابِرُونَ).',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Cek kata sesudah kotak kosong! Pada contoh di atas, kata「المُثَابِرُونَ」sudah memberi bocoran rafa’ karena memakai Waw dan Nun (ـُونَ), bukan ـِينَ!',
        'Jika setelah Isim Tafdhil (أَحْسَنُ / أَكْبَرُ) ada kata ber-tanwin fathah, pastikan tidak tertukar dengan Mudhaf Ilaih (yang berharakat kasrah, contoh: أَحْسَنُ طَالِبٍ vs أَحْسَنُ خُلُقًا).',
      ],
      commonTraps: [
        'Menganggap semua kata setelah إِلَّا wajib berakhiran fathah/nashab.',
        'Bingung membedakan Hal (kata sifat yang bisa diberi terjemahan "sambil/dalam keadaan") dengan Tamyiz (bukan pelaku/sifat, melainkan penjelas aspek atau ukuran).',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "إِلَّا pada Kalimat Negatif Kosong" (المُفَرَّغُ)',
          baitPattern: 'مَا قَرَأْتُ إِلَّا (كِتَابٌ / كِتَابًا / كِتَابٍ).',
          whyItTraps:
            'Peserta tahu ini kalimat Mufarragh, tetapi lupa mengecek jabatannya: di「مَا قَرَأْتُ إِلَّا ...」, pelaku sudah ada (تُ = saya), sehingga kata sesudah إِلَّا menjadi OBJEK (Maf’ul Bih → كِتَابًا), bukan rafa’!',
          counterStrategy:
            'Selalu tutup مَا dan إِلَّا lalu baca kalimat normal: قَرَأْتُ كِتَابًا (objek = fathah). Sebaliknya مَا جَاءَ إِلَّا زَيْدٌ → جَاءَ زَيْدٌ (subjek = dhammah).',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ar-gram-ms-chk1',
          question: 'Kedudukan kata「شُكْرًا」atau「رَغْبَةً」pada kalimat「زُرْتُ أُسْتَاذِي احْتِرَامًا لَهُ」adalah...',
          choices: ['1. الحَالُ', '2. المَفْعُولُ لِأَجْلِهِ', '3. البَدَلُ'],
          correctIndex: 1,
          explanation: 'احْتِرَامًا (demi/sebagai rasa hormat) adalah masdar yang menjelaskan alasan batin dilakukannya kata kerja → Maf’ul li-Ajlih.',
        },
        {
          id: 'ar-gram-ms-chk2',
          question: 'Manakah kalimat yang memakai I’rab Mustatsna secara TEPAT?',
          choices: [
            '1. مَا شَاهَدْتُ فِي الحَفْلِ إِلَّا أَخُوكَ.',
            '2. مَا جَاءَ إِلَّا أَخُوكَ.',
            '3. حَضَرَ الضُّيُوفُ إِلَّا أَخُوكَ.',
          ],
          correctIndex: 1,
          explanation: 'Pada (2) kalimat negatif tanpa mustatsna minhu (Mufarragh), tutup مَا & إِلَّا menjadi جَاءَ أَخُوكَ (Fa’il rafa’ dengan Waw pada Asma’ul Khamsah!). Pada (1) harusnya أَخَاكَ (objek) dan (3) wajib nashab أَخَاكَ karena positif lengkap.',
        },
      ],
    },
    practice: {
      instructions: 'Pilih bentuk kata berharakat dan i’rab paling akurat untuk soal Tarakib Manshubat & Istitsna’ TOAFL ini.',
      drillVariantId: 'toafl',
      drillSectionId: 'tarakib',
      drillSubTypeId: 'toafl-ikmal',
      questions: [
        {
          id: 'ar-gram-ms-q1',
          stimulusText: 'بِلَادُ الشَّامِ وَالمَغْرِبِ العَرَبِيِّ أَكْثَرُ (......) بِالمَعَالِمِ التَّارِيخِيَّةِ القَدِيمَةِ.',
          stimulusTranslationId: 'Negeri Syam dan Maghrib Arab lebih kaya dalam hal situs-situs sejarah kuno.',
          prompt: 'اخْتَرِ الكَلِمَةَ الصَّحِيحَةَ لِمَلْءِ الفَرَاغِ:',
          choices: ['أ. ثَرَاءً', 'ب. ثَرَاءٍ', 'ج. ثَرَاءٌ', 'د. الثَّرَاءِ'],
          correctIndex: 0,
          explanationId: 'Setelah Isim Tafdhil「أَكْثَرُ」, kata benda nakirah yang menjelaskan aspek kelebihannya berkedudukan sebagai Tamyiz Manshub →「ثَرَاءً」.',
        },
        {
          id: 'ar-gram-ms-q2',
          stimulusText: 'مَا كَرَّمَ رَئِيسُ الجَامِعَةِ فِي الِاحْتِفَالِ إِلَّا (......) المُتَفَوِّقِينَ.',
          stimulusTranslationId: 'Rektor universitas tidak memberi penghargaan dalam perayaan itu kecuali kepada para peneliti yang berprestasi.',
          prompt: 'اخْتَرِ الصِّيغَةَ الصَّحِيحَةَ نَحْوِيًّا:',
          choices: ['أ. البَاحِثُونَ', 'ب. البَاحِثِينَ', 'ج. بَاحِثُونَ', 'د. بَاحِثَانِ'],
          correctIndex: 1,
          explanationId: 'Tutup مَا dan إِلَّا: كَرَّمَ رَئِيسُ الجَامِعَةِ (البَاحِثِينَ) → objek (Maf’ul Bih) dari كَرَّمَ! Jamak mudzakkar salim saat nashab memakai Ya’ dan Nun (البَاحِثِينَ), sesuai pula dengan na’at-nya المُتَفَوِّقِينَ.',
        },
        {
          id: 'ar-gram-ms-q3',
          stimulusText: 'شَارَكَ الجَمِيعُ فِي الحَمْلَةِ التَّطَوُّعِيَّةِ (......) فِي خِدْمَةِ البِيئَةِ.',
          stimulusTranslationId: 'Semua orang berpartisipasi dalam kampanye sukarela karena keinginan melayani lingkungan.',
          prompt: 'اخْتَرِ الكَلِمَةَ الصَّحِيحَةَ:',
          choices: ['أ. رَغْبَةً', 'ب. رَاغِبٌ', 'ج. رَغْبَةٍ', 'د. مَرْغُوبًا'],
          correctIndex: 0,
          explanationId: 'Posisi ini menuntut Maf’ul li-Ajlih (masdar manshub yang menyatakan alasan/motivasi hati + huruf jar فِي) →「رَغْبَةً」.',
        },
      ],
    },
  },

  {
    id: 'ar-vocab-wazan-sharaf',
    language: 'ar',
    skill: 'vocab',
    examTags: ['toafl'],
    order: 2,
    code: 'MUF-02',
    title: 'Ilmu Sharaf Terapan: Wazan Fi’il Mazid, Musytaqqat & Jamak Taksir (الأَوْزَانُ وَالمُشْتَقَّاتُ)',
    subtitle:
      'Bongkar rahasia ribuan kosakata Arab hanya dari pola cetakan kata (Wazan), dan hindari jebakan antara pelaku (Isim Fa’il) vs sasaran (Isim Maf’ul) di teks gundul!',
    estimatedMinutes: 15,
    targetSecPerItem: 32,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam bahasa Arab, 3 huruf akar (الجَذْرُ) seperti ع-ل-م dapat dicetak menjadi puluhan kata baru lewat wazan Sharaf. Mengetahui fungsi tiap wazan (فَعَّلَ، أَفْعَلَ، تَفَاعَلَ، اِسْتَفْعَلَ، مُفَاعَلَة) memungkinkan Anda menebak arti kata asing di ujian tanpa membuka kamus!',
      whatExaminersTest:
        'Pemahaman perubahan makna akibat imbuhan wazan (transitif, saling, meminta), membedakan Isim Fa’il vs Isim Maf’ul (مُفْعِل vs مُفْعَل), dan ketepatan jamak taksir atau masdar.',
      beginnerFoundation: {
        intuition:
          'Bayangkan akar 3 huruf Arab seperti bahan dasar tepung, sedangkan WAZAN adalah cetakan kue! Kalau bahan ك-ت-ب (tulis) masuk cetakan مَفْعَل (tempat) jadinya مَكْتَب (meja/kantor); masuk cetakan فَاعِل (pelaku) jadinya كَاتِب (penulis); masuk cetakan مَفْعُول (yang dikenai) jadinya مَكْتُوب (yang tertulis/surat).',
        analogy:
          'Cukup hafalkan makna "cetakan" utamanya! Begitu bertemu kata baru bersuku awal اِسْتَـ (اِسْتَفْعَلَ), otak langsung tahu: kata ini hampir pasti bermakna "meminta / mencari / menganggap ...". Contoh: غَفَرَ (ampun) → اِسْتَغْفَرَ (MEMINTA ampun); عَمَلَ (kerja) → اِسْتَعْمَلَ (meminta fungsi/memakai)!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Kuasai 4 cetakan musytaq dasar: فَاعِل (pelaku), مَفْعُول (objek), مَفْعَل/مَفْعِل (tempat/waktu), فَعَّال (profesi/intensitas, misal كَتَّاب / نَجَّار).',
          'Langkah 2 (Menengah): Kuasai perubahan arti pada Fi’il Mazid: أَفْعَلَ / فَعَّلَ (membuat jadi/kausatif: عَلِمَ tahu → عَلَّمَ mengajar), تَفَاعَلَ (saling: تَعَاوَنَ saling tolong), اِنْفَعَلَ (terjadi otomatis/pasif: كَسَرَ memecah → اِنْكَسَرَ pecah).',
          'Langkah 3 (HOTS): Untuk kata benda/sifat berawalan مـُ (mim dhammah), perhatikan huruf SEBELUM TERAKHIR! Kasrah = PELAKU (مُدْرِك = yang menyadari), Fathah = SASARAN (مُدْرَك = yang disadari). Pada teks gundul, posisi dalam kalimatlah yang menentukannya!',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Membedakan Isim Fa’il (pelaku) dan Isim Maf’ul (sasaran) dari 3 huruf.',
          sample: 'مُرْسِلُ الرِّسَالَةِ (pengirim surat)  vs  المُرْسَلُ إِلَيْهِ (penerima yang dikirimi)',
          breakdown:
            'Sama-sama berasal dari أَرْسَلَ (mengirim); bedanya hanya harakat sin: kasrah (مُرْسِل) = pengirim; fathah (مُرْسَل) = yang dikirim/diutus.',
        },
        {
          level: 'Menengah',
          focus: 'Membaca fungsi semantik wazan Mazid (تَفَاعَلَ, اِسْتَفْعَلَ, فَاعَلَ).',
          sample: 'تَبَادَلَ الطَّلَبَةُ الآرَاءَ، ثُمَّ اسْتَفْسَرُوا الأُسْتَاذَ عَنِ المَوْضُوعِ.',
          breakdown:
            'تَبَادَلَ (wazan تَفَاعَلَ) = saling bertukar; اسْتَفْسَرَ (wazan اِسْتَفْعَلَ) = meminta penjelasan.',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Membedakan Isim Fa’il/Maf’ul yang bentuk hurufnya identik pada fi’il mu’tal/mudha’af (مُحْتَلّ / مُخْتَار).',
          sample: 'البَلَدُ المُحْتَلُّ (negara yang dijajah)  vs  الجَيْشُ المُحْتَلُّ (tentara penjajah)',
          breakdown:
            'Pada fi’il seperti اِحْتَلَّ atau اِخْتَارَ, bentuk Isim Fa’il dan Isim Maf’ul SAMA PERSIS tulisannya maupun harakatnya! Hanya konteks (negara vs tentara) yang menentukan makna aktif vs pasif!',
        },
      ],
      corePoints: [
        {
          heading: '1. Tabel Cepat Fungsi 5 Wazan Mazid Terbanyak di TOAFL',
          detail:
            '1) أَفْعَلَ (membuat melakukan: أَجْلَسَ mendudukkan); 2) فَعَّلَ (mengintensifkan / kausatif: كَسَّرَ menghancurkan berkali-kali); 3) فَاعَلَ (berinteraksi dua pihak: شَارَكَ, نَاقَشَ); 4) تَفَاعَلَ (saling/pura-pura: تَعَاوَنَ saling bantu); 5) اِسْتَفْعَلَ (meminta/mencari: اِسْتَعَانَ meminta tolong).',
        },
        {
          heading: '2. Wazan Masdar sebagai Penguji Ketepatan Kata Baku',
          detail:
            'Sering diuji di Ikmal al-Jumlah: أَفْعَلَ → إِفْعَالٌ (أَنْتَجَ → إِنْتَاجٌ); فَعَّلَ → تَفْعِيلٌ (طَوَّرَ → تَطْوِيرٌ); تَفَاعَلَ → تَفَاعُلٌ (تَعَاوَنَ → تَعَاوُنٌ); اِسْتَفْعَلَ → اِسْتِفْعَالٌ (اِسْتَثْمَرَ → اِسْتِثْمَارٌ).',
        },
      ],
      formulasOrTemplates: [
        'فَعَّلَ ⟹ تَفْعِيلٌ (تَحْسِينٌ, تَنْمِيَةٌ)  |  أَفْعَلَ ⟹ إِفْعَالٌ (إِصْلَاحٌ, إِدْرَاكٌ)',
        'مُـ + [sebelum akhir KASRAH] = Aktif/Pelaku (مُنتِج)  |  مُـ + [sebelum akhir FATHAH] = Pasif/Hasil (مُنتَج)',
      ],
      signalWords: [
        { term: 'اِسْتَـ (اِسْتَفْعَلَ)', meaning: 'Pola meminta / mencari / menganggap (اِسْتَخْرَجَ, اِسْتَفْهَمَ)' },
        { term: 'تَفَاعَلَ / تَفَاعُلٌ', meaning: 'Pola timbal balik / saling (تَبَادُلٌ, تَعَاوُنٌ)' },
        { term: 'اِنْفَعَلَ (اِنْكَسَرَ)', meaning: 'Pola muthawa’ah / terjadi secara otomatis pasif' },
        { term: 'مُخْتَارٌ / مُحْتَاجٌ / مُهْتَمٌّ', meaning: 'Bentuk kembar Fa’il & Maf’ul (bedakan dari konteks!)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Sharaf HOTS: Menentukan Makna Wazan & Masdar Tepat',
      stimulusText: 'يَتَطَلَّبُ تَنْمِيَةُ الِاقْتِصَادِ الوَطَنِيِّ (......) المَوَارِدِ الطَّبِيعِيَّةِ بِشَكْلٍ رَشِيدٍ.',
      stimulusTranslationId: 'Pengembangan ekonomi nasional menuntut pendayagunaan/investasi sumber daya alam secara bijak.',
      questionPrompt: 'اخْتَرِ المَصْدَرَ الصَّحِيحَ مِنَ الفِعْلِ «اِسْتَثْمَرَ»:',
      choices: ['أ. إِثْمَارٌ', 'ب. اِسْتِثْمَارُ', 'ج. تَثْمِيرُ', 'د. مُسْتَثْمِرُ'],
      correctAnswerLabel: 'ب. اِسْتِثْمَارُ',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Identifikasi Wazan Kata Kerja Asal «اِسْتَثْمَرَ»',
          detail:
            'Kata kerja اِسْتَثْمَرَ diawali اِسْتَـ + 3 huruf akar ث-م-ر, artinya mengikuti wazan اِسْتَفْعَلَ.',
        },
        {
          stepTitle: 'Langkah 2 — Turunkan Wazan Masdar Baku untuk اِسْتَفْعَلَ',
          detail:
            'Masdar baku untuk اِسْتَفْعَلَ adalah اِسْتِفْعَالٌ (menambahkan alif sebelum huruf terakhir dan mengkasrahkan huruf ke-3) → اِسْتِثْمَارُ.',
        },
        {
          stepTitle: 'Langkah 3 — Singkirkan Jebakan Masdar dari Wazan Lain & Isim Fa’il',
          detail:
            'إِثْمَارٌ berasal dari أَثْمَرَ (wazan أَفْعَلَ). تَثْمِيرٌ berasal dari ثَمَّرَ (wazan فَعَّلَ). مُسْتَثْمِرُ adalah orangnya/pelaku (investor), bukan prosesnya (investasi)!',
        },
      ],
      distractorAnalysis: [
        'Opsi أ (إِثْمَارٌ) salah: Merupakan masdar dari أَثْمَرَ (berbuah), bukan اِسْتَثْمَرَ.',
        'Opsi ج (تَثْمِيرُ) salah: Masdar dari wazan فَعَّلَ, sedangkan teks konteks ekonomi baku menuntut اِسْتِثْمَار.',
        'Opsi د (مُسْتَثْمِرُ) salah: Itu Isim Fa’il (investor/orang yang menginvestasikan), tidak cocok disambung langsung dengan المَوَارِدِ dalam kalimat ini.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Hafalkan 1 kata jangkar untuk tiap masdar mazid: إِسْلَام (أَفْعَلَ), تَعْلِيم (فَعَّلَ), مُشَارَكَة (فَاعَلَ), تَعَاوُن (تَفَاعُل), اِحْتِرَام (اِفْتِعَال), اِسْتِغْفَار (اِسْتِفْعَال).',
        'Dalam teks gundul, jika menemukan kata diawali مـ tanpa alif panjang di posisi ke-2 dan berakhir sebagai sifat orang/benda, periksa konteks kalimat apakah itu pelaku (ـِ) atau yang dikenai (ـَ).',
      ],
      commonTraps: [
        'Tertukar antara masdar dari أَفْعَلَ (إِفْعَال) dengan اِسْتَفْعَلَ (اِسْتِفْعَال) hanya karena huruf akarnya sama.',
        'Mengira kata berawalan مُـ seperti مُنْتَج (produk) dan مُنْتِج (produsen) bisa dipakai saling menggantikan.',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "Pelaku vs Produk" pada Teks Gundul (مُـ + Kasrah vs Fathah)',
          baitPattern: 'تَرَاجَعَ أَدَاءُ (المنتج / المُنْتَجَاتِ) فِي السُّوقِ vs اشْتَكَى (المُنْتِجُ) مِنِ ارْتِفَاعِ التَّكَالِيفِ.',
          whyItTraps:
            'Tanpa harakat, kata المنتج bisa dibaca مُنْتِج (produsen/perusahaan) atau مُنْتَج (produk/barang). Pilihan jawaban sinonim sering menguji apakah Anda membaca kata itu sebagai pelaku atau benda hasil!',
          counterStrategy:
            'Lihat kata kerja di dekatnya: jika "mengeluh biaya produksi naik" (اشْتَكَى) = manusia/produsen (مُنْتِج); jika "kualitasnya menurun atau kedaluwarsa" = produk (مُنْتَج).',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ar-voc-wz-chk1',
          question: 'Dari kata「نَاقَشَ」(wazan فَاعَلَ = mendiskusikan), bentuk Isim Fa’il (pelaku diskusi/pendiskusi) dan Masdar-nya adalah...',
          choices: [
            '1. مُنَاقِشٌ dan مُنَاقَشَةٌ / نِقَاشٌ',
            '2. نَاقِشٌ dan تَنْقِيشٌ',
            '3. مُسْتَنْقِشٌ dan اِسْتِنْقَاشٌ',
          ],
          correctIndex: 0,
          explanation: 'Wazan فَاعَلَ memiliki Isim Fa’il مُفَاعِل (مُنَاقِش) dan Masdar مُفَاعَلَة / فِعَال (مُنَاقَشَة / نِقَاش).',
        },
        {
          id: 'ar-voc-wz-chk2',
          question: 'Wazan kata kerja mana yang bermakna "salin-timbal balik / saling melakukan"?',
          choices: ['1. تَفَاعَلَ (contoh: تَعَاوَنَ)', '2. أَفْعَلَ (contoh: أَخْرَجَ)', '3. فَعَّلَ (contoh: قَدَّمَ)'],
          correctIndex: 0,
          explanation: 'Tambahan ت di awal dan ا setelah huruf pertama (تَفَاعَلَ) menandai interaksi timbal balik antar-pihak.',
        },
      ],
    },
    practice: {
      instructions: 'Pilih bentuk masdar, wazan, atau musytaq paling tepat sesuai kaidah Sharaf dan konteks Fusha.',
      drillVariantId: 'toafl',
      drillSectionId: 'tarakib',
      drillSubTypeId: 'toafl-vocab',
      questions: [
        {
          id: 'ar-voc-wz-q1',
          stimulusText: 'حَقَّقَتِ الشَّرِكَةُ (......) مَلْحُوظًا فِي جَوْدَةِ الخَدَمَاتِ الرَّقْمِيَّةِ هَذَا العَامَ.',
          stimulusTranslationId: 'Perusahaan meraih peningkatan nyata dalam kualitas layanan digital tahun ini.',
          prompt: 'اخْتَرِ المَصْدَرَ الصَّحِيحَ مِنَ الفِعْلِ «حَسَّنَ»:',
          choices: ['أ. إِحْسَانًا', 'ب. تَحْسِينًا', 'ج. اِسْتِحْسَانًا', 'د. مُحَسِّنًا'],
          correctIndex: 1,
          explanationId: 'Kata kerja「حَسَّنَ」(wazan فَعَّلَ = memperbaiki/meningkatkan) memiliki masdar baku「تَحْسِينٌ」(wazan تَفْعِيلٌ). إِحْسَان berasal dari أَحْسَنَ dan اِسْتِحْسَان berasal dari اِسْتَحْسَنَ.',
        },
        {
          id: 'ar-voc-wz-q2',
          stimulusText: 'أَيُّ كَلِمَةٍ تَحْمِلُ مَعْنَى «طَلَبَ المَعْرِفَةَ وَالشَّرْحَ» وَفْقَ دَلَالَةِ وَزْنِهَا؟',
          prompt: 'اخْتَرِ الإِجَابَةَ الصَّحِيحَةَ:',
          choices: ['أ. اِسْتَفْهَمَ', 'ب. أَفْهَمَ', 'ج. فَهَّمَ', 'د. تَفَهَّمَ'],
          correctIndex: 0,
          explanationId: 'Wazan اِسْتَفْعَلَ berfungsi "meminta / mencari": اِسْتَفْهَمَ = meminta penjelasan/bertanya agar paham, sedangkan أَفْهَمَ & فَهَّمَ berarti "memahamkan orang lain".',
        },
        {
          id: 'ar-voc-wz-q3',
          stimulusText: 'يَجِبُ عَلَى المُؤَسَّسَةِ دَعْمُ البَاحِثِينَ وَتَقْدِيرُ جُهُودِ (......) فِي المَعْمَلِ.',
          stimulusTranslationId: 'Lembaga wajib mendukung para peneliti dan menghargai jerih payah para peserta/pelaksana (penelitian) di laboratorium.',
          prompt: 'اخْتَرِ اسْمَ الفَاعِلِ الجَمْعَ الصَّحِيحَ مِنَ الفِعْلِ «اشْتَرَكَ»:',
          choices: ['أ. المُشْتَرَكِينَ', 'ب. المُشْتَرِكِينَ', 'ج. الشُّرَكَاءَ', 'د. الاشْتِرَاكِينَ'],
          correctIndex: 1,
          explanationId: 'Isim Fa’il (pelaku yang ikut serta) dari اشْتَرَكَ berharakat kasrah pada huruf sebelum terakhir: مُشْتَرِك → jamak dalam posisi jar (Mudhaf Ilaih) menjadi「المُشْتَرِكِينَ」. Sedangkan مُشْتَرَك (fathah) artinya "sesuatu yang dimiliki/disepakati bersama".',
        },
      ],
    },
  },
];
