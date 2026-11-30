/**
 * Curated JLPT N5–N1 Specialized Format Bank:
 * - Star-Order Sentence Assembly (文の組み立て ★) with mathematically verified answerIndex
 * - Passage Grammar Cloze (文章の文法)
 * - Information Retrieval Notices (情報検索)
 * - Quick Response Listening (即時応答)
 */

function makeStar(before, orderedSlots, starSlotIndex, after, orderPerm, meaningId) {
  // orderedSlots has 4 parts in exact grammatical order [0, 1, 2, 3].
  // orderPerm is a permutation of [0,1,2,3] defining display choices order.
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

export const JLPT_STAR_ORDER = {
  N5: [
    makeStar('きのう　わたしは', ['本屋で', '日本語の', '本', 'を'], 2, '買いました。', [3, 0, 2, 1], 'Kemarin saya membeli buku bahasa Jepang di toko buku'),
    makeStar('まいあさ　七時に', ['バス', 'に', '乗って', '大学へ'], 2, '行きます。', [3, 0, 2, 1], 'Setiap pagi pukul tujuh saya naik bus pergi ke universitas'),
    makeStar('このレストランの', ['カレーは', '安くて', 'とても', 'おいしい'], 1, '料理です。', [2, 1, 0, 3], 'Kari restoran ini adalah hidangan yang murah dan sangat enak'),
    makeStar('日曜日　友だちと', ['駅前の映画館で', '新しい', '映画を', '見る'], 2, 'つもりです。', [3, 0, 2, 1], 'Hari Minggu saya berencana menonton film baru bersama teman di bioskop depan stasiun'),
    makeStar('すみません、ここから', ['駅', 'まで', '歩いて', 'どのぐらい'], 1, 'かかりますか。', [2, 1, 3, 0], 'Permisi, dari sini sampai stasiun berjalan kaki kira-kira butuh berapa lama'),
    makeStar('あついですね。ここで', ['まどを', '少し', '開けて', 'も'], 2, 'いいですか。', [1, 3, 2, 0], 'Panas ya. Bolehkah membuka jendela sedikit di sini'),
    // Set 2 (for N5 Paket 2)
    makeStar('母の誕生日に', ['きれいで', '赤い', '花', 'を'], 2, 'あげました。', [3, 0, 2, 1], 'Pada ulang tahun ibu saya memberikan bunga merah yang indah'),
    makeStar('わたしは　スポーツの', ['中で', 'サッカー', 'が', 'いちばん'], 1, '好きです。', [3, 1, 0, 2], 'Di antara olahraga, saya paling menyukai sepak bola'),
    makeStar('図書館では　大きい', ['声で', '友だちと', '話さない', 'で'], 2, 'ください。', [0, 3, 2, 1], 'Di perpustakaan tolong jangan berbicara dengan teman dengan suara keras'),
    makeStar('日本へ　来てから', ['もう', 'ちょうど', '半年', 'に'], 2, 'なりました。', [0, 3, 2, 1], 'Sejak datang ke Jepang sudah tepat setengah tahun'),
    makeStar('あしたは　テストが', ['あるので', '今晩は', 'おそくまで', '漢字を'], 2, '勉強します。', [3, 0, 2, 1], 'Karena besok ada ujian, malam ini saya belajar kanji sampai larut'),
    makeStar('きのう　デパートへ', ['行って', '昼ごはんを', '食べて', 'から'], 1, '帰りました。', [2, 1, 3, 0], 'Kemarin setelah pergi ke toserba dan makan siang, saya pulang'),
  ],
  N4: [
    makeStar('先生に　ていねいに', ['教えて', 'いただいた', 'おかげで', '意味が'], 2, 'わかりました。', [3, 0, 2, 1], 'Berkat diajari dengan saksama oleh guru, maknanya menjadi paham'),
    makeStar('出発する　前に', ['パスポートを', '忘れて', 'いないか', 'もう一度'], 2, '確かめてください。', [1, 3, 2, 0], 'Sebelum berangkat tolong periksa sekali lagi apakah tidak melupakan paspor'),
    makeStar('雨の日は', ['道が', 'すべりやすい', 'ので', '気をつけて'], 1, '歩いてください。', [0, 1, 3, 2], 'Saat hari hujan jalanan mudah licin, jadi berjalanlah dengan hati-hati'),
    makeStar('この町は　十年前', ['と', '比べて', 'ずっと', 'にぎやかに'], 2, 'なりました。', [1, 3, 2, 0], 'Kota ini dibanding sepuluh tahun lalu menjadi jauh lebih ramai'),
    makeStar('会議の　資料は', ['あしたの', '午前中までに', 'メールで', '送る'], 1, 'ことになっています。', [2, 1, 0, 3], 'Materi rapat sudah dijadwalkan dikirim lewat email paling lambat besok pagi'),
    makeStar('引っ越した　ばかりで', ['まだ', '近所に', 'どんな店が', 'あるか'], 2, '知りません。', [0, 3, 2, 1], 'Karena baru saja pindah, saya belum tahu toko apa saja yang ada di sekitar'),
  ],
  N3: [
    makeStar('どんなに　忙しくても', ['一日に', '三十分だけは', '本を読む', 'ように'], 2, 'しています。', [0, 3, 2, 1], 'Betapapun sibuknya, saya berusaha membaca buku minimal 30 menit sehari'),
    makeStar('新製品の　デザインに', ['ついて', '社員全員の', '意見を', '聞いた'], 1, 'うえで決定します。', [0, 1, 3, 2], 'Kami akan memutuskan desain produk baru setelah mendengar pendapat seluruh karyawan'),
    makeStar('台風が　近づく', ['につれて', '風も', '雨も', 'しだいに'], 2, '強くなってきた。', [1, 0, 2, 3], 'Seiring topan mendekat, angin maupun hujan perlahan menguat'),
    makeStar('海外で　暮らしてみて', ['初めて', '日本の', '交通の', '便利さに'], 2, '気がついた。', [0, 3, 2, 1], 'Baru setelah mencoba tinggal di luar negeri saya menyadari kemudahan transportasi Jepang'),
    makeStar('この美術館では', ['フラッシュを', '使わない', '限り', '写真を'], 2, '撮ってもかまいません。', [3, 0, 2, 1], 'Di museum ini selama tidak memakai lampu kilat, Anda boleh memotret'),
    makeStar('説明会に　参加した', ['ところ', '自分が', '思っていた', '以上に'], 1, '魅力的な職場だった。', [3, 1, 0, 2], 'Ketika menghadiri sesi penjelasan, tempat kerjanya lebih menarik dari yang saya bayangkan'),
  ],
  N2: [
    makeStar('人口減少が　進む', ['なか', '地方の', '伝統産業を', 'いかにして'], 2, '守るかが課題だ。', [3, 0, 2, 1], 'Di tengah menyusutnya populasi, bagaimana menjaga industri tradisional daerah menjadi tantangan'),
    makeStar('彼の　提案は', ['理論上は', '完璧である', 'ものの', '予算の'], 2, '面で実現が難しい。', [0, 3, 2, 1], 'Usulannya secara teori sempurna, namun sulit direalisasikan dari segi anggaran'),
    makeStar('長年の　研究が', ['実を結び', 'ついに', '副作用の', '少ない'], 1, '新薬が開発された。', [0, 1, 3, 2], 'Penelitian bertahun-tahun membuahkan hasil, akhirnya obat baru minim efek samping dikembangkan'),
    makeStar('今回の　調査結果を', ['踏まえて', '来年度の', 'カリキュラムを', '大幅に'], 2, '見直す方針だ。', [1, 0, 2, 3], 'Berdasarkan hasil survei kali ini, kebijakan kami adalah meninjau ulang kurikulum tahun depan secara besar-besaran'),
    makeStar('経験が　浅い', ['にもかかわらず', '彼女は', '国際会議で', '堂々と'], 1, '発表をやり遂げた。', [2, 1, 0, 3], 'Meskipun pengalamannya belum lama, ia menuntaskan presentasi di konferensi internasional dengan tenang'),
    makeStar('省エネ技術の　普及に', ['伴い', '家庭の', '電力消費量は', '緩やかに'], 2, '減少傾向にある。', [0, 3, 2, 1], 'Seiring meluasnya teknologi hemat energi, konsumsi listrik rumah tangga cenderung menurun perlahan'),
  ],
  N1: [
    makeStar('歴史資料を　読み解く', ['にあたっては', '現代の', '価値観を', '安易に'], 2, '当てはめてはならない。', [3, 0, 2, 1], 'Dalam menafsirkan sumber sejarah, kita tidak boleh secara gegabah menerapkan nilai modern'),
    makeStar('幾度もの　失敗を', ['経て', 'ようやく', '完成に', 'こぎつけた'], 2, '作品だけに思い入れが深い。', [1, 0, 2, 3], 'Karena karya ini akhirnya berhasil diselesaikan setelah berulang kali gagal, rasa keterikatannya begitu mendalam'),
    makeStar('環境保護と　経済成長は', ['決して', '二律背反', 'である', 'とは'], 1, '言い切れない。', [3, 1, 0, 2], 'Perlindungan lingkungan dan pertumbuhan ekonomi sama sekali tidak dapat dikatakan saling meniadakan'),
    makeStar('住民の　理解を', ['得ない', 'ことには', '再開発計画を', '進める'], 2, 'わけにはいかない。', [1, 3, 2, 0], 'Tanpa memperoleh pemahaman warga, rencana pembangunan ulang mustahil dilanjutkan'),
    makeStar('AIの　進化は', ['目覚ましい', 'ばかりか', '人間の', '創造性の'], 2, '定義そのものを揺さぶっている。', [0, 3, 2, 1], 'Kemajuan AI tidak hanya menakjubkan, melainkan mengguncang definisi kreativitas manusia itu sendiri'),
    makeStar('厳しい　審査基準に', ['照らして', '申請書類に', '不備が', '認められた'], 2, '場合は受理されない。', [1, 0, 2, 3], 'Apabila ditinjau dari kriteria ketat ditemukan kekurangan pada berkas, permohonan tidak diterima'),
  ],
};

export const JLPT_PASSAGE_GRAMMAR = {
  N5: [
    {
      title: 'わたしの町と図書館',
      paragraphs: [
        'わたしの町には、駅の近くに大きくてきれいな図書館があります。わたしは毎週土曜日、[ 1 ] 図書館へ行きます。',
        '二階には外国語の本がたくさん [ 2 ]、日本語のまんがや新聞も読むことができます。夏は涼しい [ 3 ]、静かですから、勉強するのにとてもいい場所です。',
        'きのうは新しい辞書を二冊借りました。二週間 [ 4 ] 返さなければなりません。',
      ],
      questions: [
        ['[ 1 ] に入るいちばんいいものはどれですか。', ['その', 'あの', 'この', 'どの'], 0, 'Merujuk pada perpustakaan yang baru saja disebutkan pada kalimat sebelumnya → "その".'],
        ['[ 2 ] に入るいちばんいいものはどれですか。', ['あって', 'あり', 'あるから', 'あった'], 0, 'Bentuk sambung "-て" dari "ある" ("あって") menyambungkan dua fakta setara di lantai dua.'],
        ['[ 3 ] に入るいちばんいいものはどれですか。', ['し', 'が', 'のに', 'から'], 0, 'Partikel "し" mendaftar lebih dari satu alasan positif (sejuk dan juga tenang).'],
        ['[ 4 ] に入るいちばんいいものはどれですか。', ['までに', 'に', 'まで', 'で'], 0, 'Batas waktu pengembalian dalam dua minggu ("二週間以内に / までに") — di N5 "までに" menyatakan tenggat.'],
      ],
    },
    {
      title: '友だちへのメール（引っ越しのお知らせ）',
      paragraphs: [
        'たなかさん、お元気ですか。わたしは先週の日曜日に、会社の近くの新しいアパートへ引っ越しました。',
        '前の家より少し狭い [ 1 ]、駅まで歩いて五分ですから、とても便利です。アパートのとなりに大きな公園があって、毎朝散歩する [ 2 ] 楽しみです。',
        '今度の日曜日、ひまだったら遊びに [ 3 ] ませんか。おいしいコーヒーをいれて待っています。',
        'それでは、返事を [ 4 ]。',
      ],
      questions: [
        ['[ 1 ] に入るいちばんいいものはどれですか。', ['ですが', 'ので', 'から', 'と'], 0, 'Kontras "sedikit lebih sempit, TETAPI sangat praktis" → "ですが".'],
        ['[ 2 ] に入るいちばんいいものはどれですか。', ['のが', 'のを', 'のに', 'ので'], 0, 'Nominalisasi kata kerja sebagai subjek dari "楽しみです" → "散歩するのが楽しみです".'],
        ['[ 3 ] に入るいちばんいいものはどれですか。', ['来', '来て', '来る', '来た'], 0, 'Pola ajakan sopan "V-masu stem + ませんか" → "遊びに来ませんか" (来 dibaca き).'],
        ['[ 4 ] に入るいちばんいいものはどれですか。', ['待っています', '待ちました', '待っていません', '待ってくださいでした'], 0, 'Penutup email alami dalam bahasa Jepang: "返事を待っています" (saya menantikan balasannya).'],
      ],
    },
  ],
  N4: [
    {
      title: 'アルバイトで学んだこと',
      paragraphs: [
        'わたしは去年の秋から、駅前のパン屋でアルバイトを始めました。初めのうちは、パンの名前や値段がなかなか [ 1 ]、とても緊張しました。',
        'しかし、店長が「間違えても大丈夫だから、笑顔であいさつしよう」と声をかけて [ 2 ]、少しずつ仕事に慣れてきました。',
        '今では常連のお客さんに「ありがとう」と言われる [ 3 ]、やりがいを感じます。この経験は、将来どんな仕事をする [ 4 ] きっと役に立つと思います。',
      ],
      questions: [
        ['[ 1 ] に入るいちばんいいものはどれですか。', ['覚えられなくて', '覚えられて', '覚えていて', '覚えるのに'], 0, 'Bentuk potensial negatif sambung "tidak bisa menghafal sehingga gugup" → "覚えられなくて".'],
        ['[ 2 ] に入るいちばんいいものはどれですか。', ['くれたおかげで', 'あげたせいで', 'もらったのに', 'くれたわりに'], 0, 'Aksi baik dari manajer untuk pembicara ("かけてくれた") + penyebab positif ("おかげで").'],
        ['[ 3 ] に入るいちばんいいものはどれですか。', ['たびに', 'あいだに', 'うちに', 'まえに'], 0, '"たびに" bermakna "setiap kali" (setiap kali pelanggan tetap mengucapkan terima kasih).'],
        ['[ 4 ] に入るいちばんいいものはどれですか。', ['ときも', 'ときから', 'ときまで', 'ときしか'], 0, '"どんな仕事するときも" = kapan pun / pekerjaan apa pun yang dilakukan kelak.'],
      ],
    },
  ],
  N3: [
    {
      title: '電子書籍と紙の本の共存',
      paragraphs: [
        'スマートフォンやタブレットの普及により、通勤電車の中で電子書籍を読む人が増えている。何百冊もの本を軽々と持ち歩ける点は、紙の本にはない大きな [ 1 ]。',
        '一方で、ページをめくる手触りや、本棚に並んだ背表紙を眺める楽しみを重視する読者も少なくない。実際、調査 [ 2 ]、若い世代でも「お気に入りの作品だけは紙の本で買う」と答える人が六割を超えている。',
        'つまり、電子書籍が登場した [ 3 ]、紙の本が姿を消すわけではない。場面に応じて二つを使い分ける読書スタイルが、これからますます [ 4 ] だろう。',
      ],
      questions: [
        ['[ 1 ] に入るいちばんいいものはどれですか。', ['魅力だといえる', '魅力ではないはずだ', '魅力にすぎない', '魅力になりかねない'], 0, 'Menegaskan keunggulan buku elektronik secara objektif: "魅力だといえる" (dapat dikatakan sebagai daya tarik besar).'],
        ['[ 2 ] に入るいちばんいいものはどれですか。', ['によると', 'に対して', 'にとって', 'について'], 0, 'Mengutip sumber data survei menggunakan "調査によると" (menurut survei).'],
        ['[ 3 ] に入るいちばんいいものはどれですか。', ['からといって', 'おかげで', 'あまり', 'ついでに'], 0, '"〜からといって〜わけではない" = hanya karena X, bukan berarti Y.'],
        ['[ 4 ] に入るいちばんいいものはどれですか。', ['広がっていく', '広がってきたばかり', '広げられるはずがない', '広がるどころではない'], 0, 'Prediksi tren masa depan ("これからますます") berpasangan tepat dengan "広がっていくだろう".'],
      ],
    },
  ],
  N2: [
    {
      title: '都市における「小さな自然」の価値',
      paragraphs: [
        '都市化が進むにつれ、ビルの屋上緑化や街路樹の整備といった「小さな自然」の役割が改めて見直されている。単なる景観の向上 [ 1 ]、ヒートアイランド現象の緩和や生物多様性の保全にも寄与しているからだ。',
        'さらに心理学の研究では、通勤途中に数分間緑を目にするだけでもストレスホルモンが減少することが明らかになった。大規模な国立公園へ足を運ぶ余裕がない都市生活者 [ 2 ]、身近な緑地は心身の健康を支える貴重な存在なのである。',
        '今後の都市計画においては、開発効率を優先する [ 3 ]、自然と共生できる余白をいかに設計するかが問われている。地域住民と行政が協力し、持続可能な緑のネットワークを育てていくことが [ 4 ]。',
      ],
      questions: [
        ['[ 1 ] に入るいちばんいいものはどれですか。', ['にとどまらず', 'に限って', 'をもとに', 'に反して'], 0, '"〜にとどまらず" = tidak terbatas pada keindahan semata, melainkan juga berkontribusi pada mitigasi panas kota.'],
        ['[ 2 ] に入るいちばんいいものはどれですか。', ['にとって', 'をめぐって', 'に応じて', 'にわたって'], 0, '"都市生活者にとって" = bagi penduduk kota (perspektif subjek).'],
        ['[ 3 ] に入るいちばんいいものはどれですか。', ['ばかりでなく', 'わけではなく', 'どころか', '一方で'], 3, 'Mengontraskan efisiensi pembangunan dengan penyediaan ruang hijau ("〜一方で").'],
        ['[ 4 ] に入るいちばんいいものはどれですか。', ['求められている', '求めかねない', '求めるまい', '求めざるを得なかった'], 0, 'Kesimpulan editorial standar N2: "〜ことが求められている" (sangat diharapkan/dituntut).'],
      ],
    },
  ],
  N1: [
    {
      title: '翻訳という「創造的な裏切り」',
      paragraphs: [
        '異なる言語の間で文学作品を翻訳する作業は、しばしば「原文に忠実であるべきだ」と言われる。しかし、語順も文化的背景も異なる言語へ移し替える以上、一語一句を機械的に置き換えた [ 1 ]、原文の持つ響きや余韻まで再現できるわけではない。',
        '優れた翻訳家とは、原文の文脈を徹底的に読み込んだうえで、訳語側の読者が同じ情緒的体験を得られるよう言葉を紡ぎ直す表現者である。その意味で、優れた翻訳にはある種の創造的解釈が [ 2 ] のである。',
        '近年、機械翻訳の精度は飛躍的に高まり、実務文書の処理においては人間を凌ぐ速度を発揮する。だが、行間に込められた皮肉や歴史的含意を汲み取る営み [ 3 ]、人間の感性が果たす役割は依然として大きい。言語の壁を越えて他者の世界に触れる喜びは、まさにそうした繊細な解釈の積み重ねによって [ 4 ]。',
      ],
      questions: [
        ['[ 1 ] に入るいちばんいいものはどれですか。', ['ところで', 'だけに', 'ばかりに', 'ものを'], 0, '"V-たところで〜ない" (N1) = kalaupun dilakukan secara mekanis, tetap tidak akan bisa mereproduksi nuansa aslinya.'],
        ['[ 2 ] に入るいちばんいいものはどれですか。', ['不可欠だといえる', '不要にほかならない', '禁じ得ない', 'あり得ない'], 0, 'Menegaskan bahwa interpretasi kreatif tidak terpisahkan ("不可欠だといえる") dari terjemahan sastra yang unggul.'],
        ['[ 3 ] に入るいちばんいいものはどれですか。', ['に関しては', 'を皮切りに', 'をよそに', 'ともあろう'], 0, '"〜に関しては" membatasi topik pada upaya menangkap ironi dan implikasi historis tersirat.'],
        ['[ 4 ] に入るいちばんいいものはどれですか。', ['支えられている', '支えかねない', '支えるまでもない', '支えようがない'], 0, 'Kesimpulan pasif elegan: "kebahagiaan itu ditopang oleh akumulasi interpretasi halus tersebut" ("支えられている").'],
      ],
    },
  ],
};

export const JLPT_INFO_RETRIEVAL = {
  N5: [
    {
      title: 'さくら市民プール 利用案内（お知らせ）',
      paragraphs: [
        '【あいている時間】\n火曜日〜金曜日：午前10時〜午後8時\n土曜日・日曜日：午前9時〜午後7時\n【休みの日】毎週月曜日（月曜日が祝日のときは火曜日が休み）',
        '【料金】\nおとな（18歳以上）：500円\n高校生・中学生：300円\n小学生以下：100円\n※水泳ぼうし（スイミングキャップ）をかならずかぶってください。200円で借りることもできます。',
      ],
      questions: [
        ['土曜日に中学生の山田さんがプールへ行って、水泳ぼうしを借ります。全部でいくら払いますか。', ['300円', '400円', '500円', '700円'], 2, 'Tiket SMP 300 yen + sewa topi renang 200 yen = 500 yen.'],
        ['来週の月曜日は祝日です。プールが休みの日はいつですか。', ['日曜日', '月曜日', '火曜日', '水曜日'], 2, 'Aturan: libur tiap Senin, tetapi jika Senin hari libur nasional maka Selasa yang libur ("火曜日が休み").'],
      ],
    },
    {
      title: 'みどり日本語教室 春のコース案内',
      paragraphs: [
        '【コースと時間】\nAコース（会話）：火曜日・木曜日 10:00〜11:30（月 4,000円）\nBコース（漢字）：水曜日・金曜日 14:00〜15:30（月 3,500円）\nCコース（週末総合）：土曜日 13:00〜16:00（月 5,000円）',
        '【申し込み】\n3月25日までに事務所へ来てください。テキスト代はどのコースも1,500円です（最初の授業の日に払います）。',
      ],
      questions: [
        ['リナさんは平日に会社で働いているので、土曜日だけ勉強できます。最初の月、全部でいくら払いますか。', ['5,000円', '5,500円', '6,500円', '7,000円'], 2, 'Kursus C (Sabtu) 5.000 yen + biaya buku teks 1.500 yen = 6.500 yen.'],
        ['テキスト代はいつ払いますか。', ['3月25日まで', '申し込む日', '最初の授業の日', 'コースの最後の日'], 2, 'Catatan menyebut biaya buku dibayar pada hari pelajaran pertama ("最初の授業の日に払います").'],
      ],
    },
  ],
  N4: [
    {
      title: '中央図書館 特別セミナー「古い地図で見る東京」',
      paragraphs: [
        '日時：11月16日（土）13:30〜15:30（開場 13:00）\n場所：中央図書館 3階 多目的ホール\n定員：先着60名（事前申し込みが必要）\n参加費：無料（ただし、資料集を希望する方は当日会場で400円）',
        '申し込み方法：11月1日（金）午前9時から、図書館ホームページまたは電話で受け付けます。メールでの申し込みはできません。託児サービス（無料・1歳〜未就学児）を利用したい方は、11月10日までに電話で予約してください。',
      ],
      questions: [
        ['このセミナーに参加して、資料集もほしい人が正しく申し込む方法はどれですか。', [
          '11月1日にメールで申し込み、当日400円払う。',
          '11月5日にホームページで申し込み、当日会場で400円払う。',
          '10月30日に電話で申し込み、事前に400円振り込む。',
          '申し込みをせずに当日13時に直接会場へ行く。',
        ], 1, 'Pendaftaran dibuka mulai 1 Nov via web/telepon (bukan email), dan buku materi dibayar 400 yen di lokasi pada hari-H.'],
        ['3歳の子どもを託児サービスに預けたい場合、いつまでにどうやって予約しますか。', [
          '11月1日までにメールで予約する',
          '11月10日までに電話で予約する',
          '11月16日の開場時に受付で申し込む',
          'ホームページからいつでも予約できる',
        ], 1, 'Layanan penitipan anak gratis wajib dipesan lewat telepon paling lambat 10 November ("11月10日までに電話で予約").'],
      ],
    },
  ],
  N3: [
    {
      title: 'あおば市 リサイクル回収カレンダー＆ルール',
      paragraphs: [
        '【回収品目と出し方（朝8時30分までに指定場所へ）】\n① 燃えるごみ：毎週 月・木（半透明の指定袋）\n② プラスチック製容器包装：毎週 水（洗って乾かし、指定袋へ。汚れが落ちないものは「燃えるごみ」）\n③ びん・かん・ペットボトル：第1・第3 金曜日（キャップとラベルを外して別のかごへ）\n④ 小型家電（炊飯器・トースター等）：第2 火曜日のみ（無料。ただし縦横高さのいずれかが30cmを超えるものは粗大ごみ扱い・要事前予約・有料）',
      ],
      questions: [
        ['ケチャップの汚れがどうしても落ちないプラスチック容器は、いつどう出しますか。', [
          '水曜日に洗わずに指定袋で出す',
          '月曜日か木曜日に「燃えるごみ」として指定袋で出す',
          '第1金曜日にペットボトルと同じかごへ出す',
          '粗大ごみとして事前に予約する',
        ], 1, 'Aturan ② menyatakan wadah plastik yang kotorannya tidak bisa dibersihkan masuk kategori "燃えるごみ" (Senin/Kamis).'],
        ['幅35cmの古い電子トースターを処分したい場合、正しい手続きはどれですか。', [
          '第2火曜日に無料で指定場所へ出す',
          '水曜日にプラスチックごみとして出す',
          '30cmを超えるため、粗大ごみとして事前予約し有料で出す',
          '分解して第3金曜日にかんのかごへ入れる',
        ], 2, 'Karena salah satu dimensinya > 30 cm (35 cm), alat tersebut termasuk "粗大ごみ" yang wajib reservasi dan berbayar.'],
      ],
    },
  ],
  N2: [
    {
      title: 'みなと大学 交換留学奨学金（秋期募集要項）',
      paragraphs: [
        '【応募資格】以下のすべてを満たす学部2・3年生\n1. 直近の通算GPAが3.0以上であること\n2. 派遣先言語の基準を満たすこと（英語圏：TOEFL iBT 80以上またはIELTS 6.5以上／ドイツ語圏：独検2級以上）\n3. 他の給付型海外留学奨学金との併給は原則不可（ただし貸与型奨学金および渡航費補助のみの一時金は併給可）',
        '【提出書類と締切】\n・申請書、成績証明書、語学スコア証明書の写し、指導教員の推薦書1通\n・締切：5月20日（火）17:00厳守（国際交流課窓口持参または学内ポータルアップロード。郵送不可）\n・面接試験：6月7日（土）※書類選考合格者のみ5月30日にメール通知',
      ],
      questions: [
        ['次の4人の学生のうち、応募資格を満たしているのは誰ですか。', [
          '学部2年・GPA 3.2・IELTS 6.5・国の貸与型奨学金を受給中（英語圏希望）',
          '学部4年・GPA 3.8・TOEFL iBT 95・奨学金なし（英語圏希望）',
          '学部3年・GPA 2.9・TOEFL iBT 88・奨学金なし（英語圏希望）',
          '学部2年・GPA 3.5・IELTS 7.0・民間の給付型海外留学奨学金を受給中（英語圏希望）',
        ], 0, 'Syarat: mahasiswa tahun 2–3, GPA ≥ 3.0, IELTS ≥ 6.5, dan beasiswa pinjaman (貸与型) diperbolehkan rangkap.'],
        ['書類の提出方法と選考スケジュールについて、要項の内容と合っているものはどれですか。', [
          '5月20日消印有効で郵送すれば受理される。',
          '応募者全員が6月7日の面接試験を受ける必要がある。',
          '5月20日17時までにポータルまたは窓口で提出し、書類合格者のみ6月7日に面接を受ける。',
          '指導教員の推薦書は面接当日に持参すればよい。',
        ], 2, 'Pos tidak diterima ("郵送不可"), batas 20 Mei pukul 17.00 lewat portal/loket, dan hanya peserta lulus seleksi berkas yang ikut wawancara 7 Juni.'],
      ],
    },
  ],
  N1: [
    {
      title: '国立近代アーカイブ 貴重資料閲覧・複写規定（抜粋）',
      paragraphs: [
        '第4条（特別閲覧許可）：明治期以前の原本および劣化が著しい指定資料の閲覧は、学術研究または公的調査を目的とする者に限り許可する。原則として閲覧希望日の14日前までに所属機関の証明書（または紹介状）を添えて申請すること。なお、デジタル化が完了している資料については、原本保存の観点から原則として館内端末での画像閲覧のみとし、紙質・装丁調査など原本確認が不可欠な合理的理由が認められる場合に限り例外的に原本閲覧を許可する。',
        '第7条（複写および出版掲載）：貴重資料の館内での直接撮影は不可とし、当館専門技師による有料デジタル複写のみ受け付ける（納品まで約3週間）。複写データを学術論文・書籍等へ掲載する際は、別途「掲載許可申請」を行い、刊行後1か月以内に当該刊行物1部を当館へ寄贈するものとする。',
      ],
      questions: [
        ['明治期の原本で、すでにデジタル化されている資料の紙質を直接調査したい研究者が取るべき手続きとして、規定に合致するものはどれですか。', [
          'デジタル化済みのため、いかなる理由があっても原本は閲覧できない。',
          '閲覧希望日の14日前までに所属証明書を添え、紙質調査という原本確認の合理的理由を明記して特別閲覧を申請する。',
          '当日受付で身分証を示し、自分のカメラで紙質を撮影して記録する。',
          '館内端末の画像のみを閲覧し、3週間後に原本を受け取る。',
        ], 1, 'Pasal 4 mengizinkan pengecualian akses naskah asli yang sudah didigitalisasi jika ada alasan rasional seperti penelitian tekstur kertas, dengan permohonan 14 hari sebelumnya + surat keterangan instansi.'],
        ['貴重資料の複写画像を学術書に掲載する場合の条件として正しいものはどれですか。', [
          '専門技師による複写料金を支払えば、掲載許可申請は不要である。',
          '掲載許可を別途申請し、書籍刊行から1か月以内に1部をアーカイブへ寄贈する。',
          '館内で無料撮影し、刊行前に原稿全文を寄贈する。',
          '納品は申請当日に行われるが、商業書籍への掲載は全面禁止である。',
        ], 1, 'Pasal 7 mewajibkan pengajuan izin publikasi terpisah ("掲載許可申請") dan menyerahkan 1 eksemplar terbitan dalam 1 bulan setelah terbit.'],
      ],
    },
  ],
};

export const JLPT_QUICK_RESPONSE = {
  N5: [
    ['あ、すみません。そのペンを取ってください。', ['はい、どうぞ。', 'いいえ、ペンです。', 'こちらこそ。'], 0, 'Saat diminta mengambilkan pena, respons alami adalah "はい、どうぞ" (Ya, silakan).'],
    ['いってきます！', ['いってらっしゃい。', 'おかえりなさい。', 'ただいま。'], 0, 'Balasan baku untuk "いってきます" (saya berangkat) adalah "いってらっしゃい".'],
    ['お誕生日おめでとうございます！', ['ありがとうございます。', 'おつかれさまです。', 'しつれいします。'], 0, 'Ucapan selamat ulang tahun dibalas dengan ucapan terima kasih ("ありがとうございます").'],
    ['コーヒーと紅茶、どちらがいいですか。', ['コーヒーをお願いします。', 'はい、飲みました。', 'とてもあついです。'], 0, 'Pertanyaan pilihan A atau B dijawab dengan memilih salah satu ("コーヒーをお願いします").'],
    ['きょうは手伝ってくれて、ありがとう。', ['どういたしまして。', 'いただきます。', 'ごめんなさい。'], 0, 'Ucapan terima kasih dibalas dengan "どういたしまして" (sama-sama).'],
    ['すみません、トイレはどこですか。', ['あちらの階段の右です。', '午後三時からです。', 'とてもきれいです。'], 0, 'Menanyakan lokasi dijawab dengan petunjuk arah ("di sebelah kanan tangga di sana").'],
    // Set 2 (for N5 Paket 2)
    ['あのう、ここ、座ってもいいですか。', ['ええ、どうぞ。', 'はい、座りました。', 'いいえ、ここです。'], 0, 'Permintaan izin duduk dijawab ramah dengan "ええ、どうぞ" (ya, silakan).'],
    ['お先（さき）に失礼（しつれい）します。', ['お疲れ様でした。', 'はじめまして。', 'ごちそうさまでした。'], 0, 'Balasan sopan saat rekan pulang duluan dari kantor adalah "お疲れ様でした".'],
    ['田中さんはもう帰りましたか。', ['ええ、十分ぐらい前に帰りましたよ。', 'はい、これから行きます。', 'いいえ、田中さんです。'], 0, 'Menanyakan apakah Tanaka sudah pulang dijawab konfirmasi waktu kepulangan ("ya, sekitar 10 menit lalu").'],
    ['外は雨が降っていますか。', ['いいえ、もうやみましたよ。', 'はい、きのう降りました。', 'いいえ、かさです。'], 0, '"もうやみましたよ" (tidak, hujannya sudah reda) menjawab pertanyaan kondisi cuaca sekarang.'],
    ['このかばん、重そうですね。持ちましょうか。', ['わあ、すみません。お願いします。', 'いいえ、買いませんでした。', 'はい、わたしのうちです。'], 0, 'Tawaran bantuan membawa tas diterima dengan sopan: "わあ、すみません。お願いします。"'],
    ['あした、何時に会いましょうか。', ['十時はどうですか。', '駅の前です。', '映画を見ます。'], 0, 'Menanyakan jam pertemuan dijawab dengan usulan waktu ("十時はどうですか").'],
  ],
  N4: [
    ['あ、部長、お荷物をお持ちしましょうか。', ['ありがとう、助かるよ。', 'いいえ、持ちました。', 'こちらこそよろしく。'], 0, 'Tawaran merendah (kenjougo) membawa barang atasan dibalas hangat "ありがとう、助かるよ" (terima kasih, sangat membantu).'],
    ['すみません、コピー機の紙がなくなってしまったんですが。', ['下の棚に新しいのが入っていますよ。', 'はい、もうコピーしました。', 'いいえ、壊れていません。'], 0, 'Laporan kertas habis dijawab solusi letak kertas cadangan di rak bawah.'],
    ['来週の歓迎会、参加できそう？', ['うん、ぜひ参加したいな。', 'いや、昨日終わったよ。', 'ええ、とてもおいしかった。'], 0, 'Pertanyaan kasual kesediaan hadir dijawab antusias "うん、ぜひ参加したいな".'],
    ['風邪、だいぶよくなったみたいだね。', ['おかげさまで、もうすっかり元気だよ。', 'お大事にしてください。', '熱がもっと上がったらいいね。'], 0, 'Komentar kondisi membaik dibalas ungkapan syukur "おかげさまで、もうすっかり元気だよ".'],
    ['この漢字、なんと読むか知ってる？', ['うーん、ちょっとわからないなあ。', 'はい、きれいに書けました。', 'きのう辞書を買ったよ。'], 0, 'Jawaban jujur alami ketika tidak mengetahui cara baca kanji.'],
    ['電車が遅れているみたいだから、少し遅れるかも。', ['わかった、気をつけて来てね。', 'もう駅に着いたんだね。', 'それじゃ、またあした。'], 0, 'Kabar kemungkinan terlambat ditanggapi pengertian "わかった、気をつけて来てね".'],
  ],
  N3: [
    ['レポートの締め切り、あしたの正午までだよね？', ['いや、夕方五時まで延びたはずだよ。', 'うん、もう提出しなくていいんだって。', 'あしたの朝、レポートを買うつもり。'], 0, 'Koreksi informasi tenggat: "tidak, seharusnya diperpanjang sampai jam 5 sore."'],
    ['せっかく誘ってくれたのに、急用が入っちゃってごめんね。', ['気にしないで。また今度行こうよ。', 'どうして約束を守らなかったの。', 'もちろん、今すぐ出発しよう。'], 0, 'Permintaan maaf karena urusan mendadak ditanggapi hangat "気にしないで。また今度行こうよ。"'],
    ['この企画書、部長の目を通しておいたほうがいいかな。', ['そうだね、念のため確認してもらおう。', '部長の目が疲れているみたいだよ。', '企画書は来月捨てる予定だよ。'], 0, 'Idiom "目を通す" berarti memeriksa sekilas → dijawab setuju untuk meminta konfirmasi berjaga-jaga.'],
    ['最近、運動不足で体がなまってきちゃって。', ['よかったら、週末一緒にジョギングしない？', 'もう十分に休んだほうがいいよ。', '運動器具を売る仕事なの？'], 0, 'Keluhan kurang olahraga ("体がなまる") ditanggapi ajakan jogging bersama akhir pekan.'],
    ['会議室の予約、三時からに変更しておきました。', ['あ、助かります。すぐみんなに連絡しますね。', '予約はまだキャンセルしないでください。', '三時間前に終わりましたよ。'], 0, 'Laporan perubahan reservasi dibalas apresiasi dan tindak lanjut memberi tahu tim.'],
    ['新発売のケーキ、行列ができてて買えなかったよ。', ['そんなに人気なんだね。平日なら空いてるかも。', '買えてよかったね、おいしかった？', '行列を作るのが趣味なんだね。'], 0, 'Respons empatik atas antrean panjang disertai saran mencoba di hari kerja.'],
  ],
  N2: [
    ['先日のプレゼン、クライアントの反応はいかがでしたか。', ['おかげさまで、おおむね好評でした。', 'はい、明日の午後に行う予定です。', 'クライアントにはまだ会っていません。'], 0, 'Pertanyaan hasil presentasi dijawab laporan formal "おおむね好評でした" (secara umum mendapat tanggapan positif).'],
    ['ご多忙のところ恐れ入りますが、この書類にご署名いただけますか。', ['はい、かしこまりました。内容を確認いたします。', '忙しいので書類は見ないでください。', '署名はすでに昨日済ませたはずです。'], 0, 'Permohonan tanda tangan sangat sopan dibalas profesional "かしこまりました。内容を確認いたします。"'],
    ['佐藤さんの送別会、幹事を引き受けてくれないかと思って。', ['私でよろしければ、ぜひお任せください。', '送別会には誰も出席しないそうです。', '佐藤さんが自分で幹事をするべきです。'], 0, 'Permintaan menjadi panitia dijawab rendah hati dan siap bertugas: "私でよろしければ、ぜひお任せください。"'],
    ['このデータ、集計方法に誤りがあるんじゃないかと思うんですが。', ['本当ですか。すぐに元のファイルと照らし合わせてみます。', '誤りがあっても気にしなくて大丈夫です。', 'データはまだ一切集めていません。'], 0, 'Peringatan potensi kesalahan data ditanggapi sigap untuk langsung mencocokkan dengan berkas sumber.'],
    ['プロジェクトの納期、どうにか前倒しできないでしょうか。', ['人員を増やしていただければ、対応可能かと思います。', '納期は後ろにずらす予定はありません。', '前倒しとはどういう意味ですか。'], 0, 'Permintaan percepatan tenggat ("前倒し") dijawab negosiasi realistis (bisa jika personel ditambah).'],
    ['あ、傘を忘れてきたみたい。土砂降りなのに困ったな。', ['予備の折りたたみ傘があるから、よかったら使って。', '晴れているから傘はいらないよ。', '土砂降りだと傘が壊れるから買わないほうがいい。'], 0, 'Respons suportif menawarkan payung lipat cadangan saat hujan deras.'],
  ],
  N1: [
    ['今回の業務提携、先方の条件を丸呑みするわけにもいかないよね。', ['ええ、譲れる点と譲れない点を明確にして交渉に臨みましょう。', 'そうですね、条件は一切確認せずに契約しましょう。', '丸呑みすると体に悪いですからね。'], 0, 'Idiom "丸呑みする" (menerima mentah-mentah) ditanggapi strategi negosiasi yang seimbang.'],
    ['新設プロジェクトの責任者、田中君に白羽の矢が立ったらしいよ。', ['彼の実績を考えれば、まさに適任だね。', '矢が当たってけがをしたなんて大変だね。', 'まだ誰にも声がかかっていないんだね。'], 0, 'Idiom N1 "白羽の矢が立つ" (terpilih di antara banyak kandidat) ditanggapi pengakuan ia sangat tepat ("適任").'],
    ['予算削減のあおりを受けて、研修制度まで縮小されかねない状況です。', ['人材育成への投資だけは死守できるよう、経営陣に掛け合ってみます。', '研修が増えるのは喜ばしいことですね。', '予算が余っているなら旅行に行きましょう。'], 0, '"〜かねない" (dikhawatirkan terjadi hal buruk) ditanggapi komitmen melobi manajemen untuk mempertahankan pelatihan.'],
    ['お忙しいなか、わざわざお見送りまでいただき恐縮です。', ['とんでもございません。お気をつけてお帰りくださいませ。', '本当に忙しかったので早く帰ってください。', '見送りはこれで三回目になりますね。'], 0, 'Respons keigo sempurna terhadap "恐縮です" adalah "とんでもございません" + doa keselamatan di jalan.'],
    ['この論文の主張、先行研究との整合性がいまひとつ欠けている気がします。', ['ご指摘ありがとうございます。論拠の組み立てを根本から見直します。', '先行研究は読まないほうが独創的になりますよ。', '整合性よりも文字数を増やすことが最優先です。'], 0, 'Kritik akademis diterima dewasa dengan komitmen meninjau ulang struktur argumen.'],
    ['急な仕様変更で現場が混乱していますが、どう収拾をつけましょうか。', ['まず優先順位を再整理したうえで、関係部署と緊急ミーティングを開きましょう。', '混乱が自然に収まるまで数週間放置しましょう。', '仕様変更があったことは現場には伏せておきましょう。'], 0, '"収拾をつける" (mengendalikan kekacauan) dijawab langkah krisis yang terstruktur.'],
  ],
};
