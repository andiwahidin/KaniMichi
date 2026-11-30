/**
 * Curated JLPT N5–N1 Expansion Bank (Set 2 for N4–N1, Set 3 for N5):
 * - Star-Order Sentence Assembly (文の組み立て ★)
 * - Passage Grammar Cloze (文章の文法)
 * - Information Retrieval Notices (情報検索)
 * - Quick Response Listening (即時応答)
 * - Authentic Choukai Tracks (課題理解・ポイント理解・概要理解)
 */

function makeStar(before, orderedSlots, starSlotIndex, after, orderPerm, meaningId) {
  const choices = orderPerm.map((idx) => orderedSlots[idx]);
  const answerIndex = orderPerm.indexOf(starSlotIndex);
  const fullSentence = `${before} ${orderedSlots.join(' ')} ${after}`;
  const slotLabels = orderedSlots
    .map((s, i) => (i === starSlotIndex ? `【★ ${s}】` : `${i + 1}. ${s}`))
    .join(' → ');
  return {
    before,
    after,
    starSlotIndex,
    choices,
    answerIndex,
    explanationId: `Urutan gramatikal yang tepat: ${slotLabels}. Kalimat utuh: 「${fullSentence}」 (${meaningId}).`,
  };
}

export const JLPT_STAR_ORDER_EXP = {
  N5: [
    makeStar('わたしの　へやには', ['小さい', 'つくえ', 'と', 'いすが'], 1, 'あります。', [2, 1, 3, 0], 'Di kamar saya ada meja kecil dan kursi'),
    makeStar('きょうは　あめが', ['ふって', 'います', 'から', 'タクシーで'], 2, '帰りましょう。', [3, 0, 2, 1], 'Karena hari ini sedang turun hujan, mari pulang naik taksi'),
    makeStar('この　くつりは', ['まいにち', 'ごはんを', '食べた', 'あとで'], 2, '飲んでください。', [0, 3, 2, 1], 'Obat ini tolong diminum setiap hari setelah makan'),
    makeStar('らいしゅうの　土曜日に', ['友だちと', 'いっしょに', '山へ', 'のぼる'], 1, 'よていです。', [3, 1, 0, 2], 'Sabtu depan saya berencana mendaki gunung bersama teman'),
    makeStar('すみませんが、もう少し', ['ゆっくり', '話して', 'いただけ', 'ませんか。'], 1, '', [2, 1, 0, 3], 'Maaf, bisakah Anda berbicara sedikit lebih pelan'),
    makeStar('きのう　おとうとは', ['こうえんで', 'あたらしい', 'じてんしゃに', 'のって'], 2, 'あそびました。', [0, 3, 2, 1], 'Kemarin adik laki-laki bermain naik sepeda baru di taman'),
  ],
  N4: [
    makeStar('にほんごの　しんぶんが', ['読める', 'ように', 'なる', 'まで'], 1, '毎日練習します。', [3, 1, 0, 2], 'Saya akan berlatih setiap hari sampai bisa membaca koran bahasa Jepang'),
    makeStar('かぎを　かけた', ['はず', 'なのに', 'ドアが', 'あいて'], 0, 'いました。', [0, 2, 3, 1], 'Seharusnya sudah saya kunci, padahal pintunya terbuka'),
    makeStar('らいげつ　おおさかへ', ['しゅっちょう', 'する', 'ことに', 'なりました'], 2, '。', [1, 3, 2, 0], 'Sudah diputuskan bahwa bulan depan saya akan dinas ke Osaka'),
    makeStar('この　ケーキは', ['あま', 'すぎなくて', 'とても', '食べやすい'], 1, 'です。', [2, 1, 3, 0], 'Kue ini tidak terlalu manis dan sangat mudah/enak dimakan'),
    makeStar('かいぎが　おわったら', ['すぐに', 'ぶちょうに', 'ほうこく', 'しておく'], 2, 'つもりです。', [3, 0, 2, 1], 'Begitu rapat selesai, saya berencana segera melapor kepada kepala bagian'),
    makeStar('でんしゃが　おくれた', ['せいで', 'たいせつな', 'やくそくに', 'まにあわなかった'], 0, '。', [0, 3, 1, 2], 'Gara-gara kereta terlambat, saya tidak sempat menepati janji penting'),
  ],
  N3: [
    makeStar('さいきん　しごとが', ['いそがしい', 'わりに', 'きゅうりょうが', 'あまり'], 1, 'ふえていない。', [2, 1, 0, 3], 'Dibandingkan kesibukan kerja belakangan ini, gaji tidak terlalu bertambah'),
    makeStar('かれの　せつめいは', ['わかりやすい', 'だけでなく', 'ぐたいれいも', 'ほうふで'], 1, 'さんこうになった。', [3, 1, 2, 0], 'Penjelasannya tidak hanya mudah dipahami, tetapi juga kaya contoh konkret sehingga bermanfaat'),
    makeStar('じしんが　おきた', ['ばあいに', 'そなえて', 'ひじょうしょくを', 'じゅんびして'], 1, 'おくべきだ。', [0, 1, 3, 2], 'Kita sebaiknya menyiapkan makanan darurat untuk mengantisipasi jika gempa terjadi'),
    makeStar('この　アプリを', ['つかいはじめて', 'からと', 'いうもの', 'べんきょうの'], 2, 'こうりつが上がった。', [0, 3, 2, 1], 'Sejak mulai memakai aplikasi ini, efisiensi belajar meningkat drastis'),
    makeStar('けっかを　きく', ['までは', 'しんぱいで', 'よるも', 'ねむれない'], 2, 'ほどだった。', [1, 3, 2, 0], 'Sampai mendengar hasilnya, saya saking cemasnya hingga malam pun tak bisa tidur'),
    makeStar('よやくを　へんこう', ['したい', 'ばあいは', 'みっかまえまでに', 'れんらくする'], 2, 'ひつようがある。', [3, 0, 2, 1], 'Jika ingin mengubah reservasi, Anda perlu menghubungi paling lambat tiga hari sebelumnya'),
  ],
  N2: [
    makeStar('テレワークの　どうにゅうを', ['めぐって', 'しゃないでは', 'さまざまな', 'いけんが'], 0, 'だされている。', [0, 3, 1, 2], 'Terkait penerapan kerja jarak jauh, beragam pendapat bermunculan di dalam perusahaan'),
    makeStar('げんちの　ぶんかを', ['りかい', 'せずには', 'ほんとうの', 'こうりゅうは'], 1, 'うまれないだろう。', [3, 1, 0, 2], 'Tanpa memahami budaya setempat, pertukaran yang sejati tidak akan terlahir'),
    makeStar('しんがたウイルスの　えいきょうに', ['より', 'かんこうぎょうは', 'おおきな', 'だげきを'], 2, 'うけることとなった。', [1, 0, 2, 3], 'Akibat dampak virus baru, industri pariwisata mengalami pukulan besar'),
    makeStar('かれは　きびしい', ['じょうけんを', 'ものとも', 'せず', 'プロジェクトを'], 2, 'せいこうへみちびいた。', [0, 3, 2, 1], 'Ia tidak gentar menghadapi syarat berat dan membawa proyek menuju keberhasilan'),
    makeStar('しゃかいの　こうれいかが', ['すすむ', 'いっぽうで', 'わかいせだいの', 'ふたんが'], 1, 'ぞうだいしている。', [2, 1, 0, 3], 'Sementara penuaan masyarakat terus berlanjut, beban generasi muda kian membesar'),
    makeStar('この　ほうあんは', ['しみんの', 'せいかつに', 'かかわる', 'だけに'], 3, 'しんちょうなしんぎがもとめられる。', [0, 2, 1, 3], 'Justru karena rancangan undang-undang ini menyangkut kehidupan warga, pembahasan yang cermat diperlukan'),
  ],
  N1: [
    makeStar('げんだいしゃかいにおける', ['じょうほうの', 'はんらんは', 'ひとの', 'しこうりょくを'], 2, 'うばいかねない。', [3, 0, 2, 1], 'Banjir informasi di masyarakat modern berisiko merampas daya pikir manusia'),
    makeStar('その　けいかくは', ['りそうとしては', 'うつくしい', 'ものの', 'じつげんには'], 2, 'ほどとおい。', [0, 3, 2, 1], 'Rencana itu indah secara ideal, namun jauh dari kenyataan untuk diwujudkan'),
    makeStar('こじんの　プライバシーを', ['しんがい', 'しかねない', 'そちには', 'だんじて'], 1, 'さんせいできない。', [3, 1, 0, 2], 'Saya tegas tidak dapat menyetujui langkah yang berpotensi melanggar privasi individu'),
    makeStar('ながねんの　どりょくが', ['むくわれ', 'ようやく', 'じゅしょうの', 'はこびと'], 3, 'なった。', [2, 0, 1, 3], 'Usaha bertahun-tahun terbayar, akhirnya sampai pada tahap penerimaan penghargaan'),
    makeStar('きぎょうの　せきにんは', ['りえきを', 'ついきゅうする', 'にとどまらず', 'かんきょうへの'], 2, 'はいりょにもおよぶ。', [1, 3, 2, 0], 'Tanggung jawab perusahaan tidak berhenti pada mengejar laba, melainkan meluas pada kepedulian lingkungan'),
    makeStar('どんな　こんなんに', ['ちょくめん', 'しようとも', 'かれの', 'しんねんは'], 1, 'ゆるがなかった。', [0, 1, 3, 2], 'Betapapun sulitnya rintangan yang dihadapi, keyakinannya tidak pernah goyah'),
  ],
};

export const JLPT_PASSAGE_GRAMMAR_EXP = {
  N5: {
    title: 'はじめての日本りょこう',
    paragraphs: [
      'きょねんの秋、わたしはかぞくと [ 1 ] はじめて日本へりょこうに行きました。東京と京都に一週間いました。',
      '京都には古いおてらがたくさん [ 2 ]、とてもしずかでした。わたしは日本の食べものが好きですから、まいにちラーメンやすしを食べました。',
      'おみやげに、ともだちにおちゃと [ 3 ] おかしを買いました。とても楽しかった [ 4 ]、らいねんもまた日本へ行きたいです。',
    ],
    questions: [
      ['[ 1 ] に入るいちばんいいものはどれですか。', ['いっしょに', 'ひとりで', 'ぜんぶで', 'すぐに'], 0, 'Ungkapan "かぞくといっしょに" berarti "bersama keluarga".'],
      ['[ 2 ] に入るいちばんいいものはどれですか。', ['あって', 'いて', 'なって', 'して'], 0, 'Untuk benda mati/bangunan (おてら) dipakai kata kerja "ある" → bentuk sambung "あって".'],
      ['[ 3 ] に入るいちばんいいものはどれですか。', ['おいしい', 'おいしく', 'おいしくて', 'おいしかった'], 0, 'Kata sifat-i langsung menerangkan kata benda "おかし" → "おいしいおかし".'],
      ['[ 4 ] に入るいちばんいいものはどれですか。', ['ので', 'のに', 'まで', 'より'], 0, 'Menyatakan alasan wajar ("karena sangat menyenangkan, tahun depan ingin pergi lagi") → "ので".'],
    ],
  },
  N4: {
    title: 'リサイクルショップの体験',
    paragraphs: [
      '先月、大学の寮を出ることになったので、いらなくなった家具をどうしようか [ 1 ]。捨てるとお金がかかります。',
      'そこで、友だちに教えて [ 2 ] 近くのリサイクルショップへ電話してみました。すると、店の人がトラックで取りに来てくれたのです。',
      'まだ使える机や本棚を安く買い取ってくれた [ 3 ]、部屋の掃除もずっと楽になりました。物を大切に使い続けることは、環境を [ 4 ] とてもよい方法だと思います。',
    ],
    questions: [
      ['[ 1 ] に入るいちばんいいものはどれですか。', ['困っていました', '困らせました', '困りましたか', '困るつもりです'], 0, 'Menyatakan keadaan bingung yang berlangsung sebelum menemukan solusi → "困っていました".'],
      ['[ 2 ] に入るいちばんいいものはどれですか。', ['もらった', 'あげた', 'くれた', 'やった'], 0, 'Pola menerima bantuan dari teman ("友だちに教えてもらった") memodifikasi "リサイクルショップ".'],
      ['[ 3 ] に入るいちばんいいものはどれですか。', ['おかげで', 'せいで', 'ばかりに', 'わりに'], 0, 'Menyatakan sebab positif ("berkat dibeli/diambil oleh toko") → "おかげで".'],
      ['[ 4 ] に入るいちばんいいものはどれですか。', ['守るためにも', '守ったのに', '守るなら', '守ってから'], 0, 'Menyatakan tujuan ("juga demi melindungi lingkungan") → "守るためにも".'],
    ],
  },
  N3: {
    title: 'デジタルメモと手書きノートの使い分け',
    paragraphs: [
      'スマートフォンやタブレットの普及に [ 1 ]、会議や授業のメモをデジタルで取る人が増えている。検索が簡単で、後から整理しやすいという利点があるからだ。',
      '一方で、心理学の研究によれば、ペンを使って手で書く [ 2 ]、脳が情報を深く処理し、記憶に残りやすいという結果も報告されている。',
      'したがって、どちらが優れているか一概に決める [ 3 ]、予定管理にはデジタル、アイデアを練る場面では紙のノートというように、目的に応じて使い分けるのが最も効果的 [ 4 ]。',
    ],
    questions: [
      ['[ 1 ] に入るいちばんいいものはどれですか。', ['伴って', '対して', '比べて', '向けて'], 0, 'Pola "〜に伴って" berarti "seiring dengan meluasnya smartphone...".'],
      ['[ 2 ] に入るいちばんいいものはどれですか。', ['ほうが', 'だけに', 'かわりに', 'くせに'], 0, 'Membandingkan dua metode ("menulis tangan lebih memicu pemrosesan mendalam") → "ほうが".'],
      ['[ 3 ] に入るいちばんいいものはどれですか。', ['のではなく', 'ばかりか', 'うちに', 'せいで'], 0, 'Pola "Aのではなく、B" berarti "bukannya memutuskan A, melainkan melakukan B".'],
      ['[ 4 ] に入るいちばんいいものはどれですか。', ['と言えるだろう', 'と言うわけがない', 'と言うはずがない', 'と言わずにいられない'], 0, 'Penutup argumen objektif yang santun dalam esai N3: "と言えるだろう" (dapat dikatakan paling efektif).'],
    ],
  },
  N2: {
    title: '都市部の緑化とヒートアイランド対策',
    paragraphs: [
      '近年、大都市では夏の気温上昇が深刻化しており、いわゆるヒートアイランド現象への対策が急務と [ 1 ]。アスファルトやコンクリートが日中の熱を蓄え、夜間の冷え込みを妨げるためである。',
      'この課題に対し、建物の屋上や壁面を植物で覆う「都市緑化」が注目を集めている。植物の蒸散作用によって周囲の温度が下がる [ 2 ]、建物の断熱効果も高まり、冷房の電力消費を抑えることができるからだ。',
      'もっとも、維持管理のコストや水やりの手間が課題として残っているのも事実だ。自治体による補助金制度の拡充 [ 3 ]、民間企業と住民が協働する仕組みづくりが、今後の普及の鍵を [ 4 ]。',
    ],
    questions: [
      ['[ 1 ] に入るいちばんいいものはどれですか。', ['されている', 'させている', 'している', 'なっておく'], 0, 'Ungkapan baku N2 "急務とされている" (dipandang sebagai tugas mendesak).'],
      ['[ 2 ] に入るいちばんいいものはどれですか。', ['ばかりか', 'どころか', 'ものなら', 'ことから'], 0, 'Pola "〜ばかりか、〜も" berarti "tidak hanya menurunkan suhu, tetapi juga meningkatkan insulasi".'],
      ['[ 3 ] に入るいちばんいいものはどれですか。', ['に加えて', 'に限って', 'をめぐって', 'をよそに'], 0, 'Menambahkan unsur kedua yang setara ("selain perluasan subsidi, juga sistem kolaborasi") → "に加えて".'],
      ['[ 4 ] に入るいちばんいいものはどれですか。', ['握っていると言える', '握るはずがない', '握りかねない', '握るまでもない'], 0, 'Kolokasi alami "鍵を握っている" (memegang kunci keberhasilan) + "と言える".'],
    ],
  },
  N1: {
    title: '翻訳という行為の本質',
    paragraphs: [
      '機械翻訳の精度が飛躍的に向上した今日、「人間の翻訳家は不要になるのではないか」という議論が絶えない。実際、定型的なビジネス文書や技術マニュアルの処理においては、AIの速度と均一性は人間の [ 1 ] ところではない。',
      'しかし、文学作品や思想書の翻訳となると事情は一変する。そこでは単なる語句の置き換えにとどまらず、行間に潜む文化的背景や書き手の微妙な息遣いまでをも汲み取る力が [ 2 ]。原文のニュアンスを別の言語体系へと移し替える作業は、ある種の再創造にほかならない。',
      '言語とは単なる情報伝達の道具ではなく、世界を切り取る枠組みそのものである。そう考える [ 3 ]、技術がいかに進展しようとも、異なる文化の架け橋としての人間の翻訳者の役割が完全に失われることは [ 4 ]。',
    ],
    questions: [
      ['[ 1 ] に入るいちばんいいものはどれですか。', ['及ぶ', '足りる', '耐える', '至る'], 0, 'Idiom N1 "人間の及ぶところではない" (bukan sesuatu yang dapat ditandingi/dijangkau manusia).'],
      ['[ 2 ] に入るいちばんいいものはどれですか。', ['問われる', '問わずに済む', '問いかねない', '問うまでもない'], 0, 'Bentuk pasif formal "力が問われる" (kemampuan tersebut dipertaruhkan/diuji).'],
      ['[ 3 ] に入るいちばんいいものはどれですか。', ['につけ', 'とすれば', 'といえども', 'ながらも'], 1, 'Syarat logis "jika kita memandangnya demikian" → "そう考えるとすれば".'],
      ['[ 4 ] に入るいちばんいいものはどれですか。', ['あるまい', 'やまない', 'おかない', 'かねない'], 0, 'Bentuk dugaan negatif kuat tingkat N1 "〜ことはあるまい" (mustahil/tidak akan terjadi).'],
    ],
  },
};

