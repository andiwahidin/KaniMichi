// Fresh JLPT Set 3 Bank (N5 Paket 4 & N4–N1 Paket 3):
// Star-Order ★, Passage Grammar Cloze, Information Retrieval, Quick Response, and Supplementary Reading Passages.

export const JLPT_STAR_ORDER_SET3 = {
  N5: [
    {
      before: 'きのう、',
      after: '買いました。',
      starSlotIndex: 2,
      choices: ['デパートで', 'きれいな', '母に', 'スカーフを'],
      // きのう、デパートで 母に [きれいな] スカーフを 買いました。 -> slot 0: デパートで, 1: 母に, 2: きれいな, 3: スカーフを
      answerIndex: 1,
      explanationId: 'Urutan tepat: きのう、デパートで 母に ★きれいな スカーフを 買いました (Kemarin membeli syal cantik untuk ibu di toserba).',
    },
    {
      before: 'わたしのへやから',
      after: '見えます。',
      starSlotIndex: 1,
      choices: ['とても', '山が', '大きい', 'よく'],
      // わたしのへやから 大きい [山が] とても よく 見えます。 -> 0: 大きい, 1: 山が, 2: とても, 3: よく
      answerIndex: 1,
      explanationId: 'Urutan tepat: わたしのへやから 大きい ★山が とても よく 見えます (Dari kamar saya gunung besar terlihat sangat jelas).',
    },
    {
      before: 'あしたは',
      after: 'つもりです。',
      starSlotIndex: 2,
      choices: ['友だちと', '行く', '海へ', '泳ぎに'],
      // あしたは 友だちと 海へ [泳ぎに] 行く つもりです。 -> 0: 友だちと, 1: 海へ, 2: 泳ぎに, 3: 行く
      answerIndex: 3,
      explanationId: 'Urutan tepat: あしたは 友だちと 海へ ★泳ぎに 行く つもりです (Besok berencana pergi berenang ke laut bersama teman).',
    },
    {
      before: 'この道は',
      after: '気をつけてください。',
      starSlotIndex: 2,
      choices: ['多い', '車が', 'から', 'とても'],
      // この道は 車が とても [多い] から 気をつけてください -> wait: 0: 車が, 1: とても, 2: 多い, 3: から
      answerIndex: 0,
      explanationId: 'Urutan tepat: この道は 車が とても ★多い から 気をつけてください (Karena jalan ini sangat banyak mobil, harap berhati-hati).',
    },
    {
      before: '昼ごはんを',
      after: '飲みました。',
      starSlotIndex: 1,
      choices: ['食べて', 'コーヒーを', 'から', 'あたたかい'],
      // 昼ごはんを 食べて [から] あたたかい コーヒーを 飲みました。 -> 0: 食べて, 1: から, 2: あたたかい, 3: コーヒーを
      answerIndex: 2,
      explanationId: 'Urutan tepat: 昼ごはんを 食べて ★から あたたかい コーヒーを 飲みました (Setelah makan siang, minum kopi hangat).',
    },
  ],
  N4: [
    {
      before: '駅前の新しいパン屋は、',
      after: '並んでいます。',
      starSlotIndex: 2,
      choices: ['いつも', 'おいしい', 'たくさんの人が', 'ので'],
      // 駅前の新しいパン屋は、おいしい ので [いつも] たくさんの人が 並んでいます。 -> 0: おいしい, 1: ので, 2: いつも, 3: たくさんの人が
      answerIndex: 0,
      explanationId: 'Urutan tepat: おいしい ので ★いつも たくさんの人が 並んでいます (Karena enak, selalu banyak orang mengantre).',
    },
    {
      before: '留学する前は、',
      after: '思っていました。',
      starSlotIndex: 2,
      choices: ['生活は', 'もっと', '日本の', '大変だと'],
      // 留学する前は、日本の 生活は [もっと] 大変だと 思っていました。 -> 0: 日本の, 1: 生活は, 2: もっと, 3: 大変だと
      answerIndex: 1,
      explanationId: 'Urutan tepat: 日本の 生活は ★もっと 大変だと 思っていました (Mengira kehidupan di Jepang jauh lebih berat).',
    },
    {
      before: '雨が降ってきた',
      after: 'しまいました。',
      starSlotIndex: 1,
      choices: ['中止に', '試合は', 'ために', 'なって'],
      // 雨が降ってきた ために [試合は] 中止に なって しまいました。 -> 0: ために, 1: 試合は, 2: 中止に, 3: なって
      answerIndex: 1,
      explanationId: 'Urutan tepat: 雨が降ってきた ために ★試合は 中止に なって しまいました (Karena turun hujan, pertandingan dibatalkan).',
    },
    {
      before: '先生に',
      after: 'なりました。',
      starSlotIndex: 2,
      choices: ['おかげで', 'ように', '教えていただいた', '話せる'],
      // 先生に 教えていただいた おかげで [話せる] ように なりました。 -> 0: 教えていただいた, 1: おかげで, 2: 話せる, 3: ように
      answerIndex: 3,
      explanationId: 'Urutan tepat: 先生に 教えていただいた おかげで ★話せる ように なりました (Berkat diajari guru, menjadi bisa berbicara).',
    },
    {
      before: 'この説明書を',
      after: '使えますよ。',
      starSlotIndex: 1,
      choices: ['読めば', 'だれでも', 'よく', 'かんたんに'],
      // この説明書を よく [読めば] だれでも かんたんに 使えますよ。 -> 0: よく, 1: 読めば, 2: だれでも, 3: かんたんに
      answerIndex: 0,
      explanationId: 'Urutan tepat: この説明書を よく ★読めば だれでも かんたんに 使えますよ (Jika membaca panduan ini baik-baik, siapa pun mudah menggunakannya).',
    },
  ],
  N3: [
    {
      before: '健康のためには、',
      after: '大切だと言われている。',
      starSlotIndex: 2,
      choices: ['運動を', '続ける', '無理のない', 'ことが'],
      // 健康のためには、無理のない 運動を [続ける] ことが 大切だと言われている。 -> 0: 無理のない, 1: 運動を, 2: 続ける, 3: ことが
      answerIndex: 1,
      explanationId: 'Urutan tepat: 無理のない 運動を ★続ける ことが 大切だ (Terus menjalankan olahraga tanpa memaksakan diri itu penting).',
    },
    {
      before: '今回の計画は、',
      after: '見直す必要がありそうだ。',
      starSlotIndex: 2,
      choices: ['予算の', '一度', '面から', '改めて'],
      // 今回の計画は、予算の 面から [一度] 改めて 見直す必要がありそうだ。 -> 0: 予算の, 1: 面から, 2: 一度, 3: 改めて
      answerIndex: 1,
      explanationId: 'Urutan tepat: 予算の 面から ★一度 改めて 見直す (Meninjau ulang sekali lagi dari sisi anggaran).',
    },
    {
      before: 'どんなに忙しいとき',
      after: 'ように心がけている。',
      starSlotIndex: 1,
      choices: ['でも', '家族と', '夕食だけは', '一緒に食べる'],
      // どんなに忙しいとき でも [夕食だけは] 家族と 一緒に食べる ように心がけている。 -> 0: でも, 1: 夕食だけは, 2: 家族と, 3: 一緒に食べる
      answerIndex: 2,
      explanationId: 'Urutan tepat: どんなに忙しいとき でも ★夕食だけは 家族と 一緒に食べる (Sesibuk apa pun, berusaha setidaknya makan malam bersama keluarga).',
    },
    {
      before: '長年住み慣れた町を',
      after: 'こみ上げてきた。',
      starSlotIndex: 2,
      choices: ['寂しさが', '離れる', '急に', 'となると'],
      // 長年住み慣れた町を 離れる となると [急に] 寂しさが こみ上げてきた。 -> 0: 離れる, 1: となると, 2: 急に, 3: 寂しさが
      answerIndex: 2,
      explanationId: 'Urutan tepat: 離れる となると ★急に 寂しさが こみ上げてきた (Begitu tiba saatnya meninggalkan kota lama, tiba-tiba rasa sepi muncul).',
    },
    {
      before: '新製品の発表会は、',
      after: '大成功に終わった。',
      starSlotIndex: 1,
      choices: ['予想を', '多くの記者が', '上回る', '集まり'],
      // 新製品の発表会は、予想を [上回る] 多くの記者が 集まり 大成功に終わった。 -> 0: 予想を, 1: 上回る, 2: 多くの記者が, 3: 集まり
      answerIndex: 2,
      explanationId: 'Urutan tepat: 予想を ★上回る 多くの記者が 集まり (Banyak jurnalis melebihi perkiraan berkumpul).',
    },
  ],
  N2: [
    {
      before: '地域の伝統産業を守るには、',
      after: '仕組みづくりが急務である。',
      starSlotIndex: 2,
      choices: ['若手が', '挑戦できる', '意欲を持って', '安心して'],
      // 地域の伝統産業を守るには、若手が 安心して [意欲を持って] 挑戦できる 仕組みづくり -> 0: 若手が, 1: 安心して, 2: 意欲を持って, 3: 挑戦できる
      answerIndex: 2,
      explanationId: 'Urutan tepat: 若手が 安心して ★意欲を持って 挑戦できる 仕組みづくり (Mekanisme agar generasi muda bisa tertantang dengan tenang dan penuh semangat).',
    },
    {
      before: 'どれほど優れた技術であっても、',
      after: '社会に定着することはない。',
      starSlotIndex: 2,
      choices: ['信頼を', '利用者の', '限り', '得られない'],
      // どれほど優れた技術であっても、利用者の 信頼を [得られない] 限り 社会に定着することはない。 -> 0: 利用者の, 1: 信頼を, 2: 得られない, 3: 限り
      answerIndex: 3,
      explanationId: 'Urutan tepat: 利用者の 信頼を ★得られない 限り (Selama tidak memperoleh kepercayaan pengguna).',
    },
    {
      before: '急激な気候変動',
      after: '見直さざるを得なくなっている。',
      starSlotIndex: 1,
      choices: ['農業のあり方そのものを', 'に伴い', '世界各地で', '根本から'],
      // 急激な気候変動 に伴い [世界各地で] 農業のあり方そのものを 根本から 見直さざるを得なくなっている。 -> 0: に伴い, 1: 世界各地で, 2: 農業のあり方そのものを, 3: 根本から
      answerIndex: 2,
      explanationId: 'Urutan tepat: に伴い ★世界各地で 農業のあり方そのものを 根本から (Seiring perubahan iklim drastis, di seluruh dunia terpaksa meninjau pertanian dari akarnya).',
    },
    {
      before: '会議で発言するときは、',
      after: '伝えることが肝心だ。',
      starSlotIndex: 2,
      choices: ['簡潔に', '結論を', '根拠とともに', '先に述べて'],
      // 会議で発言するときは、結論を 先に述べて [根拠とともに] 簡潔に 伝えることが肝心だ。 -> 0: 結論を, 1: 先に述べて, 2: 根拠とともに, 3: 簡潔に
      answerIndex: 2,
      explanationId: 'Urutan tepat: 結論を 先に述べて ★根拠とともに 簡潔に 伝える (Menyampaikan kesimpulan lebih dulu lalu menjelaskan ringkas beserta dasarnya).',
    },
    {
      before: '長年の研究の末、',
      after: '論文として結実した。',
      starSlotIndex: 1,
      choices: ['ようやく', '一つの', '仮説を裏づける', 'データがそろい'],
      // 長年の研究の末、仮説を裏づける [データがそろい] ようやく 一つの 論文として結実した。 -> 0: 仮説を裏づける, 1: データがそろい, 2: ようやく, 3: 一つの
      answerIndex: 3,
      explanationId: 'Urutan tepat: 仮説を裏づける ★データがそろい ようやく 一つの 論文として結実した (Data pendukung hipotesis terkumpul dan akhirnya berbuah satu makalah).',
    },
  ],
  N1: [
    {
      before: '制度の運用に際しては、',
      after: '柔軟な配慮が求められる。',
      starSlotIndex: 2,
      choices: ['杓子定規に', '個別の事情に', 'とどまらず', '適用するに'],
      // 制度の運用に際しては、杓子定規に 適用するに [とどまらず] 個別の事情に 柔軟な配慮が求められる。 -> 0: 杓子定規に, 1: 適用するに, 2: とどまらず, 3: 個別の事情に
      answerIndex: 2,
      explanationId: 'Urutan tepat: 杓子定規に 適用するに ★とどまらず 個別の事情に (Tidak berhenti pada penerapan kaku semata, tetapi mempertimbangkan kondisi individual).',
    },
    {
      before: '膨大な史料を精査した',
      after: '新たな歴史像が浮かび上がった。',
      starSlotIndex: 1,
      choices: ['通説を', '末に', '根底から覆す', 'とも言うべき'],
      // 膨大な史料を精査した 末に [通説を] 根底から覆す とも言うべき 新たな歴史像 -> 0: 末に, 1: 通説を, 2: 根底から覆す, 3: とも言うべき
      answerIndex: 0,
      explanationId: 'Urutan tepat: 末に ★通説を 根底から覆す とも言うべき (Setelah menelaah arsip raksasa, muncul gambaran sejarah baru yang meruntuhkan pandangan mapan).',
    },
    {
      before: '短期的な利益の追求に',
      after: '持続可能な経営は望み得ない。',
      starSlotIndex: 2,
      choices: ['あまり', '走る', '軽視していては', '倫理的責任を'],
      // 短期的な利益の追求に 走る あまり [倫理的責任を] 軽視していては -> 0: 走る, 1: あまり, 2: 倫理的責任を, 3: 軽視していては
      answerIndex: 3,
      explanationId: 'Urutan tepat: 走る あまり ★倫理的責任を 軽視していては (Jika terlalu mengejar laba jangka pendek hingga mengabaikan tanggung jawab etis).',
    },
    {
      before: '芸術作品の解釈は、',
      after: '絶えず更新されていくものだ。',
      starSlotIndex: 2,
      choices: ['時代背景や', '鑑賞者の', '応じて', '経験に'],
      // 芸術作品の解釈は、時代背景や 鑑賞者の [経験に] 応じて 絶えず更新されていくものだ。 -> 0: 時代背景や, 1: 鑑賞者の, 2: 経験に, 3: 応じて
      answerIndex: 3,
      explanationId: 'Urutan tepat: 時代背景や 鑑賞者の ★経験に 応じて (Senantiasa diperbarui sesuai latar zaman dan pengalaman penikmatnya).',
    },
    {
      before: '多文化社会における共生は、',
      after: '地道な対話の積み重ねにほかならない。',
      starSlotIndex: 1,
      choices: ['互いの差異を', '前提とした', '認め合うことを', '上での'],
      // 多文化社会における共生は、互いの差異を [認め合うことを] 前提とした 上での 地道な対話 -> 0: 互いの差異を, 1: 認め合うことを, 2: 前提とした, 3: 上での
      answerIndex: 2,
      explanationId: 'Urutan tepat: 互いの差異を ★認め合うことを 前提とした 上での (Dialog tekun di atas landasan saling mengakui perbedaan).',
    },
  ],
};

