import type { SkillTopicEnrichment } from './topicEnrichmentsJaEn';

export const TOPIC_ENRICHMENTS_AR_KO: Record<string, SkillTopicEnrichment> = {
  // ======================= ARABIC (8 EXISTING TOPICS) =======================
  'ar-reading-main-idea': {
    beginnerFoundation: {
      intuition:
        'Menentukan Ide Pokok (الفِكْرَةُ الرَّئِيسِيَّةُ) teks Arab Fusha tidak harus memahami 100% setiap kosakata! Dalam penulisan akademik Arab, kalimat pertama setiap paragraf (المُقَدِّمَةُ / الجُمْلَةُ المِفْتَاحِيَّةُ) biasanya membawa topik payung, lalu kalimat berikutnya memberi contoh atau rincian.',
      analogy:
        'Jika teks adalah sebuah pohon, Ide Pokok adalah BATANG UTAMA-nya; contoh tahun, nama kota, atau kutipan tokoh di tengah paragraf hanyalah DAUN dan RANTING. Judul yang tepat harus menyebut batangnya, bukan sehelai daun!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Baca kalimat pertama paragraf 1 dan kalimat penutup paragraf terakhir untuk menangkap topik besar (مَوْضُوعُ النَّصِّ).',
        'Langkah 2 (Menengah): Cari kata benda abstrak (مَصْدَرٌ) yang merangkum keseluruhan pembahasan (misal: أَهَمِّيَّةُ كَذَا، تَأْثِيرُ كَذَا، التَّحَدِّيَاتُ الَّتِي تُوَاجِهُ...).',
        'Langkah 3 (HOTS): Jika ada kata pembalik di tengah teks seperti「غَيْرَ أَنَّ / إِلَّا أَنَّ / وَمَعَ ذَلِكَ」, ide utama penulis hampir selalu menggabungkan topik awal + poin setelah pembalik tersebut!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Mengenali kata kunci berulang & kalimat topik awal paragraf berharakat.',
        sample: 'يُعَدُّ التَّعْلِيمُ الإِلِكْتُرُونِيُّ وَسِيلَةً مُهِمَّةً لِتَوْسِيعِ فُرَصِ التَّعَلُّمِ فِي العَصْرِ الحَدِيثِ.',
        breakdown: 'Kalimat pembuka dengan「يُعَدُّ... وَسِيلَةً مُهِمَّةً」langsung memberi tema besar: peran penting e-learning.',
      },
      {
        level: 'Menengah',
        focus: 'Memilih judul terbaik (العُنْوَانُ الأَنْسَبُ) di antara opsi terlalu sempit vs terlalu luas.',
        sample: 'Judul: "مَفْهُومُ الوَقْفِ وَدَوْرُهُ فِي تَمْوِيلِ المَكْتَبَاتِ الإِسْلَامِيَّةِ" vs "تَارِيخُ المَسَاجِدِ عَبْرَ العُصُورِ".',
        breakdown: 'Opsi kedua terlalu luas (menyebut masjid umum), padahal teks khusus membahas peran wakaf membiayai perpustakaan.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Menangkap tesis utama pada teks gundul (بدون تشكيل) dengan struktur kontras ganda.',
        sample: 'رَغْمَ مَزَايَا الطَّاقَةِ الشَّمْسِيَّةِ، يَبْقَى تَخْزِينُهَا العَقَبَةَ الأَبْرَزَ أَمَامَ الِاعْتِمَادِ الكَامِلِ عَلَيْهَا.',
        breakdown: 'Ide pokoknya bukan keunggulan energi surya, melainkan "tantangan penyimpanan energi surya sebagai kendala utama".',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Judul Terlalu Sempit (جُزْئِيَّةٌ) vs Terlalu Umum (عَامَّةٌ جِدًّا)"',
        baitPattern: 'Paragraf 1–3 membahas dampak ekonomi, sosial, dan pendidikan dari urbanisasi; Opsi A: "الزِّحَامُ المُرُورِيُّ فِي المَدِينَةِ" (hanya contoh di paragraf 2).',
        whyItTraps:
          'Opsi A memakai detail mencolok yang mudah diingat pembaca, menyamarkan fakta bahwa dua paragraf lain membahas pendidikan dan lapangan kerja.',
        counterStrategy:
          'Uji calon judul pada tiap paragraf: "Apakah paragraf 1, 2, dan 3 SEMUANYA tercakup dalam judul ini?" Pilih opsi payung seperti「التَّحَوُّلَاتُ الِاجْتِمَاعِيَّةُ وَالِاقْتِصَادِيَّةُ لِلْهِجْرَةِ إِلَى المَدِينَةِ」.',
      },
    ],
  },

  'ar-reading-reference-detail': {
    beginnerFoundation: {
      intuition:
        'Dalam bahasa Arab, kata ganti tempel (الضَّمِيرُ المُتَّصِلُ) seperti ـهُ (nya lk), ـهَا (nya pr / jamak benda tak berakal!), dan ـهُمْ (mereka lk) selalu punya pasangan jenis dan jumlah yang WAJIB cocok dengan kata yang dirujuk di belakang/sebelumnya!',
      analogy:
        'Rahasia emas TOAFL untuk pemula: Benda Jamak TIDAK BERAKAL (seperti الكُتُبُ buku-buku, المَدَارِسُ sekolah-sekolah, المَشَاكِلُ masalah-masalah) dalam tata bahasa Arab diperlakukan seperti SATU PEREMPUAN TUNGGAL! Maka kata gantinya bukan ـهُمْ, melainkan ـهَا / هِيَ / تِلْكَ / هَذِهِ!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Cek jenis kelamin & jumlah dhamir target (`ـهُ` = tunggal lk; `ـهَا` = tunggal pr ATAU jamak tak berakal; `ـهُمْ` = jamak lk berakal).',
        'Langkah 2 (Menengah): Jalan mundur 1–2 kalimat ke kiri (dalam tulisan Arab dari kanan ke kiri) untuk mencari kata benda yang paling cocok jenisnya DAN masuk akal jika menggantikan posisi dhamir tersebut.',
        'Langkah 3 (HOTS): Untuk detail eksplisit, bandingkan angka/tempat/syarat antara teks dan pilihan—waspadai pembalikan sebab-akibat atau perubahan kata waktu (قَبْلَ vs بَعْدَ)!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Melacak rujukan dhamir tunggal `ـهُ` / `ـهَا` di 1 kalimat.',
        sample: 'بَنَى الخَلِيفَةُ مَكْتَبَةً كَبِيرَةً وَزَوَّدَهَا بِآلَافِ المَخْطُوطَاتِ.',
        breakdown: 'ـهَا pada وَزَوَّدَهَا (memperlengkapinya) merujuk ke مَكْتَبَةً (muannats tunggal).',
      },
      {
        level: 'Menengah',
        focus: 'Aturan Jamak Taksir Tak Berakal (`جَمْعُ غَيْرِ العَاقِلِ = مُفْرَدَةٌ مُؤَنَّثَةٌ`).',
        sample: 'تُعَانِي المُدُنُ الكَبِيرَةُ مِنِ ازْدِحَامٍ شَدِيدٍ يُؤَثِّرُ فِي سُكَّانِهَا.',
        breakdown: 'Kata المُدُنُ (jamak dari مَدِينَة) tidak berakal, sehingga dhamirnya menjadi سُكَّانِهَا (penduduknya)!',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Memilih di antara dua kandidat rujukan berjenis kelamin sama (سِتَارُ السِّيَاقِ).',
        sample: 'تُعَزِّزُ التَّرْبِيَةُ السَّلِيمَةُ ثِقَةَ الطِّفْلِ بِنَفْسِهِ، وَتَمْنَحُهُ القُدْرَةَ عَلَى مُوَاجَهَةِ الصِّعَابِ؛ لِذَا يَنْبَغِي صَوْنُهَا.',
        breakdown: 'Ada dua kata muannats: التَّرْبِيَةُ (pendidikan) dan الثِّقَةُ/القُدْرَةُ. Menguji kecocokan makna「صَوْنُهَا」(menjaganya) merujuk pada التَّرْبِيَةُ / الثِّقَةُ sesuai konteks pengasuhan!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Dua Kata Sama Gender di Depan Dhamir ـهَا / ـهُ"',
        baitPattern: 'جَمَعَتِ الحَضَارَةُ الإِسْلَامِيَّةُ العُلُومَ المُخْتَلِفَةَ وَحَفِظَتْهَا فِي مَكْتَبَاتٍ عَامِرَةٍ. (ـهَا pada حَفِظَتْهَا merujuk ke...?)',
        whyItTraps:
          'Ada dua kata cocok secara gramatikal muannats: الحَضَارَةُ (peradaban, sebagai pelaku) dan العُلُومَ (ilmu-ilmu jamak tak berakal, sebagai objek yang dijaga!).',
        counterStrategy:
          'Masukkan kandidat langsung menggantikan dhamir sebagai objek: apakah "peradaban menjaga peradaban" atau "peradaban menjaga ilmu-ilmu (العُلُومَ)"? Logika semantik mengunci العُلُومَ 100%!',
      },
    ],
  },

  'ar-listening-short-dialogue': {
    beginnerFoundation: {
      intuition:
        'Pada dialog pendek Istima’ TOAFL, jangan sekadar menangkap 1–2 kata benda yang familiar lalu menebak! Fokuskan telinga pada kalimat JAWABAN PEMBICARA KEDUA—terutama nadanya apakah menerima (`بِالطَّبْعِ، عَلَى الرَّحْبِ`), ragu (`أَخْشَى أَنَّ...`), atau menolak sopan (`وَدِدْتُ ذَلِكَ، وَلَكِنَّ...`).',
      analogy:
        'Ketika A bertanya "Bisa datang rapat jam 3?", lalu B menjawab "وَدِدْتُ ذَلِكَ، غَيْرَ أَنَّ لَدَيَّ مَوْعِدًا عَاجِلًا" ("Saya sih ingin, cuma saya ada janji mendesak"), maka kata depan "ingin" hanyalah sopan santun; jawaban aslinya adalah TIDAK BISA!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Tangkap pertanyaan pembicara 1 (أَيْنَ di mana, مَتَى kapan, لِمَاذَا mengapa, هَلْ apakah).',
        'Langkah 2 (Menengah): Dengarkan respon pembicara 2 dan deteksi penanda alasan/kendala (`لِأَنَّ، بِسَبَبِ، غَيْرَ أَنَّ، أَخْشَى`).',
        'Langkah 3 (HOTS): Waspadai makna tersirat dari ungkapan penolakan halus (`أَخْشَى أَنَّ الأَمْرَ صَعْبٌ`, `دَعْنَا نُؤَجِّلُهُ`, `لَيْتَنِي أَسْتَطِيعُ` = andai aku bisa → artinya TIDAK BISA!).',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Mengidentifikasi lokasi percakapan dan peran kedua pembicara lewat kata kunci tempat.',
        sample: 'أُرِيدُ اسْتِعَارَةَ هَذَا المُعْجَمِ. — تَفَضَّلْ بِتَقْدِيمِ بِطَاقَةِ الطَّالِبِ.  → Di perpustakaan!',
        breakdown: 'اسْتِعَارَة (meminjam buku) + بِطَاقَة الطَّالِب = konteks perpustakaan kampus.',
      },
      {
        level: 'Menengah',
        focus: 'Menangkap penolakan halus berawalan أَخْشَى / مَعَ الأَسَفِ / لَيْتَنِي.',
        sample: 'هَلْ تُرَافِقُنَا إِلَى المَعْرِضِ؟ — لَيْتَنِي أَسْتَطِيعُ، فَعِنْدِي امْتِحَانٌ غَدًا.',
        breakdown: 'Ungkapan「لَيْتَنِي أَسْتَطِيعُ」menunjukkan keinginan yang TIDAK bisa terlaksana.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Memahami pertanyaan balik / saran alternatif tidak langsung (الاِقْتِرَاحُ غَيْرُ المُبَاشِرِ).',
        sample: 'الطَّالِبَةُ: النَّصُّ طَوِيلٌ جِدًّا وَالوَقْتُ ضَيِّقٌ. — الأُسْتَاذَةُ: مَا رَأْيُكِ فِي الاِكْتِفَاءِ بِالفَقْرَةِ الأُولَى وَالثَّانِيَةِ؟',
        breakdown: 'Dosen menyarankan pengurangan cakupan tugas (الاِكْتِفَاءُ بِـ = mencukupkan diri dengan 2 paragraf saja).',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "لَيْتَ / لَوْ" (Pengandaian yang Menyiratkan Fakta Kebalikan)',
        baitPattern: 'المُحَاوِرُ: «لَوْ أَرْسَلْتَ التَّقْرِيرَ أَمْسِ لَتَمَكَّنَّا مِنْ مُرَاجَعَتِهِ.»',
        whyItTraps:
          'Pendengar mendengar kata أَرْسَلْتَ (mengirim) dan مُرَاجَعَتِهِ (merevisi) lalu memilih opsi "Laporan sudah dikirim dan direvisi kemarin".',
        counterStrategy:
          'Huruf「لَوْ」dalam bahasa Arab artinya "Seandainya dulu..." (حَرْفُ امْتِنَاعٍ لِامْتِنَاعٍ)! Artinya laporan TIDAK dikirim kemarin sehingga belum sempat direvisi!',
      },
    ],
  },

  'ar-listening-lecture': {
    beginnerFoundation: {
      intuition:
        'Pada ceramah akademik dan pengumuman resmi (المُحَاضَرَةُ وَالإِعْلَانُ), pembicara Fusha hampir selalu menyusun pidatonya seperti daftar isi yang dibacakan: Pembukaan Topik → Perubahan / Poin Penting (يُرْجَى المُلَاحَظَةُ / أَوَّلًا... ثَانِيًا...) → Penegasan Waktu/Syarat!',
      analogy:
        'Saat mendengar pengumuman stasiun atau kampus berbahasa Arab, telinga kita harus segera siaga ketika terdengar bunyi angka jam, nama hari, dan kata peringatan 「عَلَى جَمِيعِ... أَنْ...」atau「تَقَرَّرَ تَأْجِيلُ...」!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Pada pengumuman kampus, catat 4 titik wajib: Apa acaranya + Kapan tanggal/jam barunya + Di mana tempatnya + Syarat pendaftaran.',
        'Langkah 2 (Menengah): Pada ceramah ilmiah, kenali penanda struktur: أَوَّلًا (pertama), ثَانِيًا (kedua), وَمِنْ أَبْرَزِ نَتَائِجِ ذَلِكَ (di antara hasil terpentingnya).',
        'Langkah 3 (HOTS): Jika pengumuman menyebut jadwal LAMA lalu disusul「وَقَدْ نُقِلَ المَوْعِدُ إِلَى... / اسْتُثْنِيَ مِنْ ذَلِكَ...」(dipindah ke... / dikecualikan dari itu...), coret jadwal lama dan catat pengecualiannya!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menangkap revisi jam, tanggal, dan ruangan pada pengumuman.',
        sample: 'بَدَلًا مِنَ السَّاعَةِ التَّاسِعَةِ فِي القَاعَةِ (أ)، سَتُعْقَدُ النَّدْوَةُ فِي العَاشِرَةِ بِالمُدَرَّجِ الرَّئِيسِ.',
        breakdown: 'Pola「بَدَلًا مِنْ [LAMA] ... [BARU]」otomatis menggugurkan waktu dan ruang lama.',
      },
      {
        level: 'Menengah',
        focus: 'Mengurutkan tahap/alasan dalam ceramah singkat 3–4 kalimat.',
        sample: 'نَجَحَتِ المَدِينَةُ فِي تَقْلِيلِ التَّلَوُّثِ بَعْدَ أَنْ وَسَّعَتْ شَبَكَةَ القِطَارَاتِ وَشَجَّعَتِ الدَّرَّاجَاتِ.',
        breakdown: 'Catat hubungan sebab-akibat: perluasan kereta + sepeda → polusi turun.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Menangkap syarat atau kelompok yang DIKECUALIKAN di akhir pengumuman.',
        sample: 'يُسْمَحُ لِجَمِيعِ الطُّلَّابِ بِالتَّسْجِيلِ، بِاسْتِثْنَاءِ طَلَبَةِ السَّنَةِ الأُولَى الَّذِينَ لَمْ يُتِمُّوا المُتَطَلَّبَاتِ.',
        breakdown: 'Jebakan HOTS: Soal sering bertanya tentang mahasiswa tahun pertama (`السَّنَةِ الأُولَى`), yang justru TIDAK BOLEH mendaftar karena kata `بِاسْتِثْنَاءِ`!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "بَدَلًا مِنْ..." & "بِاسْتِثْنَاءِ..." di Pengumuman Kampus',
        baitPattern: 'بَدَلًا مِنْ يَوْمِ الأَحَدِ، تَقَرَّرَ إِقَامَةُ الِاخْتِبَارِ يَوْمَ الثُّلَاثَاءِ.',
        whyItTraps:
          'Pendengar yang kurang konsentrasi langsung mencatat hari pertama yang disebut di audio ("الأَحَد" = Minggu).',
        counterStrategy:
          'Setiap mendengar「بَدَلًا مِنْ X」(sebagai ganti dari X) atau「تَمَّ تَأْجِيلُ... مِنْ X إِلَى Y」(ditunda dari X ke Y), langsung coret X dan kunci Y!',
      },
    ],
  },

  'ar-grammar-ikmal': {
    beginnerFoundation: {
      intuition:
        'Dalam kalimat Arab, ada dua kelompok "pengubah harakat akhir" paling terkenal: كَانَ وَأَخَوَاتُهَا dan إِنَّ وَأَخَوَاتُهَا. Cara menghafalnya super mudah dengan prinsip "Lawan Saling Berkebalikan": كَانَ membuat kata pertama Rafa’ (-u/-ūn) dan kata kedua Nashab (-a/-īn); sedangkan إِنَّ persis TERBALIK—kata pertama Nashab (-a/-īn) dan kata kedua Rafa’ (-u/-ūn)!',
      analogy:
        'Ingat singkatan ajaib: KA-RA-NA (`كَانَ` → **RA**fa’ lalu **NA**shab) vs IN-NA-RA (`إِنَّ` → **NA**shab lalu **RA**fa’)! Pasangkan dua kode ini sebelum menjawab semua soal Ikmal al-Jumlah!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Cek awal kalimat! Ada كَانَ/أَصْبَحَ/لَيْسَ/ظَلَّ atau إِنَّ/لَعَلَّ/لَكِنَّ/أَنَّ?',
        'Langkah 2 (Menengah): Periksa apakah yang hilang adalah bagian pertama (Isim) atau bagian kedua (Khabar)—jangan lupa cek Jamak Mudzakkar Salim (ـُونَ vs ـِينَ) dan Mutsanna (ـَانِ vs ـَيْنِ)!',
        'Langkah 3 (HOTS): Waspadai Khabar Muqaddam (khabar yang maju ke depan karena berupa huruf jar/zharaf seperti「إِنَّ فِي المَدْرَسَةِ (طُلَّابًا / طُلَّابٌ)」)! Kata setelah huruf jar bukan Isim إِنَّ, melainkan khabarnya—jadi kata bendanya yang di belakang tetap Nashab (طُلَّابًا)!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Kaidah dasar Isim & Khabar كَانَ serta إِنَّ pada kata tunggal.',
        sample: 'كَانَ الجَوُّ مُعْتَدِلًا.  |  إِنَّ الجَوَّ مُعْتَدِلٌ.',
        breakdown: 'Perhatikan perpindahan harakat dhammah dan tanwin fathah di akhir kedua kata.',
      },
      {
        level: 'Menengah',
        focus: 'Nawasikh bersama Jamak Mudzakkar Salim (ـُونَ/ـِينَ), Mutsanna (ـَانِ/ـَيْنِ), & Asma’ul Khamsah (أَبُو/أَبَا).',
        sample: 'أَصْبَحَ المُهَنْدِسُونَ مُتَحَمِّسِينَ.  |  لَعَلَّ أَخَاكَ مُجْتَهِدٌ.',
        breakdown: 'Isim أَصْبَحَ rafa’ dengan Waw (`المُهَنْدِسُونَ`), Khabar-nya nashab dengan Ya’ (`مُتَحَمِّسِينَ`). Pada لَعَلَّ, Isim-nya nashab dengan Alif (`أَخَاكَ`).',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Nawasikh + Khabar Syibhul Jumlah Muqaddam & Sisipan مَا الكَافَّةُ (`إِنَّمَا`).',
        sample: 'إِنَّ فِي التَّأَنِّي السَّلَامَةَ.  vs  إِنَّمَا المُؤْمِنُونَ إِخْوَةٌ.',
        breakdown: 'Pada kalimat 1, فِي التَّأَنِّي adalah khabar di depan sehingga السَّلَامَةَ tetap Isim إِنَّ yang manshub! Pada kalimat 2, masuknya مَا pada إِنَّمَا membatalkan kerja إِنَّ sehingga المُؤْمِنُونَ kembali Rafa’!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Khabar Jar-Majrur di Depan" & "إِنَّمَا الكَافَّةُ"',
        baitPattern: 'إِنَّ لِلصَّبْرِ (ثَمَرَةٌ / ثَمَرَةً / ثَمَرَةٍ) طَيِّبَةً.',
        whyItTraps:
          'Melihat kata tepat di sebelah kanan kosong diawali لِـ (huruf jar), peserta menyangka kata kosong itu Khabar إِنَّ (Rafa’ `ثَمَرَةٌ`), padahal「لِلصَّبْرِ」-lah khabarnya dan yang kosong itu Isim إِنَّ muakhkhar (Nashab `ثَمَرَةً`)!',
        counterStrategy:
          'Jika tepat sesudah كَانَ atau إِنَّ langsung ada huruf jar (`فِي / لِـ / عَلَى / عَنْ`) atau zharaf (`عِنْدَ / أَمَامَ`), itu adalah Khabar yang maju ke depan—maka kata benda sesudahnya tetap mengikuti hukum Isim كَانَ (Rafa’) atau Isim إِنَّ (Nashab)!',
      },
    ],
  },

  'ar-grammar-error-analysis': {
    beginnerFoundation: {
      intuition:
        'Soal Tahlil al-Khatha’ (Mencari 1 kata/frasa yang salah berlabel أ ب ج د) menguji radar kejanggalan i’rab! Pemula sering membaca dari sudut arti saja dan merasa "semuanya enak dibaca". Padahal di balik 4 garis bawah, penguji selalu menaruh 1 "pelanggaran mekanik" yang pasti ketahuan jika dicek per pasang!',
      analogy:
        'Seperti mekanik memeriksa 4 roda mobil: jangan lihat cat mobilnya, langsung periksa 4 baut utama TOAFL: (1) Angka 3–10 & 11–99 (`العَدَدُ وَالمَعْدُودُ`), (2) Kata Kerja di awal kalimat (wajib tunggal!), (3) Kata berimbuhan Alif-Lam di posisi Mudhaf (haram!), (4) Harakat setelah huruf jar / nashab / jazm!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Cek apakah kata kerja di AWAL kalimat sebelum subjek jamak ikut diberi Waw Jamak (contoh salah:「ذَهَبُوا الطُّلَّابُ」—wajib tunggal「ذَهَبَ الطُّلَّابُ」!).',
        'Langkah 2 (Menengah): Cek kaidah Adad-Ma’dud: angka 3–10 gender-nya BERLAWANAN dengan bentuk tunggal bendanya & bendanya harus JAMAK MAJRUR (ثَلَاثَةُ كُتُبٍ, bukan ثَلَاثَةُ كِتَابًا); angka 11–99 bendanya wajib TUNGGAL MANSHUB!',
        'Langkah 3 (HOTS): Cek struktur Idhafah yang tersembunyi—Mudhaf TIDAK BOLEH punya ال maupun tanwin/nun jamak (contoh salah:「مُعَلِّمُونَ المَدْرَسَةِ」→ yang benar buang Nun menjadi「مُعَلِّمُو المَدْرَسَةِ」)!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Kesalahan Fi’il Mufrad di awal kalimat & kata setelah huruf Jar / Nawasikh.',
        sample: 'يَكْتُبُونَ الطُّلَّابُ الدَّرْسَ → SALAH! Harusnya: يَكْتُبُ الطُّلَّابُ الدَّرْسَ.',
        breakdown: 'Fi’il sebelum Fa’il jamak yang tampak (الظَّاهِر) tetap tunggal; hanya gender-nya yang menyesuaikan.',
      },
      {
        level: 'Menengah',
        focus: 'Adad-Ma’dud (3–10 kebalikan gender + jamak jar; 11–99 mufrad manshub) & penghapusan Nun pada Idhafah.',
        sample: 'قَرَأْتُ خَمْسَ كُتُبٍ → SALAH! كِتَابٌ itu mudzakkar, maka angka 5 wajib pakai ta marbuthah: خَمْسَةَ كُتُبٍ.',
        breakdown: 'Selalu cek gender kata benda dari BENTUK TUNGGALNYA (`كِتَاب` = lk, bukan dari jamaknya!), lalu balikkan gender angka 3–10!',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Isim Mamnu’ minash-Sharf (المَمْنُوعُ مِنَ الصَّرْفِ) & Mudhari’ Majzum Mu’tal Akhir.',
        sample: 'سَافَرَ إِلَى مَسَاجِدٍ كَثِيرَةٍ → SALAH! مَسَاجِد (Shighah Muntahal Jumu’) tidak bertanwin dan jar-nya Fathah (`إِلَى مَسَاجِدَ كَثِيرَةٍ`), kecuali kalau pakai ال (`إِلَى المَسَاجِدِ`)!',
        breakdown: 'Jebakan level tinggi TOAFL: huruf jar + Mamnu’ minash-Sharf tanpa ال berharakat Fathah, sedangkan na’at-nya tetap Kasrah!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Adad-Ma’dud pada Kata Jamak Muannats seperti مَجَلَّات / سَنَوَات vs كُتُب / أَقْلَام"',
        baitPattern: 'فِي المَكْتَبَةِ تِسْعَةُ مَجَلَّاتٍ قَدِيمَةٍ. (Mana yang salah?)',
        whyItTraps:
          'Kata benda mudzakkar jamak taksir seperti كُتُب atau أَيَّام sering diperlakukan seperti muannats dalam na’at (`كُتُبٌ قَدِيمَةٌ`), membuat peserta bingung menentukan gender angka 3–10!',
        counterStrategy:
          'Aturan besi Adad-Ma’dud: JANGAN lihat bentuk jamaknya, KEMBALIKAN KE MUFRAD (tunggal)! كُتُب → كِتَاب (lk) → angka 3–10 wajib muannats (`ثَلَاثَةُ كُتُبٍ`). مَجَلَّات → مَجَلَّة (pr) → angka 3–10 wajib mudzakkar (`تِسْعُ مَجَلَّاتٍ`)!',
      },
    ],
  },

  'ar-vocab-roots-synonyms': {
    beginnerFoundation: {
      intuition:
        'Kamus bahasa Arab tersusun berdasarkan AKAR 3 HURUF (الجَذْرُ الثُّلَاثِيُّ), bukan abjad awalan imbuhan! Jika melihat kata panjang seperti「مُسْتَقْبَل」(masa depan) atau「اِقْتِصَاد」(ekonomi), kupas huruf tambahannya (`مُـ سـ تـ` atau `اـ تـ`) hingga ketemu 3 huruf tulang punggung (`ق-ب-ل` / `ق-ص-د`)!',
      analogy:
        'Seperti mengupas kulit bawang: kata「اِسْتِخْرَاجٌ」kelihatan panjang sekali, tapi begitu dikupas awalan `اِسْتِـ` dan sisipan `ا`, inti 3 hurufnya tinggal `خ-ر-ج` (keluar) — artinya pasti berpusat pada "mengeluarkan / mengekstrak"!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Latih mata membuang huruf tambahan populer (`مـ، تـ، ا، س، ن، يـ، ة`) untuk menemukan 3 huruf akar kata.',
        'Langkah 2 (Menengah): Hubungkan 3 huruf akar ke keluarga maknanya (contoh `ع-م-ل` = kerja → عَامِل pekerja, مَعْمَل pabrik/lab, تَعَامُل interaksi, اسْتِعْمَال penggunaan).',
        'Langkah 3 (HOTS): Pada soal sinonim kontekstual (المُرَادِفُ السِّيَاقِيُّ), cek konotasi kata dalam kalimat—satu kata seperti「ضَرَبَ」bisa berarti memukul, memberi contoh (ضَرَبَ مَثَلًا), atau menempuh perjalanan (ضَرَبَ فِي الأَرْضِ)!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Mengidentifikasi akar 3 huruf dan pasangan antonim dasar (`الأَضْدَادُ`).',
        sample: 'رَخِيصٌ ↔ غَالٍ  |  مُتَقَدِّمٌ ↔ مُتَأَخِّرٌ  |  إِيجَابِيٌّ ↔ سَلْبِيٌّ',
        breakdown: 'Menguasai pasangan kata berlawanan membantu cepat menebak konteks kalimat.',
      },
      {
        level: 'Menengah',
        focus: 'Membedakan kata-kata satu akar yang berbeda makna teknis (`ع-ل-م`, `ح-ك-م`, `ق-د-م`).',
        sample: 'عَالِمٌ (ilmuwan) · مَعْلُومَةٌ (informasi) · تَعْلِيمٌ (pendidikan) · إِعْلَامٌ (media informasi)',
        breakdown: 'Jangan mencampur تَعْلِيم (edukasi) dengan إِعْلَام (jurnalistik/media) walau akarnya sama-sama ع-ل-م.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Polisemi / Makna Kontekstual kata kerja bergandeng preposisi (`المَعْنَى السِّيَاقِيُّ`).',
        sample: 'رَغِبَ فِي القِرَاءَةِ (menyukai/ingin membaca)  vs  رَغِبَ عَنِ الكَسَلِ (membenci/menjauhi kemalasan)!',
        breakdown: 'Kata kerja yang SAMA PERSIS (`رَغِبَ`) berbalik 180 derajat artinya hanya karena huruf jar `فِي` vs `عَنْ`!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Fi’il Sama, Huruf Jar Membalik Arti 180°"',
        baitPattern: 'Kata yang diuji: `رَغِبَ عَنْ` atau `مَالَ إِلَى` vs `مَالَ عَنْ` atau `حَرِصَ عَلَى`.',
        whyItTraps:
          'Peserta hanya ingat arti kamus `رَغِبَ` = suka/berminat, lalu memilih sinonim "أَحَبَّ" untuk frasa `رَغِبَ عَنْ` padahal huruf `عَنْ` menjadikannya "تَرَكَ / زَهِدَ" (menolak/tidak berminat)!',
        counterStrategy:
          'Jika soal sinonim menggarisbawahi kata kerja + huruf jar (`فِي / عَنْ / إِلَى / عَلَى`), anggap keduanya satu kesatuan tak terpisahkan saat mencari sinonim!',
      },
    ],
  },

  'ar-studio-insya-kalam': {
    beginnerFoundation: {
      intuition:
        'Kesalahan paling umum pelajar Indonesia saat menulis Insya’ atau berbicara Kalam adalah menyusun kalimat dengan urutan Indonesia ("Saya pergi ke masjid kemarin") atau menerjemahkan kata "adalah" secara kaku dengan كَانَ untuk kalimat masa kini! Dalam bahasa Arab, Jumlah Ismiyah tidak butuh kata "adalah" — cukup「العِلْمُ نُورٌ」!',
      analogy:
        'Bangun paragraf Insya’ ibarat susunan bata terikat lem `رَوَابِطُ` (penghubung Fusha): Pembuka («مِمَّا لَا شَكَّ فِيهِ أَنَّ...») → Isi alasan dengan («أَوَّلًا... وَعَلَاوَةً عَلَى ذَلِكَ...») → Kontras seimbang («عَلَى الرَّغْمِ مِنْ ذَلِكَ...») → Penutup («وَفِي الخِتَامِ، نَسْتَنْتِجُ أَنَّ...»)!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Kuasai aturan emas Jumlah Ismiyah (Mubtada Ma’rifat + Khabar Nakirah tanpa "adalah": الطَّقْسُ جَمِيلٌ) dan kesesuaian Na’at-Man’ut (`المَدِينَةُ الكَبِيرَةُ`, kedua kata ikut ال dan sama gender!).',
        'Langkah 2 (Menengah): Gunakan Rawabith (kata penghubung resmi): لِذَلِكَ (oleh karena itu), بِالإِضَافَةِ إِلَى ذَلِكَ (sebagai tambahan), بَيْنَمَا (sedangkan), مِنْ خِلَالِ (melalui).',
        'Langkah 3 (HOTS): Hindari kesalahan Idhafah & Mudzakkar-Muannats pada kata benda jamak tak berakal (`الكُتُبُ الجَدِيدَةُ مُفِيدَةٌ`, BUKAN `مُفِيدُونَ`!) serta pakai bentuk kalimat pasif akademik atau variasi Maf’ul Muthlaq (`تَطَوَّرَتْ تَطَوُّرًا مَلْحُوظًا`).',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menghindari kesalahan Mubtada-Khabar, Na’at-Man’ut & jamak tak berakal.',
        sample: 'تُوفِّرُ الجَامِعَاتُ الحَدِيثَةُ بَرَامِجَ تَعْلِيمِيَّةً مُتَنَوِّعَةً.',
        breakdown: 'Perhatikan بَرَامِجَ (jamak tak berakal) diikuti sifat mufrad muannats `تَعْلِيمِيَّةً مُتَنَوِّعَةً`.',
      },
      {
        level: 'Menengah',
        focus: 'Merangkai paragraf berkohesi dengan Rawabith sebab-akibat dan contoh.',
        sample: 'فَضْلًا عَنْ ذَلِكَ، يُسْهِمُ التَّعَاوُنُ البَحْثِيُّ فِي تَبَادُلِ الخِبْرَاتِ بَيْنَ الطَّلَبَةِ.',
        breakdown: 'Penggunaan kolokasi baku (`يُسْهِمُ فِي`, `تَبَادُلُ الخِبْرَاتِ`) menaikkan nilai gaya bahasa secara instan.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Struktur retoris Balaghah ringan & konsesi terukur (`لَا يَعْنِي... بَلْ...`).',
        sample: 'إِنَّ الِاسْتِثْمَارَ فِي التَّعْلِيمِ لَيْسَ تَكْلِفَةً عَابِرَةً، بَلْ هُوَ رَكِيزَةٌ أَسَاسِيَّةٌ لِلتَّنْمِيَةِ المُسْتَدَامَةِ.',
        breakdown: 'Kombinasi `إِنَّ` + `لَيْسَ ... بَلْ` + istilah kolokasi modern (`التَّنْمِيَةِ المُسْتَدَامَةِ`) menghasilkan kualitas esai Fusha tingkat lanjut.',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Menulis ال pada Mudhaf" & "Sifat Jamak pada Benda Tak Berakal"',
        baitPattern: 'Kesalahan sering terjadi: `المُشْكِلَةُ البِيئَةِ` (pakai ال di kata pertama!) atau `الأَفْكَارُ الجَيِّدُونَ` (memakai jamak berakal untuk ide!).',
        whyItTraps:
          'Penutur non-Arab langsung menerjemahkan "masalah lingkungan" dengan memberi ال pada kedua kata, lupa bahwa Idhafah mengharamkan ال dan tanwin di kata pertama.',
        counterStrategy:
          'Setiap menulis dua kata benda bergandeng ("X dari Y"), langsung cek: kata ke-1 BEBAS ال & tanwin (`مُشْكِلَةُ البِيئَةِ`), dan setiap sifat untuk jamak benda tak berakal wajib mufrad muannats (`الأَفْكَارُ الجَيِّدَةُ`)!',
      },
    ],
  },

  // ======================= KOREAN (6 EXISTING TOPICS) =======================
  'ko-reading-main-idea': {
    beginnerFoundation: {
      intuition:
        'Dalam paragraf bahasa Korea (termasuk soal TOPIK I & II `중심 생각`), orang Korea terbiasa menaruh PENJELASAN atau CONTOH dulu di depan, lalu menutup dengan KESIMPULAN INTI di kalimat paling belakang atau setelah kata `그런데 / 하지만 / 따라서`!',
      analogy:
        'Bahasa Korea itu "bertumpuk ke belakang": kalimat depan memberi cerita/pengantar, sedangkan inti pesan penulis ("jadi menurutku kita harus...") biasanya disimpan di 1–2 kalimat paling ujung!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Cari kalimat yang mengandung kata penanda pendapat/saran (`-아야/어야 하다` harus, `-는 것이 좋다` sebaiknya, `중요하다` penting, `-기 때문이다` karena).',
        'Langkah 2 (Menengah): Jika muncul kata pembalik `하지만 / 그러나`, coret kalimat sebelum kata itu sebagai latar belakang, lalu fokus pada kalimat sesudahnya.',
        'Langkah 3 (HOTS): Bandingkan opsi jawaban dengan menguji cakupan topiknya—jangan pilih opsi yang benar isinya tetapi cuma membahas 1 detail kecil di tengah paragraf!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menangkap topik utama teks pendek TOPIK I (3–4 kalimat).',
        sample: '저는 아침마다 공원에서 달립니다. 달리기를 하면 기분도 좋아지고 건강도 지킬 수 있습니다.',
        breakdown: 'Pengulangan kata kunci `달리다` (berlari) + manfaatnya → inti teks adalah kebaikan olahraga lari.',
      },
      {
        level: 'Menengah',
        focus: 'Memilih gagasan utama (`중심 생각`) pada paragraf 2 sisi.',
        sample: '인터넷 쇼핑은 편하지만 직접 입어 볼 수 없다는 단점이 있다. 따라서 신중하게 구매해야 한다.',
        breakdown: 'Kata penutup `따라서 ~ 해야 한다` mengunci inti teks: berbelanja online butuh kehati-hatian karena tidak bisa mencoba langsung.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Soal judul berita (`신문 기사 제목` TOPIK II No. 25–27) yang memakai bahasa ringkas padat.',
        sample: 'Berita kenaikan pajak kemasan plastik & penurunan sampah 30% → Judul: `일회용품 규제, 환경 보호 효과 톡톡`.',
        breakdown: 'Jebakan HOTS: Judul koran Korea sering menghilangkan partikel dan memakai nomina padat (`개선 시급`, `효과 톡톡`, `우려 커져`)—jangan terkecoh opsi berita yang melebih-lebihkan dampak!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Judul Berita Hiperbola" & "Kata Kunci Mengulang Detail"',
        baitPattern: 'Teks berita: "Sebagian wilayah mengalami penurunan pengunjung 5%." Opsi Judul Pengecoh: "전국 관광객 급감으로 지역 경제 위기".',
        whyItTraps:
          'Opsi pengecoh terdengar sangat "koran", tetapi kata `전국`(seluruh negeri) dan `급감`(anjlok tajam) tidak sesuai dengan `일부 지역 5%` di teks!',
        counterStrategy:
          'Selalu uji derajat kata di judul TOPIK II: apakah teks berkata "sebagian" atau "seluruh", "naik/turun sedikit" atau "drastis (`급증/급감`)", "masih dikaji" atau "sudah diputuskan"?',
      },
    ],
  },

  'ko-reading-detail-notice': {
    beginnerFoundation: {
      intuition:
        'Soal menyusun urutan kalimat (`순서 배열` 가-나-다-라) bekerja seperti domino: lihat kata paling depan di masing-masing potongan 가/나/다/라! Potongan yang dimulai dengan `그러나`(tetapi), `그래서`(karena itu), `이처럼`(seperti ini), atau `그들은`(mereka) MUSTAHIL menjadi kalimat pertama!',
      analogy:
        'Jangan menebak 24 kemungkinan urutan! Cukup temukan potongan yang paling "netral memperkenalkan topik baru" sebagai kepala kereta (biasanya cuma 1–2 kandidat dari 4 opsi!), lalu lihat kata benda di ujung kepala kereta untuk menarik gerbong berikutnya.',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Untuk soal pengumuman/fakta (`내용과 같은 것`), langsung cari kata angka, harga, tenggat waktu, dan pengecualian (`단, ~`, `제외`) lalu silangkan dengan 4 pilihan dari bawah ke atas.',
        'Langkah 2 (Menengah): Untuk soal urutan 가-나-다-라, periksa dulu 2 pilihan kepala yang muncul di jawaban (misal cuma `(가)` atau `(다)` yang ada di awal opsi ①②③④) untuk menghemat 50% waktu!',
        'Langkah 3 (HOTS): Pasangkan rantai pronomina dan waktu (contoh: langkah pertama `-지만` masalah → berikutnya `이 문제를 해결하기 위해` solusi → terakhir `그 결과` hasil)!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Verifikasi detail poster, tiket, dan pengumuman acara TOPIK I.',
        sample: '일시: 5월 12일 / 장소: 시민회관 / 참가비: 무료 (선착순 50명)',
        breakdown: 'Perhatikan `선착순 50명`(berdasarkan urutan datang 50 orang pertama) vs pengecoh "siapa saja boleh datang tanpa batas".',
      },
      {
        level: 'Menengah',
        focus: 'Menyusun 4 kalimat (`순서 배열`) dengan penghubung kontras & sebab-akibat.',
        sample: '(가) topik baru → (다) penjelasan kenapa → (나) `하지만` kendala → (라) `따라서` saran penutup.',
        breakdown: 'Alur klasik TOPIK: Pengenalan → Alasan/Contoh → Masalah (`하지만`) → Solusi (`따라서`).',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Mencocokkan syarat tersembunyi di teks panjang detail (`같은 내용 고르기`).',
        sample: 'Teks: "사전 예약자에 한해 주말 입장이 가능하다." vs Opsi pengecoh: "예약 없이 주말에도 자유롭게 입장할 수 있다."',
        breakdown: 'Ungkapan pembatas `~에 한해`(terbatas hanya untuk...) dan `제외하다`(dikecualikan) sering menyembunyikan kontradiksi detail.',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Ketukar Subjek/Objek & Penanda Eksklusif (~만 / ~에 한해)"',
        baitPattern: 'Teks: "기존 회원은 무료이고 신규 신청자만 수수료를 낸다." Opsi: "모든 신청자가 수수료를 내야 한다."',
        whyItTraps:
          'Kalimat opsi mengambil kata "신청자" dan "수수료를 내야 한다" persis dari teks sambil menghapus pengecualian `기존 회원은 무료`!',
        counterStrategy:
          'Pada soal `같은 것 / 다른 것`, beri tanda pada setiap kata pembatas (`만`, `모두`, `항상`, `제외`, `~에 한해`, `무료/유료`) dan cek kecocokannya 1-per-1!',
      },
    ],
  },

  'ko-listening-dialog-action': {
    beginnerFoundation: {
      intuition:
        'Dalam soal dialog "Apa yang akan dilakukan selanjutnya?" (`이어서 할 행동`), kedua pembicara hampir selalu saling melempar tawaran: A menawarkan mengerjakan X, tapi B bilang "Jangan, biar saya saja" atau "Kalau begitu saya kerjakan Y dulu, kamu urus Z!".',
      analogy:
        'Jangan mengingat aktivitas pertama yang terdengar! Tunggu sampai suara "Oke, sepakat!" (`그럼 그렇게 해요 / 알겠어요`), lalu catat siapa yang mendapat tugas apa di 2 kalimat paling akhir!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Pastikan sebelum audio dimulai Anda sudah tahu siapa yang ditanya soal: `남자`(Pria) atau `여자`(Wanita)!',
        'Langkah 2 (Menengah): Tangkap hukum pelafalan sambung `연음화` (misal: `먹어요` terdengar *meo-geo-yo*, `작년에` terdengar *jang-nyeo-ne*, `같이` terdengar *ga-chi*) agar telinga tidak bingung mengenali kata familier!',
        'Langkah 3 (HOTS): Waspadai revisi di detik akhir bertanda `아, 맞다! 그 전에...` (Oh iya! Sebelum itu...) atau pembagian tugas `-는 제가 할 테니까 ~는 씨가 해 주세요`!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menentukan tindakan lanjutan sederhana (`-겠어요 / -(으)ㄹ게요`).',
        sample: '여: 창문 좀 열까요?  남: 제가 열게요. 수미 씨는 책상 좀 닦아 주세요.',
        breakdown: 'Jika soal menanyakan Wanita (여자), dia akan mengelap meja (`책상을 닦는다`), BUKAN membuka jendela!',
      },
      {
        level: 'Menengah',
        focus: 'Revisi tempat, jam, dan janji lewat pembatalan mendadak.',
        sample: '남: 3시에 카페에서 볼까요?  여: 그 시간엔 사람이 많으니까 도서관 앞이 어때요?  남: 좋아요.',
        breakdown: 'Lokasi final adalah depan perpustakaan (`도서관 앞`), bukan kafe.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Menangkap tugas yang tertunda / disisipkan sebelum tugas utama (`그 전에 먼저`).',
        sample: '남: 지금 바로 서류를 제출할게요.  여: 잠깐만요, 서명 빠진 데가 없는지 먼저 확인하고 가세요.',
        breakdown: 'Tindakan pertama yang dilakukan pria selanjutnya adalah mengecek tanda tangan (`서명 확인`), bukan langsung menyerahkan dokumen!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Tukar Tugas & Perubahan Hukum Pelafalan (비음화/유음화)"',
        baitPattern: 'Audio menyebut `실내`(diucapkan *sil-lae*), `작년`(diucapkan *jang-nyeon*), atau tugas ditawarkan wanita tapi diambil alih pria (`제가 갈게요`).',
        whyItTraps:
          'Banyak pelajar mengenal tulisan katanya di kertas tetapi gagal mengenali bunyi asimilasi konsonan saat diucapkan native cepat, atau salah mengaitkan tugas ke pembicara yang menawarkan.',
        counterStrategy:
          'Latih membaca keras daftar kata asimilasi umum (`국물→궁물`, `신라→실라`, `같이→가치`) dan selalu tulis inisial 남/여 di depan catatan aksi final!',
      },
    ],
  },

  'ko-grammar-connectors': {
    beginnerFoundation: {
      intuition:
        'Pemula paling sering bingung membedakan `-아/어서`, `-(으)니까`, dan `-기 때문에` karena ketiganya berarti "karena"! Triknya cukup 1 aturan emas: jika kalimat belakangnya berupa AJAKAN (`-(으)ㅂ시다`), PERINTAH (`-(으)세요`), atau JANJI (`-(으)ㄹ게요`), Anda DILARANG memakai `-아/어서`—WAJIB pakai `-(으)니까`!',
      analogy:
        '`-아/어서` itu seperti jalur kereta fakta netral/sapaan (`만나서 반갑습니다`), tidak boleh dipakai menyuruh orang! Begitu muncul ujung kalimat menyuruh (`집에 가세요`) atau mengajak (`커피 마십시다`), saklar langsung berpindah ke `-(으)니까`!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Cek akhiran klausa belakang! Ada perintah/ajakan (`-세요 / -ㅂ시다 / -ㄹ까요`)? Coret `-아/어서` dan `-기 때문에`, langsung pilih `-(으)니까`!',
        'Langkah 2 (Menengah): Cek apakah klausa depan memakai lampau `-았/었-`? Kata penghubung `-아/어서` TIDAK BOLEH ditempeli `-았/었-` (`갔어서` = SALAH! Wajib `가서`), sedangkan `-(으)니까` boleh (`갔으니까`).',
        'Langkah 3 (HOTS): Bedakan konjungsi kontras & syarat lanjutan TOPIK II: `-는 반면에` (kontras sejajar 2 sisi positif/negatif) vs `-는데도` (walaupun begitu, hasil bertentangan dengan ekspektasi)!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Memilih `-아/어서` vs `-(으)니까` berdasarkan ujung kalimat.',
        sample: '비가 오니까 우산을 쓰세요. (Benar)  vs  비가 와서 우산을 쓰세요. (SALAH)',
        breakdown: 'Karena berakhir perintah `쓰세요`, sebab harus memakai `-(으)니까`.',
      },
      {
        level: 'Menengah',
        focus: 'Penghubung tujuan `-(으)려고` vs `-기 위해(서)` serta syarat `-(으)려면`.',
        sample: '한국에 가려고 표를 샀어요.  vs  한국에 가려면 비자가 필요해요.',
        breakdown: '`-(으)려고` = niat/rencana dilakukan sendiri; `-(으)려면` = syarat yang harus dipenuhi jika berniat melakukan X.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Konjungsi sebab negatif `-는 바람에` / `-는 탓에` vs positif `-(으)ㄴ 덕분에` serta alasan terukur `-(으)므로`.',
        sample: '늦잠을 자는 바람에 기차를 놓쳤어요. (Salah! akibat tak diinginkan)  vs  선배 덕분에 합격했어요. (Positif)',
        breakdown: '`-는 바람에` dan `-는 탓에` HANYA untuk hasil buruk/mengecewakan dan kejadian mendadak!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Hasil Positif vs Negatif" pada Konjungsi Sebab TOPIK II',
        baitPattern: '열심히 연습한 (덕분에 / 바람에 / 탓에) 대회에서 금메달을 땄다.',
        whyItTraps:
          'Semuanya diterjemahkan "karena / gara-gara", sehingga pemula memilih berdasarkan terjemahan kasar.',
        counterStrategy:
          'Klasifikasi cepat TOPIK II: Hasil BAIK = `-은/는 덕분에`; Hasil BURUK/kacau = `-는 바람에 / -는 탓에`; Alasan formal tulisan/pengumuman = `-(으)므로 / -기에`!',
      },
    ],
  },

  'ko-vocab-hanja-collocation': {
    beginnerFoundation: {
      intuition:
        'Lebih dari 60% kosakata akademik TOPIK II berasal dari akar Hanja (한자어)! Artinya jika Anda hafal satu blok suku kata seperti `학`(belajar: 학생, 학교, 학원, 과학) atau `교`(pertukaran/ajaran: 학교, 교통, 교류, 교육), Anda langsung bisa menebak arti puluhan kata baru sekaligus tanpa kamus!',
      analogy:
        'Akar Hanja itu seperti blok LEGO bernilai makna tetap: `불/비/무`(tidak/tanpa) + `가능`(mungkin) = `불가능`(mustahil); `재`(ulang) + `사용`(pakai) = `재사용`(daur pakai)!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Hafalkan prefiks pembentuk makna paling produktif: `무-`(tanpa: 무료, 무인), `불/부-`(tidak: 불편, 부족), `신-`(baru: 신입, 신제품), `재-`(ulang: 재활용, 재시험).',
        'Langkah 2 (Menengah): Hafalkan sufiks penanda peran: `-적`(bersifat: 긍정적, 경제적), `-화`(menjadi/proses -isasi: 세계화, 도시화), `-자`(pelaku/orang: 소비자, 지원자), `-률`(tingkat/%: 합격률, 출석률).',
        'Langkah 3 (HOTS): Latih pasangan KOLOKASI wajib TOPIK II (Kata Benda + Kata Kerja yang berjodoh tetap): `시간을 내다`(meluangkan waktu), `관심을 기울이다`(mencurahkan perhatian), `피해를 입다`(mengalami kerugian—bukan `피해를 먹다`!).',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menggabungkan prefiks & akhiran Hanja umum untuk menebak kosakata baru.',
        sample: '무료 (gratis) · 불법 (ilegal) · 재활용 (daur ulang) · 합격자 (orang yang lulus)',
        breakdown: 'Mengurai morfem depan/belakang membuka arti bahkan pada kata yang belum pernah dilihat.',
      },
      {
        level: 'Menengah',
        focus: 'Kolokasi Kata Benda + Kata Kerja baku di soal TOPIK II No. 1–2.',
        sample: '해결책을 제시하다 (mengajukan solusi) · 영향을 미치다 (memberi pengaruh) · 노력을 기울이다 (mencurahkan usaha)',
        breakdown: 'Di soal isian, meski arti mirip, `영향을 주다/미치다` tidak boleh diganti kata kerja acak seperti `만들다`.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Membedakan sinonim bernuansa tipis berdasar register & pasangan kalimat (`유의어` TOPIK II).',
        sample: '성적을 향상시키다 (meningkatkan nilai/kemampuan)  vs  임금을 인상하다 (menaikkan upah/tarif)  vs  온도를 높이다 (menaikkan suhu)',
        breakdown: 'Ketiganya berarti "menaikkan", tapi objeknya tidak bisa sembarangan ditukar dalam bahasa Korea formal!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Homofon Hanja" (`연기`, `사정`, `부담`) & Salah Kolokasi',
        baitPattern: 'Kalimat A: "비가 와서 대회가 <u>연기되었다</u>." vs Kalimat B: "배우의 <u>연기</u>가 훌륭했다."',
        whyItTraps:
          'Tulisan Hangul dan pelafalannya sama persis (`연기`), tetapi pada kalimat A artinya "ditunda" (延期) sedangkan pada kalimat B artinya "akting" (演技) atau "asap" (煙氣)!',
        counterStrategy:
          'Jangan mengartikan kata Korea terlepas dari kata kerja tetangganya: `대회가 연기되다`(ditunda) vs `연기를 잘하다`(berakting bagus) vs `연기가 피어오르다`(asap mengepul).',
      },
    ],
  },

  'ko-studio-topik2-writing': {
    beginnerFoundation: {
      intuition:
        'Aturan paling ketat di TOPIK II 쓰기 (No. 51–54): untuk esai laporan & argumentasi (No. 53 & 54), Anda HARUS memakai gaya tulis polos akademik (`한다체`: Kata Kerja `-ㄴ/는다`, Kata Sifat `-다`, Kata Benda `-(이)다`), JANGAN memakai `-아요/어요` atau `-습니다`! Sebaliknya, No. 51 (email/pengumuman ke orang lain) memakai gaya sopan `-습니다/-아요` sesuai konteks suratnya!',
      analogy:
        'No. 53 (mendeskripsikan grafik) itu seperti mengisi blangko laporan berita yang sudah punya kalimat template baku! Anda tidak perlu mengarang bebas—cukup masukkan angka & tren grafik ke pola standar seperti `~에 따르면`, `가장 높은 비중을 차지했다`, `그 이유는 다음과 같다`!',
      stepByStepSteps: [
        'Langkah 1 (Pemula): Kuasai konversi `한다체` tanpa salah: `증가하다 → 증가했다`, `많다 → 많다`, `학생이다 → 학생이다` (di belakang kata benda berbatchim pakai `이다`, tanpa batchim `다`, contoh: `문제다`).',
        'Langkah 2 (Menengah): Hafalkan 4 blok template No. 53 (200–300 huruf): (1) Pengenalan survei (`~을 대상으로 ~에 대해 조사했다`); (2) Angka naik-turun/peringkat (`~는 ~에서 ~로 증가한 반면...`); (3) Penyebab (`이러한 변화의 원인은 다음과 같다. 첫째... 둘째...`).',
        'Langkah 3 (HOTS): Untuk Esai No. 54 (600–700 huruf), tulis dengan spasi kotak 원고지 yang rapi, hindari gaya percakapan (`진짜`, `우리`, `저는`), dan jawab seluruh 3 sub-pertanyaan dari soal dalam 3 paragraf isi yang seimbang!',
      ],
    },
    masteryLadder: [
      {
        level: 'Pemula',
        focus: 'Menggunakan `한다체` secara konsisten + melengkapi rumpang No. 51–52 dengan pas.',
        sample: '최근 5년간 1인 가구의 수가 꾸준히 증가하였다.',
        breakdown: 'Perhatikan akhiran `-였다 / -았다 / -ㄴ다` tanpa `-습니다`.',
      },
      {
        level: 'Menengah',
        focus: 'Menghubungkan data grafik dengan penyebab di No. 53 dalam 200–300 huruf.',
        sample: '2015년 20%였던 비율이 2023년에는 45%로 두 배 이상 늘어난 것으로 나타났다.',
        breakdown: 'Rumus `~였던 A가 ~년에는 B로 증가한 것으로 나타났다` sangat bernilai tinggi di No. 53.',
      },
      {
        level: 'Mahir & HOTS',
        focus: 'Esai No. 54 bernuansa objektif (`-다고 볼 수 있다`, `-기 마련이다`, `-에 불과하다`) + menjawab semua 3 poin rubrik.',
        sample: '기술의 발전이 편의를 가져다준 것은 사실이나, 무분별한 의존은 오히려 사고력의 저하를 초래할 수 있다.',
        breakdown: 'Menyeimbangkan konsesi (`~것은 사실이나`) dan analisis kritis (`초래할 수 있다`) secara objektif tanpa kata ganti `나/저`!',
      },
    ],
    hotsBreakdown: [
      {
        trapName: 'Jebakan "Campur Gaya Bahasa (`-습니다` di No. 53/54)" & "Lupa Sub-Pertanyaan No. 54"',
        baitPattern: 'Peserta menulis panjang 600 huruf di No. 54 memakai `-ㅂ니다/습니다`, atau hanya menjawab 2 dari 3 poin tanya pada instruksi soal.',
        whyItTraps:
          'Mencampur `-습니다` ke esai No. 53/54 langsung memotong nilai tata bahasa & gaya tulis, sedangkan melewatkan 1 sub-pertanyaan di No. 54 membatasi nilai Isi (`내용`) di bawah 50%!',
        counterStrategy:
          'Beri kotak angka `1 · 2 · 3` pada 3 pertanyaan pengarah di lembar soal No. 54 sebelum menulis, dan pastikan tiap paragraf memakai ekor `-다 / -ㄴ다 / -이다`!',
      },
    ],
  },
};