export const JLPT_INFO_RETRIEVAL_EXP = {
  N5: {
    title: 'さくら市 プールのご案内',
    paragraphs: [
      'あいている日：火曜日〜日曜日（月曜日は休み）\n時間：午前9時〜午後8時（日曜日は午後6時まで）\n料金：おとな 500円 / 子ども（中学生まで）200円 / 65さい以上 300円',
      'ちゅうい：\n・ぼうしをかぶってください（うけつけで100円でかりられます）。\n・たべものはもちこめません（水やおちゃはいいです）。',
    ],
    questions: [
      [
        '大学生（20さい）の山田さんが、日曜日の午後3時にプールへ行きます。ぼうしを持っていません。いくら払いますか。',
        ['500円', '600円', '300円', '200円'],
        1,
        'Dewasa 500 yen + sewa topi renang 100 yen = 600 yen. Hari Minggu buka sampai 18.00 sehingga pukul 15.00 buka.',
      ],
      [
        'このプールのルールで正しいものはどれですか。',
        ['月曜日も午前9時から泳げる', 'おちゃを持って行ってもいい', '日曜日も午後8時まで泳げる', 'おにぎりを中で食べられる'],
        1,
        'Makanan tidak boleh dibawa masuk, tetapi air atau teh diperbolehkan ("水やおちゃはいいです").',
      ],
    ],
  },
  N4: {
    title: '駅前駐輪場 定期利用のお知らせ',
    paragraphs: [
      '利用料金（1か月）：\n・1階エリア：一般 2,200円 / 学生 1,500円\n・2階エリア：一般 1,600円 / 学生 1,100円\n※3か月まとめて申し込むと、合計金額から300円引きになります。',
      '申し込み受付：毎月20日〜25日（9:00〜17:00）管理室にて。\n必要なもの：身分証明書（学生は学生証も必須）、利用料金。\n※電動アシスト自転車は重いため、1階エリアのみ利用可能です。',
    ],
    questions: [
      [
        '大学生の佐藤さんは電動アシスト自転車を持っています。1か月分を申し込む場合、いくら払いますか。',
        ['1,100円', '1,500円', '1,600円', '2,200円'],
        1,
        'Sepeda listrik (電動アシスト自転車) hanya boleh di lantai 1. Tarif mahasiswa lantai 1 adalah 1.500 yen/bulan.',
      ],
      [
        '会社員（一般）の田中さんが、普通の自転車で2階エリアを3か月まとめて申し込むと、いくらになりますか。',
        ['4,500円', '4,800円', '6,300円', '3,000円'],
        0,
        'Umum lantai 2 = 1.600 × 3 = 4.800 yen, dikurangi diskon 3 bulan 300 yen = 4.500 yen.',
      ],
    ],
  },
  N3: {
    title: 'みどり市民講座「はじめての家庭菜園」募集要項',
    paragraphs: [
      '開催日程：5月10日〜6月7日の毎週土曜日（全5回）10:00〜12:00\n会場：みどり農業センター実習畑（雨天時は講義室）\n対象：市内在住・在勤の18歳以上の方（定員24名・応募多数の場合は抽選）',
      '受講料：3,500円（苗・肥料代込み。初回に現金で集めます）\n持ち物：軍手、汚れてもよい靴、飲み物（スコップ等の道具は無料貸出）\n締切：4月20日必着。往復はがき、または市公式サイトのフォームから応募してください（電話不可）。',
    ],
    questions: [
      [
        'この講座に応募できる条件と方法として正しいものはどれですか。',
        ['市外に住んでいるが市内の会社に勤めている人が、Webフォームから応募する', '市内在住の高校生（16歳）が、往復はがきで応募する', '市内在住の会社員が、4月18日に電話で申し込む', '市外在住・市外勤務の人が、会場に直接受講料を持って行く'],
        0,
        'Peserta boleh tinggal atau bekerja di kota (市内在住・在勤) usia ≥18 tahun, dan bisa mendaftar lewat formulir situs web.',
      ],
      [
        '参加者が自分で用意して持参しなければならないものはどれですか。',
        ['スコップと肥料', '軍手と汚れてもよい靴', '野菜の苗とじょうろ', 'テキスト代3,500円の振込用紙'],
        1,
        'Alat seperti sekop dipinjamkan gratis, bibit/pupuk sudah termasuk biaya, peserta wajib membawa sarung tangan kerja (軍手) dan sepatu yang boleh kotor.',
      ],
    ],
  },
  N2: {
    title: '国際シンポジウム2026 発表者・一般聴講者 登録案内',
    paragraphs: [
      '【開催日】10月22日（木）〜23日（金） 会場：国立国際会議場\n【参加区分と登録費】\n・早期登録（8月31日まで）：会員 12,000円 / 非会員 18,000円 / 学生 5,000円\n・通常登録（9月1日〜10月10日）：会員 15,000円 / 非会員 22,000円 / 学生 7,000円\n・当日会場受付：一律 25,000円（学生割引なし・現金決済不可、キャッシュレスのみ）',
      '【注意事項】\n1. ポスター発表を行う方は、8月20日までに要旨を提出し、早期登録期間内に決済を完了する必要があります。\n2. 9月15日以降のキャンセルについては返金いたしかねますが、同一所属機関内の代理出席は10月15日まで無料で変更可能です。',
    ],
    questions: [
      [
        '非会員の大学院生がポスター発表を行う場合、締切と登録費の組み合わせとして正しいものはどれですか。',
        ['8月20日までに要旨を提出し、8月31日までに5,000円を決済する', '8月31日までに要旨を提出し、当日会場で7,000円を現金で払う', '9月10日までに要旨を提出し、18,000円を決済する', '10月10日までに要旨を提出し、5,000円を決済する'],
        0,
        'Presenter poster wajib setor abstrak maksimal 20 Agustus dan melunasi registrasi awal sebelum 31 Agustus (tarif mahasiswa 5.000 yen).',
      ],
      [
        '通常登録を済ませた会員が、10月1日に急用で参加できなくなった場合、最も適切な対応はどれですか。',
        ['全額返金を申請する', '10月15日までに同じ職場の同僚へ代理出席の手続きをする', '当日会場で現金の払い戻しを受ける', '登録を翌年の大会へ繰り越す'],
        1,
        'Setelah 15 September tidak ada refund, tetapi penggantian peserta dari institusi yang sama gratis hingga 15 Oktober.',
      ],
    ],
  },
  N1: {
    title: '県立近代美術館 特別収蔵資料 閲覧・複写規定',
    paragraphs: [
      '1. 閲覧資格：大学研究者、大学院生、学芸員、または館長が特に認めた調査研究者に限る（一般公開展示以外の未公開資料）。\n2. 事前申請：閲覧希望日の14日前（休館日を除く）までに、所定申請書と所属機関の紹介状を提出すること。1日に閲覧できる資料は原則3点までとする。',
      '3. 撮影・複写：保存状態が「良好（Aランク）」の資料に限り、フラッシュ・三脚を使用しない私的撮影を許可する（1点につき手数料1,000円）。「要修復（Cランク）」資料は撮影不可とし、館所蔵のデジタル画像提供（1カット3,000円・納品まで約3週間）のみ受け付ける。\n4. 出版物やWeb媒体への掲載には、閲覧許可とは別途「二次利用許諾申請」が必要である。',
    ],
    questions: [
      [
        '大学院生が「要修復（Cランク）」の未公開資料を閲覧し、論文に掲載したい場合、規定に沿った手続きはどれですか。',
        ['14日前までに申請書と紹介状を出し、デジタル画像提供と別途二次利用許諾を申請する', '当日窓口で学生証を提示し、三脚なしで無料撮影して論文に掲載する', '1点につき1,000円を払えば、フラッシュなしで私的撮影しそのまま出版できる', '一般研究者ではないため、館長の特別許可があっても閲覧できない'],
        0,
        'Mahasiswa pascasarjana berhak mengajukan minimal 14 hari sebelumnya dengan surat pengantar; koleksi C-rank tidak boleh difoto sendiri (harus pesan gambar digital) dan publikasi butuh izin pemanfaatan sekunder terpisah.',
      ],
      [
        '「良好（Aランク）」の資料2点を私的調査のために撮影する場合の条件として正しいものはどれですか。',
        ['フラッシュと三脚を使わなければ、手数料2,000円で撮影できる', 'デジタル画像提供しか選べず、3週間待つ必要がある', '1日2点までなら手数料は無料になる', '二次利用許諾を先に取得しなければ撮影できない'],
        0,
        'Koleksi A-rank boleh difoto pribadi tanpa flash/tripod dengan biaya 1.000 yen per item (2 item = 2.000 yen).',
      ],
    ],
  },
};

export const JLPT_QUICK_RESPONSE_EXP = {
  N5: [
    ['すみません、トイレはどこですか。', ['あそこですよ。', 'きのう行きました。', 'とてもおいしいです。'], 0, 'Menanyakan lokasi toilet dijawab arah/lokasi: "あそこですよ" (di sebelah sana).'],
    ['きょうは　あついですね。', ['ええ、本当にあついですね。', 'はい、きのうでした。', 'いいえ、わかりません。'], 0, 'Basa-basi tentang cuaca panas dijawab setuju: "ええ、本当にあついですね".'],
    ['コーヒー、もういっぱい　いかがですか。', ['ありがとう、いただきます。', 'はい、飲みました。', 'いいえ、コーヒーです。'], 0, 'Tawaran segelas kopi lagi dijawab sopan: "ありがとう、いただきます".'],
    ['このかさ、だれのですか。', ['あ、わたしのです。', 'はい、雨です。', '五百円です。'], 0, 'Pertanyaan kepemilikan ("punya siapa") dijawab "あ、わたしのです" (oh, milik saya).'],
    ['しゅうまつは　なにをしましたか。', ['友だちと映画を見ました。', 'はい、しゅうまつです。', 'あした行きます。'], 0, 'Pertanyaan lampau "apa yang dilakukan akhir pekan" dijawab bentuk lampau "見ました".'],
    ['じゃ、おさきに　しつれいします。', ['おつかれさまでした。', 'いらっしゃいませ。', 'いただきます。'], 0, 'Saat rekan kerja pulang lebih dulu ("おさきにしつれいします"), balasannya "おつかれさまでした".'],
  ],
  N4: [
    ['あ、レポートを提出するのを忘れていました！', ['まだ間に合うから、すぐ出したほうがいいよ。', 'それはおめでとうございます。', 'きのう提出しておきましたよ。'], 0, 'Saat seseorang lupa mengumpulkan laporan, respons alami memberi saran cepat: "masih sempat, segera kumpulkan".'],
    ['この荷物、重そうですね。手伝いましょうか。', ['すみません、お願いできますか。', 'ええ、重くありませんでした。', 'いいえ、手伝ってください。'], 0, 'Menerima tawaran bantuan dengan sopan: "すみません、お願いできますか".'],
    ['来週の歓迎会、参加できそうですか。', ['すみません、その日はどうしても用事があって…。', 'はい、きのう参加しました。', 'いいえ、歓迎会ではありません。'], 0, 'Penolakan halus khas Jepang terhadap undangan: "Maaf, hari itu ada urusan mendesak...".'],
    ['日本の生活にはもう慣れましたか。', ['ええ、おかげさまでだいぶ慣れました。', 'いいえ、日本に住んでいませんでした。', 'はい、これから慣れる予定です。'], 0, 'Jawaban sopan dan natural atas pertanyaan adaptasi hidup di Jepang: "おかげさまでだいぶ慣れました".'],
    ['すみません、この近くに郵便局はありませんか。', ['この道をまっすぐ行くと、左側にありますよ。', 'いいえ、手紙を出しませんでした。', 'はい、午前九時までです。'], 0, 'Menanyakan keberadaan kantor pos di sekitar dijawab petunjuk arah yang jelas.'],
    ['テスト、難しかったですね。', ['本当ですね。特に最後のもんだいが大変でした。', 'はい、あしたテストがあります。', 'いいえ、とても易しいと思いますよ。'], 0, 'Berbagi kesan setelah ujian dijawab senada: "Betul sekali, terutama soal terakhir berat".'],
  ],
  N3: [
    ['さっき送った企画書、目を通していただけましたか。', ['申し訳ありません、今ちょうど確認しているところです。', 'ええ、送っておきましたよ。', 'いいえ、まだ作っていません。'], 0, 'Menjawab pertanyaan apakah sudah meninjau proposal dengan status sopan "sedang dicek sekarang".'],
    ['せっかく誘ってくれたのに、行けなくてごめんね。', ['気にしないで。また今度ゆっくり会おう。', 'どういたしまして。', '行けてよかったね。'], 0, 'Membalas permintaan maaf teman yang batal ikut: "Jangan dipikirkan, lain kali kita ketemu santai".'],
    ['このプロジェクト、予定どおり進められそう？', ['少し遅れていますが、今週中には挽回できる見込みです。', 'はい、きのう終わりましたよ。', 'いいえ、予定はありませんでした。'], 0, 'Laporan progres kerja realistis: agak terlambat namun diperkirakan terkejar minggu ini.'],
    ['課長、来週の出張の件でご相談があるんですが。', ['いいよ、午後の会議のあとで時間を作るから。', '出張はお疲れさまでした。', 'はい、相談してくださいました。'], 0, 'Atasan menanggapi permintaan konsultasi bawahan dengan menjadwalkan waktu setelah rapat siang.'],
    ['ずいぶん顔色が悪いけど、大丈夫？', ['実は昨夜あまり眠れなくて、ちょっと頭が痛いんだ。', 'ありがとう、新しい服なんだ。', 'ええ、とても元気に見えますよ。'], 0, 'Menanggapi perhatian soal wajah pucat dengan menjelaskan kurang tidur dan sedikit pusing.'],
    ['この靴、デザインは気に入ったんだけど、ちょっときついかも。', ['一つ上のサイズもお持ちしましょうか。', 'デザインはお好きではないんですね。', 'きついほうが歩きやすいですよ。'], 0, 'Respons staf toko sepatu yang tepat saat pelanggan bilang agak sempit: menawarkan ukuran lebih besar.'],
  ],
  N2: [
    ['新システムへの移行、現場から反対の声は出ていませんか。', ['当初は戸惑いもありましたが、研修後は概ね好評です。', 'はい、移行は中止になりましたから安心です。', 'いいえ、新システムはまだ届いていません。'], 0, 'Laporan profesional: awalnya ada kebingungan, tetapi setelah pelatihan umumnya disambut baik.'],
    ['先日のプレゼン、クライアントの反応はどうだった？', ['細部の修正要望はありましたが、大筋では合意を得られました。', 'まだプレゼンの準備を始めたばかりです。', 'クライアントは欠席していました。'], 0, 'Menjawab hasil presentasi klien secara tepat: ada revisi detail, namun garis besarnya disetujui.'],
    ['この条件で契約を結ぶのは、少しリスクが高いのではないでしょうか。', ['おっしゃる通りです。法務部にもう一度精査させましょう。', 'リスクが高いので今すぐ契約しましょう。', '契約書はすでに破棄しました。'], 0, 'Menanggapi peringatan risiko rekan secara konstruktif: setuju dan meminta divisi hukum menelaah ulang.'],
    ['お忙しいところ恐縮ですが、推薦状をお願いできないでしょうか。', ['構いませんよ。提出期限と必要な項目を教えていただけますか。', '忙しいので推薦状は受け取れません。', 'こちらこそありがとうございました。'], 0, 'Menyetujui permintaan surat rekomendasi dengan menanyakan tenggat dan poin yang diperlukan.'],
    ['アンケート結果を見る限り、若年層への認知度が課題ですね。', ['そうですね。SNSを活用した広報戦略を練り直す必要がありそうです。', '若年層はすでに全員知っていますね。', 'アンケートは来月実施する予定です。'], 0, 'Menanggapi temuan survei dengan usulan konkret: menyusun ulang strategi promosi lewat SNS.'],
    ['急な予定変更でご迷惑をおかけして申し訳ございません。', ['とんでもございません。日程の再調整、承知いたしました。', 'はい、大変迷惑でした。', '予定どおりで結構です。'], 0, 'Balasan bisnis keigo yang santun atas permintaan maaf perubahan jadwal: "とんでもございません..."'],
  ],
  N1: [
    ['今回の調査報告、数字の根拠にやや説得力を欠くきらいがあるね。', ['ご指摘ありがとうございます。一次データの出典を補足して再提出いたします。', '説得力があるとのこと、安心いたしました。', '数字は概算ですので確認不要かと存じます。'], 0, 'Menerima kritik halus ("〜きらいがある") dengan sigap berjanji melengkapi sumber data primer.'],
    ['前任者の方針をそのまま踏襲するだけでよいものでしょうか。', ['おっしゃる通り、環境の変化を踏まえて抜本的に見直す時期に来ていますね。', '踏襲したほうが新しい発想が生まれますよ。', '前任者にはまだ会っておりません。'], 0, 'Pertanyaan retoris ("apakah cukup sekadar meniru kebijakan pendahulu?") dijawab sepakat untuk evaluasi mendasar.'],
    ['先方の提示額、こちらの想定を大幅に下回っているんですが。', ['妥協できる線を見極めたうえで、再交渉を打診するほかありませんね。', '想定より高くて助かりましたね。', 'そのまま受け入れれば交渉は不要ですね。'], 0, 'Menanggapi tawaran harga jauh di bawah ekspektasi: tentukan batas kompromi lalu ajukan negosiasi ulang.'],
    ['この件、部長の決裁を仰がずとも課内で判断して差し支えないでしょうか。', ['念のため事後報告は必須ですが、実務判断は任せて問題ありません。', '決裁を仰がないと絶対に認められませんよ。', '部長はすでに承認済みだそうです。'], 0, 'Menjawab pertanyaan wewenang keputusan: boleh diputuskan di tingkat seksi asal tetap melapor sesudahnya.'],
    ['新事業の立ち上げ、リスクを恐れていては機を逸しかねませんよ。', ['確かに慎重論に傾きすぎていました。まずは小規模で実証実験を始めましょう。', '機を逸したほうが安全ですね。', 'リスクがないので今すぐ撤退しましょう。'], 0, 'Menanggapi dorongan agar tidak kehilangan momentum: setuju memulai uji coba skala kecil terlebih dahulu.'],
    ['彼の発言、言葉尻を捉えれば誤解を招きかねない表現でしたね。', ['ええ、真意はそこになかったのでしょうが、補足説明を入れたほうが賢明ですね。', '言葉尻が正確だったので誤解は起きませんね。', '発言しなかったのは残念でした。'], 0, 'Menanggapi komentar soal diksi yang rawan salah paham: menyarankan klarifikasi tambahan.'],
  ],
};

