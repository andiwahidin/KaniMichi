import type { SkillTopicUnit } from '../../types/skillTopic';

export const JA_EXTRA_SKILL_TOPICS: SkillTopicUnit[] = [
  {
    id: 'ja-read-chobun-hots',
    language: 'ja',
    skill: 'reading',
    examTags: ['jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 3,
    code: 'Dokkai · Topik 3',
    title: 'Teks Menengah–Panjang & Perbandingan (Chūbun / Chōbun / Tōgō Rikai) — Lacak Opini vs Sanggahan',
    subtitle:
      'Belajar membaca kalimat panjang dari nol dengan mencari tulang punggung (は〜だ), hingga membongkar jebakan HOTS di mana penulis mengutip pendapat orang lain untuk dibantah.',
    estimatedMinutes: 16,
    targetSecPerItem: 75,
    passMinPct: 75,
    concept: {
      overview:
        'Pada level N3 hingga N1, soal Dokkai tidak lagi menanyakan fakta satu kalimat, melainkan hubungan antar-paragraf: pendapat umum vs pendapat penulis (筆者の主張), alasan tersembunyi (理由), serta perbandingan dua teks berbeda (統合理解).',
      whatExaminersTest:
        'Kemampuan membedakan klaim yang SEKADAR DISEBUTKAN sebagai latar belakang atau kutipan umum dengan kesimpulan asli milik penulis, serta menyarikan dua sudut pandang teks A dan B secara tepat.',
      beginnerFoundation: {
        intuition:
          'Kalimat panjang bahasa Jepang sering menakutkan pemula karena seluruh penjelas diletakkan DI DEPAN kata benda (seperti meletakkan 2 baris sifat sebelum kata "orang"). Kuncinya: jangan terjemahkan dari kiri ke kanan secara kaku—temukan dulu partikel topik (は / が) dan kata kerja paling belakang!',
        analogy:
          'Bayangkan kalimat Jepang seperti kereta: gerbong paling depan berisi detail panjang (kapan, di mana, kata siapa), sedangkan LOKOMOTIF (inti arti: iya/tidak, setuju/bantah) selalu ada di gerbong paling belakang!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Cari partikel は atau が sebagai penanda Subjek Utama, lalu langsung lompat ke ujung kalimat (kata kerja/kopula terakhir) untuk tahu apakah kalimat itu positif, negatif, atau opini.',
          'Langkah 2 (Menengah): Lingkari kata sambung balik arah (しかし・だが・ところが・一方で). Hampir 80% jawaban ide utama penulis berada SETELAH kata sambung balik arah terakhir.',
          'Langkah 3 (HOTS): Jika ada kutipan「〜と言われている / 〜という意見もある」(dikatakan bahwa / ada pendapat demikian), tandai itu sebagai "UMUM/ORANG LAIN", BUKAN sikap penulis—kecuali penulis menutup dengan「まさにその通りだ」.',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Memotong modifier panjang untuk menemukan Subjek + Predikat inti.',
          sample: '先週友だちから借りて読んだ本は、思っていたより面白かった。',
          breakdown:
            'Modifier「先週友だちから借りて読んだ」(yang dipinjam dari teman minggu lalu dan dibaca) hanya menjelaskan「本」(buku). Inti kalimat hanyalah: 本は面白かった (Bukunya menarik).',
        },
        {
          level: 'Menengah',
          focus: 'Melacak pola Konsesi + Sanggahan (〜確かに〜。しかし〜).',
          sample: '確かにAIは便利だ。しかし、人の気持ちまでは理解できないのではないだろうか。',
          breakdown:
            'Kalimat 1 mengakui kelebihan AI (Konsesi). Kata「しかし」membalik arah, dan akhir kalimat「〜のではないだろうか」(bukankah...?) adalah gaya halus penulis menyatakan opini utamanya: AI tidak bisa memahami perasaan manusia.',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Tōgō Rikai (Teks A vs Teks B) & perbedaan sikap halus (賛成・条件付き・批判).',
          sample: 'A：効率化のため導入すべきだ。／ B：導入自体は否定しないが、教育体制が整わない限り時期尚早だ。',
          breakdown:
            'Jebakan HOTS: Teks B tidak menolak 100% ("導入自体は否定しない"), melainkan bersyarat ("belum waktunya selama sistem pelatihan belum siap"). Opsi HOTS sering memelintir sikap B menjadi "menolak total" (salah!).',
        },
      ],
      corePoints: [
        {
          heading: '1. Rumus Membedakan "Suara Umum" vs "Suara Penulis"',
          detail:
            'Penanda suara umum/pendapat orang lain: と言われている (konon), と考えられがちだ (cenderung dikira), 確かに〜だが (memang..., namun...). Penanda suara penulis: 私は〜と思う, つまり〜のだ (dengan kata lain...), と言えるのではないか (bukankah dapat dikatakan bahwa...).',
        },
        {
          heading: '2. Teknik Pertanyaan Retoris (〜だろうか / 〜はずがない)',
          detail:
            'Dalam Dokkai N2–N1, bentuk tanya「本当にそうだろうか」(Apakah sungguh demikian?) BUKAN pertanyaan biasa, melainkan sanggahan halus = "Tidak sepenuhnya demikian!"',
        },
        {
          heading: '3. Peta Teks A & Teks B (統合理解)',
          detail:
            'Selalu buat dua kolom mini mental: [Kesamaan A & B] vs [Perbedaan A & B]. Perhatikan kata pembatas intensitas seperti 必ずしも (belum tentu), ある程度 (sampai batas tertentu), 一概に言えない (tidak bisa digeneralisasi).',
        },
      ],
      formulasOrTemplates: [
        'Latar belakang / Pendapat umum (確かに〜 / と言われる) →Pembalik (しかし / ところが) → Klaim Penulis (〜のだ / 〜べきだ / 〜ではないだろうか)',
        'Kalimat tanya retoris: 「〜だけで十分と言えるだろうか」 ＝ 「〜だけでは不十分だ」(Tidak cukup hanya itu!)',
      ],
      signalWords: [
        { term: '確かに〜が、しかし…', meaning: 'Memang benar..., TETAPI... (inti ada setelah しかし)' },
        { term: '〜わけではない', meaning: 'Bukan berarti... (menolak generalisasi 100%, BUKAN negasi total)' },
        { term: '〜のではないだろうか', meaning: 'Bukankah...? (ekspresi lembut penulis menegaskan pendapat)' },
        { term: '時期尚早だ (じきしょうそう)', meaning: 'Masih terlalu dini / belum saatnya (sikap ragu bersyarat)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah HOTS Chūbun (Pendapat Umum vs Sikap Penulis N2)',
      stimulusText:
        '最近は、電子書籍が普及し、「紙の本はいずれなくなるのではないか」という声もよく聞かれる。確かに、持ち運びの便利さや検索機能では電子書籍に軍配が上がる。しかし、ページをめくる手触りや、本棚に並べて視覚的に記憶に残る感覚は、紙ならではの価値である。どちらか一方が他方を駆逐するのではなく、用途に応じて共存していくと考えるのが自然だろう。',
      stimulusTranslationId:
        'Akhir-akhir ini, seiring meluasnya buku elektronik, sering terdengar suara "bukankah buku cetak lambat laun akan hilang?". Memang dalam kepraktisan dibawa dan fitur pencarian, buku elektronik lebih unggul. Namun, sensasi membalik halaman dan kesan visual saat berjajar di rak adalah nilai khas kertas. Bukan salah satu menyingkirkan yang lain, melainkan wajar jika berpikir keduanya akan hidup berdampingan sesuai kegunaannya.',
      questionPrompt: '筆者の考えに最も近いものはどれか。(Manakah yang paling mendekati pendapat penulis?)',
      choices: [
        '1. 電子書籍の利便性が高いため、紙の本はいずれ消えるだろう。',
        '2. 紙の本には独自の良さがあるため、電子書籍より優れている。',
        '3. 電子書籍も紙の本もそれぞれの役割があり、共に残っていく。',
        '4. 電子書籍の検索機能には限界があるため、紙の本が中心になる。',
      ],
      correctAnswerLabel: '3. 電子書籍も紙の本もそれぞれの役割があり、共に残っていく。',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Pisahkan Kutipan Umum dari Pendapat Penulis',
          detail:
            'Kalimat 1 berakhiran「〜という声もよく聞かれる」(sering terdengar suara...). Itu adalah kekhawatiran umum, BUKAN kesimpulan penulis.',
        },
        {
          stepTitle: 'Langkah 2 — Baca Konsesi & Pembalik',
          detail:
            '「確かに…」(memang e-book unggul di kepraktisan), diikuti「しかし…」(namun buku kertas punya nilai khas). Artinya penulis mengakui kelebihan KEDUANYA.',
        },
        {
          stepTitle: 'Langkah 3 — Kunci Kalimat Terakhir (〜のではなく〜共存していく)',
          detail:
            '「どちらか一方が他方を駆逐するのではなく、用途に応じて共存していく」(bukan saling menyingkirkan, melainkan berdampingan sesuai fungsi). Kata「共存」(hidup berdampingan) diparafrase menjadi「それぞれの役割があり、共に残っていく」pada Opsi 3.',
        },
      ],
      distractorAnalysis: [
        'Opsi 1 salah (Jebakan Kutipan Awal): Mengambil kalimat pertama padahal itu hanya "suara yang sering didengar", lalu dibantah penulis di akhir.',
        'Opsi 2 salah (Jebakan Superioritas Palsu): Penulis tidak bilang buku kertas "lebih unggul mutlak" (優れている); justru e-book diakui menang di sisi praktis.',
        'Opsi 4 salah (Jebakan Distorsi): Tidak ada pembahasan keterbatasan fitur pencarian e-book atau buku kertas menjadi pusat utama.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Baca pertanyaan dan 4 opsi secara cepat untuk menangkap topik sengketa (misal: setuju vs tidak setuju), baru pindai kalimat pertama tiap paragraf dan kalimat terakhir teks.',
        'Jika ada kata bergaris bawah dalam soal (例：『それ』とは何を指すか), jawaban selalu berada di 1–2 kalimat tepat SEBELUM kata tunjuk tersebut.',
      ],
      commonTraps: [
        'Mengambil kalimat pertama sebagai ide pokok padahal berujung pada「〜と言われている」(pendapat umum yang justru mau dibantah penulis).',
        'Terkecoh opsi yang memakai kata ekstrem「すべて・絶対に・まったく〜ない」ketika teks memakai nada hati-hati「〜とは限らない・場合による」.',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "Kutipan Umpan" (Strawman Opini)',
          baitPattern: 'Paragraf dibuka dengan klaim tegas bertanda「〜という意見がある / 〜と言われがちだ」, lalu opsi A menyalin klaim tegas itu mentah-mentah.',
          whyItTraps:
            'Pembaca yang hanya menangkap kosakata kunci di paragraf 1 mengira penulis setuju dengan kalimat pembuka tersebut.',
          counterStrategy:
            'Selalu cek ekor kalimat: jika ditutup dengan「と言われている／とされる」lalu disambung「しかし／本当にそうだろうか」, klaim awal itu PASTI UMPAN yang akan disanggah!',
          miniCasePrompt: '「運動すれば健康になるとよく言われる。しかし、過度な運動は逆効果だ。」Apa sikap penulis?',
          miniCaseResolution: 'Penulis TIDAK menolak olahraga, melainkan mengingatkan bahwa olahraga BERLEBIHAN berdampak buruk (nuansa batas wajar).',
        },
        {
          trapName: 'Jebakan "Negasi Parsial vs Total"',
          baitPattern: 'Teks menulis「必ずしも高いものが良いわけではない」; opsi pengecoh menulis「高いものは良くない」.',
          whyItTraps:
            'Peserta melewatkan kata「必ずしも〜わけではない」(tidak selalu berarti) sehingga menyamakannya dengan「全然〜ない」(sama sekali tidak).',
          counterStrategy:
            'Tandai pasangan 必ずしも〜わけではない, すべて〜とは限らない sebagai "ada pengecualian / sebagian iya, sebagian tidak".',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ja-read-ch-chk1',
          question: 'Jika penulis menulis「確かにAIは便利だが、人間と同じ創造性があると言えるだろうか」, apa maksud sebenarnya?',
          choices: [
            '1. Penulis ingin bertanya kepada pembaca tentang cara kerja AI.',
            '2. Penulis berpendapat AI tidak memiliki kreativitas yang sama seperti manusia.',
            '3. Penulis menilai AI lebih kreatif daripada manusia.',
          ],
          correctIndex: 1,
          explanation: 'Bentuk「〜と言えるだろうか」setelah「だが」adalah pertanyaan retoris yang menegaskan sanggahan: tidak bisa dikatakan AI punya kreativitas setara manusia.',
        },
        {
          id: 'ja-read-ch-chk2',
          question: 'Dalam soal perbandingan Teks A dan B, jika Teks B menyatakan「反対ではないが、条件が整うまで待つべきだ」, opsi mana yang akurat?',
          choices: [
            '1. Teks B menolak rencana tersebut secara mutlak.',
            '2. Teks B menyarankan pelaksanaan segera tanpa syarat.',
            '3. Teks B tidak menentang ide dasarnya, tetapi menuntut kesiapan syarat lebih dulu.',
          ],
          correctIndex: 2,
          explanation: 'Pola「反対ではないが〜待つべきだ」menunjukkan sikap setuju bersyarat / menunda demi kesiapan.',
        },
      ],
    },
    practice: {
      instructions: 'Jawablah 3 soal Dokkai Chūbun & HOTS ini dengan memisahkan klaim umum, pembalik arah, dan kesimpulan penulis.',
      drillVariantId: 'jlpt-n2',
      drillSectionId: 'dokkai',
      drillSubTypeId: 'dokkai-medium',
      questions: [
        {
          id: 'ja-read-ch-q1',
          stimulusText:
            '子どもに早い段階から外国語を学ばせるべきだという親は多い。しかし、言語学の視点から見れば、まずは母語で論理的に考える力を育てることが先決だという指摘もある。母語の土台がしっかりしていれば、後から外国語を学んでも十分に習得できるからである。',
          stimulusTranslationId:
            'Banyak orang tua berpendapat anak harus belajar bahasa asing sejak dini. Namun, dari sudut pandang linguistik, ada pendapat bahwa membangun kemampuan berpikir logis dalam bahasa ibu lebih prioritas. Sebab jika fondasi bahasa ibu kokoh, belajar bahasa asing belakangan pun tetap bisa dikuasai dengan baik.',
          prompt: '筆者が最も言いたいことは何か。',
          choices: [
            '1. 子どもはできるだけ早く外国語だけを学ぶべきだ。',
            '2. 外国語学習より先に、母語による思考力の土台を築くことが大切だ。',
            '3. 母語がしっかりしていても、大人になってから外国語は習得できない。',
            '4. 親は子どもの外国語教育に関心を持つべきではない。',
          ],
          correctIndex: 1,
          explanationId: 'Setelah pembalik「しかし」, fokus utama teks adalah「まずは母語で論理的に考える力を育てることが先決だ」(membangun kemampuan berpikir logis dalam bahasa ibu lebih dahulu adalah prioritas).',
        },
        {
          id: 'ja-read-ch-q2',
          stimulusText:
            'この商品は発売直後こそ話題になったが、価格が高いせいか売り上げは伸び悩んでいる。機能自体は非常に優秀であるにもかかわらず、一般家庭には少し手が届きにくいようだ。',
          stimulusTranslationId:
            'Produk ini memang menjadi perbincangan tepat setelah dirilis, tetapi mungkin karena harganya mahal, penjualannya tersendat. Padahal fungsinya sendiri sangat unggul, namun tampaknya agak sulit dijangkau rumah tangga biasa.',
          prompt: 'この商品の売り上げが伸びない理由として、文章の内容と合っているものはどれか。',
          choices: [
            '1. 機能が劣っているため。',
            '2. 発売直後から全く話題にならなかったため。',
            '3. 機能は良いが、価格が高く一般家庭には買いにくいため。',
            '4. 一般家庭には機能が複雑すぎて使えないため。',
          ],
          correctIndex: 2,
          explanationId: 'Teks menjelaskan「機能自体は非常に優秀であるにもかかわらず」(meski fungsinya unggul) dan「価格が高いせいか…手が届きにくい」(harganya mahal sehingga sulit dijangkau).',
        },
        {
          id: 'ja-read-ch-q3',
          stimulusText:
            'A：会議を短くするには、事前に資料を読んでおくことだ。\nB：事前準備も大事だが、そもそも目的が曖昧な会議はどれだけ資料を読んでも長くならざるを得ない。',
          stimulusTranslationId:
            'A: Untuk memperpendek rapat, caranya adalah membaca materi sebelumnya.\nB: Persiapan sebelumnya memang penting, tetapi rapat yang tujuannya saja sudah kabur, sebanyak apa pun materi dibaca tetap mau tidak mau akan berlarut-larut.',
          prompt: 'AとBの意見について正しいものはどれか。',
          choices: [
            '1. Bは事前の資料読み込みが全く不要だと考えている。',
            '2. AもBも会議を短くするには資料を配らない方がよいと思っている。',
            '3. Bは事前準備の意義を認めつつ、会議の目的を明確にすることが不可欠だとしている。',
            '4. Aは会議の目的より会議室の広さが重要だと主張している。',
          ],
          correctIndex: 2,
          explanationId: 'B berkata「事前準備も大事だが」(persiapan juga penting, TETAPI...) lalu menekankan bahwa tujuan rapat tidak boleh kabur. Opsi 1 salah karena meleset dari kata「も大事」.',
        },
      ],
    },
  },

  {
    id: 'ja-list-gaiyo-togo',
    language: 'ja',
    skill: 'listening',
    examTags: ['jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 3,
    code: 'Chōkai · Topik 3',
    title: 'Gaiyō Rikai & Tōgō Rikai — Meringkas Inti Audio & Perbandingan 4 Opsi HOTS',
    subtitle:
      'Kuasai teknik menyimak JLPT N3–N1 saat tidak ada pilihan tertulis di lembar soal, termasuk soal membandingkan 4 rencana/kandidat di bagian akhir ujian.',
    estimatedMinutes: 15,
    targetSecPerItem: 55,
    passMinPct: 75,
    concept: {
      overview:
        'Pada Mondai 3 (Gaiyō Rikai) Anda harus menebak kesimpulan/pesan utama monolog tanpa teks opsi di kertas; pada Mondai 5 (Tōgō Rikai N2/N1) dua atau tiga pembicara membandingkan 4 kandidat atau paket lalu bernegosiasi memilih satu.',
      whatExaminersTest:
        'Ketahanan memori kerja untuk memetakan kelebihan-kekurangan 4 pilihan, menyaring kriteria penentu ("yang terpenting adalah X"), dan menangkap perubahan keputusan di detik-detik akhir.',
      beginnerFoundation: {
        intuition:
          'Pemula sering panik karena ingin menerjemahkan SEMUA kata yang diucapkan pembicara. Padahal di Chōkai, telinga Anda cukup berburu dua hal: (1) Kata Masalah/Kesimpulan di monolog, atau (2) Matriks tabel 1–2–3–4 dengan tanda ○ (masuk kriteria) dan × (gugur).',
        analogy:
          'Anggap diri Anda sebagai juri audisi yang memegang papan nilai 4 kotak: setiap kali pembicara bilang「〜は高いから無理だね」(yang ini mahal jadi tidak mungkin), langsung coret kotak nomor itu!',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Untuk soal perbandingan (Tōgō Rikai), segera gambar angka 1, 2, 3, 4 di kertas buram saat narator memperkenalkan pilihan.',
          'Langkah 2 (Menengah): Catat hanya kata syarat utama yang disepakati pembicara (misal: 安い / 駅に近い / 初心者向け) lalu tandai eliminasi saat ada「でも」「ちょっと」.',
          'Langkah 3 (HOTS): Waspadai putaran terakhir! Pembicara sering mengerucutkan ke dua kandidat bagus, lalu seorang pembicara menambahkan syarat tersembunyi di akhir (「あ、そういえば来月は休みだっけ」) yang menggugurkan pilihan terkuat.',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Menangkap topik utama monolog di awal kalimat & ajakan di akhir.',
          sample: '今日は新しいリサイクルの方法についてお知らせします。…ぜひご協力ください。',
          breakdown:
            'Pembuka「〜についてお知らせします」memberi topik, penutup「ぜひ〜」memberi tujuan utama pesan.',
        },
        {
          level: 'Menengah',
          focus: 'Menyaring syarat pengeliminasi pada 4 opsi beruntun.',
          sample: '1番は静かだけど遠いね。2番は近いけど狭いなあ。',
          breakdown:
            'Jangan hafal kalimat utuh—cukup tulis: 1(○静か ×遠い), 2(○近い ×狭い).',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Menangkap kesepakatan tersirat (暗黙の合意) tanpa kata "saya pilih nomor X".',
          sample: '男：やっぱり質を優先しようよ。／ 女：そうだね、予算は多少オーバーしても仕方ないか。',
          breakdown:
            'Tidak ada kata "pilih nomor 3", tetapi kesepakatan "prioritaskan kualitas meski agak melewati anggaran" otomatis memilih kandidat berkualitas tinggi dengan harga sedikit mahal.',
        },
      ],
      corePoints: [
        {
          heading: '1. Strategi Tanpa Opsi Tertulis (Mondai 3 Gaiyō Rikai)',
          detail:
            'Saat opsi 1–4 dibacakan oleh narator SETELAH monolog selesai, fokus Anda bukan lagi mengingat detail kecil, melainkan menjawab: "Secara keseluruhan, pembicara paling menekankan apa?" Hindari opsi yang cuma mengulang 1 contoh sempit.',
        },
        {
          heading: '2. Matriks 1–2–3–4 untuk Tōgō Rikai',
          detail:
            'Biasanya opsi 1–4 dijelaskan berurutan (1番は…, 2番は…). Setelah penjelasan selesai, dua orang berdialog menimbang mana yang dipakai. Fokus pada kalimat penentu kriteria utama: 「一番大事なのは〜だよね」.',
        },
      ],
      formulasOrTemplates: [
        'Matriks cepat: [1] ○/× | [2] ○/× | [3] ○/× | [4] ○/×  → Cek syarat final di dialog penutup!',
        'Penentu Monolog: Topik awal + Pembalik「しかし・ところが」+ Kesimpulan「つまり・大切なのは〜」',
      ],
      signalWords: [
        { term: '何より〜が大事 (なにより〜がだいじ)', meaning: 'Yang terpenting di atas segalanya adalah... (kunci eliminasi!)' },
        { term: '〜は仕方ないにしても', meaning: 'Kalaupun (harga mahal/jarak jauh) masih bisa ditoleransi...' },
        { term: 'それにしても／結局 (けっきょく)', meaning: 'Pada akhirnya... (pembicara segera mengerucutkan pilihan final)' },
      ],
    },
    workedExample: {
      title: 'Contoh Dialog HOTS Tōgō Rikai: Memilih Kelas Olahraga (JLPT N2–N1)',
      dialogueLines: [
        {
          speaker: 'スタッフ (Pengantar)',
          role: 'narrator',
          text: '市民センターのヨガ教室について係の人が説明しています。１番は朝クラスで初心者向けですが、駅から遠い会場です。２番は夜クラスで駅に近いですが、上級者向けです。３番は週末の昼クラスで初心者向け、駅からも近いです。４番は平日昼のオンラインクラスで誰でも参加できます。',
          translationId:
            'Petugas menjelaskan kelas yoga: No.1 kelas pagi untuk pemula tapi jauh dari stasiun. No.2 kelas malam dekat stasiun tapi tingkat mahir. No.3 akhir pekan siang untuk pemula & dekat stasiun. No.4 hari kerja siang online untuk siapa saja.',
        },
        {
          speaker: '女 (Peserta 1)',
          role: 'female',
          text: '私たち二人ともヨガは初めてだよね。それに仕事があるから平日の昼は無理。',
          translationId: 'Kita berdua sama-sama pemula ya. Lagipula karena kerja, hari kerja siang tidak mungkin.',
        },
        {
          speaker: '男 (Peserta 2)',
          role: 'male',
          text: 'うん。あと車を持っていないから、通いやすい場所がいいなあ。',
          translationId: 'Iya. Selain itu aku tidak punya mobil, jadi tempat yang mudah diakses lebih bagus.',
        },
        {
          speaker: '女 (Peserta 1)',
          role: 'female',
          text: 'じゃあ、条件にぴったりなのはこれしかないね。',
          translationId: 'Kalau begitu, yang pas dengan syarat kita cuma yang ini ya.',
        },
      ],
      questionPrompt: '二人はどのクラスに申し込みますか。(Mereka berdua mendaftar kelas yang mana?)',
      choices: ['1. １番のクラス', '2. ２番のクラス', '3. ３番のクラス', '4. ４番のクラス'],
      correctAnswerLabel: '3. ３番のクラス',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Catat Syarat Pemula & Jadwal',
          detail:
            'Syarat 1: "ヨガは初めて" (pemula) → Coret No.2 (khusus mahir/上級者向け). Syarat 2: "平日の昼は無理" (hari kerja siang tidak bisa) → Coret No.4.',
        },
        {
          stepTitle: 'Langkah 2 — Catat Syarat Akses Transportasi',
          detail:
            'Syarat 3: "車を持っていないから通いやすい場所" (tidak punya mobil, perlu mudah diakses/dekat stasiun) → Coret No.1 (jauh dari stasiun/駅から遠い).',
        },
        {
          stepTitle: 'Langkah 3 — Verifikasi Kandidat Tersisa',
          detail:
            'Tersisa No.3: akhir pekan siang (tidak bentrok kerja), khusus pemula (初心者向け), dan dekat stasiun (駅からも近い). Tepat 100%!',
        },
      ],
      distractorAnalysis: [
        'Opsi 1 gugur karena jauh dari stasiun padahal pembicara pria tidak punya mobil.',
        'Opsi 2 gugur karena untuk tingkat mahir sedangkan mereka berdua pemula.',
        'Opsi 4 gugur karena diadakan hari kerja siang saat mereka bekerja.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Gunakan simbol singkat saat mencatat: ○ (cocok), × (gugur), ？ (ragu). Jangan menulis huruf kanji penuh saat audio berjalan!',
        'Pada pertanyaan berpola「女の人は何について話していますか」, dengarkan kalimat ke-2 atau ke-3 setelah sapaan pembuka.',
      ],
      commonTraps: [
        'Terburu-buru memilih kandidat pertama yang terdengar bagus sebelum semua syarat pembicara kedua diucapkan.',
        'Terkecoh pada kata yang paling sering diulang padahal kata itu diulang untuk DIKRITIK/DITOLAK.',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan "Toleransi Bersyarat"',
          baitPattern: 'Salah satu pilihan disebut memiliki kekurangan (misal: biaya sedikit mahal), namun pembicara berkata「まあ、それくらいなら目をつぶれるか」.',
          whyItTraps:
            'Peserta mendengar kata「高い」(mahal) dan langsung mencoret pilihan tersebut tanpa menunggu ekspresi kompromi「目をつぶれる」(bisa dimaklumi/ditoleransi).',
          counterStrategy:
            'Bedakan penolakan keras「〜は無理／論外」dengan kompromi「〜なら仕方ない／まあいいか」.',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ja-list-gt-chk1',
          question: 'Saat mendengarkan narasi 4 pilihan di Mondai 5, apa hal pertama yang paling efektif dicatat?',
          choices: [
            '1. Nama lengkap tempat dan harga persis hingga satuan yen.',
            '2. Tabel mini 1–2–3–4 berisi 2–3 kata kunci pembeda tiap opsi.',
            '3. Semua kalimat pengantar narator kata demi kata.',
          ],
          correctIndex: 1,
          explanation: 'Tabel mini kata pembeda membuat Anda tidak perlu mengandalkan ingatan saat dialog negosiasi berlangsung cepat.',
        },
        {
          id: 'ja-list-gt-chk2',
          question: 'Jika dalam monolog pembicara berkata「もちろんAも大切ですが、それ以上にBを見直すべきです」, gagasan utamanya adalah...',
          choices: [
            '1. A lebih penting daripada B.',
            '2. Perlunya meninjau ulang B sebagai prioritas utama.',
            '3. Baik A maupun B tidak perlu diperhatikan.',
          ],
          correctIndex: 1,
          explanation: 'Pola「もちろんAも…が、それ以上にB…」selalu menempatkan fokus utama penulis/pembicara pada B.',
        },
      ],
    },
    practice: {
      instructions: 'Putar tiap segmen audio dan terapkan teknik mencatat syarat serta inti monolog tanpa terjebak detail umpan.',
      drillVariantId: 'jlpt-n2',
      drillSectionId: 'choukai',
      drillSubTypeId: 'choukai-gist',
      questions: [
        {
          id: 'ja-list-gt-q1',
          dialogueLines: [
            {
              speaker: 'アナウンサー (Penyiar)',
              role: 'female',
              text: '最近は睡眠時間を削って働く人が減り、睡眠の質を高めるグッズが人気です。しかし、専門家は「高価な寝具を買う前に、まず寝る一時間前にスマートフォンを見る習慣をやめることが最も効果的だ」と指摘しています。',
              translationId:
                'Akhir-akhir ini berkurang orang yang memangkas tidur demi kerja, dan barang peningkat kualitas tidur populer. Namun, ahli menekankan bahwa sebelum membeli perlengkapan tidur mahal, menghentikan kebiasaan melihat ponsel satu jam sebelum tidur adalah hal paling efektif.',
            },
          ],
          prompt: '専門家が最も勧めていることは何ですか。',
          choices: [
            '1. 高価な寝具をすぐに買い替えること',
            '2. 睡眠時間をさらに短くして効率を上げること',
            '3. 寝る前にスマートフォンを見る習慣をやめること',
            '4. 人気のある睡眠グッズをすべて試すこと',
          ],
          correctIndex: 2,
          explanationId: 'Setelah「しかし」, ahli menegaskan「まず寝る一時間前にスマートフォンを見る習慣をやめることが最も効果的だ」(menghentikan kebiasaan melihat ponsel 1 jam sebelum tidur).',
        },
        {
          id: 'ja-list-gt-q2',
          dialogueLines: [
            {
              speaker: '男 (Karyawan)',
              role: 'male',
              text: '来月の社員旅行、A案の温泉は食事が豪華だけど、予算オーバーなんだよな。B案のキャンプは安いけど、雨が降ったら大変だし。',
              translationId: 'Wisata kantor bulan depan, rencana A onsen makanannya mewah tapi melewati anggaran. Rencana B kemah murah tapi repot kalau hujan.',
            },
            {
              speaker: '女 (Rekan Kerja)',
              role: 'female',
              text: 'C案の美術館とランチのツアーはどう？天気に左右されないし、予算内だよ。ちょっと移動時間が長いけど。',
              translationId: 'Bagaimana rencana C tur museum dan makan siang? Tidak terpengaruh cuaca dan masuk anggaran. Memang waktu perjalanannya agak lama sih.',
            },
            {
              speaker: '男 (Karyawan)',
              role: 'male',
              text: '移動中にバスでゲームでもすれば退屈しないか。やっぱり雨の心配がないのが一番安心だね。',
              translationId: 'Kalau di bus main gim selama perjalanan kan tidak bosan. Bagaimanapun tidak khawatir soal hujan itu paling menenangkan.',
            },
          ],
          prompt: '二人はどの案に決めましたか。',
          choices: [
            '1. A案（温泉）',
            '2. B案（キャンプ）',
            '3. C案（美術館とランチ）',
            '4. 今回は社員旅行を中止する',
          ],
          correctIndex: 2,
          explanationId: 'Meskipun perjalanan rencana C agak lama, pembicara pria memberi solusi (main gim di bus) dan menyimpulkan tidak khawatir hujan adalah yang terpenting → C dipilih.',
        },
        {
          id: 'ja-list-gt-q3',
          dialogueLines: [
            {
              speaker: '店長 (Manajer Toko)',
              role: 'male',
              text: '今月の売り上げは先月より少し下がりました。雨が多かったことも原因ですが、それ以上に新商品の説明がお客様に十分伝わっていなかった点が問題だと考えています。来月は試食コーナーを増やして良さを直接知ってもらいましょう。',
              translationId:
                'Penjualan bulan ini turun sedikit dari bulan lalu. Banyak hujan memang penyebabnya, tetapi lebih dari itu, saya rasa masalahnya adalah penjelasan produk baru belum tersampaikan ke pelanggan. Bulan depan mari perbanyak sudut cicip agar pelanggan tahu langsung keunggulannya.',
            },
          ],
          prompt: '店長が考えている一番の問題点は何ですか。',
          choices: [
            '1. 先月より雨の日が多すぎたこと',
            '2. 新商品の魅力が客に十分伝わっていなかったこと',
            '3. 試食コーナーの数が多すぎたこと',
            '4. 店員の数が足りなかったこと',
          ],
          correctIndex: 1,
          explanationId: 'Perhatikan sinyal「それ以上に〜点が問題だ」: bukan soal hujan (hanya latar), melainkan penjelasan keunggulan produk baru yang belum tersampaikan.',
        },
      ],
    },
  },

  {
    id: 'ja-gram-keigo-voice',
    language: 'ja',
    skill: 'grammar',
    examTags: ['jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 3,
    code: 'Bunpō · Topik 3',
    title: 'Keigo (Sonkeigo vs Kenjōgo), Pasif-Kausatif & Arah Pemberian (やりもらい)',
    subtitle:
      'Kuasai peta arah pelaku ("siapa melakukan ke siapa") dari nol agar tidak pernah tertipu soal HOTS Keigo dan kalimat tanpa subjek tertulis.',
    estimatedMinutes: 16,
    targetSecPerItem: 38,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam bahasa Jepang, kata kerja sopan (Keigo) dan kata kerja memberi-menerima (あげる・くれる・もらう) otomatis menggantikan kata ganti "Saya" dan "Beliau" yang sering dihilangkan. Salah menentukan siapa yang ditinggikan = salah memilih kata kerja!',
      whatExaminersTest:
        'Ketepatan menentukan pelaku aksi (subjek atasan vs bawahan), membedakan kata khusus Sonkeigo (いらっしゃいます・ご覧になる) vs Kenjōgo (参ります・拝見する), serta bentuk Pasif-Kausatif (〜させられる = terpaksa melakukan).',
      beginnerFoundation: {
        intuition:
          'Jangan menghafal Keigo sebagai "bahasa sulit". Ingat aturan emas 2 arah: (1) SONKEIGO dipakai untuk meninggikan aksi ORANG LAIN (Atasan/Tamu melakukan sesuatu); (2) KENJŌGO dipakai untuk merendahkan aksi SAYA SENDIRI saat melakukannya demi orang lain.',
        analogy:
          'Bayangkan Anda pelayan restoran bintang lima: ketika TAMU duduk/makan/melihat menu → naikkan dengan Sonkeigo (お座りになる / 召し上がる / ご覧になる). Ketika ANDA membawakan/melihat/pergi menemui tamu → rendahkan diri dengan Kenjōgo (お持ちする / 拝見する / 伺う).',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Selalu tanya 1 hal sebelum memilih kata: "SIAPA yang menggerakkan tangan/kaki di kata kerja ini? Atasan/Tamu atau Saya?"',
          'Langkah 2 (Menengah): Hafal pasangan wajib: 行く/来る = いらっしゃる (Atasan) vs 参る/伺う (Saya); 見る = ご覧になる (Atasan) vs 拝見する (Saya); 言う = おっしゃる (Atasan) vs 申す (Saya).',
          'Langkah 3 (HOTS): Jika ada pola「お＋Vます＋いただく」atau「〜ていただく」, subjeknya adalah ORANG LAIN melakukan sesuatu atas permintaan/kebaikan untuk SAYA (＝ saya menerima budi baik beliau).',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Membedakan くれる (orang lain memberi ke saya) vs もらう (saya menerima dari orang lain).',
          sample: '先生が私に本を貸してくださいました。 ／ 私は先生に本を貸していただきました。',
          breakdown:
            'Keduanya berarti sama! Bedanya hanya fokus partikel: jika Subjek = 先生 (に/は/が) pakai くださる; jika Subjek = 私 dan pemberi bertanda に pakai いただく.',
        },
        {
          level: 'Menengah',
          focus: 'Pola Sonkeigo (お〜になる / 〜られる) vs Kenjōgo (お〜する / お〜いたす).',
          sample: '社長は資料をご覧になりましたか。 ／ 私が資料を拝見いたしました。',
          breakdown:
            'Jebakan klasik: Jangan pernah berkata「社長が拝見しました」atau「私がご覧になりました」— arah ketinggiannya terbalik!',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Pasif-Kausatif (〜させられる = dipaksa/terpaksa) vs お〜いただく (meminta atasan melakukan).',
          sample: '部長に頼まれて、嫌だったが残業させられた。 ／ お忙しいところお越しいただき、ありがとうございます。',
          breakdown:
            '「残業させられた」(dipaksa lembur) berasal dari「させる + られる」; kata kerja golongan 1 sering menyingkat「させられる → さされる」(contoh: 書かされる, 待たされる), KECUALI akhiran す (話させられる)!',
        },
      ],
      corePoints: [
        {
          heading: '1. Tabel Arah Pelaku Tanpa Subjek',
          detail:
            'Jika kalimat tidak menulis「私は」atau「先生は」, lihat partikelnya! Ada「先生に」(oleh/dari guru) + penerima budi = gunakan Kenjōgo / いただく / させられる. Ada「先生は／が」= gunakan Sonkeigo / くださる.',
        },
        {
          heading: '2. Jebakan Keigo Ganda & Salah Arah',
          detail:
            'Hindari bentuk ganda tidak baku seperti「おっしゃられる」atau「ご覧になられる」. Selain itu, kata「いただく」selalu berarti SAYA menerima/melakukan demi atasan—tidak boleh dipakai untuk menyatakan atasan yang menerima dari kita.',
        },
        {
          heading: '3. Kausatif (させる) vs Pasif-Kausatif (させられる)',
          detail:
            '「子どもに野菜を食べさせた」= Saya menyuruh anak makan sayur. 「子どもに(＝母に)野菜を食べさせられた」= Saya dipaksa makan sayur. Perhatikan siapa yang tidak punya pilihan!',
        },
      ],
      formulasOrTemplates: [
        'Atasan melakukan (Sonkeigo): お + Vます + になる  |  V(ら)れる  |  いらっしゃいます・おっしゃいます・召し上がります',
        'Saya melakukan utk Atasan (Kenjōgo): お + Vます + する / いたす  |  ご + K.Benda(する) + する  |  参ります・申します・拝見します・伺います',
        'Memohon Atasan melakukan: お/ご〜 + ください(ませ)  |  〜ていただけますか',
      ],
      signalWords: [
        { term: 'おっしゃる vs 申す', meaning: 'Beliau berkata (Sonkeigo) vs Saya berkata (Kenjōgo)' },
        { term: 'ご覧になる vs 拝見する', meaning: 'Beliau melihat (Sonkeigo) vs Saya melihat (Kenjōgo)' },
        { term: 'いらっしゃる vs 伺う／参る', meaning: 'Beliau datang/pergi/ada vs Saya datang mengunjungi/pergi' },
        { term: '〜てくださる vs 〜ていただく', meaning: 'Beliau berbuat baik untuk saya vs Saya menerima kebaikan beliau' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah HOTS Bunpō: Arah Keigo Tanpa Subjek (JLPT N3–N2)',
      stimulusText: '「部長、先ほどお送りしたメールをもう（　　　）でしょうか。」',
      stimulusTranslationId: '"Pak Kepala Bagian, apakah email yang baru saja saya kirim tadi sudah Anda baca?"',
      questionPrompt: '（　　　）に入る最もよいものを 1・2・3・4 から一つ選びなさい。',
      choices: [
        '1. 拝見した',
        '2. ご覧になった',
        '3. お読みした',
        '4. 見て差し上げた',
      ],
      correctAnswerLabel: '2. ご覧になった',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Identifikasi Siapa Pelaku Kata Kerja dalam Kurung',
          detail:
            'Pembicara memanggil「部長」(Kepala Bagian = atasan) dan bertanya apakah beliau sudah membaca email. Jadi pelaku aksi "melihat/membaca" adalah 部長 (ORANG LAIN/ATASAN).',
        },
        {
          stepTitle: 'Langkah 2 — Tentukan Jenis Keigo (Sonkeigo vs Kenjōgo)',
          detail:
            'Karena pelakunya adalah ATASAN, kita WAJIB memilih Sonkeigo (meninggikan aksi orang lain).',
        },
        {
          stepTitle: 'Langkah 3 — Eliminasi Jebakan Arah Terbalik',
          detail:
            '「拝見した」(1) dan「お読みした」(3) adalah Kenjōgo (untuk aksi diri sendiri). 「差し上げた」(4) dipakai ketika kita memberi ke atasan. Hanya「ご覧になった」(2) yang merupakan bentuk Sonkeigo dari 見る/読む.',
        },
      ],
      distractorAnalysis: [
        'Opsi 1 (拝見した) salah: Kenjōgo "saya melihat", mustahil dipakai untuk menanyakan apakah atasan sudah melihat.',
        'Opsi 3 (お読みした) salah: Pola お + Vます + する selalu Kenjōgo (saya yang membaca).',
        'Opsi 4 (見て差し上げた) salah: Berarti pembicara "melihatkan untuk atasan", tidak sopan & maknanya terbalik.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Hafalkan 3 rumus kunci: 「お〜になる」(Beliau), 「お〜する」(Saya), 「お〜いただく」(Saya meminta/menerima dari Beliau).',
        'Lihat partikel「〜に」sebelum kata kerja kosong: jika「部長に〜」, hampir pasti jawabannya Kenjōgo, もらう/いただく, atau Pasif-Kausatif!',
      ],
      commonTraps: [
        'Mengira kata「拝見する」dan「伺う」bisa dipakai untuk atasan hanya karena terdengar sangat sopan.',
        'Tertukar bentuk kausatif tunggal (〜させた = menyuruh) dengan pasif-kausatif (〜させられた = disuruh/terpaksa).',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan Keigo "Sopan tapi Terbalik" (お〜いたす vs お〜くださる)',
          baitPattern: '先生、明日お宅へ（いらっしゃいますか ／ 伺いますか ／ 参りますか）。',
          whyItTraps:
            'Jika kalimat menyebut「先生」(guru) di awal, peserta langsung otomatis memilih Sonkeigo (いらっしゃいます) padahal yang mau berkunjung ke rumah guru adalah SAYA!',
          counterStrategy:
            'Selalu tentukan SIAPA yang bergerak, baru lihat siapa lawan bicaranya. Di「先生のお宅へ伺います」(Saya berkunjung ke rumah guru), pelaku gerak adalah SAYA → Kenjōgo 伺う.',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ja-gram-kv-chk1',
          question: 'Manakah kalimat yang BENAR secara tata bahasa Keigo saat berbicara kepada klien?',
          choices: [
            '1. お客様、こちらにお座りしてください。',
            '2. お客様、こちらにお掛けになってください。',
            '3. お客様、いつ資料を拝見になりますか。',
          ],
          correctIndex: 1,
          explanation: 'Untuk menyilakan tamu duduk gunakan Sonkeigo (お掛けになる/お座りになる + ください). Opsi 1 (お〜する) adalah Kenjōgo dan Opsi 3 mencampur Kenjōgo 拝見 dengan になる.',
        },
        {
          id: 'ja-gram-kv-chk2',
          question: 'Apa arti kalimat「母に嫌いなピーマンを食べさせられた」?',
          choices: [
            '1. Saya menyuruh ibu makan paprika yang beliau benci.',
            '2. Ibu memaksa saya memakan paprika yang saya benci.',
            '3. Saya memberi ibu paprika dengan senang hati.',
          ],
          correctIndex: 1,
          explanation: '母に + 食べさせられた (Pasif-Kausatif): Saya menjadi pihak yang dipaksa oleh ibu (母に) untuk memakan paprika.',
        },
      ],
    },
    practice: {
      instructions: 'Pilih bentuk Keigo, arah pemberian, atau bentuk pasif-kausatif yang tepat berdasarkan pelaku aksinya.',
      drillVariantId: 'jlpt-n3',
      drillSectionId: 'bunpou',
      drillSubTypeId: 'bunpou-sentence',
      questions: [
        {
          id: 'ja-gram-kv-q1',
          stimulusText: '先生の新しい論文をぜひ（　　　）たいのですが、コピーをいただけますか。',
          stimulusTranslationId: 'Saya sangat ingin membaca makalah baru Sensei; bolehkah saya meminta salinannya?',
          prompt: '（　　　）に入る最もよいものはどれか。',
          choices: ['1. ご覧になり', '2. 拝見し', '3. お目にかかり', '4. 召し上がり'],
          correctIndex: 1,
          explanationId: 'Yang ingin membaca/melihat makalah adalah SAYA (〜たい). Maka gunakan Kenjōgo untuk "melihat/membaca": 拝見する (拝見したい).',
        },
        {
          id: 'ja-gram-kv-q2',
          stimulusText: '駅の改札の前で３０分も（　　　）、すっかり足が疲れてしまった。',
          stimulusTranslationId: 'Saya dibuat menunggu selama 30 menit di depan gerbang tiket stasiun hingga kaki benar-benar lelah.',
          prompt: '（　　　）に入る最もよいものはどれか。',
          choices: ['1. 待って', '2. 待たせて', '3. 待たされて', '4. 待たれて'],
          correctIndex: 2,
          explanationId: 'Karena pembicara adalah pihak yang terpaksa/dibuat menunggu selama 30 menit oleh keadaan/orang lain, gunakan Pasif-Kausatif: 待つ → 待たせられる / bentuk singkat 待たされる → 待たされて.',
        },
        {
          id: 'ja-gram-kv-q3',
          stimulusText: 'わざわざ遠くから（　　　）いただき、誠にありがとうございます。',
          stimulusTranslationId: 'Terima kasih banyak karena Anda telah sudi datang jauh-jauh.',
          prompt: '（　　　）に入る最もよいものはどれか。',
          choices: ['1. お越し', '2. お参り', '3. お伺い', '4. ご来店し'],
          correctIndex: 0,
          explanationId: 'Pola「お + Vます + いただき」menghormati tindakan TAMU yang datang. Kata benda hormat untuk "datang" adalah お越し (お越しいただき). 「参る/伺う」khusus untuk diri sendiri.',
        },
      ],
    },
  },

  {
    id: 'ja-vocab-fukushi-onomatopoeia',
    language: 'ja',
    skill: 'vocab',
    examTags: ['jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 2,
    code: 'Moji-Goi · Topik 2',
    title: 'Kata Keterangan (Fukushi), Onomatope & Sinonim Register Halus (Ruigigo)',
    subtitle:
      'Kuasai "pasangan kunci" kata keterangan bahasa Jepang (呼応の副詞) dari pemula hingga mampu membedakan nuansa tipis kata mirip di level N2–N1.',
    estimatedMinutes: 14,
    targetSecPerItem: 28,
    passMinPct: 75,
    concept: {
      overview:
        'Dalam Moji-Goi JLPT, soal tersulit bukan menghafal kata benda konkret, melainkan Fukushi (kata keterangan seperti せっかく・わざわざ・思わず), Onomatope (すらすら・うっかり), dan sinonim berdekatan.',
      whatExaminersTest:
        'Apakah peserta mengetahui hukum pasangan ekor kalimat (misal: まるで〜ようだ, 決して〜ない), nuansa emosi positif vs negatif (せっかく vs あいにく), dan register formal vs kasual.',
      beginnerFoundation: {
        intuition:
          'Banyak kata keterangan Jepang bekerja seperti magnet: jika kata A muncul di depan kalimat, EKOR kalimat hampir pasti berbentuk tertentu! Pemula tidak perlu menerjemahkan seluruh kalimat rumit jika sudah tahu pasangan magnetnya.',
        analogy:
          'Seperti pasangan gembok dan kunci: melihat kata「もし」(seandainya) di depan membuat telinga otomatis menantikan「〜たら / 〜ば」di belakang; melihat「決して」(sama sekali tidak) otomatis mengunci ekor negatif「〜ない」.',
        stepByStepSteps: [
          'Langkah 1 (Pemula): Kelompokkan Fukushi berdasarkan ekornya: Positif-Harapan (ぜひ〜てください), Negatif Mutlak (まったく〜ない), Dugaan (おそらく〜だろう), Pengandaian (もし〜たら).',
          'Langkah 2 (Menengah): Hafalkan pasangan mirip bernuansa beda: せっかく (sayang sekali/usaha berharga yang sayang disia-siakan) vs わざわざ (sengaja meluangkan tenaga khusus melakukan sesuatu).',
          'Langkah 3 (HOTS): Pada kata kerja majemuk & Ruigigo (sinonim) N2–N1, cek apakah konteks kalimat menuntut usaha pribadi, perubahan tak disengaja, atau laporan netral berita.',
        ],
      },
      masteryLadder: [
        {
          level: 'Pemula',
          focus: 'Pasangan Fukushi dan akhiran kalimat (呼応の副詞).',
          sample: 'せっかく予約したのに、店が休みだった。',
          breakdown:
            '「せっかく」selalu menyiratkan "sudah susah-susah/beruntung terjadi, jadi sayang kalau gagal" dan sering berpasangan dengan「のに」(padahal) atau「だから」(mumpung).',
        },
        {
          level: 'Menengah',
          focus: 'Onomatope belajar/kerja yang sering muncul di N3–N2.',
          sample: '毎日練習したので、日本語がすらすら話せるようになった。',
          breakdown:
            'すらすら (lancar tanpa tersendat saat bicara/baca), うっかり (lupa tanpa sengaja), ぎっしり (penuh sesak padat).',
        },
        {
          level: 'Mahir & HOTS',
          focus: 'Nuansa tipis sinonim N2–N1 (きわめて vs ひとまず vs どうせ vs かりに).',
          sample: '結論を出すのは難しいが、ひとまず今日の案で進めよう。',
          breakdown:
            '「ひとまず」= untuk sementara dulu (sebelum putusan final), berbeda jauh dengan「ついに」(akhirnya setelah penantian panjang) atau「どうせ」(toh percuma/sama saja hasilnya).',
        },
      ],
      corePoints: [
        {
          heading: '1. Kelompok Fukushi Penentu Nada (Emosi Positif vs Negatif)',
          detail:
            'おかげで (berkat — positif) vs せいで (gara-gara — negatif). 幸い (untungnya) vs あいにく (sayangnya/kebetulan pas sial). 案の定 (dugaan buruk ternyata benar-benar kejadian).',
        },
        {
          heading: '2. Onomatope Berbasis Konsonan (Giongo / Gitaigo)',
          detail:
            'Trik cepat: Bunyi lembut/bersih (s, k, h: すらすら, さっぱり) cenderung ringan/lancar; bunyi berat ber-dakuten (g, z, b, d: ぎっしり, ずっしり, ぼんやり) cenderung berat, padat, atau buram.',
        },
      ],
      formulasOrTemplates: [
        '決して・めったに・少しも・まったく ＋ 〜ない (Wajib ekor negatif!)',
        'まるで ＋ 〜のようだ / 〜みたいだ (Seakan-akan seperti...)',
        'せっかく ＋ 〜のに (Sudah jauh-jauh/susah-susah..., eh padahal...)  |  せっかく ＋ 〜から (Mumpung sudah...)',
      ],
      signalWords: [
        { term: 'せっかく vs わざわざ', meaning: 'Sayang/mumpung berharga vs Sengaja repot-repot khusus demi...' },
        { term: 'うっかり vs つい', meaning: 'Lupa/lengah tak sadar vs Terlanjur melakukan krn tergoda/refleks' },
        { term: 'ひとまず vs とにかく', meaning: 'Untuk sementara dulu vs Pokoknya / bagaimanapun juga' },
        { term: 'めったに〜ない', meaning: 'Jarang sekali (hampir tidak pernah)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Moji-Goi: Memilih Fukushi Berdasarkan Ekor & Nada (N2)',
      stimulusText: '何度注意しても忘れるなんて、（　　　）メモを取らないからだ。',
      stimulusTranslationId: 'Masa iya lupa terus walau sudah diperingatkan berkali-kali; itu kan karena sama sekali tidak mau mencatat.',
      questionPrompt: '（　　　）に入れるのに最もよいものを、1・2・3・4 から一つ選びなさい。',
      choices: ['1. さっぱり', '2. いっこうに', '3. かならず', '4. やっと'],
      correctAnswerLabel: '2. いっこうに',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Periksa Ekor Kalimat setelah Kurung',
          detail:
            'Kata kerja setelah kurung adalah「取らない」(bentuk negatif). Kita harus mencari kata keterangan yang berpasangan dengan bentuk negatif!',
        },
        {
          stepTitle: 'Langkah 2 — Eliminasi Kata Keterangan Positif',
          detail:
            '「かならず」(pasti, #3) dan「やっと」(akhirnya setelah susah payah, #4) hampir selalu berujung positif → coret!',
        },
        {
          stepTitle: 'Langkah 3 — Bedakan Nuansa Negatif: さっぱり vs いっこうに',
          detail:
            '「さっぱり〜ない」berarti "sama sekali tidak mengerti / tidak laku". Sedangkan「いっこうに〜ない」berarti "sama sekali tidak ada perubahan/tanda kemajuan walau diharapkan" — sangat pas dengan "sudah diingatkan berkali-kali tapi tetap tak mencatat".',
        },
      ],
      distractorAnalysis: [
        'Opsi 1 (さっぱり): Dipakai untuk "tidak tahu sama sekali" (さっぱり分からない) atau rasa segar (さっぱりした味), tidak cocok untuk tindakan yang diabaikan berulang kali.',
        'Opsi 3 (かならず): Biasa berpasangan dengan bentuk positif/perintah, bukan negatif keluhan.',
        'Opsi 4 (やっと): Mengungkapkan kelegaan saat sesuatu akhirnya tercapai.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Saat melihat Fukushi di pilihan 1–4, LANGSUNG cek apakah kalimat berakhir positif (〜た・〜る) atau negatif (〜ない・〜ません) untuk mencoret 2 opsi dalam 3 detik.',
        'Untuk soal Penggunaan Kata (Yōhō / 用法), cek kecocokan partikel pendampingnya (misal「〜に夢中になる」bukan「〜を夢中になる」).',
      ],
      commonTraps: [
        'Menyamakan「せっかく」(suatu kesempatan/usaha berharga) dengan「わざわざ」(sengaja menempuh kerepotan khusus untuk orang lain).',
        'Memakai「ほとんど」(hampir semua / hampir tidak) pada kalimat positif yang sebenarnya hanya butuh「だいぶ」(cukup banyak).',
      ],
      hotsBreakdown: [
        {
          trapName: 'Jebakan Fukushi Bernuansa Emosi Tersembunyi (せっかく vs あいにく)',
          baitPattern: '（　　　）足を運んだのに、お目当ての展示会は休館日だった。',
          whyItTraps:
            'Ada dua kata negatif yang sama-sama berujung kecewa: あいにく (sayangnya) dan せっかく (sudah jauh-jauh/susah payah). Keduanya terlihat masuk arti!',
          counterStrategy:
            'Cek posisi katanya terhadap kata kerja:「わざわざ / せっかく + 足を運んだのに」mengubah kata kerja "datang" (usaha yang sayang gagal). Sedangkan「あいにく」diletakkan di depan klausa musibah/hasil buruknya (「あいにく休館日だった」).',
        },
      ],
      comprehensionCheck: [
        {
          id: 'ja-voc-fk-chk1',
          question: 'Pasangan kalimat mana yang SALAH pemakaian kata keterangannya?',
          choices: [
            '1. この辺りはめったに雪が降らない。',
            '2. せっかく作った料理を全部食べてもらえた。',
            '3. 彼は決して約束を守る人だ。',
          ],
          correctIndex: 2,
          explanation: '「決して」WAJIB berpasangan dengan bentuk negatif (決して〜ない = tidak akan pernah / sama sekali tidak). Tidak boleh berakhiran positif「守る」.',
        },
        {
          id: 'ja-voc-fk-chk2',
          question: 'Kata onomatope mana yang berarti "lupa secara tidak sengaja"?',
          choices: ['1. すっかり', '2. うっかり', '3. ぴったり'],
          correctIndex: 1,
          explanation: 'うっかり = lalai / lupa tanpa sengaja. すっかり = benar-benar seluruhnya (sehabis-habisnya), ぴったり = pas tepat sekali.',
        },
      ],
    },
    practice: {
      instructions: 'Pilih Fukushi, onomatope, atau sinonim yang paling alami sesuai ekor kalimat dan nuansa konteksnya.',
      drillVariantId: 'jlpt-n2',
      drillSectionId: 'moji-goi',
      drillSubTypeId: 'moji-context',
      questions: [
        {
          id: 'ja-voc-fk-q1',
          stimulusText: 'ダイエット中なのに、（　　　）目の前のケーキに手を出してしまった。',
          stimulusTranslationId: 'Padahal sedang diet, aku tanpa sadar/kelepasan mengulurkan tangan ke kue di depan mata.',
          prompt: '（　　　）に入れるのに最もよいものはどれか。',
          choices: ['1. つい', '2. かならず', '3. ひとまず', '4. わざと'],
          correctIndex: 0,
          explanationId: '「つい〜てしまった」menggambarkan tindakan refleks / tergoda melakukan sesuatu yang sebenarnya ingin dihindari. 「わざと」(sengaja) bertolak belakang dengan nada menyesal.',
        },
        {
          id: 'ja-voc-fk-q2',
          stimulusText: '会議の結論は来週に持ち越しとなったが、（　　　）今日決まった予算案だけ共有しておきます。',
          stimulusTranslationId: 'Keputusan final rapat ditunda ke minggu depan, tetapi untuk sementara saya bagikan rancangan anggaran yang disepakati hari ini saja dulu.',
          prompt: '（　　　）に入れるのに最もよいものはどれか。',
          choices: ['1. どうせ', '2. ひとまず', '3. めったに', '4. まるで'],
          correctIndex: 1,
          explanationId: '「ひとまず」berarti "untuk sementara dulu (sebelum hasil akhir keluar)", persis cocok dengan konteks keputusan final ditunda ke minggu depan.',
        },
        {
          id: 'ja-voc-fk-q3',
          stimulusText: 'その小説は子どもでも読めるほど、文章が（　　　）わかりやすい。',
          stimulusTranslationId: 'Novel itu kalimatnya sangat mudah dipahami sampai-sampai anak kecil pun bisa membacanya.',
          prompt: '（　　　）に入る最もよいものはどれか。',
          choices: ['1. ずいぶん', '2. きわめて', '3. あまり', '4. ちっとも'],
          correctIndex: 1,
          explanationId: '「きわめて」= sangat / amat sangat (ekspresi tulis formal yang cocok di kalimat pernyataan objektif). 「あまり・ちっとも」butuh negatif, 「ずいぶん」bernuansa keterkejutan subjektif.',
        },
      ],
    },
  },
];
