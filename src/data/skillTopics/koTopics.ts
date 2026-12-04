import type { SkillTopicUnit } from '../../types/skillTopic';

export const KO_SKILL_TOPICS: SkillTopicUnit[] = [
  // =========================================================================
  // READING (읽기 — TOPIK I & II)
  // =========================================================================
  {
    id: 'ko-reading-main-idea',
    language: 'ko',
    skill: 'reading',
    examTags: ['topik-1', 'topik-2'],
    order: 1,
    code: 'ILG-01',
    title: 'Gagasan Utama & Kalimat Inti (중심 생각 · 주제)',
    subtitle: 'Menangkap tesis utama paragraf Korea dari kata hubung pembalik (그러나/하지만) dan akhiran rekomendasi (-아야/어야 한다).',
    estimatedMinutes: 14,
    targetSecPerItem: 75,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam TOPIK I (No. 43–70) dan TOPIK II (No. 19–50), soal 중심 생각 (gagasan utama) merupakan penyumbang poin terbesar. Karena struktur kalimat bahasa Korea berpola Subjek–Objek–Predikat (SOV), pesan utama penulis justru paling kuat di kalimat pembuka dan kalimat penutup paragraf.',
      whatExaminersTest:
        'Kemampuan membedakan informasi latar belakang/contoh dari pendapat utama penulis, serta mengenali parafrasa makna dalam bahasa Korea formal.',
      corePoints: [
        {
          heading: '1. Cari Penanda Pembalik (그러나 · 하지만 · 반면에)',
          detail:
            'Penulis TOPIK sangat sering membuka paragraf dengan fenomena umum atau sisi positif, lalu membalikkan fokus ke masalah/solusi utama setelah kata 그러나 (namun).',
        },
        {
          heading: '2. Perhatikan Akhiran Kewajiban & Evaluasi di Ujung Paragraf',
          detail:
            'Pola seperti -아야/어야 한다 (harus), -는 것이 중요하다 (penting untuk), dan -할 필요가 있다 (perlu) hampir selalu menjadi kunci jawaban soal 중심 생각.',
        },
        {
          heading: '3. Hindari Jebakan Kata yang Sama Persis tetapi Berlawanan Makna',
          detail:
            'Pengecoh sering menyalin kata benda dari teks lalu mengubah predikatnya menjadi terlalu ekstrem (항상, 모든, 전혀) atau membalik sebab-akibat.',
        },
      ],
      formulasOrTemplates: [
        'Alur Klasik TOPIK II: [Fenomena/Kelebihan] → 그러나 [Masalah] → 따라서 [Solusi -아야/어야 한다]',
        'Pola Kalimat Inti: [Topik]은/는 [Klaim Utama] -기 때문에 [Kesimpulan] -는 것이 필요하다.',
      ],
      signalWords: [
        { term: '중심 생각', meaning: 'Gagasan utama / pikiran pokok penulis' },
        { term: '그러나 / 하지만', meaning: 'Tetapi / namun (penanda belokan tesis)' },
        { term: '따라서 / 그러므로', meaning: 'Oleh karena itu (penanda kesimpulan)' },
        { term: '-아야/어야 한다', meaning: 'Harus ... (penanda rekomendasi utama)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Menangkap Gagasan Utama Teks Transportasi Kota',
      stimulusText:
        '최근 대도시를 중심으로 공유 자전거 이용자가 꾸준히 증가하고 있다. 공유 자전거는 교통 혼잡을 줄여 줄 뿐만 아니라 대기 질 개선에도 긍정적인 영향을 미친다. 그러나 이용자가 늘어남에 따라 자전거 전용 도로 부족과 무분별한 주차 문제도 제기되고 있다. 전문가들은 공유 자전거가 지속 가능한 교통수단으로 자리 잡기 위해서는 안전 인프라 확충과 성숙한 시민 의식이 뒷받침되어야 한다고 강조한다.',
      stimulusTranslationId:
        'Akhir-akhir ini pengguna sepeda berbagi di kota besar terus meningkat. Sepeda berbagi tidak hanya mengurangi kemacetan lalu lintas, tetapi juga berdampak positif pada perbaikan kualitas udara. Namun seiring bertambahnya pengguna, muncul pula masalah kurangnya jalur khusus sepeda dan parkir sembarangan. Para ahli menekankan bahwa agar sepeda berbagi menjadi transportasi berkelanjutan, perluasan infrastruktur keselamatan dan kesadaran warga yang matang harus mendukungnya.',
      questionPrompt: '이 글의 중심 생각으로 가장 알맞은 것은 무엇입니까?',
      choices: [
        '① 공유 자전거가 정착하려면 안전 인프라 확충과 성숙한 시민 의식이 필요하다.',
        '② 공유 자전거는 요금이 비싸서 대중교통을 대체할 수 없다.',
        '③ 대도시의 모든 자동차 운행을 즉시 중단해야 한다.',
        '④ 공유 자전거는 대기 오염을 심화시키는 주요 원인이다.',
      ],
      correctAnswerLabel: '① 공유 자전거가 정착하려면 안전 인프라 확충과 성숙한 시민 의식이 필요하다.',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tandai Pola Kontras «그러나»',
          detail:
            'Dua kalimat pertama hanya pengantar manfaat sepeda berbagi. Kata «그러나» (namun) membuka inti persoalan: jalur kurang & parkir sembarangan.',
        },
        {
          stepTitle: 'Langkah 2 — Kunci Predikat Kalimat Akhir',
          detail:
            'Kalimat terakhir memuat pola wajib «뒷받침되어야 한다고 강조한다» (menekankan bahwa infrastruktur keselamatan & kesadaran warga harus mendukungnya).',
        },
        {
          stepTitle: 'Langkah 3 — Cocokkan Parafrasa',
          detail:
            '«자리 잡기 위해서는 ... 뒷받침되어야 한다» diparafrasakan langsung oleh opsi ① («정착하려면 ... 필요하다»).',
        },
      ],
      distractorAnalysis: [
        'Opsi ② salah: teks tidak menyebut tarif mahal.',
        'Opsi ③ salah: terlalu ekstrem («모든 자동차 즉시 중단»).',
        'Opsi ④ salah: berlawanan fakta — teks menyebut memperbaiki kualitas udara (대기 질 개선).',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Baca pertanyaan dan 4 opsi dulu selama 10 detik sebelum membaca paragraf agar tahu kata kunci yang dicari.',
        'Jangan berhenti pada satu kata Hanja asing; lihat predikat akhir kalimat (-증가한다, -필요하다, -중요하다) untuk menangkap arah makna.',
      ],
      commonTraps: [
        'Memilih kalimat pertama mentah-mentah padahal penulis membalik arah di tengah teks dengan «그러나».',
        'Terkecoh kata negasi di akhir kalimat (-지 않는다, -기 어렵다, -에 불과하다).',
      ],
      comprehensionCheck: [
        {
          id: 'ko-read-mi-chk-1',
          question: 'Dalam paragraf TOPIK yang berpola [Kelebihan → 그러나 Masalah → 따라서 -아야 한다], bagian mana yang biasanya menjadi jawaban soal 중심 생각?',
          choices: [
            'Hanya contoh kecil di awal paragraf',
            'Kesimpulan/rekomendasi di kalimat penutup setelah 그러나/따라서',
            'Angka statistik semata',
            'Judul koran',
          ],
          correctIndex: 1,
          explanation: 'Pesan utama penulis TOPIK hampir selalu disimpulkan di bagian akhir setelah penanda kontras dan kesimpulan.',
        },
      ],
    },
    practice: {
      instructions: 'Kerjakan 3 soal 읽기 tipe Gagasan Utama & Kesesuaian Isi berikut. Klik kata Korea mana pun jika ingin melihat artinya.',
      drillVariantId: 'topik-2',
      drillSectionId: 'topik2-reading',
      questions: [
        {
          id: 'ko-read-mi-q1',
          stimulusText:
            '디지털 디톡스는 스마트폰을 완전히 버리자는 극단적인 주장이 아니다. 식사 시간이나 취침 전 한 시간만이라도 알림을 끄고 독서나 산책에 집중하는 작은 습관만으로도 정신적 여유를 회복할 수 있다.',
          stimulusTranslationId:
            'Detoks digital bukanlah klaim ekstrem untuk membuang ponsel sepenuhnya. Cukup dengan kebiasaan kecil mematikan notifikasi saat makan atau satu jam sebelum tidur untuk fokus membaca atau berjalan santai, kita dapat memulihkan ketenangan mental.',
          prompt: '이 글의 중심 생각으로 알맞은 것은?',
          choices: [
            '일상에서 일정 시간만이라도 디지털 기기 알림을 끄는 작은 습관이 정신적 휴식에 도움이 된다.',
            '모든 현대인은 스마트폰을 영구적으로 없애야 한다.',
            '식사 시간에 뉴스를 보는 것이 집중력을 높여 준다.',
            '독서보다 스마트폰 알림 확인이 휴식에 효과적이다.',
          ],
          correctIndex: 0,
          explanationId: 'Kalimat kedua menegaskan kebiasaan kecil mematikan notifikasi saat makan/sebelum tidur sudah cukup memulihkan ketenangan mental.',
        },
        {
          id: 'ko-read-mi-q2',
          stimulusText:
            '한옥의 온돌은 바닥의 돌이 열기를 오래 머금고 천천히 방출하여 적은 연료로도 밤새 따뜻함을 유지한다. 반면에 대청마루는 바닥을 띄우고 문을 열어 바람이 통하게 해 여름을 시원하게 보낼 수 있게 한다.',
          stimulusTranslationId:
            'Ondol pada Hanok menyimpan panas lama pada batu lantai dan melepaskannya perlahan sehingga tetap hangat semalaman dengan sedikit bahan bakar. Sebaliknya, Daecheongmaru meninggikan lantai dan membuka pintu agar angin mengalir membuat musim panas terasa sejuk.',
          prompt: '윗글의 내용과 같은 것은?',
          choices: [
            '한옥은 온돌과 마루의 원리를 이용해 겨울과 여름 기후에 모두 적응했다.',
            '온돌은 여름철 실내 온도를 낮추기 위한 장치이다.',
            '대청마루는 문을 모두 닫아 바람을 막는 구조이다.',
            '온돌은 서양 벽난로보다 연료를 훨씬 많이 소비한다.',
          ],
          correctIndex: 0,
          explanationId: 'Teks membandingkan fungsi Ondol (hangat di musim dingin) dan Maru (sejuk di musim panas) sebagai adaptasi dua musim.',
        },
        {
          id: 'ko-read-mi-q3',
          stimulusText:
            '서울 시민 도서관은 퇴근 후 공부하려는 직장인들을 위해 6월부터 열람실 운영 시간을 밤 열 시까지 연장한다. 다만 책 대출은 기존처럼 저녁 일곱 시까지만 가능하다.',
          stimulusTranslationId:
            'Perpustakaan Warga Seoul memperpanjang jam operasional ruang baca hingga pukul 22.00 mulai Juni demi para pekerja yang ingin belajar sepulang kerja. Namun peminjaman buku tetap hanya sampai pukul 19.00 seperti sebelumnya.',
          prompt: '이 안내의 내용과 다른 것은?',
          choices: [
            '6월부터 밤 아홉 시에도 새 책을 대출할 수 있다.',
            '6월부터 열람실은 밤 열 시까지 이용할 수 있다.',
            '직장인들의 편의를 위해 운영 시간을 늘렸다.',
            '저녁 일곱 시 전에는 책을 빌릴 수 있다.',
          ],
          correctIndex: 0,
          explanationId: 'Peminjaman buku (대출) hanya sampai pukul 19.00 («저녁 일곱 시까지만 가능»), jadi tidak bisa meminjam pukul 21.00.',
        },
      ],
    },
  },
  {
    id: 'ko-reading-detail-notice',
    language: 'ko',
    skill: 'reading',
    examTags: ['topik-1'],
    order: 2,
    code: 'ILG-02',
    title: 'Pengumuman, Urutan Kalimat & Detail (안내문 · 순서 배열)',
    subtitle: 'Membaca cepat poster, syarat pendaftaran, dan menyusun urutan 4 kalimat secara logis di TOPIK I.',
    estimatedMinutes: 12,
    targetSecPerItem: 65,
    passMinPct: 75,
    concept: {
      overview:
        'Di TOPIK I 읽기, soal pengumuman/poster dan urutan kalimat (순서 배열) adalah ladang poin cepat jika Anda mengetahui kata kunci administrasi (기간, 장소, 무료, 대상, 신청 방법) serta konjungsi pengait antar kalimat (그래서, 그런데, 그러나, 그리고).',
      whatExaminersTest:
        'Ketelitian mencocokkan tanggal/jam/biaya tanpa tertukar serta logika urutan kronologis antar kalimat.',
      corePoints: [
        {
          heading: '1. Pindai Label Kunci Pengumuman',
          detail: 'Langsung cari 일시 (tanggal/jam), 장소 (tempat), 참가비 (biaya: 무료 gratis vs 유료 berbayar), dan 신청 (pendaftaran).',
        },
        {
          heading: '2. Hukum Emas Urutan Kalimat (순서 배열)',
          detail: 'Kalimat pembuka TIDAK pernah diawali kata sambung (그래서, 그런데, 하지만) atau kata tunjuk (이, 그, 거기). Hubungkan pasangan Sebab → 그래서 atau Situasi → 그런데.',
        },
      ],
      formulasOrTemplates: [
        'Urutan Logis: [Pengenalan Topik/Waktu] → [그런데 / 하지만 Perubahan] → [그래서 Hasil/Tindakan]',
      ],
      signalWords: [
        { term: '무료 / 유료', meaning: 'Gratis / Berbayar' },
        { term: '신청 기간', meaning: 'Periode pendaftaran' },
        { term: '연기되다 / 취소되다', meaning: 'Ditunda / Dibatalkan' },
        { term: '그래서 / 그런데', meaning: 'Oleh karena itu / Namun (petunjuk urutan)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Menyusun Urutan Kalimat Logis',
      stimulusText:
        '(가) 그래서 편의점에 들어가서 새 우산을 샀습니다. (나) 오늘 아침에 집에서 나올 때는 날씨가 아주 맑았습니다. (다) 그런데 오후가 되자 갑자기 비가 내리기 시작했습니다.',
      stimulusTranslationId:
        '(가) Oleh karena itu saya masuk ke minimarket dan membeli payung baru. (나) Pagi ini saat keluar dari rumah cuacanya sangat cerah. (다) Namun ketika sore tiba, hujan mendadak mulai turun.',
      questionPrompt: '다음 문장을 순서대로 바르게 배열한 것을 고르십시오.',
      choices: ['① (나) - (다) - (가)', '② (가) - (나) - (다)', '③ (다) - (나) - (가)', '④ (나) - (가) - (다)'],
      correctAnswerLabel: '① (나) - (다) - (가)',
      walkthroughSteps: [
        { stepTitle: 'Langkah 1 — Temukan Kalimat Pembuka', detail: '(가) diawali 그래서 dan (다) diawali 그런데 → keduanya tidak bisa di depan. Maka (나) pasti kalimat pertama.' },
        { stepTitle: 'Langkah 2 — Sambungkan Kontras & Akibat', detail: 'Pagi cerah (나) → 그런데 sore hujan (다) → 그래서 beli payung (가).' },
      ],
      distractorAnalysis: [
        'Opsi ② & ③ langsung gugur karena diawali kata sambung.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Eliminasi langsung opsi urutan yang dimulai dari kalimat berkonjungsi (그래서/그런데/그래서).',
      ],
      commonTraps: [
        'Tertukar antara 연기되다 (ditunda ke hari lain) dan 취소되다 (dibatalkan sepenuhnya).',
      ],
      comprehensionCheck: [
        {
          id: 'ko-read-ord-chk-1',
          question: 'Kalimat yang diawali kata «그래서» (oleh karena itu) pada soal urutan kalimat TOPIK I berfungsi sebagai:',
          choices: [
            'Kalimat pembuka paling awal',
            'Akibat/tindakan yang menyusul kalimat sebab sebelumnya',
            'Judul teks',
            'Kalimat yang harus dihapus',
          ],
          correctIndex: 1,
          explanation: '그래서 selalu mengikat hasil/tindakan ke kalimat sebab tepat di depannya.',
        },
      ],
    },
    practice: {
      instructions: 'Kerjakan 2 soal latihan urutan kalimat & pengumuman TOPIK I berikut.',
      drillVariantId: 'topik-1',
      drillSectionId: 'topik1-reading',
      questions: [
        {
          id: 'ko-read-ord-q1',
          stimulusText:
            '우리 회사 등산 동호회는 이번 주 토요일 오전 여덟 시에 북한산에 갑니다. 참가비는 무료이지만 도시락과 물은 각자 준비해야 하며, 비가 오면 다음 주 토요일로 연기됩니다.',
          stimulusTranslationId:
            'Klub mendaki kantor kita pergi ke Gunung Bukhansan Sabtu ini pukul 08.00 pagi. Biaya pendaftaran gratis tetapi bekal dan air disiapkan masing-masing, dan jika hujan ditunda ke Sabtu depan.',
          prompt: '안내문 내용과 같은 것은?',
          choices: [
            '참가자는 점심과 물을 직접 준비해야 한다.',
            '비가 오면 행사가 완전히 취소된다.',
            '참가비를 미리 내야 등산할 수 있다.',
            '일요일 아침 여덟 시에 출발한다.',
          ],
          correctIndex: 0,
          explanationId: 'Teks menyebut «도시락과 물은 각자 준비해야 하며» (bekal dan air disiapkan masing-masing).',
        },
        {
          id: 'ko-read-ord-q2',
          stimulusText:
            '(가) 그래서 어제는 하루 종일 집에서 푹 쉬었습니다. (나) 요즘 회사 일이 너무 많아서 매일 야근을 했습니다. (다) 덕분에 오늘은 몸이 훨씬 가벼워졌습니다.',
          stimulusTranslationId:
            '(가) Jadi kemarin saya beristirahat penuh seharian di rumah. (나) Akhir-akhir ini pekerjaan kantor terlalu banyak sehingga lembur setiap hari. (다) Berkat itu hari ini badan terasa jauh lebih ringan.',
          prompt: '순서대로 바르게 배열한 것은?',
          choices: ['(나) - (가) - (다)', '(가) - (나) - (다)', '(다) - (나) - (가)', '(나) - (다) - (가)'],
          correctIndex: 0,
          explanationId: 'Latar belakang lelah lembur (나) → jadi istirahat seharian (가) → berkat istirahat badan segar (다).',
        },
      ],
    },
  },
  // =========================================================================
  // LISTENING (듣기 — TOPIK I & II)
  // =========================================================================
  {
    id: 'ko-listening-dialog-action',
    language: 'ko',
    skill: 'listening',
    examTags: ['topik-1', 'topik-2'],
    order: 3,
    code: 'DTG-01',
    title: 'Dialog, Revisi Jadwal & Tindakan Lanjutan (이어서 할 행동)',
    subtitle: 'Menangkap perubahan rencana di paruh akhir percakapan dan membedakan pelaku pria (남자) vs wanita (여자).',
    estimatedMinutes: 14,
    targetSecPerItem: 75,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam Listening TOPIK I & II, soal «이어서 할 행동» (tindakan berikutnya) dan «내용 일치» (detail kesesuaian) sangat sering memasang jebakan perubahan jadwal/tempat di kalimat ketiga atau keempat. Mendengarkan ujung kalimat terakhir pembicara adalah kunci utama.',
      whatExaminersTest:
        'Kemampuan membedakan siapa melakukan apa (남자 vs 여자), menangkap konjungsi koreksi (죄송한데, 그런데, 대신), dan memahami aturan pelafalan penghubungan bunyi (연음화).',
      corePoints: [
        {
          heading: '1. Kunci Subjek Pertanyaan Lebih Dulu (남자 vs 여자)',
          detail: 'Sebelum audio diputar, periksa apakah soal menanyakan tindakan pria (남자) atau wanita (여자) — ini kesalahan paling umum peserta.',
        },
        {
          heading: '2. Waspadai Kata Penanda Revisi',
          detail: 'Jam atau rencana pertama yang disebut hampir selalu dibatalkan setelah kata 죄송해요, 갑자기, atau 대신에 (sebagai gantinya).',
        },
        {
          heading: '3. Cari Pola Perintah/Ajakan di Kalimat Terakhir',
          detail: 'Jawaban «이어서 할 행동» biasanya terletak pada pola -아/어 오세요, -을게요, atau 먼저 ~하세요 di kalimat penutup.',
        },
      ],
      formulasOrTemplates: [
        'Pola Revisi: [Rencana Awal]기로 했는데 → 갑자기 [Halangan] → [Rencana Final]면 어떨까요? → 좋아요!',
        'Pola Aksi Lanjutan: 먼저 [Tindakan Kunci] -아/어 오세요 / 제가 [Tindakan Kunci] -을게요.',
      ],
      signalWords: [
        { term: '이어서 할 행동', meaning: 'Tindakan yang akan dilakukan selanjutnya' },
        { term: '대신(에)', meaning: 'Sebagai gantinya (penanda perubahan rencana)' },
        { term: '먼저', meaning: 'Terlebih dahulu (penanda langkah pertama)' },
        { term: '포장하다 / 가지고 가다', meaning: 'Membungkus / bawa pulang (take away)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Menangkap Perubahan Jam Pertemuan',
      dialogueLines: [
        { speaker: '수진', role: 'female', text: '민호 씨, 내일 두 시에 시청역에서 만나기로 했지요?', translationId: 'Minho, besok kita janji bertemu jam 2 di Stasiun Balai Kota kan?' },
        { speaker: '민호', role: 'male', text: '죄송해요. 갑자기 회사 회의가 생겨서 세 시 반에 끝나요. 네 시에 만나면 어떨까요?', translationId: 'Maaf, mendadak ada rapat kantor yang selesai jam 3.30. Bagaimana kalau bertemu jam 4?' },
        { speaker: '수진', role: 'female', text: '좋아요. 그럼 네 시에 시청역 앞에서 봐요.', translationId: 'Baiklah. Kalau begitu jam 4 kita bertemu di depan Stasiun Balai Kota.' },
      ],
      questionPrompt: '두 사람은 내일 몇 시에 만나기로 했습니까?',
      choices: ['① 두 시', '② 세 시 반', '③ 네 시', '④ 다섯 시'],
      correctAnswerLabel: '③ 네 시',
      walkthroughSteps: [
        { stepTitle: 'Langkah 1 — Catat 3 Angka yang Muncul', detail: '두 시 (rencana lama), 세 시 반 (rapat selesai), 네 시 (usulan baru).' },
        { stepTitle: 'Langkah 2 — Kunci Konfirmasi Akhir', detail: 'Wanita menyetujui usulan terakhir dengan «좋아요, 그럼 네 시에 봐요» → ③ 네 시.' },
      ],
      distractorAnalysis: [
        '① 두 시 adalah jadwal lama sebelum rapat muncul; ② 세 시 반 adalah jam selesai rapat, bukan jam pertemuan.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Di TOPIK II No. 1–20 audio hanya diputar 1 kali — baca 4 opsi dalam 5 detik jeda sebelum rekaman berjalan!',
      ],
      commonTraps: [
        'Memilih angka pertama yang terdengar tanpa menunggu persetujuan di akhir dialog.',
      ],
      comprehensionCheck: [
        {
          id: 'ko-list-act-chk-1',
          question: 'Pada soal «남자가 이어서 할 행동» (tindakan berikutnya yang akan dilakukan pria), di bagian mana jawaban paling sering muncul?',
          choices: [
            'Di kalimat sapaan awal («안녕하세요»)',
            'Di kalimat terakhir dengan pola «먼저 ~하세요» atau «제가 ~을게요»',
            'Di luar dialog',
            'Hanya pada judul soal',
          ],
          correctIndex: 1,
          explanation: 'Keputusan akhir dan langkah langsung berikutnya selalu disepakati di 1–2 kalimat penutup dialog.',
        },
      ],
    },
    practice: {
      instructions: 'Putar audio dialog ko-KR berikut lalu pilih jawaban paling tepat.',
      drillVariantId: 'topik-1',
      drillSectionId: 'topik1-listening',
      questions: [
        {
          id: 'ko-list-act-q1',
          dialogueLines: [
            { speaker: '남자', role: 'male', text: '이 상자를 인도네시아로 보내고 싶은데요.', translationId: 'Saya ingin mengirim kotak ini ke Indonesia.' },
            { speaker: '여자', role: 'female', text: '알겠습니다. 먼저 저쪽 책상에서 받는 분 주소와 전화번호를 적어 오세요.', translationId: 'Baik. Pertama silakan tulis alamat dan nomor telepon penerima di meja sebelah sana.' },
          ],
          prompt: '남자가 이어서 할 행동으로 알맞은 것은?',
          choices: [
            '받는 사람의 주소와 전화번호를 적는다.',
            '상자를 다시 집으로 가져간다.',
            '우체국 문을 닫고 나간다.',
            '인도네시아 친구에게 전화한다.',
          ],
          correctIndex: 0,
          explanationId: 'Petugas memberi instruksi langsung «먼저 ... 주소와 전화번호를 적어 오세요».',
        },
        {
          id: 'ko-list-act-q2',
          dialogueLines: [
            { speaker: '여자', role: 'female', text: '토요일에 같이 등산 갈래요?', translationId: 'Hari Sabtu mau mendaki bersama?' },
            { speaker: '남자', role: 'male', text: '일기 예보에서 비가 많이 온다고 했어요. 대신 미술관에 가는 게 어때요?', translationId: 'Di prakiraan cuaca katanya akan hujan deras. Bagaimana kalau sebagai gantinya kita ke galeri seni?' },
            { speaker: '여자', role: 'female', text: '좋은 생각이에요! 거기로 가요.', translationId: 'Ide bagus! Ayo ke sana.' },
          ],
          prompt: '두 사람은 토요일에 어디에 가기로 했습니까?',
          choices: ['미술관', '북한산', '영화관', '수영장'],
          correctIndex: 0,
          explanationId: 'Kata «대신» mengganti rencana mendaki (등산) menjadi galeri seni (미술관) yang disetujui wanita.',
        },
      ],
    },
  },
  // =========================================================================
  // GRAMMAR (문법 — TOPIK I & II)
  // =========================================================================
  {
    id: 'ko-grammar-connectors',
    language: 'ko',
    skill: 'grammar',
    examTags: ['topik-1', 'topik-2'],
    order: 4,
    code: 'MBP-01',
    title: 'Penghubung Sebab, Kontras & Tujuan (-아/어서 · -(으)니까 · -는 반면에)',
    subtitle: 'Membedakan aturan larangan dan nuansa emosi penghubung kalimat yang paling sering diuji di TOPIK I & II.',
    estimatedMinutes: 14,
    targetSecPerItem: 50,
    passMinPct: 75,
    concept: {
      overview:
        'Soal tata bahasa TOPIK I (No. 34–39) dan TOPIK II (No. 1–4) selalu menguji perbedaan halus antar pola yang artinya mirip di bahasa Indonesia—seperti «karena» (-아/어서 vs -(으)니까 vs -(으)로 인해 vs 덕분에 vs -는 바람에) dan «kontras» (-지만 vs -는 반면에 vs -(으)ㅁ에도 불구하고).',
      whatExaminersTest:
        'Ketepatan memilih pola berdasarkan jenis klausa belakang (perintah/ajakan), kelas kata depan (nomina vs verba), dan nuansa hasil (positif vs negatif).',
      corePoints: [
        {
          heading: '1. -아/어서 vs -(으)니까 (Wajib TOPIK I)',
          detail: 'Jika ujung kalimat berupa perintah/ajakan (-(으)세요 / -(으)ㅂ시다 / -(으)ㄹ까요), WAJIB pilih -(으)니까 dan eliminasi -아/어서.',
        },
        {
          heading: '2. 덕분에 (Hasil +) vs -는 바람에 (Hasil -)',
          detail: 'Keduanya berarti sebab, tetapi 덕분에 khusus hasil positif («berkat...»), sedangkan -는 바람에 khusus hasil negatif mendadak («gara-gara...»).',
        },
        {
          heading: '3. -(으)로 인해 (Nomina) vs -기 때문에 (Verba/Adjektiva)',
          detail: 'Perhatikan apakah kata sebelum garis kosong adalah kata benda (태풍으로 인해) atau akar kata kerja (비가 오기 때문에).',
        },
      ],
      formulasOrTemplates: [
        'Sebab + Perintah/Ajakan → V/A + (으)니까 + -(으)세요 / -(으)ㅂ시다',
        'Sebab Positif → N / V(으)ㄴ 덕분에 | Sebab Negatif Mendadak → V는 바람에',
        'Kontras Data/Dua Sisi → V는 / A(으)ㄴ 반면에',
      ],
      signalWords: [
        { term: '-(으)니까', meaning: 'Karena (boleh diikuti perintah/ajakan)' },
        { term: '덕분에', meaning: 'Berkat... (hasil positif)' },
        { term: '-는 바람에', meaning: 'Gara-gara... (hasil negatif tak terduga)' },
        { term: '-는 반면에', meaning: 'Sedangkan / sebaliknya (kontras formal)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Memilih Penghubung Berdasarkan Muatan Hasil',
      stimulusText: '갑자기 비가 쏟아지(   ) 야외 행사가 모두 취소되었다.',
      stimulusTranslationId: 'Gara-gara hujan turun tiba-tiba, seluruh acara luar ruangan dibatalkan.',
      questionPrompt: '(   )에 들어갈 가장 알맞은 것을 고르십시오.',
      choices: ['① 는 바람에', '② 는 덕분에', '③ 는 반면에', '④ 기 위해서'],
      correctAnswerLabel: '① 는 바람에',
      walkthroughSteps: [
        { stepTitle: 'Langkah 1 — Cek Jenis Kejadian Akhir', detail: '«야외 행사가 모두 취소되었다» (acara dibatalkan) adalah hasil NEGATIF.' },
        { stepTitle: 'Langkah 2 — Eliminasi Sebab Positif', detail: '덕분에 (②) hanya untuk hasil positif; 반면에 (③) untuk kontras; 기 위해서 (④) untuk tujuan. Maka jawaban pasti ① -는 바람에.' },
      ],
      distractorAnalysis: [
        '② 덕분에 salah karena acara batal bukan hal yang disyukuri.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Cek 2 titik sekaligus dalam 5 detik: (1) apakah kata depan nomina atau verba, (2) apakah ujung kalimat perintah/positif/negatif.',
      ],
      commonTraps: [
        'Menggunakan -아/어서 bersama bentuk lampau (*비가 왔어서 — SALAH, harus 비가 와서).',
      ],
      comprehensionCheck: [
        {
          id: 'ko-gram-chk-1',
          question: 'Mengapa kalimat «시간이 없어서 빨리 출발합시다» salah secara tata bahasa Korea?',
          choices: [
            'Karena -아/어서 tidak boleh diikuti kalimat ajakan (-(으)ㅂ시다), seharusnya 없으니까',
            'Karena waktu tidak bisa dihitung',
            'Karena 출발합시다 bukan kata kerja',
            'Karena harus memakai 덕분에',
          ],
          correctIndex: 0,
          explanation: 'Aturan baku TOPIK: -아/어서 tidak bisa dipasangkan dengan kalimat perintah atau ajakan.',
        },
      ],
    },
    practice: {
      instructions: 'Pilih penghubung tata bahasa Korea yang paling tepat untuk 3 soal berikut.',
      drillVariantId: 'topik-2',
      drillSectionId: 'topik2-reading',
      questions: [
        {
          id: 'ko-gram-q1',
          stimulusText: '선생님께서 꼼꼼히 지도해 주신 (   ) 시험에 합격했습니다.',
          stimulusTranslationId: 'Berkat bimbingan teliti dari guru, saya lulus ujian.',
          prompt: '(   )에 알맞은 것은?',
          choices: ['덕분에', '바람에', '반면에', '불구하고'],
          correctIndex: 0,
          explanationId: 'Lulus ujian (합격했습니다) adalah hasil positif → 덕분에.',
        },
        {
          id: 'ko-gram-q2',
          stimulusText: '20대의 이용률은 크게 증가한 (   ) 50대의 이용률은 소폭 감소했다.',
          stimulusTranslationId: 'Tingkat penggunaan usia 20-an meningkat tajam, sedangkan usia 50-an sedikit menurun.',
          prompt: '(   )에 알맞은 것은?',
          choices: ['반면에', '덕분에', '때문에', '바람에'],
          correctIndex: 0,
          explanationId: 'Perbandingan dua tren berlawanan (증가 vs 감소) memakai -(으)ㄴ 반면에.',
        },
        {
          id: 'ko-gram-q3',
          stimulusText: '날씨가 많이 (   ) 따뜻한 외투를 입고 나가세요.',
          stimulusTranslationId: 'Karena cuaca sangat dingin, keluarlah dengan memakai mantel hangat.',
          prompt: '(   )에 알맞은 것은?',
          choices: ['추우니까', '추워서', '추우려고', '춥지만'],
          correctIndex: 0,
          explanationId: 'Diakhiri kalimat perintah sopan (나가세요) → wajib -(으)니까 (춥다 → 추우니까).',
        },
      ],
    },
  },
  // =========================================================================
  // VOCABULARY (어휘 — TOPIK I & II)
  // =========================================================================
  {
    id: 'ko-vocab-hanja-collocation',
    language: 'ko',
    skill: 'vocab',
    examTags: ['topik-1', 'topik-2'],
    order: 5,
    code: 'EHW-01',
    title: 'Kosakata Akar Hanja (한자어) & Kolokasi Kunci TOPIK',
    subtitle: 'Memecahkan arti ratusan kosakata akademik TOPIK II lewat akar suku kata Hanja dan pasangan kata kerja baku.',
    estimatedMinutes: 12,
    targetSecPerItem: 45,
    passMinPct: 75,
    concept: {
      overview:
        'Sekitar 60% kosakata bacaan dan berita TOPIK II adalah kata serapan Hanja (한자어). Dengan mengenali makna suku kata inti seperti 학 (belajar), 관 (gedung), 자 (orang/otomatis), 불 (tidak), dan 화 (perubahan), Anda dapat menebak arti kata baru seketika!',
      whatExaminersTest:
        'Ketepatan kolokasi kata benda + kata kerja (mis. 영향을 미치다, 경험을 쌓다, 약속을 지키다) serta antonim berawalan 불-/비-.',
      corePoints: [
        { heading: '1. Kunci Suku Kata Hanja Produktif', detail: '학 (belajar: 학교, 학생, 유학), 관 (gedung: 도서관, 박물관, 미술관), 무 (tanpa: 무료, 무인), 불 (tidak: 불편하다, 불가능).' },
        { heading: '2. Kolokasi Wajib TOPIK', detail: '약속을 지키다 (menepati janji), 경험을 쌓다 (menimba pengalaman), 영향을 미치다 (memberi dampak), 위기를 극복하다 (mengatasi krisis).' },
      ],
      formulasOrTemplates: [
        'Kata Benda + -적이다 → Kata Sifat Formal (효과 → 효과적이다 [efektif], 긍정 → 긍정적이다 [positif])',
        'Antonim Instan: 편리하다 ↔ 불편하다 · 증가하다 ↔ 감소하다 · 장점 ↔ 단점',
      ],
      signalWords: [
        { term: '영향을 미치다', meaning: 'Memberikan dampak/pengaruh' },
        { term: '경험을 쌓다', meaning: 'Mengumpulkan pengalaman' },
        { term: '증가하다 / 감소하다', meaning: 'Meningkat / Menurun' },
        { term: '장점 / 단점', meaning: 'Kelebihan / Kekurangan' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Menebak Kolokasi Formal TOPIK II',
      stimulusText: '수면 부족은 학습 능력과 집중력에 부정적인 영향을 (   ).',
      stimulusTranslationId: 'Kurang tidur memberikan pengaruh negatif terhadap kemampuan belajar dan konsentrasi.',
      questionPrompt: '(   )에 들어갈 가장 알맞은 동사는?',
      choices: ['① 미친다', '② 마신다', '③ 입는다', '④ 닫는다'],
      correctAnswerLabel: '① 미친다',
      walkthroughSteps: [
        { stepTitle: 'Langkah 1 — Identifikasi Objek Kunci', detail: 'Objek sebelum titik-titik adalah «영향을» (pengaruh).' },
        { stepTitle: 'Langkah 2 — Pasangkan Kolokasi Baku', detail: 'Dalam bahasa Korea formal, «영향을» selalu berpasangan dengan 미치다 atau 주다 → 미친다.' },
      ],
      distractorAnalysis: [
        '② 마신다 (minum), ③ 입는다 (memakai baju), ④ 닫는다 (menutup) tidak cocok dengan objek abstrak 영향.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Hafalkan pasangan antonim sekaligus (증가↔감소, 장점↔단점, 무료↔유료, 편리↔불편) karena sangat sering keluar di grafik dan reading.',
      ],
      commonTraps: [
        'Menerjemahkan kolokasi kata per kata dari bahasa Indonesia (mis. "membangun pengalaman" memakai 쌓다, bukan 만들다).',
      ],
      comprehensionCheck: [
        {
          id: 'ko-voc-chk-1',
          question: 'Pasangan kata kerja baku untuk objek «경험을» (pengalaman) dan «약속을» (janji) secara berurutan adalah:',
          choices: ['쌓다 / 지키다', '먹다 / 닫다', '신다 / 쓰다', '타다 / 내리다'],
          correctIndex: 0,
          explanation: '경험을 쌓다 (menimba pengalaman) dan 약속을 지키다 (menepati janji) adalah kolokasi wajib TOPIK.',
        },
      ],
    },
    practice: {
      instructions: 'Uji penguasaan kolokasi dan antonim kunci TOPIK berikut.',
      drillVariantId: 'topik-2',
      drillSectionId: 'topik2-reading',
      questions: [
        {
          id: 'ko-voc-q1',
          stimulusText: '많은 기업들이 기술 혁신을 통해 경제 위기를 (   ).',
          stimulusTranslationId: 'Banyak perusahaan mengatasi krisis ekonomi melalui inovasi teknologi.',
          prompt: '(   )에 들어갈 가장 알맞은 것은?',
          choices: ['극복했다', '입학했다', '산책했다', '포장했다'],
          correctIndex: 0,
          explanationId: '위기를 극복하다 berarti mengatasi krisis.',
        },
        {
          id: 'ko-voc-q2',
          stimulusText: '온라인 강의는 시간 제약이 없다는 (   )이 있지만 집중하기 어렵다는 단점도 있다.',
          stimulusTranslationId: 'Kuliah daring memiliki kelebihan tidak terbatas waktu, tetapi juga memiliki kekurangan sulit berkonsentrasi.',
          prompt: '(   )에 들어갈 가장 알맞은 것은?',
          choices: ['장점', '원인', '날씨', '우산'],
          correctIndex: 0,
          explanationId: 'Lawan kata dari 단점 (kekurangan) adalah 장점 (kelebihan).',
        },
      ],
    },
  },
  // =========================================================================
  // WRITING (쓰기 — TOPIK II No. 53 & 54)
  // =========================================================================
  {
    id: 'ko-studio-topik2-writing',
    language: 'ko',
    skill: 'studio',
    examTags: ['topik-2'],
    order: 6,
    code: 'SSG-01',
    title: 'Menulis Grafik No. 53 & Esai No. 54 dengan 한다체 (쓰기)',
    subtitle: 'Formula baku 4 kalimat laporan survei (200–300 huruf) dan kerangka 4 paragraf esai argumentatif (600–700 huruf).',
    estimatedMinutes: 16,
    targetSecPerItem: 90,
    passMinPct: 75,
    concept: {
      overview:
        'Seksi 쓰기 TOPIK II menyumbang 100 dari 300 poin total. Soal No. 53 (30 poin) sangat mudah diraih skor 25+ jika Anda menghafal template laporan grafik dalam 한다체. Soal No. 54 (50 poin) menuntut pemenuhan tuntas 3 butir pertanyaan prompt dalam 600–700 karakter.',
      whatExaminersTest:
        'Konsistensi gaya tulis 한다체 (-ㄴ/는다, -었다, -(이)다), kelengkapan angka/poin prompt, struktur paragraf, dan variasi tata bahasa tingkat menengah–lanjut.',
      corePoints: [
        { heading: '1. Aturan Wajib 한다체 (Dilarang -요/-습니다 di No. 53–54)', detail: 'Kata kerja sekarang memakai -ㄴ/는다 (증가한다, 본다); kata kerja lampau memakai -았/었다 (조사하였다); kata sifat tetap bentuk kamus (중요하다, 크다).' },
        { heading: '2. Template 4 Kalimat Emas No. 53', detail: '(1) [Lembaga]에서 [Responden]을 대상으로 [Topik]에 대해 조사하였다. (2) 조사 결과에 따르면 [Data A]에서 [Data B]로 크게 증가하였다. (3) 원인은 첫째..., 둘째 ... -기 때문이다. (4) 앞으로 ... -할 필요가 있다.' },
        { heading: '3. Peta 4 Paragraf No. 54', detail: 'Pendahuluan (80–100 huruf) → Poin 1 (180 huruf) → Poin 2 (180 huruf) → Poin 3 + Penutup (180 huruf) = ~640 huruf ideal!' },
      ],
      formulasOrTemplates: [
        'No. 53 Pembuka: [기관]에서 [대상]을/를 대상으로 "[주제]"에 대해 조사하였다.',
        'No. 54 Penutup: 따라서 ~하기 위해서는 [Solusi] -아야/어야 할 것이다.',
      ],
      signalWords: [
        { term: '조사 결과에 따르면', meaning: 'Menurut hasil survei (wajib No. 53)' },
        { term: '-기 때문이다', meaning: 'Karena ... (penutup formal sebab)' },
        { term: '반면에', meaning: 'Sebaliknya / sedangkan' },
        { term: '따라서 ~해야 할 것이다', meaning: 'Oleh karena itu harus ... (penutup esai)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah: Mengubah Data Survei Menjadi Kalimat No. 53',
      stimulusText:
        '[조사 기관] 한국교통연구원 (서울 시민 1,000명) · [이용률] 2020년 32% → 2024년 65% (약 2배 증가) · [원인] 교통비 절감, 환경 의식 향상.',
      stimulusTranslationId:
        'Lembaga: Institut Transportasi Korea (1.000 warga Seoul) · Tingkat penggunaan: 2020 32% → 2024 65% (naik ~2×) · Penyebab: penghematan biaya & kesadaran lingkungan.',
      questionPrompt: 'Manakah kalimat laporan No. 53 yang memenuhi aturan gaya tulis 한다체 dan akurasi data?',
      choices: [
        '① 조사 결과에 따르면 이용률은 2020년 32%에서 2024년 65%로 약 2배 크게 증가하였다.',
        '② 조사 결과에 따르면 이용률은 2020년 32%에서 2024년 65%로 많이 늘었어요.',
        '③ 저는 지하철 타는 것을 좋아합니다.',
        '④ 이용률이 2020년부터 계속 감소했습니다.',
      ],
      correctAnswerLabel: '① 조사 결과에 따르면 이용률은 2020년 32%에서 2024년 65%로 약 2배 크게 증가하였다.',
      walkthroughSteps: [
        { stepTitle: 'Langkah 1 — Cek Register 한다체', detail: 'Opsi ② memakai -었어요 dan ③ memakai -합니다 → langsung gugur untuk No. 53.' },
        { stepTitle: 'Langkah 2 — Cek Arah Data', detail: '32% → 65% adalah kenaikan (증가), bukan penurunan (감소 di ④). Opsi ① tepat 100%.' },
      ],
      distractorAnalysis: [
        '② & ③ salah register; ④ salah arah data.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Alokasikan tepat 15 menit untuk No. 53 dan 25 menit untuk No. 54 agar tidak kehabisan waktu di paragraf penutup.',
      ],
      commonTraps: [
        'Menulis «필요한다» — padahal 필요하다 adalah kata sifat sehingga bentuk 한다체-nya tetap «필요하다»!',
      ],
      comprehensionCheck: [
        {
          id: 'ko-wr-chk-1',
          question: 'Manakah pasangan akhir kalimat 한다체 yang BENAR untuk kata sifat «중요하다» (penting) dan kata kerja «증가하다» (meningkat)?',
          choices: ['중요하다 / 증가한다', '중요한다 / 증가하다', '중요해요 / 증가해요', '중요합니다 / 증가합니다'],
          correctIndex: 0,
          explanation: 'Kata sifat tetap bentuk kamus (중요하다), sedangkan kata kerja bentuk sekarang mendapat -ㄴ다 (증가한다).',
        },
      ],
    },
    practice: {
      instructions: 'Uji ketepatan gaya tulis 한다체 dan struktur 쓰기 TOPIK II berikut sebelum masuk Studio Menulis penuh.',
      drillVariantId: 'topik-2',
      drillSectionId: 'topik2-writing',
      questions: [
        {
          id: 'ko-wr-q1',
          stimulusText: 'No. 51 (Surat Sopan ke Dosen): 내일 급한 가족 일이 생겨서 수업에 (   ).',
          stimulusTranslationId: 'Besok ada urusan keluarga mendadak sehingga saya tidak bisa menghadiri kelas.',
          prompt: 'Isian yang paling sopan dan tepat untuk soal No. 51 adalah:',
          choices: [
            '참석할 수 없게 되었습니다',
            '참석할 수 없다',
            '안 갈 거야',
            '참석했다',
          ],
          correctIndex: 0,
          explanationId: 'Soal No. 51 berbentuk surat/pengumuman sopan sehingga wajib memakai -ㅂ니다/습니다 (참석할 수 없게 되었습니다).',
        },
        {
          id: 'ko-wr-q2',
          stimulusText: 'No. 53 (Penutup Penyebab Data): 이러한 변화가 나타난 원인은 시민들의 환경 의식이 (   ).',
          stimulusTranslationId: 'Penyebab munculnya perubahan ini adalah karena kesadaran lingkungan warga meningkat.',
          prompt: 'Akhiran 한다체 yang paling baku untuk No. 53 adalah:',
          choices: [
            '향상되었기 때문이다',
            '향상되었기 때문이에요',
            '향상되었기 때문입니다',
            '향상될까요',
          ],
          correctIndex: 0,
          explanationId: 'No. 53 wajib memakai 한다체 netral: -기 때문이다.',
        },
      ],
    },
  },
];