// Fresh authentic JLPT Choukai dialogues for Paket 2 (N4–N1) & Paket 3 (N5) so every package has 100% distinct listening audio!
export const JLPT_CHOUKAI_EXP = {
  N5: [
    { id: 'exp-n5-1', taskType: 'kadai', titleJp: '駅での待ち合わせ', titleEn: 'Meeting at the Station', introJp: '男の人と女の人が電話で話しています。二人はどこで会いますか。', lines: [{ speaker: '男', role: 'male', jp: 'もしもし、いま駅に着きました。どこにいますか。' }, { speaker: '女', role: 'female', jp: '北口の本屋の前にいます。あっ、でも人がたくさんいますね。' }, { speaker: '男', role: 'male', jp: 'じゃあ、本屋のとなりの喫茶店の前にしましょうか。' }, { speaker: '女', role: 'female', jp: 'はい、わかりました。そこで待っています。' }], questionJp: '二人はどこで会いますか。', choices: ['本屋の前', '喫茶店の前', '南口の改札', '駅の中のレストラン'], answerIndex: 1, explanationEn: 'Depan toko buku ramai, sehingga mereka sepakat bertemu di depan kedai kopi (喫茶店の前) sebelahnya.' },
    { id: 'exp-n5-2', taskType: 'kadai', titleJp: '教室のそうじ', titleEn: 'Classroom Cleaning', introJp: '先生が学生に話しています。学生はまず何をしますか。', lines: [{ speaker: '先生', role: 'female', jp: '授業が終わりましたね。帰る前に教室をきれいにしましょう。' }, { speaker: '先生', role: 'female', jp: 'まず、黒板を消してください。そのあとで、まどを閉めて、電気を消してください。' }], questionJp: '学生はまず何をしますか。', choices: ['まどを閉める', '電気を消す', '黒板を消す', 'いすを並べる'], answerIndex: 2, explanationEn: 'Guru menginstruksikan langkah pertama ("まず") adalah menghapus papan tulis (黒板を消す).' },
    { id: 'exp-n5-3', taskType: 'kadai', titleJp: 'スーパーの買い物', titleEn: 'Grocery Shopping', introJp: '母と息子が話しています。息子は何を買いますか。', lines: [{ speaker: '母', role: 'female', jp: 'けんた、スーパーへ行って、ぎゅうにゅうとたまごを買ってきてくれる？' }, { speaker: '男', role: 'male', jp: 'うん、いいよ。パンはいらない？' }, { speaker: '母', role: 'female', jp: 'パンはまだあるよ。あ、たまごも冷蔵庫に少しあったわ。ぎゅうにゅうだけでいいよ。' }], questionJp: '息子は何を買いますか。', choices: ['ぎゅうにゅうとたまご', 'ぎゅうにゅうだけ', 'パンとたまご', 'ぎゅうにゅうとパン'], answerIndex: 1, explanationEn: 'Ibu menyadari roti dan telur masih ada, sehingga hanya perlu membeli susu (ぎゅうにゅうだけ).' },
    { id: 'exp-n5-4', taskType: 'point', titleJp: '図書館の休み', titleEn: 'Library Holiday', introJp: '女の人と男の人が話しています。図書館はいつ休みですか。', lines: [{ speaker: '女', role: 'female', jp: 'あした、水曜日に図書館へ行こうと思っています。' }, { speaker: '男', role: 'male', jp: 'あ、水曜日は休みですよ。月曜日と水曜日が休みなんです。' }, { speaker: '女', role: 'female', jp: 'えっ、本当ですか。じゃあ木曜日に行きます。' }], questionJp: '女の人はいつ図書館へ行きますか。', choices: ['月曜日', '火曜日', '水曜日', '木曜日'], answerIndex: 3, explanationEn: 'Karena Rabu tutup, wanita tersebut memutuskan pergi hari Kamis (木曜日).' },
    { id: 'exp-n5-5', taskType: 'point', titleJp: 'たんじょうびのプレゼント', titleEn: 'Birthday Gift', introJp: '男の人と女の人が話しています。男の人は何をあげましたか。', lines: [{ speaker: '女', role: 'female', jp: 'きのう、妹さんのたんじょうびでしたね。何をあげましたか。' }, { speaker: '男', role: 'male', jp: 'かばんを買おうと思ったんですが、高かったので、かわいいノートをあげました。' }], questionJp: '男の人は妹に何をあげましたか。', choices: ['かばん', 'ノート', 'とけい', '花'], answerIndex: 1, explanationEn: 'Tas terlalu mahal, sehingga ia memberikan buku catatan lucu (ノート).' },
    { id: 'exp-n5-6', taskType: 'kadai', titleJp: '薬の飲み方', titleEn: 'Taking Medicine', introJp: '医者が女の人に話しています。女の人はいつ薬を飲みますか。', lines: [{ speaker: '医者', role: 'male', jp: 'この薬は一日二回飲んでください。朝ごはんのあとと、晩ごはんのあとです。昼は飲まなくてもいいです。' }], questionJp: '女の人はいつ薬を飲みますか。', choices: ['朝と昼のあと', '朝と晩のあと', '朝と晩の前', '一日三回'], answerIndex: 1, explanationEn: 'Dokter meminta minum dua kali sehari: sesudah sarapan dan sesudah makan malam (朝と晩のあと).' },
    { id: 'exp-n5-7', taskType: 'point', titleJp: '好きな季節', titleEn: 'Favorite Season', introJp: '男の人と女の人が話しています。男の人はどうして秋が好きですか。', lines: [{ speaker: '女', role: 'female', jp: 'たなかさんは、どの季節がいちばん好きですか。' }, { speaker: '男', role: 'male', jp: '秋です。夏はあつすぎますし、冬はさむいですからね。秋はすずしくて、くだものもおいしいです。' }], questionJp: '男の人が秋を好きな理由は何ですか。', choices: ['雪がたくさん降るから', 'すずしくてくだものがおいしいから', '海で泳げるから', '休みが長いから'], answerIndex: 1, explanationEn: 'Ia menyukai musim gugur karena sejuk dan buah-buahannya enak.' },
    { id: 'exp-n5-8', taskType: 'kadai', titleJp: '電車の時間', titleEn: 'Train Departure', introJp: '男の人と女の人が話しています。二人は何時の電車に乗りますか。', lines: [{ speaker: '女', role: 'female', jp: 'つぎの電車は10時15分ですね。' }, { speaker: '男', role: 'male', jp: 'でも、まだ切符を買っていませんよ。ちょっと間に合わないかもしれません。' }, { speaker: '女', role: 'female', jp: 'そうですね。じゃあ、その次の10時30分の電車にしましょう。' }], questionJp: '二人は何時の電車に乗りますか。', choices: ['10時05分', '10時15分', '10時30分', '10時45分'], answerIndex: 2, explanationEn: 'Karena belum beli tiket, mereka sepakat naik kereta berikutnya pukul 10:30.' },
    { id: 'exp-n5-9', taskType: 'point', titleJp: 'アルバイトの曜日', titleEn: 'Part-time Work Days', introJp: '女の学生が話しています。女の学生は一週間に何回アルバイトをしますか。', lines: [{ speaker: '女', role: 'female', jp: 'わたしは駅前のパン屋でアルバイトをしています。火曜日と木曜日と土曜日に働きます。日曜日は休みます。' }], questionJp: '一週間に何回アルバイトをしますか。', choices: ['二回', '三回', '四回', '五回'], answerIndex: 1, explanationEn: 'Selasa, Kamis, dan Sabtu = 3 kali seminggu (三回).' },
    { id: 'exp-n5-10', taskType: 'kadai', titleJp: 'レストランの注文', titleEn: 'Ordering at a Restaurant', introJp: 'レストランで女の人と男の人が話しています。男の人は何を注文しますか。', lines: [{ speaker: '女', role: 'female', jp: 'わたしはカレーライスにします。飲み物は冷たいおちゃ。' }, { speaker: '男', role: 'male', jp: 'ぼくはうどんにしようかな。あ、でも今日は寒いから、あたたかいラーメンにします。' }], questionJp: '男の人は何を注文しますか。', choices: ['カレーライス', 'うどん', 'ラーメン', '冷たいおちゃ'], answerIndex: 2, explanationEn: 'Sempat memikirkan udon, tetapi karena dingin ia memilih ramen hangat.' },
    { id: 'exp-n5-11', taskType: 'point', titleJp: '新しいアパート', titleEn: 'New Apartment', introJp: '男の人と女の人が話しています。女の人の新しい部屋はどうですか。', lines: [{ speaker: '男', role: 'male', jp: '新しいアパートはどうですか。広いですか。' }, { speaker: '女', role: 'female', jp: 'あまり広くないんですが、駅から近くて、とても明るいですよ。' }], questionJp: '新しい部屋について正しいものはどれですか。', choices: ['広くて暗い', 'あまり広くないが、明るくて駅から近い', '駅から遠くて静か', '古くて狭い'], answerIndex: 1, explanationEn: 'Tidak terlalu luas, namun dekat stasiun dan sangat terang.' },
    { id: 'exp-n5-12', taskType: 'kadai', titleJp: '写真の場所', titleEn: 'Where to Put the Photo', introJp: '女の人と男の人が話しています。写真はどこに置きますか。', lines: [{ speaker: '女', role: 'female', jp: 'このかぞくの写真、テレビの上に置きましょうか。' }, { speaker: '男', role: 'male', jp: 'テレビの上はあぶないよ。本だなの上はどう？' }, { speaker: '女', role: 'female', jp: 'いいですね。そこに置きますね。' }], questionJp: '写真はどこに置きますか。', choices: ['テレビの上', 'つくえの中', '本だなの上', 'テーブルの下'], answerIndex: 2, explanationEn: 'Atas TV berbahaya, jadi mereka menaruh foto di atas rak buku (本だなの上).' },
    { id: 'exp-n5-13', taskType: 'point', titleJp: '週末の天気', titleEn: 'Weekend Weather', introJp: '天気予報を聞いています。日曜日の午後の天気はどうなりますか。', lines: [{ speaker: 'アナウンサー', role: 'narrator', jp: '土曜日は一日中いい天気でしょう。日曜日は朝は曇りますが、午後からは雨が降るでしょう。' }], questionJp: '日曜日の午後の天気はどうなりますか。', choices: ['晴れ', '曇り', '雨', '雪'], answerIndex: 2, explanationEn: 'Minggu pagi berawan, tetapi mulai siang/sore akan turun hujan (雨).' },
    { id: 'exp-n5-14', taskType: 'kadai', titleJp: '荷物の受け取り', titleEn: 'Receiving a Package', introJp: '男の人と女の人が話しています。荷物はいつ届きますか。', lines: [{ speaker: '女', role: 'female', jp: 'さっき郵便局から電話があって、大きい荷物が届いているそうです。' }, { speaker: '男', role: 'male', jp: '今日の夕方に持ってきてもらえますか。' }, { speaker: '女', role: 'female', jp: '今日はもういっぱいだそうです。あしたの午前十時に届けてもらうことにしました。' }], questionJp: '荷物はいつ届きますか。', choices: ['今日の午後', '今日の夕方', 'あしたの午前十時', 'あしたの午後二時'], answerIndex: 2, explanationEn: 'Pengiriman hari ini sudah penuh, jadi paket dijadwalkan tiba besok pukul 10:00 pagi.' },
    { id: 'exp-n5-15', taskType: 'point', titleJp: '週末の映画', titleEn: 'Weekend Movie', introJp: '男の人と女の人が話しています。二人はどの映画を見ますか。', lines: [{ speaker: '男', role: 'male', jp: '土曜日に映画を見に行きませんか。おもしろいアニメと、日本の古い映画がありますよ。' }, { speaker: '女', role: 'female', jp: 'アニメは先週見たんです。日本の古い映画が見たいです。' }, { speaker: '男', role: 'male', jp: 'じゃあ、それにしましょう。' }], questionJp: '二人はどの映画を見ますか。', choices: ['新しいアニメ', '日本の古い映画', 'アメリカの音楽映画', 'こわい映画'], answerIndex: 1, explanationEn: 'Wanita sudah menonton anime minggu lalu, sehingga mereka memilih film Jepang lama (日本の古い映画).' },
    { id: 'exp-n5-16', taskType: 'kadai', titleJp: '教室の移動', titleEn: 'Changing Classrooms', introJp: '日本語学校で先生が話しています。学生はあしたどの教室へ行きますか。', lines: [{ speaker: '先生', role: 'female', jp: 'みなさん、あしたの漢字の授業ですが、いつもの201の教室はエアコンを直しますから、3階の305の教室で行います。間違えないでくださいね。' }], questionJp: 'あしたの授業はどの教室ですか。', choices: ['201の教室', '205の教室', '301の教室', '305の教室'], answerIndex: 3, explanationEn: 'Ruang 201 sedang perbaikan AC, sehingga kelas besok pindah ke ruang 305 di lantai 3.' },
    { id: 'exp-n5-17', taskType: 'point', titleJp: '犬のさんぽ', titleEn: 'Walking the Dog', introJp: '男の子が自分の犬について話しています。毎日いつさんぽしますか。', lines: [{ speaker: '男', role: 'male', jp: 'わたしの犬はポチといいます。毎日、朝ごはんの前に公園を三十分さんぽします。夜はお父さんがさんぽに連れて行きます。' }], questionJp: '男の子は毎日いつ犬とさんぽしますか。', choices: ['朝ごはんの前', '朝ごはんのあと', '昼ごはんのあと', '夜'], answerIndex: 0, explanationEn: 'Anak laki-laki berjalan bersama anjingnya setiap pagi sebelum sarapan (朝ごはんの前), sedangkan malam dilakukan ayahnya.' },
    { id: 'exp-n5-18', taskType: 'kadai', titleJp: 'ケーキ屋での注文', titleEn: 'Ordering at a Cake Shop', introJp: 'ケーキ屋で客と店員が話しています。客はケーキをいくつ買いますか。', lines: [{ speaker: '客', role: 'female', jp: 'すみません、いちごのケーキを二つと、チーズケーキを一つください。' }, { speaker: '店員', role: 'male', jp: 'すみません、チーズケーキはちょうど売り切れてしまいました。' }, { speaker: '客', role: 'female', jp: 'そうですか。じゃあ、代わりにチョコレートのケーキを二つください。' }], questionJp: '客は全部でケーキをいくつ買いますか。', choices: ['二つ', '三つ', '四つ', '五つ'], answerIndex: 2, explanationEn: '2 kue stroberi + 2 kue cokelat pengganti cheesecake = total 4 kue (四つ).' },
    { id: 'exp-n5-19', taskType: 'point', titleJp: '友達の家への行き方', titleEn: 'Directions to a Friend’s House', introJp: '女の人が電話で道の行き方を説明しています。男の人は郵便局の角をどうしますか。', lines: [{ speaker: '女', role: 'female', jp: '駅の南口を出たら、まっすぐ歩いてください。五分くらい歩くと左に郵便局があります。その角を右に曲がると、すぐわたしの家が見えますよ。' }], questionJp: '男の人は郵便局の角をどうしますか。', choices: ['左に曲がる', '右に曲がる', 'そのまままっすぐ行く', '駅へ戻る'], answerIndex: 1, explanationEn: 'Setelah melihat kantor pos di sebelah kiri, belok kanan (右に曲がる) di sudut tersebut.' },
  ],
  N4: [
    { id: 'exp-n4-1', taskType: 'kadai', titleJp: '会議室の準備', titleEn: 'Preparing the Meeting Room', introJp: '会社で男の人と女の人が話しています。女の人はこれから何をしますか。', lines: [{ speaker: '男', role: 'male', jp: '鈴木さん、午後の会議の資料、もうコピーできましたか。' }, { speaker: '女', role: 'female', jp: 'はい、二十部用意して机に並べてあります。お茶の準備も終わりました。' }, { speaker: '男', role: 'male', jp: 'ありがとう。じゃあ、プロジェクターがちゃんと動くか確認しておいてもらえますか。' }, { speaker: '女', role: 'female', jp: 'わかりました、すぐ確認します。' }], questionJp: '女の人はこれから何をしますか。', choices: ['資料をコピーする', 'お茶をいれる', 'プロジェクターを確認する', '机を並べる'], answerIndex: 2, explanationEn: 'Fotokopi dan teh sudah selesai; tugas berikutnya adalah mengecek proyektor.' },
    { id: 'exp-n4-2', taskType: 'kadai', titleJp: '引っ越しの手伝い', titleEn: 'Helping with Moving', introJp: '男の人と女の人が話しています。男の人は土曜日に何を持って行きますか。', lines: [{ speaker: '女', role: 'female', jp: '土曜日、引っ越しの手伝いに来てくれてありがとう。軍手はこっちで用意してあるよ。' }, { speaker: '男', role: 'male', jp: '助かるよ。じゃあ、ぼくは何か持って行こうか。ガムテープとか？' }, { speaker: '女', role: 'female', jp: 'テープはたくさんあるんだ。悪いけど、大きいハサミを貸してくれる？' }, { speaker: '男', role: 'male', jp: '了解、忘れないように持って行くね。' }], questionJp: '男の人は何を持って行きますか。', choices: ['軍手', 'ガムテープ', '大きいハサミ', '段ボール箱'], answerIndex: 2, explanationEn: 'Sarung tangan dan lakban sudah ada; ia diminta membawa gunting besar (大きいハサミ).' },
    { id: 'exp-n4-3', taskType: 'point', titleJp: '工場見学の集合時間', titleEn: 'Factory Tour Meeting Time', introJp: '大学の先生が学生に話しています。バスは何時に出発しますか。', lines: [{ speaker: '先生', role: 'male', jp: 'あしたの工場見学ですが、バスは9時ちょうどに出発します。点呼をしますので、遅くても8時45分までには正門の前に集まってください。' }], questionJp: '学生は何時までに集まらなければなりませんか。', choices: ['8時30分', '8時45分', '9時00分', '9時15分'], answerIndex: 1, explanationEn: 'Bus berangkat pukul 9:00, tetapi mahasiswa wajib berkumpul paling lambat pukul 8:45.' },
    { id: 'exp-n4-4', taskType: 'gaiyou', titleJp: '料理教室の変更', titleEn: 'Cooking Class Change', introJp: '留守番電話のメッセージを聞いています。この電話で一番伝えたいことは何ですか。', lines: [{ speaker: '女', role: 'female', jp: 'もしもし、みどり料理教室です。今週金曜日のパン作りのクラスですが、講師が風邪を引いてしまったため、来週の金曜日に延期することになりました。場所と時間は変わりません。' }], questionJp: 'このメッセージで伝えたいことは何ですか。', choices: ['教室の場所が変わったこと', '今週のクラスが来週に延期されたこと', '作るメニューが変わったこと', '参加費が高くなったこと'], answerIndex: 1, explanationEn: 'Pesan utama adalah penundaan kelas membuat roti dari Jumat ini ke Jumat depan.' },
    { id: 'exp-n4-5', taskType: 'kadai', titleJp: '図書館の予約本', titleEn: 'Reserved Library Book', introJp: '図書館で女の人と係員が話しています。女の人はいつまでに本を取りに行かなければなりませんか。', lines: [{ speaker: '女', role: 'female', jp: '予約していた本が届いたとメールが来たんですが、今日はカードを持っていません。' }, { speaker: '男', role: 'male', jp: '本は今日から一週間、つまり今度の日曜日までお取り置きできますので、カードをお持ちのときにまたお越しください。' }], questionJp: '女の人はいつまでに取りに行けばいいですか。', choices: ['今日中', 'あしたまで', '今度の日曜日まで', '来月の終わりまで'], answerIndex: 2, explanationEn: 'Buku disimpan selama satu minggu hingga hari Minggu mendatang (今度の日曜日まで).' },
    { id: 'exp-n4-6', taskType: 'point', titleJp: 'アルバイトを変えた理由', titleEn: 'Reason for Changing Job', introJp: '男の学生と女の学生が話しています。男の学生はどうして前のアルバイトをやめましたか。', lines: [{ speaker: '女', role: 'female', jp: 'たかし君、コンビニのバイトやめたんだって？時給が安かったの？' }, { speaker: '男', role: 'male', jp: 'いや、時給は悪くなかったし、店長も優しかったんだ。ただ、夜おそくまで働くから、朝の授業に起きられなくなってしまってね。' }], questionJp: '男の学生がアルバイトをやめた理由は何ですか。', choices: ['時給が安かったから', '店長が厳しかったから', '夜おそくて朝の授業に差し支えたから', '店が家から遠すぎたから'], answerIndex: 2, explanationEn: 'Alasan utamanya adalah kerja hingga larut malam membuatnya tidak bisa bangun untuk kuliah pagi.' },
    { id: 'exp-n4-7', taskType: 'gaiyou', titleJp: '地域の防災訓練', titleEn: 'Community Disaster Drill', introJp: '町の放送を聞いています。住民に何をするように呼びかけていますか。', lines: [{ speaker: 'アナウンサー', role: 'narrator', jp: '今度の日曜日、午前10時から小学校のグラウンドで防災訓練を行います。消火器の使い方や、非常食の試食も体験できます。家族そろってぜひご参加ください。' }], questionJp: 'この放送は何について知らせていますか。', choices: ['小学校の運動会の中止', '日曜日の防災訓練への参加呼びかけ', 'ゴミの出し方のルール変更', '水道工事による断水'], answerIndex: 1, explanationEn: 'Pengumuman mengajak warga menghadiri latihan mitigasi bencana hari Minggu pukul 10:00.' },
    { id: 'exp-n4-8', taskType: 'kadai', titleJp: 'ホテルの朝食', titleEn: 'Hotel Breakfast', introJp: 'ホテルのフロントで客と係員が話しています。客はあしたどこで朝食を食べますか。', lines: [{ speaker: '男', role: 'male', jp: '朝食は2階のレストランですか。' }, { speaker: '女', role: 'female', jp: '通常は2階でございますが、あしたは改装工事のため、1階のラウンジでご用意しております。7時から9時半までご利用いただけます。' }], questionJp: '客はあしたどこで朝食を食べますか。', choices: ['2階のレストラン', '1階のラウンジ', '自分の部屋', 'ホテルの外のカフェ'], answerIndex: 1, explanationEn: 'Karena renovasi di lantai 2, sarapan besok disajikan di lounge lantai 1.' },
    { id: 'exp-n4-9', taskType: 'point', titleJp: 'カメラの修理', titleEn: 'Camera Repair', introJp: '店で客と店員が話しています。修理はいつ終わりますか。', lines: [{ speaker: '女', role: 'female', jp: 'このカメラ、シャッターが動かなくなったんですが、すぐ直りますか。' }, { speaker: '男', role: 'male', jp: '部品を取り寄せる必要がありますね。早ければ来週の火曜日、遅くても木曜日にはお渡しできます。' }], questionJp: '修理が遅くてもいつまでに終わりますか。', choices: ['今日中', 'あした', '来週の火曜日', '来週の木曜日'], answerIndex: 3, explanationEn: 'Paling cepat Selasa depan, paling lambat Kamis depan (遅くても木曜日).' },
    { id: 'exp-n4-10', taskType: 'kadai', titleJp: 'パーティーの飲み物', titleEn: 'Party Drinks', introJp: '男の人と女の人がパーティーの準備について話しています。男の人は何を買いに行きますか。', lines: [{ speaker: '女', role: 'female', jp: 'オレンジジュースとお茶はもう冷蔵庫に冷やしてあるよ。' }, { speaker: '男', role: 'male', jp: 'じゃあ、氷と紙コップを買ってこようか。' }, { speaker: '女', role: 'female', jp: '紙コップは棚にたくさんあった！氷だけお願い。' }], questionJp: '男の人は何を買いに行きますか。', choices: ['ジュースとお茶', '紙コップと氷', '氷だけ', '紙皿とコップ'], answerIndex: 2, explanationEn: 'Gelas kertas masih banyak di rak, jadi hanya perlu membeli es batu (氷だけ).' },
    { id: 'exp-n4-11', taskType: 'point', titleJp: '電車内のアナウンス', titleEn: 'Train Delay Announcement', introJp: '電車のアナウンスを聞いています。電車はどうして止まっていますか。', lines: [{ speaker: 'アナウンサー', role: 'narrator', jp: 'お客様にお知らせいたします。ただいま前の駅で安全確認を行っているため、この電車はしばらく停車いたします。発車まであと五分ほどお待ちください。' }], questionJp: '電車が止まっている理由は何ですか。', choices: ['大雨で線路が見えないから', '前の駅で安全確認をしているから', '電気が止まったから', '終点に着いたから'], answerIndex: 1, explanationEn: 'Kereta berhenti sementara karena pengecekan keselamatan di stasiun sebelumnya (前の駅で安全確認).' },
    { id: 'exp-n4-12', taskType: 'gaiyou', titleJp: '新しいスポーツジム', titleEn: 'New Sports Gym', introJp: '女の人が新しく通い始めたジムについて話しています。女の人が一番気に入っている点は何ですか。', lines: [{ speaker: '女', role: 'female', jp: '先月から駅前のジムに通っています。プールはないし、少し狭いんですが、夜11時まで開いているので仕事帰りに行けるのが最高なんです。' }], questionJp: '女の人がこのジムを気に入っている一番の理由は何ですか。', choices: ['大きいプールがあること', '会費がとても安いこと', '夜遅くまで開いていること', '自宅のすぐ隣にあること'], answerIndex: 2, explanationEn: 'Meski tanpa kolam renang dan agak sempit, ia paling menyukai jam buka hingga pukul 23:00.' },
    { id: 'exp-n4-13', taskType: 'kadai', titleJp: 'レポートの提出方法', titleEn: 'Report Submission Method', introJp: '先生が学生に話しています。学生はレポートをどうやって提出しますか。', lines: [{ speaker: '先生', role: 'female', jp: '期末レポートですが、紙に印刷して出す必要はありません。大学のウェブサイトにPDFでアップロードしてください。メール添付は受け付けません。' }], questionJp: '学生はどうやってレポートを提出しますか。', choices: ['紙に印刷して研究室に出す', '大学のウェブサイトにPDFで上げる', '先生にメールで添付して送る', '郵便で送る'], answerIndex: 1, explanationEn: 'Laporan harus diunggah dalam format PDF ke situs web universitas, bukan cetak atau email.' },
    { id: 'exp-n4-14', taskType: 'point', titleJp: '花見の場所取り', titleEn: 'Cherry Blossom Spot', introJp: '男の人と女の人が話しています。二人は日曜日の何時に公園で会いますか。', lines: [{ speaker: '男', role: 'male', jp: '日曜日のお花見、11時に始めようか。' }, { speaker: '女', role: 'female', jp: '11時だと良い場所がなくなっちゃうよ。わたしと佐藤くんで9時半に行って場所を取っておくから、みんなは10時半に来て。' }], questionJp: '女の人は何時に公園へ行きますか。', choices: ['9時00分', '9時30分', '10時30分', '11時00分'], answerIndex: 1, explanationEn: 'Wanita dan Sato akan datang pukul 9:30 untuk mengamankan tempat.' },
    { id: 'exp-n4-15', taskType: 'kadai', titleJp: '忘れ物の問い合わせ', titleEn: 'Lost Item Inquiry', introJp: '駅の事務室で女の人と駅員が話しています。女の人はこのあと何をしますか。', lines: [{ speaker: '女', role: 'female', jp: 'すみません、さっきの電車に青い傘を忘れてしまったんですが。' }, { speaker: '男', role: 'male', jp: '終点の駅に確認してみますので、こちらの紙にお名前と電話番号を書いてお待ちいただけますか。' }], questionJp: '女の人はまず何をしますか。', choices: ['終点の駅まで行く', '紙に名前と電話番号を書く', '新しい傘を買う', '電車の中を探しに戻る'], answerIndex: 1, explanationEn: 'Petugas stasiun meminta penumpang menulis nama dan nomor telepon di formulir sambil mengecek ke stasiun akhir.' },
  ],
  N3: [
    { id: 'exp-n3-1', taskType: 'kadai', titleJp: '展示会ブースの設営', titleEn: 'Expo Booth Setup', introJp: '会社で上司と部下が話しています。部下はまず何をしますか。', lines: [{ speaker: '上司', role: 'male', jp: '明日の展示会、パンフレットは会場に届いているかな。' }, { speaker: '部下', role: 'female', jp: 'はい、先ほど運送会社から到着の連絡がありました。あとは案内パネルの設置ですね。' }, { speaker: '上司', role: 'male', jp: 'パネルは明日の朝みんなでやろう。それより、今すぐ名刺の在庫を確認して、足りなければ追加印刷を頼んでおいてくれ。' }], questionJp: '部下はまず何をしますか。', choices: ['運送会社に連絡する', '案内パネルを設置する', '名刺の在庫を確認する', 'パンフレットを書き直す'], answerIndex: 2, explanationEn: 'Atasan meminta segera memeriksa stok kartu nama (名刺の在庫を確認) hari ini.' },
    { id: 'exp-n3-2', taskType: 'point', titleJp: 'オンライン講座の利点', titleEn: 'Benefits of Online Course', introJp: '男の人と女の人がオンライン語学講座について話しています。女の人が一番助かっているのは何ですか。', lines: [{ speaker: '男', role: 'male', jp: 'オンラインの英語講座、続いてる？' }, { speaker: '女', role: 'female', jp: 'うん。通学時間がいらないのもいいけど、何より授業の録画を何度でも見返せるのが一番助かっているよ。聞き取れなかった部分を復習できるからね。' }], questionJp: '女の人が一番助かっている点は何ですか。', choices: ['受講料が無料なこと', '授業の録画を繰り返し見返せること', '毎回違う先生を選べること', '宿題がまったくないこと'], answerIndex: 1, explanationEn: 'Hal yang paling membantunya ("何より〜一番助かっている") adalah rekaman kelas bisa ditonton ulang.' },
    { id: 'exp-n3-3', taskType: 'gaiyou', titleJp: 'フードロス削減の取り組み', titleEn: 'Food Waste Reduction', introJp: 'ラジオでスーパーの店長が話しています。店長が紹介している取り組みは何ですか。', lines: [{ speaker: '店長', role: 'male', jp: '当店では、賞味期限が近いお弁当やパンを夕方から割引するだけでなく、専用アプリで地域の方にリアルタイムでお知らせする仕組みを始めました。その結果、廃棄量を以前の半分以下に減らすことができました。' }], questionJp: 'この話の主な内容は何ですか。', choices: ['新しいお弁当メニューの開発', 'アプリを活用した食品廃棄削減の成果', 'スーパーの24時間営業化', 'レジ袋有料化の影響'], answerIndex: 1, explanationEn: 'Inti pembicaraan adalah penggunaan aplikasi real-time untuk mengurangi limbah makanan hingga kurang dari separuh.' },
    { id: 'exp-n3-4', taskType: 'kadai', titleJp: 'ゼミ発表の修正', titleEn: 'Seminar Presentation Revision', introJp: '大学で先生と学生が話しています。学生はスライドのどこを直しますか。', lines: [{ speaker: '先生', role: 'female', jp: 'アンケート調査の分析、とてもよくまとまっていますね。結論も明確です。' }, { speaker: '学生', role: 'male', jp: 'ありがとうございます。グラフの文字が小さいでしょうか。' }, { speaker: '先生', role: 'female', jp: 'グラフは見やすいですよ。ただ、1枚あたりの文章が多すぎて読むのが大変なので、箇条書きにして文字量を半分くらいに減らしてみてください。' }], questionJp: '学生はスライドのどこを直しますか。', choices: ['結論を書き換える', 'グラフの色を変える', '文章を箇条書きにして減らす', 'アンケートをやり直す'], answerIndex: 2, explanationEn: 'Dosen menyarankan meringkas teks per slide menjadi poin-poin (箇条書き) dan mengurangi jumlah teks.' },
    { id: 'exp-n3-5', taskType: 'point', titleJp: '古民家カフェの人気の理由', titleEn: 'Why the Old-House Café Is Popular', introJp: 'テレビ番組でリポーターが話しています。このカフェが若者に人気な意外な理由は何ですか。', lines: [{ speaker: 'リポーター', role: 'female', jp: '築100年の古民家を改装したこちらのカフェ。手作りのスイーツが美味しいのはもちろんですが、あえてWi-Fiを置かず、スマートフォンから離れて読書や会話を楽しめる空間にしたことが、かえって若い世代に支持されているそうです。' }], questionJp: '若い世代に支持されている理由として挙げられているものは何ですか。', choices: ['高速Wi-Fiと電源が全席にあること', 'スマホから離れて静かに過ごせること', '24時間いつでも利用できること', 'すべてのメニューが半額なこと'], answerIndex: 1, explanationEn: 'Justru karena sengaja tidak menyediakan Wi-Fi sehingga pengunjung bisa lepas dari ponsel dan tenang membaca/berbincang.' },
    { id: 'exp-n3-6', taskType: 'kadai', titleJp: '顧客への謝罪メール', titleEn: 'Customer Apology Email', introJp: 'オフィスで先輩と後輩が話しています。後輩はこのあとまず何をしますか。', lines: [{ speaker: '後輩', role: 'male', jp: '先輩、発送ミスのお詫びメールの下書きができました。すぐお客様に送っていいですか。' }, { speaker: '先輩', role: 'female', jp: 'ちょっと待って。謝罪メールは必ず課長の確認をもらってから送る決まりなんだ。まず課長に下書きを見てもらって。' }], questionJp: '後輩はまず何をしますか。', choices: ['お客様にすぐメールを送る', '課長に下書きを確認してもらう', '商品をもう一度発送する', 'お客様に電話をかける'], answerIndex: 1, explanationEn: 'Senior mengingatkan bahwa email permintaan maaf wajib diperiksa kepala seksi (課長) terlebih dahulu.' },
    { id: 'exp-n3-7', taskType: 'gaiyou', titleJp: '睡眠の質を高める習慣', titleEn: 'Habits for Better Sleep', introJp: '専門家が睡眠について話しています。専門家が最も勧めていることは何ですか。', lines: [{ speaker: '専門家', role: 'male', jp: 'よく眠るために高価な枕を買う方も多いですが、実は一番大切なのは朝の過ごし方です。起床後すぐにカーテンを開けて朝日を浴びることで体内時計が整い、夜に自然な眠気が訪れるようになります。' }], questionJp: '専門家が最も大切だと言っていることは何ですか。', choices: ['高価な枕を選ぶこと', '朝起きてすぐ朝日を浴びること', '休日に昼まで寝ること', '夜に激しい運動をすること'], answerIndex: 1, explanationEn: 'Pakar menekankan hal terpenting adalah membuka tirai dan terkena sinar matahari pagi (朝日を浴びる) untuk mengatur jam biologis.' },
    { id: 'exp-n3-8', taskType: 'point', titleJp: 'ボランティア参加のきっかけ', titleEn: 'Motivation for Volunteering', introJp: '男の人と女の人が話しています。男の人が地域の清掃ボランティアを始めたきっかけは何ですか。', lines: [{ speaker: '女', role: 'female', jp: '毎週末、川の掃除に参加してるんだって？偉いね。' }, { speaker: '男', role: 'male', jp: 'いや、最初は運動不足を解消したくて誘われるまま行ったんだ。でも参加してみたら近所の知り合いが増えて、今ではそれが楽しみなんだよ。' }], questionJp: '男の人が最初にボランティアを始めた理由は何ですか。', choices: ['環境問題の研究をするため', '運動不足を解消したかったから', '大学の単位を取るため', '近所の知り合いを増やすため'], answerIndex: 1, explanationEn: 'Motivasi awalnya ("最初は") adalah mengatasi kurang olahraga (運動不足を解消したくて).' },
    { id: 'exp-n3-9', taskType: 'kadai', titleJp: '新商品のモニター調査', titleEn: 'New Product Focus Group', introJp: '会議で課長が社員に話しています。次回の会議までに何を準備しますか。', lines: [{ speaker: '課長', role: 'male', jp: '新飲料の試飲アンケート、集計お疲れさまでした。味はおおむね好評ですが、パッケージの色が地味だという意見が多いですね。次回の会議までにデザイン案を三つほど用意してもらえますか。' }], questionJp: '社員は次回の会議までに何を準備しますか。', choices: ['飲料の味を作り直す', 'パッケージのデザイン案を三つ用意する', 'アンケートをもう一度行う', '販売価格を引き下げる'], answerIndex: 1, explanationEn: 'Kepala seksi meminta menyiapkan sekitar tiga rancangan desain kemasan (デザイン案を三つ).' },
    { id: 'exp-n3-10', taskType: 'point', titleJp: '自転車通勤の注意点', titleEn: 'Cycling Commute Advice', introJp: '男の人と女の人が自転車通勤について話しています。女の人が困っていることは何ですか。', lines: [{ speaker: '男', role: 'male', jp: '自転車通勤を始めてどう？満員電車より快適でしょ。' }, { speaker: '女', role: 'female', jp: '風を感じられて気持ちいいし、交通費も浮くよ。ただ、会社の近くに駐輪場が少なくて、毎朝空きを探すのに時間がかかるのが悩みかな。' }], questionJp: '女の人が困っていることは何ですか。', choices: ['通勤距離が長すぎること', '雨の日に滑ること', '会社近くで駐輪場の空きを探しにくいこと', '自転車の修理代が高いこと'], answerIndex: 2, explanationEn: 'Keluhannya adalah minimnya tempat parkir sepeda dekat kantor sehingga butuh waktu mencari tempat kosong.' },
    { id: 'exp-n3-11', taskType: 'gaiyou', titleJp: '商店街の活性化', titleEn: 'Revitalizing Shopping Street', introJp: 'ニュースキャスターが商店街の取り組みを紹介しています。商店街はどのようにして客を呼び戻しましたか。', lines: [{ speaker: 'キャスター', role: 'female', jp: '空き店舗が増えていたこちらの商店街では、若手クリエイターに安い家賃で店を貸し出す計画を始めました。雑貨店や工房が増えたことで週末の来場者が倍増し、昔からの商店にも活気が戻っています。' }], questionJp: '商店街が活気を取り戻した方法は何ですか。', choices: ['大型ショッピングモールを建てたこと', '若手クリエイターに安く空き店舗を貸したこと', '全店舗を駐車場に変えたこと', '商品の値段を一律半額にしたこと'], answerIndex: 1, explanationEn: 'Kunci kebangkitan adalah menyewakan toko kosong dengan harga terjangkau kepada kreator muda.' },
    { id: 'exp-n3-12', taskType: 'kadai', titleJp: '病院の予約変更', titleEn: 'Rescheduling Clinic Visit', introJp: '電話で病院の受付と患者が話しています。患者はいつ病院へ行きますか。', lines: [{ speaker: '患者', role: 'male', jp: 'すみません、木曜日の午前10時の予約を金曜日に変更したいんですが。' }, { speaker: '受付', role: 'female', jp: 'あいにく金曜日の午前はいっぱいでして、午後3時なら空いております。あるいは土曜日の午前11時はいかがでしょうか。' }, { speaker: '患者', role: 'male', jp: '金曜の午後は仕事が抜けられないので、土曜日でお願いします。' }], questionJp: '患者はいつ病院へ行きますか。', choices: ['木曜日の午前10時', '金曜日の午前10時', '金曜日の午後3時', '土曜日の午前11時'], answerIndex: 3, explanationEn: 'Jumat sore tidak bisa meninggalkan pekerjaan, jadi ia memilih Sabtu pukul 11:00.' },
    { id: 'exp-n3-13', taskType: 'point', titleJp: '読書会のお知らせ', titleEn: 'Book Club Notice', introJp: '図書館の職員が読書会について案内しています。参加者が当日持参するものは何ですか。', lines: [{ speaker: '職員', role: 'female', jp: '今月の読書会は課題本がありません。ご自身が一番おすすめしたい本を一冊お持ちください。お茶とお菓子は図書館でご用意いたします。' }], questionJp: '参加者が当日持って行くものは何ですか。', choices: ['図書館指定の課題本', '自分がおすすめしたい本一冊', 'お茶とお菓子', '感想文のプリント'], answerIndex: 1, explanationEn: 'Tidak ada buku wajib; peserta membawa satu buku rekomendasi pribadi.' },
    { id: 'exp-n3-14', taskType: 'gaiyou', titleJp: '電子書籍と紙の本', titleEn: 'E-books vs Paper Books', introJp: '男の人と女の人が本について話しています。男の人の意見に最も近いものはどれですか。', lines: [{ speaker: '男', role: 'male', jp: '出張のときは荷物が軽くなるから電子書籍を使うよ。でも、専門書や何度も読み返したい小説は、やっぱりページをめくる感覚がある紙の本のほうが頭に入りやすいんだよね。' }], questionJp: '男の人は電子書籍と紙の本についてどう考えていますか。', choices: ['すべて電子書籍に変えるべきだ', '紙の本しか読みたくない', '場面や本の内容に応じて両方を使い分けている', '専門書は電子書籍のほうが読みやすい'], answerIndex: 2, explanationEn: 'Ia memakai e-book saat perjalanan dinas dan buku cetak untuk buku referensi/novel favorit.' },
    { id: 'exp-n3-15', taskType: 'kadai', titleJp: 'イベントの雨天対応', titleEn: 'Rain Contingency Plan', introJp: 'イベントのスタッフが会議で話しています。雨が降った場合、音楽ライブはどうなりますか。', lines: [{ speaker: '男', role: 'male', jp: '日曜日の野外フェスティバルですが、雨予報が出ています。飲食の屋台はテントを張って予定どおり実施しますが、音楽ライブだけは安全のため市民ホールの屋内ステージへ移します。' }], questionJp: '雨が降った場合、音楽ライブはどうなりますか。', choices: ['中止になる', 'テントの下で実施する', '市民ホールの屋内ステージへ移す', '翌週に延期する'], answerIndex: 2, explanationEn: 'Stan makanan tetap di tenda, sedangkan pertunjukan musik dipindah ke panggung indoor balai warga.' },
    { id: 'exp-n3-16', taskType: 'point', titleJp: 'インターンシップの感想', titleEn: 'Internship Impression', introJp: '大学生がインターンシップについて話しています。一番勉強になったことは何ですか。', lines: [{ speaker: '学生', role: 'female', jp: '二週間のインターンでは、企画書の書き方も教わりましたが、それ以上に異なる部署の人同士がどう調整して一つの商品を作るのか、現場の連携を間近で見られたことが最大の収穫でした。' }], questionJp: '学生が一番勉強になったと言っていることは何ですか。', choices: ['企画書のデザイン方法', '異なる部署同士の連携の仕方', '敬語を使った電話応対', '営業のノルマ達成法'], answerIndex: 1, explanationEn: 'Pelajaran terbesarnya ("最大の収穫") adalah melihat langsung kolaborasi lintas departemen.' },
    { id: 'exp-n3-17', taskType: 'kadai', titleJp: '引っ越し見積もりの比較', titleEn: 'Comparing Moving Quotes', introJp: '夫婦が引っ越し業者について話しています。二人はどの業者に頼むことにしましたか。', lines: [{ speaker: '夫', role: 'male', jp: 'A社が一番安いけど、段ボール箱は自分で買わないといけないんだって。' }, { speaker: '妻', role: 'female', jp: 'B社は少し高いけれど、箱が無料だし、エアコンの取り外しも料金に入っているなら結局お得じゃない？' }, { speaker: '夫', role: 'male', jp: '確かに手間も省けるし、B社に連絡しよう。' }], questionJp: '二人はなぜB社を選びましたか。', choices: ['基本料金が一番安いから', '箱が無料でエアコン取り外しも含まれていて結果的にお得だから', '友だちが働いているから', '即日引っ越しできるから'], answerIndex: 1, explanationEn: 'Meski sedikit lebih mahal di awal, B-sha sudah termasuk kardus gratis dan bongkar AC sehingga lebih hemat dan praktis.' },
    { id: 'exp-n3-18', taskType: 'gaiyou', titleJp: '地域通貨のメリット', titleEn: 'Benefits of Local Currency', introJp: 'ラジオで地域経済の専門家が話しています。地域通貨を導入する主な目的は何ですか。', lines: [{ speaker: '専門家', role: 'male', jp: 'その町のお店でしか使えない「地域通貨」をデジタルで発行する自治体が増えています。お金が町の外へ流れ出るのを防ぎ、地元の商店や農家を応援する循環を生み出すことが最大の目的です。' }], questionJp: '地域通貨を導入する主な目的は何ですか。', choices: ['海外旅行を安くすること', '地元でお金が循環し地域の商店や農家を応援すること', '銀行の支店を減らすこと', '税金を廃止すること'], answerIndex: 1, explanationEn: 'Tujuan utamanya mencegah uang keluar daerah dan menghidupkan perputaran ekonomi toko serta petani lokal.' },
    { id: 'exp-n3-19', taskType: 'point', titleJp: '美術館の音声ガイド', titleEn: 'Museum Audio Guide', introJp: '美術館の受付で客と係員が話しています。音声ガイドを使うにはどうすればいいですか。', lines: [{ speaker: '客', role: 'female', jp: '音声ガイドを借りたいんですが、機械は有料ですか。' }, { speaker: '係員', role: 'male', jp: '専用端末の貸出は500円ですが、ご自身のスマートフォンに無料アプリを入れてイヤホンでお聞きいただくこともできますよ。' }], questionJp: '無料で音声ガイドを聞く方法は何ですか。', choices: ['専用端末を借りる', '自分のスマホに無料アプリを入れる', '美術館の会員証を見せる', '団体ツアーに参加する'], answerIndex: 1, explanationEn: 'Mengunduh aplikasi gratis di ponsel sendiri dan memakai earphone tidak dikenai biaya.' },
  ],
  N2: [
    { id: 'exp-n2-1', taskType: 'kadai', titleJp: '社内研修プログラムの改定', titleEn: 'Revising Corporate Training', introJp: '人事部の二人が新入社員研修について話しています。女の人はまず何の作業に取りかかりますか。', lines: [{ speaker: '男', role: 'male', jp: '来年度の新人研修、例年の座学中心の構成を見直したいんだ。現場から「実践的な演習を増やしてほしい」という声が強くてね。' }, { speaker: '女', role: 'female', jp: '承知しました。外部講師の選定から進めましょうか。' }, { speaker: '男', role: 'male', jp: 'いや、講師を決める前に、まず各部署の配属先にヒアリングして、具体的にどんなスキルが不足しているか洗い出してほしいんだ。' }], questionJp: '女の人はまず何をしますか。', choices: ['外部講師の候補を選ぶ', '各部署に不足スキルをヒアリングする', '座学のテキストを印刷する', '研修予算の申請書を書く'], answerIndex: 1, explanationEn: 'Sebelum memilih instruktur, ia diminta mewawancarai tiap departemen untuk memetakan keterampilan yang kurang.' },
    { id: 'exp-n2-2', taskType: 'gaiyou', titleJp: '地方移住の新しい潮流', titleEn: 'New Trends in Regional Migration', introJp: 'ラジオで社会学者が地方移住について話しています。学者が指摘している近年の特徴は何ですか。', lines: [{ speaker: '学者', role: 'male', jp: 'かつて地方移住といえば定年後のシニア層が中心でしたが、近年はリモートワークの定着により、都市部の企業に籍を置いたまま20代・30代が移り住むケースが急増しています。仕事を変えずに暮らしの環境だけを選べるようになった点が大きな転換点です。' }], questionJp: '学者が指摘している近年の地方移住の特徴は何ですか。', choices: ['定年後のシニア層がほぼ全員を占めている', '都市部の仕事を続けながら移住する若年層が増えている', '農業に転職する人が急減している', '地方の住宅価格が都市部より高くなっている'], answerIndex: 1, explanationEn: 'Ciri terbaru adalah kaum muda 20–30-an pindah ke daerah sembari mempertahankan pekerjaan di perusahaan kota via kerja jarak jauh.' },
    { id: 'exp-n2-3', taskType: 'point', titleJp: '美術館の夜間開館', titleEn: 'Museum Evening Hours', introJp: '美術館の広報担当者がインタビューに答えています。金曜日の夜間開館を始めた最大の狙いは何ですか。', lines: [{ speaker: '担当', role: 'female', jp: '週末の混雑緩和という副次的な効果もありますが、本来の狙いは平日の日中に足を運べないビジネスパーソンに、仕事帰りに立ち寄って文化に触れる新たな習慣を提案することにあります。' }], questionJp: '夜間開館を始めた本来の狙いは何ですか。', choices: ['週末の混雑を完全になくすこと', '平日に来られない社会人が仕事帰りに立ち寄れるようにすること', '観光客向けの入館料を引き上げること', '電気代を節約すること'], answerIndex: 1, explanationEn: 'Tujuan utamanya ("本来の狙い") adalah mengajak pekerja kantoran mampir sepulang kerja.' },
    { id: 'exp-n2-4', taskType: 'kadai', titleJp: '海外取引先との契約交渉', titleEn: 'Overseas Contract Negotiation', introJp: '営業部で課長と社員が話しています。社員は明日の会議までに何を準備しますか。', lines: [{ speaker: '社員', role: 'male', jp: 'シンガポール社から納期短縮の要望が来ています。生産ラインを増やせば対応可能ですが、輸送費が15％ほど上がります。' }, { speaker: '課長', role: 'female', jp: 'なるほど。先方もコスト増は避けたいはずだから、納期重視案とコスト重視案の二通りの見積もりを作って、明日プレゼンできるようにしておいて。' }], questionJp: '社員は明日の会議までに何を準備しますか。', choices: ['生産ラインを今すぐ停止する', '納期重視とコスト重視の二通りの見積もりを作る', '契約を白紙に戻す通知を書く', '輸送会社を現地で探す'], answerIndex: 1, explanationEn: 'Manajer meminta membuat dua versi estimasi: opsi prioritas tenggat dan opsi prioritas biaya.' },
    { id: 'exp-n2-5', taskType: 'gaiyou', titleJp: 'プラスチック代替素材の課題', titleEn: 'Challenges of Plastic Alternatives', introJp: '講演会で研究者がバイオプラスチックについて話しています。研究者が最も強調している問題点は何ですか。', lines: [{ speaker: '研究者', role: 'male', jp: '植物由来の生分解性プラスチックは環境に優しいと思われがちですが、多くは高温・多湿の専用処理施設でなければ分解されません。海に流れ出ても自然に消えるわけではないため、素材開発と並行して回収・処理インフラの整備が不可欠なのです。' }], questionJp: '研究者が最も強調していることは何ですか。', choices: ['生分解性プラスチックは海中ですぐ消える', '素材開発だけでなく回収・処理インフラの整備が不可欠だ', '植物由来の素材は強度がまったく足りない', '従来のプラスチックを使い続けるべきだ'], answerIndex: 1, explanationEn: 'Peneliti menekankan bahwa tanpa infrastruktur pengumpulan dan pengolahan khusus, bioplastik tidak terurai sendiri di laut.' },
    { id: 'exp-n2-6', taskType: 'point', titleJp: '老舗和菓子店のブランド刷新', titleEn: 'Rebranding a Traditional Confectionery', introJp: '経営番組で和菓子店の社長が話しています。売上が回復した直接のきっかけは何ですか。', lines: [{ speaker: '社長', role: 'male', jp: '伝統の製法や味自体は一切変えていません。ただ、若いデザイナーと組んで一口サイズの個包装にし、コーヒーにも合うギフトボックスとして打ち出した途端、20代の購入層が一気に広がりました。' }], questionJp: '売上が回復したきっかけは何ですか。', choices: ['伝統の味を洋風に変えたこと', '一口サイズの個包装とデザイン刷新で若年層に訴求したこと', '店舗をすべて閉店して通販専用にしたこと', '価格を半額に引き下げたこと'], answerIndex: 1, explanationEn: 'Resep tradisional tidak diubah; perubahan kemasan satuan sekali gigit dan desain hadiah memicu lonjakan pembeli muda.' },
    { id: 'exp-n2-7', taskType: 'kadai', titleJp: 'システム障害の復旧報告', titleEn: 'System Outage Recovery Report', introJp: 'IT部門でリーダーと担当者が話しています。担当者はこのあとすぐ何を行いますか。', lines: [{ speaker: '担当', role: 'female', jp: '決済サーバーの障害ですが、バックアップ回線への切り替えが完了し、正常に稼働し始めました。' }, { speaker: 'リーダー', role: 'male', jp: 'よし、まずは公式サイトに復旧完了のお知らせを掲載してくれ。原因の詳しい分析レポートはその後で構わないから。' }], questionJp: '担当者はまず何をしますか。', choices: ['原因分析レポートを書き上げる', '公式サイトに復旧完了のお知らせを掲載する', 'バックアップ回線を停止する', '新しいサーバーを購入する'], answerIndex: 1, explanationEn: 'Prioritas pertama adalah memasang pengumuman pemulihan di situs resmi sebelum menyusun laporan akar masalah.' },
    { id: 'exp-n2-8', taskType: 'gaiyou', titleJp: '図書館の「滞在型」への転換', titleEn: 'Shift to Experience-Based Libraries', introJp: '都市計画の専門家が現代の図書館について語っています。専門家が述べている変化とは何ですか。', lines: [{ speaker: '専門家', role: 'female', jp: 'かつて図書館は「静かに本を借りる場所」でしたが、近年はカフェを併設したり、市民が対話できるスペースを設けたりと、地域コミュニティの交流拠点として滞在そのものを楽しむ空間へと役割が広がっています。' }], questionJp: '専門家が述べている図書館の変化は何ですか。', choices: ['紙の本をすべて廃止した', '地域住民が滞在し交流する拠点へと役割が広がっている', '貸出冊数の上限を厳しくした', '入館を有料会員制に切り替えた'], answerIndex: 1, explanationEn: 'Perpustakaan berevolusi dari sekadar tempat pinjam buku menjadi ruang interaksi dan berkumpul komunitas.' },
    { id: 'exp-n2-9', taskType: 'point', titleJp: '農業におけるドローン活用', titleEn: 'Drones in Agriculture', introJp: '農家の男性がドローン導入の感想を話しています。導入して最も効果を感じた点は何ですか。', lines: [{ speaker: '農家', role: 'male', jp: '初期費用は決して安くありませんでした。しかし、真夏の炎天下に重いタンクを背負って半日かけていた農薬散布が、わずか30分で終わるようになり、体力的な負担が劇的に軽くなったのが何より大きいです。' }], questionJp: '農家が最も効果を感じた点は何ですか。', choices: ['導入コストが非常に安かったこと', '炎天下での作業時間と体力的負担が激減したこと', '収穫量が自動的に3倍になったこと', '農薬をまったく使わずに済むこと'], answerIndex: 1, explanationEn: 'Manfaat terbesar adalah penyemprotan yang dulu setengah hari di terik matahari kini selesai 30 menit tanpa beban fisik berat.' },
    { id: 'exp-n2-10', taskType: 'kadai', titleJp: '社内報のインタビュー企画', titleEn: 'Company Newsletter Interview', introJp: '広報チームで二人が話しています。女の人は今日中に何をする必要がありますか。', lines: [{ speaker: '女', role: 'female', jp: '次号の社内報、新工場の工場長へのインタビュー日程が来週水曜に決まりました。' }, { speaker: '男', role: 'male', jp: 'よかった。じゃあ、事前に先方が回答を準備できるよう、質問項目のリストを今日中にメールで送っておいてくれる？カメラマンの手配は僕が進めておくよ。' }], questionJp: '女の人は今日中に何をしますか。', choices: ['カメラマンを手配する', '工場長へ質問項目のリストを送る', 'インタビュー記事を書き上げる', '新工場を見学しに行く'], answerIndex: 1, explanationEn: 'Wanita itu harus mengirim daftar pertanyaan kepada kepala pabrik hari ini juga.' },
    { id: 'exp-n2-11', taskType: 'gaiyou', titleJp: '多言語表示のユニバーサルデザイン', titleEn: 'Multilingual Universal Design', introJp: 'デザイン評論家が公共サインについて話しています。評論家が提案している工夫は何ですか。', lines: [{ speaker: '評論家', role: 'male', jp: '外国人観光客が増えたことで、案内板に四か国語も五か国語も詰め込む例が目立ちます。しかし文字だらけになるとかえって見づらくなるため、直感的に理解できるピクトグラムを中心に据え、詳細情報はQRコードに任せる設計が望ましいと言えます。' }], questionJp: '評論家が望ましいとしている案内板の設計はどれですか。', choices: ['できるだけ多くの言語を小さな文字で並べる', 'ピクトグラムを中心にし、詳細はQRコードに委ねる', '日本語のみに戻して簡素化する', '音声案内だけにして看板を撤去する'], answerIndex: 1, explanationEn: 'Kritikus menyarankan fokus pada piktogram intuitif dan menyerahkan detail multibahasa ke kode QR.' },
    { id: 'exp-n2-12', taskType: 'point', titleJp: '副業解禁による効果', titleEn: 'Effects of Allowing Side Jobs', introJp: '企業の人事部長が副業制度について語っています。予想外のプラス効果として挙げられたものは何ですか。', lines: [{ speaker: '部長', role: 'female', jp: '社員の収入増やスキルアップは想定内でしたが、驚いたのは社外での人脈や異業種の知見を本業の新規事業に持ち帰る社員が増え、組織全体のイノベーションが活性化したことです。' }], questionJp: '人事部長が予想外のプラス効果として挙げたのは何ですか。', choices: ['残業時間がゼロになったこと', '社外の人脈や知見が本業の新規事業に活かされたこと', '新卒採用の応募者が減ったこと', '社員の転職率が急上昇したこと'], answerIndex: 1, explanationEn: 'Dampak positif tak terduga adalah jejaring dan wawasan lintas industri dari pekerjaan sampingan memperkaya inovasi bisnis utama.' },
    { id: 'exp-n2-13', taskType: 'kadai', titleJp: '学会ポスターの印刷手配', titleEn: 'Conference Poster Printing', introJp: '研究室で教授と院生が話しています。院生はこのあと何を確認しますか。', lines: [{ speaker: '院生', role: 'male', jp: '学会ポスターのデータが完成しました。大学の印刷センターに発注しようと思います。' }, { speaker: '教授', role: 'female', jp: '布製印刷にすると折りたたんでスーツケースに入れられて便利だよ。ただ、通常より日数がかかるから、出発日に間に合うか納期を先に問い合わせてごらん。' }], questionJp: '院生はこのあと何を確認しますか。', choices: ['布製印刷の納期が出発日に間に合うか', '学会の会場の住所', 'スーツケースの重さ制限', 'ポスターの英語翻訳'], answerIndex: 0, explanationEn: 'Profesor menyarankan mengecek terlebih dahulu apakah waktu pengerjaan cetak kain (布製印刷の納期) sempat sebelum keberangkatan.' },
    { id: 'exp-n2-14', taskType: 'gaiyou', titleJp: '空き家バンクと地域再生', titleEn: 'Vacant House Banks', introJp: '経済番組の解説者が地方の空き家問題について話しています。成功している自治体の共通点は何ですか。', lines: [{ speaker: '解説者', role: 'male', jp: '空き家情報をただウェブサイトに載せるだけでは成約につながりません。成果を上げている自治体は、物件の仲介にとどまらず、改修費用の補助や地域住民との顔合わせの場づくりまで一貫して伴走支援を行っています。' }], questionJp: '空き家対策で成果を上げている自治体の共通点は何ですか。', choices: ['空き家をすべて解体している', '情報掲載に加え、改修補助や住民との橋渡しまで一貫支援している', '物件を海外投資家のみに販売している', '固定資産税を免除している'], answerIndex: 1, explanationEn: 'Pemerintah daerah yang sukses mendampingi secara menyeluruh dari subsidi renovasi hingga perkenalan dengan warga lokal.' },
    { id: 'exp-n2-15', taskType: 'point', titleJp: '社員食堂のメニュー改革', titleEn: 'Cafeteria Menu Reform', introJp: '健康経営担当者へのインタビューを聞いています。利用率が上がった決め手は何ですか。', lines: [{ speaker: '担当', role: 'female', jp: '最初はカロリー表示を大きく出しましたが、かえって「味気なさそう」と敬遠されました。そこで表示は控えめにし、地元野菜を使った季節限定メニューを前面に出したところ、結果的に健康的な選択をする社員が増えたのです。' }], questionJp: '社員食堂の利用率が上がった決め手は何ですか。', choices: ['カロリー表示をさらに大きくしたこと', '地元野菜を使った季節限定メニューの魅力を前面に出したこと', '全メニューを無料にしたこと', '揚げ物を完全に廃止したこと'], answerIndex: 1, explanationEn: 'Alih-alih menonjolkan angka kalori, menonjolkan menu musiman berbahan sayur lokal meningkatkan minat karyawan.' },
    { id: 'exp-n2-16', taskType: 'kadai', titleJp: '取引先訪問の持ち物', titleEn: 'Client Visit Materials', introJp: '営業部の二人が外出前に話しています。男の人は何をカバンに入れますか。', lines: [{ speaker: '女', role: 'female', jp: 'そろそろ出発の時間ですよ。新製品のサンプルと会社案内は持ちましたか。' }, { speaker: '男', role: 'male', jp: 'はい、両方入れました。見積書はデータで送ってありますよね？' }, { speaker: '女', role: 'female', jp: 'ええ、でも先方の部長は紙で見るのを好まれるので、一応三部だけ印刷して持って行ってください。' }], questionJp: '男の人は追加で何を持って行きますか。', choices: ['新製品のサンプル', '会社案内', '印刷した見積書三部', 'ノートパソコンの充電器'], answerIndex: 2, explanationEn: 'Karena manajer klien lebih suka membaca di kertas, ia diminta mencetak dan membawa 3 rangkap surat penawaran.' },
    { id: 'exp-n2-17', taskType: 'gaiyou', titleJp: 'シェアリングエコノミーの信頼設計', titleEn: 'Trust Design in Sharing Economy', introJp: 'ビジネス講義で講師が話しています。シェアリングサービスが拡大した最大の要因は何ですか。', lines: [{ speaker: '講師', role: 'male', jp: '見知らぬ人同士が車や部屋を貸し借りするサービスが社会に浸透したのは、単にスマホが普及したからではありません。本人確認と相互評価レビューによって「信頼」を可視化する仕組みが整ったことこそが、心理的ハードルを下げた決定打なのです。' }], questionJp: '講師が挙げたサービス拡大の決定的な要因は何ですか。', choices: ['料金が従来の半額以下であること', '本人確認と相互評価によって信頼を可視化したこと', '法律による規制がすべて撤廃されたこと', '広告費を大量に投入したこと'], answerIndex: 1, explanationEn: 'Faktor penentu adalah mekanisme verifikasi identitas dan ulasan timbal balik yang memvisualisasikan kepercayaan.' },
    { id: 'exp-n2-18', taskType: 'point', titleJp: '子ども向けプログラミング教育', titleEn: 'Coding Education for Children', introJp: '教育評論家がプログラミング教育の意義について話しています。本来の目的は何だと言っていますか。', lines: [{ speaker: '評論家', role: 'female', jp: 'よく誤解されますが、小学校のプログラミング教育は全員をプログラマーに育てることが目的ではありません。課題を小さく分解し、筋道を立てて解決策を組み立てる「論理的思考力」を養うことに真の意義があります。' }], questionJp: '評論家が述べるプログラミング教育の本来の目的は何ですか。', choices: ['高度な専門言語を暗記させること', '課題を分解し解決策を組み立てる論理的思考力を養うこと', '将来全員をIT企業に就職させること', 'タイピング速度を競わせること'], answerIndex: 1, explanationEn: 'Tujuan sejatinya bukan mencetak programmer, melainkan melatih berpikir logis dan pemecahan masalah terstruktur.' },
    { id: 'exp-n2-19', taskType: 'kadai', titleJp: '社内アンケートの回収率向上', titleEn: 'Improving Internal Survey Response', introJp: '総務部の二人が従業員アンケートについて話しています。女の人は次に何をしますか。', lines: [{ speaker: '男', role: 'male', jp: '満足度アンケートの回答率がまだ45％しかないんだ。締切まであと三日だよ。' }, { speaker: '女', role: 'female', jp: 'メールだけだと埋もれてしまいますね。社内チャットにリマインダーを流して、回答時間が3分で終わることを明記しましょう。' }, { speaker: '男', role: 'male', jp: 'いいね、すぐ投稿を頼める？' }], questionJp: '女の人はこれから何をしますか。', choices: ['アンケートの設問数を増やす', '社内チャットに所要時間入りのリマインダーを投稿する', '締切を来月に延期する', '紙のアンケート用紙を配る'], answerIndex: 1, explanationEn: 'Ia akan mengirim pengingat di chat internal sambil mencantumkan durasi isi hanya 3 menit.' },
    { id: 'exp-n2-20', taskType: 'gaiyou', titleJp: 'サブスクリプション疲れと対策', titleEn: 'Subscription Fatigue', introJp: 'マーケティング専門家が定額課金サービスについて話しています。解約を防ぐために最も重要な点は何ですか。', lines: [{ speaker: '専門家', role: 'male', jp: '近年は動画から日用品まで定額制が増え、消費者の間で「サブスク疲れ」が起きています。顧客に長く続けてもらうには、初月無料キャンペーンより、利用頻度が落ちた月に一時休止できる柔軟な仕組みを整えることが結果的に高い継続率につながります。' }], questionJp: '専門家が継続率を高めるために重要だと言っていることは何ですか。', choices: ['初月無料キャンペーンを繰り返すこと', '利用が減った月に一時休止できる柔軟な仕組みを設けること', '解約手続きを複雑にすること', '年間一括払いのみに限定すること'], answerIndex: 1, explanationEn: 'Fitur jeda sementara saat jarang dipakai justru menghasilkan tingkat retensi lebih tinggi daripada sekadar promo gratis bulan pertama.' },
    { id: 'exp-n2-21', taskType: 'point', titleJp: '都市養蜂の広がり', titleEn: 'Urban Beekeeping Trend', introJp: 'ニュースでビルの屋上で行う養蜂について紹介しています。蜂蜜生産以外のメリットとして挙げられたのは何ですか。', lines: [{ speaker: '記者', role: 'female', jp: '都心のオフィスビル屋上でミツバチを育てる取り組みが広がっています。採れた蜂蜜を地域ブランドとして販売できるだけでなく、ミツバチが周囲の公園や街路樹の受粉を助けることで、都市全体の生態系が豊かになる効果も確認されています。' }], questionJp: '蜂蜜の販売以外に挙げられた都市養蜂のメリットは何ですか。', choices: ['ビルの冷房費が半減すること', '周辺の公園や街路樹の受粉を助け生態系が豊かになること', '屋上の防水工事が不要になること', '騒音が完全に消えること'], answerIndex: 1, explanationEn: 'Selain madu, lebah membantu penyerbukan taman dan pohon kota sehingga memperkaya ekosistem urban.' },
    { id: 'exp-n2-22', taskType: 'kadai', titleJp: '海外拠点スタッフの来日対応', titleEn: 'Hosting Overseas Colleagues', introJp: '総務課で男の人と女の人が話しています。男の人は何を担当しますか。', lines: [{ speaker: '女', role: 'female', jp: '来週ジャカルタ支社から三名がいらっしゃいますね。ホテルの予約と空港の送迎バスはわたしが手配済みです。' }, { speaker: '男', role: 'male', jp: 'ありがとう。じゃあ僕は歓迎会の店を探しておくよ。ハラル対応のメニューがある店がいいよね。' }], questionJp: '男の人は何を担当しますか。', choices: ['ホテルの予約', '空港の送迎バス手配', 'ハラル対応のある歓迎会の店探し', '会議室の通訳手配'], answerIndex: 2, explanationEn: 'Pria itu akan mencari restoran untuk pesta penyambutan yang menyediakan menu halal.' },
    { id: 'exp-n2-23', taskType: 'gaiyou', titleJp: '夜間電力と蓄電池の活用', titleEn: 'Off-Peak Power & Batteries', introJp: 'エネルギー解説者が再生可能エネルギーの課題について話しています。解説者が強調している解決策は何ですか。', lines: [{ speaker: '解説者', role: 'male', jp: '太陽光発電は晴天の日中に発電量が急増する一方、夕方の需要ピークには発電が止まります。この時間差を埋めるため、大型蓄電池の整備に加え、電気自動車を家庭の蓄電池として双方向に活用する技術が実用化段階に入っています。' }], questionJp: '太陽光発電の時間差を埋める対策として述べられているものはどれですか。', choices: ['昼間の電気使用を禁止すること', '大型蓄電池の整備と電気自動車の双方向活用', 'すべての発電所を火力に戻すこと', 'パネルを夜間だけ撤去すること'], answerIndex: 1, explanationEn: 'Solusinya adalah baterai penyimpan skala besar serta pemanfaatan kendaraan listrik secara dua arah (V2H).' },
  ],
  N1: [
    { id: 'exp-n1-1', taskType: 'kadai', titleJp: '国際共同研究の契約条項見直し', titleEn: 'Reviewing Joint Research Clauses', introJp: '大学の研究推進課で課長と担当者が話しています。担当者はまずどの部署に連絡しますか。', lines: [{ speaker: '担当', role: 'female', jp: '欧州の大学との共同研究契約案ですが、特許の帰属比率について先方から修正案が届きました。研究代表者の田中教授にはすでに共有済みです。' }, { speaker: '課長', role: 'male', jp: 'ありがとう。ただ、知的財産の扱いは本学のガイドラインに抵触する恐れがあるから、教授と最終合意する前に、まず知財管理室の見解を仰いでくれ。経理課への確認はそのあとでいい。' }], questionJp: '担当者はまずどこに連絡しますか。', choices: ['欧州の大学', '田中教授', '知財管理室', '経理課'], answerIndex: 2, explanationEn: 'Sebelum kesepakatan akhir dengan profesor dan koordinasi keuangan, staf harus meminta pandangan kantor manajemen kekayaan intelektual (知財管理室).' },
    { id: 'exp-n1-2', taskType: 'gaiyou', titleJp: 'アルゴリズムによる情報偏重', titleEn: 'Algorithmic Information Bias', introJp: 'メディア学者がニュース配信アルゴリズムについて講演しています。学者が警鐘を鳴らしている点は何ですか。', lines: [{ speaker: '学者', role: 'male', jp: '個人の閲覧履歴に最適化されたニュース配信は極めて快適ですが、心地よい情報ばかりに囲まれることで、異論や複雑な現実に対する耐性が失われていきます。民主的な議論の土台を守るには、あえて関心外の視点に触れる「偶発的な出会い」を設計上組み込む必要があります。' }], questionJp: '学者が主張していることは何ですか。', choices: ['ニュース配信アルゴリズムを全面禁止すべきだ', '最適化の快適さの裏で異論への耐性が失われるため、多様な視点との偶発的出会いを設計すべきだ', '閲覧履歴の収集をさらに強化すれば議論が深まる', '紙の新聞だけを読むことが唯一の解決策だ'], answerIndex: 1, explanationEn: 'Ilmuwan memperingatkan hilangnya toleransi terhadap pandangan berbeda dan mengusulkan desain pertemuan tak terduga dengan sudut pandang di luar minat.' },
    { id: 'exp-n1-3', taskType: 'point', titleJp: '文化財修復の哲学', titleEn: 'Philosophy of Heritage Restoration', introJp: '美術史家が歴史的建造物の修復方針について語っています。現代の修復で最も重視される原則は何ですか。', lines: [{ speaker: '史家', role: 'female', jp: 'かつては欠損部分を新品同様に作り直す手法が好まれましたが、現在では「可逆性」、すなわち将来のより優れた技術のためにいつでも元の状態に戻せる材料・工法を用いることと、オリジナル部分と補修部分を明確に識別できることが国際標準とされています。' }], questionJp: '現代の文化財修復で重視される原則として正しいものはどれですか。', choices: ['新品と全く見分けがつかないように完全に塗り替えること', '将来元に戻せる可逆性と、オリジナルとの識別可能性を保つこと', '最新のコンクリートで全体を覆い補強すること', '劣化が見られた時点で復元を断念すること'], answerIndex: 1, explanationEn: 'Prinsip standar internasional adalah reversibilitas (可逆性) serta pembedaan jelas antara bagian asli dan tambalan.' },
    { id: 'exp-n1-4', taskType: 'kadai', titleJp: '株主総会想定問答集の改訂', titleEn: 'Shareholder Meeting Q&A Prep', introJp: '経営企画室で部長と部下が話しています。部下は想定問答集にどの項目を追加しますか。', lines: [{ speaker: '部下', role: 'male', jp: '今期の減益要因と来期の回復シナリオについては、すでに詳細な回答案を作成しました。' }, { speaker: '部長', role: 'female', jp: 'そこは万全だね。ただ、最近の機関投資家は短期業績以上にサプライチェーン全体の人権配慮や脱炭素目標の進捗を厳しく問う傾向がある。その二点に関する具体的な定量データを盛り込んでおいてくれ。' }], questionJp: '部下はどの項目を追加しますか。', choices: ['今期の減益要因の説明', '来期の売上予測グラフ', '人権配慮と脱炭素目標の具体的な定量データ', '役員の経歴紹介'], answerIndex: 2, explanationEn: 'Manajer meminta menambahkan data kuantitatif konkret terkait HAM rantai pasok dan progres dekarbonisasi.' },
    { id: 'exp-n1-5', taskType: 'gaiyou', titleJp: '意思決定における「遅い思考」', titleEn: 'Slow Thinking in Decision Making', introJp: '行動経済学者が組織の意思決定について解説しています。解説の要旨として最も適切なものはどれですか。', lines: [{ speaker: '学者', role: 'male', jp: '危機的な局面ほど迅速な決断が美徳とされがちですが、直感的な判断は既存の成功体験というバイアスに引きずられやすいものです。重要な戦略判断においては、あえて反対意見を述べる役割を会議に配置し、思考の速度を意図的に落とす制度的工夫が致命的な誤算を防ぎます。' }], questionJp: 'この解説の要旨として最も適切なものはどれですか。', choices: ['危機的局面では常に直感的な即断が最善である', '重要な戦略判断では意図的に異論を組み込み思考を慎重にすることで誤算を防げる', '過去の成功体験に従えばバイアスを排除できる', '会議の参加人数を減らせば判断の質が上がる'], answerIndex: 1, explanationEn: 'Intinya adalah menempatkan peran penyanggah dan memperlambat pemikiran secara sengaja pada keputusan strategis untuk mencegah bias.' },
    { id: 'exp-n1-6', taskType: 'point', titleJp: '都市交通のプライシング政策', titleEn: 'Urban Congestion Pricing', introJp: '交通政策の専門家が混雑課金制度について話しています。導入が市民に受け入れられた成功例に共通する条件は何ですか。', lines: [{ speaker: '専門家', role: 'female', jp: '都心部への車両乗り入れに課金する制度は当初必ず強い反発を招きます。しかし、徴収した財源を全額バスや地下鉄の増便・運賃引き下げに還元する使途を明確にし、市民が「移動が楽になった」と実感できた都市では、導入後にかえって支持率が上昇しています。' }], questionJp: '混雑課金制度が市民に支持されるようになった要因は何ですか。', choices: ['課金額を極めて低く抑えたこと', '財源を公共交通の改善に還元し市民が利便性を実感できたこと', '自家用車の所有自体を禁止したこと', '導入前に住民投票を省略したこと'], answerIndex: 1, explanationEn: 'Dukungan warga naik ketika seluruh pendapatan dialokasikan kembali untuk meningkatkan transportasi publik hingga manfaatnya terasa.' },
    { id: 'exp-n1-7', taskType: 'kadai', titleJp: '学術論文の査読コメント対応', titleEn: 'Responding to Peer Review', introJp: '大学院で指導教員と博士課程の学生が話しています。学生はまず何を見直しますか。', lines: [{ speaker: '学生', role: 'female', jp: '査読者から「実験のサンプル数が少なく一般化に限界がある」と指摘されました。実験を一からやり直すべきでしょうか。' }, { speaker: '教員', role: 'male', jp: '追加実験は時間も予算もかかるから、まずは考察の章で本研究の適用範囲と限界を率直に明記し、統計的な検出力の補足説明を加えて回答書を作ってみよう。それで納得してもらえる場合も多いよ。' }], questionJp: '学生はまず何を行いますか。', choices: ['実験を一からすべてやり直す', '考察の章で研究の限界を明記し統計的補足をまとめる', '別の学術誌へそのまま投稿し直す', '査読者の指摘をすべて却下する'], answerIndex: 1, explanationEn: 'Dosen menyarankan untuk tidak langsung mengulang eksperimen, melainkan menjelaskan batasan penelitian dan kekuatan statistik di bagian diskusi.' },
    { id: 'exp-n1-8', taskType: 'gaiyou', titleJp: '伝統工芸の継承と革新', titleEn: 'Preservation and Innovation in Crafts', introJp: '工芸評論家が伝統産業の未来について論じています。評論家の見解に最も合致するものはどれですか。', lines: [{ speaker: '評論家', role: 'male', jp: '伝統を守るとは、過去の意匠をそのまま凍結保存することではありません。時代ごとの暮らしに寄り添って形を変え続けてきたからこそ数百年残ったのです。素材と技の核を揺るがさずに現代の生活様式へ接続する試みこそが、真の継承と呼ぶにふさわしいでしょう。' }], questionJp: '評論家の見解に最も近いものはどれですか。', choices: ['伝統工芸は過去のデザインを一ミリも変えてはならない', '技と素材の核を保ちつつ現代の暮らしに適合させ続けることこそ真の継承だ', '大量生産に切り替えない限り伝統産業は滅びる', '海外市場向けだけに特化すべきだ'], answerIndex: 1, explanationEn: 'Pewarisan sejati berarti mempertahankan inti material/teknik sembari terus menyesuaikan diri dengan gaya hidup masa kini.' },
    { id: 'exp-n1-9', taskType: 'point', titleJp: '臨床試験におけるプラセボ効果', titleEn: 'Placebo Effect in Clinical Trials', introJp: '医学研究者が新薬開発の二重盲検試験について話しています。医師側にも投薬内容を伏せる理由は何ですか。', lines: [{ speaker: '研究者', role: 'male', jp: '患者に本物の薬か偽薬かを知らせないのはよく知られていますが、実は診察する医師側にも伏せるのが原則です。医師が「これは新薬だ」と知っていると、無意識の表情や声のトーン、症状の評価基準に期待が滲み出て、データに微妙な歪みが生じるからです。' }], questionJp: '医師側にも投薬内容を伏せる理由は何ですか。', choices: ['新薬の成分が外部に漏れるのを防ぐため', '医師の無意識の期待が態度や症状評価に影響しデータを歪めるのを防ぐため', '試験にかかる費用を削減するため', '患者が医師に質問するのを防ぐため'], answerIndex: 1, explanationEn: 'Untuk mencegah ekspektasi bawah sadar dokter memengaruhi ekspresi, nada bicara, maupun penilaian gejala yang dapat membiaskan data.' },
    { id: 'exp-n1-10', taskType: 'kadai', titleJp: '自治体防災計画の改定会議', titleEn: 'Municipal Disaster Plan Revision', introJp: '市役所の防災課で課長と職員が話しています。職員は次の会議までに何を作成しますか。', lines: [{ speaker: '職員', role: 'male', jp: '避難所の収容人数と備蓄食料の見直し案がまとまりました。' }, { speaker: '課長', role: 'female', jp: 'ご苦労様。ただ、今回は高齢者や外国人住民など、災害時に情報が届きにくい「要配慮者」への個別支援フローが抜け落ちているね。福祉課と連携して、その対応手順書を次回までに素案としてまとめてきて。' }], questionJp: '職員は次回までに何を作成しますか。', choices: ['備蓄食料の発注リスト', '要配慮者への個別支援フローの素案', '避難所の建設設計図', '市民向けアンケートの集計表'], answerIndex: 1, explanationEn: 'Staf diminta menyusun draf alur dukungan khusus bagi kelompok rentan (要配慮者) bersama divisi kesejahteraan.' },
    { id: 'exp-n1-11', taskType: 'gaiyou', titleJp: '科学的合意と不確実性の伝達', titleEn: 'Communicating Scientific Uncertainty', introJp: '科学コミュニケーターが専門家の情報発信について話しています。話者が指摘しているジレンマは何ですか。', lines: [{ speaker: '話者', role: 'female', jp: '科学には常に一定の不確実性が伴います。ところが専門家が誠実に「まだ確定できない」と語ると、社会からは「専門家のくせに頼りない」と不信を買いやすい。かといって不確実性を隠して断定すれば、状況が変わった際に信頼を根底から失います。だからこそ、現時点で分かっている範囲と限界を段階的に説明する対話力が問われているのです。' }], questionJp: '話者が指摘している専門家の発信における課題は何ですか。', choices: ['科学には不確実性がないため常に断定すべきだ', '不確実性を語れば頼りなく見え、隠して断定すれば変化時に信頼を失うため、限界を含めた丁寧な対話が必要だ', '一般市民には研究結果を一切公開しないほうがよい', '専門用語を増やすことで信頼性が高まる'], answerIndex: 1, explanationEn: 'Dilema komunikasi sains: mengakui ketidakpastian bisa dianggap ragu, menyembunyikannya menghancurkan kepercayaan saat data berubah.' },
    { id: 'exp-n1-12', taskType: 'point', titleJp: '森林認証制度の意義', titleEn: 'Forest Certification Systems', introJp: '環境経済学者が木材の森林認証制度について語っています。消費者が認証製品を選ぶことで生まれる効果は何ですか。', lines: [{ speaker: '学者', role: 'male', jp: '違法伐採を規制する法律だけでは限界があります。持続可能な管理の下で生産された木材に認証マークを付け、消費者がそれを優先的に購入する市場原理が働けば、生産者側にも適正な森林管理へ投資する経済的インセンティブが生まれるのです。' }], questionJp: '認証制度が森林保護につながる仕組みとして述べられているものはどれですか。', choices: ['違法伐採の罰金を従来の10倍に引き上げること', '消費者の購買選択を通じて生産者に適正管理への経済的動機を生み出すこと', '木材の輸入を全面的に禁止すること', 'すべての森林を国有化すること'], answerIndex: 1, explanationEn: 'Pilihan konsumen menciptakan insentif ekonomi bagi produsen untuk berinvestasi dalam pengelolaan hutan berkelanjutan.' },
    { id: 'exp-n1-13', taskType: 'kadai', titleJp: '新規事業の撤退基準設定', titleEn: 'Exit Criteria for New Venture', introJp: '取締役会に向けた事前打ち合わせで、役員と事業部長が話しています。事業部長は企画書に何を追記しますか。', lines: [{ speaker: '役員', role: 'male', jp: '市場規模の試算も競合優位性も説得力がある。ただ、投資委員会を納得させるには、想定通りに顧客が伸びなかった場合、どの時点で計画を修正あるいは撤退するのかという「撤退基準」を明文化しておく必要があるよ。' }, { speaker: '部長', role: 'female', jp: 'なるほど。半年後と1年後のKPI未達ラインを数値で明記して追記します。' }], questionJp: '事業部長は企画書に何を追記しますか。', choices: ['市場規模の再試算', '半年後・1年後の数値に基づく撤退・修正基準', '競合他社の財務諸表', '新製品の広告デザイン案'], answerIndex: 1, explanationEn: 'Kepala divisi akan menambahkan kriteria evaluasi/exit berbasis angka KPI 6 bulan dan 1 tahun.' },
    { id: 'exp-n1-14', taskType: 'gaiyou', titleJp: 'アーカイブ資料のデジタル化の落とし穴', titleEn: 'Pitfalls of Archival Digitization', introJp: '図書館情報学の教授が歴史資料のデジタル化について話しています。教授が懸念している点は何ですか。', lines: [{ speaker: '教授', role: 'female', jp: '古文書をデジタル化すれば誰でも検索でき、破損リスクも減ります。しかし、保存媒体やファイル形式は数十年で陳腐化するため、継続的なデータ移行の予算と人材を確保しない限り、皮肉にも和紙よりはるかに短い寿命で記録が失われる危険をはらんでいます。' }], questionJp: '教授が懸念しているデジタル化の課題は何ですか。', choices: ['デジタル化すると検索性が低下すること', '媒体や形式の陳腐化に対応した継続的移行体制がなければ、紙より早く失われる恐れがあること', '和紙は10年ほどで自然に劣化してしまうこと', 'デジタル資料は研究者が閲覧できないこと'], answerIndex: 1, explanationEn: 'Tanpa anggaran dan SDM migrasi data berkelanjutan, format digital cepat usang dan berisiko lebih singkat umurnya daripada kertas washi.' },
    { id: 'exp-n1-15', taskType: 'point', titleJp: '異分野融合研究の壁', titleEn: 'Barriers in Interdisciplinary Research', introJp: '研究機関の所長が異分野連携について語っています。連携を阻む最大の要因として挙げられたのは何ですか。', lines: [{ speaker: '所長', role: 'male', jp: '予算配分や設備の違いも課題ですが、実際にプロジェクトが停滞する最大の要因は、同じ単語を使っていても分野ごとに定義や評価軸がまったく異なるのに、それをすり合わせないまま議論を進めてしまう「言語のすれ違い」にあります。' }], questionJp: '所長が異分野連携を阻む最大の要因として挙げたのは何ですか。', choices: ['研究予算が不足していること', '同じ言葉でも分野間で定義や評価軸が異なることによるすれ違い', '実験設備が物理的に離れていること', '論文の執筆言語が英語であること'], answerIndex: 1, explanationEn: 'Hambatan terbesar adalah ketidaksinkronan definisi istilah dan tolok ukur evaluasi antar disiplin ilmu.' },
    { id: 'exp-n1-16', taskType: 'kadai', titleJp: '海外拠点の品質監査スケジュール', titleEn: 'Overseas Quality Audit Schedule', introJp: '品質保証部で二人が話しています。女の人はまずどの工場の日程を確定させますか。', lines: [{ speaker: '男', role: 'male', jp: '今期の海外三拠点の品質監査ですが、タイ工場とベトナム工場は例年通り秋で調整可能です。ただ、昨年新規稼働したマレーシア工場は認証更新の期限が来月末に迫っているので、最優先で日程を固めてください。' }, { speaker: '女', role: 'female', jp: '承知しました。すぐマレーシア拠点の責任者に連絡して日程を押さえます。' }], questionJp: '女の人はまずどの工場の日程を確定させますか。', choices: ['タイ工場', 'ベトナム工場', 'マレーシア工場', '国内本社工場'], answerIndex: 2, explanationEn: 'Pabrik Malaysia memiliki tenggat pembaruan sertifikasi akhir bulan depan sehingga diprioritaskan pertama.' },
    { id: 'exp-n1-17', taskType: 'gaiyou', titleJp: '生成AI時代の著作権議論', titleEn: 'Copyright in the Generative AI Era', introJp: '法学者が生成AIと著作権のバランスについて講演しています。法学者が提唱する方向性はどれですか。', lines: [{ speaker: '法学者', role: 'male', jp: '学習データの利用を一律に禁止すれば技術革新が停滞する一方、無制限な利用を放置すれば創作者の創作意欲と経済基盤が損なわれます。技術発展と文化の多様性を両立させるには、学習への利用可否を創作者が選択でき、商業利用時には適切な対価が還元される透明な枠組みの構築が不可欠です。' }], questionJp: '法学者が提唱している方向性はどれですか。', choices: ['AIによるデータ学習をすべて全面禁止する', '創作者の選択権と商業利用時の対価還元を備えた透明な枠組みを作る', '著作権制度そのものを廃止する', 'AIが生成した作品にのみ著作権を認める'], answerIndex: 1, explanationEn: 'Ahli hukum mengusulkan kerangka transparan dengan hak pilih kreator (opt-in/out) serta kompensasi adil untuk pemanfaatan komersial.' },
    { id: 'exp-n1-18', taskType: 'point', titleJp: '組織における心理的安全性', titleEn: 'Psychological Safety in Teams', introJp: '組織論の専門家が「心理的安全性」について解説しています。よくある誤解として指摘されたものは何ですか。', lines: [{ speaker: '専門家', role: 'female', jp: '心理的安全性とは、互いに気を遣って批判を控え、仲良くぬるま湯に浸かることだと誤解されがちです。本来の意味は正反対で、失敗の報告や耳の痛い建設的な異論であっても、立場を問わず率直に発言できる状態を指します。' }], questionJp: '専門家が指摘する「心理的安全性」への誤解はどれですか。', choices: ['建設的な異論を率直に言える状態のことだと思われている', '互いに批判を控えて仲良く馴れ合うことだと思われている', '失敗を隠さず報告する文化のことだと思われている', '生産性を高めるために役立つと思われている'], answerIndex: 1, explanationEn: 'Kesalahpahaman umum adalah mengira keamanan psikologis berarti saling menahan kritik demi keramahan semu.' },
    { id: 'exp-n1-19', taskType: 'kadai', titleJp: '環境影響評価報告書の公表手順', titleEn: 'Environmental Impact Report Release', introJp: '開発プロジェクトの会議でリーダーと担当者が話しています。担当者は公表前に何を済ませる必要がありますか。', lines: [{ speaker: '担当', role: 'male', jp: '環境影響評価の最終報告書がまとまりました。来週月曜にウェブサイトで公開してよろしいでしょうか。' }, { speaker: 'リーダー', role: 'female', jp: '公開自体は月曜で構わないが、地元住民への説明会を飛ばしてネットに先に出すと不信感を招く。まず今週中に自治会長宛てに要約版を直接持参して説明しておいてくれ。' }], questionJp: '担当者はウェブサイト公開前に何をしますか。', choices: ['報告書を英語に翻訳する', '今週中に自治会長へ要約版を直接持参して説明する', '公開日程を来月に延期する', '新聞社に記者会見を申し込む'], answerIndex: 1, explanationEn: 'Sebelum publikasi web Senin depan, staf harus mengantar langsung ringkasan dan menjelaskan kepada ketua warga minggu ini.' },
    { id: 'exp-n1-20', taskType: 'gaiyou', titleJp: '熟練技能の暗黙知と継承', titleEn: 'Passing Down Tacit Craft Knowledge', introJp: '工学教授がものづくり現場の技術継承について語っています。教授が述べている課題と解決の方向性は何ですか。', lines: [{ speaker: '教授', role: 'male', jp: '熟練工が音や手触りで金属の微妙な変化を見抜く「暗黙知」は、言語化が難しくマニュアルだけでは伝わりません。そこで近年は、職人の視線や力加減をセンサーで計測し、若手が見て体感できる形で可視化する試みが進んでいます。' }], questionJp: '教授が紹介している技術継承の新しい試みは何ですか。', choices: ['熟練工の仕事をすべて廃止すること', 'センサーで職人の視線や力加減を計測し若手が体感できるよう可視化すること', '分厚い文字マニュアルだけを配布すること', '海外から職人を招くこと'], answerIndex: 1, explanationEn: 'Sensor dipakai mengukur arah pandang dan tekanan tangan perajin agar pengetahuan implisit (tacit knowledge) dapat divisualisasikan.' },
    { id: 'exp-n1-21', taskType: 'point', titleJp: '歴史教科書における多角的視点', titleEn: 'Multiple Perspectives in History', introJp: '教育学者が歴史教育のあり方について講演しています。学者が最も重視している学習姿勢は何ですか。', lines: [{ speaker: '学者', role: 'female', jp: '年号や出来事を暗記するだけでは歴史を学んだとは言えません。同じ出来事であっても、当時の外交文書や庶民の日記など立場の異なる複数の一次史料を突き合わせ、解釈が分かれる背景を自ら検証する姿勢こそが不可欠です。' }], questionJp: '学者が歴史学習で最も重視している姿勢は何ですか。', choices: ['すべての年号を正確に暗記すること', '立場の異なる複数の一次史料を比較し解釈の背景を自ら検証すること', '一つの定説だけを疑わずに受け入れること', '現代の小説だけを読んで想像すること'], answerIndex: 1, explanationEn: 'Ilmuwan menekankan perbandingan beragam sumber primer dari sudut pandang berbeda untuk menguji latar belakang interpretasi.' },
    { id: 'exp-n1-22', taskType: 'kadai', titleJp: '危機管理広報の初動対応', titleEn: 'Crisis PR Initial Response', introJp: '広報室で室長と部下が製品不具合への対応を話し合っています。部下はまずどの確認を優先しますか。', lines: [{ speaker: '部下', role: 'female', jp: 'SNS上で一部ロットの電池発熱に関する投稿が広がっています。すぐに全面回収の声明を出しましょうか。' }, { speaker: '室長', role: 'male', jp: '事実関係が曖昧なまま回収範囲を断定するとかえって混乱する。まず品質保証部と連携し、該当ロットの製造番号と出荷先件数を1時間以内に特定してくれ。第一報はその確定値をもとに発信する。' }], questionJp: '部下はまず何を優先しますか。', choices: ['すぐに全面回収の声明をSNSに投稿する', '品質保証部と該当ロットの製造番号と出荷先件数を特定する', 'SNSの投稿を削除するよう要請する', '記者会見の会場を予約する'], answerIndex: 1, explanationEn: 'Prioritas pertama adalah mengonfirmasi nomor seri lot terdampak dan jumlah pengiriman bersama QA dalam 1 jam sebelum merilis pernyataan.' },
    { id: 'exp-n1-23', taskType: 'gaiyou', titleJp: '生物多様性と経済評価の限界', titleEn: 'Limits of Valuing Biodiversity', introJp: '生態経済学者が自然資本の貨幣価値換算について論じています。学者の結論に最も近いものはどれですか。', lines: [{ speaker: '学者', role: 'male', jp: '湿地や森林の防災・浄化機能を金額に換算する手法は、政策決定者に自然保護の重要性を理解させるうえで有効です。しかし、一度絶滅した固有種はどれほど資金を積んでも買い戻せません。経済評価はあくまで補助線であり、不可逆な損失を防ぐ倫理的・科学的基準と併用すべきなのです。' }], questionJp: '学者の主張に最も合致するものはどれですか。', choices: ['自然の価値はすべて金額だけで判断すべきだ', '経済評価は理解促進に有効だが、不可逆な損失を防ぐ倫理的・科学的基準と併用すべきだ', '湿地の浄化機能には経済的価値がない', '固有種が絶滅しても資金があれば復元できる'], answerIndex: 1, explanationEn: 'Valuasi ekonomi bermanfaat sebagai alat bantu bagi pembuat kebijakan, tetapi harus didampingi standar etis dan ilmiah karena kepunahan bersifat tak terbalikkan.' },
  ],
};