export const JLPT_PASSAGE_GRAMMAR_SET3 = {
  N5: {
    title: 'わたしの朝ごはん',
    paragraphs: [
      'わたしは毎朝6時半に起きます。顔を洗ってから、台所で朝ごはんを[ 1 ]。平日は時間があまりない[ 2 ]、パンとたまご、それにぎゅうにゅうを食べます。',
      'でも、日曜日はゆっくり時間が[ 3 ]、ごはんとおみそしるを作ります。ときどき妹も手伝って[ 4 ]、とても楽しいです。',
    ],
    questions: [
      ['[ 1 ] に入るいちばんいいものはどれですか。', ['作ります', '作っています', '作りました', '作りません'], 0, 'Kebiasaan rutin setiap pagi ("毎朝") menggunakan bentuk sekarang positif "作ります".'],
      ['[ 2 ] に入るいちばんいいものはどれですか。', ['ので', 'のに', 'まで', 'より'], 0, 'Menyatakan alasan wajar ("karena hari kerja tidak punya banyak waktu") → "ので".'],
      ['[ 3 ] に入るいちばんいいものはどれですか。', ['ありますから', 'いますから', 'ありましたから', 'ありませんから'], 0, 'Waktu menggunakan verba "ある", sehingga bentuk sebab adalah "ありますから".'],
      ['[ 4 ] に入るいちばんいいものはどれですか。', ['くれるので', 'あげるので', 'もらうので', 'いくので'], 0, 'Adik membantu saya (orang lain berbuat baik untuk pembicara) → "手伝ってくれるので".'],
    ],
  },
  N4: {
    title: '古い図書館の思い出',
    paragraphs: [
      'わたしが子どものころ通っていた町の図書館が、来月取り壊されることに[ 1 ]。建物が古くなって、地震のときに危ない[ 2 ]だそうです。',
      '先週の土曜日、最後にもう一度その図書館へ行って[ 3 ]。本棚のにおいや静かな空気は昔とまったく変わっていなくて、いろいろな思い出がよみがえってきました。新しい図書館が完成したら、またぜひ[ 4 ]と思っています。',
    ],
    questions: [
      ['[ 1 ] に入るいちばんいいものはどれですか。', ['なりました', 'しました', 'ありました', 'いました'], 0, 'Keputusan pihak lain/ketetapan resmi dinyatakan dengan "〜ことになりました".'],
      ['[ 2 ] に入るいちばんいいものはどれですか。', ['から', 'のに', 'ながら', 'ように'], 0, 'Menjelaskan alasan mengapa gedung tua itu akan dibongkar ("〜からだそうです").'],
      ['[ 3 ] に入るいちばんいいものはどれですか。', ['きました', 'おきました', 'しまいました', 'みました'], 0, 'Pergi ke suatu tempat lalu kembali lagi → "行って[きました]".'],
      ['[ 4 ] に入るいちばんいいものはどれですか。', ['通おう', '通った', '通うな', '通って'], 0, 'Pola niat "〜(よ)うと思っています" memakai bentuk volisional "通おう".'],
    ],
  },
  N3: {
    title: '手書きメモの効用',
    paragraphs: [
      '会議や講義の記録をパソコンやタブレットで取る人が増えている。入力が速く検索もしやすい[ 1 ]、デジタル機器の利便性は否定できない。',
      '一方で、紙のノートに手で書くことには、情報を整理しながら記憶に定着させる効果がある[ 2 ]研究報告も少なくない。すべての言葉をそのまま打ち込むのではなく、要点を自分の言葉に言い換えて書き留める[ 3 ]、理解が深まるのだという。目的に[ 4 ]、デジタルと手書きを使い分けるのが賢い方法と言えそうだ。',
    ],
    questions: [
      ['[ 1 ] に入る最もよいものはどれですか。', ['点では', 'せいで', 'わりに', 'くせに'], 0, 'Memandang dari satu aspek keunggulan ("dari segi kecepatan input dan kemudahan pencarian") → "点では".'],
      ['[ 2 ] に入る最もよいものはどれですか。', ['という', 'ような', 'ための', 'だけの'], 0, 'Menghubungkan isi laporan penelitian ("laporan bahwa...") → "という".'],
      ['[ 3 ] に入る最もよいものはどれですか。', ['ことで', 'のに', 'うちに', 'ばかりに'], 0, 'Menyatakan cara/proses yang menghasilkan pemahaman lebih dalam ("dengan mencatat poin inti...") → "ことで".'],
      ['[ 4 ] に入る最もよいものはどれですか。', ['応じて', '対して', '比べて', '向けて'], 0, 'Menyesuaikan metode dengan tujuan ("sesuai dengan tujuan") → "目的に応じて".'],
    ],
  },
  N2: {
    title: '都市公園と地域のつながり',
    paragraphs: [
      '都市部における公園の役割は、単なる子どもの遊び場や景観の維持に[ 1 ]。災害時の一時避難場所としての機能はもちろん、近年では世代を超えた住民同士が顔を合わせる交流拠点としての価値が再評価されている。',
      'しかし、予算の制約から維持管理が行き届かず、利用者が減ってしまう公園も後を絶たない。行政だけに管理を委ねるのではなく、地域住民や地元団体と協働して花壇の手入れやイベントを企画する[ 2 ]、公園への愛着が育まれ、防犯性の向上[ 3 ]つながっていく。公園を「与えられる施設」から「みんなで育てる空間」へと捉え直すことが、これからの街づくりに[ 4 ]。',
    ],
    questions: [
      ['[ 1 ] に入る最もよいものはどれですか。', ['とどまらない', 'かぎらない', 'ほかならない', 'すぎない'], 0, '"単なる〜にとどまらない" berarti "tidak terbatas hanya pada...".'],
      ['[ 2 ] に入る最もよいものはどれですか。', ['ことで', 'わりに', 'ものを', 'ものの'], 0, 'Menyatakan cara kolaboratif yang menumbuhkan rasa memiliki → "企画することで".'],
      ['[ 3 ] に入る最もよいものはどれですか。', ['にも', 'しか', 'さえ', 'ほど'], 0, 'Menambahkan dampak positif lanjutan ("bahkan juga berujung pada peningkatan keamanan") → "〜にもつながっていく".'],
      ['[ 4 ] に入る最もよいものはどれですか。', ['求められている', '求めさせている', '求めるわけがない', '求めかねない'], 0, 'Kesimpulan objektif yang pasif ("dibutuhkan/dituntut bagi penataan kota masa depan") → "求められている".'],
    ],
  },
  N1: {
    title: '翻訳という創造的行為',
    paragraphs: [
      '異なる言語間で文章を移し替える翻訳作業は、辞書的な対応語を機械的に置き換えることとは本質的に[ 1 ]。ある語が帯びる文化的背景や響き、文脈上の含意までをも汲み取ったうえで、受け手側の言語体系の中に新たな息吹を吹き込む営みに[ 2 ]。',
      '近年の機械翻訳の飛躍的な精度向上は目覚ましい[ 3 ]、文体の機微や行間に潜むアイロニーを的確に掬い上げる領域においては、なお人間の翻訳者の感性が不可欠である。原典への深い敬意と母語に対する鋭敏な感覚を併せ持ってこそ、時代を超えて読み継がれる訳文が[ 4 ]のであろう。',
    ],
    questions: [
      ['[ 1 ] に入る最もよいものはどれですか。', ['一線を画す', '軌を一にする', '歩調を合わせる', '似通っている'], 0, '"〜とは一線を画す" bermakna "berbeda secara mendasar / menarik garis tegas dari...".'],
      ['[ 2 ] に入る最もよいものはどれですか。', ['ほかならない', 'すぎない', 'かぎらない', 'あたらない'], 0, 'Penegasan kuat ("tiada lain merupakan upaya...") → "営みにほかならない".'],
      ['[ 3 ] に入る最もよいものはどれですか。', ['ものの', 'からして', 'ばかりか', 'だけに'], 0, 'Kontras halus ("meskipun kemajuan akurasinya luar biasa, namun...") → "ものの".'],
      ['[ 4 ] に入る最もよいものはどれですか。', ['生み出される', '生み出しうるまい', '生み出しかねる', '生み出さざるを得ない'], 0, 'Berpasangan dengan "〜てこそ" (hanya dengan memadukan keduanya, barulah terjemahan abadi dapat dihasilkan) → "生み出される".'],
    ],
  },
};

