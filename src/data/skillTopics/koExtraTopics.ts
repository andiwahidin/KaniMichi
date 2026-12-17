import type { SkillTopicUnit } from '../../types/skillTopic';

export const KO_EXTRA_SKILL_TOPICS: SkillTopicUnit[] = [
  {
    id: 'ko-reading-insertion-tone',
    language: 'ko',
    skill: 'reading',
    examTags: ['topik-2', 'topik-1'],
    order: 3,
    code: 'ILG-03',
    title: 'Menyisipkan Kalimat, Nada Sikap Penulis & Interpretasi Grafik TOPIK II (문장 넣기 · 태도 · 자료)',
    subtitle:
      'Kuasai tipe soal HOTS TOPIK II 읽기 (No. 39–41 menyisipkan kalimat, No. 5–8 grafik/statistik, dan menebak sikap kritis penulis) mulai dari petunjuk dasar kata tunjuk hingga analisis nuansa.',
    estimatedMinutes: 16,
    targetSecPerItem: 70,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam TOPIK II 읽기, skor tinggi ditentukan oleh tiga keterampilan inti: melacak ke mana kata tunjuk (이/그/이러한) mengarah pada soal penyisipan kalimat [㉠㉡㉢㉣], mencocokkan kecenderungan grafik dengan kalimat deskriptif, serta menangkap sikap penulis (우려, 비판, 기대, 긍정).',
      whatExaminersTest:
        'Kemampuan membaca kohesi antar-kalimat secara presisi dan ketelitian mendeteksi penyimpangan detail kecil pada grafik atau perubahan nada pembicara/penulis.',
      beginnerFoundation: {
        intuition:
          'Pada soal menyisipkan kalimat `<보기>` ke slot ㉠ ㉡ ㉢ ㉣, jangan menebak berdasarkan perasaan! Lihat kata pertama di dalam kotak `<보기>`: jika tertulis「그러나」(tetapi), maka kalimat tepat SEBELUM slot HARUS berlawanan arah dengan `<보기>`. Jika tertulis「이처럼」(seperti ini), kalimat tepat SEBELUM slot WAJIB berisi contoh konkret yang diringkas oleh `<보기>`!',
        analogy:
          'Kotak `<보기>` itu seperti potongan puzzle yang punya tonjolan di sisi kiri (kata sambung/tunjuk seperti 그러나, 그래서, 이러한 문제) dan lekukan di sisi kanan (kata baru yang akan dijelaskan kalimat berikutnya). Pasangkan saja sisi kiri dan kanan yang klik!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Untuk soal grafik/iklan, jangan baca seluruh pilihan dulu—cek dulu JUDUL grafik dan ANGKA TERBESAR/TERKECIL, baru uji tiap opsi satu per satu.',
          'Langkah 2 (Menengah): Untuk soal sisipan `<보기>`, garis bawahi kata tunjuk (`이`, `그`, `이러한`, `이런`) dan konjungsi (`그러나`, `따라서`, `게다가`) di kalimat `<보기>`.',
          'Langkah 3 (HOTS): Untuk soal sikap penulis (`글쓴이의 태도`), kenali pasangan kata sikap resmi TOPIK II: 비판적 (kritis), 우려하다 (mengkhawatirkan), 촉구하다 (mendesak tindakan), 낙관적 (optimis), 회의적 (skeptis).',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Memverifikasi data grafik dasar (`증가하다` naik, `감소하다` turun, `차지하다` menempati porsi).',
          sample: '2020년 15% → 2024년 42%  |  Jebakan: "꾸준히 감소하였다" (Salah!)',
          breakdown:
            'Pahami kosakata kunci grafik TOPIK: 가장 높다 (tertinggi), 뒤를 잇다 (menyusul di urutan berikutnya), 절반 이상 (lebih dari setengah / >50%).',
        },
        {
          level: 'Menengah',
          focus: 'Menyisipkan kalimat `<보기>` dengan rantai sebab-kontras (`그러나 / 따라서 / 이처럼`).',
          sample: '<보기> 그러나 지나친 사용은 수면 부족을 부른다.  → Harus masuk TEPAT setelah kalimat manfaat positif!',
          breakdown:
            'Jika paragraf berpindah dari "ponsel membantu komunikasi" (positif) ke "karena itu waktu layar anak perlu dibatasi" (solusi), slot di tengah-tengah itulah rumah `<보기>`!',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Membedakan "kritik murni (비판)" vs "prihatin & mendesak solusi (우려 + 촉구)" vs "harapan bersyarat".',
          sample: '환경 규제가 강화되었으나 현장 점검이 미흡해 실효성을 거두기 어렵다. 대책 마련이 시급하다.',
          breakdown:
            'Penulis tidak sekadar memuji regulasi, juga bukan cuma memaparkan data netral—melainkan menilai efektivitasnya kurang dan mendesak solusi (`대책 마련 촉구` / `문제점 지적`).',
        },
      ],
      corePoints: [
        {
          heading: '1. Kamus Wajib Kata Sikap & Tujuan Penulis (글의 태도·목적)',
          detail:
            '비판하다 (mengkritik), 우려하다 (mengkhawatirkan), 촉구하다 (mendesak), 강조하다 (menekankan), 반박하다 (membantah), 대안을 제시하다 (mengajukan solusi alternatif), 절충하다 (berkompromi).',
        },
        {
          heading: '2. Penanda Grafik Pengalih (TOPIK II No. 16–18)',
          detail:
            'Hati-hati dengan frasa「두 배 이상」(lebih dari 2 kali lipat),「절반에 못 미치다」(tidak sampai setengah / <50%),「가장 큰 폭으로 늘다」(naik dengan selisih terbesar—cek selisih angka awal ke akhir, bukan angka akhirnya saja!).',
        },
      ],
      formulasOrTemplates: [
        'Sisipan `<보기>` = [Sinyal kiri: 그러나 / 따라서 / 이러한 X] → Cocokkan langsung ke akhir kalimat di sebelah kiri slot!',
        'Sikap TOPIK II: Kalimat masalah (`~에 불과하다`, `~기 어렵다`, `한계`) + Penutup (`~해야 한다`, `시급하다`) ⇒ 문제 지적 및 개선 촉구!',
      ],
      signalWords: [
        { term: '이처럼 / 이와 같이', meaning: 'Dengan cara seperti ini (wajib ditaruh sesudah contoh/penjelasan!)' },
        { term: '그럼에도 불구하고', meaning: 'Meskipun demikian (wajib mengikuti fakta berlawanan)' },
        { term: '~에 불과하다', meaning: 'Hanya sebatas / cuma segitu (nada kritis menilai kurang memadai)' },
        { term: '뒤를 잇다 / 절반을 넘다', meaning: 'Menyusul di peringkat 2 / Melebihi 50% (grafik)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah HOTS TOPIK II: Menyisipkan Kalimat (`<보기>` 문장 넣기)',
      stimulusText:
        '( ㉠ ) 최근 1인 가구가 늘면서 소포장 식품을 찾는 소비자가 급증하고 있다. ( ㉡ ) 필요한 양만 구입할 수 있어 음식물 쓰레기를 줄일 수 있기 때문이다. ( ㉢ ) 게다가 작은 크기로 인해 개당 가격 자체가 대형 포장 제품보다 상대적으로 비싼 편이다. ( ㉣ )',
      stimulusTranslationId:
        '(㉠) Belakangan ini seiring bertambahnya rumah tangga tunggal, konsumen yang mencari makanan kemasan kecil meningkat pesat. (㉡) Sebab mereka bisa membeli sesuai jumlah yang dibutuhkan sehingga mengurangi sampah makanan. (㉢) Terlebih lagi karena ukurannya kecil, harga per satuannya sendiri cenderung relatif lebih mahal dibanding produk kemasan besar. (㉣)',
      questionPrompt:
        '다음 문장이 들어가기에 가장 알맞은 곳을 고르십시오. <보기> 「그러나 일회용 포장재 사용이 늘어나 환경 오염을 일으킨다는 지적도 적지 않다.」',
      choices: ['① ㉠', '② ㉡', '③ ㉢', '④ ㉣'],
      correctAnswerLabel: '③ ㉢',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Bedah Pengait Kiri & Kanan Kalimat `<보기>`',
          detail:
            '`<보기>` dimulai dengan「그러나」(TETAPI) dan menyebut sisi negatif: "penggunaan kemasan sekali pakai bertambah sehingga memicu pencemaran lingkungan".',
        },
        {
          stepTitle: 'Langkah 2 — Cari Titik Pergeseran Positif → Negatif di Teks',
          detail:
            'Sebelum ㉢, kalimat menjelaskan SISI POSITIF (bisa beli pas & mengurangi sampah makanan). Tepat SESUDAH ㉢, kalimat memakai「게다가」(SELAIN ITU / lagipula) untuk menambah SISI NEGATIF kedua (harganya juga lebih mahal)!',
        },
        {
          stepTitle: 'Langkah 3 — Uji Kelancaran Rantai [Positif] → `<보기>` [그러나 Negatif 1] → [게다가 Negatif 2]',
          detail:
            'Di slot ㉢, `<보기>` membalik arah positif ke kritik lingkungan, lalu kata「게다가」di kalimat sesudah ㉢ secara mulus menambahkan kritik harga mahal. Klop 100% di sisi kiri maupun kanan!',
        },
      ],
      distractorAnalysis: [
        '① ㉠ salah: Tidak ada klausa positif yang bisa dibalik oleh「그러나」sebelum kalimat pertama.',
        '② ㉡ salah: Kalimat sesudah ㉡ berakhiran「~기 때문이다」(karena itu) untuk menjelaskan alasan meningkatnya peminat kemasan kecil—bukan membalik arah.',
        '④ ㉣ salah: Jika ditaruh di ㉣, kata「게다가」(selain itu/tambahan poin negatif) tidak punya poin negatif sebelumnya!',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Pada soal sisipan `<보기>`, selalu periksa apakah kalimat SESUDAH suatu slot memakai「게다가 / 또한」(menambah poin setara) atau「따라서」(kesimpulan). Itu mengunci letak `<보기>` dalam 15 detik!',
        'Pada soal sikap penulis, fokuskan perhatian pada kalimat terakhir (`~해야 한다`, `~가 시급하다`, `~이 아쉬운 점이다`).',
      ],
      commonTraps: [
        'Mengira kata「비판적」(kritis) benar untuk teks informatif yang sekadar membandingkan dua sudut pandang secara seimbang (`객관적 / 중립적`).',
        'Salah membaca kata pembalik di grafik seperti「완만하게 증가」(naik perlahan) vs「급격히 증가」(naik tajam).',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "Negasi Berbalut Pujian" (~기는 하지만 한계가 있다)',
          baitPattern: 'Teks: "신기술이 업무 속도를 높이기는 하지만 개인 정보 유출 위험을 완전히 막지는 못한다."',
          whyItTraps:
            'Pemula menangkap bagian depan ("meningkatkan kecepatan kerja") dan memilih sikap "optimis penuh" (`낙관적`), melupakan pola konsesi `~기는 하지만` (memang sih..., TETAPI ada batas/kelemahan).',
          counterStrategy:
            'Dalam pola `A-기는 하지만 B`, posisi sejati penulis hampir selalu ada di sisi B (keterbatasan/kekhawatiran).',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ko-read-it-chk1',
          question: 'Jika kalimat `<보기>` diawali kata「게다가」(lebih-lebih lagi / selain itu) yang berisi masalah ekonomi, maka posisi slot terbaik adalah...',
          choices: [
            '1. Tepat sebelum kalimat pujian positif.',
            '2. Tepat setelah satu kalimat lain yang juga sudah menyebut masalah/poin sejenis.',
            '3. Selalu di posisi paling awal teks (㉠).',
          ],
          correctIndex: 1,
          explanation: 'Kata「게다가」menambahkan argumen yang SEARAH dengan kalimat tepat sebelumnya.',
        },
        {
          id: 'ko-read-it-chk2',
          question: 'Apa arti ungkapan sikap「우려와 대책 촉구」yang sering muncul di pilihan TOPIK II?',
          choices: [
            '1. Mengkhawatirkan dampak masalah dan mendesak adanya langkah penanggulangan.',
            '2. Merayakan keberhasilan kebijakan tanpa kritik.',
            '3. Menjelaskan sejarah asal-usul kata secara netral.',
          ],
          correctIndex: 0,
          explanation: '우려 = kekhawatiran; 대책 촉구 = mendesak tindakan/solusi kebijakan.',
        },
      ],
    },
    practice: {
      instructions: 'Analisis kohesi antarkalimat dan nada sikap penulis pada 3 soal HOTS TOPIK II 읽기 berikut.',
      drillVariantId: 'topik-2',
      drillSectionId: 'reading',
      drillSubTypeId: 'topik2-r-inference',
      questions: [
        {
          id: 'ko-read-it-q1',
          stimulusText:
            '( ㉠ ) 도심 속에 작은 숲을 조성하는 사업이 주목받고 있다. ( ㉡ ) 도심 숲은 여름철 기온을 낮추고 미세먼지를 줄이는 데 큰 효과를 보인다. ( ㉢ ) 따라서 초기 비용이 들더라도 장기적인 시민 건강을 위해 도심 녹지를 꾸준히 확대할 필요가 있다. ( ㉣ )',
          stimulusTranslationId:
            '(㉠) Proyek pembangunan hutan kecil di tengah kota sedang menarik perhatian. (㉡) Hutan kota menunjukkan efek besar dalam menurunkan suhu musim panas dan mengurangi debu halus. (㉢) Oleh karena itu, meski membutuhkan biaya awal, demi kesehatan warga jangka panjang ruang hijau kota perlu terus diperluas. (㉣)',
          prompt:
            '다음 문장이 들어가기에 가장 알맞은 곳은? <보기> 「뿐만 아니라 시민들에게 편안한 휴식 공간을 제공해 정서적 안정에도 도움을 준다.」',
          choices: ['① ㉠', '② ㉡', '③ ㉢', '④ ㉣'],
          correctIndex: 2,
          explanationId: '`<보기>` diawali「뿐만 아니라」(tidak hanya itu / selain itu) yang menambahkan manfaat ke-2 (ruang istirahat & ketenangan emosional) setelah manfaat ke-1 di kalimat sebelum ㉢ (menurunkan suhu & debu halus), lalu disimpulkan oleh「따라서」sesudah ㉢.',
        },
        {
          id: 'ko-read-it-q2',
          stimulusText:
            '재택근무가 확산되면서 출퇴근 시간이 줄어들어 만족하는 직장인이 많다. 하지만 일과 개인 생활의 경계가 흐려져 오히려 업무 시간이 길어졌다는 불만도 커지고 있다. 이제는 무조건적인 확대보다 명확한 근무 기준을 세우는 일이 급선무다.',
          stimulusTranslationId:
            'Seiring meluasnya kerja jarak jauh, banyak pekerja puas karena waktu komuter berkurang. Namun, keluhan bahwa batas kerja dan kehidupan pribadi mengabur sehingga jam kerja justru bertambah panjang juga membesar. Kini menetapkan standar kerja yang jelas lebih mendesak daripada perluasan membabi buta.',
          prompt: '이 글에 나타난 글쓴이의 태도로 가장 알맞은 것은?',
          choices: [
            '① 재택근무의 긍정적 효과만 일방적으로 찬성하고 있다.',
            '② 재택근무의 부작용을 지적하며 제도적 기준 마련을 촉구하고 있다.',
            '③ 모든 회사가 즉시 재택근무를 폐지해야 한다고 주장하고 있다.',
            '④ 출퇴근 교통비 지원 제도의 역사를 설명하고 있다.',
          ],
          correctIndex: 1,
          explanationId: 'Penulis menyebut manfaat sekaligus masalah (batas kerja kabur), lalu menutup dengan seruan「명확한 근무 기준을 세우는 일이 급선무다」→ menyorot efek samping dan mendesak penyusunan standar aturan.',
        },
        {
          id: 'ko-read-it-q3',
          stimulusText:
            '한국어 학습자 목적 조사(총 100명): 취업 준비 42%, 한국 문화 관심 33%, 유학 18%, 기타 7%.',
          prompt: '위 조사 내용과 일치하지 않는 것을 고르십시오.',
          choices: [
            '① 한국어를 배우는 가장 큰 이유는 취업 준비이다.',
            '② 한국 문화에 대한 관심이 유학 목적보다 높게 나타났다.',
            '③ 취업 준비와 한국 문화 관심을 합치면 전체의 절반을 넘는다.',
            '④ 유학을 목적으로 배우는 학습자가 전체의 삼분의 일을 차지한다.',
          ],
          correctIndex: 3,
          explanationId: '유학 (studi ke luar negeri) hanya 18%, sedangkan sepertiga (삼분의 일) adalah ~33.3% (yaitu 한국 문화 관심 33%, bukan 유학!).',
        },
      ],
    },
  },

  {
    id: 'ko-listening-lecture-attitude',
    language: 'ko',
    skill: 'listening',
    examTags: ['topik-2', 'topik-1'],
    order: 2,
    code: 'DTG-02',
    title: 'Wawancara, Ceramah TOPIK II & Maksud Tersirat Pembicara (담화 · 말한 의도 · 중심 생각)',
    subtitle:
      'Kuasai strategi menyimak segmen panjang TOPIK II 듣기: membedakan pendapat pewawancara vs narasumber, menangkap maksud tersirat (`말한 의도`), dan kata kunci perubahan nada.',
    estimatedMinutes: 15,
    targetSecPerItem: 50,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam TOPIK II 듣기 (No. 21 ke atas), audio tidak lagi menanyakan "Mau pergi ke mana?", melainkan wawancara radio, diskusi kerja, dan kuliah singkat yang menuntut kita menangkap INTI PIKIRAN (`중심 생각`) serta TUJUAN pembicara mengucapkan sesuatu (`남자/여자가 말하는 의도`).',
      whatExaminersTest:
        'Kemampuan memilah klaim penting dari penjelasan latar belakang, mendeteksi sanggahan sopan dengan akhiran `-기는 하지만 / 글쎄요`, dan menyimpulkan sikap narasumber.',
      beginnerFoundation: {
        intuition:
          'Saat menyimak wawancara atau monolog panjang Korea, pemula sering kewalahan karena ingin menangkap setiap kosakata. Ingat rahasia struktur Korea: kata penting berada di EKOR kata kerja (apakah `-해야 합니다` menyarankan, `-기 어렵습니다` meragukan, atau `-에 지나지 않습니다` meremehkan) dan SETELAH kata pembalik `하지만 / 그런데 / 오히려`!',
        analogy:
          'Dalam dialog wawancara TOPIK II, pertanyaan pembawa acara sering berupa jebakan opini lama ("Bukankah produk itu gagal karena mahal?"), lalu narasumber menjawab "글쎄요, 가격보다는 홍보가..." (Hmm, bukan soal harga melainkan kurangnya promosi!). Jangan pernah menjawab berdasarkan isi pertanyaan pewawancara!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Sebelum audio berputar, baca 4 opsi jawaban dalam 5 detik untuk menebak apakah soal menanyakan TOPIK, ALASAN, atau TINDAKAN LANJUT.',
          'Langkah 2 (Menengah): Saat wawancara berlangsung, abaikan basa-basi pembuka (`안녕하세요`) dan tandai jawaban narasumber setelah `사실은 / 제 생각에는 / 오히려`.',
          'Langkah 3 (HOTS): Untuk pertanyaan `말하는 의도` (maksud pembicara), fokus pada reaksi emosional atau penekanan solusi di 2 kalimat terakhir pembicara target (misal: menyarankan revisi, menyatakan keberatan halus, atau mengoreksi kesalahpahaman).',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Menangkap penolakan atau koreksi sopan lewat `글쎄요` dan `-기는 한데요`.',
          sample: 'A: 디자인이 아주 화려하네요.  B: 화려하기는 한데, 눈에 좀 피로해 보이지 않아요?',
          breakdown:
            'Pembicara B mengulang kata "화려하다" untuk memuji sebentar, lalu langsung mengkritik bahwa desain itu membuat mata lelah → maksudnya minta desain dibuat lebih sederhana.',
        },
        {
          level: 'Menengah',
          focus: 'Menentukan topik dan inti wawancara narasumber (`중심 생각`).',
          sample: '리포터: 성과가 크지요?  전문가: 성과도 있지만 지역 주민의 목소리를 먼저 듣지 못한 점이 아쉽습니다.',
          breakdown:
            'Inti kritik ahli bukan keberhasilannya, melainkan kurangnya komunikasi awal dengan warga setempat.',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Memahami maksud sindiran atau rekomendasi tidak langsung pada diskusi kantor/kampus.',
          sample: '팀장: 이 보고서에 지난 분기 수치만 들어가 있네요. 경쟁사 자료가 빠지면 설득력이 떨어질 텐데요.',
          breakdown:
            'Ketua tim tidak sekadar berkomentar deskriptif; akhiran `-ㄹ 텐데요` bermakna instruksi halus agar bawahan menambahkan data pesaing!',
        },
      ],
      corePoints: [
        {
          heading: '1. Daftar Akhiran Ekor Penentu Maksud (`말한 의도` TOPIK II)',
          detail:
            '`-(으)ㄹ 텐데요` (kekhawatiran/saran perbaikan), `-지 그래요?` (mengusulkan dengan akrab), `-는 게 어떨까요?` (menyarankan alternatif), `-(으)ㄹ 리가 없어요` (menyangkal kemungkinan/tidak percaya).',
        },
        {
          heading: '2. Teknik Membaca 4 Opsi sebelum Audio Diputar',
          detail:
            'Lihat bagian akhir tiap pilihan jawaban di kertas: apakah berakhiran `~을 지적하고 있다` (menyorot masalah), `~을 권유하고 있다` (mengajak/menyarankan), atau `~에 동의하고 있다` (menyetujui). Ini mengarahkan fokus telinga secara presisi!',
        },
      ],
      formulasOrTemplates: [
        'Pujian sementara (`-기는 하지만 / -기는 한데`) + Kritik (`오히려 / 좀 ~한 것 같아요`) ⇒ Maksudnya KEBERATAN / MINTA REVISI!',
        'Pewawancara bertanya A? → Narasumber: `그보다는 B가 더...` ⇒ Pilihan benar selalu B, bukan A!',
      ],
      signalWords: [
        { term: '그보다는 / 오히려', meaning: 'Daripada itu / Justru sebaliknya (membelokkan fokus jawaban!)' },
        { term: '~(으)ㄹ 텐데요', meaning: 'Khawatirnya nanti akan... (saran halus agar diperbaiki)' },
        { term: '문제는 바로 ~에 있다', meaning: 'Inti masalahnya tepat berada di...' },
        { term: '아쉬운 점은 / 한계는', meaning: 'Hal yang disayangkan / keterbatasannya adalah...' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Audio HOTS TOPIK II: Maksud Tersirat Pembicara & Koreksi Opini',
      dialogueLines: [
        {
          speaker: '사회자 (Moderator)',
          role: 'female',
          text: '박사님, 최근 어린이 도서관 이용자가 줄어든 가장 큰 원인이 전자책 때문이라는 의견이 많습니다. 어떻게 보십니까?',
          translationId: 'Doktor, akhir-akhir ini banyak pendapat bahwa penyebab terbesar berkurangnya pengunjung perpustakaan anak adalah e-book. Bagaimana pandangan Anda?',
        },
        {
          speaker: '박사 (Pakar)',
          role: 'male',
          text: '물론 기기의 영향도 전혀 없지는 않습니다. 하지만 그보다는 개관 시간이 맞벌이 부모의 퇴근 시간보다 너무 일러서 아이를 데려오기 어렵다는 점이 더 큰 원인입니다.',
          translationId: 'Tentu pengaruh gawai tidak sepenuhnya nol. Namun daripada itu, fakta bahwa jam buka tutup terlalu awal dibanding jam pulang kerja orang tua sehingga sulit mengantar anak adalah penyebab yang jauh lebih besar.',
        },
      ],
      questionPrompt: '이 담화에서 박사의 중심 생각으로 가장 알맞은 것은?',
      choices: [
        '① 전자책이 보급되어 어린이 도서관이 더 이상 필요 없다.',
        '② 도서관 이용자가 줄어든 주된 이유는 운영 시간의 한계 때문이다.',
        '③ 맞벌이 부모들은 아이들에게 전자책만 읽히고 싶어 한다.',
        '④ 도서관 안의 디지털 기기 수를 지금보다 대폭 줄여야 한다.',
      ],
      correctAnswerLabel: '② 도서관 이용자가 줄어든 주된 이유는 운영 시간의 한계 때문이다.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tandai Pendapat Pancingan Moderator',
          detail:
            'Moderator menyebut teori umum: berkurangnya pengunjung disebabkan e-book (`전자책 때문`). Itu umpan!',
        },
        {
          stepTitle: 'Langkah 2 — Tangkap Sinyal Koreksi Narasumber (`하지만 그보다는`)',
          detail:
            'Pakar mengakui sebentar ("pengaruh gawai memang ada"), lalu membalik dengan `하지만 그보다는` (= namun daripada itu): jam buka terlalu sore/pendek bagi orang tua bekerja (`개관 시간이 너무 일러서... 더 큰 원인입니다`).',
        },
        {
          stepTitle: 'Langkah 3 — Pilih Parafrase Penyebab Utama di Opsi ②',
          detail:
            'Opsi ② memparafrase `개관 시간` menjadi `운영 시간의 한계`(keterbatasan jam operasional).',
        },
      ],
      distractorAnalysis: [
        'Opsi ① salah: Mengambil kesimpulan ekstrem tentang e-book.',
        'Opsi ③ salah: Mengubah fakta jam pulang kerja orang tua menjadi keinginan membaca e-book.',
        'Opsi ④ salah: Tidak ada pembahasan pengurangan jumlah gawai di dalam perpustakaan.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Selalu periksa kata kerja terakhir di opsi (`중단하다 / 확대하다 / 수정하다`) agar tidak tertukar maksud saran pembicara.',
        'Jika pembicara berkata `~기는요`(ah masa sih/tidak kok), itu selalu menyangkal pujian atau anggapan lawan bicara secara sopan.',
      ],
      commonTraps: [
        'Memilih opsi yang mengulang topik pertanyaan pembawa acara padahal narasumber sudah membantahnya.',
        'Salah memahami ungkapan negatif-positif `전혀 없지는 않습니다`(tidak sepenuhnya nol = memang ada sedikit, BUKAN sama sekali tidak ada!).',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "Negasi Ganda Halus" (`없지는 않다` / `모르지는 않다`)',
          baitPattern: 'Pakar: "비용 부담이 전혀 없지는 않지만 장기적 이익이 훨씬 큽니다."',
          whyItTraps:
            'Mendengar `전혀` + `없지`, peserta langsung mengira pembicara menyatakan "sama sekali tidak ada beban biaya".',
          counterStrategy:
            'Ingat rumus matematika bahasa Korea: `없지(않다) + 않다` = Min × Min = ADA (meski sedikit)!',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ko-list-la-chk1',
          question: 'Jika pewawancara berkata "Apakah alasannya karena X?" lalu narasumber menjawab "그것도 그렇지만 그보다는 Y가 문제지요", mana inti pendapat narasumber?',
          choices: ['1. Hanya X', '2. Masalah utamanya adalah Y', '3. Baik X maupun Y bukan masalah'],
          correctIndex: 1,
          explanation: '`그보다는 Y`(daripada itu, yang lebih menjadi masalah adalah Y) menggeser fokus jawaban sepenuhnya ke Y.',
        },
        {
          id: 'ko-list-la-chk2',
          question: 'Apa maksud atasan jika berkata "발표 자료의 글씨가 너무 작아서 뒷자리에서는 잘 안 보일 텐데요"?',
          choices: [
            '1. Memuji ukuran huruf presentasi yang rapi.',
            '2. Meminta agar ukuran huruf pada bahan presentasi diperbesar.',
            '3. Meminta peserta pindah ke barisan depan.',
          ],
          correctIndex: 1,
          explanation: 'Akhiran `-ㄹ 텐데요` menyatakan kekhawatiran masalah agar bawahan segera memperbaikinya (memperbesar huruf).',
        },
      ],
    },
    practice: {
      instructions: 'Putar audio wawancara dan diskusi TOPIK II berikut untuk menentukan maksud pembicara serta gagasan intinya.',
      drillVariantId: 'topik-2',
      drillSectionId: 'listening',
      drillSubTypeId: 'topik2-l-detail',
      questions: [
        {
          id: 'ko-list-la-q1',
          dialogueLines: [
            {
              speaker: '여자 (Rekan)',
              role: 'female',
              text: '민수 씨, 이번 행사 홍보 포스터 초안 다 나왔어요? 색감이 아주 눈에 잘 띄던데요.',
              translationId: 'Minsu, draf poster promosi acara kali ini sudah keluar semua? Warnanya kelihatan mencolok mata sekali lho.',
            },
            {
              speaker: '남자 (Minsu)',
              role: 'male',
              text: '네, 색감은 마음에 드는데 행사 날짜와 장소 글씨가 너무 작아서 한눈에 잘 안 들어올 것 같아요. 수정 좀 부탁해야겠어요.',
              translationId: 'Ya, warnanya saya suka, tapi tulisan tanggal dan tempat acara terlalu kecil jadi rasanya tidak langsung terbaca sekilas. Saya harus minta revisi sedikit.',
            },
          ],
          prompt: '남자가 이어서 할 행동으로 가장 알맞은 것은?',
          choices: [
            '① 포스터의 배경 색상을 전부 바꾼다.',
            '② 날짜와 장소의 글자 크기를 키우도록 수정을 요청한다.',
            '③ 홍보 포스터 제작을 취소하고 문자로 안내한다.',
            '④ 행사 날짜를 다음 주로 연기한다.',
          ],
          correctIndex: 1,
          explanationId: 'Minsu puas dengan warna (`색감은 마음에 드는데`), tetapi menilai tulisan tanggal/tempat terlalu kecil sehingga perlu minta revisi (`수정 좀 부탁해야겠어요`).',
        },
        {
          id: 'ko-list-la-q2',
          dialogueLines: [
            {
              speaker: '기자 (Reporter)',
              role: 'female',
              text: '새로 도입된 무인 주문기 덕분에 매장 대기 시간이 많이 줄었다고 하던데요.',
              translationId: 'Katanya berkat mesin pesan otomatis yang baru diterapkan, waktu tunggu toko jauh berkurang ya.',
            },
            {
              speaker: '전문가 (Ahli)',
              role: 'male',
              text: '젊은 층에게는 분명 편리해졌습니다. 하지만 디지털 기기에 익숙하지 않은 어르신들은 오히려 주문을 포기하고 돌아가는 사례도 늘고 있어 보완책이 필요합니다.',
              translationId: 'Bagi kalangan muda jelas menjadi praktis. Namun bagi lansia yang tidak terbiasa dengan perangkat digital, kasus menyerah memesan lalu pulang justru meningkat sehingga perlu langkah penyempurnaan.',
            },
          ],
          prompt: '전문가의 말한 의도로 가장 알맞은 것은?',
          choices: [
            '① 무인 주문기의 혜택을 모든 세대가 똑같이 누리고 있음을 알리려고',
            '② 무인 주문기 도입 과정에서 소외되는 계층을 위한 대책 필요성을 강조하려고',
            '③ 매장 대기 시간이 오히려 길어졌다는 통계를 비판하려고',
            '④ 어르신들에게 스마트폰 사용법을 금지해야 한다고 주장하려고',
          ],
          correctIndex: 1,
          explanationId: 'Setelah kata pembalik `하지만`, ahli menyorot lansia yang kesulitan (`어르신들은 오히려... 돌아가는 사례`) dan menutup dengan perlunya solusi pelengkap (`보완책이 필요합니다`).',
        },
        {
          id: 'ko-list-la-q3',
          dialogueLines: [
            {
              speaker: '교수 (Dosen)',
              role: 'male',
              text: '지현 씨, 논문 주제는 참 참신해요. 다만 참고 문헌이 대부분 십 년 전 자료라서 최근 연구 흐름을 반영하기에는 조금 부족해 보이네요.',
              translationId: 'Jihyun, topik skripsimu sangat segar/baru. Hanya saja daftar pustakanya sebagian besar terbitan sepuluh tahun lalu, sehingga tampak agak kurang untuk mencerminkan arus riset terbaru.',
            },
          ],
          prompt: '교수가 지현 씨에게 말한 의도는 무엇입니까?',
          choices: [
            '① 논문 주제를 완전히 다른 분야로 바꾸라고 지시하려고',
            '② 최근에 발표된 최신 참고 자료를 추가로 조사하도록 권하려고',
            '③ 십 년 전 자료만 남기고 나머지 문헌을 삭제하라고 하려고',
            '④ 논문이 이미 완벽하므로 바로 제출하라고 격려하려고',
          ],
          correctIndex: 1,
          explanationId: 'Frasa `다만 ~ 부족해 보이네요`(hanya saja... tampak kurang mencerminkan riset terkini) merupakan masukan pembimbing agar mahasiswa menambah referensi penelitian terbaru.',
        },
      ],
    },
  },

  {
    id: 'ko-grammar-indirect-conditionals',
    language: 'ko',
    skill: 'grammar',
    examTags: ['topik-2', 'topik-1'],
    order: 2,
    code: 'MBP-02',
    title: 'Kalimat Tidak Langsung (-다고/-냐고/-자고/-라고), Kontraksi (-대요) & Pola HOTS (-다가는 · -(으)ㄹ 뻔했다)',
    subtitle:
      'Kuasai aturan mengutip ucapan orang lain dalam bahasa Korea dari bentuk baku hingga kontraksi percakapan sehari-hari, plus pola peringatan & nyaris celaka di TOPIK II.',
    estimatedMinutes: 16,
    targetSecPerItem: 35,
    passMinPct: 75,
    concept: {
      overview:
        'Kalimat tidak langsung (`간접 화법`) adalah tulang punggung soal mendengar, membaca berita, hingga menulis esai TOPIK. Kesalahan memilih penanda kutip (pernyataan `-다고`, pertanyaan `-냐고`, ajakan `-자고`, perintah `-(으)라고`) langsung mengacaukan arti kalimat!',
      whatExaminersTest:
        'Ketepatan konjugasi pengutipan berdasarkan jenis kalimat asal (Kata Kerja vs Kata Sifat vs Kata Benda), bentuk singkat lisan (`-대요 / -냬요 / -재요 / -래요`), serta nuansa peringatan negatif `-다가는` dan hampir terjadi `-(으)ㄹ 뻔했다`.',
      beginnerFoundation: {
        intuition:
          'Bayangkan Anda menjadi pembawa pesan untuk 4 jenis kalimat berbeda! Bahasa Korea memberi 4 "stiker akhiran" sesuai maksud kalimat aslinya: (1) Cerita/Fakta biasa → `-다고 하다`; (2) Pertanyaan → `-(으)냐고 하다`; (3) Ajakan "Yuk!" → `-자고 하다`; (4) Perintah/Tolong → `-(으)라고 하다`!',
        analogy:
          'Dalam bahasa sehari-hari, orang Korea menyingkat `-다고 해요` menjadi `-대요`, `-자고 해요` menjadi `-재요`, dan `-(으)라고 해요` menjadi `-래요`! Jadi huruf vokal terakhirnya tinggal menyalin huruf vokal asalnya (다→대, 자→재, 라→래, 냐→냬)!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Tentukan jenis kalimat yang dikutip: Pernyataan = `-다고`, Pertanyaan = `-냐고`, Ajakan = `-자고`, Perintah = `-(으)라고`.',
          'Langkah 2 (Menengah): Hafalkan aturan spesial Kata Kerja sekarang (`먹는다 / 간다`) pada pernyataan memakai `-ㄴ/는다고 하다`, sedangkan Kata Sifat (`예쁘다 / 바쁘다`) langsung `-다고 하다` tanpa `ㄴ/는`! Untuk Kata Benda pakai `-(이)라고 하다`!',
          'Langkah 3 (HOTS): Bedakan dua jebakan besar: (a) Permintaan "minta berikan ke SAYA/KITA" (`달라고 하다`) vs "berikan ke ORANG LAIN" (`주라고 하다`); (b) `-다가는`(kalau terus begitu nanti akibatnya buruk!) vs `-(으)ㄹ 뻔했다`(nyaris saja celaka/terjadi, untung tidak!).',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Membedakan 4 bentuk kutipan dasar & kontraksi lisan (`-대요/-래요`).',
          sample: '친구가 내일 비가 온다고 했어요 (= 온대요).  |  선생님이 조용히 하라고 하셨어요 (= 하래요).',
          breakdown:
            'Klausa 1 pernyataan fakta (`비가 오다` + KK → `온다고`). Klausa 2 perintah (`조용히 하다` → `하라고`).',
        },
        {
          level: 'Menengah',
          focus: 'Kata kerja "memberi" dalam kutipan perintah (`달라고 하다` vs `주라고 하다`).',
          sample: '동생이 나에게 물을 달라고 했다.  vs  엄마가 동생에게 물을 주라고 하셨다.',
          breakdown:
            'Jika si peminta meminta sesuatu UNTUK DIRINYA SENDIRI (`나한테 줘!`), kutipannya WAJIB pakai `달라고 하다` (bukan 주라고!).',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Konjungsi syarat negatif `-다가는` & penyesalan/nyaris terjadi `-(으)ㄹ 뻔했다` / `-(으)ㄹ걸 그랬다`.',
          sample: '그렇게 계속 밤을 새우다가는 건강을 해칠 수 있어요.  |  하마터면 지각할 뻔했어요.',
          breakdown:
            '`-다가는` selalu menyambung kebiasaan berulang di depan dengan KONSEKUENSI BURUK di belakang. `-(으)ㄹ 뻔했다` sering ditemani `하마터면`(nyaris saja) dan hanya untuk kejadian masa lalu yang TIDAK JADI terjadi!',
        },
      ],
      corePoints: [
        {
          heading: '1. Tabel Emas Konjugasi Kutipan Pernyataan (`-다고`)',
          detail:
            'Kata Kerja (Kini): `V-ㄴ/는다고` (먹는다고, 간다고). Kata Sifat (Kini): `A-다고` (크다고, 좋다고 — TANPA ㄴ/는!). Lampau (KK/KS): `-았/었다고`. Kata Benda: `N(이)라고`. Ingat: di TOPIK II sering memalsukan KS menjadi `크는다고` (SALAH!).',
        },
        {
          heading: '2. Perbedaan Halus `-다가는` vs `-으면`',
          detail:
            'Kalau `-(으)면` bisa untuk hasil positif maupun negatif ("Jika belajar giat, akan lulus"), maka `-다가는` KHUSUS untuk "Jika perilaku/keadaan ini terus berlanjut, akibat BURUK/tak diinginkan akan terjadi!"',
        },
      ],
      formulasOrTemplates: [
        'Pernyataan: V + ㄴ/는다고 | A + 다고 | N + (이)라고  (Kontraksi lisan: -대요 / -(이)래요)',
        'Ajakan: V + 자고 (-재요)  |  Perintah: V + (으)라고 (-래요)  |  Tanya: V/A + (으)냐고 (-냬요)',
        'Nyaris Terjadi (tak jadi kejadian): (하마터면) + V-(으)ㄹ 뻔했다',
      ],
      signalWords: [
        { term: '~(이)라고 하다 / ~대요', meaning: 'Konon / katanya (mengutip ucapan atau definisi resmi)' },
        { term: '달라고 하다 vs 주라고 하다', meaning: 'Minta diberi untuk diri sendiri vs Menyuruh memberi ke pihak ke-3' },
        { term: '~다가는', meaning: 'Kalau terus begitu nanti bisa... (selalu berakibat negatif!)' },
        { term: '하마터면 ~ㄹ 뻔했다', meaning: 'Nyaris saja / hampir saja (untung tidak kejadian)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Tata Bahasa HOTS TOPIK: 달라고 vs 주라고 & -다고',
      stimulusText: '동생이 백화점에서 가방을 사 (      ) 엄마에게 계속 졸랐다.',
      stimulusTranslationId: 'Adik terus merengek kepada ibu agar dibelikan tas di pusat perbelanjaan.',
      questionPrompt: '(      )에 들어갈 가장 알맞은 것을 고르십시오.',
      choices: ['① 달라고', '② 주라고', '③ 사자고', '④ 사냐고'],
      correctAnswerLabel: '① 달라고',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Identifikasi Siapa Penerima Manfaat dalam Kutipan',
          detail:
            'Adik (`동생`) merengek (`졸랐다` = meminta terus) kepada ibu (`엄마에게`) supaya dibelikan tas untuk SI ADIK SENDIRI ("Bu, belikan AKU tas!").',
        },
        {
          stepTitle: 'Langkah 2 — Terapkan Aturan Kutipan "Untuk Diri Sendiri"',
          detail:
            'Dalam kalimat langsung, ucapan adik adalah「사 주세요」(tolong belikan untuk saya). Saat diubah menjadi kalimat tidak langsung di mana penerima adalah pelaku kutipan (`동생`), kata `주다` WAJIB berubah menjadi `달라고` (`사 달라고`)!',
        },
        {
          stepTitle: 'Langkah 3 — Eliminasi Pengecoh',
          detail:
            '② `주라고` dipakai jika ibu menyuruh kakak membelikan untuk adik (pihak ketiga). ③ `-자고` adalah ajakan ("yuk beli bersama"), dan ④ `-냐고` adalah pertanyaan.',
        },
      ],
      distractorAnalysis: [
        '② 주라고 salah: Berarti meminta seseorang memberi kepada orang lain (bukan si pembicara/peminta itu sendiri).',
        '③ 사자고 salah: Ajakan "ayo beli bersama", tidak cocok dengan kata kerja `졸랐다` (merengek minta dibelikan).',
        '④ 사냐고 salah: Bentuk tanya "apakah beli?".',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Begitu melihat pilihan `-다가는`, cek klausa belakangnya: apakah hasilnya BURUK (sakit, rugi, gagal, terlambat)? Jika hasilnya baik/positif, langsung coret `-다가는`!',
        'Pada kalimat tidak langsung untuk Kata Sifat + `다고`, pastikan TIDAK ada sisipan `ㄴ/는` (contoh benar: `바쁘다고 했어요`, bukan `바쁜다고`).',
      ],
      commonTraps: [
        'Tertukar `달라고` vs `주라고` saat mengerjakan soal tata bahasa TOPIK I & II.',
        'Memakai bentuk tanya `-냐고` padahal ujung kalimatnya adalah menyampaikan berita/perintah.',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan Kontraksi Homofon Lisan (`-래요` dari `-라고` vs `-(이)라고`)',
          baitPattern: 'Dialog: "내일 회의가 취소됐대요." vs "신입 사원이 김민수 씨래요."',
          whyItTraps:
            'Kedua bentuk pendek berakhir serupa di telinga pemula (`-대요 / -래요`), padahal `-대요` berasal dari kata kerja/sifat (`취소됐다고 해요`) sedangkan `-(이)래요` berasal dari kata benda (`김민수 씨라고 해요`) atau perintah (`오라고 해요` → `오래요`)!',
          counterStrategy:
            'Lihat kata tepat sebelum `-대/-래`: jika kata benda/nama → `-(이)래요` (katanya adalah X); jika akar kata kerja + perintah → `-래요` (disuruh melakukan); jika kalimat berita biasa → `-대요`!',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ko-gram-ic-chk1',
          question: 'Manakah kalimat kutipan tidak langsung yang BENAR untuk kata sifat「조용하다」(tenang)?',
          choices: [
            '1. 도서관이 아주 조용는다고 했어요.',
            '2. 도서관이 아주 조용하다고 했어요.',
            '3. 도서관이 아주 조용하라고 했어요.',
          ],
          correctIndex: 1,
          explanation: 'Untuk pernyataan Kata Sifat (`조용하다`), langsung tempel `-다고` tanpa sisipan `ㄴ/는`.',
        },
        {
          id: 'ko-gram-ic-chk2',
          question: 'Kalimat mana yang paling tepat memakai pola `-다가는`?',
          choices: [
            '1. 매일 꾸준히 운동하다가는 건강해질 거예요.',
            '2. 밤늦게까지 게임을 하다가는 내일 시험을 망칠 거예요.',
            '3. 열심히 공부하다가는 장학금을 받을 거예요.',
          ],
          correctIndex: 1,
          explanation: '`-다가는` khusus memperingatkan akibat BURUK/negatif jika suatu tindakan diteruskan (`시험을 망치다` = mengacaukan ujian).',
        },
      ],
    },
    practice: {
      instructions: 'Pilih bentuk kalimat tidak langsung atau pola HOTS paling tepat untuk melengkapi 3 soal TOPIK berikut.',
      drillVariantId: 'topik-2',
      drillSectionId: 'reading',
      drillSubTypeId: 'topik2-r-grammar',
      questions: [
        {
          id: 'ko-gram-ic-q1',
          stimulusText: '아침에 급하게 뛰어가다가 계단에서 하마터면 (      ).',
          stimulusTranslationId: 'Pagi tadi saat berlari terburu-buru, aku nyaris saja terjatuh di tangga.',
          prompt: '(      )에 들어갈 가장 알맞은 것을 고르십시오.',
          choices: ['① 넘어질 뻔했다', '② 넘어지곤 했다', '③ 넘어질 만하다', '④ 넘어진 셈이다'],
          correctIndex: 0,
          explanationId: 'Kata keterangan `하마터면` (nyaris/hampir saja) selalu berpasangan dengan `-(으)ㄹ 뻔했다` untuk peristiwa nyaris terjadi.',
        },
        {
          id: 'ko-gram-ic-q2',
          stimulusText: '선배가 나에게 내일까지 발표 자료를 꼭 (      ) 부탁했다.',
          stimulusTranslationId: 'Senior meminta kepadaku agar mengirim materi presentasi paling lambat besok.',
          prompt: '(      )에 들어갈 가장 알맞은 것을 고르십시오.',
          choices: ['① 보내다고', '② 보내자고', '③ 보내라고', '④ 보내냐고'],
          correctIndex: 2,
          explanationId: 'Kata kerja belakang `부탁했다` (meminta tolong kepada saya) menuntut kutipan perintah/permohonan `보내다` + `-(으)라고` → `보내라고`.',
        },
        {
          id: 'ko-gram-ic-q3',
          stimulusText: '준비를 철저히 하지 않고 사업을 시작(      ) 큰 손해를 보기 쉽다.',
          stimulusTranslationId: 'Jika terus memulai bisnis tanpa persiapan matang, mudah sekali mengalami kerugian besar.',
          prompt: '(      )에 들어갈 가장 알맞은 것을 고르십시오.',
          choices: ['① 하다가는', '② 하더니', '③ 하도록', '④ 하는 대신에'],
          correctIndex: 0,
          explanationId: 'Syarat kondisi keliru di depan yang berujung akibat buruk (`큰 손해를 보기 쉽다`) tepat memakai `-다가는` (`시작하다가는`).',
        },
      ],
    },
  },

  {
    id: 'ko-vocab-idiom-proverb',
    language: 'ko',
    skill: 'vocab',
    examTags: ['topik-2', 'topik-1'],
    order: 2,
    code: 'EHW-02',
    title: 'Ungkapan Idiomatik (관용어), Peribahasa (속담) & Kata Nuansa HOTS TOPIK II',
    subtitle:
      'Pahami mengapa `눈이 높다` bukan berarti "mata tinggi" dan kuasai idiom tubuh + peribahasa resmi yang wajib keluar di soal membaca & mendengar TOPIK II.',
    estimatedMinutes: 14,
    targetSecPerItem: 30,
    passMinPct: 75,
    concept: {
      overview:
        'Soal TOPIK II 읽기 No. 3–4 dan 듣기 dialog sering menguji `관용어` (idiom anggota tubuh seperti 눈, 손, 발, 귀, 입, 마음) serta `속담` (peribahasa seperti `가는 말이 고와야 오는 말이 곱다`). Jika diterjemahkan per kata, maknanya langsung meleset jauh!',
      whatExaminersTest:
        'Pemahaman arti kiasan idiom paling produktif dan kemampuan mengganti ungkapan figuratif dengan sinonim langsungnya di dalam kalimat berita maupun percakapan.',
      beginnerFoundation: {
        intuition:
          'Orang Korea suka memakai bagian tubuh (mata = selera/pandangan, tangan = usaha/bantuan, kaki = pergaulan/kebiasaan, telinga = pendengaran) untuk menggambarkan sifat manusia. Begitu tahu kata "jembatan" bagian tubuhnya, Anda tidak perlu menghafal membabi buta!',
        analogy:
          'Anggap anggota tubuh sebagai kode emosi: 눈 (Mata) = standar/selera/perhatian; 손 (Tangan) = bantuan/kerja sama/berhenti; 발 (Kaki) = jejaring teman/langkah; 귀 (Telinga) = mudah terpengaruh/bosan mendengar!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Kuasai 4 idiom "Mata" (`눈`) paling sering: `눈이 높다` (standar/selera tinggi), `눈을 감아주다` (menutup mata = memaklumi/memaafkan kesalahan), `눈에 띄다` (mencolok terlihat), `눈 코 뜰 새 없다` (sibuk luar biasa tak sempat bernapas!).',
          'Langkah 2 (Menengah): Kuasai idiom "Tangan & Kaki" (`손` & `발`): `손을 잡다` (bergandengan tangan = bekerja sama), `손을 떼다` (melepas tangan = berhenti terlibat), `발이 넓다` (kakinya lebar = banyak kenalan/relasi), `발을 끊다` (memutus langkah = berhenti berkunjung).',
          'Langkah 3 (HOTS): Bedakan pasangan mirip bernuansa berlawanan: `귀가 얇다` (telinga tipis = mudah percaya/terhasut omongan orang) vs `귀에 못이 박히다` (telinga dipaku = bosan mendengar nasihat yang diulang terus)!',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Mengenal arti kiasan idiom tubuh dasar di percakapan sehari-hari.',
          sample: '우리 회사 대리님은 발이 넓어서 모르는 사람이 없어요.',
          breakdown:
            '`발이 넓다` bukan ukuran sepatu besar, melainkan "pergaulannya sangat luas / banyak kenalan".',
        },
        {
          level: 'Menengah',
          focus: 'Mengganti bagian bergaris bawah di soal TOPIK II No. 1–4 dengan sinonim lugas.',
          sample: '오랜 논의 끝에 양측이 결국 <u>손을 잡기로</u> 했다.  =  협력하기로 (sepakat bekerja sama)',
          breakdown:
            'Soal TOPIK II No. 3–4 sering menggarisbawahi idiom lalu meminta kata/frasa pengganti bermakna sama (`협력하다`, `중단하다`, `망설이다`).',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Menghubungkan situasi teks dengan Peribahasa (`속담`) & Hanja 4-karakter (`사자성어`).',
          sample: '작은 습관이라도 모이면 큰 차이를 만든다.  =  티끌 모아 태산 (Debu terkumpul jadi gunung besar).',
          breakdown:
            'Wajib membedakan peribahasa yang nadanya mirip! Misal: `티끌 모아 태산` (hemat/konsisten kecil → hasil besar) vs `소 잃고 외양간 고치다` (menyesal memperbaiki setelah terlambat/rusak).',
        },
      ],
      corePoints: [
        {
          heading: '1. Kelompok Idiom "Tangan/Kaki/Mulut" Paling Sering di Ujian',
          detail:
            '`입이 무겁다` (mulut berat = pandai menjaga rahasia) ↔ `입이 가볍다` (ember/bocor rahasia). `손이 크다` (tangan besar = dermawan/memasak porsi sangat banyak). `발목을 잡다` (menangkap pergelangan kaki = menghambat kemajuan).',
        },
        {
          heading: '2. Lima Peribahasa (속담) Favorit TOPIK II',
          detail:
            '1) `백지장도 맞들면 낫다` (kertas putih ringan pun lebih baik diangkat berdua = gotong royong); 2) `시작이 반이다` (memulai sudah setengah jalan); 3) `낮말은 새가 듣고 밤말은 쥐가 듣는다` (dinding punya telinga, hati-hati bicara); 4) `천 리 길도 한 걸음부터` (perjalanan 1000 ri dimulai 1 langkah); 5) `그림의 떡` (kue di dalam gambar = hal bagus tapi mustahil didapat).',
        },
      ],
      formulasOrTemplates: [
        '눈 (Mata): 높다 (selera tinggi) | 띄다 (mencolok) | 감아주다 (memaklumi/memaafkan)',
        '귀 (Telinga): 얇다 (mudah terpengaruh) | 기울이다 (mendengarkan dengan saksama) | 못이 박히다 (bosan dengar)',
      ],
      signalWords: [
        { term: '발이 넓다 / 발을 끊다', meaning: 'Relasi luas / Berhenti datang ke tempat tertentu' },
        { term: '손을 떼다 / 손을 잡다', meaning: 'Berhenti ikut campur / Bekerja sama' },
        { term: '그림의 떡', meaning: 'Kue di gambar (menarik tapi tak bisa dimiliki/dinikmati)' },
        { term: '소 잃고 외양간 고치다', meaning: 'Sudah kehilangan sapi baru perbaiki kandang (terlambat!)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Soal Kosakata TOPIK II: Mengganti Idiom Bergaris Bawah',
      stimulusText: '김 과장은 요즘 새 프로젝트 때문에 <u>눈코 뜰 새 없이</u> 바쁘게 지낸다.',
      stimulusTranslationId: 'Kepala Seksi Kim akhir-akhir ini hidup sangat sibuk tanpa sempat membuka mata dan hidung karena proyek baru.',
      questionPrompt: '밑줄 친 부분과 의미가 같은 것을 고르십시오.',
      choices: [
        '① 정신없이',
        '② 여유롭게',
        '③ 게으르게',
        '④ 조심스럽게',
      ],
      correctAnswerLabel: '① 정신없이',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Arti Kiasan Idiom「눈코 뜰 새 없다」',
          detail:
            'Secara literal "tidak punya celah untuk membuka mata dan hidung". Secara idiomatik: sangat sibuk luar biasa hingga tidak punya waktu istirahat.',
        },
        {
          stepTitle: 'Langkah 2 — Cocokkan dengan Kata Keterangan di Belakangnya',
          detail:
            'Kata setelahnya adalah「바쁘게」(dengan sibuk). Jadi kita butuh kata keterangan yang memperkuat arti sibuk luar biasa =「정신없이」(kelabakan / super sibuk tanpa sempat berpikir hal lain).',
        },
        {
          stepTitle: 'Langkah 3 — Eliminasi Lawan Kata',
          detail:
            '② 여유롭게 (dengan santai/luang) dan ③ 게으르게 (dengan malas) berlawanan arti total; ④ 조심스럽게 (dengan hati-hati) tidak ada kaitannya dengan kesibukan.',
        },
      ],
      distractorAnalysis: [
        '② 여유롭게: Kebalikan mutlak (santai/punya waktu luang).',
        '③ 게으르게: Berarti malas, bertolak belakang dengan pekerja keras.',
        '④ 조심스럽게: Berarti berhati-hati, melenceng dari makna kesibukan.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Saat melihat `입이 무겁다` vs `입이 가볍다`, ingat saja: "mulutnya BERAT untuk terbuka" = pandai menyimpan rahasia!',
        'Untuk soal memilih peribahasa (`속담`), cocokan dulu NADA kalimat teks: apakah teks sedang menasihati kerja sama, kehati-hatian berbicara, atau penyesalan setelah kejadian?',
      ],
      commonTraps: [
        'Tertukar `귀가 얇다` (telinga tipis = gampang percaya gosip/bujukan) dengan `입이 가볍다` (mulut ringan = suka membocorkan rahasia orang).',
        'Mengira `눈을 감아주다` (menutup mata = memaafkan/meloloskan kesalahan kecil) berarti "tidur" atau "tidak peduli" secara umum.',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan Peribahasa Mirip Situasi (`백지장도 맞들면 낫다` vs `천 리 길도 한 걸음부터`)',
          baitPattern: 'Konteks: Proyek besar terkesan sulit di awal, tetapi pembicara mengajak mulai dari satu bagian kecil hari ini.',
          whyItTraps:
            'Keduanya bernada positif menyemangati! Peserta terburu-buru memilih gotong royong (`백지장도 맞들면 낫다`), padahal kalimat tidak membahas kerja sama tim melainkan LANGKAH PERTAMA!',
          counterStrategy:
            'Cari 1 kata pemicu di teks: jika menyebut `함께 / 협력`(bersama) → `백지장도 맞들면 낫다`; jika menyebut `작은 일부터 시작`(mulai dari hal kecil) → `천 리 길도 한 걸음부터` atau `시작이 반이다`.',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ko-voc-ip-chk1',
          question: 'Idiom mana yang tepat untuk orang yang "mudah terpengaruh iklan atau ucapan orang lain tanpa mengecek lagi"?',
          choices: ['1. 귀가 얇다', '2. 발이 넓다', '3. 입이 무겁다'],
          correctIndex: 0,
          explanation: '귀가 얇다 = telinganya tipis (mudah terbujuk/percaya ucapan orang lain).',
        },
        {
          id: 'ko-voc-ip-chk2',
          question: 'Apa arti kalimat「이번 한 번만 눈을 감아 주겠다」?',
          choices: [
            '1. Hanya kali ini aku akan tidur sebentar.',
            '2. Hanya kali ini aku akan memaafkan / membiarkan kesalahanmu lewat.',
            '3. Hanya kali ini aku akan menutup lampu ruangan.',
          ],
          correctIndex: 1,
          explanation: '눈을 감아 주다 = menutup mata sebelah / memaklumi dan memaafkan kesalahan seseorang.',
        },
      ],
    },
    practice: {
      instructions: 'Pilih sinonim idiom atau peribahasa yang paling tepat untuk 3 soal TOPIK II berikut.',
      drillVariantId: 'topik-2',
      drillSectionId: 'reading',
      drillSubTypeId: 'topik2-r-vocab',
      questions: [
        {
          id: 'ko-voc-ip-q1',
          stimulusText: '그 일은 내가 이미 <u>손을 뗀</u> 문제라서 더 이상 관여하지 않는다.',
          stimulusTranslationId: 'Masalah itu sudah kutinggalkan/kulepas tangannya sehingga aku tidak ikut campur lagi.',
          prompt: '밑줄 친 부분의 의미로 가장 알맞은 것은?',
          choices: [
            '① 책임을 맡아 시작한',
            '② 관련을 끊고 그만둔',
            '③ 다른 사람과 협력한',
            '④ 손으로 직접 만든',
          ],
          correctIndex: 1,
          explanationId: '`손을 떼다` berarti menarik diri / memutus keterlibatan dan berhenti mengurusi suatu urusan.',
        },
        {
          id: 'ko-voc-ip-q2',
          stimulusText: '지갑을 잃어버린 지 한 달이 지나서야 자물쇠를 새로 달다니, 정말 (      ) 격이다.',
          stimulusTranslationId: 'Baru memasang gembok baru sebulan setelah dompet hilang, benar-benar seperti...',
          prompt: '(      )에 들어갈 가장 알맞은 속담은?',
          choices: [
            '① 소 잃고 외양간 고치는',
            '② 백지장도 맞들면 낫다는',
            '③ 낮말은 새가 듣는',
            '④ 시작이 반이라는',
          ],
          correctIndex: 0,
          explanationId: 'Bertindak memperbaiki pengamanan setelah kerugian terlanjur terjadi adalah makna tepat peribahasa `소 잃고 외양간 고치다`.',
        },
        {
          id: 'ko-voc-ip-q3',
          stimulusText: '부모님께 같은 잔소리를 매일 들어서 이제는 <u>귀에 못이 박힐</u> 지경이다.',
          stimulusTranslationId: 'Karena mendengar omelan yang sama setiap hari dari orang tua, kini telingaku rasanya sampai dipaku.',
          prompt: '밑줄 친 표현이 뜻하는 상태는?',
          choices: [
            '① 같은 말을 너무 많이 들어서 지겹다',
            '② 소리가 너무 작아서 잘 안 들린다',
            '③ 좋은 소식을 듣고 매우 기쁘다',
            '④ 남의 비밀을 몰래 엿들었다',
          ],
          correctIndex: 0,
          explanationId: '`귀에 못이 박히다` bermakna sudah terlalu sering mendengar ucapan yang sama sampai hafal/bosan.',
        },
      ],
    },
  },
];
