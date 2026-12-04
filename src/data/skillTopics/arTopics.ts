import type { SkillTopicUnit } from '../../types/skillTopic';

export const AR_SKILL_TOPICS: SkillTopicUnit[] = [
  // =========================================================================
  // READING (Fahm al-Maqru' — TOAFL)
  // =========================================================================
  {
    id: 'ar-reading-main-idea',
    language: 'ar',
    skill: 'reading',
    examTags: ['toafl'],
    order: 1,
    code: 'QIR-01',
    title: 'Ide Pokok & Judul Teks Akademik Arab (الفكرة الرئيسية)',
    subtitle: 'Menangkap gagasan utama paragraf Arab Fusha gundul secara cepat dari jumlah ismiyyah pembuka dan kesimpulan.',
    estimatedMinutes: 14,
    targetSecPerItem: 55,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam Fahm al-Maqru’ TOAFL (50 soal dalam 55 menit), pertanyaan pertama setiap teks hampir selalu menanyakan judul terbaik (أنسب عنوان) atau ide pokok (الفكرة الرئيسية). Teks disajikan tanpa harakat penuh sehingga membaca struktur kalimat inti jauh lebih penting daripada menerjemahkan setiap kata.',
      whatExaminersTest:
        'Kemampuan membedakan klausa utama (mubtada’ + khabar / fi’il + fa’il) dari keterangan tambahan (jar-majrur, na’at, dan contoh rinci), lalu merangkum pesan keseluruhan teks.',
      corePoints: [
        {
          heading: '1. Baca Kalimat Pertama & Kalimat Terakhir Paragraf',
          detail:
            'Penulis teks Arab akademik hampir selalu meletakkan tesis di kalimat pertama (mis. يُعَدُّ... مِن أَهَمِّ...) dan penegasan di kalimat penutup (وَلِذٰلِكَ / وَفِي الخِتَامِ).',
        },
        {
          heading: '2. Cari Kata Kunci Berulang & Akar Kata (الجذر)',
          detail:
            'Jika kata seperti التَّعْلِيم (pendidikan), العُلَمَاء (ilmuwan), atau التِّكْنُولُوجِيَا berulang dalam berbagai bentuk tasrif, itulah poros judul teks.',
        },
        {
          heading: '3. Tolak Opsi yang Terlalu Sempit atau Terlalu Luas',
          detail:
            'Opsi yang hanya menyebutkan satu contoh di baris tengah terlalu sempit (جزئي), sedangkan opsi yang tidak dibahas di teks terlalu luas.',
        },
      ],
      formulasOrTemplates: [
        'Kalimat Tesis Arab: يُعَدُّ [Topik] مِنْ أَهَمِّ [Klaim Utama] فِي ...',
        'Kalimat Penegasan: وَلِذٰلِكَ يَنْبَغِي / وَمِنْ ثَمَّ فَإِنَّ [Kesimpulan Utama]',
      ],
      signalWords: [
        { term: 'الفِكْرَةُ الرَّئِيسِيَّةُ', meaning: 'Ide pokok / gagasan utama teks' },
        { term: 'أَنْسَبُ عُنْوَانٍ لِلنَّصِّ', meaning: 'Judul yang paling tepat untuk teks' },
        { term: 'يَتَحَدَّثُ النَّصُّ عَنْ', meaning: 'Teks ini membicarakan tentang...' },
        { term: 'وَلِذٰلِكَ / وَمِنْ ثَمَّ', meaning: 'Oleh karena itu (penanda simpulan penulis)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Menentukan Ide Pokok Teks Sejarah Perpustakaan Islam',
      stimulusText:
        'لَعِبَتْ بَيْتُ الحِكْمَةِ فِي بَغْدَادَ دَوْرًا مِحْوَرِيًّا فِي حِفْظِ التُّرَاثِ العِلْمِيِّ الإِنْسَانِيِّ وَتَطْوِيرِهِ. فَلَمْ تَكُنْ مُجَرَّدَ مَكْتَبَةٍ لِتَخْزِينِ المَخْطُوطَاتِ، بَلْ كَانَتْ مَرْكَزًا لِلتَّرْجَمَةِ وَالبَحْثِ وَالحِوَارِ بَيْنَ العُلَمَاءِ مِنْ مُخْتَلِفِ الثَّقَافَاتِ. وَبِفَضْلِ هٰذَا النَّشَاطِ العِلْمِيِّ، انْتَقَلَتْ عُلُومُ الطِّبِّ وَالفَلَكِ وَالرِّيَاضِيَّاتِ إِلَى أُورُوبَّا وَأَسْهَمَتْ فِي نَهْضَتِهَا.',
      stimulusTranslationId:
        'Baitul Hikmah di Baghdad memainkan peran sentral dalam menjaga dan mengembangkan warisan ilmiah manusia. Ia bukan sekadar perpustakaan penyimpan manuskrip, melainkan pusat penerjemahan, riset, dan dialog antarilmuwan lintas budaya. Berkat aktivitas ilmiah ini, ilmu kedokteran, astronomi, dan matematika berpindah ke Eropa dan berkontribusi pada kebangkitannya.',
      questionPrompt: 'مَا الفِكْرَةُ الرَّئِيسِيَّةُ فِي هٰذَا النَّصِّ؟',
      choices: [
        'أ) تَارِيخُ بِنَاءِ مَدِينَةِ بَغْدَادَ وَسُكَّانِهَا',
        'ب) الدَّوْرُ العِلْمِيُّ وَالحَضَارِيُّ لِبَيْتِ الحِكْمَةِ',
        'ج) أَسْبَابُ تَطَوُّرِ عِلْمِ الطِّبِّ فِي أُورُوبَّا فَقَطْ',
        'د) كَيْفِيَّةُ تَخْزِينِ المَخْطُوطَاتِ القَدِيمَةِ',
      ],
      correctAnswerLabel: 'ب) الدَّوْرُ العِلْمِيُّ وَالحَضَارِيُّ لِبَيْتِ الحِكْمَةِ',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Kalimat Pembuka',
          detail:
            'Kalimat pertama menyatakan: "لَعِبَتْ بَيْتُ الحِكْمَةِ دَوْرًا مِحْوَرِيًّا فِي حِفْظِ التُّرَاثِ العِلْمِيِّ وَتَطْوِيرِهِ" (Baitul Hikmah berperan sentral dalam menjaga dan mengembangkan warisan ilmiah).',
        },
        {
          stepTitle: 'Langkah 2 — Cek Pola Kontras "لَمْ تَكُنْ ... بَلْ كَانَتْ ..."',
          detail:
            'Pola penegasan Arab "bukan sekadar X, melainkan Y" menunjukkan fokus teks bukan pada penyimpanan manuskrip (opsi د), melainkan peran ilmiah & peradabannya.',
        },
        {
          stepTitle: 'Langkah 3 — Eliminasi Opsi Sempit & Melenceng',
          detail:
            'Opsi أ terlalu luas/melenceng (sejarah kota Baghdad), opsi ج mengandung kata pembatas فَقَطْ (hanya kedokteran), dan opsi د justru hal yang disangkal penulis. Maka jawaban tepat adalah ب.',
        },
      ],
      distractorAnalysis: [
        'Opsi أ salah: teks tidak membahas sejarah pembangunan kota Baghdad atau penduduknya.',
        'Opsi ج salah: teks menyebut kedokteran, astronomi, dan matematika sekaligus, bukan kedokteran saja (فقط).',
        'Opsi د salah: teks secara eksplisit menyangkal bahwa Baitul Hikmah sekadar gudang manuskrip (فَلَمْ تَكُنْ مُجَرَّدَ مَكْتَبَةٍ).',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Kenali pola penekanan Arab "لَيْسَ ... فَحَسْبُ، بَلْ ..." atau "لَمْ يَكُنْ مُجَرَّدَ ... بَلْ ..." — ide inti selalu berada setelah بَلْ.',
        'Jangan berhenti membaca hanya karena satu kata asing; pahami subjek utama dan predikat umum paragraf.',
        'Batasi waktu maksimal 50–55 detik per soal Fahm al-Maqru’ agar 50 soal selesai tepat waktu.',
      ],
      commonTraps: [
        'Terjebak pada kata pembatas ekstrem seperti فَقَطْ (hanya), دَائِمًا (selalu), atau أَبَدًا (tidak pernah) pada opsi jawaban.',
        'Memilih kalimat yang muncul persis di teks padahal hanya merupakan rincian contoh kecil.',
      ],
      comprehensionCheck: [
        {
          id: 'ar-read-mi-chk-1',
          question: 'Dalam teks Arab dengan pola "لَمْ يَكُنْ هٰذَا الأَمْرُ مُجَرَّدَ X، بَلْ كَانَ Y", di bagian mana gagasan utama penulis berada?',
          choices: [
            'Di bagian X karena disebut lebih awal',
            'Di bagian Y setelah kata بَلْ (melainkan)',
            'Di catatan kaki akhir halaman',
            'Tidak ada di keduanya',
          ],
          correctIndex: 1,
          explanation: 'Kata بَلْ berfungsi menegasikan anggapan sempit X dan menegaskan fokus utama penulis pada Y.',
        },
        {
          id: 'ar-read-mi-chk-2',
          question: 'Mengapa opsi jawaban yang mengandung kata "فَقَطْ" (hanya) sering menjadi pengecoh pada soal ide pokok TOAFL?',
          choices: [
            'Karena kata فقط tidak baku dalam bahasa Arab Fusha',
            'Karena mempersempit cakupan teks yang sebenarnya membahas beberapa aspek',
            'Karena soal ide pokok tidak boleh menggunakan huruf jar',
            'Karena hanya dipakai di bagian Istima’',
          ],
          correctIndex: 1,
          explanation: 'فقط mempersempit ide sehingga hanya mencakup satu detail kecil, bukan gagasan keseluruhan teks.',
        },
      ],
    },
    practice: {
      instructions:
        'Kerjakan 3 soal Fahm al-Maqru’ tipe Ide Pokok & Judul Teks berikut. Anda dapat mematikan/menyalakan harakat untuk melatih mata menghadapi naskah TOAFL asli.',
      drillVariantId: 'toafl',
      drillSectionId: 'reading',
      questions: [
        {
          id: 'ar-read-mi-q1',
          stimulusText:
            'يُعَدُّ التَّعَلُّمُ الإِلِكْتُرُونِيُّ وَسِيلَةً حَدِيثَةً تُسَاعِدُ الطُّلَّابَ عَلَى الوُصُولِ إِلَى المَعْرِفَةِ فِي أَيِّ وَقْتٍ وَمَكَانٍ. وَرَغْمَ مَزَايَاهُ الكَثِيرَةِ فِي تَوْفِيرِ الوَقْتِ وَالنَّفَقَاتِ، إِلَّا أَنَّهُ لَا يُغْنِي تَمَامًا عَنِ التَّفَاعُلِ المُبَاشِرِ بَيْنَ الأُسْتَاذِ وَالطَّالِبِ فِي قَاعَةِ الدِّرَاسَةِ.',
          prompt: 'مَا أَنْسَبُ عُنْوَانٍ لِهٰذِهِ الفِقْرَةِ؟',
          choices: [
            'أ) مَزَايَا التَّعَلُّمِ الإِلِكْتُرُونِيِّ وَحُدُودُهُ',
            'ب) إِغْلَاقُ الجَامِعَاتِ التَّقْلِيدِيَّةِ فِي المُسْتَقْبَلِ',
            'ج) تَكْلِفَةُ شِرَاءِ الحَاسُوبِ لِلطُّلَّابِ',
            'د) تَارِيخُ اخْتِرَاعِ الإِنْتَرْنِت',
          ],
          correctIndex: 0,
          explanationId:
            'Paragraf ini membahas keunggulan belajar daring (مَزَايَاهُ) sekaligus batasannya (لَا يُغْنِي تَمَامًا عَنِ التَّفَاعُلِ المُبَاشِرِ), sehingga judul paling akurat adalah أ.',
        },
        {
          id: 'ar-read-mi-q2',
          stimulusText:
            'لَا تَقْتَصِرُ أَهَمِّيَّةُ القِرَاءَةِ عَلَى تَحْصِيلِ المَعْلُومَاتِ الدِّرَاسِيَّةِ، بَلْ تُمَتِّنُ قُدْرَةَ الإِنْسَانِ عَلَى التَّفْكِيرِ النَّقْدِيِّ وَالتَّعْبِيرِ السَّلِيمِ. وَلِذٰلِكَ تَحْرِصُ المُؤَسَّسَاتُ التَّرْبَوِيَّةُ عَلَى غَرْسِ عَادَةِ المُطَالَعَةِ مُنْذُ الصِّغَرِ.',
          prompt: 'مَا الفِكْرَةُ الرَّئِيسِيَّةُ فِي النَّصِّ السَّابِقِ؟',
          choices: [
            'أ) طُرُقُ بَيْعِ الكُتُبِ فِي المَعَارِضِ الدَّوْلِيَّةِ',
            'ب) أَثَرُ القِرَاءَةِ الشَّامِلُ فِي بِنَاءِ العَقْلِ وَضَرُورَةُ تَنْمِيَتِهَا مُبَكِّرًا',
            'ج) القِرَاءَةُ مُفِيدَةٌ لِاجْتِيَازِ الامْتِحَانَاتِ المَدْرَسِيَّةِ فَقَطْ',
            'د) صُعُوبَةُ تَعَلُّمِ القِرَاءَةِ عِنْدَ الأَطْفَالِ',
          ],
          correctIndex: 1,
          explanationId:
            'Pola "لَا تَقْتَصِرُ ... بَلْ ..." dan penutup "وَلِذٰلِكَ..." menegaskan manfaat menyeluruh membaca bagi daya pikir dan pentingnya membiasakannya sejak kecil (ب).',
        },
        {
          id: 'ar-read-mi-q3',
          stimulusText:
            'تُوَاجِهُ كَثِيرٌ مِنَ المُدُنِ الكُبْرَى مُشْكِلَةَ الازْدِحَامِ المُرُورِيِّ الَّذِي يُؤَدِّي إِلَى تَلَوُّثِ الهَوَاءِ وَإِهْدَارِ أَوْقَاتِ العَمَلِ. وَمِنْ أَبْرَزِ الحُلُولِ الَّتِي تَتَبَنَّاهَا الحُكُومَاتُ تَطْوِيرُ شَبَكَةِ النَّقْلِ العَامِّ وَتَشْجِيعُ اسْتِخْدَامِ القِطَارَاتِ الكَهْرَبَائِيَّةِ.',
          prompt: 'يَتَحَدَّثُ النَّصُّ بِشَكْلٍ أَسَاسِيٍّ عَنْ...',
          choices: [
            'أ) أَسْعَارِ السَّيَّارَاتِ الخَاصَّةِ فِي المُدُنِ',
            'ب) مَشَاكِلِ الازْدِحَامِ المُرُورِيِّ وَسُبُلِ مُعَالَجَتِهَا',
            'ج) كَيْفِيَّةِ صِنَاعَةِ القِطَارَاتِ الكَهْرَبَائِيَّةِ',
            'د) فَضْلِ العَيْشِ فِي القُرَى الرِّيفِيَّةِ',
          ],
          correctIndex: 1,
          explanationId:
            'Kalimat 1 memaparkan masalah kemacetan (مشكلة الازدحام المروري) dan kalimat 2 memaparkan solusinya (أبرز الحلول), sesuai dengan opsi ب.',
        },
      ],
    },
  },
  {
    id: 'ar-reading-reference-detail',
    language: 'ar',
    skill: 'reading',
    examTags: ['toafl'],
    order: 2,
    code: 'QIR-02',
    title: 'Rujukan Dhamir & Detail Eksplisit (عَوْدُ الضَّمِيرِ وَالتَّفَاصِيلُ)',
    subtitle: 'Melacak rujukan kata ganti (هو / هي / ها / هم / ذلك) berdasarkan jenis kelamin (mudzakkar/mu’annats) dan jumlahnya.',
    estimatedMinutes: 13,
    targetSecPerItem: 50,
    passMinPct: 75,
    concept: {
      overview:
        'Soal rujukan dhamir (إِلَى مَاذَا يَعُودُ الضَّمِيرُ...) adalah soal paling pasti muncul di TOAFL. Keunggulannya: bahasa Arab memiliki aturan kecocokan gender (mudzakkar/mu’annats) dan jumlah (mufrad/mutsanna/jamak) yang sangat ketat sehingga Anda bisa mengeliminasi 2–3 opsi secara mekanis.',
      whatExaminersTest:
        'Ketelitian melacak marji’ (kata benda rujukan) terdekat sebelum dhamir yang cocok secara gender, bilangan, dan logika makna kalimat.',
      corePoints: [
        {
          heading: '1. Kunci Kecocokan Gender & Bilangan (المُطَابَقَة)',
          detail:
            'Dhamir ـهُ (hu) hanya kembali ke isim mudzakkar mufrad; ـهَا (ha) kembali ke isim mu’annats mufrad ATAU jamak taksir benda tak berakal (جَمْعُ غَيْرِ العَاقِلِ)!',
        },
        {
          heading: '2. Aturan Emas Jamak Tak Berakal = Mu’annats Mufrad',
          detail:
            'Kata seperti الكُتُب (buku-buku), المَدَارِس (sekolah-sekolah), atau الدِّرَاسَات (studi-studi) dirujuk dengan دَمِير ـهَا atau تِلْكَ / هٰذِهِ — ini jebakan paling populer di TOAFL.',
        },
        {
          heading: '3. Uji Substitusi Langsung ke Kalimat',
          detail:
            'Ganti dhamir dengan kandidat kata benda dari opsi, lalu baca ulang klausa tersebut: apakah maknanya logis?',
        },
      ],
      formulasOrTemplates: [
        'ـهُ / هُوَ → Isim Mudzakkar Mufrad terdekat sebelumnya',
        'ـهَا / هِيَ → Isim Mu’annats Mufrad ATAU Jamak Tak Berakal (مثل: الكُتُب، المُشْكِلَات)',
        'ـهُمْ / هُمْ → Jamak Mudzakkar Berakal (مثل: العُلَمَاء، الطُّلَّاب)',
      ],
      signalWords: [
        { term: 'يَعُودُ الضَّمِيرُ فِي كَلِمَةِ (...)', meaning: 'Kata ganti pada kata (...) merujuk kepada...' },
        { term: 'المَقْصُودُ بِكَلِمَةِ (...)', meaning: 'Yang dimaksud dengan kata (...) adalah...' },
        { term: 'وَفْقًا لِلنَّصِّ', meaning: 'Berdasarkan teks (detail eksplisit)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Melacak Dhamir ـهَا pada Jamak Tak Berakal',
      stimulusText:
        'اهْتَمَّ العُلَمَاءُ المُسْلِمُونَ بِجَمْعِ المَخْطُوطَاتِ الطِّبِّيَّةِ، وَقَامُوا بِتَرْجَمَتِهَا وَشَرْحِهَا بِدِقَّةٍ عَالِيَةٍ لِيَسْتَفِيدَ مِنْهَا الأَطِبَّاءُ فِي عَصْرِهِمْ.',
      stimulusTranslationId:
        'Para ilmuwan Muslim menaruh perhatian besar pada pengumpulan manuskrip-manuskrip kedokteran, lalu mereka menerjemahkannya dan menjelaskannya dengan ketelitian tinggi agar para dokter di masa mereka dapat mengambil manfaat darinya.',
      questionPrompt: 'إِلَى مَاذَا يَعُودُ الضَّمِيرُ (هَا) فِي كَلِمَةِ «بِتَرْجَمَتِهَا»؟',
      choices: [
        'أ) العُلَمَاءُ المُسْلِمُونَ',
        'ب) المَخْطُوطَاتِ الطِّبِّيَّةِ',
        'ج) الأَطِبَّاءُ',
        'د) عَصْرِهِمْ',
      ],
      correctAnswerLabel: 'ب) المَخْطُوطَاتِ الطِّبِّيَّةِ',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Identifikasi Bentuk Dhamir',
          detail:
            'Dhamir yang ditanyakan adalah ـهَا (mu’annats mufrad / jamak tak berakal).',
        },
        {
          stepTitle: 'Langkah 2 — Eliminasi Berdasarkan Gender & Bilangan',
          detail:
            'العُلَمَاء dan الأَطِبَّاء adalah jamak berakal (harusnya ـهُمْ). عَصْر adalah mudzakkar mufrad dan muncul setelah dhamir (bukan sebelumnya).',
        },
        {
          stepTitle: 'Langkah 3 — Uji Substitusi Makna',
          detail:
            'المَخْطُوطَاتِ الطِّبِّيَّةِ adalah jamak mu’annats tak berakal, sehingga tepat dirujuk oleh ـهَا: "menerjemahkan manuskrip-manuskrip kedokteran tersebut".',
        },
      ],
      distractorAnalysis: [
        'Opsi أ dan ج salah secara nahwu karena jamak berakal wajib memakai ـهُمْ.',
        'Opsi د salah karena muncul di akhir kalimat (setelah dhamir) dan berjenis mudzakkar.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Tandai gender & jumlah dhamir dulu sebelum melihat teks—ini langsung membuang setengah pilihan dalam 5 detik.',
        'Ingat bahwa rujukan dhamir 95% berada SEBELUM dhamir tersebut (di kalimat yang sama atau satu kalimat sebelumnya).',
      ],
      commonTraps: [
        'Mengira ـهَا tidak bisa merujuk ke kata jamak padahal kata jamak tersebut benda tak berakal (غير العاقل).',
        'Memilih kata benda yang paling dekat secara jarak tanpa mengecek kecocokan makna ketika disubstitusi.',
      ],
      comprehensionCheck: [
        {
          id: 'ar-read-ref-chk-1',
          question: 'Kata "المُؤَسَّسَاتُ التَّعْلِيمِيَّةُ" (lembaga-lembaga pendidikan) jika dirujuk dengan dhamir muttashil menggunakan bentuk...',
          choices: ['ـهُ', 'ـهَا', 'ـهُمْ', 'ـهُمَا'],
          correctIndex: 1,
          explanation: 'Karena merupakan jamak tak berakal (غير العاقل), rujukannya menggunakan mu’annats mufrad (ـهَا / هِيَ).',
        },
        {
          id: 'ar-read-ref-chk-2',
          question: 'Langkah verifikasi akhir terpenting setelah menemukan kandidat rujukan dhamir yang cocok gender-nya adalah...',
          choices: [
            'Menghitung jumlah hurufnya',
            'Mensubstitusikan kata benda itu ke posisi dhamir dan mengecek kelogisan maknanya',
            'Memilih kata yang terletak di paling akhir paragraf',
            'Mencari sinonimnya di kamus',
          ],
          correctIndex: 1,
          explanation: 'Substitusi langsung memastikan kalimat tetap logis secara makna apabila ada lebih dari satu isim dengan gender sama.',
        },
      ],
    },
    practice: {
      instructions: 'Selesaikan 3 soal pelacakan rujukan dhamir dan detail eksplisit TOAFL berikut.',
      drillVariantId: 'toafl',
      drillSectionId: 'reading',
      questions: [
        {
          id: 'ar-read-ref-q1',
          stimulusText:
            'أَصْدَرَتِ الجَامِعَةُ لَائِحَةً جَدِيدَةً لِتَنْظِيمِ البَحْثِ العِلْمِيِّ، وَطَلَبَتْ مِنَ الطُّلَّابِ الالْتِزَامَ بِهَا قَبْلَ تَسْلِيمِ رَسَائِلِهِمْ.',
          prompt: 'إِلَى مَاذَا يَعُودُ الضَّمِيرُ (هَا) فِي كَلِمَةِ «بِهَا»؟',
          choices: [
            'أ) الجَامِعَةُ',
            'ب) لَائِحَةً جَدِيدَةً',
            'ج) البَحْثِ العِلْمِيِّ',
            'د) الطُّلَّابِ',
          ],
          correctIndex: 1,
          explanationId:
            'Para mahasiswa diminta mematuhi "peraturan baru" (لَائِحَةً جَدِيدَةً — mu’annats mufrad), bukan mematuhi kampus secara harfiah. Substitusi: الالتزام باللائحة الجديدة.',
        },
        {
          id: 'ar-read-ref-q2',
          stimulusText:
            'يَتَمَيَّزُ المُؤَلِّفُ بِأُسْلُوبٍ وَاضِحٍ فِي كِتَابِهِ الأَخِيرِ، مِمَّا جَعَلَ القُرَّاءَ يُقْبِلُونَ عَلَى اقْتِنَائِهِ بِكَثْرَةٍ.',
          prompt: 'الضَّمِيرُ (هُ) فِي كَلِمَةِ «اقْتِنَائِهِ» يَعُودُ إِلَى...',
          choices: [
            'أ) المُؤَلِّفُ',
            'ب) أُسْلُوبٍ وَاضِحٍ',
            'ج) كِتَابِهِ الأَخِيرِ',
            'د) القُرَّاءَ',
          ],
          correctIndex: 2,
          explanationId:
            'Kata اقْتِنَاء berarti memiliki/membeli (koleksi buku). Yang dibeli/dimiliki pembaca adalah bukunya yang terbaru (كِتَابِهِ الأَخِيرِ).',
        },
        {
          id: 'ar-read-ref-q3',
          stimulusText:
            'تُعْقَدُ النَّدْوَةُ الثَّقَافِيَّةُ السَّنَوِيَّةُ فِي قَاعَةِ المُؤْتَمَرَاتِ يَوْمَ الخَمِيسِ، وَيُشْتَرَطُ التَّسْجِيلُ المُسْبَقُ عَبْرَ المَوْقِعِ الرَّسْمِيِّ لِجَمِيعِ المُشَارِكِينَ مَا عَدَا أَعْضَاءَ هَيْئَةِ التَّدْرِيسِ.',
          prompt: 'وَفْقًا لِلنَّصِّ، مَنْ لَا يَحْتَاجُ إِلَى التَّسْجِيلِ المُسْبَقِ؟',
          choices: [
            'أ) جَمِيعُ الطُّلَّابِ الجُدُدِ',
            'ب) أَعْضَاءُ هَيْئَةِ التَّدْرِيسِ',
            'ج) الزُّوَّارُ مِنْ خَارِجِ الجَامِعَةِ',
            'د) جَمِيعُ المُشَارِكِينَ دُونَ اسْتِثْنَاءٍ',
          ],
          correctIndex: 1,
          explanationId:
            'Frasa pengecualian "مَا عَدَا أَعْضَاءَ هَيْئَةِ التَّدْرِيسِ" (kecuali para dosen/staf pengajar) menunjukkan merekalah yang tidak diwajibkan mendaftar lebih dahulu.',
        },
      ],
    },
  },

  // =========================================================================
  // LISTENING (Fahm al-Masmu' — TOAFL)
  // =========================================================================
  {
    id: 'ar-listening-short-dialogue',
    language: 'ar',
    skill: 'listening',
    examTags: ['toafl'],
    order: 1,
    code: 'IST-01',
    title: 'Dialog Pendek & Makna Tersirat (الحِوَارُ القَصِيرُ)',
    subtitle: 'Menangkap jawaban tersirat dari pembicara kedua, ungkapan kesopanan Arab, dan sinonim Fusha dalam Fahm al-Masmu’ Bagian A.',
    estimatedMinutes: 14,
    targetSecPerItem: 25,
    passMinPct: 75,
    concept: {
      overview:
        'Bagian A Fahm al-Masmu’ TOAFL menyajikan 30 dialog sangat singkat (2 giliran bicara + 1 pertanyaan) yang diputar satu kali saja. Fokus utama hampir selalu berada pada ucapan pembicara kedua dan parafrasanya dalam bahasa Arab Fusha baku.',
      whatExaminersTest:
        'Kemampuan memahami respons tidak langsung (penolakan halus, saran, penyebab batalnya rencana) serta membedakan kata-kata Arab yang mirip bunyinya (جِنَاس صَوْتِي).',
      corePoints: [
        {
          heading: '1. Pusatkan Fokus pada Pembicara Kedua',
          detail:
            'Pembicara pertama memberi konteks/pertanyaan, sementara kunci jawaban hampir selalu ada di kalimat pembicara kedua.',
        },
        {
          heading: '2. Waspadai Kata Penolakan & Pengecualian Halus',
          detail:
            'Ungkapan seperti «يَا لَيْتَ... وَلٰكِنْ» (andainya... tetapi) atau «أَعْتَذِرُ» (saya mohon maaf) menandakan pembicara TIDAK dapat melakukan ajakan.',
        },
        {
          heading: '3. Cari Sinonim Fusha, Bukan Kata yang Sama Persis',
          detail:
            'Jika audio menyebut «تَأَجَّلَ الامْتِحَانُ» (ujian ditunda), jawaban benar sering memakai sinonimnya seperti «لَنْ يُعْقَدَ فِي مَوْعِدِهِ الأَصْلِيِّ».',
        },
      ],
      formulasOrTemplates: [
        'Ajakan + «وَدِدْتُ ذٰلِكَ، وَلٰكِنْ [Alasan]» → Pembicara kedua MENOLAK secara sopan',
        '«لَا بَأْسَ بِـ...» / «فِكْرَةٌ سَدِيدَةٌ» → Pembicara kedua SETUJU',
      ],
      signalWords: [
        { term: 'لِلأَسَفِ / أَعْتَذِرُ', meaning: 'Sayangnya / saya mohon maaf (penolakan halus)' },
        { term: 'عَلَى الرَّحْبِ وَالسَّعَةِ', meaning: 'Dengan senang hati (kesediaan/persetujuan)' },
        { term: 'لَا يُمْكِنُنِي', meaning: 'Saya tidak bisa' },
        { term: 'فِي أَقْرَبِ وَقْتٍ', meaning: 'Dalam waktu dekat / sesegera mungkin' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Audio: Penolakan Halus Mahasiswa di Perpustakaan',
      dialogueLines: [
        {
          speaker: 'الطَّالِبُ',
          role: 'male',
          text: 'هَلْ سَتَحْضُرِينَ مَعَنَا نَدْوَةَ الأَدَبِ العَرَبِيِّ بَعْدَ الظُّهْرِ؟',
          translationId: 'Apakah kamu akan menghadiri seminar sastra Arab bersama kami siang ini?',
        },
        {
          speaker: 'الطَّالِبَةُ',
          role: 'female',
          text: 'وَدِدْتُ الحُضُورَ كَثِيرًا، وَلٰكِنْ لَدَيَّ مَوْعِدٌ مَعَ المُشْرِفِ لِمُنَاقَشَةِ خُطَّةِ البَحْثِ.',
          translationId: 'Saya sangat ingin hadir, tetapi saya ada janji dengan pembimbing untuk mendiskusikan proposal riset.',
        },
        {
          speaker: 'السُّؤَالُ',
          role: 'narrator',
          text: 'مَاذَا يُفْهَمُ مِنْ كَلَامِ الطَّالِبَةِ؟',
          translationId: 'Apa yang dapat dipahami dari ucapan mahasiswi tersebut?',
        },
      ],
      questionPrompt: 'مَاذَا يُفْهَمُ مِنْ كَلَامِ الطَّالِبَةِ؟',
      choices: [
        'أ) سَتَحْضُرُ النَّدْوَةَ مَعَ المُشْرِفِ',
        'ب) لَنْ تَتَمَكَّنَ مِنْ حُضُورِ النَّدْوَةِ بِسَبَبِ ارْتِبَاطٍ عِلْمِيٍّ',
        'ج) لَا تَهْتَمُّ بِالأَدَبِ العَرَبِيِّ إِطْلَاقًا',
        'د) انْتَهَتْ مِنْ مُنَاقَشَةِ خُطَّةِ البَحْثِ صَبَاحًا',
      ],
      correctAnswerLabel: 'ب) لَنْ تَتَمَكَّنَ مِنْ حُضُورِ النَّدْوَةِ بِسَبَبِ ارْتِبَاطٍ عِلْمِيٍّ',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Struktur "وَدِدْتُ ... وَلٰكِنْ ..."',
          detail:
            'Ungkapan "وَدِدْتُ الحُضُورَ" (saya sangat ingin hadir) diikuti "وَلٰكِنْ" (tetapi) adalah pola baku penolakan sopan dalam Arab Fusha.',
        },
        {
          stepTitle: 'Langkah 2 — Catat Alasan Intinya',
          detail:
            'Alasannya adalah "لَدَيَّ مَوْعِدٌ مَعَ المُشْرِفِ لِمُنَاقَشَةِ خُطَّةِ البَحْثِ" = agenda akademik (ارْتِبَاط عِلْمِيّ) dengan dosen pembimbing.',
        },
        {
          stepTitle: 'Langkah 3 — Cocokkan Parafrasa',
          detail:
            'Opsi ب memparafrasakan secara persis: tidak dapat hadir karena urusan akademik.',
        },
      ],
      distractorAnalysis: [
        'Opsi أ salah: ia tidak pergi ke seminar bersama pembimbing, melainkan bertemu pembimbing sebagai pengganti hadir seminar.',
        'Opsi ج salah: ia justru berkata sangat ingin hadir (وَدِدْتُ الحُضُورَ كَثِيرًا).',
        'Opsi د salah: pertemuan belum selesai, justru baru akan berlangsung siang itu.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Baca keempat pilihan jawaban secara sekilas dalam jeda 5 detik sebelum dialog dimulai agar tahu topik yang akan dibicarakan.',
        'Jangan menengok lagi ke soal sebelumnya jika sudah lewat—audio TOAFL tidak pernah berhenti menunggu.',
      ],
      commonTraps: [
        'Tertipu opsi yang mengulang kata dari audio (mis. المُشْرِف dan النَّدْوَة) tetapi membalik hubungannya.',
        'Salah dengar perbedaan kata mirip seperti سَفَر (perjalanan) vs صِفْر (nol), atau قَلْب (hati) vs كَلْب (anjing).',
      ],
      comprehensionCheck: [
        {
          id: 'ar-list-sd-chk-1',
          question: 'Jika pembicara kedua berkata «يَا لَيْتَنِي أَسْتَطِيعُ، وَلٰكِنَّ القِطَارَ فَاتَنِي», apa makna tersiratnya?',
          choices: [
            'Ia sangat senang naik kereta',
            'Ia tidak bisa datang/melakukannya karena ketinggalan kereta',
            'Ia meminta temannya membelikan tiket',
            'Keretanya datang terlalu awal satu jam',
          ],
          correctIndex: 1,
          explanation: '«يَا لَيْتَنِي أَسْتَطِيعُ، وَلٰكِنْ...» berarti "andainya saya bisa, tetapi..." — menandakan ketidakmampuan hadir.',
        },
        {
          id: 'ar-list-sd-chk-2',
          question: 'Pada Fahm al-Masmu’ Bagian A, ucapan pembicara manakah yang paling sering menyimpan kunci jawaban?',
          choices: [
            'Pembicara pertama saja',
            'Pembicara kedua (responden)',
            'Narator pembuka nomor soal',
            'Tidak keduanya',
          ],
          correctIndex: 1,
          explanation: 'Pembicara kedua merespons situasi pembicara pertama dan di sanalah inti keputusan, alasan, atau sikap tersirat muncul.',
        },
      ],
    },
    practice: {
      instructions:
        'Putar audio dialog Arab Fusha berikut lalu pilih jawaban terbaik. Transkrip disembunyikan hingga Anda selesai menjawab.',
      drillVariantId: 'toafl',
      drillSectionId: 'listening',
      questions: [
        {
          id: 'ar-list-sd-q1',
          dialogueLines: [
            {
              speaker: 'الطَّالِبُ',
              role: 'male',
              text: 'أَيْنَ أَجِدُ كِتَابَ القَوَاعِدِ الَّذِي طَلَبَهُ الأُسْتَاذُ؟',
            },
            {
              speaker: 'أَمِينَةُ المَكْتَبَةِ',
              role: 'female',
              text: 'لِلأَسَفِ، جَمِيعُ النُّسَخِ مُسْتَعَارَةٌ حَالِيًّا، وَلٰكِنْ يُمْكِنُكَ قِرَاءَةُ النُّسْخَةِ الرَّقْمِيَّةِ عَلَى حَوَاسِيبِ القَاعَةِ.',
            },
          ],
          prompt: 'مَاذَا تَقْتَرِحُ أَمِينَةُ المَكْتَبَةِ عَلَى الطَّالِبِ؟',
          choices: [
            'أ) شِرَاءُ الكِتَابِ مِنَ السُّوقِ الخَارِجِيِّ',
            'ب) الاطِّلَاعُ عَلَى النُّسْخَةِ الإِلِكْتُرُونِيَّةِ فِي المَكْتَبَةِ',
            'ج) الانْتِظَارُ حَتَّى الأُسْبُوعِ القَادِمِ',
            'د) طَلَبُ كِتَابٍ آخَرَ مِنَ الأُسْتَاذِ',
          ],
          correctIndex: 1,
          explanationId:
            'Pustakawati menyarankan membaca versi digital (النُّسْخَةِ الرَّقْمِيَّةِ) di komputer ruang baca, yang diparafrasakan sebagai النُّسْخَةِ الإِلِكْتُرُونِيَّةِ (ب).',
        },
        {
          id: 'ar-list-sd-q2',
          dialogueLines: [
            {
              speaker: 'الطَّالِبَةُ',
              role: 'female',
              text: 'هَلْ نَبْدَأُ مُرَاجَعَةَ دُرُوسِ النَّحْوِ الآنَ أَمْ نَنْتَظِرُ خَالِدًا؟',
            },
            {
              speaker: 'الطَّالِبُ',
              role: 'male',
              text: 'اتَّصَلَ بِي خَالِدٌ قَبْلَ قَلِيلٍ وَأَخْبَرَنِي أَنَّهُ سَيَتَأَخَّرُ نِصْفَ سَاعَةٍ، فَلْنَبْدَأْ دُونَهُ.',
            },
          ],
          prompt: 'مَاذَا سَيَفْعَلُ الطَّالِبَانِ الآنَ؟',
          choices: [
            'أ) سَيَنْتَظِرَانِ خَالِدًا نِصْفَ سَاعَةٍ',
            'ب) سَيَشْرَعَانِ فِي المُذَاكَرَةِ مُبَاشَرَةً',
            'ج) سَيُلْغِيَانِ جَلْسَةَ المُرَاجَعَةِ اليَوْمَ',
            'د) سَيَذْهَبَانِ لِإِحْضَارِ خَالِدٍ',
          ],
          correctIndex: 1,
          explanationId:
            'Frasa «فَلْنَبْدَأْ دُونَهُ» (mari kita mulai tanpanya) sepadan dengan «سَيَشْرَعَانِ فِي المُذَاكَرَةِ مُبَاشَرَةً» (segera mulai belajar, ب).',
        },
        {
          id: 'ar-list-sd-q3',
          dialogueLines: [
            {
              speaker: 'المُوَظَّفُ',
              role: 'male',
              text: 'هَلْ أَكْمَلْتِ تَعْبِئَةَ اسْتِمَارَةِ المِنْحَةِ الدِّرَاسِيَّةِ؟',
            },
            {
              speaker: 'الطَّالِبَةُ',
              role: 'female',
              text: 'نَعَمْ، لَمْ يَبْقَ إِلَّا تَصْدِيقُ كَشْفِ الدَّرَجَاتِ مِنْ شُؤُونِ الطُّلَّابِ.',
            },
          ],
          prompt: 'مَاذَا يَنْقُصُ الطَّالِبَةَ لِإِتْمَامِ طَلَبِ المِنْحَةِ؟',
          choices: [
            'أ) تَعْبِئَةُ الاسْتِمَارَةِ مِنْ جَدِيدٍ',
            'ب) تَوْثِيقُ كَشْفِ الدَّرَجَاتِ الرَّسْمِيِّ',
            'ج) إِحْضَارُ صُورَةٍ شَخْصِيَّةٍ',
            'د) لَا يَنْقُصُهَا شَيْءٌ فَقَدْ سَلَّمَتْ جَمِيعَ الأَوْرَاقِ',
          ],
          correctIndex: 1,
          explanationId:
            '«تَصْدِيقُ كَشْفِ الدَّرَجَاتِ» (pengesahan/legalisir transkrip nilai) bersinonim dengan «تَوْثِيقُ كَشْفِ الدَّرَجَاتِ» (ب).',
        },
      ],
    },
  },
  {
    id: 'ar-listening-lecture',
    language: 'ar',
    skill: 'listening',
    examTags: ['toafl'],
    order: 2,
    code: 'IST-02',
    title: 'Ceramah Akademik & Pengumuman (المُحَاضَرَةُ وَالإِعْلَانُ)',
    subtitle: 'Mencatat poin sebab-akibat, angka, syarat, dan tujuan dari monolog Fusha berdurasi 1–2 menit pada Bagian C Fahm al-Masmu’.',
    estimatedMinutes: 14,
    targetSecPerItem: 30,
    passMinPct: 75,
    concept: {
      overview:
        'Bagian C Fahm al-Masmu’ menyajikan kuliah singkat atau pengumuman kampus yang diikuti 3–5 soal berurutan. Karena audio hanya diputar sekali, teknik memetakan penanda urutan (أَوَّلًا، ثَانِيًا، أَخِيرًا) sangat menentukan skor tinggi.',
      whatExaminersTest:
        'Kemampuan menjaga konsentrasi pada monolog akademik Arab dan menangkap topik utama, alasan/syarat, serta rincian waktu atau perubahan jadwal.',
      corePoints: [
        {
          heading: '1. Kalimat 1–2 Selalu Menjawab Soal Nomor Pertama',
          detail:
            'Pembicara membuka ceramah dengan «سَنَتَحَدَّثُ اليَوْمَ عَنْ...» (hari ini kita akan membahas...). Tangkap topik inti ini segera.',
        },
        {
          heading: '2. Ikuti Penanda Urutan & Syarat',
          detail:
            'Dengarkan kata أَوَّلًا (pertama), ثَانِيًا (kedua), بِسَبَبِ (karena), وَلٰكِنْ (namun), dan يَجِبُ عَلَى (wajib bagi) karena pembuat soal meletakkan jawaban tepat di sana.',
        },
        {
          heading: '3. Jawaban Biasanya Berurutan Mengikuti Alur Audio',
          detail:
            'Soal ke-1 berasal dari awal ceramah, soal ke-2 dari bagian tengah, dan soal terakhir dari bagian penutup.',
        },
      ],
      formulasOrTemplates: [
        'Awal: «سَنَتَنَاوَلُ اليَوْمَ مَوْضُوعَ [Topik Utama]»',
        'Detail Syarat: «يُشْتَرَطُ / يَجِبُ عَلَى المُشَارِكِينَ أَنْ [Syarat] قَبْلَ [Batas Waktu]»',
      ],
      signalWords: [
        { term: 'أَوَّلًا ... وَثَانِيًا ...', meaning: 'Pertama... dan kedua... (poin terstruktur)' },
        { term: 'نَظَرًا لِـ / بِسَبَبِ', meaning: 'Mengingat / disebabkan oleh (sebab)' },
        { term: 'تَمَّ تَعْدِيلُ / نَقْلُ', meaning: 'Telah diubah / dipindahkan (perubahan jadwal/lokasi)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Audio: Pengumuman Perubahan Jadwal Seminar Kampus',
      dialogueLines: [
        {
          speaker: 'المُذِيعُ',
          role: 'narrator',
          text: 'أَيُّهَا الطُّلَّابُ الكِرَامُ، نُعْلِنُ لَكُمْ أَنَّ مُحَاضَرَةَ التَّارِيخِ الإِسْلَامِيِّ المُقَرَّرَةَ غَدًا قَدْ نُقِلَتْ مِنَ القَاعَةِ الكُبْرَى إِلَى قَاعَةِ المَكْتَبَةِ المَرْكَزِيَّةِ نَظَرًا لِأَعْمَالِ الصِّيَانَةِ. كَمَا يُرْجَى مِنَ الجَمِيعِ إِحْضَارُ المُرَاجَعَاتِ المَطْبُوعَةِ قَبْلَ السَّاعَةِ التَّاسِعَةِ صَبَاحًا.',
          translationId:
            'Para mahasiswa yang terhormat, kami umumkan bahwa kuliah Sejarah Islam besok dipindahkan dari Aula Besar ke Ruang Perpustakaan Pusat karena pekerjaan perbaikan. Dimohon pula semua membawa ringkasan cetak sebelum pukul sembilan pagi.',
        },
      ],
      questionPrompt: 'مَا سَبَبُ نَقْلِ مَكَانِ المُحَاضَرَةِ؟',
      choices: [
        'أ) كَثْرَةُ عَدَدِ الطُّلَّابِ المُسَجِّلِينَ',
        'ب) وُجُودُ أَعْمَالِ صِيَانَةٍ فِي القَاعَةِ الكُبْرَى',
        'ج) تَأَخُّرُ الأُسْتَاذِ عَنِ المَوْعِدِ',
        'د) إِغْلَاقُ المَكْتَبَةِ المَرْكَزِيَّةِ',
      ],
      correctAnswerLabel: 'ب) وُجُودُ أَعْمَالِ صِيَانَةٍ فِي القَاعَةِ الكُبْرَى',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Penanda Sebab "نَظَرًا لِـ"',
          detail:
            'Segera setelah frasa perubahan lokasi, terdengar penanda sebab «نَظَرًا لِأَعْمَالِ الصِّيَانَةِ» (karena adanya pekerjaan pemeliharaan/perbaikan).',
        },
        {
          stepTitle: 'Langkah 2 — Bedakan Lokasi Lama vs Lokasi Baru',
          detail:
            'Dipindah DARI (مِنْ) Aula Besar KE (إِلَى) Ruang Perpustakaan Pusat — jangan tertukar jika ditanya lokasi baru.',
        },
        {
          stepTitle: 'Langkah 3 — Cocokkan Opsi Sebab',
          detail: 'Opsi ب menyebutkan tepat: adanya pekerjaan perbaikan di Aula Besar.',
        },
      ],
      distractorAnalysis: [
        'Opsi أ dan ج tidak pernah disebut dalam pengumuman.',
        'Opsi د membalik fakta: Perpustakaan Pusat justru menjadi lokasi baru kuliah, bukan ditutup.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Buat singkatan cepat di pikiran: Dari A → Ke B, Karena C, Pukul D.',
        'Jika soal menanyakan angka jam atau tanggal dalam bahasa Arab (التَّاسِعَة = 9, الخَامِسَ عَشَرَ = 15), ulangi angkanya pelan di pikiran.',
      ],
      commonTraps: [
        'Tertukar antara lokasi lama (مِنْ...) dan lokasi baru (إِلَى...).',
        'Bingung antara bilangan belasan Arab (13–19) seperti ثَلَاثَ عَشْرَةَ (13) dengan puluhan ثَلَاثِينَ (30).',
      ],
      comprehensionCheck: [
        {
          id: 'ar-list-lec-chk-1',
          question: 'Penanda bahasa Arab manakah yang mengisyaratkan SEBAB terjadinya sesuatu dalam ceramah/pengumuman?',
          choices: ['نَظَرًا لِـ / بِسَبَبِ', 'إِلَى جَانِبِ', 'مَعَ ذٰلِكَ', 'فِي النِّهَايَةِ'],
          correctIndex: 0,
          explanation: 'نَظَرًا لِـ (mengingat/karena) dan بِسَبَبِ (disebabkan oleh) adalah penanda sebab utama dalam Fusha akademik.',
        },
        {
          id: 'ar-list-lec-chk-2',
          question: 'Dalam kalimat «تَمَّ نَقْلُ الامْتِحَانِ مِنَ القَاعَةِ أ إِلَى القَاعَةِ ب», di manakah ujian akhirnya dilaksanakan?',
          choices: ['Di Aula أ', 'Di Aula ب', 'Dibatalkan', 'Di kedua aula'],
          correctIndex: 1,
          explanation: 'Huruf jar مِنْ menunjukkan tempat asal (lama), sedangkan إِلَى menunjukkan tempat tujuan (baru).',
        },
      ],
    },
    practice: {
      instructions: 'Dengarkan 3 klip pengumuman & kuliah singkat Arab Fusha lalu jawab setiap soal dengan cermat.',
      drillVariantId: 'toafl',
      drillSectionId: 'listening',
      questions: [
        {
          id: 'ar-list-lec-q1',
          dialogueLines: [
            {
              speaker: 'الأُسْتَاذُ',
              role: 'male',
              text: 'سَنَتَحَدَّثُ اليَوْمَ عَنْ أَهَمِّيَّةِ المَعَاجِمِ العَرَبِيَّةِ القَدِيمَةِ. أَوَّلُ مُعْجَمٍ عَرَبِيٍّ شَامِلٍ هُوَ كِتَابُ العَيْنِ الَّذِي أَلَّفَهُ الخَلِيلُ بْنُ أَحْمَدَ الفَرَاهِيدِيُّ، وَقَدْ رَتَّبَهُ وَفْقًا لِمَخَارِجِ الحُرُوفِ وَلَيْسَ عَلَى التَّرْتِيبِ الأَلِفْبَائِيِّ المَعْرُوفِ اليَوْمَ.',
            },
          ],
          prompt: 'كَيْفَ رَتَّبَ الخَلِيلُ بْنُ أَحْمَدَ كِتَابَ العَيْنِ؟',
          choices: [
            'أ) حَسَبَ التَّرْتِيبِ الأَلِفْبَائِيِّ الحَدِيثِ',
            'ب) حَسَبَ مَخَارِجِ الحُرُوفِ الصَّوْتِيَّةِ',
            'ج) حَسَبَ تَارِيخِ اسْتِخْدَامِ الكَلِمَاتِ',
            'د) حَسَبَ طُولِ الكَلِمَةِ مِنْ ثَلَاثَةِ أَحْرُفٍ',
          ],
          correctIndex: 1,
          explanationId:
            'Dosen menjelaskan: «رَتَّبَهُ وَفْقًا لِمَخَارِجِ الحُرُوفِ» (disusun berdasarkan tempat keluarnya bunyi huruf / makharijul huruf), yakni opsi ب.',
        },
        {
          id: 'ar-list-lec-q2',
          dialogueLines: [
            {
              speaker: 'المُذِيعَةُ',
              role: 'female',
              text: 'تُعْلِنُ إِدَارَةُ المَكْتَبَةِ أَنَّ سَاعَاتِ العَمَلِ خِلَالَ أُسْبُوعِ الامْتِحَانَاتِ سَتُمَدَّدُ حَتَّى السَّاعَةِ العَاشِرَةِ مَسَاءً، وَلٰكِنَّ خِدْمَةَ الإِعَارَةِ الخَارِجِيَّةِ تَتَوَقَّفُ فِي السَّاعَةِ السَّابِعَةِ مَسَاءً.',
            },
          ],
          prompt: 'مَتَى تَنْتَهِي خِدْمَةُ اسْتِعَارَةِ الكُتُبِ لِلخَارِجِ خِلَالَ أُسْبُوعِ الامْتِحَانَاتِ؟',
          choices: [
            'أ) السَّاعَةَ العَاشِرَةَ مَسَاءً',
            'ب) السَّاعَةَ السَّابِعَةَ مَسَاءً',
            'ج) السَّاعَةَ السَّابِعَةَ صَبَاحًا',
            'د) لَا تَتَوَفَّرُ خِدْمَةُ الإِعَارَةِ أَبَدًا',
          ],
          correctIndex: 1,
          explanationId:
            'Perpustakaan memang buka sampai pukul 10 malam, tetapi layanan peminjaman keluar (الإعارة الخارجية) tutup pukul 7 malam (السَّابِعَة مَسَاءً, ب).',
        },
        {
          id: 'ar-list-lec-q3',
          dialogueLines: [
            {
              speaker: 'المُحَاضِرُ',
              role: 'male',
              text: 'يَحْتَاجُ تَعَلُّمُ أَيِّ لُغَةٍ أَجْنَبِيَّةٍ إِلَى المُمَارَسَةِ اليَوْمِيَّةِ. فَقَدْ أَثْبَتَتِ الدِّرَاسَاتُ أَنَّ الدِّرَاسَةَ لِمُدَّةِ ثَلَاثِينَ دَقِيقَةً كُلَّ يَوْمٍ أَكْثَرُ فَعَالِيَّةً مِنْ دِرَاسَةِ أَرْبَعِ سَاعَاتٍ فِي يَوْمٍ وَاحِدٍ فَقَطْ فِي الأُسْبُوعِ.',
            },
          ],
          prompt: 'مَا النَّتِيجَةُ الَّتِي أَثْبَتَتْهَا الدِّرَاسَاتُ فِي المَقْطَعِ؟',
          choices: [
            'أ) الدِّرَاسَةُ المُتَقَطِّعَةُ اليَوْمِيَّةُ أَفْضَلُ مِنَ التَّكْدِيسِ فِي يَوْمٍ وَاحِدٍ',
            'ب) يَجِبُ دِرَاسَةُ أَرْبَعِ سَاعَاتٍ يَوْمِيًّا لِإِتْقَانِ اللُّغَةِ',
            'ج) تَعَلُّمُ اللُّغَاتِ الأَجْنَبِيَّةِ لَا يَحْتَاجُ إِلَى مُمَارَسَةٍ',
            'د) ثَلَاثُونَ دَقِيقَةً أُسْبُوعِيًّا كَافِيَةٌ تَمَامًا',
          ],
          correctIndex: 0,
          explanationId:
            'Studi membuktikan belajar rutin 30 menit tiap hari jauh lebih efektif dibanding menumpuk 4 jam dalam satu hari seminggu (أ).',
        },
      ],
    },
  },

  // =========================================================================
  // GRAMMAR (Tarakib wa Ta'birat — Nahwu & Sharaf TOAFL)
  // =========================================================================
  {
    id: 'ar-grammar-ikmal',
    language: 'ar',
    skill: 'grammar',
    examTags: ['toafl'],
    order: 1,
    code: 'TRK-01',
    title: 'Ikmal al-Jumlah: Nawasikh (كان & إنّ) dan I’rab Dasar',
    subtitle: 'Menguasai rumus i’rab mubtada’-khabar, kana wa akhwatuha, inna wa akhwatuha, serta kecocokan fi’il-fa’il untuk Bagian A Tarakib.',
    estimatedMinutes: 15,
    targetSecPerItem: 38,
    passMinPct: 75,
    concept: {
      overview:
        'Bagian A Tarakib wa Ta’birat TOAFL (15 soal) meminta Anda melengkapi bagian rumpang dalam kalimat Arab Fusha. Lebih dari 60% soalnya menguji amil nawasikh (إِنَّ وَأَخَوَاتُهَا dan كَانَ وَأَخَوَاتُهَا), tanda i’rab mutsanna/jamak mudzakkar salim (ـون / ـين), serta fi’il mudhari’ manshub/majzum.',
      whatExaminersTest:
        'Ketepatan menentukan posisi jabatan kata (marfu’, manshub, atau majrur) dan mencocokkan bentuk kata (huruf akhir ـون vs ـين, ـان vs ـين, atau harakat akhir).',
      corePoints: [
        {
          heading: '1. Rumus Berlawanan كَانَ vs إِنَّ',
          detail:
            'كَانَ وَأَخَوَاتُهَا (أَصْبَحَ، لَيْسَ، ظَلَّ، مَا زَالَ) → MERAF’KAN isimnya, MENASHABKAN khabarnya. Sebaliknya, إِنَّ وَأَخَوَاتُهَا (أَنَّ، لٰكِنَّ، لَعَلَّ، كَأَنَّ) → MENASHABKAN isimnya, MERAF’KAN khabarnya!',
        },
        {
          heading: '2. Jamak Mudzakkar Salim & Mutsanna Jadi Indikator Paling Jelas',
          detail:
            'Pada teks gundul tanpa harakat, pembuat soal menyukai Jamak Mudzakkar Salim karena hurufnya berubah terlihat mata: رَفْع = ـُونَ (المُعَلِّمُونَ), نَصْب/جَرّ = ـِينَ (المُعَلِّمِينَ).',
        },
        {
          heading: '3. Huruf Nashab & Jazm pada Fi’il Mudhari’',
          detail:
            'Setelah أَنْ، لَنْ، كَيْ، لِـ (ta’lil) → fi’il mudhari’ manshub (buang ن pada af’alul khamsah: يَدْرُسُوا). Setelah لَمْ، لَا النَّاهِيَة → majzum (buang ن atau huruf illat: لَمْ يَسْعَ).',
        },
      ],
      formulasOrTemplates: [
        'كَانَ / أَصْبَحَ / لَيْسَ + [Isim Marfu’ (ـون / ـان / ـُ)] + [Khabar Manshub (ـين / ـينِ / ـً)]',
        'إِنَّ / أَنَّ / لَعَلَّ + [Isim Manshub (ـين / ـً)] + [Khabar Marfu’ (ـون / ـٌ)]',
        'أَنْ / لَنْ / لَمْ + يَفْعَلُوا (tanpa نُ untuk jamak!)',
      ],
      signalWords: [
        { term: 'إِنَّ / أَنَّ / لَعَلَّ / لٰكِنَّ', meaning: 'Menashabkan isim, meraf’kan khabar' },
        { term: 'كَانَ / أَصْبَحَ / لَيْسَ / مَا زَالَ', meaning: 'Meraf’kan isim, menashabkan khabar' },
        { term: 'أَنْ / لَنْ / كَيْ', meaning: 'Menashabkan fi’il mudhari’' },
        { term: 'لَمْ / لَمَّا', meaning: 'Menjazmkan fi’il mudhari’' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Memilih Bentuk Isim & Khabar Setelah إِنَّ',
      stimulusText: 'إِنَّ ________ مُجْتَهِدُونَ فِي إِعْدَادِ أَبْحَاثِهِمْ.',
      stimulusTranslationId: 'Sesungguhnya (para peneliti) itu bersungguh-sungguh dalam menyusun riset mereka.',
      questionPrompt: 'اخْتَرِ الكَلِمَةَ الصَّحِيحَةَ لِإِكْمَالِ الجُمْلَةِ:',
      choices: [
        'أ) البَاحِثُونَ',
        'ب) البَاحِثِينَ',
        'ج) البَاحِثَانِ',
        'د) بَاحِثٌ',
      ],
      correctAnswerLabel: 'ب) البَاحِثِينَ',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Identifikasi Amil di Awal Kalimat',
          detail:
            'Kalimat diawali huruf «إِنَّ» yang berfungsi menashabkan isimnya (تَنْصِبُ الاسْمَ وَتَرْفَعُ الخَبَرَ).',
        },
        {
          stepTitle: 'Langkah 2 — Cek Bilangan dari Khabarnya',
          detail:
            'Khabarnya adalah «مُجْتَهِدُونَ» (jamak mudzakkar marfu’), sehingga isim yang dicari harus jamak mudzakkar juga — otomatis eliminasi ج (mutsanna) dan د (mufrad).',
        },
        {
          stepTitle: 'Langkah 3 — Tentukan Tanda Nashab Jamak Mudzakkar',
          detail:
            'Jamak mudzakkar salim saat manshub memakai ya’ + nun (ـِينَ), sehingga jawaban yang tepat adalah البَاحِثِينَ (ب).',
        },
      ],
      distractorAnalysis: [
        'Opsi أ (البَاحِثُونَ) salah: bentuk marfu’, cocok untuk mubtada’ biasa atau isim كَانَ, bukan isim إِنَّ.',
        'Opsi ج dan د salah: tidak cocok bilangannya dengan khabar jamak «مُجْتَهِدُونَ».',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Selalu lihat kata TEPAT SEBELUM dan TEPAT SESUDAH bagian rumpang untuk membaca amil dan kecocokan jumlah/gender.',
        'Jika opsi berisi pasangan ـون vs ـين, soal tersebut 100% menguji status Marfu’ vs Manshub/Majrur!',
      ],
      commonTraps: [
        'Tertukar antara aturan كَانَ dan إِنَّ saat terburu-buru.',
        'Lupa bahwa pada khabar muqaddam (mis. إِنَّ فِي الجَامِعَةِ طُلَّابًا), isim إِنَّ bisa mundur ke belakang sehingga tetap manshub!',
      ],
      comprehensionCheck: [
        {
          id: 'ar-gram-ikm-chk-1',
          question: 'Bagaimana hukum i’rab Isim dan Khabar setelah kata «أَصْبَحَ» (saudara كَانَ)?',
          choices: [
            'Isim manshub, khabar marfu’',
            'Isim marfu’, khabar manshub',
            'Keduanya majrur',
            'Keduanya manshub',
          ],
          correctIndex: 1,
          explanation: 'أَصْبَحَ termasuk saudara كَانَ: meraf’kan isim (المبتدأ) dan menashabkan khabar.',
        },
        {
          id: 'ar-gram-ikm-chk-2',
          question: 'Manakah bentuk fi’il mudhari’ yang benar setelah huruf لَمْ pada kalimat «الطُّلَّابُ لَمْ _____»?',
          choices: ['يَحْضُرُونَ', 'يَحْضُرُوا', 'يَحْضُرَانِ', 'حَضَرُوا'],
          correctIndex: 1,
          explanation: 'لَمْ menjazmkan fi’il mudhari’. Untuk af’alul khamsah (يحضُرون), tanda jazmnya adalah membuang huruf nun → يَحْضُرُوا.',
        },
      ],
    },
    practice: {
      instructions: 'Lengkapi 4 kalimat Tarakib TOAFL berikut dengan menerapkan kaidah Nawasikh dan I’rab.',
      drillVariantId: 'toafl',
      drillSectionId: 'structure',
      questions: [
        {
          id: 'ar-gram-ikm-q1',
          stimulusText: 'أَصْبَحَ المُهَنْدِسُونَ ________ فِي مَشْرُوعِ الطَّاقَةِ المُتَجَدِّدَةِ.',
          prompt: 'الكَلِمَةُ الصَّحِيحَةُ لِمَلْءِ الفَرَاغِ هِيَ:',
          choices: ['أ) مُتَخَصِّصُونَ', 'ب) مُتَخَصِّصِينَ', 'ج) مُتَخَصِّصٌ', 'د) مُتَخَصِّصَانِ'],
          correctIndex: 1,
          explanationId:
            'المُهَنْدِسُونَ adalah isim أَصْبَحَ (marfu’), maka bagian rumpang adalah khabar أَصْبَحَ yang wajib manshub jamak → مُتَخَصِّصِينَ (ب).',
        },
        {
          id: 'ar-gram-ikm-q2',
          stimulusText: 'يَجِبُ عَلَى البَاحِثِينَ أَنْ ________ المَصَادِرَ العِلْمِيَّةَ بِدِقَّةٍ.',
          prompt: 'اخْتَرِ الفِعْلَ الصَّحِيحَ:',
          choices: ['أ) يَتَحَقَّقُونَ', 'ب) يَتَحَقَّقُوا', 'ج) تَحَقَّقُوا', 'د) يَتَحَقَّقُ'],
          correctIndex: 1,
          explanationId:
            'Setelah huruf nashab أَنْ, fi’il mudhari’ jamak mudzakkar wajib dibuang nun-nya (حذف النون) → يَتَحَقَّقُوا (ب).',
        },
        {
          id: 'ar-gram-ikm-q3',
          stimulusText: 'لَعَلَّ فِي هٰذَا الكِتَابِ ________ نَافِعَةً لِطُلَّابِ اللُّغَةِ العَرَبِيَّةِ.',
          prompt: 'اخْتَرِ الكَلِمَةَ الصَّحِيحَةَ:',
          choices: ['أ) فَوَائِدَ', 'ب) فَوَائِدُ', 'ج) فَوَائِدٍ', 'د) فَائِدَةٌ'],
          correctIndex: 0,
          explanationId:
            '«فِي هٰذَا الكِتَابِ» adalah khabar muqaddam bagi لَعَلَّ, sehingga rumpang adalah isim لَعَلَّ mu’akhkhar yang wajib manshub. «فَوَائِدَ» adalah mamnu’ minash-sharf (fathah tanpa tanwin, أ).',
        },
        {
          id: 'ar-gram-ikm-q4',
          stimulusText: 'لَمْ ________ الطَّالِبُ إِلَى النَّتِيجَةِ المَطْلُوبَةِ بِسَبَبِ التَّسَرُّعِ.',
          prompt: 'اخْتَرِ الفِعْلَ الصَّحِيحَ:',
          choices: ['أ) يَصِلُ', 'ب) يَصِلْ', 'ج) يَصِلَ', 'د) وَصَلَ'],
          correctIndex: 1,
          explanationId:
            'لَمْ adalah huruf jazm untuk fi’il mudhari’ shahih akhir, maka tanda jazmnya adalah sukun → يَصِلْ (ب).',
        },
      ],
    },
  },
  {
    id: 'ar-grammar-error-analysis',
    language: 'ar',
    skill: 'grammar',
    examTags: ['toafl'],
    order: 2,
    code: 'TRK-02',
    title: 'Tahlil al-Khatha’: Deteksi Kesalahan Nahwu & Adad-Ma’dud',
    subtitle: 'Menemukan satu bagian bergaris bawah yang salah dalam kalimat Arab Fusha (Bagian B Tarakib: 25 soal) lewat checklist 5 jebakan utama.',
    estimatedMinutes: 15,
    targetSecPerItem: 38,
    passMinPct: 75,
    concept: {
      overview:
        'Bagian B Tarakib TOAFL (25 soal) setara dengan Written Expression TOEFL: satu kalimat memiliki 4 segmen bergaris bawah (أ، ب، ج، د) dan tepat SATU segmen melanggar kaidah Nahwu/Sharaf.',
      whatExaminersTest:
        'Ketelitian memeriksa 5 sumber kesalahan paling sering di TOAFL: (1) Idhafah & tanwin/nun yang tak terbuang, (2) Na’at-Man’ut, (3) Adad-Ma’dud (bilangan 3–10 & 11–99), (4) Fi’il di awal kalimat tidak boleh dijamakkan, (5) Asma’ul Khamsah (أبو/أبا/أبي).',
      corePoints: [
        {
          heading: '1. Hukum Fi’il di Awal Kalimat (Jumlah Fi’liyyah)',
          detail:
            'Jika fi’il mendahului fa’il zhahir yang jamak, fi’il HARUS tetap MUFRAD: «حَضَرَ الطُّلَّابُ» (BENAR), bukan «حَضَرُوا الطُّلَّابُ» (SALAH)!',
        },
        {
          heading: '2. Hukum Idhafah (Mudhaf Tanpa ال dan Tanpa Tanwin/Nun)',
          detail:
            'Mudhaf tidak boleh memakai ال dan tidak boleh memakai nun mutsanna/jamak: «مُدَرِّسُو المَدْرَسَةِ» (BENAR), bukan «مُدَرِّسُونَ المَدْرَسَةِ» atau «المُدَرِّسُو المَدْرَسَةِ» (SALAH).',
        },
        {
          heading: '3. Hukum Adad-Ma’dud 3–10 (Mukhalafah / Berlawanan Gender)',
          detail:
            'Bilangan 3–10 BERLAWANAN gender dengan mufrad benda yang dihitungnya, dan bendanya wajib JAMAK MAJRUR: «ثَلَاثَةُ كُتُبٍ» (كِتَاب mudzakkar → ثَلَاثَة mu’annats), «خَمْسُ مَجَلَّاتٍ» (مَجَلَّة mu’annats → خَمْس mudzakkar).',
        },
      ],
      formulasOrTemplates: [
        'Fi’il + Fa’il Jamak = Fi’il tetap Mufrad (ذَهَبَ الطُّلَّابُ / ذَهَبَتِ الطَّالِبَاتُ)',
        'Mudhaf (tanpa ال, tanpa نُ) + Mudhaf Ilaih (Majrur): مُعَلِّمُو اللُّغَةِ / كِتَابَا الطَّالِبِ',
        'Bilangan 3–10: Gender Adad ≠ Gender Mufrad Ma’dud + Ma’dud Jamak Majrur',
      ],
      signalWords: [
        { term: 'مَا الجُزْءُ الخَاطِئُ نَحْوِيًّا؟', meaning: 'Bagian mana yang salah secara gramatikal?' },
        { term: 'أَبُو / أَبَا / أَبِي (الأسماء الخمسة)', meaning: 'Marfu’ dengan و، Manshub dengan ا، Majrur dengan ي' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Menemukan Kesalahan Fi’il di Awal Kalimat & Idhafah',
      stimulusText:
        '[أ] شَارَكُوا [ب] طُلَّابُ الجَامِعَةِ [ج] فِي المُسَابَقَةِ الدَّوْلِيَّةِ [د] بِحَمَاسٍ كَبِيرٍ.',
      stimulusTranslationId:
        'Para mahasiswa universitas berpartisipasi dalam kompetisi internasional dengan semangat besar.',
      questionPrompt: 'حَدِّدِ الجُزْءَ الَّذِي يَحْتَوِي عَلَى خَطَأٍ نَحْوِيٍّ:',
      choices: [
        'أ) شَارَكُوا',
        'ب) طُلَّابُ الجَامِعَةِ',
        'ج) فِي المُسَابَقَةِ الدَّوْلِيَّةِ',
        'د) بِحَمَاسٍ كَبِيرٍ',
      ],
      correctAnswerLabel: 'أ) شَارَكُوا',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Periksa Fi’il di Awal Kalimat',
          detail:
            'Kalimat ini adalah jumlah fi’liyyah dengan fa’il zhahir «طُلَّابُ الجَامِعَةِ» setelah fi’il. Ketika fi’il datang sebelum fa’il zhahir, ia WAJIB berbentuk mufrad («شَارَكَ»), tidak boleh memakai wawu jamak «شَارَكُوا».',
        },
        {
          stepTitle: 'Langkah 2 — Verifikasi Segmen Lain',
          detail:
            'ب (طُلَّابُ الجَامِعَةِ) = idhafah marfu’ benar; ج (فِي المُسَابَقَةِ الدَّوْلِيَّةِ) = jar-majrur + na’at mu’annats cocok; د (بِحَمَاسٍ كَبِيرٍ) = jar-majrur + na’at mudzakkar cocok.',
        },
        {
          stepTitle: 'Langkah 3 — Kesimpulan',
          detail: 'Kesalahan tunggal ada pada [أ] شَارَكُوا → seharusnya شَارَكَ.',
        },
      ],
      distractorAnalysis: [
        'Segmen ب benar: mudhaf (طلابُ) tanpa ال dan mudhaf ilaih (الجامعةِ) majrur.',
        'Segmen ج dan د benar: kesesuaian na’at-man’ut dari segi gender, ma’rifah/nakirah, dan i’rab majrur sudah tepat.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Jalankan checklist 4 detik: Cek Fi’il Awal → Cek Idhafah (nun/ال) → Cek Na’at-Man’ut → Cek Adad-Ma’dud.',
        'Jika melihat angka 3–10 atau Asma’ul Khamsah (أخو/ذو) digarisbawahi, langsung periksa segmen itu pertama kali!',
      ],
      commonTraps: [
        'Mengira «حَضَرُوا الطُّلَّابُ» benar karena diterjemahkan secara harfiah dari bahasa Indonesia/Inggris.',
        'Menentukan gender bilangan 3–10 dari bentuk JAMAK ma’dud, padahal aturannya melihat bentuk MUFRAD-nya (mis. أَيَّام mufradnya يَوْم [mudzakkar] → ثَلَاثَةُ أَيَّامٍ).',
      ],
      comprehensionCheck: [
        {
          id: 'ar-gram-err-chk-1',
          question: 'Manakah penulisan idhafah yang BENAR secara kaidah Nahwu?',
          choices: [
            'مُعَلِّمُونَ المَدْرَسَةِ',
            'المُعَلِّمُو المَدْرَسَةِ',
            'مُعَلِّمُو المَدْرَسَةِ',
            'مُعَلِّمُو المَدْرَسَةُ',
          ],
          correctIndex: 2,
          explanation: 'Mudhaf wajib tanpa ال dan tanpa نُ jamak, sedangkan mudhaf ilaih wajib majrur → مُعَلِّمُو المَدْرَسَةِ.',
        },
        {
          id: 'ar-gram-err-chk-2',
          question: 'Bentuk bilangan yang benar untuk "5 hari" (يَوْم = mudzakkar, jamak = أَيَّام) adalah...',
          choices: ['خَمْسُ أَيَّامٍ', 'خَمْسَةُ أَيَّامٍ', 'خَمْسَةُ يَوْمٍ', 'خَمْسُ أَيَّامٌ'],
          correctIndex: 1,
          explanation: 'Karena mufradnya يَوْم (mudzakkar), bilangan 5 wajib mu’annats (خَمْسَةُ) dan ma’dudnya jamak majrur (أَيَّامٍ).',
        },
      ],
    },
    practice: {
      instructions: 'Temukan 1 segmen yang mengandung kesalahan Nahwu pada 4 soal Tahlil al-Khatha’ berikut.',
      drillVariantId: 'toafl',
      drillSectionId: 'structure',
      questions: [
        {
          id: 'ar-gram-err-q1',
          stimulusText: '[أ] قَرَأْتُ [ب] خَمْسُ [ج] كُتُبٍ جَدِيدَةٍ [د] فِي العُطْلَةِ الصَّيْفِيَّةِ.',
          prompt: 'حَدِّدِ الجُزْءَ الخَاطِئَ نَحْوِيًّا:',
          choices: ['أ) قَرَأْتُ', 'ب) خَمْسُ', 'ج) كُتُبٍ جَدِيدَةٍ', 'د) فِي العُطْلَةِ الصَّيْفِيَّةِ'],
          correctIndex: 1,
          explanationId:
            'Mufrad dari كُتُب adalah كِتَاب (mudzakkar), sehingga angka 5 wajib berlawanan gender (mu’annats) dan manshub sebagai maf’ul bih → خَمْسَةَ (ب).',
        },
        {
          id: 'ar-gram-err-q2',
          stimulusText: '[أ] اجْتَمَعَ [ب] مُدِيرُونَ الشَّرِكَةِ [ج] لِمُنَاقَشَةِ الخُطَّةِ [د] السَّنَوِيَّةِ.',
          prompt: 'حَدِّدِ الجُزْءَ الخَاطِئَ نَحْوِيًّا:',
          choices: ['أ) اجْتَمَعَ', 'ب) مُدِيرُونَ الشَّرِكَةِ', 'ج) لِمُنَاقَشَةِ الخُطَّةِ', 'د) السَّنَوِيَّةِ'],
          correctIndex: 1,
          explanationId:
            'Sebagai mudhaf dari الشَّرِكَةِ, huruf nun pada jamak mudzakkar salim wajib dibuang → مُدِيرُو الشَّرِكَةِ (ب).',
        },
        {
          id: 'ar-gram-err-q3',
          stimulusText: '[أ] سَلَّمْتُ [ب] عَلَى أَخُوكَ [ج] الكَبِيرِ [د] أَمَامَ المَسْجِدِ.',
          prompt: 'حَدِّدِ الجُزْءَ الخَاطِئَ نَحْوِيًّا:',
          choices: ['أ) سَلَّمْتُ', 'ب) عَلَى أَخُوكَ', 'ج) الكَبِيرِ', 'د) أَمَامَ المَسْجِدِ'],
          correctIndex: 1,
          explanationId:
            'أَخُوكَ adalah Asma’ul Khamsah yang didahului huruf jar عَلَى, sehingga wajib majrur dengan huruf ya’ → عَلَى أَخِيكَ (ب).',
        },
        {
          id: 'ar-gram-err-q4',
          stimulusText: '[أ] يُعِدُّونَ [ب] البَاحِثُونَ تَقْرِيرًا [ج] مُفَصَّلًا [د] عَنِ التَّغَيُّرِ المُنَاخِيِّ.',
          prompt: 'حَدِّدِ الجُزْءَ الخَاطِئَ نَحْوِيًّا:',
          choices: ['أ) يُعِدُّونَ', 'ب) البَاحِثُونَ تَقْرِيرًا', 'ج) مُفَصَّلًا', 'د) عَنِ التَّغَيُّرِ المُنَاخِيِّ'],
          correctIndex: 0,
          explanationId:
            'Fi’il di awal jumlah fi’liyyah sebelum fa’il zhahir jamak (البَاحِثُونَ) harus tetap mufrad → يُعِدُّ (أ).',
        },
      ],
    },
  },

  // =========================================================================
  // VOCABULARY (Mufradat, Wazan & Sinonim Kontekstual TOAFL)
  // =========================================================================
  {
    id: 'ar-vocab-roots-synonyms',
    language: 'ar',
    skill: 'vocab',
    examTags: ['toafl'],
    order: 1,
    code: 'MUF-01',
    title: 'Mufradat Akademik, Akar Kata (الجذر) & Sinonim Kontekstual',
    subtitle: 'Membongkar makna kata Arab tak dikenal menggunakan akar 3 huruf (tsulatsi), pola wazan (isim fa’il/maf’ul/mashdar), dan petunjuk konteks.',
    estimatedMinutes: 13,
    targetSecPerItem: 35,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam TOAFL, kosakata (المُفْرَدَات) diuji secara langsung melalui soal sinonim/antonim (مُرَادِف / مُضَادّ) di Fahm al-Maqru’ maupun pemilihan ungkapan baku di Tarakib. Keajaiban bahasa Arab adalah sistem akar 3 huruf (الجَذْر الثُّلَاثِيّ) dan wazan (المِيزَان الصَّرْفِيّ) yang memungkinkan Anda menebak makna puluhan kata baru secara akurat.',
      whatExaminersTest:
        'Kemampuan mengenali makna dasar dari akar 3 huruf, fungsi wazan (pelaku, objek, tempat, proses), serta membedakan sinonim Fusha akademik.',
      corePoints: [
        {
          heading: '1. Kupas Huruf Tambahan untuk Menemukan Akar 3 Huruf',
          detail:
            'Contoh akar ع-ل-م (ilmu/tahu): عَالِم (ilmuwan/pelaku), مَعْلُوم (diketahui/objek), تَعْلِيم (pendidikan/mashdar), مُعَلِّم (pengajar), اسْتِعْلَام (pencarian info).',
        },
        {
          heading: '2. Hafalkan 4 Wazan Paling Produktif di Teks Akademik',
          detail:
            'فَاعِل / مُفَعِّل = pelaku; مَفْعُول / مُفَعَّل = objek; مَفْعَل = tempat/waktu (مَكْتَب، مَدْرَسَة); اسْتِفْعَال = permintaan/proses (اسْتِخْدَام = penggunaan, اسْتِقْلَال = kemerdekaan).',
        },
        {
          heading: '3. Cek Petunjuk Sinonim & Antonim di Dalam Kalimat',
          detail:
            'Jika muncul kata وَلَيْسَ (dan bukan), بَيْنَمَا (sedangkan), atau أَيْ (yakni), kalimat itu sendiri sedang memberikan definisi atau lawan katanya.',
        },
      ],
      formulasOrTemplates: [
        'مُفْعِل / فَاعِل = Pelaku | مَفْعُول = Yang dikenai | مَفْعَل = Tempat | اسْتِفْعَال = Proses/Usaha',
        'Akar ك-ت-ب → كَاتِب (penulis), مَكْتُوب (tertulis), مَكْتَبَة (perpustakaan), كِتَابَة (penulisan)',
      ],
      signalWords: [
        { term: 'مُرَادِفُ كَلِمَةِ (...)', meaning: 'Sinonim (persamaan makna) dari kata...' },
        { term: 'مُضَادُّ / ضِدُّ كَلِمَةِ (...)', meaning: 'Antonim (lawan makna) dari kata...' },
        { term: 'أَيْ / بِمَعْنَى', meaning: 'Yakni / yang berarti (petunjuk definisi kontekstual)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Menentukan Sinonim Kontekstual dari Akar & Konteks',
      stimulusText:
        'بَذَلَ البَاحِثُ جُهُودًا مُضْنِيَةً لِإِتْمَامِ الدِّرَاسَةِ قَبْلَ المَوْعِدِ النِّهَائِيِّ، حَتَّى شَعَرَ بِإِرْهَاقٍ شَدِيدٍ.',
      stimulusTranslationId:
        'Peneliti itu mengerahkan upaya yang sangat melelahkan demi menuntaskan studi sebelum tenggat akhir, hingga ia merasa kelelahan berat.',
      questionPrompt: 'مَا مُرَادِفُ كَلِمَةِ «مُضْنِيَةً» فِي الجُمْلَةِ السَّابِقَةِ؟',
      choices: [
        'أ) سَهْلَةً وَبَسِيطَةً',
        'ب) شَاقَّةً وَمُتْعِبَةً',
        'ج) سَرِيعَةً وَمُخْتَصَرَةً',
        'د) قَلِيلَةً وَضَعِيفَةً',
      ],
      correctAnswerLabel: 'ب) شَاقَّةً وَمُتْعِبَةً',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Baca Petunjuk Akibat di Akhir Kalimat',
          detail:
            'Klausa penutup «حَتَّى شَعَرَ بِإِرْهَاقٍ شَدِيدٍ» (hingga ia merasa kelelahan berat) menjelaskan dampak dari usaha «مُضْنِيَةً».',
        },
        {
          stepTitle: 'Langkah 2 — Hubungkan Makna Sebab-Akibat',
          detail:
            'Usaha yang menyebabkan kelelahan berat pastilah usaha yang berat dan melelahkan (شَاقَّةً وَمُتْعِبَةً).',
        },
        {
          stepTitle: 'Langkah 3 — Eliminasi Opsi Berlawanan',
          detail:
            'Opsi أ (mudah), ج (singkat), dan د (sedikit) bertentangan dengan rasa lelah berat yang dialami peneliti.',
        },
      ],
      distractorAnalysis: [
        'Opsi أ dan د adalah antonim (lawan kata) yang menjebak peserta jika terburu-buru.',
        'Opsi ج tidak selaras dengan konteks usaha keras sebelum tenggat.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Perhatikan apakah soal menanyakan مُرَادِف (sinonim) atau ضِدّ / مُضَادّ (antonim) — kesalahan paling fatal adalah memilih sinonim saat ditanya antonim!',
        'Pelajari kosakata pasangan berulang TOAFL: مُزْدَهِر (makmur) ↔ مُتَدَهْوِر (merosot), وَفِير (melimpah) ↔ نَادِر (langka), إِيجَابِيّ (positif) ↔ سَلْبِيّ (negatif).',
      ],
      commonTraps: [
        'Mengabaikan kata ضِدّ (lawan kata) di pertanyaan sehingga malah memilih persamaan katanya.',
        'Menerjemahkan kata serapan bahasa Indonesia yang maknanya sudah bergeser dari Arab aslinya (false friends, mis. مَشْكَلَة vs مَوْقِف).',
      ],
      comprehensionCheck: [
        {
          id: 'ar-voc-rt-chk-1',
          question: 'Dari akar 3 huruf ن-ق-ل (memindah), kata berwazan اسْتِفْعَال atau افْتِعَال seperti «انْتِقَال» bermakna...',
          choices: ['Orang yang memindahkan', 'Proses perpindahan', 'Tempat penyimpanan', 'Alat angkut'],
          correctIndex: 1,
          explanation: 'Wazan انْفِعَال / افْتِعَال adalah bentuk mashdar yang menyatakan proses atau peristiwa (perpindahan).',
        },
        {
          id: 'ar-voc-rt-chk-2',
          question: 'Jika pertanyaan diawali «مَا مُضَادُّ كَلِمَةِ...», apa yang sedang diminta soal?',
          choices: ['Persamaan arti (sinonim)', 'Lawan kata (antonim)', 'Bentuk jamak', 'Akar 3 huruf'],
          correctIndex: 1,
          explanation: 'مُضَادّ atau ضِدّ berarti lawan kata (antonim).',
        },
      ],
    },
    practice: {
      instructions: 'Jawab 4 soal Mufradat akademik, sinonim, antonim, dan wazan TOAFL berikut.',
      drillVariantId: 'toafl',
      drillSectionId: 'reading',
      questions: [
        {
          id: 'ar-voc-rt-q1',
          stimulusText: 'شَهِدَتِ المَدِينَةُ نُمُوًّا اقْتِصَادِيًّا وَاضِحًا بَعْدَ افْتِتَاحِ المِينَاءِ الجَدِيدِ.',
          prompt: 'مَا مُرَادِفُ كَلِمَةِ «نُمُوًّا» فِي السِّيَاقِ السَّابِقِ؟',
          choices: ['أ) تَرَاجُعًا', 'ب) تَطَوُّرًا وَازْدِهَارًا', 'ج) تَوَقُّفًا', 'د) خَسَارَةً'],
          correctIndex: 1,
          explanationId:
            'نُمُوّ (pertumbuhan) bersinonim dengan تَطَوُّر وَازْدِهَار (perkembangan & kemajuan, ب).',
        },
        {
          id: 'ar-voc-rt-q2',
          stimulusText: 'يَجِبُ التَّمَيُّزُ بَيْنَ المَصَادِرِ المَوْثُوقَةِ وَالشَّائِعَاتِ الَّتِي تَنْتَشِرُ بِسُرْعَةٍ.',
          prompt: 'مَا مُضَادُّ كَلِمَةِ «المَوْثُوقَةِ» (terpercaya)?',
          choices: ['أ) الصَّحِيحَةِ', 'ب) الدَّقِيقَةِ', 'ج) المَشْكُوكِ فِيهَا', 'د) الرَّسْمِيَّةِ'],
          correctIndex: 2,
          explanationId:
            'Lawan kata (مضاد) dari المَوْثُوقَة (terpercaya/valid) adalah المَشْكُوكِ فِيهَا (diragukan kebenarannya, ج).',
        },
        {
          id: 'ar-voc-rt-q3',
          stimulusText: 'قَامَتِ الجَامِعَةُ بِـ________ خُطَّةِ الدِّرَاسَةِ لِتُواكِبَ مُتَطَلَّبَاتِ العَصْرِ.',
          prompt: 'اخْتَرِ المَصْدَرَ الأَنْسَبَ لِلسِّيَاقِ (pembaharuan/modernisasi):',
          choices: ['أ) تَحْدِيثِ', 'ب) تَقْلِيصِ', 'ج) إِهْمَالِ', 'د) تَأْجِيلِ'],
          correctIndex: 0,
          explanationId:
            'تَحْدِيث (dari akar ح-د-ث = baru) berarti memperbarui/memodernisasi agar selaras dengan tuntutan zaman (أ).',
        },
        {
          id: 'ar-voc-rt-q4',
          stimulusText: 'تُعَدُّ المِيَاهُ العَذْبَةُ ثَرْوَةً نَادِرَةً فِي المَنَاطِقِ الصَّحْرَاوِيَّةِ.',
          prompt: 'مَا مُرَادِفُ كَلِمَةِ «نَادِرَةً»؟',
          choices: ['أ) كَثِيرَةً', 'ب) قَلِيلَةَ الوُجُودِ', 'ج) رَخِيصَةً', 'د) مَالِحَةً'],
          correctIndex: 1,
          explanationId:
            'نَادِرَة (langka) bersinonim dengan قَلِيلَةَ الوُجُودِ (jarang/sedikit keberadaannya, ب).',
        },
      ],
    },
  },

  // =========================================================================
  // STUDIO: WRITING & SPEAKING (Insya' & Kalam Fusha)
  // =========================================================================
  {
    id: 'ar-studio-insya-kalam',
    language: 'ar',
    skill: 'studio',
    subSkillLabel: 'Insya’ & Kalam',
    examTags: ['toafl'],
    order: 1,
    code: 'INS-01',
    title: 'Insya’ Akademik & Kalam Fusha Terstruktur (الإِنْشَاءُ وَالكَلَامُ)',
    subtitle: 'Menyusun paragraf opini Arab Fusha dan jawaban wawancara akademik menggunakan rawabith (kata sambung) resmi dan jumlah mufidah bebas salah i’rab.',
    estimatedMinutes: 15,
    targetSecPerItem: 60,
    passMinPct: 65,
    isProductive: true,
    concept: {
      overview:
        'Pada seleksi beasiswa Timur Tengah, wawancara pascasarjana, dan ujian kemampuan produktif Arab (Insya’/Kalam), nilai tinggi ditentukan oleh penggunaan Fusha yang bersih, penghubung paragraf (الرَّوَابِط اللُّغَوِيَّة) yang rapi, serta struktur 3 bagian: Muqaddimah → ‘Ardh (2 argumen) → Khatimah.',
      whatExaminersTest:
        'Kefasihan Fusha, ketepatan kata sambung logis, bebas campur aduk bahasa ‘Ammiyyah, serta konsistensi gender (mudzakkar/mu’annats) sepanjang argumen.',
      corePoints: [
        {
          heading: '1. Kerangka 3 Bagian (المُقَدِّمَة — العَرْض — الخَاتِمَة)',
          detail:
            'Buka dengan «مِمَّا لَا شَكَّ فِيهِ أَنَّ...», susun dua argumen dengan «أَوَّلًا... وَثَانِيًا...», lalu tutup dengan «وَخِتَامًا، نَسْتَنْتِجُ أَنَّ...».',
        },
        {
          heading: '2. Gunakan Jumlah Fi’liyyah & Ismiyyah Secara Seimbang',
          detail:
            'Gaya Arab Fusha yang natural membuka deskripsi tindakan dengan fi’il («تُسْهِمُ التِّكْنُولُوجِيَا فِي...») dan membuka definisi/tesis dengan إِنَّ («إِنَّ تَعَلُّمَ اللُّغَاتِ...»).',
        },
        {
          heading: '3. Hindari Menerjemahkan Pola Kalimat Indonesia Kata-per-Kata',
          detail:
            'Alih-alih menulis "هو يكون مهم" (terjemahan harfiah), langsung tulis «إِنَّهُ أَمْرٌ مُهِمٌّ» atau «يُعَدُّ ذٰلِكَ أَمْرًا بَالِغَ الأَهَمِّيَّةِ».',
        },
      ],
      formulasOrTemplates: [
        'Pembuka: مِمَّا لَا شَكَّ فِيهِ أَنَّ [Topik] يُؤَدِّي دَوْرًا بَارِزًا فِي حَيَاتِنَا المُعَاصِرَةِ.',
        'Argumen: فَمِنْ نَاحِيَةٍ أُولَى، ... وَمِنْ نَاحِيَةٍ أُخْرَى، ...',
        'Penutup: وَفِي الخِتَامِ، يَنْبَغِي عَلَيْنَا أَنْ نَسْتَثْمِرَ [Topik] بِحِكْمَةٍ وَاعْتِدَالٍ.',
      ],
      signalWords: [
        { term: 'مِمَّا لَا شَكَّ فِيهِ أَنَّ', meaning: 'Tak diragukan lagi bahwa... (pembuka tesis)' },
        { term: 'عَلَاوَةً عَلَى ذٰلِكَ', meaning: 'Selain itu / tambahan lagi (menambah argumen)' },
        { term: 'عَلَى الرَّغْمِ مِنْ أَنَّ', meaning: 'Meskipun... (mengakui sudut pandang lain)' },
        { term: 'وَخِتَامًا / وَفِي نِهَايَةِ المَطَافِ', meaning: 'Sebagai penutup / pada akhirnya' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Paragraf Insya’ Fusha "Pentingnya Menguasai Bahasa Arab di Era Global"',
      stimulusText:
        'اُكْتُبْ فِقْرَةً أَكَادِيمِيَّةً مُتَرَابِطَةً حَوْلَ أَهَمِّيَّةِ تَعَلُّمِ اللُّغَةِ العَرَبِيَّةِ فِي العَصْرِ الحَدِيثِ.',
      stimulusTranslationId:
        'Tulislah sebuah paragraf akademik yang kohesif tentang pentingnya mempelajari bahasa Arab di era modern.',
      questionPrompt: 'Bagaimana membedah struktur Fusha model yang meraih skor tinggi?',
      correctAnswerLabel: 'Kerangka: Tesis (مما لا شك فيه) + 2 Argumen (فمن جهة... وعلاوة على ذلك) + Penutup (وختامًا)',
      modelResponse:
        'مِمَّا لَا شَكَّ فِيهِ أَنَّ تَعَلُّمَ اللُّغَةِ العَرَبِيَّةِ يُعَدُّ جِسْرًا مَعْرِفِيًّا مُهِمًّا فِي العَصْرِ الحَدِيثِ. فَمِنْ جِهَةٍ، تُمَكِّنُ اللُّغَةُ العَرَبِيَّةُ الدَّارِسِينَ مِنَ الاطِّلَاعِ المُبَاشِرِ عَلَى التُّرَاثِ العِلْمِيِّ وَالثَّقَافِيِّ الغَنِيِّ. وَعَلَاوَةً عَلَى ذٰلِكَ، فَإِنَّهَا تَفْتَحُ آفَاقًا وَاسِعَةً لِلتَّعَاوُنِ الأَكَادِيمِيِّ وَالدِّبْلُومَاسِيِّ مَعَ العَالَمِ العَرَبِيِّ. وَخِتَامًا، يَنْبَغِي تَطْوِيرُ مَنَاهِجِ تَعْلِيمِهَا بِوَسَائِلَ تِقْنِيَّةٍ حَدِيثَةٍ.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Kalimat Tesis Fusha yang Kuat',
          detail:
            'Dibuka dengan «مِمَّا لَا شَكَّ فِيهِ أَنَّ... يُعَدُّ جِسْرًا مَعْرِفِيًّا» — idiom akademik resmi, bukan kalimat sederhana yang datar.',
        },
        {
          stepTitle: 'Langkah 2 — Dua Argumen dengan Rawabith Resmi',
          detail:
            'Argumen 1 dibuka «فَمِنْ جِهَةٍ» (akses langsung warisan ilmu) dan Argumen 2 ditambah dengan «وَعَلَاوَةً عَلَى ذٰلِكَ» (peluang akademik & diplomasi).',
        },
        {
          stepTitle: 'Langkah 3 — Penutup Rekomendasi',
          detail:
            'Ditutup dengan «وَخِتَامًا، يَنْبَغِي...» yang memberi saran konstruktif — menjaga kesatuan paragraf hingga kalimat terakhir.',
        },
      ],
      distractorAnalysis: [
        'Rubrik Struktur (35%): Memiliki Muqaddimah, 2 argumen jelas, dan Khatimah.',
        'Rubrik Kohesi/Rawabith (30%): Memakai penghubung Fusha variatif (فمن جهة، وعلاوة على ذلك، وختامًا).',
        'Rubrik Nahwu & Uslub (35%): Bebas kesalahan gender (اللغة العربية → تُمَكِّنُ / تَفْتَحُ) dan bebas terjemahan harfiah.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Gunakan kalimat pendek-menengah (10–15 kata) agar i’rab dan kesesuaian gender mudah dikontrol saat menulis atau berbicara.',
        'Siapkan 5 rawabith favorit (مما لا شك فيه، فمن ناحية، وعلاوة على ذلك، وبالرغم من ذلك، وختامًا) agar alur tidak pernah macet.',
      ],
      commonTraps: [
        'Memakai kata «هُوَ يَكُونُ» sebagai terjemahan "is" dalam bahasa Inggris—padahal dalam jumlah ismiyyah Arab tidak perlu fi’il "يكون" untuk masa kini.',
        'Lupa menyelaraskan fi’il mudhari’ mu’annats (تَـ) ketika subjeknya mu’annats seperti اللُّغَة atau التِّكْنُولُوجِيَا.',
      ],
      comprehensionCheck: [
        {
          id: 'ar-std-ins-chk-1',
          question: 'Penghubung (رابط) manakah yang paling tepat untuk menambahkan argumen kedua yang mendukung argumen pertama?',
          choices: ['وَعَلَاوَةً عَلَى ذٰلِكَ', 'عَلَى العَكْسِ مِنْ ذٰلِكَ', 'وَخِتَامًا', 'بِالرَّغْمِ مِنْ'],
          correctIndex: 0,
          explanation: '«وَعَلَاوَةً عَلَى ذٰلِكَ» berarti "selain itu / di samping itu", ideal untuk menambahkan poin pendukung kedua.',
        },
        {
          id: 'ar-std-ins-chk-2',
          question: 'Manakah kalimat Fusha yang paling alami untuk mengatakan "Membaca itu bermanfaat bagi mahasiswa"?',
          choices: [
            'القِرَاءَةُ هِيَ تَكُونُ مُفِيدٌ لِلطُّلَّابِ',
            'إِنَّ القِرَاءَةَ مُفِيدَةٌ لِلطُّلَّابِ',
            'القِرَاءَةُ يَكُونُ مُفِيدَةٌ لِلطُّلَّابِ',
            'أَنَّ القِرَاءَةُ مُفِيدًا لِلطُّلَّابِ',
          ],
          correctIndex: 1,
          explanation: 'Jumlah ismiyyah Fusha langsung menghubungkan isim إِنَّ (القِرَاءَةَ) dengan khabar mu’annats marfu’ (مُفِيدَةٌ) tanpa perlu "تكون".',
        },
      ],
    },
    practice: {
      instructions:
        'Latih ketepatan penyusunan kalimat, pemilihan rawabith, dan gaya Insya’/Kalam Fusha melalui 3 soal diagnostik berikut sebelum menulis penuh di Studio.',
      questions: [
        {
          id: 'ar-std-ins-q1',
          prompt: 'Pilih kalimat pembuka (المُقَدِّمَة) yang paling baku dan alami untuk esai tentang peran teknologi dalam pendidikan:',
          choices: [
            'أ) التِّكْنُولُوجِيَا هِيَ تَكُونُ شَيْءٌ جَيِّدٌ كَثِيرًا فِي المَدْرَسَةِ.',
            'ب) مِمَّا لَا شَكَّ فِيهِ أَنَّ التِّكْنُولُوجِيَا تُؤَدِّي دَوْرًا مِحْوَرِيًّا فِي تَطْوِيرِ التَّعْلِيمِ.',
            'ج) أَنَا أُرِيدُ أَنْ أَكْتُبَ عَنِ التِّكْنُولُوجِيَا اليَوْمَ فَقَطْ.',
            'د) التِّكْنُولُوجِيَا يُؤَدِّي دَوْرٌ كَبِيرٌ فِي التَّعْلِيمُ.',
          ],
          correctIndex: 1,
          explanationId:
            'Opsi ب menggunakan pembuka resmi «مِمَّا لَا شَكَّ فِيهِ أَنَّ», kesesuaian fi’il mu’annats «تُؤَدِّي», dan i’rab yang tepat.',
          rubricChecklist: [
            'Pembuka tesis Fusha tanpa terjemahan harfiah',
            'Kesesuaian gender التكنولوجيا (mu’annats) dengan تُؤَدِّي',
          ],
        },
        {
          id: 'ar-std-ins-q2',
          stimulusText:
            'تُوَفِّرُ الدِّرَاسَةُ عَنْ بُعْدٍ الوَقْتَ وَالجُهْدَ، ________ تَحْتَاجُ إِلَى انْضِبَاطٍ ذَاتِيٍّ كَبِيرٍ مِنَ الطَّالِبِ.',
          prompt: 'Pilih penghubung (رابط) kontras yang paling tepat untuk melengkapi kalimat tersebut:',
          choices: [
            'أ) وَلِذٰلِكَ فَإِنَّهَا',
            'ب) وَلٰكِنَّهَا فِي المُقَابِلِ',
            'ج) وَخِتَامًا فَإِنَّهَا',
            'د) مِثْلَمَا أَنَّهَا',
          ],
          correctIndex: 1,
          explanationId:
            'Kalimat 1 menyebut kelebihan, kalimat 2 menyebut tantangan/syaratnya, sehingga penghubung kontras «وَلٰكِنَّهَا فِي المُقَابِلِ» (namun sebaliknya) paling tepat (ب).',
        },
        {
          id: 'ar-std-ins-q3',
          prompt: 'Dalam wawancara Kalam Fusha, penguji bertanya: «لِمَاذَا اخْتَرْتَ هٰذَا التَّخَصُّصَ؟». Jawaban manakah yang paling terstruktur dan akademis?',
          choices: [
            'أ) لِأَنَّهُ جَيِّدٌ وَأُحِبُّهُ كَثِيرًا.',
            'ب) اخْتَرْتُ هٰذَا التَّخَصُّصَ لِسَبَبَيْنِ رَئِيسِيَّيْنِ: أَوَّلًا شَغَفِي بِالبَحْثِ العِلْمِيِّ، وَثَانِيًا رَغْبَتِي فِي المُسَاهَمَةِ فِي خِدْمَةِ المُجْتَمَعِ.',
            'ج) صَدِيقِي قَالَ لِي إِنَّ هٰذَا التَّخَصُّصَ سَهْلٌ.',
            'د) لَا أَعْرِفُ بِالضَّبْطِ وَلٰكِنْ أَظُنُّهُ مُفِيدًا.',
          ],
          correctIndex: 1,
          explanationId:
            'Opsi ب langsung menstrukturkan jawaban dengan "untuk dua alasan utama: pertama..., kedua..." sehingga terdengar sangat tertata dan fasih (ب).',
        },
      ],
    },
  },
];