export const JLPT_INFO_RETRIEVAL_SET3 = {
  N5: {
    title: 'あおば動物園のごあんない',
    paragraphs: [
      'あいている時間：午前9時30分〜午後5時（入園は午後4時まで）\n休みの日：毎週火曜日（火曜日が祝日のときは水曜日が休み）',
      '入園料：おとな 600円 / 子ども（小学生・中学生）200円 / 小学生より小さい子ども 無料\n※20人以上のグループは、おとな500円、子ども150円になります。\n※園内では動物に食べ物をあげないでください。',
    ],
    questions: [
      [
        'おとな2人と小学生1人、3さいの子ども1人の家族4人で行きます。入園料は全部でいくらですか。',
        ['1,200円', '1,400円', '1,600円', '1,150円'],
        1,
        '2 dewasa (600×2=1.200) + 1 siswa SD (200) + 1 balita 3 tahun (gratis) = 1.400 yen.',
      ],
      [
        '動物園に入ることができるのはいつですか。',
        ['火曜日（祝日ではない日）の午前10時', '水曜日（前日が平日）の午後4時30分', '日曜日の午後3時30分', '土曜日の午後4時15分'],
        2,
        'Pintu masuk tutup pukul 16:00 dan Selasa libur; Minggu pukul 15:30 diperbolehkan masuk.',
      ],
    ],
  },
  N4: {
    title: '市立体育館 トレーニング室 利用案内',
    paragraphs: [
      '利用時間：9:00〜21:00（最終受付 20:00） / 休館日：第3月曜日\n利用料金：1回 400円（市内在住・在勤の方） / 市外の方 600円\n回数券（11枚つづり）：市内 4,000円 / 市外 6,000円',
      '初めて利用される方へ：\n・初回のみ「器具説明会（約30分・無料）」を受ける必要があります。\n・説明会は毎日10:00、14:00、18:30に開催（予約不要・開始10分前に集合）。\n・室内用運動靴とタオルを必ず持参してください（靴のレンタルはありません）。',
    ],
    questions: [
      [
        '市外に住んでいて、市内の会社で働いている林さんが初めて利用します。1回分の料金と準備として正しいものはどれですか。',
        ['400円を払い、室内用運動靴とタオルを持って説明会の10分前に行く', '600円を払い、室内用運動靴を体育館で借りる', '400円を払い、事前に電話で説明会を予約する', '600円を払い、説明会を受けずにすぐ器具を使う'],
        0,
        'Karena bekerja di dalam kota (在勤), tarifnya 400 yen; wajib membawa sepatu olahraga indoor & handuk, tanpa reservasi, hadir 10 menit sebelum briefing.',
      ],
      [
        '説明会に参加してそのままトレーニングしたい場合、参加できる時間帯として正しいものはどれですか。',
        ['9:50に集合して10:00の回に参加する', '20:00に行って20:30の回に参加する', '第3月曜日の14:00の回に参加する', '18:30の回に18:35に到着して参加する'],
        0,
        'Sesi penjelasan pukul 10:00 mewajibkan berkumpul 10 menit sebelumnya (9:50).',
      ],
    ],
  },
  N3: {
    title: 'さくら市 リサイクル家具 抽選販売のお知らせ',
    paragraphs: [
      '展示・申込期間：11月1日（土）〜11月9日（日）9:30〜16:30（水曜休館）\n場所：さくら環境プラザ 1階展示室\n申込資格：市内に住民登録がある18歳以上の方（1世帯につき期間中2点まで応募可）',
      '当選発表：11月12日（水）に当選者のみへ電話連絡いたします。\n引き取り期間：11月15日（土）〜11月24日（月）\n※配送サービスは行っていません。軽トラックの無料貸出（2時間以内・要普通免許・事前予約制）をご利用ください。引き取り期間を過ぎた場合は当選無効となります。',
    ],
    questions: [
      [
        '当選した家具を自宅まで持ち帰る方法について正しいものはどれですか。',
        ['環境プラザの配送トラックに有料で運んでもらう', '普通免許があれば、事前予約して軽トラックを2時間まで無料で借りられる', '11月末までに取りに行けばいつでも受け取れる', '電話連絡がなくても11月15日に展示室へ行けば購入できる'],
        1,
        'Tidak ada layanan antar, tetapi tersedia pinjaman truk ringan gratis maksimal 2 jam dengan SIM standar dan reservasi terlebih dahulu.',
      ],
      [
        'この抽選販売に申し込む際のルールとして正しいものはどれですか。',
        ['市外の親戚の分も含めて1世帯で4点まで申し込める', '11月5日（水）に会場へ行って申し込むことができる', '市内在住の夫婦で合計2点まで応募できる', '落選した場合も11月12日に電話で連絡がある'],
        2,
        'Batas maksimal adalah 2 barang per rumah tangga (1世帯につき2点まで) bagi warga terdaftar berusia ≥18 tahun.',
      ],
    ],
  },
  N2: {
    title: '学術図書館 相互利用・文献複写サービス規定',
    paragraphs: [
      '【対象者】本学の学部生・大学院生・教職員（他大学所属者は紹介状が必要）\n【複写料金（1枚あたり）】\n・モノクロ：学内利用者 10円 / 学外利用者 20円\n・カラー：学内利用者 50円 / 学外利用者 80円\n【取り寄せ（ILL）手数料】他大学図書館からの文献取り寄せは、複写実費に加えて送料実費（通常200円〜）を利用者負担とする。',
      '【納期と注意点】\n1. 国内大学からのPDF電送（指定連携館のみ）は最短2営業日、郵送は5〜7営業日を要する。\n2. 著作権法上、同一著作物の半分を超える複写、および発行後3か月以内の最新号雑誌の掲載論文は複写不可。\n3. 申し込み後のキャンセルは、相手館が作業を開始した後は不可とし、実費を請求する。',
    ],
    questions: [
      [
        '本学の大学院生が、1か月前に発行された学術雑誌の論文（全8ページ）をモノクロ複写で取り寄せたい場合、どうなりますか。',
        ['80円と送料を払えば2営業日で受け取れる', '発行後3か月以内の最新号にあたるため、複写サービスは利用できない', 'カラー複写に変更すれば申請できる', '指導教員の紹介状を添えれば半分だけ複写できる'],
        1,
        'Aturan poin 2 menyatakan artikel jurnal edisi terbaru yang terbit kurang dari 3 bulan tidak dapat difotokopi.',
      ],
      [
        '他大学に所属する研究者が紹介状を持って来館し、古い単行本の一部（全体の2割・10ページ）をカラーで複写する場合、料金はいくらですか。',
        ['100円', '200円', '500円', '800円'],
        3,
        'Pengguna luar kampus (学外利用者) dikenai tarif warna 80 yen/lembar × 10 halaman = 800 yen.',
      ],
    ],
  },
  N1: {
    title: '自治体オープンデータ利活用コンテスト 募集要項',
    paragraphs: [
      '【募集部門】\nA部門（アプリ・サービス開発）：市公開オープンデータセットを2種類以上連携させたWeb/モバイル試作品。\nB部門（データ分析・政策提言）：オープンデータを用いた課題可視化レポートおよび改善施策案（A4・10頁以内）。',
      '【応募資格・審査基準】個人・チーム（最大5名）不問。営利企業の参加も可とするが、応募作品にはオープンソースライセンス（MITまたはApache 2.0）を付与し、審査通過後はソースコードおよび分析スクリプトを公開することが条件となる。\n【スケジュール】エントリー締切：7月15日 / 作品提出：9月10日17時厳守 / 一次書類審査発表：9月25日 / 最終プレゼン審査：10月18日（オンライン登壇可。ただし最優秀賞受賞チームは11月3日の表彰式への代表者1名以上の現地出席が必須）。',
    ],
    questions: [
      [
        '企業のエンジニア3名チームがA部門に応募するにあたり、満たさなければならない必須要件はどれですか。',
        ['市のオープンデータを2種類以上連携させ、MITまたはApache 2.0ライセンスでコード公開に同意すること', '非営利団体として新たに法人登記を行うこと', 'オープンデータを1種類だけ使い、ソースコードは社内秘として非公開にすること', '最終プレゼン審査に全員が必ず現地会場へ出席すること'],
        0,
        'Departemen A wajib menautkan ≥2 dataset terbuka kota dan menyetujui lisensi open-source MIT/Apache 2.0 serta publikasi kode sumber.',
      ],
      [
        'スケジュールおよび出席要件について、募集要項と合致するものはどれですか。',
        ['7月15日までに完成作品を提出しなければならない', '最終プレゼン審査はオンラインでも登壇できるが、最優秀賞受賞時は表彰式に代表者1名以上の現地出席が必要', 'B部門のレポートは枚数制限が設けられていない', '1チーム6名まで登録して応募できる'],
        1,
        'Presentasi final (18 Okt) bisa online, tetapi peraih penghargaan terbaik wajib mengirim minimal 1 perwakilan hadir langsung di seremoni 3 November.',
      ],
    ],
  },
};

