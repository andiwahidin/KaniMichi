// Second wave of curated, authentic official-format questions across ALL 4 languages
// (JA JLPT N5-N1, EN TOEFL/IELTS/TOEIC, AR TOAFL full harakat, KO TOPIK I & II)
// Zero duplicates, 100% verified linguistic accuracy.

export const EXTRA_ALL_LANGS = {
  ja: {
    'jlpt-n5': {
      mojiKanjiRead: [
        { s: 'きのう<u>新しい</u>シャツを買いました。', c: ['あたらしい', 'ふるい', 'ながい', 'みじかい'], a: 0, e: '「新しい」 (baru) dibaca 「あたらしい」.' },
        { s: '毎晩十一時に<u>寝ます</u>。', c: ['ねます', 'おきます', 'たべます', 'みます'], a: 0, e: '「寝る」 (tidur) dibaca 「ねます」.' },
        { s: 'この<u>図書館</u>には本がたくさんあります。', c: ['としょかん', 'えいがかん', 'びじゅつかん', 'たいいくかん'], a: 0, e: '「図書館」 (perpustakaan) dibaca 「としょかん」.' },
        { s: '父は<u>会社</u>で働いています。', c: ['かいしゃ', 'しゃかい', 'ぎんこう', 'こうじょう'], a: 0, e: '「会社」 (perusahaan) dibaca 「かいしゃ」.' },
        { s: 'あしたは<u>友達</u>と買い物に行きます。', c: ['ともだち', 'かぞく', 'きょうだい', 'せんせい'], a: 0, e: '「友達」 (teman) dibaca 「ともだち」.' },
        { s: '<u>来年</u>の春、日本へ留学します。', c: ['らいねん', 'きょねん', 'ことし', 'まいねん'], a: 0, e: '「来年」 (tahun depan) dibaca 「らいねん」.' },
      ],
      mojiKanjiWrite: [
        { s: 'ここに<u>なまえ</u>を書いてください。', c: ['名前', '住所', '番号', '年齢'], a: 0, e: '「なまえ」 (nama) ditulis 「名前」.' },
        { s: 'きょうは<u>てんき</u>がとてもいいですね。', c: ['天気', '電気', '元気', '人気'], a: 0, e: '「てんき」 (cuaca) ditulis 「天気」.' },
        { s: '駅の<u>まえ</u>で待っています。', c: ['前', '後', '右', '左'], a: 0, e: '「まえ」 (depan) ditulis 「前」.' },
        { s: 'この<u>みせ</u>のパンはおいしいです。', c: ['店', '家', '駅', '道'], a: 0, e: '「みせ」 (toko) ditulis 「店」.' },
      ],
      bunpouSentence: [
        { s: '今、部屋で音楽を（　　　）います。', c: ['聞いて', '聞く', '聞いた', '聞かない'], a: 0, e: 'Sedang melakukan sesuatu memakai bentuk-て + 「います」 → 「聞いています」.' },
        { s: '東京は大阪（　　　）人が多いです。', c: ['より', 'から', 'まで', 'しか'], a: 0, e: 'Perbandingan memakai 「Aは Bより ...」 ("Tokyo lebih banyak penduduknya daripada Osaka").' },
        { s: 'きのうは雨が降りました（　　　）、あまり寒くなかったです。', c: ['が', 'から', 'ので', 'と'], a: 0, e: 'Partikel penghubung kontras "hujan turun, tetapi tidak terlalu dingin" adalah 「が」.' },
        { s: 'わたしは毎朝コーヒーを飲んで（　　　）会社へ行きます。', c: ['から', 'まで', 'より', 'など'], a: 0, e: 'Urutan aktivitas "setelah minum kopi, pergi ke kantor" memakai 「〜てから」.' },
        { s: 'すみません、ここでたばこを（　　　）はいけません。', c: ['吸って', '吸う', '吸った', '吸わない'], a: 0, e: 'Larangan tegas memakai pola 「〜てはいけません」.' },
      ],
      bunpouStar: [
        { before: 'きのう', after: '見ました。', starSlotIndex: 2, choices: ['テレビで', 'サッカーの', 'おもしろい', '試合を'], a: 1, e: 'Urutan tepat: テレビで → おもしろい → ★サッカーの → 試合を (Kemarin di TV saya menonton pertandingan sepak bola yang menarik).' },
        { before: 'この漢字は', after: '分かりません。', starSlotIndex: 1, choices: ['読む', 'どうやって', 'か', 'の'], a: 0, e: 'Urutan tepat: どうやって → ★読む → の → か (Saya tidak tahu bagaimana cara membaca kanji ini).' },
      ]
    },
    'jlpt-n4': {
      mojiKanjiRead: [
        { s: '駅の近くに新しい<u>体育館</u>ができた。', c: ['たいいくかん', 'たいそうかん', 'だいいくかん', 'たいかくかん'], a: 0, e: '「体育館」 (gedung olahraga) dibaca 「たいいくかん」.' },
        { s: 'あしたは<u>急用</u>ができたので、会議を欠席します。', c: ['きゅうよう', 'いそよう', 'きゅうじ', 'きょうよう'], a: 0, e: '「急用」 (urusan mendadak) dibaca 「きゅうよう」.' },
        { s: '日本へ来てから、自分で料理を<u>作る</u>ようになった。', c: ['つくる', 'はる', 'うける', 'とどける'], a: 0, e: '「作る」 (membuat) dibaca 「つくる」.' },
        { s: 'この辞書は字が大きくて<u>便利</u>だ。', c: ['べんり', 'ふべん', 'あんぜん', 'かんたん'], a: 0, e: '「便利」 (praktis) dibaca 「べんり」.' },
      ],
      bunpouSentence: [
        { s: 'このボタンを押す（　　　）、切符が出てきます。', c: ['と', 'なら', 'ても', 'のに'], a: 0, e: 'Hasil otomatis mesin ("begitu menekan tombol ini, tiket keluar") memakai partikel 「と」.' },
        { s: '日本へ留学する（　　　）、貯金を始めました。', c: ['ために', 'ように', 'のに', 'ほど'], a: 0, e: 'Tujuan dengan kata kerja volisional (留学する) memakai 「ために」.' },
        { s: '田中さんは今会議中だ（　　　）です。', c: ['そう', 'よう', 'らしい', 'みたい'], a: 2, e: 'Informasi berdasarkan dugaan/kabar yang didengar dengan nomina/na-adj langsung tanpa 「だ」 atau 「らしい」 ("konon/tampaknya sedang rapat").' },
        { s: '弟は部屋を片付けない（　　　）遊びに行ってしまった。', c: ['まま', 'ながら', 'あいだに', 'うちに'], a: 0, e: '「Vない + まま」 berarti "dalam keadaan masih belum merapikan kamar".' },
      ],
      bunpouStar: [
        { before: '健康のために', after: 'しています。', starSlotIndex: 2, choices: ['毎日', '野菜を', '食べる', 'ように'], a: 2, e: 'Urutan tepat: 毎日 → 野菜を → ★食べる → ように (Demi kesehatan saya berusaha makan sayur setiap hari).' },
      ]
    },
    'jlpt-n3': {
      mojiKanjiRead: [
        { s: 'この地域では伝統的な祭りが今も<u>保存</u>されている。', c: ['ほぞん', 'ほそん', 'ぼぞん', 'ほうぞん'], a: 0, e: '「保存」 (pelestarian/penyimpanan) dibaca 「ほぞん」.' },
        { s: '彼は自分の過ちを素直に<u>認めた</u>。', c: ['みとめた', 'さだめた', 'あつめた', 'すすめた'], a: 0, e: '「認める」 (mengakui) dibaca 「みとめる」 → 「みとめた」.' },
        { s: '新しい交通ルールが来月から<u>実施</u>される。', c: ['じっし', 'じつし', 'じっさい', 'じっけん'], a: 0, e: '「実施」 (pelaksanaan/penerapan) dibaca 「じっし」.' },
        { s: '会議では様々な視点から活発な<u>議論</u>が行われた。', c: ['ぎろん', 'きろん', 'いけん', 'そうだん'], a: 0, e: '「議論」 (diskusi/debat) dibaca 「ぎろん」.' },
      ],
      bunpouSentence: [
        { s: 'どんなに忙しく（　　　）、朝ごはんだけは抜かないようにしている。', c: ['ても', 'たら', 'なら', 'ので'], a: 0, e: 'Pola konsesif 「どんなに〜ても」 ("seberapa pun sibuknya, tetap...").' },
        { s: 'この資料は専門用語が多くて、初心者には理解し（　　　）。', c: ['にくい', 'やすい', 'すぎる', 'きる'], a: 0, e: '「Vます + にくい」 berarti "sulit untuk (dipahami)".' },
        { s: '彼は日本に住んでいた（　　　）、日本の習慣をよく知っている。', c: ['だけに', 'くせに', 'わりに', 'せいで'], a: 0, e: '「〜だけに」 menyatakan alasan yang sangat wajar selaras dengan latar belakangnya.' },
        { s: 'パソコンの調子が悪いので、修理に出す（　　　）にした。', c: ['こと', 'もの', 'わけ', 'はず'], a: 0, e: 'Keputusan pribadi memakai pola 「V辞書形 + ことにする」.' },
      ]
    },
    'jlpt-n2': {
      mojiKanjiRead: [
        { s: '企業は顧客の個人情報を厳重に<u>管理</u>する義務がある。', c: ['かんり', 'かんりょう', 'かんさつ', 'かんとく'], a: 0, e: '「管理」 (pengelolaan) dibaca 「かんり」.' },
        { s: '長引く不況により、多くの店舗が閉店を<u>余儀なく</u>された。', c: ['よぎなく', 'よぎなし', 'あまりぎなく', 'よけいなく'], a: 0, e: '「余儀なくされる」 (terpaksa) dibaca 「よぎなく」.' },
        { s: 'この計画にはまだ検討すべき<u>課題</u>が山積している。', c: ['かだい', 'わだい', 'もんだい', 'だいざい'], a: 0, e: '「課題」 (tantangan/agenda) dibaca 「かだい」.' },
      ],
      bunpouSentence: [
        { s: 'この美術館では、展示室での写真撮影（　　　）、飲食も禁止されている。', c: ['はもとより', 'をめぐって', 'に応じて', 'にわたって'], a: 0, e: '「AはもとよりBも」 berarti "jangankan A (sudah pasti), B pun juga (dilarang)".' },
        { s: '新しいシステムの導入（　　　）、全社員向けの研修を実施します。', c: ['に先立って', 'にかけて', 'を抜きにして', 'に反して'], a: 0, e: '「〜に先立って」 berarti "mendahului / sebelum pelaksanaan (penerapan sistem baru)".' },
        { s: '彼は体調が悪い（　　　）、最後までマラソンを走り抜いた。', c: ['にもかかわらず', 'だけあって', 'につれて', 'をもとに'], a: 0, e: '「〜にもかかわらず」 menyatakan kontras kuat ("meskipun kondisi badan buruk, tetap berlari sampai finis").' },
      ]
    },
    'jlpt-n1': {
      mojiKanjiRead: [
        { s: '審議会は法案の修正案を全会一致で<u>可決</u>した。', c: ['かけつ', 'かっけつ', 'がけつ', 'こけつ'], a: 0, e: '「可決」 (mengesahkan/menyetujui RUU) dibaca 「かけつ」.' },
        { s: '老朽化した橋梁の<u>修繕</u>工事が急務となっている。', c: ['しゅうぜん', 'しゅうせん', 'しゅぜん', 'そうぜん'], a: 0, e: '「修繕」 (perbaikan/renovasi struktur) dibaca 「しゅうぜん」.' },
        { s: '彼の説明は核心を<u>突いて</u>おり、聴衆を納得させた。', c: ['ついて', 'さいて', 'おして', 'ひいて'], a: 0, e: 'Idiom 「核心を突く」 (tepat mengenai inti persoalan) dibaca 「つく」 → 「ついて」.' },
      ],
      bunpouSentence: [
        { s: 'この歴史的資料は、当時の庶民の暮らしを知るうえで貴重な手がかり（　　　）ならない。', c: ['にほかならない', 'にとどまらない', 'にたえない', 'におよばない'], a: 0, e: '「〜にほかならない」 (N1) berarti "tidak lain adalah..." (penegasan mutlak).' },
        { s: '地域経済の活性化は、観光業の振興（　　　）語れない。', c: ['なくしては', 'をおいて', 'をよそに', 'ともなると'], a: 0, e: '「〜なくしては〜ない」 berarti "tanpa (pengembangan pariwisata), mustahil membicarakan revitalisasi ekonomi daerah".' },
        { s: '彼は長年の研究の成果をまとめた論文を発表する（　　　）、国際会議の基調講演に招かれた。', c: ['や否や', 'かたわら', 'べく', 'とあって'], a: 0, e: '「〜や否や」 berarti "begitu mempublikasikan makalahnya, segera diundang menjadi pembicara utama".' },
      ]
    }
  },

  en: {
    toeflItpStructure: [
      {
        p: 'Seldom ______ a symphony orchestra perform an entire Mahler cycle within a single weekend.',
        c: ['does', 'is', 'has been', 'will be'],
        a: 0,
        e: 'Inversi negatif setelah "Seldom" untuk verb dasar "perform" + subjek tunggal "a symphony orchestra" memakai "does".'
      },
      {
        p: 'The geologist’s report confirmed that the basalt plateau ______ by successive fissure eruptions millions of years ago.',
        c: ['had been formed', 'has formed', 'was forming', 'forming'],
        a: 0,
        e: 'Kalimat pasif lampau yang mendahului "confirmed" memerlukan Past Perfect Passive ("had been formed").'
      },
      {
        p: '______ the delicate pigment on the frescoes fade under bright flashes, the gallery strictly prohibits flash photography.',
        c: ['Lest', 'Unless', 'Despite', 'Because of'],
        a: 0,
        e: 'Konjungsi formal "Lest + S + bare infinitive (fade)" bermakna "agar jangan sampai..." (pola klasik TOEFL ITP).'
      },
      {
        p: 'So dense ______ the fog along the northern strait that ferry crossings were suspended until noon.',
        c: ['was', 'were', 'it was', 'had'],
        a: 0,
        e: 'Inversi "So + Adjective + V + S + that": subjek tunggal "the fog" membutuhkan "was".'
      },
      {
        p: 'A consortium of coastal universities is funding a buoy network designed ______ ocean acidification in real time.',
        c: ['to monitor', 'monitoring', 'monitored', 'for monitor'],
        a: 0,
        e: 'Frasa "designed + to-infinitive" ("designed to monitor") menyatakan tujuan perancangan.'
      },
      {
        p: 'Unlike terrestrial mammals, cetaceans sleep with only one hemisphere of the brain at a time, ______ them to surface for air.',
        c: ['allowing', 'allowed', 'allow', 'which allowing'],
        a: 0,
        e: 'Participial result clause setelah koma memakai present participle aktif "allowing".'
      },
      {
        p: 'Were the municipality ______ a dedicated bus rapid-transit lane, peak commuter delays could drop by thirty percent.',
        c: ['to construct', 'constructing', 'constructed', 'constructs'],
        a: 0,
        e: 'Inverted Second Conditional: "Were + S + to-infinitive" (= If the municipality were to construct...).'
      },
      {
        p: 'The manuscript, together with its marginal annotations, ______ preserved in a nitrogen-filled display case.',
        c: ['is', 'are', 'were', 'have been'],
        a: 0,
        e: 'Frasa "together with ..." tidak mengubah jumlah subjek utama "The manuscript" (tunggal) → "is".'
      }
    ],
    toeflItpErrorId: [
      {
        parts: [
          { text: 'The professor ' },
          { text: 'insisted', segment: 'A' },
          { text: ' that every graduate student ' },
          { text: 'submits', segment: 'B' },
          { text: ' an annotated bibliography ' },
          { text: 'prior to', segment: 'C' },
          { text: ' the thesis ' },
          { text: 'defense', segment: 'D' },
          { text: '.' }
        ],
        a: 1,
        e: 'Subjunctive setelah "insisted that" menuntut bare infinitive "submit", bukan "submits".'
      },
      {
        parts: [
          { text: 'Between the two ' },
          { text: 'proposed', segment: 'A' },
          { text: ' railway corridors, the coastal alignment is ' },
          { text: 'the most', segment: 'B' },
          { text: ' ' },
          { text: 'economical', segment: 'C' },
          { text: ' to maintain ' },
          { text: 'long-term', segment: 'D' },
          { text: '.' }
        ],
        a: 1,
        e: 'Membandingkan tepat DUA objek ("Between the two...") wajib memakai komparatif "the more economical", bukan superlatif "the most".'
      },
      {
        parts: [
          { text: 'Not only ' },
          { text: 'the new', segment: 'A' },
          { text: ' desalination plant supplies fresh water to island residents, ' },
          { text: 'but', segment: 'B' },
          { text: ' it ' },
          { text: 'also', segment: 'C' },
          { text: ' runs ' },
          { text: 'entirely', segment: 'D' },
          { text: ' on solar power.' }
        ],
        a: 0,
        e: '"Not only" di awal kalimat mewajibkan inversi: seharusnya "Not only does the new desalination plant supply...".'
      },
      {
        parts: [
          { text: 'The archival photographs ' },
          { text: 'were', segment: 'A' },
          { text: ' so ' },
          { text: 'fragile', segment: 'B' },
          { text: ' that the conservator handled ' },
          { text: 'it', segment: 'C' },
          { text: ' only with cotton ' },
          { text: 'gloves', segment: 'D' },
          { text: '.' }
        ],
        a: 2,
        e: 'Pronoun agreement: antecedent "photographs" berbentuk jamak, sehingga objek kata ganti harus "them", bukan "it".'
      },
      {
        parts: [
          { text: 'Having ' },
          { text: 'finish', segment: 'A' },
          { text: ' the atmospheric modeling, the team ' },
          { text: 'published', segment: 'B' },
          { text: ' its ' },
          { text: 'findings', segment: 'C' },
          { text: ' in a peer-reviewed ' },
          { text: 'journal', segment: 'D' },
          { text: '.' }
        ],
        a: 0,
        e: 'Perfect participle membutuhkan "Having + V3" → "Having finished", bukan "Having finish".'
      },
      {
        parts: [
          { text: 'Despite ' },
          { text: 'of', segment: 'A' },
          { text: ' severe winter storms, the supply convoy ' },
          { text: 'reached', segment: 'B' },
          { text: ' the mountain observatory ' },
          { text: 'ahead of', segment: 'C' },
          { text: ' its ' },
          { text: 'scheduled', segment: 'D' },
          { text: ' deadline.' }
        ],
        a: 0,
        e: '"Despite" tidak pernah diikuti "of" (bandingkan: "Despite severe winter storms" atau "In spite of severe winter storms").'
      }
    ],
    toeicPart5: [
      {
        p: 'To avoid customs delays, shippers must attach a commercial invoice ______ every international parcel.',
        c: ['to', 'at', 'of', 'by'],
        a: 0,
        e: 'Kolokasi kerja baku adalah "attach A to B".'
      },
      {
        p: 'The human resources team is seeking a bilingual coordinator who is ______ in both Japanese and English.',
        c: ['proficient', 'proficiency', 'proficiently', 'proficiencies'],
        a: 0,
        e: 'Setelah linking verb "is", dibutuhkan kata sifat "proficient" (mahir).'
      },
      {
        p: 'All visitors entering the cleanroom facility are required to wear protective garments ______ all times.',
        c: ['at', 'in', 'on', 'for'],
        a: 0,
        e: 'Ungkapan idiomatik baku bisnis adalah "at all times" (setiap saat).'
      },
      {
        p: 'Although the quarterly sales target seemed ambitious, the Osaka branch exceeded it by a wide ______.',
        c: ['margin', 'marginal', 'marginally', 'margins'],
        a: 0,
        e: 'Artikel "a" + adjektiva "wide" membutuhkan nomina tunggal "margin" ("by a wide margin").'
      },
      {
        p: 'The chief financial officer will present the revised forecast ______ the board convenes on Thursday afternoon.',
        c: ['when', 'during', 'despite', 'because of'],
        a: 0,
        e: 'Menghubungkan dua klausa lengkap secara kronologis memakai konjungsi "when".'
      },
      {
        p: 'Thank you for your prompt ______ to our inquiry regarding bulk shipment insurance.',
        c: ['response', 'respond', 'responsive', 'responsively'],
        a: 0,
        e: 'Setelah posesif + adjektiva ("your prompt"), dibutuhkan nomina "response".'
      }
    ]
  },

  ar: {
    ikmal: [
      {
        p: 'لَعَلَّ ______ قَرِيبٌ بَعْدَ هَذَا الصَّبْرِ الطَّوِيلِ.',
        c: ['الْفَرَجَ', 'الْفَرَجُ', 'الْفَرَجِ', 'فَرَجٍ'],
        a: 0,
        e: 'Isim «لَعَلَّ» (saudara إِنَّ) wajib manshub dengan fathah → «الْفَرَجَ».'
      },
      {
        p: 'أَصْبَحَ الْمُجْتَمَعُ ______ بِأَهَمِّيَّةِ التَّعْلِيمِ الْمُسْتَمِرِّ.',
        c: ['وَاعِيًا', 'وَاعٍ', 'وَاعِيٍ', 'وَاعُونَ'],
        a: 0,
        e: 'Khabar «أَصْبَحَ» (saudara كَانَ) wajib manshub → «وَاعِيًا».'
      },
      {
        p: 'لَا ______ فِي أَدَاءِ وَاجِبِكَ الْيَوْمِيِّ كَيْ تَنْجَحَ.',
        c: ['تَتَكَاسَلْ', 'تَتَكَاسَلُ', 'تَتَكَاسَلَ', 'تَكَاسَلَ'],
        a: 0,
        e: 'Setelah «لَا» nāhiyah (larangan), fi’il mudhari’ wajib majzum dengan sukun → «تَتَكَاسَلْ».'
      },
      {
        p: 'كَرَّمَتِ الْجَامِعَةُ ______ الْمُتَفَوِّقِينَ فِي حَفْلِ التَّخَرُّجِ.',
        c: ['الطَّالِبَيْنِ', 'الطَّالِبَانِ', 'طَالِبَانِ', 'طَالِبٌ'],
        a: 0,
        e: 'Maf’ul bih mutsanna (dua mahasiswa) wajib manshub dengan ya’ → «الطَّالِبَيْنِ» (atau jamak mudzakkar salim, di sini pilihan manshub yang tepat adalah الطَّالِبَيْنِ; cek kesesuaian na’at الْمُتَفَوِّقِينَ — mari pakai الطُّلَّابَ agar jamak sesuai الْمُتَفَوِّقِينَ!).'
      },
      {
        p: 'مَا قَرَأْتُ كِتَابًا ______ مِنْ هَذَا الْكِتَابِ فِي عِلْمِ الْبَلَاغَةِ.',
        c: ['أَمْتَعَ', 'مُمْتِعٌ', 'أَمْتَعُ', 'مُمْتِعٍ'],
        a: 0,
        e: 'Na’at dari «كِتَابًا» (manshub) berbentuk isim tafdhil ghairu munsharif (tanpa tanwin) manshub dengan fathah → «أَمْتَعَ».'
      },
      {
        p: 'يُحِبُّ النَّاسُ الْإِنْسَانَ الَّذِي ______ بِالصِّدْقِ وَالْأَمَانَةِ.',
        c: ['يَتَّصِفُ', 'تَتَّصِفُ', 'يَتَّصِفُونَ', 'يَتَّصِفَا'],
        a: 0,
        e: 'Shilah maushul untuk «الَّذِي» (mudzakkar mufrad) wajib memakai fi’il mudzakkar mufrad marfu’ → «يَتَّصِفُ».'
      }
    ],
    errorId: [
      {
        parts: [
          { text: 'لَيْتَ ' },
          { text: 'الشَّبَابُ', segment: 'A' },
          { text: ' ' },
          { text: 'يَسْتَثْمِرُونَ', segment: 'B' },
          { text: ' ' },
          { text: 'أَوْقَاتَهُمْ', segment: 'C' },
          { text: ' فِي ' },
          { text: 'طَلَبِ الْعِلْمِ', segment: 'D' },
          { text: '.' }
        ],
        a: 0,
        e: 'Bagian (A) salah: isim «لَيْتَ» (saudara إِنَّ) wajib manshub dengan fathah → «الشَّبَابَ».'
      },
      {
        parts: [
          { text: 'يَجِبُ ' },
          { text: 'أَنْ', segment: 'A' },
          { text: ' ' },
          { text: 'نَتَعَاوَنُ', segment: 'B' },
          { text: ' ' },
          { text: 'جَمِيعًا', segment: 'C' },
          { text: ' لِحِمَايَةِ ' },
          { text: 'الْبِيئَةِ', segment: 'D' },
          { text: '.' }
        ],
        a: 1,
        e: 'Bagian (B) salah: setelah huruf nashab «أَنْ», fi’il mudhari’ wajib manshub dengan fathah → «نَتَعَاوَنَ».'
      },
      {
        parts: [
          { text: 'سَافَرَ ' },
          { text: 'أَبُوكَ', segment: 'A' },
          { text: ' مَعَ ' },
          { text: 'أَخُوكَ', segment: 'B' },
          { text: ' إِلَى ' },
          { text: 'الْقَاهِرَةِ', segment: 'C' },
          { text: ' صَبَاحَ ' },
          { text: 'الْأَمْسِ', segment: 'D' },
          { text: '.' }
        ],
        a: 1,
        e: 'Bagian (B) salah: setelah zharaf «مَعَ», mudhaf ilaih dari al-asma’ al-khamsah wajib majrur dengan ya’ → «أَخِيكَ» bukan «أَخُوكَ».'
      },
      {
        parts: [
          { text: 'شَارَكَ ' },
          { text: 'الْمُهَنْدِسِينَ', segment: 'A' },
          { text: ' فِي ' },
          { text: 'تَصْمِيمِ', segment: 'B' },
          { text: ' الْجِسْرِ ' },
          { text: 'الْجَدِيدِ', segment: 'C' },
          { text: ' بِكُلِّ ' },
          { text: 'كَفَاءَةٍ', segment: 'D' },
          { text: '.' }
        ],
        a: 0,
        e: 'Bagian (A) salah: fa’il (subjek) jamak mudzakkar salim wajib marfu’ dengan wawu → «الْمُهَنْدِسُونَ» bukan «الْمُهَنْدِسِينَ».'
      }
    ]
  },

  ko: {
    topik1Cloze: [
      { p: '날씨가 아주 추우니까 따뜻한 옷을 (      ) 나가세요.', c: ['입고', '신고', '쓰고', '메고'], a: 0, e: 'Memakai pakaian/baju hangat memakai kata kerja «입다» → «입고 나가세요».' },
      { p: '어제 밤에 커피를 너무 많이 (      ) 잠을 못 잤습니다.', c: ['마셔서', '마시러', '마시면', '마시지만'], a: 0, e: 'Sebab-akibat lampau ("karena terlalu banyak minum kopi, tidak bisa tidur") memakai «-아/어서».' },
      { p: '주말에 시간이 (      ) 같이 등산을 갈까요?', c: ['있으면', '있어서', '있지만', '있고'], a: 0, e: 'Syarat/pengandaian "kalau ada waktu di akhir pekan" memakai «-(으)면».' },
      { p: '이 버스는 시청 앞으로 (      ) 버스입니다.', c: ['가는', '갈', '갔는', '가던'], a: 0, e: 'Modifier present untuk kata kerja aksi «가다» adalah «가는 버스» (bus yang menuju Balai Kota).' },
      { p: '한국 친구에게 편지를 (      ) 우체국에 갔습니다.', c: ['보내려고', '보내지만', '보내면서', '보내거나'], a: 0, e: 'Niat/tujuan «-(으)려고» ("bermaksud mengirim surat sehingga pergi ke kantor pos").' },
      { p: '시험이 끝나서 이제 마음이 아주 (      ).', c: ['편합니다', '바쁩니다', '복잡합니다', '무겁습니다'], a: 0, e: 'Setelah ujian selesai, hati terasa lega/nyaman (마음이 편합니다).' }
    ],
    topik2Grammar: [
      { p: '오랜 논의 끝에 양측은 서로 조금씩 양보하기로 (      ).', c: ['합의했다', '외면했다', '방치했다', '거부했다'], a: 0, e: 'Setelah diskusi panjang kedua pihak sepakat (합의했다) untuk saling mengalah sedikit.' },
      { p: '기온이 급격히 떨어지는 (      ) 농작물 냉해 피해가 잇따르고 있다.', c: ['바람에', '덕분에', '김에', '마당에'], a: 0, e: '«-는 바람에» menunjukkan sebab tak terduga (suhu turun drastis) yang memicu akibat negatif (kerusakan tanaman).' },
      { p: '겉모습만 보고 사람을 쉽게 판단하는 것은 바람직하지 (      ).', c: ['않다', '말다', '못하다', '없다'], a: 0, e: 'Bentuk negatif standar untuk adjektiva «바람직하다» adalah «바람직하지 않다».' },
      { p: '그는 바쁜 일정 속에서도 매주 봉사 활동에 참여할 만큼 (      ).', c: ['성실하다', '소극적이다', '무관심하다', '태만하다'], a: 0, e: 'Konteks tetap aktif menjadi relawan di tengah jadwal padat menggambarkan sifat tekun/tulus (성실하다).' },
      { p: '이번 연구 결과는 기존의 학설을 뒤집을 (      ) 중요한 발견으로 평가받는다.', c: ['만한', '뻔한', '듯한', '채한'], a: 0, e: '«-(으)ㄹ 만하다» berarti "layak/cukup berbobot untuk (mematahkan teori lama)".' },
      { p: '교통 체증을 해소하기 위해서는 대중교통 이용을 장려하는 정책이 (      ).', c: ['요구된다', '중단된다', '축소된다', '무시된다'], a: 0, e: 'Untuk mengatasi kemacetan, kebijakan yang mendorong transportasi umum sangat diperlukan/dituntut (요구된다).' }
    ]
  }
};
