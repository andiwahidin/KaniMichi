/**
 * Official-format Productive (Speaking & Writing) Question Bank
 * - TOEFL iBT (3 unique full sets: 4 Speaking tasks + 2 Writing tasks per package)
 * - IELTS Academic (3 unique full sets: 2 Academic Writing tasks + 3 Speaking parts per package)
 *
 * Every task carries official ETS / IELTS rubric criteria, realistic prep/speak timers or
 * minimum word counts, multi-modal stimuli (campus notices, academic readings, counter-lectures,
 * structured data tables, examiner audio prompts, cue cards), and Bahasa Indonesia strategy guides.
 */

export const TOEFL_IBT_SPEAKING_RUBRIC = [
  {
    id: 'delivery',
    name: 'Delivery (Pelafalan & Kelancaran)',
    description: 'Kejelasan pengucapan, intonasi alami, tempo berbicara stabil, dan minim jeda ragu-ragu.',
  },
  {
    id: 'language-use',
    name: 'Language Use (Tata Bahasa & Kosakata)',
    description: 'Ketepatan struktur kalimat kompleks, pilihan kata akademik, dan kontrol grammar saat berbicara spontan.',
  },
  {
    id: 'topic-development',
    name: 'Topic Development (Pengembangan & Sintesis)',
    description: 'Kelengkapan alasan/contoh (Independent) atau akurasi merangkum bacaan dan audio kuliah (Integrated).',
  },
];

export const TOEFL_IBT_WRITING_RUBRIC = [
  {
    id: 'task-development',
    name: 'Task Fulfillment & Synthesis',
    description: 'Ketepatan menghubungkan argumen kuliah dengan teks bacaan (Integrated) atau kontribusi gagasan orisinal pada diskusi kelas.',
  },
  {
    id: 'organization',
    name: 'Organization & Coherence',
    description: 'Alur paragraf logis, penggunaan penanda transisi yang tepat, serta kejelasan perkembangan ide.',
  },
  {
    id: 'language-accuracy',
    name: 'Language Use & Mechanics',
    description: 'Variasi struktur kalimat, ketepatan diksi akademik, tata bahasa, dan ejaan/tanda baca.',
  },
];

export const IELTS_WRITING_TASK1_RUBRIC = [
  {
    id: 'task-achievement',
    name: 'Task Achievement',
    description: 'Mencakup ringkasan tren utama (overview), perbandingan data kunci yang akurat, dan memenuhi minimal 150 kata tanpa opini pribadi.',
  },
  {
    id: 'coherence-cohesion',
    name: 'Coherence & Cohesion',
    description: 'Pengelompokan data secara logis antar paragraf dan penggunaan penghubung perbandingan yang alami.',
  },
  {
    id: 'lexical-resource',
    name: 'Lexical Resource',
    description: 'Variasi kosakata deskripsi tren/grafik (surge, plateau, proportion, overtake) dengan kolokasi akurat.',
  },
  {
    id: 'grammatical-range',
    name: 'Grammatical Range & Accuracy',
    description: 'Ragam kalimat majemuk, bentuk lampau/perbandingan yang tepat, dan minim kesalahan tata bahasa.',
  },
];

export const IELTS_WRITING_TASK2_RUBRIC = [
  {
    id: 'task-response',
    name: 'Task Response',
    description: 'Menjawab seluruh bagian pertanyaan secara tuntas dengan posisi (thesis) jelas, argumen berkembang, dan minimal 250 kata.',
  },
  {
    id: 'coherence-cohesion',
    name: 'Coherence & Cohesion',
    description: 'Struktur esai akademik rapi (pendahuluan, paragraf isi terfokus, simpulan) dan kohesi kalimat yang halus.',
  },
  {
    id: 'lexical-resource',
    name: 'Lexical Resource',
    description: 'Ketepatan kosakata akademik formal, variasi sinonim, dan minim pengulangan kata dasar.',
  },
  {
    id: 'grammatical-range',
    name: 'Grammatical Range & Accuracy',
    description: 'Penggunaan klausa kompleks, kondisional, kalimat pasif, dan tanda baca yang konsisten akurat.',
  },
];

export const IELTS_SPEAKING_RUBRIC = [
  {
    id: 'fluency-coherence',
    name: 'Fluency & Coherence',
    description: 'Berbicara mengalir tanpa jeda panjang, mampu mengembangkan jawaban dengan penanda wacana yang natural.',
  },
  {
    id: 'lexical-resource',
    name: 'Lexical Resource',
    description: 'Keluwesan penggunaan idiom/kolokasi alami dan kemampuan parafrase saat membahas topik abstrak.',
  },
  {
    id: 'grammatical-range',
    name: 'Grammatical Range & Accuracy',
    description: 'Kontrol tenses dan struktur kalimat kompleks saat berbicara spontan.',
  },
  {
    id: 'pronunciation',
    name: 'Pronunciation',
    description: 'Kejelasan artikulasi bunyi, tekanan kata (word stress), dan intonasi kalimat yang mudah dipahami.',
  },
];

// ============================================================================
// TOEFL iBT Productive Sets (Paket 1, 2, 3)
// Each set: 4 Speaking Tasks (16 min) + 2 Writing Tasks (29 min)
// ============================================================================

