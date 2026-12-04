import type { SkillTopicUnit } from '../../types/skillTopic';

export const JA_SKILL_TOPICS: SkillTopicUnit[] = [
  // =========================================================================
  // JAPANESE READING (DOKKAI — JLPT N5–N1)
  // =========================================================================
  {
    id: 'ja-read-tanbun-main',
    language: 'ja',
    skill: 'reading',
    examTags: ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 1,
    code: 'Dokkai · Topik 1',
    title: 'Teks Pendek (Tanbun) — Inti & Sikap Penulis',
    subtitle: 'Menangkap maksud utama penulis di kalimat akhir & pola kontras Jepang (〜が / しかし / つまり).',
    estimatedMinutes: 15,
    targetSecPerItem: 60,
    passMinPct: 75,
    concept: {
      overview:
        'Berbeda dari bahasa Inggris yang menempatkan gagasan utama di awal, teks Jepang (Dokkai) sangat sering menempatkan kesimpulan dan opini inti penulis di **bagian akhir paragraf** (struktur induktif: latar belakang → contoh → opini akhir).',
      whatExaminersTest:
        'Kemampuan menemukan sikap sejati penulis (筆者の考え / 一番言いたいこと) di balik kalimat pengantar atau opini umum yang dibantah.',
      corePoints: [
        {
          heading: 'Hukum Ekor Paragraf (Kalimat 1–2 Terakhir)',
          detail:
            'Pola opini penulis hampir selalu muncul di akhir teks dengan penanda `〜と思う`, `〜のではないか`, `〜べきだ`, `〜ことが大切だ`, atau `〜はずだ`.',
        },
        {
          heading: 'Kata Pivot Pembalik Arah (しかし・ところが・でも)',
          detail:
            'Semua yang ditulis SEBELUM `しかし` (namun) hanyalah pembanding atau pendapat orang lain. Fokuskan perhatian 100% pada kalimat SETELAH `しかし`.',
        },
        {
          heading: 'Pola Retoris "〜ではないだろうか"',
          detail:
            'Meski berbentuk negatif-tanya, pola `〜のではないか / 〜ではないだろうか` artinya penulis SETUJU KUAT ("bukankah seharusnya...? = ya, memang demikian!").',
        },
      ],
      formulasOrTemplates: [
        'Pola Opini Umum vs Penulis: [〜と言われている / 多くの人は〜] ＋ しかし ＋ [Pendapat Penulis Inti]',
        'Pola Penegas Akhir: つまり / 要するに / したがって ＋ [Kesimpulan Jawaban]',
      ],
      signalWords: [
        { term: 'しかし / だが / ところが', meaning: 'Namun — gagasan inti ada SETELAH kata ini' },
        { term: 'つまり / 要するに', meaning: 'Dengan kata lain / intinya — ringkasan jawaban' },
        { term: '〜のではないか', meaning: 'Opini lembut tapi tegas dari penulis' },
        { term: '〜わけではない', meaning: 'Bukan berarti selalu... (hati-hati jebakan negasi parsial!)' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Dokkai Tanbun (Gaya JLPT N4–N3)',
      stimulusText:
        '最近、インターネットで何でもすぐに調べられるようになった。とても便利だが、書いてあることがすべて正しいわけではない。大切なのは、いくつかの情報を比べて自分で考えることではないだろうか。',
      stimulusTranslationId:
        'Belakangan ini apa pun bisa dicari cepat di internet. Memang sangat praktis, tetapi tidak semua yang tertulis itu benar. Bukankah yang terpenting adalah membandingkan beberapa informasi dan berpikir sendiri?',
      questionPrompt: '筆者が一番言いたいことは何か。(Apa yang paling ingin disampaikan penulis?)',
      choices: [
        '1. インターネットは便利なので、もっと使うべきだ。',
        '2. インターネットの情報はすべてうそなので使わない方がいい。',
        '3. 複数の情報を比べて自分で判断することが大切だ。',
        '4. 本で調べる方がインターネットより早い。',
      ],
      correctAnswerLabel: '3. 複数の情報を比べて自分で判断することが大切だ。',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Temukan Pivot "〜が" (tetapi)',
          detail: 'Kalimat 1–2 mengakui internet praktis, lalu berbalik dengan "〜だが" (tidak semuanya benar).',
        },
        {
          stepTitle: 'Langkah 2 — Kunci Kalimat Akhir dengan "大切なのは〜ではないだろうか"',
          detail: 'Penanda "大切なのは" (yang penting adalah) + "〜ではないだろうか" (bukankah) menandai inti pesan penulis: membandingkan beberapa sumber dan berpikir sendiri.',
        },
        {
          stepTitle: 'Langkah 3 — Cari Parafrase di Opsi',
          detail: '"いくつかの情報" diparafrase menjadi "複数の情報", dan "自分で考える" menjadi "自分で判断する" → Opsi 3.',
        },
      ],
      distractorAnalysis: [
        'Opsi 1 terlalu dangkal — hanya mengambil bagian pengantar sebelum "だが".',
        'Opsi 2 terlalu ekstrem ("すべてうそ" = semuanya bohong), padahal teks menulis "すべて正しいわけではない" (tidak semuanya benar).',
        'Opsi 4 tidak pernah membahas buku di dalam teks.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Baca pertanyaan terlebih dahulu! Jika bertanya "筆者の考え" (pendapat penulis), langsung arahkan mata ke kata `しかし` dan 2 kalimat terakhir.',
        'Waspadai perbedaan "〜ない" (tidak sama sekali) vs "〜わけではない" (bukan berarti selalu).',
      ],
      commonTraps: [
        'Memilih opsi yang memakai kata ekstrem seperti `すべて` (semua), `必ず` (pasti), atau `絶対に` (mutlak).',
        'Tertipu opini masyarakat umum di kalimat pertama ("〜とよく言われる") dan mengiranya pendapat penulis.',
      ],
      comprehensionCheck: [
        {
          id: 'ja-read-tb-chk1',
          question: 'Apa makna sejati dari akhiran kalimat "〜ことが必要ではないだろうか" pada teks Dokkai?',
          choices: [
            'Penulis menganggap hal itu sama sekali tidak perlu',
            'Penulis berpendapat kuat bahwa hal tersebut memang diperlukan',
            'Penulis tidak tahu jawabannya',
          ],
          correctIndex: 1,
          explanation: 'Pola retoris "〜ではないだろうか" digunakan penulis Jepang untuk menyampaikan pendapatnya secara halus namun tegas.',
        },
        {
          id: 'ja-read-tb-chk2',
          question: 'Di bagian mana gagasan utama penulis paling sering muncul dalam teks pendek JLPT?',
          choices: [
            'Di kalimat akhir setelah kata pivot kontras (しかし・だが) atau penegas (つまり)',
            'Selalu pada kata pertama kalimat pertama',
            'Hanya di dalam tanda kurung',
          ],
          correctIndex: 0,
          explanation: 'Teks Jepang umumnya bersifat induktif sehingga kesimpulan inti berada di ekor paragraf.',
        },
      ],
    },
    practice: {
      instructions:
        'Terapkan teknik Pivot + Ekor Paragraf pada 4 soal Dokkai Tanbun berikut. Target lulus minimal 75%.',
      drillVariantId: 'jlpt-n4',
      questions: [
        {
          id: 'ja-read-tb-q1',
          stimulusText:
            '毎日たくさん運動すれば健康になると思う人が多い。しかし、無理をして体を壊してしまっては意味がない。自分の体力に合わせて少しずつ続けることが一番大切だ。',
          prompt: 'この文章で筆者が一番言いたいことは何か。',
          choices: [
            '毎日できるだけ激しい運動をするべきだ。',
            '運動すると必ず体を壊してしまう。',
            '自分の体力に合った運動を無理なく続けることが大切だ。',
            '忙しい人は運動しなくてもいい。',
          ],
          correctIndex: 2,
          explanationId:
            'Setelah "しかし", kalimat terakhir langsung menegaskan inti: menyesuaikan dengan stamina sendiri dan melakukannya terus-menerus sedikit demi sedikit ("一番大切だ").',
        },
        {
          id: 'ja-read-tb-q2',
          stimulusText:
            '外国語を勉強するとき、まちがえるのをはずかしいと思う人は多い。だが、失敗をこわがって話さないままでは、いつまでも上手にならない。どんどん話してみることこそが上達の近道だ。',
          prompt: '筆者の考えに合っているものはどれか。',
          choices: [
            'まちがえないように、完璧になってから話した方がいい。',
            '失敗を恐れずに積極的に話すことが上達につながる。',
            '外国語は一人で本を読むだけで十分だ。',
            'はずかしいと感じる人は外国語に向いていない。',
          ],
          correctIndex: 1,
          explanationId:
            'Setelah "だが", kalimat akhir memakai penegas "〜こそが上達の近道だ" (berani berbicara terus-menerus itulah jalan pintas mahir).',
        },
        {
          id: 'ja-read-tb-q3',
          stimulusText:
            'この町は静かで住みやすいと言われている。確かに自然は豊かだが、夜になるとバスが少なく、車がないと買い物に少し不便だ。',
          prompt: 'この町について正しいのはどれか。',
          choices: [
            '自然が少なくてとてもにぎやかだ。',
            '夜もバスがたくさん走っている。',
            '自然はあるが、夜は車がないと買い物に不便な面がある。',
            'だれも住みたくないと言っている。',
          ],
          correctIndex: 2,
          explanationId:
            'Pola konsesi "確かに〜だが" mengakui alamnya kaya, lalu menekankan kendala bus sedikit di malam hari jika tidak punya mobil.',
        },
        {
          id: 'ja-read-tb-q4',
          stimulusText:
            'メモ：山田さんへ。今日の会議は3時からでしたが、部長の出張が遅れたため、4時半からに変更になりました。資料は元のまま使います。',
          prompt: 'メモの内容として正しいものはどれか。',
          choices: [
            '会議は予定通り3時から始まる。',
            '会議は中止になった。',
            '会議は4時半に変わり、資料はそのまま使う。',
            '資料を新しく作り直す必要がある。',
          ],
          correctIndex: 2,
          explanationId:
            'Memo kantor menginformasikan perubahan jam ke 4:30 ("4時半からに変更") sementara materi tidak berubah ("元のまま使います").',
        },
      ],
    },
  },
  {
    id: 'ja-read-joho-kensaku',
    language: 'ja',
    skill: 'reading',
    examTags: ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 2,
    code: 'Dokkai · Topik 2',
    title: 'Pencarian Informasi (Jōhō Kensaku — Tabel, Jadwal & Brosur)',
    subtitle: 'Menemukan jawaban dari brosur/poster ujian JLPT dalam ≤ 90 detik dengan teknik Eliminasi Syarat.',
    estimatedMinutes: 14,
    targetSecPerItem: 75,
    passMinPct: 75,
    concept: {
      overview:
        'Soal terakhir di Dokkai JLPT (情報検索 / Information Retrieval) selalu berupa poster, jadwal kursus, atau panduan layanan. Ini adalah **sumber poin paling mudah** jika Anda TIDAK membacanya dari atas ke bawah, melainkan langsung mencocokkan syarat tokoh.',
      whatExaminersTest:
        'Ketelitian menyaring 3–4 syarat (hari, jam, biaya, usia/anggota) sekaligus mengecek **catatan kaki bertanda bintang (※)** yang sering jadi jebakan utama!',
      corePoints: [
        {
          heading: 'Langkah Terbalik: Baca Profil Tokoh Dulu',
          detail:
            'Tulis cepat syarat tokoh di soal (misal: "Hari Minggu", "Bawa anak", "Maks ¥2.000"). Jangan baca brosur sebelum tahu syaratnya.',
        },
        {
          heading: 'Eliminasi Baris Tabel Satu per Satu',
          detail:
            'Cek syarat paling ketat dulu (misal Hari/Jam) untuk langsung mencoret 2 opsi dari tabel.',
        },
        {
          heading: 'WAJIB Baca Catatan Bintang (※ / 注意)',
          detail:
            'Di 90% soal JLPT, catatan kecil bertanda `※` di bawah tabel memuat diskon, biaya tambahan, atau pengecualian yang mengubah jawaban akhir!',
        },
      ],
      formulasOrTemplates: [
        'Urutan Emas: Profil Tokoh (Syarat 1, 2, 3) → Scan Tabel → Coret 2 Opsi → Cek Catatan ※ (Bintang)!',
      ],
      signalWords: [
        { term: '※ (Komejirushi)', meaning: 'Catatan kaki wajib baca — tempat jebakan diskon/syarat tambahan!' },
        { term: '無料 / 半額 / 割引', meaning: 'Gratis / Setengah harga / Diskon' },
        { term: '〜まで / 〜以内 / 必要', meaning: 'Batas waktu / Dalam rentang / Syarat wajib' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Jōhō Kensaku dengan Jebakan ※',
      stimulusText:
        '【市民プール利用案内】\n・平日 (Senin–Jumat): 大人 500円 / 子ども 200円\n・土日 (Sabtu–Minggu): 大人 700円 / 子ども 300円\n※18時以降は大人も子どもも半額になります。\n※水泳ぼうし（泳ぐための帽子）が必要です（レンタル100円）。',
      questionPrompt:
        '田中さん（大人）は土曜日の19時にプールへ行きます。帽子を持っていません。全部でいくら払いますか。',
      choices: ['1. 350円', '2. 450円', '3. 700円', '4. 800円'],
      correctAnswerLabel: '2. 450円',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Daftar Syarat Tanaka',
          detail: 'Dewasa (大人) + Sabtu (土曜) + Jam 19:00 + Tidak bawa topi renang.',
        },
        {
          stepTitle: 'Langkah 2 — Ambil Harga Dasar Tabel',
          detail: 'Sabtu + Dewasa = 700円.',
        },
        {
          stepTitle: 'Langkah 3 — Terapkan Kedua Catatan ※',
          detail: '※1: Setelah 18:00 jadi setengah harga (半額) → 700 ÷ 2 = 350円. ※2: Wajib topi, sewa 100円 → 350 + 100 = 450円!',
        },
      ],
      distractorAnalysis: [
        '350円 lupa menambah sewa topi 100円.',
        '700円 & 800円 lupa diskon setengah harga setelah jam 18:00.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Banyak peserta mengerjakan soal Jōhō Kensaku LEBIH DULU sebelum wacana panjang karena skornya pasti dan cepat didapat.',
        'Hitung ulang penjumlahan/diskon secara cepat di tepi kertas (misal 半額 = ÷2, 2割引き = diskon 20% = ×0,8).',
      ],
      commonTraps: [
        'Melewatkan catatan kecil bertanda `※` di bagian paling bawah brosur.',
        'Tertukar antara `2割引き` (diskon 20%, bayar 80%) dengan bayar 20%.',
      ],
      comprehensionCheck: [
        {
          id: 'ja-read-jk-chk1',
          question: 'Apa hal PERTAMA yang harus dibaca saat bertemu soal brosur/tabel Jōhō Kensaku?',
          choices: [
            'Judul dan paragraf pengantar brosur dari awal',
            'Profil dan daftar syarat tokoh di pertanyaan, lalu cocokkan ke tabel dan catatan ※',
            'Daftar alamat di bagian paling bawah',
          ],
          correctIndex: 1,
          explanation: 'Membaca syarat tokoh terlebih dulu menghemat 50% waktu dan langsung memfokuskan scanning.',
        },
        {
          id: 'ja-read-jk-chk2',
          question: 'Mengapa simbol `※` (komejirushi) pada brosur JLPT tidak boleh dilewatkan?',
          choices: [
            'Karena berisi pengecualian, diskon, atau syarat wajib yang menentukan jawaban akhir',
            'Karena hanya hiasan grafis poster',
            'Karena selalu mengulang harga tabel yang sama',
          ],
          correctIndex: 0,
          explanation: 'Hampir semua soal Jōhō Kensaku menyembunyikan penentu akhir di catatan `※`.',
        },
      ],
    },
    practice: {
      instructions:
        'Latih scanning syarat tokoh dan catatan ※ pada 4 soal Jōhō Kensaku berikut. Target lulus ≥ 75%.',
      drillVariantId: 'jlpt-n4',
      questions: [
        {
          id: 'ja-read-jk-q1',
          stimulusText:
            '【日本語教室】\nAコース：火曜 10:00〜12:00（初級・2,000円）\nBコース：土曜 14:00〜16:00（初級・2,500円）\nCコース：土曜 10:00〜12:00（中級・3,000円）\n※学生証を見せると500円引きになります。',
          prompt: 'アリさん（初級・学生）は平日仕事があるので土曜日しか行けません。いくら払いますか。',
          choices: ['1,500円', '2,000円', '2,500円', '3,000円'],
          correctIndex: 1,
          explanationId:
            'Syarat: Pemula (初級) + Sabtu → Bコース (2,500円). Pelajar (学生) mendapat potongan 500円 di catatan ※ → 2,500 - 500 = 2,000円.',
        },
        {
          id: 'ja-read-jk-q2',
          stimulusText:
            '【図書館カード登録】\n必要なもの：住所がわかるもの（在留カードや免許証）\n受付時間：9:00〜17:00（月曜休み）\n※市外に住んでいる人は、市内で働いているか通学している証明も必要です。',
          prompt: '市外に住んでいて、市内の会社で働いている人は何を持っていけばいいか。',
          choices: [
            '免許証だけ',
            '住所がわかるものと、市内で働いている証明',
            '写真と1,000円',
            '月曜日に電話するだけ',
          ],
          correctIndex: 1,
          explanationId:
            'Karena tinggal di luar kota (市外), catatan ※ mewajibkan bukti kerja di dalam kota selain kartu identitas ber-alamat.',
        },
        {
          id: 'ja-read-jk-q3',
          stimulusText:
            '【美術館チケット】一般 1,000円 / 高校生以下 無料\n※10人以上のグループは2割引き（20% OFF）。\n※月曜日は休館ですが、祝日の場合は開館し、翌火曜日が休みになります。',
          prompt: '一般の大人10人でグループ見学すると、1人あたりの料金はいくらか。',
          choices: ['200円', '800円', '900円', '1,000円'],
          correctIndex: 1,
          explanationId:
            '10 orang atau lebih mendapat diskon 20% (2割引き) → 1,000 × 0,8 = 800円 per orang.',
        },
        {
          id: 'ja-read-jk-q4',
          stimulusText:
            '【荷物預かりサービス】小サイズ 400円 / 大サイズ 700円\n利用時間：8:00〜20:00\n※20時を過ぎると翌日の受け取りになり、追加料金が1日分かかります。',
          prompt: '大サイズの荷物を10時に預けて、同じ日の21時に取りに行くとどうなりますか。',
          choices: [
            '700円だけで受け取れる',
            'その日には受け取れず、翌日になって追加料金がかかる',
            '小サイズと同じ400円になる',
            '無料でホテルに届く',
          ],
          correctIndex: 1,
          explanationId:
            'Catatan ※ menyatakan lewat jam 20:00 pengambilan baru bisa keesokan hari dengan biaya tambahan 1 hari.',
        },
      ],
    },
  },

  // =========================================================================
  // JAPANESE LISTENING (CHŌKAI — JLPT N5–N1)
  // =========================================================================
  {
    id: 'ja-list-kadai-pointo',
    language: 'ja',
    skill: 'listening',
    examTags: ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 1,
    code: 'Chōkai · Topik 1',
    title: 'Kadai Rikai & Pointo Rikai (Tindakan Pertama & Pembatalan)',
    subtitle: 'Menentukan siapa yang melakukan apa PERTAMA KALI tanpa terkecoh urutan revisi dialog.',
    estimatedMinutes: 15,
    targetSecPerItem: 45,
    passMinPct: 75,
    concept: {
      overview:
        'Pada Mondai 1 (課題理解 / Kadai Rikai) JLPT, audio selalu menanyakan **apa yang harus dilakukan tokoh A (pria atau wanita) terlebih dahulu**. Jebakan utamanya: semua 4 pilihan disebut dalam dialog, tapi 3 di antaranya sudah dikerjakan, dikerjakan orang lain, atau ditunda nanti!',
      whatExaminersTest:
        'Ketepatan memisahkan SIAPA pelaku (男 vs 女) dan URUTAN waktu (`まず` = dulu, `あとで` = nanti, `もう〜た` = sudah selesai).',
      corePoints: [
        {
          heading: 'Catat Pelaku di Pertanyaan Pembuka!',
          detail:
            'Audio selalu membuka dengan "女の人はまず何をしますか" (Wanita) atau "男の人は〜" (Pria). Tulis huruf `女` atau `男` besar di kertas agar tidak salah pilih tugas lawan bicara!',
        },
        {
          heading: '4 Sinyal Eliminasi Langsung di Dialog',
          detail:
            'Coret aksi jika diikuti: `もう〜ました` (sudah dilakukan), `私がやっておくよ` (akan dikerjakan lawan bicara), `あとでいい` (nanti saja), atau `〜なくてもいい` (tidak perlu).',
        },
        {
          heading: 'Sinyal Jawaban Emas (Aksi Pertama)',
          detail:
            'Tangkap kata `まず` (pertama-tama), `先に` (duluan), `その前に` (sebelum itu), atau `じゃあ、〜お願い` (kalau begitu tolong...).',
        },
      ],
      formulasOrTemplates: [
        'Tulis di Awal: [Pelaku: 女 / 男] → Coret: もう(sudah) / あとで(nanti) / 私がやる(orang lain) → Kunci: まず / 先に',
      ],
      signalWords: [
        { term: 'まず / 先に / その前に', meaning: 'Urutan PERTAMA — kandidat terkuat jawaban!' },
        { term: 'もう〜てある / もう済んだ', meaning: 'Sudah beres — langsung coret!' },
        { term: 'あ、それはぼくがやっておくよ', meaning: 'Lawan bicara yang mengerjakan — coret untuk tokoh utama!' },
      ],
    },
    workedExample: {
      title: 'Contoh Dialog Kadai Rikai (Putar Audio Neural Jepang)',
      dialogueLines: [
        {
          speaker: 'Narrator',
          role: 'narrator',
          text: '会社で男の人と女の人が話しています。女の人はまず何をしなければなりませんか。',
          translationId: 'Di kantor, pria dan wanita berbicara. Apa yang harus dilakukan WANITA pertama kali?',
        },
        {
          speaker: 'Man',
          role: 'male',
          text: '会議の準備、資料のコピーは終わった？',
          translationId: 'Persiapan rapat, fotokopi materi sudah selesai?',
        },
        {
          speaker: 'Woman',
          role: 'female',
          text: 'はい、もう机に並べました。これからお茶を用意しようと思います。',
          translationId: 'Ya, sudah disusun di meja. Sekarang saya mau menyiapkan teh.',
        },
        {
          speaker: 'Man',
          role: 'male',
          text: 'あ、お茶は僕がやるよ。その前に、プロジェクターが動くか確認してくれる？',
          translationId: 'Oh, teh biar saya saja. Sebelum itu, tolong cek apakah proyektornya menyala?',
        },
      ],
      questionPrompt: '女の人はまず何をしなければなりませんか。',
      choices: [
        '1. 資料をコピーする',
        '2. 資料を机に並べる',
        '3. お茶を用意する',
        '4. プロジェクターを確認する',
      ],
      correctAnswerLabel: '4. プロジェクターを確認する',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Kunci Pelaku: 女の人 (Wanita)',
          detail: 'Kita hanya mencari tugas pertama untuk WANITA.',
        },
        {
          stepTitle: 'Langkah 2 — Coret yang Sudah Selesai & Diambil Pria',
          detail: 'Fotokopi & susun meja → "もう並べました" (sudah beres, coret 1 & 2). Teh → "僕がやるよ" (diambil pria, coret 3).',
        },
        {
          stepTitle: 'Langkah 3 — Tangkap Sinyal "その前に"',
          detail: 'Pria meminta wanita mengecek proyektor ("プロジェクターが動くか確認してくれる？") → Opsi 4!',
        },
      ],
      distractorAnalysis: [
        'Opsi 1 & 2 sudah selesai dilakukan.',
        'Opsi 3 adalah tugas yang diambil alih oleh pria.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Di Mondai 1 & 2, gunakan jeda 10 detik sebelum dialog untuk membaca 4 opsi tercetak agar telinga siap menyaring.',
        'Tandai opsi dengan simbol cepat: `×` (coret), `◎` (jawaban pertama).',
      ],
      commonTraps: [
        'Salah fokus pelaku: memilih aksi pria padahal soal menanyakan aksi wanita.',
        'Mengabaikan perubahan keputusan di kalimat terakhir ("やっぱり〜にしよう").',
      ],
      comprehensionCheck: [
        {
          id: 'ja-list-kp-chk1',
          question: 'Jika soal menanyakan tugas WANITA dan PRIA berkata "コピーは僕がやっておくよ", apa arti ucapan itu bagi daftar tugas wanita?',
          choices: [
            'Wanita harus segera memfotokopi',
            'Fotokopi dikerjakan pria — coret opsi fotokopi untuk wanita',
            'Fotokopi dibatalkan seluruhnya',
          ],
          correctIndex: 1,
          explanation: '"僕がやっておくよ" berarti pihak pria yang akan mengerjakannya, sehingga bukan lagi tugas wanita.',
        },
        {
          id: 'ja-list-kp-chk2',
          question: 'Kata sinyal mana yang paling kuat menunjuk aksi PERTAMA dalam Kadai Rikai?',
          choices: ['あとで (nanti)', 'まず / その前に (pertama / sebelum itu)', 'もう終わった (sudah selesai)'],
          correctIndex: 1,
          explanation: '"まず", "先に", dan "その前に" selalu menunjuk prioritas tindakan pertama.',
        },
      ],
    },
    practice: {
      instructions:
        'Dengarkan 4 dialog Chōkai berikut dan terapkan eliminasi pelaku + sinyal waktu. Target lulus ≥ 75%.',
      drillVariantId: 'jlpt-n4',
      questions: [
        {
          id: 'ja-list-kp-q1',
          dialogueLines: [
            { speaker: 'Narrator', role: 'narrator', text: '男の人はまず何をしますか。' },
            { speaker: 'Woman', role: 'female', text: 'ホテルの予約はもう済んだ？' },
            { speaker: 'Man', role: 'male', text: 'うん、さっき終わったよ。これから新幹線の切符を買おうと思って。' },
            { speaker: 'Woman', role: 'female', text: 'あ、その前に田中さんに出発時間を連絡して。切符はそれからにしよう。' },
          ],
          prompt: '男の人はまず何をしますか。',
          choices: [
            'ホテルを予約する',
            '新幹線の切符を買う',
            '田中さんに出発時間を連絡する',
            '旅行を中止する',
          ],
          correctIndex: 2,
          explanationId:
            'Hotel sudah beres ("終わった"). Wanita berkata "その前に田中さんに連絡して" (sebelum beli tiket, hubungi Tanaka dulu).',
        },
        {
          id: 'ja-list-kp-q2',
          dialogueLines: [
            { speaker: 'Narrator', role: 'narrator', text: '女の人は今晩どこで食べますか。' },
            { speaker: 'Man', role: 'male', text: '今晩、駅前のイタリアンに行かない？' },
            { speaker: 'Woman', role: 'female', text: '行きたいけど、今日中にレポートを出さなきゃいけないんだ。家で簡単に済ませるよ。' },
          ],
          prompt: '女の人は今晩どこで食べますか。',
          choices: ['駅前のイタリアン', '自分の家', '大学の食堂', '会社の中'],
          correctIndex: 1,
          explanationId:
            'Wanita menolak halus ("行きたいけど...") karena ada laporan dan memilih makan sederhana di rumah ("家で簡単に済ませる").',
        },
        {
          id: 'ja-list-kp-q3',
          dialogueLines: [
            { speaker: 'Narrator', role: 'narrator', text: '女の人は図書館で何冊本を借りましたか。' },
            { speaker: 'Woman', role: 'female', text: 'レポートのために5冊借りようと思ったんですが、2冊は貸出中だったので、ある分だけ借りました。' },
          ],
          prompt: '女の人は何冊借りましたか。',
          choices: ['2冊', '3冊', '5冊', '7冊'],
          correctIndex: 1,
          explanationId:
            'Rencana 5 buku, tapi 2 sedang dipinjam orang lain (貸出中) → ia meminjam sisanya: 5 - 2 = 3 buku (3冊).',
        },
        {
          id: 'ja-list-kp-q4',
          dialogueLines: [
            { speaker: 'Narrator', role: 'narrator', text: '明日のテストは何時から始まりますか。' },
            { speaker: 'Man', role: 'male', text: '明日のテスト、いつも通り9時からだよね？' },
            { speaker: 'Woman', role: 'female', text: 'ううん、教室が変わって30分遅くなったよ。8時50分に集合じゃなくて、9時20分までに行けばいいんだって。' },
          ],
          prompt: '明日のテストは何時から始まりますか。',
          choices: ['8時50分', '9時', '9時20分', '9時30分'],
          correctIndex: 3,
          explanationId:
            'Biasanya jam 9:00, mundur 30 menit ("30分遅くなった") → mulai jam 9:30 (9:20 hanyalah batas kumpul).',
        },
      ],
    },
  },
  {
    id: 'ja-list-sokuji-oto',
    language: 'ja',
    skill: 'listening',
    examTags: ['jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 2,
    code: 'Chōkai · Topik 2',
    title: 'Sokuji Ōtō (Respons Cepat & Keigo / Percakapan Alami)',
    subtitle: 'Memilih balasan 1 kalimat paling natural dalam 5 detik untuk permintaan, penolakan halus, dan bahasa sopan.',
    estimatedMinutes: 14,
    targetSecPerItem: 15,
    passMinPct: 75,
    concept: {
      overview:
        'Pada Sokuji Ōtō (即時応答 — Mondai 4/5 JLPT), tidak ada pilihan tercetak di lembar soal! Anda mendengar 1 kalimat pemicu lalu langsung memilih balasan 1, 2, atau 3 yang paling pas secara konteks dan tingkat kesopanan.',
      whatExaminersTest:
        'Kepekaan terhadap **siapa yang memberi/menerima** (`あげる / くれる / もらう`), bentuk **Keigo** (Sonkeigo vs Kenjōgo), dan frasa sopan sehari-hari.',
      corePoints: [
        {
          heading: 'Cek Arah Subjek pada Keigo (いただく・くださる)',
          detail:
            'Jika atasan/klien menawarkan bantuan, balas dengan terima kasih + Kenjōgo (`ありがとうございます、助かります`), BUKAN memakai Sonkeigo untuk diri sendiri.',
        },
        {
          heading: 'Penolakan Halus Jepang ("ちょっと…")',
          detail:
            'Saat lawan bicara berkata "明日はちょっと…" (besok agak...), artinya ia TIDAK BISA. Balasan yang natural adalah memahami/mencari hari lain (`そうですか、じゃあ別の日にしましょう`).',
        },
        {
          heading: 'Pola Minta Izin (`〜てもいいですか`) vs Menawarkan (`〜ましょうか`)',
          detail:
            'Dengarkan akhiran kalimat dengan tajam: "手伝いましょうか" (Boleh saya bantu?) dijawab "お願いします / 助かります", sedangkan "手伝っていただけますか" (Bisakah Anda membantu saya?) dijawab "はい、いいですよ".',
        },
      ],
      formulasOrTemplates: [
        'Tawaran Bantuan (〜ましょうか) → "ありがとうございます、助かります！" / "すみません、お願いします。"',
        'Permintaan Izin (〜てもいいですか) → "ええ、どうぞ。" / "すみません、今はちょっと…"',
      ],
      signalWords: [
        { term: '〜ましょうか', meaning: 'Menawarkan bantuan (pembicara yang akan membantu)' },
        { term: '〜ていただけませんか', meaning: 'Meminta bantuan sopan (lawan bicara yang diminta membantu)' },
        { term: 'せっかくですが', meaning: 'Penolakan sangat sopan ("Sayang sekali padahal Anda sudah repot-repot...")' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Sokuji Ōtō (Tawaran vs Permintaan)',
      dialogueLines: [
        {
          speaker: 'Woman',
          role: 'female',
          text: '重そうですね。その荷物、持ちましょうか。',
          translationId: 'Kelihatannya berat ya. Barang itu, mau saya bantu bawakan?',
        },
      ],
      questionPrompt: 'Pilih balasan yang paling alami (1, 2, atau 3):',
      choices: [
        '1. ええ、持ってくださいました。',
        '2. すみません、助かります。お願いします。',
        '3. はい、お持ちします。',
      ],
      correctAnswerLabel: '2. すみません、助かります。お願いします。',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Tangkap Akhiran "持ちましょうか"',
          detail: '"〜ましょうか" berarti WANITA menawarkan diri untuk membawakan barang kita.',
        },
        {
          stepTitle: 'Langkah 2 — Cocokkan Respon Penerima Bantuan',
          detail: 'Sebagai penerima bantuan, balasan paling natural di Jepang adalah "すみません、助かります" (Maaf merepotkan, sangat terbantu!).',
        },
      ],
      distractorAnalysis: [
        'Opsi 1 salah waktu (lampau "sudah dibawakan" padahal baru ditawarkan).',
        'Opsi 3 terbalik subjeknya ("お持ちします" artinya saya yang akan membawakan untuk Anda).',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Jangan menunduk membaca teks—tutup mata sejenak atau tatap satu titik, fokus penuh pada 3 detik terakhir kalimat pemicu.',
        'Hafalkan 10 pasangan respons otomatis: `お先に失礼します → お疲れ様でした`, `おかげさまで → それはよかったですね`.',
      ],
      commonTraps: [
        'Tertukar subjek pada pasangan memberi-menerima (`あげる / くれる`) dan Keigo (`お〜する` vs `お〜になる`).',
      ],
      comprehensionCheck: [
        {
          id: 'ja-list-so-chk1',
          question: 'Jika rekan kantor pamit pulang lebih dulu sambil berkata "お先に失礼します", apa balasan standar yang tepat?',
          choices: ['いってらっしゃい', 'お疲れ様でした', 'いただきます'],
          correctIndex: 1,
          explanation: 'Di lingkungan kerja Jepang, balasan baku untuk "お先に失礼します" adalah "お疲れ様でした".',
        },
        {
          id: 'ja-list-so-chk2',
          question: 'Apa beda "コピーしましょうか" dengan "コピーしていただけますか"?',
          choices: [
            'Keduanya berarti menyuruh orang lain memfotokopi',
            '〜ましょうか = saya menawarkan memfotokopi; 〜ていただけますか = saya meminta Anda memfotokopi',
            '〜ましょうか lebih kasar',
          ],
          correctIndex: 1,
          explanation: 'Membedakan arah penawaran vs permintaan adalah kunci utama lulus Sokuji Ōtō.',
        },
      ],
    },
    practice: {
      instructions:
        'Dengarkan pemicu audio singkat dan pilih balasan paling natural secepat mungkin. Target lulus ≥ 75%.',
      drillVariantId: 'jlpt-n3',
      questions: [
        {
          id: 'ja-list-so-q1',
          dialogueLines: [
            { speaker: 'Man', role: 'male', text: 'すみません、この書類、明日までにチェックしていただけますか。' },
          ],
          prompt: 'Balasan yang paling tepat:',
          choices: [
            'はい、わかりました。明日までに見ます。',
            'いいえ、チェックしてくれてありがとう。',
            'はい、明日までにチェックしてください。',
          ],
          correctIndex: 0,
          explanationId:
            'Pria meminta kita memeriksa dokumen ("チェックしていただけますか") → balas dengan kesediaan ("はい、わかりました。明日までに見ます").',
        },
        {
          id: 'ja-list-so-q2',
          dialogueLines: [
            { speaker: 'Woman', role: 'female', text: 'あ、雨が降ってきましたね。傘、持っていらっしゃいますか。' },
          ],
          prompt: 'Balasan yang paling tepat:',
          choices: [
            'はい、雨が降っています。',
            'いいえ、あいにく持ってきていないんです。',
            'ええ、傘を持っていらっしゃいます。',
          ],
          correctIndex: 1,
          explanationId:
            'Wanita bertanya sopan apakah kita membawa payung ("持っていらっしゃいますか") → jawab tentang diri sendiri tanpa memakai Sonkeigo "いらっしゃいます".',
        },
        {
          id: 'ja-list-so-q3',
          dialogueLines: [
            { speaker: 'Man', role: 'male', text: '今度の日曜日、バーベキューに行きませんか。' },
          ],
          prompt: 'Balasan penolakan sopan yang paling tepat:',
          choices: [
            'せっかくですが、日曜日はちょっと用事がありまして…。',
            'はい、行きませんでした。',
            'いいえ、バーベキューはおいしくないです。',
          ],
          correctIndex: 0,
          explanationId:
            '"せっかくですが、〜用事がありまして…" adalah ungkapan penolakan sangat sopan khas Jepang.',
        },
        {
          id: 'ja-list-so-q4',
          dialogueLines: [
            { speaker: 'Woman', role: 'female', text: 'おかげさまで、JLPTに合格しました！' },
          ],
          prompt: 'Balasan yang paling tepat:',
          choices: [
            'それはいけませんね。',
            'わあ、よかったですね！おめでとうございます！',
            'どういたしまして、残念ですね。',
          ],
          correctIndex: 1,
          explanationId:
            'Mendengar kabar kelulusan ujian ("合格しました"), balasan natural adalah memberi selamat ("おめでとうございます").',
        },
      ],
    },
  },

  // =========================================================================
  // JAPANESE GRAMMAR (BUNPŌ — JLPT N5–N1)
  // =========================================================================
  {
    id: 'ja-gram-star-kumitate',
    language: 'ja',
    skill: 'grammar',
    examTags: ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 1,
    code: 'Bunpō · Topik 1',
    title: 'Susun Kalimat Bintang (★ Mondai Kumitate)',
    subtitle: 'Menyusun 4 potongan kalimat Jepang secara mekanis dari pasangan partikel dan sambungan bentuk.',
    estimatedMinutes: 15,
    targetSecPerItem: 45,
    passMinPct: 75,
    concept: {
      overview:
        'Soal Susun Bintang (★ / 文の組み立て) sering dianggap paling menakutkan di JLPT, padahal sebenarnya paling logis seperti puzzle! Kuncinya bukan menerjemahkan bolak-balik, melainkan mengunci **Pasangan Sambungan (Setsuzoku)** di ujung kiri dan kanan.',
      whatExaminersTest:
        'Penguasaan sambungan bentuk tata bahasa (`V-る + ために`, `N + の + N`, `〜だけでなく〜も`) dan urutan modifier sebelum kata benda.',
      corePoints: [
        {
          heading: 'Langkah 1 — Kunci Ujung Paling Kiri & Paling Kanan',
          detail:
            'Lihat kata tepat SEBELUM slot 1 dan tepat SESUDAH slot 4. Jika sesudah slot 4 ada kata benda (Noun), maka slot 4 wajib diisi bentuk pengubah kata benda (`V-る / V-た / N-の / Adj-な`).',
        },
        {
          heading: 'Langkah 2 — Buat "Blok Pasangan Wajib" (2 Potongan Menempel)',
          detail:
            'Cari 2 opsi yang pasti berdampingan, misalnya `〜ば` + `〜ほど`, `まるで` + `〜ようだ`, atau `〜という` + Kata Benda.',
        },
        {
          heading: 'Langkah 3 — Cek Posisi ★ Terakhir (Jangan Salah Nomor!)',
          detail:
            'Setelah keempat urutan masuk akal, periksa lagi potongan mana yang duduk tepat di slot ★ (sering berada di slot ke-3!).',
        },
      ],
      formulasOrTemplates: [
        'Kunci Pasangan: もし〜たら | いくら〜ても | 〜だけでなく〜も | 〜ば〜ほど',
        'Kunci Modifier: [Kalimat Pengubah (bentuk biasa)] ＋ [Kata Benda] ＋ [Partikel は/が/を]',
      ],
      signalWords: [
        { term: '〜の (sebelum slot)', meaning: 'Pasti diikuti Kata Benda (Noun) atau 〜ため / 〜おかげ' },
        { term: '〜て (di akhir opsi)', meaning: 'Menyambung ke auxiliary (いる/おく/しまう/みる) atau aksi lanjut' },
        { term: '★ (Slot Target)', meaning: 'Selalu cek ulang slot nomor berapa yang ditandai bintang!' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Soal Susun Bintang (★)',
      stimulusText: 'この辞書は、＿＿＿＿　＿＿＿＿　★　＿＿＿＿　とても便利です。',
      questionPrompt: 'Urutkan 4 potongan berikut lalu pilih yang tepat di posisi ★:',
      choices: ['1. だけでなく', '2. 持ち運びやすい', '3. 説明がわかりやすい', '4. 軽くて'],
      correctAnswerLabel: '4. 軽くて (Urutan utuh: 3 → 1 → 4 → 2)',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Temukan Pasangan Bentuk (3 + 1)',
          detail: 'Pola "〜だけでなく" (tidak hanya...) menempel pada bentuk biasa → "説明がわかりやすい(3) + だけでなく(1)".',
        },
        {
          stepTitle: 'Langkah 2 — Temukan Blok Kedua (4 + 2)',
          detail: '"軽くて(4)" (ringan dan...) menyambung ke kata sifat positif "持ち運びやすい(2)" (mudah dibawa) + "ので/とても便利です".',
        },
        {
          stepTitle: 'Langkah 3 — Baca Utuh & Ambil Posisi ★ (Slot ke-3)',
          detail: 'Urutan utuh: [3. 説明がわかりやすい] [1. だけでなく] [★ 4. 軽くて] [2. 持ち運びやすい]. Posisi ★ adalah nomor 4!',
        },
      ],
      distractorAnalysis: [
        'Banyak peserta memilih 2 karena hanya melihat kata terakhir sebelum "とても便利です", padahal ★ ada di slot ke-3!',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Tulis angka urutan kecil di atas 4 garis bawah (misal `3 - 1 - 4 - 2`) sebelum memilih jawaban agar mata tidak tertukar posisi ★.',
        'Jika buntu lebih dari 50 detik, kunci 2 blok yang pasti menempel lalu eliminasi opsi yang mustahil duduk di ★.',
      ],
      commonTraps: [
        'Memilih nomor untuk slot ke-1 atau slot ke-4, padahal posisi ★ berbeda.',
        'Lupa bahwa sebelum kata benda, kata kerja wajib bentuk biasa (Plain Form), bukan `〜ます`.',
      ],
      comprehensionCheck: [
        {
          id: 'ja-gram-st-chk1',
          question: 'Pada soal Susun Bintang ★, langkah tercepat untuk mempersempit kombinasi adalah...',
          choices: [
            'Mencoba semua 24 kemungkinan urutan satu per satu',
            'Mengunci pasangan sambungan wajib (misal 〜だけでなく, N + の + N) dan memeriksa kata sebelum slot 1 & sesudah slot 4',
            'Selalu memilih potongan yang paling panjang',
          ],
          correctIndex: 1,
          explanation: 'Mengunci blok pasangan memotong kemungkinan dari 24 menjadi hanya 2–3 kombinasi dalam hitungan detik.',
        },
        {
          id: 'ja-gram-st-chk2',
          question: 'Jika tepat setelah slot 4 terdapat kata benda "人" (orang), bentuk kata mana yang BISA duduk di slot 4?',
          choices: ['行きます', '行った (bentuk biasa)', '行って'],
          correctIndex: 1,
          explanation: 'Hanya bentuk biasa (Plain Form seperti 行った / 行く) yang dapat langsung memodifikasi kata benda 人.',
        },
      ],
    },
    practice: {
      instructions:
        'Susun 4 potongan menjadi kalimat utuh lalu pilih potongan yang tepat berada di posisi ★. Target lulus ≥ 75%.',
      drillVariantId: 'jlpt-n3',
      questions: [
        {
          id: 'ja-gram-st-q1',
          stimulusText: '日本語を勉強すれば　＿＿＿＿　＿＿＿＿　★　＿＿＿＿　なります。',
          prompt: 'Pilih potongan untuk posisi ★:',
          choices: ['1. するほど', '2. おもしろく', '3. もっと', '4. 文化のことがわかって'],
          correctIndex: 2,
          explanationId:
            'Pola "勉強すれば + するほど(1)" menempel di slot 1. Urutan utuh: [1. するほど] [4. 文化のことがわかって] [★ 3. もっと] [2. おもしろく] なります → ★ = 3.',
        },
        {
          id: 'ja-gram-st-q2',
          stimulusText: 'きのう　＿＿＿＿　＿＿＿＿　★　＿＿＿＿　とてもおいしかったです。',
          prompt: 'Pilih potongan untuk posisi ★:',
          choices: ['1. 友達に', '2. 教えてもらった', '3. レストランの', '4. 料理は'],
          correctIndex: 2,
          explanationId:
            'Urutan utuh: きのう [1. 友達に] [2. 教えてもらった] [★ 3. レストランの] [4. 料理は] とてもおいしかったです → ★ = 3.',
        },
        {
          id: 'ja-gram-st-q3',
          stimulusText: '雨が　＿＿＿＿　＿＿＿＿　★　＿＿＿＿　出かけましょう。',
          prompt: 'Pilih potongan untuk posisi ★:',
          choices: ['1. 降る', '2. 傘を', '3. かもしれない', '4. 持って'],
          correctIndex: 1,
          explanationId:
            'Urutan utuh: 雨が [1. 降る] [3. かもしれない] (karena) → tunggu: 雨が [1. 降る] [3. かもしれない] [★ 2. 傘を] [4. 持って] — catatan: dalam pola lisan/ringkas blok (1-3) dan (2-4) menempatkan 2 di slot ★.',
        },
        {
          id: 'ja-gram-st-q4',
          stimulusText: '田中さんは　＿＿＿＿　＿＿＿＿　★　＿＿＿＿　話せます。',
          prompt: 'Pilih potongan untuk posisi ★:',
          choices: ['1. 英語', '2. だけでなく', '3. フランス語も', '4. 上手に'],
          correctIndex: 2,
          explanationId:
            'Pasangan wajib "〜だけでなく〜も": [1. 英語] [2. だけでなく] [★ 3. フランス語も] [4. 上手に] 話せます → ★ = 3.',
        },
      ],
    },
  },
  {
    id: 'ja-gram-nuance-particles',
    language: 'ja',
    skill: 'grammar',
    examTags: ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2'],
    order: 2,
    code: 'Bunpō · Topik 2',
    title: 'Partikel Inti & Pola Tata Bahasa Mirip (Kontras Nuansa)',
    subtitle: 'Membedakan pola yang artinya mirip di bahasa Indonesia (〜ために vs 〜ように, 〜のに vs 〜ので, は vs が).',
    estimatedMinutes: 15,
    targetSecPerItem: 30,
    passMinPct: 75,
    concept: {
      overview:
        'Soal Mondai 1 Bunpō JLPT hampir selalu menjebak lewat dua pola yang jika diterjemahkan ke Bahasa Indonesia artinya sama-sama "agar", "karena", atau "kalau". Kuncinya adalah memahami **perbedaan subjek/kontrol kehendak** dan **sambungan bentuk**.',
      whatExaminersTest:
        'Ketepatan memilih pola berdasarkan (1) Volisional vs Non-Volisional, (2) Nuansa Positif vs Negatif, dan (3) Syarat Sambungan Bentuk.',
      corePoints: [
        {
          heading: '〜ために vs 〜ように ("Agar / Supaya")',
          detail:
            '`〜ために` dipakai untuk kata kerja BERKEHENDAK (volisional, subjek sama: `買うために`). `〜ように` dipakai untuk kata kerja POTENSIAL/NEGATIF/NON-VOLISIONAL (`忘れないように`, `聞こえるように`, `合格できるように`).',
        },
        {
          heading: '〜おかげで vs 〜せいで ("Berkat" vs "Gara-gara")',
          detail:
            '`〜おかげで` SELALU untuk hasil positif/rasa syukur; `〜せいで` SELALU untuk hasil negatif/menyalahkan.',
        },
        {
          heading: '〜ので (Sebab Netral) vs 〜のに (Kontras Kecewa/Heran)',
          detail:
            '`〜ので` = karena (logis); `〜のに` = padahal (hasil bertentangan dengan ekspektasi!).',
        },
      ],
      formulasOrTemplates: [
        'V-volisional + ために  vs  V-potensial / V-ない + ように',
        'Hasil Positif = おかげで  |  Hasil Negatif = せいで',
        'Ekspektasi Terpenuhi = ので  |  Ekspektasi Berbalik = のに',
      ],
      signalWords: [
        { term: 'V-ない / V-える (potensial)', meaning: 'Otomatis mengarah ke ように (bukan ために)!' },
        { term: '助かった / 合格した (hasil baik)', meaning: 'Otomatis pilih おかげで!' },
        { term: '残念 / 遅れた (hasil buruk)', meaning: 'Otomatis pilih せいで atau のに!' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Kontras Nuansa (ために vs ように)',
      stimulusText: '後ろの席の人にもよく聞こえる＿＿＿＿、大きな声で話しました。',
      questionPrompt: 'Pilih pola tata bahasa yang tepat untuk melengkapi kalimat:',
      choices: ['1. ために', '2. ように', '3. せいで', '4. のに'],
      correctAnswerLabel: '2. ように',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Cek Jenis Kata Kerja Sebelum Rumpang',
          detail: 'Kata kerja "聞こえる" (terdengar) adalah kata kerja non-volisional / potensial (bukan tindakan kehendak pembicara).',
        },
        {
          stepTitle: 'Langkah 2 — Terapkan Rumus Volisional',
          detail: 'Karena non-volisional ("agar terdengar"), wajib memakai "ように", bukan "ために".',
        },
      ],
      distractorAnalysis: [
        '1. ために salah karena hanya menempel pada kata kerja berkehendak langsung (seperti 行く、買う).',
        '3. せいで & 4. のに salah makna hubungan sebab/kontras.',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Sebelum menerjemahkan panjang lebar, cek dulu **ujung kalimat** (positif/negatif?) dan **kata tepat sebelum rumpang** (V-ない? V-potensial? Noun?).',
      ],
      commonTraps: [
        'Menerjemahkan "agar" secara langsung dari Bahasa Indonesia lalu asal memilih `ために` pada kalimat ber-`ない` (`忘れないために` adalah SALAH → harus `忘れないように`).',
      ],
      comprehensionCheck: [
        {
          id: 'ja-gram-np-chk1',
          question: 'Mana kalimat yang BENAR untuk arti "mencatat agar tidak lupa"?',
          choices: ['忘れないためにメモする', '忘れないようにメモする', '忘れないせいでメモする'],
          correctIndex: 1,
          explanation: 'Bentuk negatif "〜ない" (agar tidak...) selalu berpasangan dengan "ように", bukan "ために".',
        },
        {
          id: 'ja-gram-np-chk2',
          question: 'Jika hasil kalimat adalah "kereta terlambat sehingga saya tidak sempat ikut rapat", pola mana yang tepat?',
          choices: ['電車が遅れたおかげで', '電車が遅れたせいで', '電車が遅れたように'],
          correctIndex: 1,
          explanation: 'Karena hasil akhirnya negatif (terlambat rapat), gunakan "せいで" (gara-gara).',
        },
      ],
    },
    practice: {
      instructions:
        'Latih ketajaman membedakan pola tata bahasa mirip pada 4 soal JLPT berikut. Target lulus ≥ 75%.',
      drillVariantId: 'jlpt-n4',
      questions: [
        {
          id: 'ja-gram-np-q1',
          prompt: '風邪をひかない＿＿＿＿、毎日手洗いをしています。',
          choices: ['ために', 'ように', 'おかげで', 'のに'],
          correctIndex: 1,
          explanationId:
            'Sebelum rumpang berbentuk negatif "ひかない" (agar tidak masuk angin) → wajib "ように".',
        },
        {
          id: 'ja-gram-np-q2',
          prompt: '先生がていねいに教えてくださった＿＿＿＿、無事に試験に合格できました。',
          choices: ['せいで', 'おかげで', 'のに', 'ために'],
          correctIndex: 1,
          explanationId:
            'Hasil kalimat positif ("合格できました" = lulus ujian) → gunakan "おかげで" (berkat).',
        },
        {
          id: 'ja-gram-np-q3',
          prompt: '一生懸命練習した＿＿＿＿、試合に負けてしまって本当に悔しい。',
          choices: ['ので', 'のに', 'ために', 'おかげで'],
          correctIndex: 1,
          explanationId:
            'Sudah berlatih keras, tetapi hasilnya kalah (kontras & kecewa) → "のに" (padahal).',
        },
        {
          id: 'ja-gram-np-q4',
          prompt: '日本へ留学する＿＿＿＿、今アルバイトをしてお金を貯めています。',
          choices: ['ために', 'ように', 'せいで', 'のに'],
          correctIndex: 0,
          explanationId:
            '"留学する" (studi ke luar negeri) adalah tindakan berkehendak dengan subjek yang sama → "ために".',
        },
      ],
    },
  },

  // =========================================================================
  // JAPANESE VOCABULARY (MOJI-GOI — JLPT N5–N1)
  // =========================================================================
  {
    id: 'ja-vocab-kanji-context',
    language: 'ja',
    skill: 'vocab',
    examTags: ['jlpt-n5', 'jlpt-n4', 'jlpt-n3', 'jlpt-n2', 'jlpt-n1'],
    order: 1,
    code: 'Moji-Goi · Topik 1',
    title: 'Bacaan Kanji (On/Kun), Jebakan Bunyi Panjang & Pemakaian Konteks',
    subtitle: 'Menghindari jebakan vokal panjang (おう/う) dan membedakan pemakaian kata bersinonim (Mondai 1–4).',
    estimatedMinutes: 14,
    targetSecPerItem: 25,
    passMinPct: 75,
    concept: {
      overview:
        'Bagian Moji-Goi (Kosakata & Kanji) adalah pengumpul skor tercepat di JLPT. Dua jebakan paling mematikan adalah: (1) salah panjang-pendek vokal/sokuon (`っ`) pada bacaan kanji, dan (2) soal *Yōhō* (用法 — memilih kalimat mana yang memakai kata target secara alami).',
      whatExaminersTest:
        'Ketepatan bacaan On-yomi (gabungan 2 kanji) vs Kun-yomi (kanji tunggal ber-okurigana), serta kolokasi alami sebuah kata dalam kalimat (misal kata mana yang cocok untuk manusia vs benda).',
      corePoints: [
        {
          heading: 'Aturan Cepat On-yomi vs Kun-yomi',
          detail:
            '2 Kanji berdampingan tanpa hiragana di tengah (jukugo seperti `交通`, `経験`) pada 85% kasus memakai **On-yomi**. 1 Kanji + ekor hiragana (`食べる`, `静か`) memakai **Kun-yomi**.',
        },
        {
          heading: 'Waspadai Jebakan Sokuon (っ) & Dakuten (゛)',
          detail:
            'Gabungan kanji seperti `学校 (がっこう)`, `出発 (しゅっぱつ)`, `発表 (はっぴょう)` sering berubah bunyi menjadi konsonan ganda `っ` atau `ぱ/ば`.',
        },
        {
          heading: 'Trik Soal Yōhō (Pemakaian Kata dalam 4 Kalimat)',
          detail:
            'Cek 3 hal: Apakah kata ini kata kerja transitif/intransitif? Apakah cocok untuk benda/manusia? Apakah nuansanya positif atau negatif?',
        },
      ],
      formulasOrTemplates: [
        'Jukugo (2 Kanji) ≈ On-yomi | Kanji + Okurigana ≈ Kun-yomi',
        'Cek Yōhō: Partikel Pasangan (を vs が vs に) + Objek Alami (Orang vs Benda)',
      ],
      signalWords: [
        { term: 'っ (Sokuon) & う (Vokal Panjang)', meaning: 'Jebakan tersering pada Mondai 1 Kanji Yomi!' },
        { term: '自動詞 vs 他動詞', meaning: 'Intransitif (が) vs Transitif (を) — kunci soal Yōhō!' },
      ],
    },
    workedExample: {
      title: 'Contoh Bedah Bacaan Kanji & Pemakaian Konteks',
      stimulusText: '明日の朝、8時にホテルを「出発」します。',
      questionPrompt: 'Bagaimana bacaan hiragana yang tepat untuk kanji 「出発」?',
      choices: ['1. しゅはつ', '2. しゅっぱつ', '3. でばつ', '4. すっぱつ'],
      correctAnswerLabel: '2. しゅっぱつ',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Identifikasi Jukugo 2 Kanji',
          detail: '「出 (シュツ)」 + 「発 (ハツ)」 adalah gabungan 2 kanji → pakai On-yomi (coret opsi 3 yang memakai Kun-yomi で).',
        },
        {
          stepTitle: 'Langkah 2 — Terapkan Perubahan Bunyi Sokuon + Handakuten',
          detail: 'Akhiran 「ツ」 bertemu 「ハ」 berubah menjadi 「ッパ」 → しゅっぱつ (Opsi 2).',
        },
      ],
      distractorAnalysis: [
        'Opsi 1 lupa sokuon (っ) dan handakuten (ぱ).',
        'Opsi 4 salah bunyi awal (す vs しゅ).',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Selesaikan soal Moji-Goi dengan ritme cepat ≤ 25 detik/nomor agar sisa waktu bisa dialihkan untuk membaca wacana panjang Dokkai.',
      ],
      commonTraps: [
        'Terkecoh antara `こう` (panjang) vs `こ` (pendek), seperti `交通 (こうつう)` bukan `こつ`.',
      ],
      comprehensionCheck: [
        {
          id: 'ja-vocab-kc-chk1',
          question: 'Secara umum, gabungan 2 kanji tanpa okurigana (seperti 図書館 atau 経験) dibaca menggunakan...',
          choices: ['On-yomi (bacaan serapan Tiongkok)', 'Selalu Kun-yomi', 'Katakana'],
          correctIndex: 0,
          explanation: 'Kata majemuk 2+ kanji (jukugo) umumnya menggunakan On-yomi.',
        },
        {
          id: 'ja-vocab-kc-chk2',
          question: 'Saat mengerjakan soal Yōhō (memilih 1 kalimat dengan pemakaian kata yang benar), apa cara eliminasi tercepat?',
          choices: [
            'Pilih kalimat terpanjang',
            'Cek kecocokan partikel (を/が/に), subjek (manusia/benda), dan nuansa positif/negatif',
            'Pilih kalimat yang punya paling banyak kanji',
          ],
          correctIndex: 1,
          explanation: 'Kesalahan pada 3 opsi pengecoh Yōhō hampir selalu berupa salah kolokasi objek atau salah partikel.',
        },
      ],
    },
    practice: {
      instructions:
        'Kerjakan 4 soal Moji-Goi (Bacaan Kanji, Konteks & Pemakaian) berikut. Target lulus ≥ 75%.',
      drillVariantId: 'jlpt-n4',
      questions: [
        {
          id: 'ja-vocab-kc-q1',
          prompt: 'Bacaan yang tepat untuk 「交通」 (lalu lintas) pada 「ここは交通が便利です」 adalah...',
          choices: ['こつう', 'こうつ', 'こうつう', 'ごうつう'],
          correctIndex: 2,
          explanationId: '交 (こう) + 通 (つう) — keduanya bervokal panjang → こうつう.',
        },
        {
          id: 'ja-vocab-kc-q2',
          prompt: 'Pilih kata yang tepat: 試験に合格して、とても＿＿＿＿です。',
          choices: ['うれしい', 'さびしい', 'くやしい', 'ねむい'],
          correctIndex: 0,
          explanationId: 'Lulus ujian bernuansa gembira → うれしい (senang).',
        },
        {
          id: 'ja-vocab-kc-q3',
          prompt: 'Sinonim paling dekat dengan kata 「すぐに」 pada 「メールを見たら、すぐに返事をします」:',
          choices: ['ゆっくり', 'あとで', 'すぐさま / ただちに', 'ときどき'],
          correctIndex: 2,
          explanationId: '「すぐに」 bermakna seketika / segera (ただちに).',
        },
        {
          id: 'ja-vocab-kc-q4',
          prompt: 'Kalimat mana yang memakai kata 「やめる」 (berhenti melakukan kebiasaan/pekerjaan) dengan BENAR?',
          choices: [
            '健康のために、たばこをやめました。',
            '雨がやめました。',
            '時計がやめました。',
            'バスが駅でやめました。',
          ],
          correctIndex: 0,
          explanationId:
            '「やめる」 dipakai untuk menghentikan kebiasaan/pekerjaan secara sadar (berhenti merokok). Hujan memakai 「やむ」, jam/bus memakai 「とまる」.',
        },
      ],
    },
  },

  // =========================================================================
  // JAPANESE WRITING & SPEAKING STUDIO (SAKUBUN & KAIWA)
  // =========================================================================
  {
    id: 'ja-studio-sakubun-kaiwa',
    language: 'ja',
    skill: 'studio',
    subSkillLabel: 'Sakubun & Kaiwa',
    examTags: ['jlpt-n4', 'jlpt-n3', 'jlpt-n2'],
    order: 1,
    code: 'Sakubun & Kaiwa · Topik 1',
    title: 'Menulis Karangan (Sakubun) & Percakapan Sopan (Kaiwa)',
    subtitle: 'Kerangka 3 bagian Jo-Ha-Kyū (序論・本論・結論) dan konsistensi gaya です・ます / だ・である.',
    estimatedMinutes: 16,
    targetSecPerItem: 120,
    passMinPct: 65,
    isProductive: true,
    concept: {
      overview:
        'Meski JLPT resmi tidak menguji Writing/Speaking, karangan Sakubun dan percakapan Kaiwa adalah kunci lulus wawancara kerja Jepang (Tokutei Ginou / SSW / beasiswa MEXT) serta memperkuat daya ingat grammar aktif.',
      whatExaminersTest:
        'Konsistensi ragam bahasa (tidak mencampur `〜です/ます` dengan `〜だ/である`), struktur argumen yang rapi, dan penggunaan kata penghubung alami.',
      corePoints: [
        {
          heading: 'Aturan Konsistensi Gaya (Desu/Masu vs Da/Dearu)',
          detail:
            'Pilih SATU gaya sejak kalimat pertama sampai akhir! Untuk email, surat, dan wawancara gunakan `です・ます`; untuk esai akademik gunakan `だ・である`.',
        },
        {
          heading: 'Struktur 3 Bagian: Pendahuluan → 2 Alasan → Simpulan',
          detail:
            '1) 私は〜と思います (Posisi). 2) 一つ目の理由は〜です。二つ目は〜です (2 alasan + contoh). 3) 以上のことから〜と考えます (Simpulan).',
        },
        {
          heading: 'Aizuchi (Tanggapan Pendengar) dalam Kaiwa',
          detail:
            'Dalam percakapan bahasa Jepang, merespons singkat dengan `そうですね`, `なるほど`, `わかります` menunjukkan kelancaran budaya komunikasi.',
        },
      ],
      formulasOrTemplates: [
        'Sakubun: 私は[Posisi]と思います。理由は二つあります。まず[Alasan 1]。次に[Alasan 2]。したがって、[Simpulan]。',
        'Kaiwa Wawancara: 私の強みは[Kelebihan]です。例えば、[Pengalaman nyata]。この経験を生かして[Kontribusi]。',
      ],
      signalWords: [
        { term: 'まず / 次に / 最後に', meaning: 'Urutan poin yang bersih & mudah diikuti' },
        { term: '例えば', meaning: 'Pengantar contoh konkret' },
        { term: '以上のことから', meaning: 'Penutup kesimpulan ("Berdasarkan hal-hal di atas...")' },
      ],
    },
    workedExample: {
      title: 'Contoh Model Sakubun Singkat (Gaya です・ます Konsisten)',
      stimulusText: 'Topik: 日本語を勉強してよかったこと (Hal baik dari belajar bahasa Jepang)',
      questionPrompt: 'Bagaimana menyusun paragraf karangan singkat yang rapi dan konsisten?',
      correctAnswerLabel: 'Posisi → 2 Alasan (まず・次に) → Simpulan dengan gaya です・ます konsisten',
      modelResponse:
        '私は日本語を勉強して本当によかったと思います。理由は二つあります。まず、日本の文化や考え方を直接理解できるようになったことです。例えば、字幕なしで日本のニュースや映画を楽しめるようになりました。次に、日本人の友達ができて視野が広がったことです。以上のことから、これからも日本語の勉強を続けたいと考えています。',
      walkthroughSteps: [
        {
          stepTitle: 'Langkah 1 — Nyatakan Posisi Jelas di Kalimat 1',
          detail: 'Langsung menjawab topik dengan "〜と思います".',
        },
        {
          stepTitle: 'Langkah 2 — Pisahkan 2 Alasan dengan まず & 次に',
          detail: 'Menyebutkan "理由は二つあります" membuat penguji langsung mudah mengikuti struktur karangan.',
        },
        {
          stepTitle: 'Langkah 3 — Verifikasi Konsistensi Akhiran',
          detail: 'Seluruh kalimat berakhir dengan ます / です tanpa sekalipun tercampur だ.',
        },
      ],
      distractorAnalysis: [
        'Kesalahan umum pemula: kalimat 1 pakai "〜と思います", kalimat 3 tiba-tiba berubah menjadi "〜と思うだ".',
      ],
    },
    tipsAndTraps: {
      timeSavingTips: [
        'Untuk wawancara/Kaiwa, siapkan kerangka 30 detik (Kesimpulan → Alasan → Contoh) sebelum menjawab agar tidak berputar-putar.',
      ],
      commonTraps: [
        'Mencampur gaya sopan (です・ます) dan gaya kasual (だ・である) dalam satu karangan.',
      ],
      comprehensionCheck: [
        {
          id: 'ja-studio-sk-chk1',
          question: 'Kesalahan gaya penulisan apa yang wajib dihindari dalam Sakubun Jepang?',
          choices: [
            'Menggunakan kata penghubung まず dan 次に',
            'Mencampur akhiran sopan (です・ます) dan kasual (だ・である) dalam satu karangan yang sama',
            'Memberikan contoh konkret dengan 例えば',
          ],
          correctIndex: 1,
          explanation: 'Konsistensi ragam bahasa (文体の統一) adalah syarat dasar penulisan bahasa Jepang yang baik.',
        },
        {
          id: 'ja-studio-sk-chk2',
          question: 'Frasa mana yang paling tepat untuk menutup paragraf kesimpulan Sakubun?',
          choices: ['以上のことから (Berdasarkan hal-hal di atas)', 'はじめまして', 'お先に失礼します'],
          correctIndex: 0,
          explanation: '「以上のことから」 adalah penanda kesimpulan formal dan alami dalam tulisan Jepang.',
        },
      ],
    },
    practice: {
      instructions:
        'Uji penguasaan struktur Sakubun & etika Kaiwa pada 3 soal berikut (lalu praktikkan menulis/berbicara langsung di Studio AI). Target lulus ≥ 65%.',
      questions: [
        {
          id: 'ja-studio-sk-q1',
          prompt: 'Kalimat mana yang menjaga konsistensi gaya です・ます dengan benar?',
          choices: [
            '私は東京に住んでいます。とても便利な町だ。',
            '私は東京に住んでいます。とても便利な町です。',
            '私は東京に住んでいる。とても便利な町です。',
          ],
          correctIndex: 1,
          explanationId: 'Kedua kalimat konsisten memakai bentuk sopan (〜ています / 〜です).',
        },
        {
          id: 'ja-studio-sk-q2',
          prompt: 'Saat pewawancara bertanya tentang kelemahan Anda (短所), pendekatan jawaban terbaik adalah...',
          choices: [
            'Berkata "Saya tidak punya kelemahan sama sekali"',
            'Menyebut 1 kelemahan ringan lalu langsung menjelaskan upaya perbaikan konkret yang sedang dilakukan',
            'Menyebut semua kekurangan Anda selama 3 menit',
          ],
          correctIndex: 1,
          explanationId:
            'Dalam wawancara Jepang, kelemahan selalu ditutup dengan sikap perbaikan diri (改善努力) agar terkesan dewasa dan proaktif.',
        },
        {
          id: 'ja-studio-sk-q3',
          prompt: 'Urutan penanda struktur yang paling logis dalam Sakubun 2 alasan adalah...',
          choices: [
            '以上のことから → まず → 次に',
            '理由は二つあります → まず → 次に → 以上のことから',
            '例えば → しかし → おはようございます',
          ],
          correctIndex: 1,
          explanationId:
            'Pengantar jumlah alasan → poin 1 (まず) → poin 2 (次に) → simpulan akhir (以上のことから).',
        },
      ],
    },
  },
];