export const JLPT_QUICK_RESPONSE_SET3 = {
  N5: [
    ['あ、雨が降ってきましたよ。傘を持っていますか。', ['いいえ、忘れてしまいました。', 'はい、あした降ります。', 'ええ、赤い靴です。'], 0, 'Ditanya apakah membawa payung saat hujan turun → "Tidak, saya lupa membawanya."'],
    ['すみません、この席はあいていますか。', ['はい、どうぞおかけください。', 'いいえ、きのう座りました。', 'ええ、とても高い席です。'], 0, 'Ditanya apakah kursi kosong → "Ya, silakan duduk."'],
    ['テストはどうでしたか。', ['ちょっと難しかったです。', 'あしたの午前九時です。', 'えんぴつで書きます。'], 0, 'Ditanya kesan ujian ("bagaimana ujiannya?") → "Agak sulit."'],
    ['お誕生日おめでとうございます！', ['ありがとうございます。', 'おめでとうございます。', 'どういたしまして。'], 0, 'Menerima ucapan selamat ulang tahun dibalas dengan ucapan terima kasih ("ありがとうございます").'],
    ['コーヒーにさとうを入れますか。', ['いいえ、そのままでいいです。', 'はい、きのう飲みました。', 'ええ、あついお茶です。'], 0, 'Ditawari gula untuk kopi → "Tidak, begitu saja sudah cukup (tanpa gula)."'],
    ['駅までどのくらいかかりますか。', ['歩いて十分くらいです。', '千円くらいです。', '三つくらいあります。'], 0, 'Menanyakan durasi menuju stasiun ("どのくらいかかりますか") → "Sekitar 10 menit jalan kaki."'],
  ],
  N4: [
    ['山田さん、この荷物、重そうですね。持ちましょうか。', ['あ、すみません、助かります。', 'はい、とても軽かったですよ。', 'いいえ、自分で買いました。'], 0, 'Tawaran bantuan membawakan barang dijawab penuh terima kasih ("あ、すみません、助かります").'],
    ['明日の飲み会、佐藤さんも来られるんですか。', ['用事があって来られないそうですよ。', 'きのう楽しく飲みましたよ。', 'ええ、わたしが作りますよ。'], 0, 'Ditanya apakah Sato bisa hadir → menyampaikan kabar "katanya ada urusan jadi tidak bisa datang."'],
    ['すみません、エアコンの温度を少し上げてもいいですか。', ['ええ、ちょっと寒いですよね。', 'いいえ、まだ消していません。', 'はい、窓を開けました。'], 0, 'Izin menaikkan suhu AC karena dingin disetujui secara alami ("Ya, memang agak dingin ya").'],
    ['電車が遅れているみたいですよ。', ['本当ですか。急がないと遅刻しますね。', 'ええ、とても早かったですね。', 'はい、切符をなくしました。'], 0, 'Mendapat info kereta terlambat → respons wajar khawatir terlambat ("Benarkah? Kalau tidak buru-buru bisa telat").'],
    ['この漢字、何と読むのかわかりますか。', ['ごめんなさい、わたしにもわからないんです。', 'はい、きれいな字で書きました。', 'いいえ、昨日覚えました。'], 0, 'Ditanya cara baca kanji yang tidak diketahui → "Maaf, saya juga tidak tahu."'],
    ['風邪はもう良くなりましたか。', ['おかげさまで、すっかり元気になりました。', 'はい、とても寒くなりました。', 'いいえ、これから病院を建てます。'], 0, 'Ditanya kesembuhan dari flu → ungkapan sopan "おかげさまで、すっかり元気になりました".'],
  ],
  N3: [
    ['会議の資料、念のため多めに印刷しておきましょうか。', ['そうしてもらえると助かるよ。', '印刷しなくても読めないよ。', '会議は昨日終わらなかったよ。'], 0, 'Menyetujui inisiatif mencetak salinan cadangan dengan penuh apresiasi ("そうしてもらえると助かるよ").'],
    ['さっきのプレゼン、緊張して早口になってしまいました。', ['いや、内容がわかりやすくてとても良かったよ。', 'もっと早口にすればよかったね。', 'プレゼンを忘れてしまったんだね。'], 0, 'Menenangkan rekan yang merasa gugup dan terlalu cepat bicara dengan memberi umpan balik positif.'],
    ['この近くでお昼を食べるなら、どこがおすすめですか。', ['角のうどん屋が安くておいしいですよ。', 'お昼は十二時から始まりますよ。', '駅の切符はあそこで買えますよ。'], 0, 'Menjawab permintaan rekomendasi tempat makan siang dengan menyebut kedai udon di sudut jalan.'],
    ['木村さん、先ほどお電話があったことをお伝えしましたか。', ['あ、いけません。すっかり忘れていました。', 'はい、わたしが電話をかけました。', 'いいえ、メールは届いていません。'], 0, 'Diingatkan apakah pesan telepon sudah disampaikan → menyadari kelupaan ("あ、いけません。すっかり忘れていました").'],
    ['せっかくの日曜日なのに、あいにくの雨ですね。', ['本当ですね。家でゆっくり映画でも見ましょうか。', 'ええ、ピクニック日和ですね。', '日曜日は来週もありますからね、雨は降りません。'], 0, 'Menanggapi keluhan hujan di hari Minggu dengan usulan kegiatan dalam ruangan yang wajar.'],
    ['そのジャケット、すごく似合っていますね。', ['ありがとうございます。セールで見つけたんです。', 'いいえ、サイズが合いませんでした。', 'ええ、あなたもよく似合っていますよ。'], 0, 'Menerima pujian soal jaket dengan ucapan terima kasih dan detail ringan.'],
  ],
  N2: [
    ['今度のプロジェクト、リーダーを引き受けていただけませんか。', ['私に務まるか不安ですが、精一杯やらせていただきます。', '引き受けるわけにはいくはずがありません。', 'もうプロジェクトは解散しましたよ。'], 0, 'Respons profesional rendah hati saat ditunjuk menjadi pemimpin proyek.'],
    ['先方から納期を三日早めてほしいと打診があったんですが。', ['現場の負担を考えると、すぐには即答しかねますね。', '三日遅らせてほしいなら簡単ですね。', '納期を守らなくても構わないそうですよ。'], 0, 'Menanggapi permintaan percepatan tenggat secara realistis ("sulit langsung menjawab ya mengingat beban tim").'],
    ['せっかくご提案いただいたのに、予算の関係で見送りとなり申し訳ありません。', ['いえ、また次の機会にぜひご検討ください。', '予算が余っているなら採用してください。', '提案した覚えはありませんが結構です。'], 0, 'Menanggapi penolakan proposal akibat anggaran secara elegan dan profesional.'],
    ['このデータ、集計の前提条件が前回と異なっていませんか。', ['ご指摘ありがとうございます。すぐに確認して修正版をお送りします。', '前提が違っていても結果は同じはずです。', '前回のデータはもう捨ててしまいました。'], 0, 'Menerima koreksi atas perbedaan asumsi data dengan profesional dan sigap.'],
    ['部長、お忙しいところ恐れ入りますが、少しお時間よろしいでしょうか。', ['いいよ、10分ほどなら大丈夫。どうしたの？', '忙しいのでもう帰ってください。', '時間は昨日お渡ししましたよ。'], 0, 'Respons alami atasan yang menyempatkan waktu 10 menit saat bawahan meminta izin bicara.'],
    ['新システムへの移行、思ったよりスムーズに進みましたね。', ['事前のマニュアル整備が功を奏したようですね。', 'まったく進まずに困り果てていますね。', '移行を取りやめたおかげですね。'], 0, 'Menyepakati kelancaran migrasi sistem dengan menyebut faktor kesiapan manual sebelumnya.'],
  ],
  N1: [
    ['今回の改革案、現場の反発も少なくないようですが、いかがご覧になりますか。', ['過渡期には付き物ですから、丁寧な対話で理解を広げていくほかありませんね。', '反発がある以上、何一つ議論する必要はありませんね。', '現場の意見など最初から存在しないも同然ですね。'], 0, 'Tanggapan bijak dan bernuansa diplomatis terhadap resistensi pada masa transisi reformasi.'],
    ['先ほどのシンポジウムでのご提言、大変示唆に富むものでした。', ['恐縮です。まだまだ検証すべき課題が残されておりますが。', '当然の結果ですのでお気遣いなく。', '示唆に乏しかったようで申し訳ありません。'], 0, 'Respons sopan rendah hati (謙譲) saat gagasan dipuji penuh wawasan ("恐縮です...").'],
    ['この契約条項、解釈の余地が残る表現は避けたほうが無難ではないでしょうか。', ['おっしゃる通りです。法務部と詰めて文言を一義的にしておきましょう。', '解釈が分かれるほど面白い契約になりますからね。', '条項そのものを削除して白紙にしましょう。'], 0, 'Menyetujui saran menghindari ambiguitas kontrak dan merapikannya bersama divisi hukum.'],
    ['業績回復の兆しは見えてきたものの、手放しで楽観視できる段階ではありませんね。', ['ええ、足元のコスト上昇を踏まえれば、なお一層の引き締めが不可欠です。', 'そうですね、これで今後一切の対策は不要になりましたね。', '業績がさらに悪化しているなら安心ですね。'], 0, 'Menyepakati sikap hati-hati agar tidak terlalu optimistis di tengah tekanan biaya.'],
    ['ご多忙の折、遠方まで足をお運びいただき誠にありがとうございます。', ['いいえ、こちらこそ貴重な意見交換の場を賜り光栄に存じます。', '本当に遠くて疲れたので早く終わらせましょう。', 'お招きしていないのに来てしまいました。'], 0, 'Ungkapan keigo tingkat tinggi membalas sambutan tuan rumah pada pertemuan resmi.'],
    ['これまでの慣例を踏襲するだけでは、市場の構造変化に対応しきれませんね。', ['まさにその通りです。既存の枠組みをゼロベースで見直す時期に来ていますね。', '慣例を守りさえすれば構造変化も止まりますからね。', '市場など気にせず従来のままで十分ですね。'], 0, 'Menyetujui perlunya meninjau ulang kerangka lama dari nol menghadapi perubahan struktural pasar.'],
  ],
};