export const TOEFL_IBT_PRODUCTIVE_SETS = [
  // ------------------------------ SET 1 ------------------------------
  {
    speaking: [
      {
        subTypeId: 'ibt-speak-independent',
        subTypeLabel: 'Speaking Task 1: Independent Choice',
        prepTimeSec: 15,
        speakTimeSec: 45,
        stimulus: {
          kind: 'audio',
          title: 'Speaking Task 1 · Independent Prompt',
          subtitle: '15 detik persiapan · 45 detik berbicara',
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'narrator',
              text: 'Some universities require first-year students to live in campus dormitories, while others allow freshmen to live off campus from the very beginning. Which policy do you think is better for first-year students, and why? Include specific details and examples to support your opinion.',
            },
          ],
        },
        prompt:
          'Some universities require first-year students to live in campus dormitories, while others allow freshmen to live off campus immediately. Which policy do you think is better, and why?',
        promptSub:
          'Waktu persiapan resmi 15 detik, waktu berbicara 45 detik. Nyatakan pilihan dengan tegas dan berikan 2 alasan spesifik.',
        sampleOutlineId:
          'Struktur skor tinggi (26–30): (1) Kalimat pembuka langsung memilih satu posisi; (2) Alasan 1 + contoh konkret (mis. akses cepat ke perpustakaan/komunitas belajar); (3) Alasan 2 + contoh (mis. adaptasi sosial lebih mudah); (4) Penutup singkat 1 kalimat.',
        explanationId:
          'Pada TOEFL iBT Task 1, penguji menilai kejelasan posisi, dua alasan yang dikembangkan dengan contoh nyata, serta kelancaran berbicara tanpa jeda panjang dalam 45 detik.',
      },
      {
        subTypeId: 'ibt-speak-campus',
        subTypeLabel: 'Speaking Task 2: Integrated Campus Situation',
        prepTimeSec: 30,
        speakTimeSec: 60,
        stimulus: {
          kind: 'notice',
          title: 'Speaking Task 2 · Campus Announcement + Student Dialogue',
          subtitle: 'Baca pengumuman kampus, lalu dengarkan tanggapan mahasiswa (30d persiapan · 60d berbicara)',
          paragraphs: [
            'NOTICE FROM THE UNIVERSITY LIBRARY ADMINISTRATION: Beginning next semester, the Main Science Library will convert its entire third floor from individual quiet study carrels into collaborative group-work rooms equipped with whiteboards and large monitors.',
            'Administrators state that engineering and biology courses increasingly require team projects, and the renovated third floor will give student groups a modern space to rehearse presentations without disturbing readers on the first two floors.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Narrator',
              role: 'narrator',
              text: 'Now listen to two students discussing the library announcement.',
            },
            {
              speaker: 'Maya',
              role: 'female',
              text: 'Did you see that notice about the Science Library? Honestly, I think converting the whole third floor into group rooms is a big mistake.',
            },
            {
              speaker: 'Daniel',
              role: 'male',
              text: 'Really? Do you not think we need more spaces for team projects?',
            },
            {
              speaker: 'Maya',
              role: 'female',
              text: 'Sure, group spaces are nice, but the third floor is the only truly silent area left in the entire building! The first two floors are always noisy because of the café and printers. During midterm week, students who need total concentration will have nowhere left to study.',
            },
            {
              speaker: 'Daniel',
              role: 'male',
              text: 'That is a fair point. What about the argument that teams need rooms with monitors?',
            },
            {
              speaker: 'Maya',
              role: 'female',
              text: 'The Student Union building already has twelve conference rooms with projectors that sit half-empty most afternoons. Instead of tearing down quiet desks, the university should just let students reserve those rooms online.',
            },
          ],
        },
        prompt:
          'The woman expresses her opinion about the library renovation plan. State her opinion and explain the two reasons she gives for holding that opinion.',
        promptSub:
          'Waktu persiapan 30 detik, berbicara 60 detik. Fokus melaporkan pendapat pembicara wanita, bukan opini pribadi Anda.',
        sampleOutlineId:
          'Alur wajib Task 2: (1) Ringkas pengumuman dalam 1–2 kalimat (renovasi lantai 3 jadi ruang kelompok); (2) Nyatakan sikap Maya (menolak); (3) Alasan 1: lantai 3 adalah satu-satunya zona sunyi sejati karena lantai 1–2 bising; (4) Alasan 2: gedung Student Union sudah punya 12 ruang rapat kosong yang cukup dibuka reservasi daringnya.',
        explanationId:
          'Task 2 menuntut Anda merangkum inti pengumuman secara singkat (10–15 detik) lalu mengalokasikan sebagian besar waktu (45 detik) untuk menjelaskan 2 alasan mahasiswa dalam audio.',
      },
      {
        subTypeId: 'ibt-speak-academic-read',
        subTypeLabel: 'Speaking Task 3: Integrated Academic Concept',
        prepTimeSec: 30,
        speakTimeSec: 60,
        stimulus: {
          kind: 'passage',
          title: 'Speaking Task 3 · Academic Reading + Lecture Example',
          subtitle: 'Psychology Concept: Choice Overload (30d persiapan · 60d berbicara)',
          paragraphs: [
            'CHOICE OVERLOAD: While consumers generally assume that having more options leads to greater satisfaction, behavioral psychologists have documented a phenomenon known as choice overload.',
            'When individuals are confronted with an excessively large assortment of similar alternatives, the mental effort required to compare attributes rises sharply. As a result, people frequently delay making a decision altogether or feel less satisfied with the option they eventually select because they worry a rejected alternative might have been superior.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'male',
              text: 'To see choice overload in action, consider a famous field study conducted in an upscale grocery store. On one Saturday, researchers set up a tasting booth displaying twenty-four different flavors of gourmet fruit jam. Plenty of shoppers stopped to sample the jams because the huge display looked exciting. However, when researchers checked the sales receipts, only three percent of those shoppers actually bought a jar.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'The following weekend, the researchers reduced the display to just six flavors of jam. Slightly fewer people stopped at the table, yet thirty percent of those who tasted ended up purchasing a jar—ten times higher than before. With only six options, shoppers could easily evaluate the flavors without feeling overwhelmed or second-guessing their choice.',
            },
          ],
        },
        prompt:
          'Using the professor’s example of the grocery store jam study, explain the concept of choice overload.',
        promptSub:
          'Waktu persiapan 30 detik, berbicara 60 detik. Definisikan konsep dari bacaan secara ringkas lalu jabarkan eksperimen selai dari kuliah.',
        sampleOutlineId:
          'Alur wajib Task 3: (1) Definisi Choice Overload dari bacaan (terlalu banyak pilihan membuat evaluasi berat sehingga orang menunda keputusan/kurang puas); (2) Eksperimen 24 rasa selai: banyak yang berhenti mencicipi, tetapi hanya 3% yang membeli; (3) Eksperimen 6 rasa selai: lebih mudah dibandingkan sehingga 30% membeli (10× lebih tinggi).',
        explanationId:
          'Pada Task 3, tunjukkan keterkaitan eksplisit antara teori di teks bacaan dan angka kunci pada contoh kuliah (24 rasa → 3% beli vs 6 rasa → 30% beli).',
      },
      {
        subTypeId: 'ibt-speak-lecture',
        subTypeLabel: 'Speaking Task 4: Academic Lecture Summary',
        prepTimeSec: 20,
        speakTimeSec: 60,
        stimulus: {
          kind: 'audio',
          title: 'Speaking Task 4 · Biology Lecture (Desert Plant Adaptations)',
          subtitle: 'Dengarkan potongan kuliah biologi (20d persiapan · 60d berbicara)',
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'female',
              text: 'Surviving in arid deserts requires plants to solve two urgent challenges: capturing rare rainfall and preventing moisture from evaporating under intense sunlight. Today let us look at two distinct structural adaptations desert plants use to conserve water.',
            },
            {
              speaker: 'Professor',
              role: 'female',
              text: 'First, many desert plants develop shallow, wide-spreading root systems rather than deep taproots. The saguaro cactus, for instance, extends a dense web of roots just a few centimeters beneath the soil surface across an area several meters wide. When a brief desert rainstorm arrives, those shallow roots absorb massive quantities of rainwater before the desert sun can evaporate it back into the air.',
            },
            {
              speaker: 'Professor',
              role: 'female',
              text: 'Second, desert plants minimize moisture loss through specialized leaf modifications. Instead of broad green leaves that lose water rapidly through tiny pores, plants such as the creosote bush produce tiny leaves coated with a thick, waxy resin. This waxy layer acts like a protective seal that reflects harsh sunlight and dramatically slows down evaporation during scorching afternoons.',
            },
          ],
        },
        prompt:
          'Using the examples of the saguaro cactus and the creosote bush, explain two ways desert plants adapt to conserve water.',
        promptSub:
          'Waktu persiapan 20 detik, berbicara 60 detik. Rangkum kedua adaptasi beserta contoh spesifik dari dosen secara terstruktur.',
        sampleOutlineId:
          'Alur wajib Task 4: (1) Pengantar topik kuliah (2 adaptasi tanaman gurun menyimpan air); (2) Poin 1: akar dangkal & melebar — contoh kaktus saguaro menyerap hujan singkat sebelum menguap; (3) Poin 2: modifikasi daun kecil berlapis lilin — contoh creosote bush memantulkan sinar matahari dan memperlambat penguapan.',
        explanationId:
          'Task 4 tidak memiliki teks bacaan. Catat dua sub-poin utama beserta nama contoh spesifik (saguaro cactus & creosote bush) agar sintesis lisan terdengar runtut.',
      },
    ],
    writing: [
      {
        subTypeId: 'ibt-write-integrated',
        subTypeLabel: 'Writing Task 1: Integrated Reading & Lecture',
        minWords: 150,
        recommendedMin: 20,
        stimulus: {
          kind: 'passage',
          title: 'Integrated Writing · Reading Passage + Counter-Argument Lecture',
          subtitle: 'Topic: Four-Day Workweek Policy (Rekomendasi 20 menit · Min. 150 kata)',
          paragraphs: [
            'READING PASSAGE: In recent years, numerous corporations and municipal governments have considered shifting from the traditional five-day workweek to a compressed four-day workweek in which employees work slightly longer daily shifts for the same salary. Proponents identify three major benefits of this transition.',
            'First, supporters argue that a four-day schedule significantly boosts overall company productivity. With one fewer day on the calendar, teams eliminate unnecessary meetings, stay focused during core hours, and complete the same workload more efficiently.',
            'Second, advocates claim that the four-day workweek dramatically reduces corporate operating costs. Closing office buildings for an extra day each week lowers electricity consumption for lighting, heating, and cooling, while also cutting daily maintenance expenses.',
            'Third, proponents contend that giving workers a guaranteed three-day weekend improves employee morale and retention. Workers enjoy healthier work-life balance, take fewer sick days, and feel greater loyalty toward their employers.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'male',
              text: 'While the four-day workweek sounds appealing in theory, real-world trials show that its promised advantages rarely hold up across most industries.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'First, regarding productivity, compressing forty hours of work into four ten-hour days often leads to severe mental fatigue during the final two hours of each shift. Studies of technical and medical teams reveal that error rates rise sharply after eight hours, forcing employees to spend extra time fixing mistakes rather than producing higher output.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'Second, the expected savings in utility and operating costs seldom materialize for customer-facing businesses. Banks, logistics firms, and hospitals cannot simply shut their doors on Fridays. Instead, they must rotate staff schedules across all five days, keeping buildings fully lit, heated, and staffed throughout the entire week.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'Finally, although employees initially welcome a three-day weekend, morale often declines once workers experience the strain of ten-hour workdays. Parents struggle to handle school pickups and evening family routines, and many employees report feeling too exhausted on Friday just to recover from the grueling week.',
            },
          ],
        },
        prompt:
          'Summarize the points made in the lecture, being sure to explain how they cast doubt on the specific points made in the reading passage.',
        promptSub:
          'Target resmi 150–225 kata (minimal 150 kata). Fokus membandingkan 3 argumen teks bacaan dengan sanggahan dosen — jangan tambahkan opini pribadi.',
        sampleOutlineId:
          'Struktur 4 paragraf ideal: (1) Intro singkat menyatakan dosen meragukan 3 klaim pro empat hari kerja; (2) Body 1: Produktivitas vs kelelahan 10 jam kerja & lonjakan kesalahan; (3) Body 2: Penghematan listrik/gedung vs bisnis layanan (bank/RS) yang tetap harus buka 5 hari dengan rotasi staf; (4) Body 3: Moral & keseimbangan hidup vs kesulitan orang tua menjemput anak dan kelelahan ekstrem.',
        explanationId:
          'Pada TOEFL iBT Integrated Writing, akurasi merangkum sanggahan dosen terhadap ketiga poin bacaan adalah faktor penentu utama skor 25–30.',
      },
      {
        subTypeId: 'ibt-write-discussion',
        subTypeLabel: 'Writing Task 2: Academic Discussion',
        minWords: 100,
        recommendedMin: 10,
        stimulus: {
          kind: 'notice',
          title: 'Academic Discussion Board · Urban Policy Seminar',
          subtitle: 'Rekomendasi 10 menit · Min. 100 kata',
          paragraphs: [
            'DR. HANNAH LIN (Professor): This week we are examining how rapidly growing cities should allocate limited municipal transportation budgets. Should city governments prioritize expanding public transit networks such as subways and electric buses, or should they invest primarily in widening highways and building more parking infrastructure for private vehicles? Why?',
            'KEVIN (Student): I strongly favor expanding public transit. Widening highways rarely solves traffic congestion in the long run because more lanes simply encourage more residents to buy and drive cars. A reliable bus and rail system moves far more people using less land and cuts urban air pollution.',
            'PRIYA (Student): While public transit works well in dense city centers, many suburban commuters live far from train stations and rely on cars for work and family errands. Upgrading road intersections and adding park-and-ride lots helps residents immediately while transit projects often take a decade to finish.',
          ],
        },
        prompt:
          'Write a post responding to the professor’s question. In your response, you should express and support your personal opinion and make a clear contribution to the discussion in your own words.',
        promptSub:
          'Target resmi minimal 100 kata (ideal 120–160 kata). Tanggapi poin Kevin atau Priya lalu tambahkan argumen baru yang orisinal.',
        sampleOutlineId:
          'Struktur efektif (120–160 kata): (1) Nyatakan posisi tegas sambil merujuk argumen Kevin/Priya; (2) Tambahkan perspektif baru (mis. kesetaraan akses ekonomi bagi mahasiswa/pekerja berpenghasilan menengah atau sistem feeder bus bagi kawasan pinggiran); (3) Contoh konkret kota atau dampak jangka panjang.',
        explanationId:
          'Writing for an Academic Discussion menggantikan Independent Essay lama sejak 2023. Penguji menilai kontribusi gagasan baru yang relevan dengan diskusi kelas serta ketepatan bahasa dalam 10 menit.',
      },
    ],
  },

  // ------------------------------ SET 2 ------------------------------
  {
    speaking: [
      {
        subTypeId: 'ibt-speak-independent',
        subTypeLabel: 'Speaking Task 1: Independent Choice',
        prepTimeSec: 15,
        speakTimeSec: 45,
        stimulus: {
          kind: 'audio',
          title: 'Speaking Task 1 · Independent Prompt',
          subtitle: '15 detik persiapan · 45 detik berbicara',
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'narrator',
              text: 'Do you agree or disagree with the following statement? University students should be required to take at least one course outside their major field of study every year. Use specific reasons and examples to support your response.',
            },
          ],
        },
        prompt:
          'Do you agree or disagree that university students should be required to take at least one course outside their major every year? Explain your position with specific reasons and examples.',
        promptSub:
          'Waktu persiapan 15 detik, berbicara 45 detik. Pilih setuju atau tidak setuju secara lugas dan lengkapi dengan contoh spesifik.',
        sampleOutlineId:
          'Struktur 45 detik: (1) Posisi jelas (Setuju/Tidak setuju); (2) Alasan 1 + contoh (mis. mahasiswa teknik mengambil kelas etika/komunikasi untuk presentasi profesional); (3) Alasan 2 + contoh (membuka minat lintas disiplin atau inovasi riset).',
        explanationId:
          'Hindari menghabiskan terlalu banyak waktu mengulang pertanyaan. Langsung masuk ke pernyataan sikap dan dua contoh konkret.',
      },
      {
        subTypeId: 'ibt-speak-campus',
        subTypeLabel: 'Speaking Task 2: Integrated Campus Situation',
        prepTimeSec: 30,
        speakTimeSec: 60,
        stimulus: {
          kind: 'notice',
          title: 'Speaking Task 2 · Campus Newspaper Letter + Student Dialogue',
          subtitle: 'Baca surat mahasiswa, lalu dengarkan dialog (30d persiapan · 60d berbicara)',
          paragraphs: [
            'LETTER TO THE CAMPUS NEWSPAPER: The university should ban motorized electric scooters from all pedestrian pathways on campus. Over the past term, several students have narrowly avoided collisions between classes when riders weave rapidly through crowded walkways.',
            'Requiring riders to park scooters at designated racks along the outer campus perimeter would immediately make sidewalks safer and preserve the peaceful atmosphere of the central quad.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Narrator',
              role: 'narrator',
              text: 'Now listen to two students discussing the letter.',
            },
            {
              speaker: 'Liam',
              role: 'male',
              text: 'I just read this letter proposing a total ban on electric scooters inside campus. I actually disagree with banning them completely.',
            },
            {
              speaker: 'Chloe',
              role: 'female',
              text: 'Even though people ride them so fast between lectures?',
            },
            {
              speaker: 'Liam',
              role: 'male',
              text: 'Well, the problem is speed, not the scooters themselves. Our campus is huge—it takes twenty minutes on foot to get from the chemistry lab to the economics hall, and we only get a ten-minute break between classes. Scooters are the only realistic way many students make it on time.',
            },
            {
              speaker: 'Chloe',
              role: 'female',
              text: 'So how would you prevent accidents on crowded sidewalks?',
            },
            {
              speaker: 'Liam',
              role: 'male',
              text: 'Instead of a ban, the university could paint dedicated scooter lanes along the main pathways and enforce a strict speed limit with campus security. That keeps pedestrians safe without punishing responsible commuters.',
            },
          ],
        },
        prompt:
          'The man expresses his opinion about the proposal in the letter. State his opinion and explain the reasons he gives for holding that opinion.',
        promptSub:
          'Waktu persiapan 30 detik, berbicara 60 detik. Ringkas usulan pelarangan skuter lalu jelaskan dua alasan keberatan Liam.',
        sampleOutlineId:
          'Alur Task 2: (1) Ringkas surat (usulan larangan total skuter listrik di jalur pejalan kaki kampus); (2) Sikap Liam: tidak setuju larangan total; (3) Alasan 1: kampus sangat luas, jarak antar gedung 20 menit jalan kaki sedangkan jeda kuliah hanya 10 menit; (4) Alasan 2: masalahnya kecepatan, cukup buat jalur khusus skuter dan batas kecepatan resmi.',
        explanationId:
          'Pastikan Anda menyebut alternatif solusi yang diajukan pembicara pria (jalur khusus + batas kecepatan) karena itu merupakan inti alasan keduanya.',
      },
      {
        subTypeId: 'ibt-speak-academic-read',
        subTypeLabel: 'Speaking Task 3: Integrated Academic Concept',
        prepTimeSec: 30,
        speakTimeSec: 60,
        stimulus: {
          kind: 'passage',
          title: 'Speaking Task 3 · Academic Reading + Lecture Example',
          subtitle: 'Ecology Concept: Keystone Species (30d persiapan · 60d berbicara)',
          paragraphs: [
            'KEYSTONE SPECIES: Within any ecological community, certain organisms exert an influence on ecosystem stability that is far greater than their relatively small population size would suggest. Ecologists refer to such organisms as keystone species.',
            'Because a keystone species regulates prey populations or reshapes physical habitats, removing it from an environment triggers a chain reaction that can cause the entire community to lose biodiversity or collapse.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'female',
              text: 'A classic example of a keystone species is the sea otter along the Pacific coast of North America. Sea otters are never the most numerous animals in coastal waters, yet they keep the entire underwater kelp forest healthy.',
            },
            {
              speaker: 'Professor',
              role: 'female',
              text: 'Sea otters feed heavily on sea urchins, which in turn graze on giant kelp. When fur hunting drastically reduced sea otter populations in the nineteenth century, sea urchin numbers exploded unchecked. The urchins chewed through the bases of the kelp plants, turning lush underwater forests into barren rocky flats. Once the kelp vanished, dozens of fish and crab species that depended on the kelp for food and shelter disappeared as well.',
            },
          ],
        },
        prompt:
          'Using the professor’s example of sea otters, explain the concept of a keystone species.',
        promptSub:
          'Waktu persiapan 30 detik, berbicara 60 detik. Jelaskan hubungan rantai sebab-akibat: berang-berang laut → bulu babi → hutan kelp → keanekaragaman ikan.',
        sampleOutlineId:
          'Alur Task 3: (1) Definisi Keystone Species (spesies berpopulasi kecil namun sangat vital menjaga keseimbangan ekosistem); (2) Contoh sea otter (berang-berang laut) yang memangsa bulu babi (sea urchins); (3) Saat populasi otter turun karena perburuan, bulu babi meledak dan menghabiskan hutan kelp sehingga puluhan spesies ikan dan kepiting ikut hilang.',
        explanationId:
          'Urutan kausalitas (otter turun → urchin naik → kelp rusak → spesies lain lenyap) sangat penting untuk mendapatkan skor penuh pada Topic Development.',
      },
      {
        subTypeId: 'ibt-speak-lecture',
        subTypeLabel: 'Speaking Task 4: Academic Lecture Summary',
        prepTimeSec: 20,
        speakTimeSec: 60,
        stimulus: {
          kind: 'audio',
          title: 'Speaking Task 4 · Business Lecture (Pricing Strategies for New Products)',
          subtitle: 'Dengarkan potongan kuliah bisnis (20d persiapan · 60d berbicara)',
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'male',
              text: 'When a company launches a brand-new product, setting the right initial price is one of its hardest decisions. Marketing managers typically rely on two contrasting pricing strategies depending on their market goals.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'The first approach is called price skimming. Here, a company sets a very high introductory price to capture revenue from eager early adopters who are willing to pay a premium for innovation. For example, when an electronics firm releases a cutting-edge smartphone, technology enthusiasts gladly buy it immediately at full price. Months later, once competitors appear, the firm gradually lowers the price to attract more budget-conscious shoppers.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'The second approach is penetration pricing, which does the exact opposite. A business launches its product at an unusually low price to build a large customer base rapidly and discourage rivals from entering. Think of a new video streaming service offering an introductory subscription far below established platforms. Once millions of subscribers become accustomed to the service, the company slowly raises fees to earn steady profits.',
            },
          ],
        },
        prompt:
          'Using the points and examples from the lecture, explain the two pricing strategies companies use when launching new products.',
        promptSub:
          'Waktu persiapan 20 detik, berbicara 60 detik. Jelaskan price skimming (smartphone) dan penetration pricing (layanan streaming).',
        sampleOutlineId:
          'Alur Task 4: (1) Pengantar 2 strategi harga produk baru; (2) Price Skimming: harga awal sangat tinggi menyasar early adopters lalu turun bertahap (contoh: smartphone terbaru); (3) Penetration Pricing: harga awal sangat rendah untuk cepat meraih basis pelanggan besar lalu naik perlahan (contoh: layanan video streaming).',
        explanationId:
          'Sebutkan kedua istilah kunci (price skimming & penetration pricing) serta mekanisme perubahan harga keduanya seiring waktu.',
      },
    ],
    writing: [
      {
        subTypeId: 'ibt-write-integrated',
        subTypeLabel: 'Writing Task 1: Integrated Reading & Lecture',
        minWords: 150,
        recommendedMin: 20,
        stimulus: {
          kind: 'passage',
          title: 'Integrated Writing · Reading Passage + Counter-Argument Lecture',
          subtitle: 'Topic: Vertical Farming in Cities (Rekomendasi 20 menit · Min. 150 kata)',
          paragraphs: [
            'READING PASSAGE: Vertical farming—growing crops indoors on stacked layers inside urban skyscrapers—has been widely praised as a revolutionary solution to global food security. Advocates emphasize three decisive advantages over conventional outdoor agriculture.',
            'First, proponents highlight that vertical farms drastically cut transportation emissions. Because produce is harvested inside the same city where consumers live, food no longer needs to be shipped thousands of kilometers in refrigerated trucks.',
            'Second, supporters argue that vertical farms protect crops completely from extreme weather and pests. Inside climate-controlled rooms, harvests remain predictable year-round without requiring chemical pesticides.',
            'Third, advocates claim that indoor vertical systems conserve up to ninety percent more water than open-field farms because hydroponic irrigation recycles unused moisture continuously.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'female',
              text: 'Although vertical farming has generated enormous media excitement, agricultural scientists warn that its environmental and practical benefits are seriously overstated.',
            },
            {
              speaker: 'Professor',
              role: 'female',
              text: 'First, look closely at total carbon emissions. Outdoor farms receive free sunlight, whereas stacked indoor farms require thousands of high-intensity LED lights and climate-control fans running around the clock. Unless a city relies entirely on renewable power, generating all that electricity produces far more greenhouse gas than shipping field-grown vegetables by truck.',
            },
            {
              speaker: 'Professor',
              role: 'female',
              text: 'Second, indoor farms can only grow a narrow selection of fast-growing leafy greens and herbs profitably. Staple calorie crops that feed humanity—such as wheat, rice, and corn—grow too tall, need intense light, and yield too little value per square meter to ever survive economically in urban skyscrapers.',
            },
            {
              speaker: 'Professor',
              role: 'female',
              text: 'Third, while hydroponic systems do save water, maintaining sterile indoor facilities requires massive upfront construction materials, nutrient minerals mined elsewhere, and costly urban real estate, making the final produce too expensive for ordinary families rather than solving food security.',
            },
          ],
        },
        prompt:
          'Summarize the points made in the lecture, being sure to explain how they challenge the specific claims made in the reading passage.',
        promptSub:
          'Target minimal 150 kata (ideal 180–230 kata). Paparkan 3 sanggahan dosen terhadap klaim emisi transportasi, perlindungan panen/jenis tanaman, dan efisiensi biaya/sumber daya.',
        sampleOutlineId:
          'Struktur 4 paragraf: (1) Intro; (2) Emisi transportasi rendah vs konsumsi listrik masif lampu LED & pendingin 24 jam; (3) Panen stabil bebas hama vs terbatas hanya sayur daun/herba, tidak ekonomis untuk pangan pokok seperti gandum/beras/jagung; (4) Hemat air vs biaya lahan kota, konstruksi, dan harga jual terlalu mahal untuk masyarakat luas.',
        explanationId:
          'Gunakan kata kerja pelaporan yang bervariasi (The lecturer counters, challenges, points out, argues that...) agar esai sintesis terdengar akademik.',
      },
      {
        subTypeId: 'ibt-write-discussion',
        subTypeLabel: 'Writing Task 2: Academic Discussion',
        minWords: 100,
        recommendedMin: 10,
        stimulus: {
          kind: 'notice',
          title: 'Academic Discussion Board · Education Technology Seminar',
          subtitle: 'Rekomendasi 10 menit · Min. 100 kata',
          paragraphs: [
            'DR. MARCUS REED (Professor): Many high schools are debating whether students should be allowed to use generative AI tools while drafting research papers and homework assignments. Should schools integrate AI literacy into coursework with clear guidelines, or should they prohibit AI tools on assignments to protect foundational writing skills?',
            'SOFIA (Student): Schools should teach students how to use AI responsibly rather than banning it. Graduates will inevitably encounter AI in university and modern workplaces, so learning how to fact-check AI outputs and revise arguments critically is an essential skill.',
            'NOAH (Student): If teenagers rely on automated tools before mastering how to structure paragraphs and think independently, their critical reasoning will suffer. At the high school level, keeping core writing assignments AI-free ensures students genuinely build their own voice.',
          ],
        },
        prompt:
          'Write a post responding to the professor’s question. Express and support your own view while engaging thoughtfully with your classmates’ arguments.',
        promptSub:
          'Target minimal 100 kata dalam 10 menit. Tanggapi Sofia atau Noah dan tawarkan alasan atau kebijakan kelas yang konkret.',
        sampleOutlineId:
          'Struktur 120–160 kata: (1) Tanggapi poin Noah/Sofia secara spesifik; (2) Ajukan gagasan orisinal (mis. pendekatan bertahap: draf awal dan ujian tulis di kelas tanpa AI, namun AI diperbolehkan pada tahap riset/revisi dengan log sitasi); (3) Jelaskan mengapa pendekatan ini menjaga nalar kritis sekaligus kesiapan karier.',
        explanationId:
          'Pastikan Anda tidak sekadar mengulang argumen Sofia atau Noah, tetapi menambah sudut pandang baru yang memperkaya diskusi seminar.',
      },
    ],
  },

  // ------------------------------ SET 3 ------------------------------
  {
    speaking: [
      {
        subTypeId: 'ibt-speak-independent',
        subTypeLabel: 'Speaking Task 1: Independent Choice',
        prepTimeSec: 15,
        speakTimeSec: 45,
        stimulus: {
          kind: 'audio',
          title: 'Speaking Task 1 · Independent Prompt',
          subtitle: '15 detik persiapan · 45 detik berbicara',
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'narrator',
              text: 'When preparing for an important exam, some students prefer to study alone in a quiet space, whereas others prefer to study with a small group of classmates. Which method do you prefer, and why? Give specific details and examples.',
            },
          ],
        },
        prompt:
          'When preparing for an important exam, do you prefer to study alone or with a small group of classmates? Explain why with specific reasons and examples.',
        promptSub:
          'Waktu persiapan 15 detik, berbicara 45 detik. Sampaikan pilihan dengan jelas, 2 alasan kuat, dan 1 contoh nyata.',
        sampleOutlineId:
          'Alur 45 detik: (1) Pilih salah satu secara tegas; (2) Alasan 1 (kendali tempo belajar/fokus atau diskusi sudut pandang baru); (3) Contoh konkret pengalaman ujian terakhir; (4) Penutup ringkas.',
        explanationId:
          'Jaga tempo berbicara tetap mantap; gunakan penanda transisi sederhana (First of all, For example, On top of that) agar alur mudah diikuti.',
      },
      {
        subTypeId: 'ibt-speak-campus',
        subTypeLabel: 'Speaking Task 2: Integrated Campus Situation',
        prepTimeSec: 30,
        speakTimeSec: 60,
        stimulus: {
          kind: 'notice',
          title: 'Speaking Task 2 · Campus Dining Policy + Student Dialogue',
          subtitle: 'Baca pengumuman kampus, lalu dengarkan tanggapan mahasiswa (30d persiapan · 60d berbicara)',
          paragraphs: [
            'UNIVERSITY DINING SERVICES ANNOUNCEMENT: Starting October 1, all campus cafeterias will eliminate disposable paper and plastic takeout containers. Students wishing to take meals out of the dining hall will be required to purchase a ten-dollar reusable container that can be exchanged for a sanitized box at each visit.',
            'Dining administrators estimate the program will cut campus landfill waste by forty percent and save money previously spent buying single-use packaging.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Narrator',
              role: 'narrator',
              text: 'Now listen to two students discussing the announcement.',
            },
            {
              speaker: 'Elena',
              role: 'female',
              text: 'I am actually really glad Dining Services is finally switching to reusable takeout boxes!',
            },
            {
              speaker: 'Marcus',
              role: 'male',
              text: 'Really? Even though we have to pay ten dollars upfront?',
            },
            {
              speaker: 'Elena',
              role: 'female',
              text: 'Ten dollars once for the whole year is nothing! Think about how overflowing the trash bins outside the dining hall get every lunch hour. Cutting forty percent of that waste makes the campus so much cleaner.',
            },
            {
              speaker: 'Marcus',
              role: 'male',
              text: 'What if you forget to bring your box back when you are rushing between classes?',
            },
            {
              speaker: 'Elena',
              role: 'female',
              text: 'Oh, I checked the details—you do not even have to wash it yourself. You just drop the used box at the counter, get a small token, and trade the token for a clean container whenever you want. That makes it super convenient for busy schedules.',
            },
          ],
        },
        prompt:
          'The woman expresses her opinion about the new reusable takeout container policy. State her opinion and explain the two reasons she gives.',
        promptSub:
          'Waktu persiapan 30 detik, berbicara 60 detik. Laporkan dukungan Elena dan kedua alasannya dengan akurat.',
        sampleOutlineId:
          'Alur Task 2: (1) Ringkas kebijakan (menghapus kemasan sekali pakai, ganti wadah guna ulang $10); (2) Elena sangat mendukung; (3) Alasan 1: biaya $10 sekali sangat murah dibanding manfaat mengurangi 40% sampah yang membuat tempat sampah kampus meluap; (4) Alasan 2: praktis tanpa perlu cuci sendiri, cukup tukar token di konter.',
        explanationId:
          'Perhatikan bahwa pada paket ini pembicara mendukung kebijakan (bukan menolak). Hindari template hafalan yang selalu mengasumsikan penolakan.',
      },
      {
        subTypeId: 'ibt-speak-academic-read',
        subTypeLabel: 'Speaking Task 3: Integrated Academic Concept',
        prepTimeSec: 30,
        speakTimeSec: 60,
        stimulus: {
          kind: 'passage',
          title: 'Speaking Task 3 · Academic Reading + Lecture Example',
          subtitle: 'Sociology Concept: Social Proof (30d persiapan · 60d berbicara)',
          paragraphs: [
            'SOCIAL PROOF: In unfamiliar or ambiguous situations, people frequently look to the behavior of others to determine the most appropriate action to take. Psychologists call this tendency social proof.',
            'When individuals observe that a majority of people around them are following a particular norm or making a specific choice, they assume the crowd possesses superior information and therefore conform to that behavior.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'male',
              text: 'Hotels discovered the power of social proof when trying to encourage guests to reuse bath towels in order to save water and laundry energy. Initially, a hotel placed standard cards in guest bathrooms explaining that reusing towels helps protect the environment. About thirty-five percent of guests followed that request.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'Next, researchers replaced the message with a social-proof statement reading: "Seventy-five percent of guests who stayed in this room reused their towels." Even though the environmental benefit was no longer emphasized, towel reuse jumped to nearly fifty percent. Guests saw what most previous visitors had done in that exact room and felt motivated to match the group norm.',
            },
          ],
        },
        prompt:
          'Using the professor’s example of the hotel towel study, explain the concept of social proof.',
        promptSub:
          'Waktu persiapan 30 detik, berbicara 60 detik. Hubungkan definisi social proof dengan kenaikan partisipasi tamu hotel dari 35% menjadi hampir 50%.',
        sampleOutlineId:
          'Alur Task 3: (1) Definisi Social Proof (mengikuti perilaku mayoritas dalam situasi ambigu); (2) Pesan lingkungan standar di kamar hotel hanya membuat 35% tamu memakai ulang handuk; (3) Pesan norma sosial ("75% tamu di kamar ini memakai ulang handuk") menaikkan partisipasi menjadi hampir 50%.',
        explanationId:
          'Perbandingan angka sebelum dan sesudah (35% → ~50%) merupakan bukti terkuat yang menunjukkan pemahaman utuh terhadap kuliah dosen.',
      },
      {
        subTypeId: 'ibt-speak-lecture',
        subTypeLabel: 'Speaking Task 4: Academic Lecture Summary',
        prepTimeSec: 20,
        speakTimeSec: 60,
        stimulus: {
          kind: 'audio',
          title: 'Speaking Task 4 · Urban Architecture Lecture (Passive Cooling)',
          subtitle: 'Dengarkan potongan kuliah arsitektur (20d persiapan · 60d berbicara)',
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'female',
              text: 'Long before mechanical air conditioning was invented, architects in hot climates developed passive cooling techniques that keep buildings remarkably comfortable using natural physics rather than electricity. Let us examine two classic strategies.',
            },
            {
              speaker: 'Professor',
              role: 'female',
              text: 'The first technique uses thermal mass—thick, heavy building materials such as adobe clay or stone walls. During scorching daytime hours, thick stone walls absorb heat very slowly, preventing outside warmth from reaching the interior rooms. Then, at night when desert temperatures drop sharply, the walls gradually release that stored heat back outdoors, keeping indoor temperatures mild around the clock.',
            },
            {
              speaker: 'Professor',
              role: 'female',
              text: 'The second technique is natural stack ventilation, famously seen in traditional Persian windcatchers. Tall vertical towers rise above rooftops to capture cooler breezes high above the street and channel air downward into living areas. Simultaneously, warm indoor air rises and escapes through high ceiling vents, creating a continuous natural airflow without any electric fans.',
            },
          ],
        },
        prompt:
          'Using the points and examples from the lecture, explain two passive cooling techniques used in traditional architecture.',
        promptSub:
          'Waktu persiapan 20 detik, berbicara 60 detik. Jelaskan thermal mass (dinding batu/adobe) dan stack ventilation (menara penangkap angin Persia).',
        sampleOutlineId:
          'Alur Task 4: (1) Pengantar teknik pendinginan pasif tanpa listrik; (2) Thermal mass: dinding tebal batu/tanah liat menyerap panas perlahan di siang hari dan melepaskannya di malam dingin; (3) Stack ventilation: menara angin (windcatcher) menangkap angin sejuk dari atas ke dalam ruangan sementara udara panas naik keluar melalui ventilasi atap.',
        explanationId:
          'Jelaskan mekanisme kerja siang/malam pada thermal mass dan arah aliran udara sejuk/panas pada windcatcher secara ringkas.',
      },
    ],
    writing: [
      {
        subTypeId: 'ibt-write-integrated',
        subTypeLabel: 'Writing Task 1: Integrated Reading & Lecture',
        minWords: 150,
        recommendedMin: 20,
        stimulus: {
          kind: 'passage',
          title: 'Integrated Writing · Reading Passage + Counter-Argument Lecture',
          subtitle: 'Topic: Autonomous Delivery Drones (Rekomendasi 20 menit · Min. 150 kata)',
          paragraphs: [
            'READING PASSAGE: Retail and logistics companies are investing heavily in autonomous aerial drones to deliver small packages directly to customers’ doorsteps. Supporters claim that drone fleets will transform urban shipping in three major ways.',
            'First, proponents state that drones will dramatically speed up delivery times. By flying straight over congested city streets, drones can deliver urgent medicines and online orders in under thirty minutes.',
            'Second, advocates argue that electric delivery drones will reduce urban traffic and noise pollution because fewer heavy diesel delivery vans will circulate through residential neighborhoods.',
            'Third, supporters believe that automation will significantly lower shipping costs for consumers once drones replace human drivers on short last-mile routes.',
          ],
          audioLocale: 'en-US',
          audioLines: [
            {
              speaker: 'Professor',
              role: 'male',
              text: 'Despite impressive demonstration videos, aviation engineers and urban planners remain skeptical that delivery drones can realistically replace conventional shipping anytime soon.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'First, regarding delivery speed, lightweight drones are severely constrained by weather and payload limits. Strong gusts of wind, heavy rain, or snow force entire fleets to stay grounded, and drones can typically carry only one small parcel per trip—meaning multi-item orders still require regular delivery trucks.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'Second, drones are far from quiet. Acoustic measurements show that high-pitched buzzing from drone propellers is actually perceived by residents as much more irritating than the low hum of street traffic, especially when dozens of flights pass low over backyards every hour.',
            },
            {
              speaker: 'Professor',
              role: 'male',
              text: 'Finally, drone logistics are unlikely to be cheaper for everyday shoppers. Maintaining automated charging hubs, replacing expensive batteries frequently, and employing licensed remote safety operators to monitor airspace add substantial overhead costs that outweigh driver wage savings.',
            },
          ],
        },
        prompt:
          'Summarize the points made in the lecture about autonomous delivery drones, being sure to explain how they cast doubt on the specific claims made in the reading passage.',
        promptSub:
          'Target minimal 150 kata dalam 20 menit. Kontraskan 3 poin teks bacaan dengan 3 bantahan dari kuliah dosen.',
        sampleOutlineId:
          'Struktur 4 paragraf: (1) Pengantar kontras bacaan vs kuliah; (2) Kecepatan vs kendala cuaca buruk & kapasitas hanya 1 paket kecil; (3) Mengurangi kebisingan lalu lintas vs suara dengung baling-baling bernada tinggi yang jauh lebih mengganggu warga; (4) Biaya kirim murah vs biaya hub pengisian daya, baterai mahal, dan operator keselamatan berlisensi.',
        explanationId:
          'Pastikan ketiga poin sanggahan dibahas seimbang dan seluruh informasi berasal dari teks dan audio stimulus.',
      },
      {
        subTypeId: 'ibt-write-discussion',
        subTypeLabel: 'Writing Task 2: Academic Discussion',
        minWords: 100,
        recommendedMin: 10,
        stimulus: {
          kind: 'notice',
          title: 'Academic Discussion Board · Cultural Heritage Seminar',
          subtitle: 'Rekomendasi 10 menit · Min. 100 kata',
          paragraphs: [
            'DR. AMARA PATEL (Professor): Public museums often struggle to balance financial sustainability with broad public access. Should national museums eliminate general admission fees so every citizen can visit freely, or should they charge modest ticket prices to fund better exhibitions and artifact conservation?',
            'LUCAS (Student): National museums should definitely be free. Their collections already belong to the public and are supported by taxpayers. Removing ticket barriers encourages low-income families and students to visit repeatedly instead of treating art and history as a luxury.',
            'MEI (Student): Free entry sounds wonderful, yet conservation labs and traveling exhibitions are extremely expensive. A modest ticket price—combined with free entry days once a week or discounts for students—ensures museums stay financially healthy without turning away the public.',
          ],
        },
        prompt:
          'Write a post responding to the professor’s question. State and support your opinion clearly and contribute an original idea to the seminar discussion.',
        promptSub:
          'Target minimal 100 kata dalam 10 menit. Tanggapi argumen Lucas atau Mei dan bangun argumen pendukung yang kuat.',
        sampleOutlineId:
          'Struktur 120–160 kata: (1) Posisi jelas menanggapi Lucas/Mei; (2) Gagasan tambahan (mis. model bebas biaya untuk koleksi permanen + tiket berbayar khusus pameran temporer/turis mancanegara); (3) Alasan mengapa keseimbangan akses pendidikan dan kualitas konservasi terjaga.',
        explanationId:
          'Gunakan variasi kosakata akademik (accessibility, cultural equity, revenue stream, preservation) dan periksa kembali tata bahasa sebelum waktu habis.',
      },
    ],
  },
];

