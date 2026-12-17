import type { SkillTopicUnit } from '../../types/skillTopic';

export interface SkillTopicEnrichment {
  beginnerFoundation: NonNullable<SkillTopicUnit['concept']['beginnerFoundation']>;
  masteryLadder: NonNullable<SkillTopicUnit['concept']['masteryLadder']>;
  hotsBreakdown: NonNullable<SkillTopicUnit['tipsAndTraps']['hotsBreakdown']>;
}

export const TOPIC_ENRICHMENTS_JA_EN: Record<string, SkillTopicEnrichment> = {
  // ======================= JAPANESE (8 EXISTING TOPICS) =======================
  'ja-read-tanbun-main': {
    beginnerFoundation: {
      intuition:
        'Teks pendek (Tanbun) terlihat sulit bagi pemula karena kata sifat dan keterangan berkumpul di depan kata benda. Kunci dasarnya: selalu cari kalimat terakhir atau kalimat setelah 「しかし・ところが」, lalu baca dulu SUBJEK + EKOR KALIMAT!',
      analogy:
        'Seperti membuka kotak kado: kalimat-kalimat awal sering cuma kertas pembungkus (contoh atau latar belakang); isi hadiah sebenarnya (opini penulis) baru ditaruh di kalimat penutup!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Temukan partikel topik 「は」 dan akhiran kalimat 「〜たい / 〜べきだ / 〜と思う」 untuk tahu siapa dan apa keinginannya.',
        'Langkah 2 (Menengah): Tandai pembalik arah 「しかし・だが・でも」—informasi sebelum kata ini biasanya cuma pembanding.',
        'Langkah 3 (HOTS): Bandingkan opsi jawaban dengan memeriksa kata pembatas intensitas seperti 「わけではない」(bukan berarti 100%) atau 「〜とは限らない」(tidak selalu).',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menangkap alasan atau pesan utama dari teks pendek 3–4 kalimat (N5–N4).',
        sample: '明日は朝から会議があるので、今日は早めに寝ようと思います。',
        breakdown: 'Sebab: 「会議があるので」; Kesimpulan niat: 「早めに寝ようと思う」(mau tidur lebih awal).',
      },
      {
        level: 'Menengah',
        focus: 'Melacak konsesi 「確かに〜が、〜」(Memang benar..., tetapi...) pada N3.',
        sample: '新しい駅は確かに便利になった。しかし、昔の静かな町も少し恋しい。',
        breakdown: 'Sikap penulis tidak sekadar senang—penulis merindukan suasana kota lama meski stasiun baru memang praktis.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Membongkar negasi parsial & sindiran halus pada Tanbun N2–N1.',
        sample: 'お金があれば幸せになれるとは限らないと分かってはいるが、やはり不安はある。',
        breakdown: 'HOTS trap: Opsi sering menyebut "penulis menganggap uang sumber kebahagiaan" atau "uang sama sekali tak perlu"—padahal penulis mengakui uang belum tentu menjamin bahagia, NAMUN tetap merasa cemas soal uang.',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Pengulangan Kata yang Tepat Tapi Terbalik"',
        baitPattern: 'Teks: 「便利になった反面、人と話す機会が減った。」 Opsi A: 「便利になって人と話す機会が増えた。」',
        whyItTraps:
          'Opsi A memakai semua kata dari teks persis sama (便利・人と話す機会), hanya mengganti 1 kata di ekor (減った → 増えた).',
        counterStrategy:
          'Jangan pernah memilih opsi hanya karena kosakatanya mirip! Cek tanda arah + / - dan kata kerja terakhirnya.',
      },
    ],
  },

  'ja-read-joho-kensaku': {
    beginnerFoundation: {
      intuition:
        'Soal Jōhō Kensaku (Brosur & Jadwal) tidak meminta Anda membaca seluruh teks dari atas ke bawah! Anggap diri Anda mencari produk di toko online: langsung gunakan FILTER syarat milik tokoh di soal.',
      analogy:
        'Seperti memfilter tiket pesawat: jika si tokoh cuma bisa pergi hari Minggu dengan budget ¥3.000, langsung coret semua opsi Senin–Sabtu dan yang harganya di atas ¥3.000!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Baca PERTANYAAN dulu, tulis daftar syarat tokoh (hari, usia, status anggota, harga maksimal).',
        'Langkah 2 (Menengah): Scan tabel dari baris yang cocok, lalu JANGAN BERHENTI—langsung lompat ke catatan kaki bertanda ※ atau ＊ di bagian paling bawah!',
        'Langkah 3 (HOTS): Hitung ulang kombinasi diskon bersyarat (misal: "diskon pelajar 20%, TAPI tidak berlaku di hari libur nasional" atau "anak gratis hanya jika didampingi 1 dewasa penuh").',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Membaca jam buka, hari tutup (定休日), dan biaya dasar brosur N5–N4.',
        sample: '営業時間：10:00〜18:00（水曜定休）',
        breakdown: 'Jika tokoh mau datang hari Rabu (水曜日), tempat ini TUTUP (定休日).',
      },
      {
        level: 'Menengah',
        focus: 'Menggabungkan aturan catatan kaki ※ (syarat usia/kuota/reservasi wajib).',
        sample: '※前日までに電話での予約が必要です。当日の申し込みはできません。',
        breakdown: 'Walau jadwal cocok dan harga pas, jika tokoh datang langsung di hari H tanpa telepon H-1, ia tetap tidak bisa ikut!',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Kalkulasi syarat bertumpuk & pengecualian ganda (N2–N1).',
        sample: '会員割引と早期割引の併用はできません。また、8月13〜15日は特別料金となります。',
        breakdown: 'Jebakan HOTS: Peserta menghitung diskon ganda (会員 + 早期), melupakan larangan 「併用はできません」(tidak bisa digabung)!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan Catatan Kaki Berbintang ※ (併用不可 / 除く)',
        baitPattern: 'Tabel utama menulis "Diskon Member ¥500 OFF", lalu di paling bawah tertulis kecil: "※土日祝日は適用外".',
        whyItTraps:
          'Mata langsung berhenti setelah menemukan angka harga di kotak besar tanpa membaca catatan kaki bertanda ※.',
        counterStrategy:
          'Jadikan aturan mutlak: setiap soal tabel/brosur PASTI menyimpan 1 syarat penggugur atau pengubah harga di area ※ paling bawah!',
      },
    ],
  },

  'ja-list-kadai-pointo': {
    beginnerFoundation: {
      intuition:
        'Dalam Kadai Rikai (apa yang dilakukan duluan) & Pointo Rikai (alasan memilih), dua orang hampir selalu menyebutkan rencana A, lalu rencana B, lalu MENOLAK atau MENGUBAHnya di kalimat kedua. Yang harus dicatat hanyalah keputusan final yang bertahan!',
      analogy:
        'Jangan percaya "rencana pertama"! Dalam dialog JLPT, kalimat pertama hanyalah umpan masalah; tugas Anda menunggu kata "じゃあ、まず〜てから" (Kalau begitu, duluan... baru...).',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Fokus saat narator membacakan pertanyaan di awal—"女の人" (perempuan) atau "男の人" (pria) yang aksinya ditanyakan! Jangan tertukar orangnya!',
        'Langkah 2 (Menengah): Perhatikan kata urutan waktu: 「その前に」(sebelum itu), 「先に」(duluan), 「〜てから」(setelah melakukan..., baru...).',
        'Langkah 3 (HOTS): Bedakan tugas yang dikerjakan SENDIRI oleh tokoh target dengan tugas yang DILIMPAHKAN ke lawan bicara ("じゃあ、コピーは僕がやっておくよ" → pria yang fotokopi, BUKAN wanita!).',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Mengikuti revisi sederhana dan urutan dua tindakan (〜てから).',
        sample: 'ご飯を食べてから、薬を飲んでください。',
        breakdown: 'Urutan 1: makan (ご飯を食べる); Urutan 2: minum obat (薬を飲む).',
      },
      {
        level: 'Menengah',
        focus: 'Menangkap pembagian tugas (私が〜から、あなたは〜て).',
        sample: '男：予約の電話は僕がかけるよ。女：ありがとう。じゃあ私は地図を印刷しておくね。',
        breakdown: 'Jika soal bertanya 「女の人は何をしますか」, jawabannya mencetak peta (印刷), bukan menelepon reservasi!',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Pembatalan tugas lama & sisipan tugas darurat 「あ、その前に〜」.',
        sample: '男：資料を部長に渡して。女：はい、すぐ持って行きます。男：あ、その前に誤字がないかだけ見てくれる？',
        breakdown: 'Jebakan HOTS: Tugas awal memang "antar ke atasan", tapi 「あ、その前に」 menyisipkan "cek typo dulu" sebagai tindakan PERTAMA!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Tukar Peran Pembicara" & Tugas Sebelumnya',
        baitPattern: 'Perempuan menawarkan membantu A, lalu Pria berkata: "Aは僕がやるから、君はBをお願い".',
        whyItTraps:
          'Peserta mengingat kata kerja pertama yang diucapkan oleh si Perempuan (A) padahal tugas itu diambil alih oleh si Pria.',
        counterStrategy:
          'Tulis inisial M (男) dan W (女) di kertas buram, lalu ikat setiap kata kerja final ke pelakunya masing-masing!',
      },
    ],
  },

  'ja-list-sokuji-oto': {
    beginnerFoundation: {
      intuition:
        'Pada Sokuji Ōtō (Respons Cepat), audio selesai hanya dalam 5 detik! Anda tidak sedang mendengarkan cerita—Anda hanya menebak: kalimat pendek ini MAKSUDNYA APA (meminta tolong, menawarkan bantuan, mengeluh, atau menolak sopan)?',
      analogy:
        'Jika teman berkata「ちょっと暑くない？」(Agak panas ya?), respon wajarnya bukan menjawab kamus melainkan menyalakan AC atau membuka jendela（「エアコンをつけようか」)!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Kenali ujung kalimat pembuka: 「〜ましょうか」(boleh saya bantu?) vs 「〜ていただけませんか」(bisakah Anda menolong saya?).',
        'Langkah 2 (Menengah): Hafalkan respon penolakan sopan khas Jepang: 「あいにく…」「ちょっと都合が…」「せっかくですが…」.',
        'Langkah 3 (HOTS): Pada Sokuji Ōtō Keigo N2–N1, cek level kesopanan dan arah subjek—respon yang artinya benar secara logika sering dibuat SALAH karena memakai Kenjōgo untuk atasan atau membalas pujian dengan sombong!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Membedakan tawaran bantuan (〜ましょうか) vs permintaan (〜てください).',
        sample: 'A：荷物、持ちましょうか。 → B：ありがとうございます。助かります。',
        breakdown: 'Karena A menawarkan membawakan barang, B berterima kasih/menolak halus, bukan bilang「持ってくれてありがとう」sebelum dibantu atau mengaku dirinya atasan.',
      },
      {
        level: 'Menengah',
        focus: 'Respon empati terhadap keluhan atau kesalahan kecil.',
        sample: 'A：すみません、電車の遅延で少し遅れます。 → B：分かりました。気をつけて来てください。',
        breakdown: 'Respon alami memaklumi situasi dan mengingatkan keselamatan, bukan marah tidak logis atau salah arah.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Menjawab sindiran halus / izin sopan / Keigo berbalik arah (N2–N1).',
        sample: 'A：この企画書、よく書けてはいるんだけど、予算の根拠がちょっとね…。 → B：すみません、すぐに数字を見直します。',
        breakdown: '「〜がちょっとね…」 adalah kritik sopan agar B memperbaiki bagian dasar anggaran (`見直す`), bukan pujian tulus!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Tukar Arah Keigo" di Pilihan Jawaban',
        baitPattern: 'Atasan: 「資料、もう見た？」 Bawahan menjawab: Opsi 1「はい、もうご覧になりました」 vs Opsi 2「はい、先ほど拝見しました」.',
        whyItTraps:
          'Kedua opsi artinya "Ya, sudah lihat" sehingga peserta yang hanya mencerna makna tergelincir memilih Sonkeigo「ご覧になる」untuk dirinya sendiri!',
        counterStrategy:
          'Pada respon bawahan terhadap aksi dirinya sendiri, tolak semua Sonkeigo (`いらっしゃる・おっしゃる・ご覧になる`) dan pilih Kenjōgo (`参る・申す・拝見する`).',
      },
    ],
  },

  'ja-gram-star-kumitate': {
    beginnerFoundation: {
      intuition:
        'Soal Susun Bintang (★) bukan tebak-tebakan acak! Seperti merakit LEGO, Anda cukup menyambungkan 4 potongan menjadi pasangan kecil berdua-dua berdasarkan "lem partikel" (kata benda + の + kata benda, kata kerja + こと/もの, pola terbelah seperti 決して〜ない).',
      analogy:
        'Jika melihat baut `に` dan mur `よって`, atau pintu masuk `さえ` dan pintu keluar `ば`, kunci dulu pasangan LEGO-nya sebelum dimasukkan ke antara konteks kiri dan kanan kalimat!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Cek kata tepat SEBELUM kotak kosong pertama dan tepat SESUDAH kotak kosong ke-4 (jangkar luar).',
        'Langkah 2 (Menengah): Sambungkan minimal 2 potongan menjadi pasangan wajib (misal: `駅へ` + `行く` + `ために`, atau `漢字` + `を` + `覚える` + `こと`).',
        'Langkah 3 (HOTS): Jika ada pola tata bahasa terbelah dua seperti 「ばかりでなく〜も」, 「〜わけではない」, 「〜か〜ないかのうちに」, langsung pisahkan ke posisi awal dan akhir rangkaian!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menyambung partikel dasar ke kata benda/kerja (N + の + N, N + を + V).',
        sample: '友だち ＿＿ ＿＿ ★ ＿＿ 買いました。 [1. に　2. プレゼント　3. あげる　4. を]',
        breakdown: 'Pasangan: 友だち に あげる (memberi ke teman) + プレゼント を 買いました. Urutan: 1 → 3 → 2 → 4 (★ = 2).',
      },
      {
        level: 'Menengah',
        focus: 'Klausa modifier panjang di depan kata benda nominal (〜こと / 〜もの / 〜はず).',
        sample: '彼が ＿＿ ＿＿ ★ ＿＿ 思わなかった。 [1. 来る　2. と　3. とは　4. 本当に]',
        breakdown: '「本当に来る」menempel pada kutipan 「とは思わなかった」.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Pola majemuk N2–N1 yang terpisah (もし〜としたら, 〜どころか〜さえ, 〜ものを).',
        sample: '忙しい ＿＿ ＿＿ ★ ＿＿ 引き受けてしまった。 [1. にもかかわらず　2. の　3. 新しい仕事　4. を]',
        breakdown: 'Posisi 2(の) menjembatani kata sifat-い「忙しい」dengan「にもかかわらず」(meskipun sibuk), lalu 「新しい仕事 を」mengunci objek sebelum 「引き受けてしまった」!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Potongan Masuk Akal Kalau Ditukar Tapi Jangkar Luarnya Rusak"',
        baitPattern: 'Dua susunan tampak sama-sama benar secara internal, tetapi kata kerja terakhir di luar slot ke-4 menuntut partikel `に` atau `が`, bukan `を`.',
        whyItTraps:
          'Peserta asyik merakit 4 keping di dalam kotak sampai lupa membaca kata persis di sebelah kanan slot 4!',
        counterStrategy:
          'Setelah menyusun urutan 1-2-3-4, WAJIB baca utuh kalimat dari awal sampai titik terakhir untuk menguji sambungan slot 1 (kiri) dan slot 4 (kanan).',
      },
    ],
  },

  'ja-gram-nuance-particles': {
    beginnerFoundation: {
      intuition:
        'Banyak pola tata bahasa JLPT kalau diterjemahkan ke bahasa Indonesia artinya SAMA-SAMA "untuk", "karena", atau "meskipun" (contoh: ために vs ように, おかげで vs せいで). Rahasianya: penguji membedakan mereka berdasarkan KONTROL PELAKU dan RASA POSITIF/NEGATIF!',
      analogy:
        '「ために」seperti menyetir mobil (aksi yang BISA Anda kendalikan dengan sengaja: "demi lulus, saya belajar"); 「ように」seperti berharap cuaca cerah (kondisi potensial/tidak langsung dikontrol: "agar bisa berbahasa Jepang, saya berlatih")!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Cek nada hasil kalimat: apakah bersyukur/untung (おかげで) atau menyalahkan/rugi (せいで)?',
        'Langkah 2 (Menengah): Cek jenis kata kerja di depan pola tujuan: Kata kerja kemauan sadar (合格する・買う) → ために; Kata kerja potensial/keadaan/negatif (話せる・忘れない) → ように!',
        'Langkah 3 (HOTS): Bedakan nuansa penyesalan/keterkejutan di N3–N1: 「〜てばかりいる」(terus-terusan cuma melakukan itu dengan nada keluhan) vs 「〜がちだ」(cenderung sering terjadi sesuatu yang kurang baik).',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'は vs が serta に (lokasi diam / tujuan) vs で (lokasi aksi / alat).',
        sample: '図書館で本を借ります。 vs 図書館に本があります。',
        breakdown: 'Meminjam buku (aksi aktif) = で; Ada buku (eksistensi diam) = に.',
      },
      {
        level: 'Menengah',
        focus: 'ために (kehendak langsung) vs ように (kemampuan / agar tidak terjadi).',
        sample: '車を買うために貯金している。 vs 忘れないようにメモを取る。',
        breakdown: 'Membeli mobil bisa diputuskan langsung (ために); "tidak lupa" (忘れない) adalah kondisi/negatif (ように).',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Pola kontras N2–N1: にもかかわらず vs くせに vs ものの.',
        sample: '約束したくせに、彼は謝りもしなかった。',
        breakdown: '「くせに」menyimpan nada kesal/menyalahkan ke subjek (sama subjek di dua sisi); jangan pakai 「くせに」 untuk memuji atasan atau fakta ilmiah netral!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Arti Sama, Subjek/Kontrol Berbeda" (ために vs ように)',
        baitPattern: '早起き（する）＿＿ ために ／ ように、目覚ましを２つセットした。',
        whyItTraps:
          'Sekilas "bangun pagi" bisa dianggap kemauan sendiri. Namun saat diikuti 「〜られる」("agar BISA bangun pagi" = 早起きできるように), ia menjadi bentuk potensial → WAJIB ように!',
        counterStrategy:
          'Tandai ekor kata kerja tepat di depan kurung: jika berbentuk potensial (`〜える / 〜られる`), `なる`, `わかる`, atau negatif (`〜ない`), 99% jawabannya adalah `ように`!',
      },
    ],
  },

  'ja-vocab-kanji-context': {
    beginnerFoundation: {
      intuition:
        'Satu Kanji punya dua cara baca: KUN’YOMI (bacaan asli Jepang, biasa muncul saat berdiri sendiri + hiragana, contoh: 食べる = たべる) dan ON’YOMI (bacaan serapan Tionghoa, biasa muncul saat 2+ Kanji bergabung, contoh: 食事 = しょくじ).',
      analogy:
        'Anggap Kanji tunggal berteman hiragana (あたらしい・みる) sebagai "kata rumahan" (Kun’yomi), dan dua Kanji gandengan tangan (新聞・食事・安全) sebagai "istilah formal" (On’yomi)!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Cek apakah Kanji gandeng 2 huruf (biasanya On’yomi) atau sendirian bertempel akhiran hiragana (Kun’yomi).',
        'Langkah 2 (Menengah): Hafalkan aturan bunyi panjang (chouon: こう vs こ, きゅう vs きゅ) dan dakuten berpasangan karena soal JLPT suka memasang 4 opsi yang cuma beda 1 huruf 「う」atau titik 「゛」!',
        'Langkah 3 (HOTS): Untuk Kanji mirip bentuk (例: 待つ menunggu vs 持つ memegang; 貸す meminjamkan vs 借す/借りる meminjam), kenali komponen radikal kirinya (手/扌 = tangan → memegang!).',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Mengenali On’yomi vs Kun’yomi & bunyi panjang dasar N5–N4.',
        sample: '学校（がっこう）  |  病院（びょういん） vs 美容院（びよういん）',
        breakdown: 'Beda 1 huruf kecil「ょ」vs「よ」mengubah "rumah sakit" menjadi "salon kecantikan"!',
      },
      {
        level: 'Menengah',
        focus: 'Perubahan bunyi Sokuon (っ) dan Rendaku pada gabungan dua Kanji.',
        sample: '発表（はっぴょう） · 一冊（いっさつ） · 本棚（ほんだな）',
        breakdown: 'Gabungan 「はつ + ひょう」melebur menjadi 「はっぴょう」; 「たな」menjadi 「だな」.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Kata berhomofon beda Kanji (同音異義語) di konteks N2–N1.',
        sample: '問題が解決する vs 文章を解釈する vs 会議を解散する',
        breakdown: 'Semuanya diawali 「かい (解)」, tetapi pasangannya di kalimat menentukan Kanji dan arti presisinya!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan Bunyi Panjang (長音) & Pasangan Suku Kecil っ',
        baitPattern: 'Opsi: 1. りょこう　2. りょうこう　3. りょこ　4. りょうこ untuk Kanji 旅行.',
        whyItTraps:
          'Saat diucapkan cepat bunyi 「りょ」 dan 「りょう」 terasa samar di telinga, sehingga pemula sering menyelipkan 「う」 ekstra.',
        counterStrategy:
          'Ingat bunyi tunggal tiap Kanji: 旅 = りょ (pendek!), 行 = こう (panjang!) → りょこう. Belajar cara baca PER-KANJI membentengi Anda dari semua jebakan bunyi panjang!',
      },
    ],
  },

  'ja-studio-sakubun-kaiwa': {
    beginnerFoundation: {
      intuition:
        'Kesalahan terbesar pemula saat menulis Sakubun atau berbicara Kaiwa adalah mencampur bentuk polos (だ・する) dengan bentuk sopan (です・ます) di tengah paragraf, atau menyusun kalimat dengan urutan bahasa Indonesia lalu langsung memakaikan partikel.',
      analogy:
        'Anggap kerangka Sakubun seperti sandwich 3 lapis: Roti atas (Pendapat jelas saya: 「私は〜と思います」) → Isi daging (2 alasan dengan 「まず〜。次に〜。」) → Roti bawah (Kesimpulan tegas: 「以上の理由から〜」).',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Pilih SATU gaya bahasa sejak awal dan pertahankan 100% sampai titik terakhir (です・ます untuk tugas umum/Kaiwa sopan, atau だ・である untuk esai akademik murni).',
        'Langkah 2 (Menengah): Gunakan konjungsi jembatan antar-kalimat: まず (pertama), さらに / 次に (selanjutnya), しかし (namun), したがって / そのため (oleh karena itu).',
        'Langkah 3 (HOTS): Hindari kalimat pasif/terjemahan kaku dari Indonesia ("Saya sangat suka kopi karena itu membuat saya bangun") → ubah ke alur natural Jepang ("コーヒーを飲むと目が覚めるので、よく飲みます").',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menjaga konsistensi akhir kalimat です・ます tanpa typo partikel dasar.',
        sample: '私の趣味は読書です。週末によく図書館へ行って、歴史の本を読みます。',
        breakdown: 'Struktur S-P jelas, partikel lokasi aksi 「で/へ」 tepat, ekor konsisten です・ます.',
      },
      {
        level: 'Menengah',
        focus: 'Menyusun alasan berstruktur (理由は二つあります。一つ目は…二つ目は…).',
        sample: 'この案に賛成する理由は二つあります。まず、コストが安いことです。',
        breakdown: 'Pola nominalisasi 「〜ことです」 menjaga kalimat tetap rapi dan mudah dipahami penguji.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Menyisipkan konsesi & contoh autentik tanpa menyimpang dari rubrik topik.',
        sample: '確かにオンライン授業には通信の課題もあるが、地方の学生に機会を広げる点で意義は大きい。',
        breakdown: 'Mengakui sisi berlawanan secara dewasa dengan 「確かに〜が、〜点で意義は大きい」 menaikkan nilai kohesi argumen.',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Register Campur Aduk" & Nominalisasi Hilang',
        baitPattern: 'Menulis 「私の目標は日本へ行くです」 alih-alih 「日本へ行くことです」.',
        whyItTraps:
          'Dalam bahasa Indonesia "Tujuan saya adalah pergi", kata kerja langsung bisa menjadi predikat setelah "adalah". Dalam bahasa Jepang, kata kerja WAJIB dibendakan dengan 「こと」 sebelum 「です」!',
        counterStrategy:
          'Setiap menulis pola 「〜は + [Kata Kerja] + です」, wajib cek apakah sudah menyisipkan 「こと」 di depan 「です」!',
      },
    ],
  },

  // ======================= ENGLISH (10 EXISTING TOPICS) =======================
  'en-read-main-idea': {
    beginnerFoundation: {
      intuition:
        'Ide Pokok (Main Idea) BUKANlah kalimat paling menarik di teks—melainkan "payung besar" yang menaungi SEMUA paragraf, bukan cuma satu contoh di paragraf dua!',
      analogy:
        'Bayangkan sebuah baki berisi apel, jeruk, dan mangga. Jika ditanya topik baki itu, jawabannya harus "Buah-buahan Tropis & Segar" (Main Idea)—bukan "Apel" (terlalu sempit) dan bukan pula "Makanan di Dunia" (terlalu luas)!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Baca kalimat pertama dan kalimat terakhir di Paragraf 1, lalu kalimat pertama di tiap paragraf berikutnya.',
        'Langkah 2 (Menengah): Untuk Matching Headings IELTS, cocokkan kata benda abstrak payung di heading ("Reasons for...", "Economic impact of...") dengan pola isi paragraf (apakah berisi daftar penyebab, dampak, atau sejarah?).',
        'Langkah 3 (HOTS): Jika Paragraf 1 dibuka dengan mitos lama lalu disanggah kata "However" di kalimat ke-3, ide pokoknya PASTI berada SETELAH "However"!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Membedakan Main Idea vs Supporting Detail pada satu paragraf.',
        sample: 'Topic: Urban parks reduce heat. Detail: Central Park drops local air temperature by 2°C.',
        breakdown: 'Opsi yang menyebut suhu "2°C" di Central Park hanyalah detail pendukung, bukan ide pokok paragraf.',
      },
      {
        level: 'Menengah',
        focus: 'Primary Purpose & IELTS Matching Headings antar-paragraf.',
        sample: 'Para 2 lists 3 flaws in fossil fuel subsidies → Heading: "Drawbacks of current energy policy".',
        breakdown: 'Fokus pada fungsi paragraf ("Drawbacks" / "Origins" / "Proposed solution") alih-alih sekadar kata yang terulang.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Main Idea pada teks dengan "Pivot Tersembunyi" (Concession → Refutation).',
        sample: 'While early studies praised open offices, longitudinal evidence points to sharply lower productivity.',
        breakdown: 'Pengecoh menyalin "benefits of open offices", padahal tesis utama ada pada klausa kedua ("lower productivity").',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Too Narrow vs Too Broad" & Word-Matching Trap',
        baitPattern: 'Opsi memakai persis kata-kata kunci dari Paragraf 2, sedangkan opsi benar memakai sinonim payung yang lebih abstrak.',
        whyItTraps:
          'Mata otomatis merasa "aman" ketika melihat kata persis sama dari teks muncul di pilihan jawaban.',
        counterStrategy:
          'Uji setiap kandidat Main Idea: "Apakah Paragraf 1, 2, dan 3 SEMUANYA membahas hal ini?" Jika hanya muncul di Paragraf 2, coret sebagai Too Narrow!',
      },
    ],
  },

  'en-read-detail-tfng': {
    beginnerFoundation: {
      intuition:
        'Kunci terbesar IELTS Reading adalah membedakan FALSE vs NOT GIVEN. Aturannya sangat matematis: FALSE = teks secara tegas bilang SEBALIKNYA (A ≠ B); NOT GIVEN = teks TIDAK MEMBERI INFORMASI sama sekali tentang perbandingan/klaim tersebut!',
      analogy:
        'Jika teks berkata "Sekolah ini memiliki 30 guru", lalu soal menyatakan "Sekolah ini memiliki 50 guru" → FALSE (bertentangan!). Tapi jika soal menyatakan "Sekolah ini memiliki 30 guru yang semuanya bergelar S2" → NOT GIVEN (teks tidak menyinggung gelar S2 sama sekali!).',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Ambil kata jangkar unik di soal (nama orang, tahun, istilah khusus) dan pindai lokasinya di teks tanpa membaca ulang dari awal.',
        'Langkah 2 (Menengah): Pecah kalimat pernyataan soal menjadi 2 bagian: [Subjek/Kondisi] + [Klaim/Perbandingan/Sebab]. Verifikasi KEDUANYA di teks!',
        'Langkah 3 (HOTS): Waspadai kata perbandingan palsu ("more than", "cheaper than", "always", "solely") pada soal TFNG—jika teks menyebut dua benda tanpa membandingkannya, jawabannya hampir pasti NOT GIVEN!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Scanning angka, tanggal, dan fakta eksplisit dengan sinonim sederhana.',
        sample: 'Teks: "The bridge opened in May 1937."  |  Soal: "Construction finished in the late 1930s." → TRUE.',
        breakdown: 'May 1937 adalah parafrase tepat dari "late 1930s".',
      },
      {
        level: 'Menengah',
        focus: 'Membedakan FALSE (kontradiksi eksplisit) vs NOT GIVEN (informasi hilang).',
        sample: 'Teks: "Only volunteers under 25 joined the survey."  |  Soal: "Participants of all ages joined." → FALSE.',
        breakdown: '"Only under 25" bertentangan langsung dengan "all ages" → FALSE.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Perbandingan terselubung & intensitas kuantitas di IELTS Band 8+.',
        sample: 'Teks: "The museum displays Roman coins and Greek pottery."  |  Soal: "The museum has more Greek pottery than Roman coins." → NOT GIVEN.',
        breakdown: 'Kedua benda memang disebut di teks, tetapi jumlah perbandingan ("more ... than") tidak pernah dinyatakan!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Semua Kata Ada di Teks, Tapi Hubungannya Tidak Pernah Disebut"',
        baitPattern: 'Soal menggabungkan dua fakta benar dari teks memakai kata hubungan sebab-akibat ("because", "led to") atau perbandingan ("better than").',
        whyItTraps:
          'Pembaca melihat kata A benar dan kata B benar di teks, lalu mengasumsikan A menyebabkan B adalah TRUE.',
        counterStrategy:
          'Lingkari kata hubungan ("more than", "only", "because", "before") di soal TFNG—kata itulah yang paling sering menjadi kunci pembeda antara TRUE, FALSE, dan NOT GIVEN!',
      },
    ],
  },

  'en-read-inference-vocab': {
    beginnerFoundation: {
      intuition:
        'Soal Inference BUKAN tebak-tebakan liar! Di TOEFL & IELTS, jawaban Inference yang benar adalah hal yang "99% PASTI BENAR secara logika" berdasarkan petunjuk tertulis di teks (seperti 2 + ? = 5, maka ? pasti 3).',
      analogy:
        'Jika teks berkata "Hingga tahun 1990 tidak ada mobil listrik di jalan raya kota ini", maka kita BISA menyimpulkan secara sah: "Pada tahun 1985 warga kota belum melihat mobil listrik di jalan raya." Itu bukan khayalan, melainkan deduksi pasti!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Untuk Vocab in Context, tutup kata sulitnya dengan tangan Anda, baca kalimatnya sebagai lubang kosong `_____`, lalu tebak kata sederhana apa yang cocok sebelum melihat pilihan!',
        'Langkah 2 (Menengah): Gunakan tanda baca penjelas (`—`, `, or ...`, `such as`, `unlike`) yang sering langsung membocorkan definisi kata asing di sebelahnya.',
        'Langkah 3 (HOTS): Untuk soal Inference, coret opsi yang memakai kata ekstrem ("all", "always", "impossible") atau menyisipkan fakta dunia nyata di luar teks.',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menebak makna kata lewat antonim kontras ("Unlike fragile X, Y is remarkably resilient").',
        sample: 'Unlike the ephemeral trends of pop fashion, classical architecture endures for centuries.',
        breakdown: 'Tanda kontras "Unlike" + "endures for centuries" membuktikan "ephemeral" berarti berumur pendek / sementara.',
      },
      {
        level: 'Menengah',
        focus: 'Melacak rujukan pronomina ("which", "they", "the former / the latter") lintas klausa panjang.',
        sample: 'Scientists tested two alloys; the latter withstood heat twice as well as the former.',
        breakdown: '"the latter" selalu merujuk item KEDUA yang disebut; "the former" merujuk item PERTAMA.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Membedakan Logical Inference vs Extrapolation (loncatan asumsi terlalu jauh).',
        sample: 'Teks: "Funding shifted from basic physics to applied medicine." → Valid Inference: Basic physics received a smaller share than before.',
        breakdown: 'Pengecoh HOTS: "Basic physics is no longer important to society" (lompatan asumsi berlebihan!).',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Arti Kamus Lain yang Salah Konteks"',
        baitPattern: 'Kata yang diuji adalah kata familiar dengan banyak arti (contoh: "harbor", "arrest", "execute", "sound") lalu opsi A memasang arti paling populer.',
        whyItTraps:
          'Otak langsung mengklik arti pertama yang diingat ("harbor" = pelabuhan), lupa mengecek kalimatnya ("She harbored doubts about the plan" = menyimpan/memendam keraguan!).',
        counterStrategy:
          'Uji setiap pilihan jawaban dengan cara MEMASUKKANNYA langsung ke posisi kata tersebut dalam kalimat teks!',
      },
    ],
  },

  'en-list-short-distractors': {
    beginnerFoundation: {
      intuition:
        'Dalam dialog pendek TOEFL ITP Part A & TOEIC Part 2, pembicara kedua HAMPIR SELALU menjawab tidak secara langsung ("Ya/Tidak"), melainkan pakai parafrase sinonim, idiom, atau koreksi diri ("Actually, wait...").',
      analogy:
        'Kalau teman bertanya "Mau ikut makan siang?" dan Anda menjawab "Kulkas di kantor lagi penuh kerjaan nih—tumpukan laporanku masih setinggi gunung!", artinya bukan soal kulkas, melainkan "Saya tidak bisa ikut karena sibuk!"',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Fokus 70% perhatian ke PEMBICARA KEDUA (atau kalimat koreksi paling akhir di TOEIC).',
        'Langkah 2 (Menengah): Terapkan aturan anti-jebakan bunyi mirip: jika telinga mendengar kata "apartment", curigai opsi tertulis yang memakai kata mirip bunyi seperti "department"!',
        'Langkah 3 (HOTS): Kenali struktur terbalik khas Part A: Negative Comparative ("Couldn’t be better!" = Terbaik!) dan Unreal Conditional ("Had I known..." = Ternyata saya TIDAK tahu!).',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Mengenali sinonim parafrase langsung pada respon singkat.',
        sample: 'Man: Did you get the flight ticket?  Woman: They were completely sold out.',
        breakdown: '"sold out" = no tickets left / could not buy a ticket.',
      },
      {
        level: 'Menengah',
        focus: 'Menangkap perubahan sikap & kesepakatan ulang (Self-Correction).',
        sample: 'Wait, let’s move the workshop from Tuesday to Thursday afternoon instead.',
        breakdown: 'Abaikan Selasa—jadwal finalnya adalah Kamis sore.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Memahami Negative Expressions, Double Negatives & Wishes/Conditionals.',
        sample: 'Woman: If only I had checked the attachment before hitting send!',
        breakdown: 'Pola "If only + Past Perfect" menyiratkan fakta nyata sebaliknya: dia lupa mengecek lampiran sebelum mengirim.',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Sound-Alike & Repeated Word Trap"',
        baitPattern: 'Audio: "Mark turned down the promotion." Opsi jebakan: "Mark walked down the stairs to the promotion office."',
        whyItTraps:
          'Dalam stres ujian listening, otak memilih kata yang terdengar sama persis di rekaman ("down", "promotion").',
        counterStrategy:
          'Pada TOEFL ITP Part A & TOEIC Part 2, pilihan yang mengulang kata persis atau bunyi nyaris sama dari audio adalah PENGECUH 85% waktu—pilihlah opsi yang memparafrasekan maknanya!',
      },
    ],
  },

  'en-list-lectures-notes': {
    beginnerFoundation: {
      intuition:
        'Kuliah berdurasi 3–5 menit tidak mungkin diingat semua kata per kata! Anggap diri Anda menyimak video tutorial dengan penanda bab otomatis: begitu dosen mengucapkan "First...", "However...", "Notice that...", atau "For example...", di situlah soal ujian akan bertanya!',
      analogy:
        'Seperti GPS perjalanan: "First of all" = belokan 1; "To illustrate" = contoh di samping jalan; "The turning point was..." = persimpangan utama!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Catat topik utama di 20 detik pertama saat dosen berkata "Today we’re going to examine...".',
        'Langkah 2 (Menengah): Buat catatan singkat 2 kolom saat ada perbandingan dua teori/hewan/metode (Teori A vs Teori B).',
        'Langkah 3 (HOTS): Jika seorang mahasiswa menyela bertanya di tengah kuliah ("Wait, wouldn’t that mean...?"), soal PASTI keluar dari dialog pendek tersebut—catat reaksi dosen ("Good catch, actually..." vs "Not quite...")!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Mengikuti urutan proses atau daftar sebab-akibat dengan kata penanda.',
        sample: 'First, water evaporates; next, vapor cools; finally, droplets condense.',
        breakdown: 'Urutan proses menjadi bahan langsung soal ordering atau detail.',
      },
      {
        level: 'Menengah',
        focus: 'Mengidentifikasi fungsi contoh konkret (For instance / Consider the case of...).',
        sample: 'Camouflage isn’t always visual; take the tiger moth, which jams bat sonar with clicks.',
        breakdown: 'Soal menanyakan: Mengapa dosen membahas ngengat macan (tiger moth)? Untuk mencontohkan kamuflase suara (non-visual).',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Melacak sikap dosen terhadap teori lama vs bukti penelitian baru.',
        sample: 'For decades, geologists assumed craters came from volcanoes—until shocked quartz proved meteorite impacts.',
        breakdown: 'Pengecoh menyamakan anggapan lama ("volcanoes") dengan kesimpulan dosen, padahal dosen mendukung "meteorite impacts".',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Replay Question & Digression" (Kalimat Pengalihan Kuliah)',
        baitPattern: 'Dosen sempat membahas topik sampingan sebentar lalu berkata "Anyway, getting back to the main mechanism...".',
        whyItTraps:
          'Soal menanyakan fungsi pernyataan dosen ("Why does the professor mention X?") atau detail inti setelah pengalihan.',
        counterStrategy:
          'Bedakan "digression" (basa-basi/contoh sampingan sebelum "Anyway, back to...") dengan argumen inti mata kuliah.',
      },
    ],
  },

  'en-gram-clause-sv': {
    beginnerFoundation: {
      intuition:
        'Aturan no.1 bahasa Inggris baku: setiap kalimat lengkap WAJIB punya minimal 1 Subjek dan 1 Kata Kerja utama (Finite Verb). Dalam soal TOEFL, subjek dan kata kerjanya sering sengaja dipisahkan sangat jauh oleh frasa "penipu" berawalan `of / in / with / along with`!',
      analogy:
        'Bayangkan Subjek sebagai raja dan Kata Kerja sebagai ratu yang dipisahkan pagar pembatas berbunyi `of / in / with`. Berapa pun banyaknya "pengawal jamak" di dalam pagar (`The box of chocolates, candles, and flowers`), rajanya tetap SATU (`The box`), maka kata kerjanya tetap tunggal (`is`, bukan `are`)!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Coret seluruh frasa preposisi (`in the room`, `of the students`, `with her friends`) sebelum menentukan subjek itu tunggal atau jamak.',
        'Langkah 2 (Menengah): Kenali Appositive (`[Subjek], [penjelas diapit dua koma], [Kata Kerja]`). Frasa di dalam dua koma BUKAN subjek dan tidak memengaruhi kata kerja!',
        'Langkah 3 (HOTS): Bedakan V-ing/V3 murni (Participle yang butuh kata kerja utama lagi!) dengan Verb lengkap (`is writing` / `was written`). Kalimat seperti "The report written by analysts ___ ready" belum punya kata kerja utama!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Subject-Verb Agreement dasar setelah frasa `of / in / along with`.',
        sample: 'The collection of ancient manuscripts IS (bukan are) preserved in Cairo.',
        breakdown: 'Inti subjeknya "The collection" (tunggal), bukan "manuscripts".',
      },
      {
        level: 'Menengah',
        focus: 'Mengidentifikasi Appositive vs Relative Clause agar tidak terjadi Double Verb.',
        sample: 'Dr. Tanaka, a pioneer in robotics, received (bukan he received) the prize.',
        breakdown: 'Sudah ada subjek "Dr. Tanaka", jadi menambah "he" menjadi salah (double subject).',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Subjek klausa benda (`What + S + V`, `The number of` vs `A number of`, `Each/Every`).',
        sample: 'The number of applicants HAS doubled, whereas a number of grants REMAIN open.',
        breakdown: '"The number of + plural" = jumlahnya (TUNGGAL → has); "A number of + plural" = sejumlah/banyak (JAMAK → remain)!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Verb-3 yang Dikira Verb-2" (Reduced Passive Clause Trap)',
        baitPattern: 'The artifacts ______ at the site date back to 1200 BCE. [were found / found / finding / were finding]',
        whyItTraps:
          'Banyak peserta langsung memilih "were found" karena merasa kalimat berbentuk pasif, tidak melihat bahwa sudah ada kata kerja utama "date back" di bagian kanan!',
        counterStrategy:
          'Hitung jumlah kata kerja berwaktu (Finite Verb) vs jumlah konjungsi! Rumus wajib: Jumlah Konjungsi = (Jumlah Finite Verb) - 1. Jika tidak ada `which/that`, di slot kosong cuma boleh diisi Participle (`found`), bukan `were found`!',
      },
    ],
  },

  'en-gram-error-parallel': {
    beginnerFoundation: {
      intuition:
        'Struktur Paralel berarti benda yang disambungkan oleh kata `and / or / but / both...and / not only...but also` harus punya "seragam" bentuk kata yang SAMA! Jangan mencampur kata benda dengan kata kerja V-ing atau "to V" sesukanya.',
      analogy:
        'Seperti kereta api yang menarik gerbong barang sejenis: kalau gerbong pertama berjenis [V-ing], gerbong kedua [V-ing], maka gerbong ketiga setelah "and" WAJIB [V-ing] juga—bukan tiba-tiba menjadi kata benda atau "to + V1"!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Begitu melihat kata `and`, `or`, `but`, atau koma berderet di soal Error-ID, cek langsung bentuk kata sebelum dan sesudahnya apakah seragam.',
        'Langkah 2 (Menengah): Periksa pasangan Word Form di Error-ID TOEFL ITP: apakah posisi sebelum Kata Benda sudah memakai Kata Sifat (`economic policy`, bukan `economically policy`) dan posisi penjelas Kata Kerja sudah memakai Adverb (`-ly`)?',
        'Langkah 3 (HOTS): Cek perbandingan logis ("apples to apples"): "The climate of Seattle is milder than OF Portland (bukan than Portland)"—tidak boleh membandingkan "iklim" dengan "kota"!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Kesetaraan daftar 3 item (`reading, writing, and speaking`).',
        sample: 'She enjoys hiking, swimming, and cycling (bukan to cycle).',
        breakdown: 'Ketiga elemen harus sama-sama gerund (V-ing).',
      },
      {
        level: 'Menengah',
        focus: 'Word Forms & Correlative Conjunctions (`both A and B`, `either A or B`, `not only A but also B`).',
        sample: 'The device is neither affordable nor durable (Adjective + Adjective).',
        breakdown: 'Kata tepat setelah `neither` dan `nor` harus berkelas kata sama.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Parallelism lintas klausa & Illicit Comparison ("that of / those of").',
        sample: 'The density of mercury is far greater than that of water (bukan than water).',
        breakdown: 'Kata `that of` menggantikan "the density of" agar perbandingan tetap setara antara massa jenis vs massa jenis.',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Word Family Mirip" & "Comparison Mismatch"',
        baitPattern: 'The annual output of solar panels in Europe now exceeds (A) the wind turbines (B) installed in Asia (C) last decade (D).',
        whyItTraps:
          'Bunyinya mengalir lancar saat dibaca cepat, tetapi secara logika membandingkan "output (hasil produksi)" dengan "wind turbines (benda turbinnya)"—harus "that of wind turbines"!',
        counterStrategy:
          'Saat melihat kata perbandingan (`more than`, `similar to`, `exceeds`, `unlike`), cocokkan tepat benda di kiri dan kanan pembanding apakah satu kategori logis!',
      },
    ],
  },

  'en-vocab-collocation-register': {
    beginnerFoundation: {
      intuition:
        'Bahasa Inggris tidak sekadar menggabungkan kata yang artinya benar di kamus, tetapi memilih pasangan kata yang "berjodoh alami" (Collocation). Kita bilang "heavy rain" (bukan "strong rain"), "make a decision" (bukan "do a decision"), dan "conduct research" (bukan "make research").',
      analogy:
        'Seperti pakaian seragam: "fast" dan "quick" sama-sama berarti cepat di kamus, tetapi di dunia bisnis-akademik pasangannya tetap: "fast food" & "quick glance", "do homework" & "make progress"!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Kelompokkan kata kerja umum yang sering tertukar (`make` = menciptakan/keputusan/kemajuan vs `do` = aktivitas/riset/tugas).',
        'Langkah 2 (Menengah): Hafalkan prefiks Latin/Yunani pembuka makna kata sulit (`un-/in-/im-` = tidak, `mis-` = salah, `re-` = ulang, `pre-` = sebelum, `counter-` = berlawanan).',
        'Langkah 3 (HOTS): Bedakan register formal akademik (IELTS Writing/Reading: "mitigate", "facilitate", "substantial") dari ekspresi santai percakapan ("fix", "help", "a lot of")!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Pasangan kata kerja umum bisnis/studi (make/do/take/pay).',
        sample: 'pay attention to · make an effort · do a favor · take responsibility',
        breakdown: 'Kesalahan memilih `give attention` atau `make a research` langsung menjadi sasaran soal TOEIC.',
      },
      {
        level: 'Menengah',
        focus: 'Word Families (Noun / Verb / Adjective / Adverb) & Collocations IELTS.',
        sample: 'pose a threat · bridge the gap · allocate resources · address an issue',
        breakdown: 'Memahami pasangan Verb + Noun formal membuat kalimat esai dan parafrase Reading jauh lebih presisi.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Register Precision & Subtle Connotation (frugality vs stinginess, assertive vs aggressive).',
        sample: 'The policy will alleviate (meredam) poverty, whereas critics warn it could exacerbate (memperburuk) inflation.',
        breakdown: 'Membedakan konotasi positif/negatif kata akademik C1 sangat menentukan saat menjawab soal parafrase Reading.',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Sinonim Benar Maknanya, Salah Pasangan Preposisinya"',
        baitPattern: 'The committee decided to ______ the new guidelines next quarter. [A. adhere / B. comply / C. implement / D. abide]',
        whyItTraps:
          'Semuanya berkaitan dengan mematuhi/menjalankan aturan! Tetapi tanpa preposisi `to` (adhere to), `with` (comply with), atau `by` (abide by), hanya kata kerja transitif `implement` yang bisa langsung mengambil objek `the new guidelines`!',
        counterStrategy:
          'Cek apakah ada preposisi tepat sesudah titik-titik! Jika tidak ada preposisi, pilih kata kerja transitif murni.',
      },
    ],
  },

  'en-studio-essay-task2': {
    beginnerFoundation: {
      intuition:
        'Esai IELTS Task 2 / TOEFL Writing dinilai BUKAN dari seberapa panjang kata-kata rumit yang dipaksakan, melainkan kejelasan posisi Anda (Thesis Statement) dan satu paragraf untuk SATU ide pokok yang dikembangkan tuntas (PEEL: Point – Explain – Example – Link)!',
      analogy:
        'Jangan menumpuk 5 alasan dangkal seperti daftar belanja! Lebih baik sajikan 2 alasan matang dengan alur "Sebab → Akibat → Contoh nyata", sama seperti menyajikan 2 hidangan utama yang dimasak sempurna.',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Pastikan Paragraf Pembuka (Introduction) punya 2 hal wajib: Parafrase soal + Jawaban tegas Anda (Thesis Statement).',
        'Langkah 2 (Menengah): Bangun tiap Body Paragraph dengan pola PEEL: Kalimat Topik → Penjelasan Logis ("This is because...") → Contoh Konkret ("For example...") → Penaut kembali ke pertanyaan.',
        'Langkah 3 (HOTS): Untuk membidik Band 7.5–8.5, masukkan "Concession & Rebuttal" singkat ("Admittedly, X brings short-term savings; nevertheless, its long-term social cost outweighs...") agar argumen tampak kritis dan seimbang!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Struktur 4 paragraf bersih (Intro – Body 1 – Body 2 – Conclusion) dengan kalimat bebas salah grammar.',
        sample: 'In conclusion, although online learning saves travel time, face-to-face classrooms remain essential.',
        breakdown: 'Menjawab langsung seluruh bagian prompt tanpa ide baru mendadak di kesimpulan.',
      },
      {
        level: 'Menengah',
        focus: 'Pengembangan ide PEEL tanpa klaim melompat (Coherence & Cohesion).',
        sample: 'Public transit subsidies cut emissions because fewer residents commute by car, as seen in Vienna’s €365 annual pass.',
        breakdown: 'Setiap klaim langsung diikuti mekanisme ("because...") dan bukti ilustratif.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Complex Grammar Variety (Inversion, Participle Clauses, Cleft Sentences, Academic Hedging).',
        sample: 'Had municipalities invested in rail lines earlier, suburban congestion would not have reached today’s acute levels.',
        breakdown: 'Variasi struktur inversi & hedging ("would not have", "tends to") secara alami mendongkrak skor Grammatical Range Band 8+.',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Menjawab Setengah Prompt" (Task Response Drop ke Band 5/6)',
        baitPattern: 'Prompt: "Discuss BOTH views and give YOUR OWN opinion." Peserta membahas kedua sisi panjang lebar tapi lupa menulis opininya sendiri secara eksplisit!',
        whyItTraps:
          'Dalam tekanan waktu 40 menit, peserta mengira memihak secara implisit di kesimpulan sudah cukup.',
        counterStrategy:
          'Pecah prompt menjadi daftar centang wajib SEBELUM menulis (misal: [√] Side A, [√] Side B, [√] My explicit opinion di Intro & Conclusion).',
      },
    ],
  },

  'en-studio-speaking-fluency': {
    beginnerFoundation: {
      intuition:
        'Penguji Speaking IELTS/TOEFL TIDAK mencari aksen Amerika atau Inggris murni! Yang dinilai adalah kelancaran mengalirkan ide tanpa diam terlalu lama (`Fluency`), kosakata alami (`Lexical Resource`), dan struktur jawaban yang langsung terorganisir (rumus A-R-E-E).',
      analogy:
        'Saat ditanya "Do you enjoy reading?", jangan menjawab 1 kalimat ("Yes, I read books at night.") lalu hening! Terapkan pola A-R-E-E: Answer (jawab langsung) → Reason (alasan) → Example (contoh judul/kebiasaan) → Extend (dampak masa depan atau perbandingan masa lalu)!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Siapkan frasa pengulur waktu alami saat berpikir (bukan "eee..." atau "anu..."): "That’s an interesting question...", "Off the top of my head...", "Let me think for a second...".',
        'Langkah 2 (Menengah): Jawab pertanyaan Part 1–3 dengan rumus A-R-E-E (3–4 kalimat terstruktur), bukan 1 kalimat pendek dan bukan pula monolog berputar-putar.',
        'Langkah 3 (HOTS): Untuk IELTS Part 3 (pertanyaan abstrak/analitis), hindari menjawab hanya dari pengalaman pribadi ("I like..."). Angkat sudut pandang masyarakat luas ("Generally speaking...", "From an economic standpoint...", "It hinges largely on...").',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menjawab lancar 2–3 kalimat pakai konektor alami (because, actually, for instance).',
        sample: 'I prefer mornings because my mind feels freshest then; for instance, I usually finish reading before breakfast.',
        breakdown: 'Struktur jelas, intonasi tenang, dan tidak berhenti mendadak.',
      },
      {
        level: 'Menengah',
        focus: 'Menggunakan penanda perbandingan waktu & perspektif di Part 2–3.',
        sample: 'Looking back, children used to play outdoors far more than today, largely due to fewer digital distractions.',
        breakdown: 'Secara alami menggabungkan past habit (`used to`) dengan sebab-akibat (`largely due to`).',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Speculating & Hedging untuk pertanyaan abstrak Part 3 ("How might X change in 20 years?").',
        sample: 'While automation will undoubtedly reshape routine jobs, I’d argue human empathy will remain irreplaceable in healthcare.',
        breakdown: 'Menyeimbangkan kepastian (`undoubtedly`) dan argumen terukur (`I’d argue...`)—ciri khas skor Band 8+!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Jawaban Hafalan Robotik" & Pengulangan Kata Soal',
        baitPattern: 'Pertanyaan: "What are the benefits of living in a big city?" Jawaban: "The benefits of living in a big city are... Firstly... Secondly..."',
        whyItTraps:
          'Memakai frasa persis dari soal dan gaya buku tulis kaku membuat penguji langsung mendeteksi jawaban hafalan (memorized script).',
        counterStrategy:
          'Parafrasekan pertanyaan dengan bahasa lisan alami ("Well, metropolitan life definitely offers a couple of major perks, starting with...").',
      },
    ],
  },
};