// Supplementary disjoint Reading passages so N5 Paket 4 (9 passages = 18 Qs),
// N4 Paket 3 (2 passages = 4 Qs), and N3 Paket 3 (1 passage = 2 Qs) have 100% zero overlap with all prior packages!
export const JLPT_READING_SET3 = {
  N5: [
    {
      id: 'set3-n5-rd-1',
      passageType: 'short',
      titleJp: 'わたしの町の本屋',
      titleEn: 'The Bookstore in My Town',
      paragraphs: [
        '駅の近くに小さくて古い本屋があります。わたしは毎週土曜日の午後にそこへ行きます。',
        'その本屋には日本の小説や料理の本がたくさんあります。店の人はとても親切で、いつもおもしろい本を教えてくれます。',
      ],
      keyVocab: [{ jp: '小説', reading: 'しょうせつ', en: 'novel' }],
      questions: [
        { promptJp: 'わたしはいつその本屋へ行きますか。', choices: ['毎日朝', '毎週土曜日の午後', '毎週日曜日の午前', '毎月一日'], answerIndex: 1, explanationEn: 'Teks menyebutkan "毎週土曜日の午後にそこへ行きます".' },
        { promptJp: 'この本屋について正しいものはどれですか。', choices: ['駅からとても遠い', '大きくて新しい店だ', '店の人が親切だ', '料理の本は売っていない'], answerIndex: 2, explanationEn: 'Teks menyatakan pemilik/staf toko sangat ramah ("店の人はとても親切で").' },
      ],
    },
    {
      id: 'set3-n5-rd-2',
      passageType: 'short',
      titleJp: 'あしたのピクニック',
      titleEn: 'Tomorrow’s Picnic',
      paragraphs: [
        'あしたは友だち五人で大きい公園へピクニックに行きます。午前十時に駅の東口で会います。',
        'わたしはおにぎりとたまごやきを作ります。りんさんは飲み物を持ってきます。雨が降ったら、わたしの家で昼ごはんを食べます。',
      ],
      keyVocab: [{ jp: '東口', reading: 'ひがしぐち', en: 'pintu timur' }],
      questions: [
        { promptJp: 'みんなはどこで会いますか。', choices: ['大きい公園の入口', '駅の東口', 'わたしの家', 'りんさんの家'], answerIndex: 1, explanationEn: 'Mereka berkumpul pukul 10 pagi di pintu timur stasiun (駅の東口).' },
        { promptJp: 'もし雨が降ったら、どうしますか。', choices: ['ピクニックをやめて帰る', '公園のレストランへ行く', 'わたしの家で昼ごはんを食べる', '来週の日曜日に行く'], answerIndex: 2, explanationEn: 'Jika hujan, mereka makan siang di rumah pembicara ("わたしの家で昼ごはんを食べます").' },
      ],
    },
    {
      id: 'set3-n5-rd-3',
      passageType: 'short',
      titleJp: 'いもうとのピアノ',
      titleEn: 'My Younger Sister’s Piano',
      paragraphs: [
        'わたしの妹は六さいからピアノをならっています。今も毎日学校から帰ってから一時間練習します。',
        '来週の日曜日、市民ホールでピアノの発表会があります。父と母とわたしで見に行くつもりです。',
      ],
      keyVocab: [{ jp: '発表会', reading: 'はっぴょうかい', en: 'resital/pertunjukan' }],
      questions: [
        { promptJp: '妹は毎日どのくらいピアノを練習しますか。', choices: ['三十分', '一時間', '二時間', '三時間'], answerIndex: 1, explanationEn: 'Setiap hari sepulang sekolah ia berlatih 1 jam (一時間).' },
        { promptJp: '来週の日曜日、発表会を見に行くのはだれですか。', choices: ['父と母だけ', 'わたしだけ', '父と母とわたし', '学校の先生と友だち'], answerIndex: 2, explanationEn: 'Ayah, ibu, dan pembicara berencana menonton bersama ("父と母とわたしで見に行くつもりです").' },
      ],
    },
    {
      id: 'set3-n5-rd-4',
      passageType: 'short',
      titleJp: 'メモ：たなかさんへ',
      titleEn: 'Memo to Tanaka-san',
      paragraphs: [
        'たなかさん、おはようございます。今朝九時に図書館へ本を返しに行きます。十時半には会社に戻ります。',
        'つくえの上に会議のコピーを置いておきました。十時の会議に持って行ってください。— さとう',
      ],
      keyVocab: [{ jp: '戻る', reading: 'もどる', en: 'kembali' }],
      questions: [
        { promptJp: 'さとうさんは今朝九時に何をしますか。', choices: ['十時の会議に出る', '図書館へ本を返しに行く', '会議のコピーをする', 'たなかさんと昼ごはんを食べる'], answerIndex: 1, explanationEn: 'Sato pergi mengembalikan buku ke perpustakaan pukul 09:00.' },
        { promptJp: '会議のコピーはどこにありますか。', choices: ['図書館の中', '会議室の中', 'つくえの上', 'さとうさんのかばんの中'], answerIndex: 2, explanationEn: 'Salinan rapat diletakkan di atas meja ("つくえの上に置いておきました").' },
      ],
    },
    {
      id: 'set3-n5-rd-5',
      passageType: 'short',
      titleJp: '冬の温泉旅行',
      titleEn: 'Winter Hot Spring Trip',
      paragraphs: [
        '先月の休みに、家族と電車で山の温泉へ行きました。外は雪が降っていてとても寒かったですが、温泉の中はあたたかくて気持ちよかったです。',
        '晩ごはんにはおいしいさかなや野菜をたくさん食べました。次の冬もまた行きたいです。',
      ],
      keyVocab: [{ jp: '温泉', reading: 'おんせん', en: 'pemandian air panas' }],
      questions: [
        { promptJp: 'どうやって温泉へ行きましたか。', choices: ['車で', 'バスで', '電車で', '飛行機で'], answerIndex: 2, explanationEn: 'Mereka pergi naik kereta ("家族と電車で山の温泉へ行きました").' },
        { promptJp: '温泉に行ったときの天気はどうでしたか。', choices: ['あたたかくて晴れていた', '雪が降っていて寒かった', '強い風が吹いていた', '雨が降っていた'], answerIndex: 1, explanationEn: 'Di luar turun salju dan sangat dingin ("外は雪が降っていてとても寒かった").' },
      ],
    },
    {
      id: 'set3-n5-rd-6',
      passageType: 'medium',
      titleJp: '日本語の勉強',
      titleEn: 'Studying Japanese',
      paragraphs: [
        'わたしは一年前に日本語の勉強を始めました。最初の三か月はひらがなとカタカナを覚えるのが大変でした。',
        'でも、今は短い新聞や日本のまんがを少し読むことができます。毎日寝る前に二十分くらい新しい言葉をノートに書いて覚えています。',
        '来年は日本の大学でデザインの勉強をしたいですから、これからももっとがんばります。',
      ],
      keyVocab: [{ jp: '覚える', reading: 'おぼえる', en: 'menghafal' }],
      questions: [
        { promptJp: 'わたしは毎日寝る前に何をしますか。', choices: ['日本の映画を見る', '新しい言葉をノートに書いて覚える', '友だちと電話で話す', 'デザインの絵をかく'], answerIndex: 1, explanationEn: 'Paragraf 2: setiap hari sebelum tidur ia menulis dan menghafal kosakata baru sekitar 20 menit.' },
        { promptJp: 'わたしの来年の目標は何ですか。', choices: ['日本語の先生になること', '日本の大学でデザインを勉強すること', '新聞社で働くこと', 'まんがを描くこと'], answerIndex: 1, explanationEn: 'Paragraf 3: tahun depan ingin belajar desain di universitas Jepang.' },
      ],
    },
    {
      id: 'set3-n5-rd-7',
      passageType: 'medium',
      titleJp: 'スーパーのアルバイト',
      titleEn: 'Part-Time Job at a Supermarket',
      paragraphs: [
        'わたしは先月から家の近くのスーパーでアルバイトをしています。仕事は火曜日と木曜日と土曜日の夕方五時から八時までです。',
        'はじめは野菜やくだものの値段を覚えるのが難しかったですが、店長がやさしく教えてくれたので、今はもう慣れました。',
        'アルバイトのお金で、来月お母さんに新しいとけいを買ってあげたいと思っています。',
      ],
      keyVocab: [{ jp: '慣れる', reading: 'なれる', en: 'terbiasa' }],
      questions: [
        { promptJp: 'アルバイトは一日に何時間ですか。', choices: ['二時間', '三時間', '四時間', '五時間'], answerIndex: 1, explanationEn: 'Dari pukul 17:00 hingga 20:00 = 3 jam (三時間).' },
        { promptJp: 'アルバイトのお金で何をするつもりですか。', choices: ['自分の自転車を買う', '旅行に行く', 'お母さんに新しいとけいを買う', 'パソコンを買う'], answerIndex: 2, explanationEn: 'Paragraf 3 menyebut ingin membelikan jam tangan baru untuk ibunya bulan depan.' },
      ],
    },
    {
      id: 'set3-n5-rd-8',
      passageType: 'short',
      titleJp: '新しいコーヒーショップ',
      titleEn: 'A New Coffee Shop',
      paragraphs: [
        '先週、大学の前におしゃれなコーヒーショップができました。中は静かで、大きいテーブルがたくさんありますから、本を読むのにとてもいいです。',
        'コーヒーは一杯三百五十円ですが、学生証を見せると五十円安くなります。',
      ],
      keyVocab: [{ jp: '学生証', reading: 'がくせいしょう', en: 'kartu mahasiswa' }],
      questions: [
        { promptJp: '学生証を見せると、コーヒーは一杯いくらになりますか。', choices: ['二百五十円', '三百円', '三百五十円', '四百円'], answerIndex: 1, explanationEn: '350 yen dikurangi diskon 50 yen = 300 yen (三百円).' },
        { promptJp: 'この店はどうして本を読むのにいいですか。', choices: ['二十四時間あいているから', '静かで大きいテーブルがたくさんあるから', '本を無料で借りられるから', '食べ物が全部安いから'], answerIndex: 1, explanationEn: 'Teks menyatakan tempatnya tenang dan memiliki banyak meja besar.' },
      ],
    },
    {
      id: 'set3-n5-rd-9',
      passageType: 'medium',
      titleJp: '日曜日の料理',
      titleEn: 'Sunday Cooking',
      paragraphs: [
        'わたしは料理を作るのが大好きです。平日は仕事がいそがしいですから、簡単なものしか作りませんが、日曜日は時間をかけていろいろな料理を作ります。',
        'きのうの日曜日は、朝からスーパーへ行って新しい魚と野菜を買いました。昼ごろに友だちが二人遊びに来たので、みんなで一緒に作って食べました。とても楽しかったです。',
      ],
      keyVocab: [{ jp: '時間をかける', reading: 'じかんをかける', en: 'meluangkan waktu' }],
      questions: [
        { promptJp: 'わたしはどうして平日は簡単な料理しか作りませんか。', choices: ['料理が嫌いだから', '仕事がいそがしいから', 'スーパーが休みだから', '台所が狭いから'], answerIndex: 1, explanationEn: 'Paragraf 1 menjelaskan karena hari kerja sibuk ("平日は仕事がいそがしいですから").' },
        { promptJp: 'きのうの日曜日、だれと料理を食べましたか。', choices: ['一人で', '家族と', '友だち二人と', '会社の人と'], answerIndex: 2, explanationEn: 'Dua orang teman datang berkunjung sekitar siang dan mereka memasak serta makan bersama.' },
      ],
    },
  ],
  N4: [
    {
      id: 'set3-n4-rd-1',
      passageType: 'medium',
      titleJp: '町の小さなパン教室',
      titleEn: 'A Small Local Bread-Making Class',
      paragraphs: [
        '先月から月に二回、近所のパン教室に通い始めました。ずっと自分で焼きたてのパンを作ってみたいと思っていたのですが、道具をそろえるのが大変そうで迷っていたのです。',
        'この教室では材料も道具もすべて用意してあるので、エプロンだけ持って行けば参加できます。最初は生地をこねるのに力が要って驚きましたが、オーブンからいいにおいがしてきたときは本当にうれしかったです。',
      ],
      keyVocab: [{ jp: '生地', reading: 'きじ', en: 'adonan' }],
      questions: [
        { promptJp: '筆者がこれまでパン作りを始められなかった理由は何ですか。', choices: ['近所に教室がなかったから', '道具をそろえるのが大変そうだったから', 'パンがあまり好きではなかったから', '参加費が高すぎたから'], answerIndex: 1, explanationEn: 'Paragraf 1: penulis ragu karena menyiapkan peralatan sendiri terlihat merepotkan.' },
        { promptJp: 'この教室に参加するとき、自分で持って行くものは何ですか。', choices: ['小麦粉とバター', 'オーブンとボウル', 'エプロンだけ', 'レシピの本と飲み物'], answerIndex: 2, explanationEn: 'Paragraf 2: bahan dan alat sudah disiapkan, peserta cukup membawa celemek (エプロンだけ).' },
      ],
    },
    {
      id: 'set3-n4-rd-2',
      passageType: 'medium',
      titleJp: '夜間の散歩で見つけたこと',
      titleEn: 'What I Discovered on Evening Walks',
      paragraphs: [
        'テレワークが増えてから一日中パソコンの前に座っていることが多くなり、肩こりがひどくなりました。そこで、先月から夕食のあとに三十分ほど近所を歩くことにしました。',
        '始めてみると、体が軽くなっただけでなく、昼間は気づかなかった静かな公園やきれいな星空に気づくようになり、気持ちまで前向きになりました。これからも無理をせず続けていくつもりです。',
      ],
      keyVocab: [{ jp: '肩こり', reading: 'かたこり', en: 'pegal bahu' }],
      questions: [
        { promptJp: '筆者が夕食後に散歩を始めたきっかけは何ですか。', choices: ['犬を飼い始めたから', 'テレワークが増えて肩こりがひどくなったから', '医者に毎日走るように言われたから', '夜に仕事へ行く必要があったから'], answerIndex: 1, explanationEn: 'Paragraf 1: kerja jarak jauh membuatnya duduk terus hingga bahunya kaku/pegal.' },
        { promptJp: '散歩を始めて良かったこととして書かれていないものはどれですか。', choices: ['体が軽くなった', '静かな公園や星空に気づいた', '気持ちが前向きになった', '会社の同僚と毎日会えるようになった'], answerIndex: 3, explanationEn: 'Tiga hal pertama disebut eksplisit; bertemu rekan kantor setiap hari tidak disebutkan.' },
      ],
    },
  ],
  N3: [
    {
      id: 'set3-n3-rd-1',
      passageType: 'long',
      titleJp: '「不便さ」が見直される理由',
      titleEn: 'Why "Inconvenience" Is Being Re-evaluated',
      paragraphs: [
        '現代の暮らしは、ボタン一つで買い物が済み、AIが好みの音楽や映画を選んでくれるほど便利になった。時間や手間を省く技術は確かにありがたいが、近年、あえて少し手間のかかる体験を求める人が増えているという。',
        'たとえば、豆を挽くところから始めるコーヒーや、現像するまで仕上がりがわからないフィルムカメラ、薪を割って火をおこすキャンプなどが人気を集めている。効率だけを考えれば遠回りに見えるこうした行為には、自分の手を使って結果を生み出す達成感や、待つ時間そのものを楽しむ余裕がある。',
        'すべてを自動化するのではなく、効率化すべき作業と、あえて手間を味わいたい時間とを選び分けることこそが、これからの豊かな暮らしの鍵になるのかもしれない。',
      ],
      keyVocab: [{ jp: '達成感', reading: 'たっせいかん', en: 'rasa pencapaian' }],
      questions: [
        { promptJp: '筆者は、あえて手間のかかる体験が人気を集める理由をどのように述べていますか。', choices: ['最新技術より費用が必ず安いから', '自分の手で生み出す達成感や待つ時間を楽しむ余裕があるから', 'デジタル機器が故障しやすくなったから', '周囲の人に自慢できるから'], answerIndex: 1, explanationEn: 'Paragraf 2 menyoroti rasa pencapaian dari tangan sendiri dan ruang menikmati waktu menunggu.' },
        { promptJp: '筆者が考える「これからの豊かな暮らしの鍵」とは何ですか。', choices: ['すべての家事や趣味を完全に自動化すること', '現代の便利な技術を一切使わないこと', '効率化すべき作業と手間を味わう時間を選び分けること', '毎日キャンプ場へ通うこと'], answerIndex: 2, explanationEn: 'Paragraf 3 menyimpulkan pentingnya memilah mana pekerjaan yang diefisienkan dan mana waktu yang dinikmati prosesnya.' },
      ],
    },
  ],
};