export const JLPT_READING_EXP_N5 = [
  {
    id: 'exp-n5-rd-1',
    passageType: 'short',
    titleJp: 'あたらしいじてんしゃ',
    titleEn: 'A New Bicycle',
    paragraphs: [
      'わたしは先週、あたらしい白い自転車を買いました。前まで使っていた自転車は小さくて古かったです。',
      'あたらしい自転車はとても軽いですから、学校まで毎日十五分で着きます。前より十分はやくなりました。今度の日曜日、友だちと大きい公園まで自転車で行くつもりです。',
    ],
    keyVocab: [
      { jp: '自転車', reading: 'じてんしゃ', en: 'sepeda' },
      { jp: '軽い', reading: 'かるい', en: 'ringan' },
    ],
    questions: [
      {
        promptJp: '前の自転車で学校まで何分かかりましたか。',
        choices: ['十五分', '二十分', '二十五分', '三十分'],
        answerIndex: 2,
        explanationEn: 'Sekarang 15 menit dan 10 menit lebih cepat dari sebelumnya → sebelumnya 25 menit (二十五分).',
      },
      {
        promptJp: '今度の日曜日、わたしは何をしますか。',
        choices: ['新しい自転車を買う', '一人で学校へ行く', '友だちと公園まで自転車で行く', '古い自転車を直す'],
        answerIndex: 2,
        explanationEn: 'Kalimat terakhir menyebut rencana bersepeda ke taman besar bersama teman pada hari Minggu mendatang.',
      },
    ],
  },
  {
    id: 'exp-n5-rd-2',
    passageType: 'medium',
    titleJp: '母への手紙',
    titleEn: 'A Letter to Mom',
    paragraphs: [
      'お母さん、お元気ですか。日本へ来てからもう三か月になりました。はじめは日本語があまりわかりませんでしたが、今は毎日学校の友だちと楽しく話しています。',
      'わたしの部屋は少し狭いですが、近くに安いスーパーとパン屋があるのでとても便利です。きのう、初めて自分でカレーを作りました。少し辛かったですが、おいしかったです。',
      '来月の休みに一度国へ帰ります。そのとき日本の緑茶とお菓子を持って帰りますね。楽しみに待っていてください。',
    ],
    keyVocab: [
      { jp: '便利', reading: 'べんり', en: 'praktis/nyaman' },
      { jp: '辛い', reading: 'からい', en: 'pedas' },
    ],
    questions: [
      {
        promptJp: '手紙を書いた人がきのうしたことは何ですか。',
        choices: ['スーパーでパンを焼いた', '初めて自分でカレーを作った', '国へ帰る切符を買った', '友だちとお茶を買いに行った'],
        answerIndex: 1,
        explanationEn: 'Paragraf 2 menyatakan "きのう、初めて自分でカレーを作りました" (kemarin pertama kali memasak kari sendiri).',
      },
      {
        promptJp: '来月、国へ帰るとき何を持って帰りますか。',
        choices: ['日本のカレーとパン', '日本の緑茶とお菓子', '新しい日本語の本', '学校の友だちの写真'],
        answerIndex: 1,
        explanationEn: 'Paragraf 3 menyebut akan membawa pulang teh hijau Jepang dan camilan manis (日本の緑茶とお菓子).',
      },
    ],
  },
];