// ============================================================================
// IELTS Academic Productive Sets (Paket 1, 2, 3)
// Each set: 2 Academic Writing tasks (60 min: Task 1 weight 1 + Task 2 weight 2)
//         + 3 Speaking parts (15 min: Part 1 Interview, Part 2 Cue Card, Part 3 Discussion)
// ============================================================================

export const IELTS_PRODUCTIVE_SETS = [
  // ------------------------------ SET 1 ------------------------------
  {
    writing: [
      {
        subTypeId: 'ielts-write-task1',
        subTypeLabel: 'Academic Writing Task 1: Data & Trend Report',
        minWords: 150,
        recommendedMin: 20,
        taskWeight: 1,
        stimulus: {
          kind: 'table',
          title: 'IELTS Writing Task 1 · Energy Generation Mix (2000–2025)',
          subtitle: 'Share of Electricity Generated by Source in a European Country (% of total output)',
          sceneDescription: 'Comparative longitudinal table showing five electricity sources across four benchmark years (2000, 2010, 2020, 2025).',
          paragraphs: [
            'DATA TABLE — SHARE OF ELECTRICITY GENERATION (% OF TOTAL OUTPUT):',
            '• Coal:  2000 = 42%  |  2010 = 33%  |  2020 = 16%  |  2025 = 7%',
            '• Natural Gas:  2000 = 28%  |  2010 = 34%  |  2020 = 31%  |  2025 = 24%',
            '• Nuclear Power:  2000 = 21%  |  2010 = 19%  |  2020 = 18%  |  2025 = 17%',
            '• Wind & Solar:  2000 = 3%  |  2010 = 8%  |  2020 = 28%  |  2025 = 44%',
            '• Hydroelectric:  2000 = 6%  |  2010 = 6%  |  2020 = 7%  |  2025 = 8%',
            'Note: Figures represent percentages of total annual national electricity production.',
          ],
        },
        prompt:
          'The table above shows the proportion of electricity generated from five different sources in a European country between 2000 and 2025. Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
        promptSub:
          'Rekomendasi 20 menit · Minimal 150 kata (bobot 1/3 skor Writing). WAJIB memuat paragraf Overview (tren besar) tanpa opini pribadi.',
        sampleOutlineId:
          'Struktur Band 7.5+: (1) Parafrase soal (1–2 kalimat); (2) Overview: pergeseran drastis dari dominasi batu bara menuju energi angin & surya yang menjadi sumber terbesar pada 2025, sementara nuklir & hidro relatif stabil; (3) Body 1: kelompok bahan bakar fosil (Coal anjlok 42%→7%, Gas sempat naik ke 34% lalu turun ke 24%); (4) Body 2: energi bersih (Wind & Solar melonjak hampir 15× lipat 3%→44%, melampaui Gas setelah 2020; Nuclear 21%→17%, Hydro 6%→8%).',
        explanationId:
          'Pada IELTS Academic Writing Task 1, paragraf Overview yang merangkum tren utama tanpa terlalu banyak angka rinci adalah syarat mutlak mencapai Band 7.0+ pada Task Achievement.',
      },
      {
        subTypeId: 'ielts-write-task2',
        subTypeLabel: 'Academic Writing Task 2: Opinion / Discussion Essay',
        minWords: 250,
        recommendedMin: 40,
        taskWeight: 2,
        stimulus: {
          kind: 'notice',
          title: 'IELTS Academic Writing Task 2 · Essay Prompt',
          subtitle: 'Rekomendasi 40 menit · Minimal 250 kata · Bobot 2/3 skor Writing',
          paragraphs: [
            'Many people believe that governments should invest heavily in public libraries even in the digital age, while others argue that spending public funds on physical libraries is no longer necessary because books and research materials are widely accessible online.',
          ],
        },
        prompt:
          'Discuss both views and give your own opinion. Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
        promptSub:
          'Rekomendasi 40 menit · Minimal 250 kata (bobot 2/3 skor Writing). Bahas KEDUA sisi secara adil lalu nyatakan posisi pribadi Anda dengan jelas.',
        sampleOutlineId:
          'Struktur 4 paragraf (270–320 kata): (1) Intro: parafrase isu + thesis jelas mendukung kelanjutan investasi perpustakaan modern; (2) Body 1 (Sisi kontra): efisiensi akses digital 24/7, penghematan ruang/anggaran kota; (3) Body 2 (Sisi pro + opini): kesetaraan akses internet/literasi bagi warga berpenghasilan rendah, ruang belajar bebas distraksi & pusat komunitas; (4) Conclusion: tegaskan kembali pendapat secara ringkas.',
        explanationId:
          'Untuk tipe "Discuss both views and give your own opinion", pastikan kedua sudut pandang dibahas mendalam dan posisi Anda jelas sejak pendahuluan hingga kesimpulan.',
      },
    ],
    speaking: [
      {
        subTypeId: 'ielts-speak-p1',
        subTypeLabel: 'Speaking Part 1: Introduction & Everyday Interview',
        prepTimeSec: 10,
        speakTimeSec: 120,
        stimulus: {
          kind: 'audio',
          title: 'IELTS Speaking Part 1 · Examiner Questions (Work, Study & Daily Routine)',
          subtitle: 'Dengarkan pertanyaan penguji, lalu jawab secara alami & terurai (hingga 2 menit)',
          audioLocale: 'en-GB',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'Good morning. In Part 1, I would like to ask you a few questions about your daily routine and study habits. First, what part of the day are you most productive, and why?',
            },
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'Second, has your daily schedule changed much over the past few years?',
            },
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'Finally, what do you usually do to unwind after a busy day of studying or working?',
            },
          ],
        },
        prompt:
          'Answer all three Part 1 examiner questions naturally in one continuous recording (3–4 sentences per question): (1) Most productive time of day, (2) How your daily routine has changed, (3) How you unwind after a busy day.',
        promptSub:
          'Jangan menjawab terlalu pendek ("Yes/No"). Kembangkan tiap pertanyaan dengan alasan dan contoh singkat seperti percakapan natural.',
        sampleOutlineId:
          'Strategi Part 1 Band 7+: Jawab langsung → tambahkan alasan → sisipkan 1 detail personal (mis. perbandingan rutinitas dulu vs sekarang menggunakan "used to" + present tense).',
        explanationId:
          'IELTS Speaking Part 1 menguji kefasihan topik familiar, variasi tenses (present & past comparison), dan intonasi santai namun akurat.',
      },
      {
        subTypeId: 'ielts-speak-p2',
        subTypeLabel: 'Speaking Part 2: Individual Long Turn (Cue Card)',
        prepTimeSec: 60,
        speakTimeSec: 120,
        stimulus: {
          kind: 'notice',
          title: 'IELTS Speaking Part 2 · Candidate Task Card (Cue Card)',
          subtitle: '1 menit persiapan resmi · Berbicara terus-menerus selama 1–2 menit',
          paragraphs: [
            'DESCRIBE A PRACTICAL SKILL YOU LEARNED THAT HAS BEEN VERY USEFUL IN YOUR LIFE.',
            'You should say:',
            '• what the skill is and when you learned it',
            '• how you learned it (who taught you or what resources you used)',
            '• what difficulties you faced at the beginning',
            'and explain why this skill continues to be valuable to you today.',
          ],
        },
        prompt:
          'Speak for 1 to 2 minutes about a practical skill you learned that has been very useful in your life, covering all bullet points on the Cue Card.',
        promptSub:
          'Gunakan timer persiapan 60 detik untuk menyusun poin singkat, lalu rekam monolog terstruktur selama 90–120 detik.',
        sampleOutlineId:
          'Struktur 2 menit: (1) Perkenalkan keterampilan & waktu belajar (20 detik); (2) Proses belajar & hambatan awal (40 detik); (3) Cerita konkret saat keterampilan itu membantu Anda (40 detik); (4) Alasan manfaat jangka panjangnya (20 detik).',
        explanationId:
          'Pada Part 2, kelancaran berbicara minimal 90 detik tanpa kehabisan ide adalah kunci. Ceritakan kisah konkret agar kosakata mengalir alami.',
      },
      {
        subTypeId: 'ielts-speak-p3',
        subTypeLabel: 'Speaking Part 3: Two-Way Academic Discussion',
        prepTimeSec: 15,
        speakTimeSec: 150,
        stimulus: {
          kind: 'audio',
          title: 'IELTS Speaking Part 3 · Abstract Discussion (Skills & Lifelong Learning)',
          subtitle: 'Pertanyaan analitis lanjutan terkait tema Part 2 (hingga 2,5 menit)',
          audioLocale: 'en-GB',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'We have been talking about learning a useful skill. Now I would like to discuss some broader questions related to education and skills. First, do you think schools today focus too much on academic theory rather than practical life skills?',
            },
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'Second, why do some adults find it harder than children to acquire new skills, and how can societies encourage lifelong learning?',
            },
          ],
        },
        prompt:
          'Give well-developed, analytical answers to both Part 3 questions: (1) Academic theory vs practical life skills in schools, and (2) Challenges adults face in learning new skills & ways to support lifelong learning.',
        promptSub:
          'Part 3 menuntut perspektif masyarakat luas (bukan sekadar cerita pribadi), perbandingan sebab-akibat, serta kosakata abstrak.',
        sampleOutlineId:
          'Pola jawaban Part 3 (PEEL): Point (sikap bernuansa) → Explanation (analisis sebab-akibat) → Example (contoh sosial/kebijakan publik) → Link/Contrast (bandingkan perspektif lain).',
        explanationId:
          'Part 3 adalah pembeda utama antara Band 6.5 dan Band 7.5–8.5. Gunakan struktur kondisional, modal spekulatif (might, tend to, arguably), dan argumen berimbang.',
      },
    ],
  },

  // ------------------------------ SET 2 ------------------------------
  {
    writing: [
      {
        subTypeId: 'ielts-write-task1',
        subTypeLabel: 'Academic Writing Task 1: Data & Trend Report',
        minWords: 150,
        recommendedMin: 20,
        taskWeight: 1,
        stimulus: {
          kind: 'table',
          title: 'IELTS Writing Task 1 · Daily Commuting Modes in Three Cities (2015 vs 2025)',
          subtitle: 'Percentage of Adult Commuters by Primary Mode of Transport',
          sceneDescription: 'Cross-city comparison table showing changes in private car, public rail/bus, cycling, and remote/walking shares between 2015 and 2025.',
          paragraphs: [
            'DATA TABLE — PRIMARY COMMUTING MODE (% OF COMMUTERS):',
            '• METROVILLE:   Private Car 54% → 38%  |  Public Transit 31% → 40%  |  Cycling 8% → 14%  |  Walking 7% → 8%',
            '• PORTCHESTER:  Private Car 62% → 56%  |  Public Transit 22% → 25%  |  Cycling 5% → 9%   |  Walking 11% → 10%',
            '• GREENHAVEN:   Private Car 35% → 21%  |  Public Transit 36% → 41%  |  Cycling 19% → 28% |  Walking 10% → 10%',
            'Note: Surveys covered full-time adult commuters aged 18–65 in each metropolitan region.',
          ],
        },
        prompt:
          'The table compares the percentage of adult commuters using four modes of transport in three cities in 2015 and 2025. Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
        promptSub:
          'Rekomendasi 20 menit · Minimal 150 kata. Soroti penurunan mobil pribadi di ketiga kota dan perbedaan paling menonjol antar kota.',
        sampleOutlineId:
          'Struktur Band 7.5+: (1) Parafrase deskripsi tabel; (2) Overview: ketergantungan mobil pribadi turun di semua kota sementara transportasi umum & bersepeda meningkat; Portchester tetap paling bergantung pada mobil, sedangkan Greenhaven unggul jauh pada bersepeda & transit; (3) Body 1: perbandingan Private Car & Public Transit; (4) Body 2: lonjakan Cycling (Greenhaven 19%→28%, Metroville hampir 2× lipat) & stabilitas Walking (7–11%).',
        explanationId:
          'Kelompokkan data berdasarkan tren atau moda transportasi agar perbandingan lebih tajam, hindari sekadar mendaftar angka baris demi baris.',
      },
      {
        subTypeId: 'ielts-write-task2',
        subTypeLabel: 'Academic Writing Task 2: Problem-Solution / Causes Essay',
        minWords: 250,
        recommendedMin: 40,
        taskWeight: 2,
        stimulus: {
          kind: 'notice',
          title: 'IELTS Academic Writing Task 2 · Essay Prompt',
          subtitle: 'Rekomendasi 40 menit · Minimal 250 kata · Bobot 2/3 skor Writing',
          paragraphs: [
            'In many countries, young professionals are increasingly migrating from rural towns to major metropolitan cities in search of higher wages and career opportunities, leaving smaller communities with aging populations and labor shortages.',
          ],
        },
        prompt:
          'What are the main problems caused by this trend, and what practical measures can governments and businesses take to address them? Write at least 250 words.',
        promptSub:
          'Rekomendasi 40 menit · Minimal 250 kata. Pastikan porsi pembahasan MASALAH dan SOLUSI seimbang.',
        sampleOutlineId:
          'Struktur 4 paragraf: (1) Intro + ringkasan masalah utama & arah solusi; (2) Body 1 (Masalah): tekanan perumahan/kemacetan kota besar + stagnasi layanan publik & ekonomi desa; (3) Body 2 (Solusi): insentif kerja jarak jauh (remote work) & infrastruktur internet cepat + desentralisasi zona industri/kampus di kota sekunder; (4) Simpulan.',
        explanationId:
          'Pastikan setiap solusi di Body 2 langsung menjawab masalah yang Anda uraikan di Body 1 agar koherensi esai sangat kuat.',
      },
    ],
    speaking: [
      {
        subTypeId: 'ielts-speak-p1',
        subTypeLabel: 'Speaking Part 1: Introduction & Everyday Interview',
        prepTimeSec: 10,
        speakTimeSec: 120,
        stimulus: {
          kind: 'audio',
          title: 'IELTS Speaking Part 1 · Examiner Questions (Neighborhood & Public Parks)',
          subtitle: 'Dengarkan 3 pertanyaan penguji beraksen Australia (hingga 2 menit)',
          audioLocale: 'en-AU',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'male',
              text: 'Let us talk about the neighborhood where you live. What do you like most about your local area?',
            },
            {
              speaker: 'Examiner',
              role: 'male',
              text: 'Are there many parks or green spaces nearby, and how often do you visit them?',
            },
            {
              speaker: 'Examiner',
              role: 'male',
              text: 'If you could improve one facility in your neighborhood, what would it be?',
            },
          ],
        },
        prompt:
          'Answer all three Part 1 examiner questions naturally: (1) What you like most about your neighborhood, (2) Nearby parks/green spaces and visit frequency, (3) One facility you would improve.',
        promptSub:
          'Perhatikan penggunaan kalimat pengandaian (would + V1) untuk pertanyaan ketiga.',
        sampleOutlineId:
          'Gunakan variasi kosakata lingkungan (vibrant, leafy, walkable, well-connected, recreational facilities) dan kembangkan tiap jawaban dalam 3–4 kalimat alami.',
        explanationId:
          'Menjawab pertanyaan pengandaian ("If you could improve...") dengan struktur Second Conditional yang akurat mendongkrak skor Grammatical Range.',
      },
      {
        subTypeId: 'ielts-speak-p2',
        subTypeLabel: 'Speaking Part 2: Individual Long Turn (Cue Card)',
        prepTimeSec: 60,
        speakTimeSec: 120,
        stimulus: {
          kind: 'notice',
          title: 'IELTS Speaking Part 2 · Candidate Task Card (Cue Card)',
          subtitle: '1 menit persiapan resmi · Berbicara terus-menerus selama 1–2 menit',
          paragraphs: [
            'DESCRIBE AN INTERESTING EXHIBITION, MUSEUM, OR CULTURAL EVENT YOU VISITED.',
            'You should say:',
            '• where and when you went to this place or event',
            '• who you went with and what you saw there',
            '• what impressed or surprised you the most',
            'and explain whether you would recommend it to other people.',
          ],
        },
        prompt:
          'Speak for 1 to 2 minutes about an interesting exhibition, museum, or cultural event you visited, covering every cue on the card.',
        promptSub:
          'Manfaatkan 60 detik persiapan untuk mencatat kata kunci visual/suasana agar deskripsi Anda hidup.',
        sampleOutlineId:
          'Struktur 2 menit: (1) Konteks kunjungan (kapan, di mana, bersama siapa); (2) Deskripsi artefak/pertunjukan paling berkesan; (3) Momen kejutan atau pelajaran yang didapat; (4) Rekomendasi spesifik bagi kelompok pengunjung tertentu.',
        explanationId:
          'Variasikan past simple dan past continuous saat bercerita, lalu beralih ke present/modal saat memberi rekomendasi.',
      },
      {
        subTypeId: 'ielts-speak-p3',
        subTypeLabel: 'Speaking Part 3: Two-Way Academic Discussion',
        prepTimeSec: 15,
        speakTimeSec: 150,
        stimulus: {
          kind: 'audio',
          title: 'IELTS Speaking Part 3 · Abstract Discussion (Cultural Heritage & Tourism)',
          subtitle: 'Pertanyaan analitis lanjutan terkait tema Part 2 (hingga 2,5 menit)',
          audioLocale: 'en-AU',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'male',
              text: 'Now let us explore cultural heritage more broadly. Why is it important for modern societies to preserve historical buildings and traditional arts?',
            },
            {
              speaker: 'Examiner',
              role: 'male',
              text: 'Some people say international tourism helps fund heritage sites, while others warn it damages local culture. What is your view on this debate?',
            },
          ],
        },
        prompt:
          'Discuss both Part 3 questions in depth: (1) Why preserving historical buildings and traditional arts matters in modern society, and (2) Whether international tourism helps or harms local cultural heritage.',
        promptSub:
          'Berikan argumen berimbang dengan contoh konkret dan penanda kohesi formal (On the one hand, Conversely, Ultimately).',
        sampleOutlineId:
          'Poin kunci: (1) Identitas kolektif, memori sejarah, inspirasi kreativitas modern; (2) Pariwisata membawa dana restorasi namun risiko komersialisasi/overtourism menuntut regulasi kuota pengunjung.',
        explanationId:
          'Menunjukkan nuansa ("it largely depends on how tourism is regulated") adalah ciri khas jawaban Band 8.0+ pada Part 3.',
      },
    ],
  },

  // ------------------------------ SET 3 ------------------------------
  {
    writing: [
      {
        subTypeId: 'ielts-write-task1',
        subTypeLabel: 'Academic Writing Task 1: Process & Comparative Data',
        minWords: 150,
        recommendedMin: 20,
        taskWeight: 1,
        stimulus: {
          kind: 'table',
          title: 'IELTS Writing Task 1 · University Library Spending & Usage (2014 vs 2024)',
          subtitle: 'Annual Budget Allocation (% of $4.2M → $5.5M) & Student Borrowing Volume',
          sceneDescription: 'Two-part structured data summary comparing university library budget shares and annual resource usage in 2014 and 2024.',
          paragraphs: [
            'PART A — ANNUAL LIBRARY BUDGET ALLOCATION (%):',
            '• Printed Books & Journals:  2014 = 48%  |  2024 = 18%',
            '• Digital Databases & E-Books:  2014 = 24%  |  2024 = 49%',
            '• Study Spaces & IT Equipment:  2014 = 16%  |  2024 = 23%',
            '• Staff Training & Workshops:  2014 = 12%  |  2024 = 10%',
            'PART B — ANNUAL USAGE METRICS:',
            '• Physical Book Loans:  2014 = 310,000  |  2024 = 145,000',
            '• E-Book & Article Downloads:  2014 = 420,000  |  2024 = 1,850,000',
            '• Study Room Bookings:  2014 = 18,000  |  2024 = 64,000',
          ],
        },
        prompt:
          'The data above illustrates how a university library allocated its annual budget and how students used its resources in 2014 and 2024. Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
        promptSub:
          'Rekomendasi 20 menit · Minimal 150 kata. Hubungkan pergeseran alokasi anggaran (Part A) dengan perubahan pola penggunaan mahasiswa (Part B).',
        sampleOutlineId:
          'Struktur Band 7.5+: (1) Intro parafrase kedua set data; (2) Overview: pergeseran tajam dari koleksi cetak ke sumber digital dan ruang belajar modern, baik pada anggaran maupun volume pemakaian; (3) Body 1: perubahan anggaran (Digital naik 24%→49%, Cetak turun 48%→18%, Study Spaces naik ke 23%); (4) Body 2: pola penggunaan (unduhan digital melonjak >4× lipat ke 1,85 juta, booking ruang belajar naik >3,5× lipat, sementara pinjaman buku fisik turun lebih dari setengah).',
        explanationId:
          'Saat menghadapi 2 set data (anggaran + pemakaian), menghubungkan keduanya pada Overview menunjukkan analisis data tingkat tinggi.',
      },
      {
        subTypeId: 'ielts-write-task2',
        subTypeLabel: 'Academic Writing Task 2: Agree / Disagree Essay',
        minWords: 250,
        recommendedMin: 40,
        taskWeight: 2,
        stimulus: {
          kind: 'notice',
          title: 'IELTS Academic Writing Task 2 · Essay Prompt',
          subtitle: 'Rekomendasi 40 menit · Minimal 250 kata · Bobot 2/3 skor Writing',
          paragraphs: [
            'Some experts claim that scientific research should be funded and directed primarily by governments rather than private corporations so that discoveries serve the long-term public interest.',
          ],
        },
        prompt:
          'To what extent do you agree or disagree with this statement? Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
        promptSub:
          'Rekomendasi 40 menit · Minimal 250 kata. Tentukan seberapa jauh Anda setuju (sepenuhnya / sebagian) dan jaga konsistensi argumen dari awal hingga akhir.',
        sampleOutlineId:
          'Struktur 4 paragraf: (1) Intro + posisi terukur (mis. sebagian besar setuju untuk riset dasar & kesehatan publik, namun kemitraan swasta tetap dibutuhkan untuk komersialisasi cepat); (2) Body 1: Mengapa peran negara krusial (riset penyakit langka, iklim, sains murni yang tidak langsung menguntungkan secara komersial); (3) Body 2: Peran sektor swasta (modal besar, kecepatan inovasi teknologi/vaksin) dengan regulasi transparansi publik; (4) Simpulan konsisten.',
        explanationId:
          'Esai "To what extent do you agree or disagree?" mendapat nilai tinggi bila tesisnya tajam dan tidak berubah arah di paragraf penutup.',
      },
    ],
    speaking: [
      {
        subTypeId: 'ielts-speak-p1',
        subTypeLabel: 'Speaking Part 1: Introduction & Everyday Interview',
        prepTimeSec: 10,
        speakTimeSec: 120,
        stimulus: {
          kind: 'audio',
          title: 'IELTS Speaking Part 1 · Examiner Questions (Reading & News Habits)',
          subtitle: 'Dengarkan 3 pertanyaan penguji beraksen Kanada (hingga 2 menit)',
          audioLocale: 'en-CA',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'In this first part, let us talk about reading and staying informed. How do you usually keep up with current news and events?',
            },
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'Do you prefer reading printed books or digital e-books, and why?',
            },
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'Did you enjoy reading when you were a child?',
            },
          ],
        },
        prompt:
          'Answer all three Part 1 examiner questions naturally: (1) How you stay updated with news, (2) Printed books vs digital e-books preference, (3) Your childhood reading habits.',
        promptSub:
          'Jawab mengalir dalam 3–4 kalimat tiap pertanyaan dengan alasan konkret.',
        sampleOutlineId:
          'Kombinasikan present simple untuk kebiasaan kini, komparatif untuk perbandingan buku cetak vs e-book, dan past simple/used to untuk kenangan masa kecil.',
        explanationId:
          'Hindari jawaban kaku yang terasa dihafal; gunakan ekspresi natural seperti "To be honest", "It really depends on...", atau "Back when I was younger".',
      },
      {
        subTypeId: 'ielts-speak-p2',
        subTypeLabel: 'Speaking Part 2: Individual Long Turn (Cue Card)',
        prepTimeSec: 60,
        speakTimeSec: 120,
        stimulus: {
          kind: 'notice',
          title: 'IELTS Speaking Part 2 · Candidate Task Card (Cue Card)',
          subtitle: '1 menit persiapan resmi · Berbicara terus-menerus selama 1–2 menit',
          paragraphs: [
            'DESCRIBE A TIME WHEN YOU SOLVED A CHALLENGING PROBLEM WITH SOMEONE ELSE.',
            'You should say:',
            '• what the problem was and when it happened',
            '• who you worked with to solve it',
            '• what steps you took together to find a solution',
            'and explain what you learned from collaborating with that person.',
          ],
        },
        prompt:
          'Speak for 1 to 2 minutes about a time you solved a challenging problem together with someone else, addressing all four cues.',
        promptSub:
          'Gunakan 60 detik persiapan untuk menyusun alur cerita: Situasi → Tantangan → Tindakan Bersama → Pelajaran.',
        sampleOutlineId:
          'Gunakan kerangka STAR (Situation, Task, Action, Result) agar monolog 2 menit tetap runtut, jelas, dan kaya kosakata kolaborasi.',
        explanationId:
          'Menjelaskan proses penyelesaian langkah demi langkah (first we diagnosed..., then we divided...) menunjukkan kontrol koherensi yang sangat baik.',
      },
      {
        subTypeId: 'ielts-speak-p3',
        subTypeLabel: 'Speaking Part 3: Two-Way Academic Discussion',
        prepTimeSec: 15,
        speakTimeSec: 150,
        stimulus: {
          kind: 'audio',
          title: 'IELTS Speaking Part 3 · Abstract Discussion (Teamwork & Leadership)',
          subtitle: 'Pertanyaan analitis lanjutan terkait tema Part 2 (hingga 2,5 menit)',
          audioLocale: 'en-CA',
          audioLines: [
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'Let us think more broadly about teamwork and problem-solving. What qualities make a team leader genuinely effective in a modern workplace?',
            },
            {
              speaker: 'Examiner',
              role: 'female',
              text: 'Are there certain kinds of complex problems that are better solved by individuals working alone rather than by large committees? Why?',
            },
          ],
        },
        prompt:
          'Discuss both Part 3 questions thoroughly: (1) Qualities of an effective modern team leader, and (2) When individual problem-solving outperforms large committees.',
        promptSub:
          'Kembangkan alasan secara analitis dengan contoh dunia kerja, riset, atau kreativitas.',
        sampleOutlineId:
          'Poin kunci: (1) Pemimpin efektif: kemampuan mendengar aktif, delegasi adil, kejelasan visi, bukan sekadar otoritas; (2) Kerja individu unggul pada tugas kreatif mendalam atau keputusan krisis cepat karena menghindari groupthink dan birokrasi rapat.',
        explanationId:
          'Menggunakan istilah tepat seperti "delegation", "accountability", "groupthink", dan "decisiveness" meningkatkan skor Lexical Resource secara signifikan.',
      },
    ],
  },
];
