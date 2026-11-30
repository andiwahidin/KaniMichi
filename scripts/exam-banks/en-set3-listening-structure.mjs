/**
 * Set C / Set 2 Authentic English Listening, Structure & Written Expression Bank
 * Used for:
 * - TOEFL ITP Paket 3 (30 Part A + 2 Longer Convos + 3 Academic Talks + 15 Structure + 25 Error ID)
 * - TOEFL iBT Paket 2 (2 Longer Convos + 5 Academic Talks = 28 Listening Qs)
 * - IELTS Academic Paket 2 (Part 1: 10 Everyday Dialogues, Part 3: 3 Academic Convos, Part 4: 3 Academic Lectures)
 */

export const TOEFL_SET3_PART_A = [
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Did you manage to reserve one of the soundproof study rooms for Friday?' },
      { speaker: 'Man', role: 'male', text: 'By the time I logged into the portal at nine, every single slot was already gone.' },
    ],
    prompt: 'What does the man mean?',
    choices: ['He booked the last available room at nine.', 'All the study rooms were full when he tried to book.', 'The online booking portal was down for maintenance.', 'He forgot to log in until Friday afternoon.'],
    answerIndex: 1,
    explanationId: '"Every single slot was already gone" berarti semua ruang belajar kedap suara sudah penuh terpesan saat ia masuk portal.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'I’m worried my thesis proposal is still too broad for a one-semester study.' },
      { speaker: 'Woman', role: 'female', text: 'Why don’t you narrow it down to just two coastal municipalities instead of the whole region?' },
    ],
    prompt: 'What does the woman advise the man to do?',
    choices: ['Extend his research project to two semesters.', 'Focus his study on a smaller geographic scope.', 'Change his topic away from coastal policy.', 'Ask another student to share the regional data.'],
    answerIndex: 1,
    explanationId: 'Ia menyarankan mempersempit ruang lingkup ("narrow it down") ke dua wilayah pesisir saja.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Professor Gupta’s seminar on urban transit was supposed to meet in Hall 204, wasn’t it?' },
      { speaker: 'Man', role: 'male', text: 'It did last week, but they moved us to the annex because the projector bulb blew out.' },
    ],
    prompt: 'Why is the seminar meeting in a different room?',
    choices: ['More students enrolled than expected.', 'Equipment in the original classroom stopped working.', 'Hall 204 is being repainted this week.', 'Professor Gupta prefers the annex seating layout.'],
    answerIndex: 1,
    explanationId: 'Lampu proyektor di ruang lama putus ("the projector bulb blew out"), sehingga kelas dipindah ke gedung annex.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'Are you still planning to drive up to the botanical symposium in this storm?' },
      { speaker: 'Woman', role: 'female', text: 'Are you kidding? The highway patrol just advised everyone to stay off the interstate.' },
    ],
    prompt: 'What does the woman imply?',
    choices: ['She will leave earlier to beat the storm.', 'She has decided not to drive to the symposium.', 'She expects the highway to reopen before noon.', 'She will take a scenic back road instead.'],
    answerIndex: 1,
    explanationId: 'Seruan "Are you kidding?" disertai imbauan polisi jalan raya menyiratkan ia jelas batal menyetir ke simposium.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Thanks for proofreading my scholarship essay on such short notice.' },
      { speaker: 'Man', role: 'male', text: 'Don’t mention it—your argument was already crystal clear; I only tightened a few transitions.' },
    ],
    prompt: 'What does the man say about the woman’s essay?',
    choices: ['It needed major restructuring throughout.', 'It was already well-written and needed only minor edits.', 'He did not have enough time to finish reading it.', 'The main argument was unclear to scholarship reviewers.'],
    answerIndex: 1,
    explanationId: 'Ia menyatakan argumen esai sudah sangat jelas dan ia hanya merapikan sedikit kalimat transisi.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'How are the rehearsals going for the campus theater production?' },
      { speaker: 'Woman', role: 'female', text: 'The acting is finally clicking, though the lighting crew is still ironing out a few timing cues.' },
    ],
    prompt: 'What still needs work before opening night?',
    choices: ['The actors have not memorized their lines.', 'The lighting cues need some final adjustments.', 'The theater costumes have not arrived yet.', 'Ticket sales are lower than anticipated.'],
    answerIndex: 1,
    explanationId: '"Ironing out a few timing cues" berarti kru pencahayaan masih menyempurnakan beberapa ketepatan waktu lampu.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Do I have to pay a late fee if I return this interlibrary loan book tomorrow morning?' },
      { speaker: 'Man', role: 'male', text: 'As long as it’s in the drop box before eight a.m., the system counts it as on time.' },
    ],
    prompt: 'How can the woman avoid paying a late fee?',
    choices: ['Renew the book online before midnight.', 'Return it to the drop box prior to eight a.m.', 'Ask the lending university for a waiver.', 'Pay a small deposit at the circulation desk.'],
    answerIndex: 1,
    explanationId: 'Selama buku dimasukkan ke kotak pengembalian sebelum pukul 08.00 pagi, sistem mencatatnya tepat waktu.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'I thought you were going to apply for the teaching fellowship in Berlin.' },
      { speaker: 'Woman', role: 'female', text: 'I was, until I realized candidates need two years of full-time classroom experience.' },
    ],
    prompt: 'Why is the woman no longer applying for the fellowship?',
    choices: ['She missed the application deadline.', 'She does not meet the experience requirement.', 'She accepted a different offer in Munich.', 'The stipend does not cover living costs.'],
    answerIndex: 1,
    explanationId: 'Ia menyadari syarat pelamar membutuhkan dua tahun pengalaman mengajar penuh waktu yang belum dimilikinya.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'This espresso tastes remarkably smooth compared with the usual cafeteria coffee.' },
      { speaker: 'Man', role: 'male', text: 'The student union just switched to a local roaster that delivers beans twice a week.' },
    ],
    prompt: 'What explains the improved taste of the coffee?',
    choices: ['The cafeteria hired a professional barista.', 'The student union began buying fresher locally roasted beans.', 'They purchased an imported Italian espresso machine.', 'The woman added a different flavor syrup.'],
    answerIndex: 1,
    explanationId: 'Student union baru saja beralih ke pemanggang kopi lokal yang mengirim biji kopi segar dua kali seminggu.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'Could you cover the front desk at the language lab while I grab lunch?' },
      { speaker: 'Woman', role: 'female', text: 'I’d be happy to, provided you’re back by one-thirty for my tutoring appointment.' },
    ],
    prompt: 'What does the woman require in order to help?',
    choices: ['The man must bring her lunch back.', 'The man must return before one-thirty.', 'The man must cancel her tutoring session.', 'The language lab must close during lunch.'],
    answerIndex: 1,
    explanationId: '"Provided you’re back by one-thirty" adalah syarat bahwa pria itu harus kembali sebelum 13.30.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Did you get a chance to see the ceramics exhibit at the university gallery?' },
      { speaker: 'Man', role: 'male', text: 'I popped in yesterday—it’s small, but the stoneware glazes are extraordinary.' },
    ],
    prompt: 'What was the man’s impression of the exhibit?',
    choices: ['He found it too crowded to enjoy.', 'He was impressed by the craftsmanship despite its modest size.', 'He thought the gallery should remove the stoneware pieces.', 'He has not had time to visit it yet.'],
    answerIndex: 1,
    explanationId: 'Meski pamerannya kecil, ia memuji lapisan glasir keramiknya sebagai luar biasa ("extraordinary").',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'I can’t figure out why my statistical script keeps returning an error on line forty.' },
      { speaker: 'Woman', role: 'female', text: 'Have you checked whether one of the survey columns contains blank cells instead of zeros?' },
    ],
    prompt: 'What does the woman think might be causing the error?',
    choices: ['An outdated version of the statistical software.', 'Missing values left blank in the dataset.', 'A typo in the column headings.', 'Too many rows in the survey file.'],
    answerIndex: 1,
    explanationId: 'Ia menduga adanya sel kosong ("blank cells instead of zeros") pada salah satu kolom survei.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Are the alumni career panels open to sophomores as well, or only graduating seniors?' },
      { speaker: 'Man', role: 'male', text: 'Anyone can attend the Q&A, though one-on-one résumé critiques are reserved for seniors.' },
    ],
    prompt: 'What can a sophomore participate in at the event?',
    choices: ['Both the panel and individual résumé critiques.', 'The question-and-answer panel session.', 'Neither session without faculty permission.', 'Only the virtual recording released afterward.'],
    answerIndex: 1,
    explanationId: 'Siapa saja boleh mengikuti sesi tanya jawab panel, sedangkan review CV pribadi khusus tingkat akhir.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'Didn’t you say your landlord was going to fix the radiator before November?' },
      { speaker: 'Woman', role: 'female', text: 'He did, and here we are in mid-December wearing sweaters indoors.' },
    ],
    prompt: 'What does the woman imply about the radiator?',
    choices: ['It was replaced ahead of schedule.', 'It still has not been repaired.', 'It makes the apartment overly hot.', 'She decided to repair it herself.'],
    answerIndex: 1,
    explanationId: 'Kalimat "di pertengahan Desember masih memakai sweter di dalam rumah" menyiratkan pemanas belum diperbaiki.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Should we invite Dr. Morales to moderate the climate economics debate?' },
      { speaker: 'Man', role: 'male', text: 'She’d be ideal—she’s impartial and keeps panelists strictly on the clock.' },
    ],
    prompt: 'Why does the man support inviting Dr. Morales?',
    choices: ['She agrees strongly with the student organizers.', 'She is fair and manages discussion time effectively.', 'She has already published a textbook on the debate topic.', 'She offered to sponsor refreshments for the audience.'],
    answerIndex: 1,
    explanationId: '"Impartial" (adil/netral) dan "keeps panelists strictly on the clock" (disiplin menjaga waktu).',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'My advisor suggested submitting our paper to the quarterly journal rather than the conference proceedings.' },
      { speaker: 'Woman', role: 'female', text: 'Smart move—peer-reviewed journal articles carry much more weight on PhD applications.' },
    ],
    prompt: 'Why does the woman agree with the advisor’s suggestion?',
    choices: ['Conference proceedings charge higher submission fees.', 'Journal publications strengthen doctoral applications more.', 'The quarterly journal publishes papers without peer review.', 'The conference deadline has already passed.'],
    answerIndex: 1,
    explanationId: 'Artikel jurnal bereputasi (peer-reviewed) memiliki bobot lebih tinggi untuk pendaftaran program doktor (PhD).',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Wait—didn’t you just buy a new pair of running shoes last month?' },
      { speaker: 'Man', role: 'male', text: 'Those were trail shoes; I need lightweight flats for the track meet this Saturday.' },
    ],
    prompt: 'Why is the man buying another pair of shoes?',
    choices: ['The previous pair wore out prematurely.', 'He needs a different type suited to track racing.', 'He lost his trail shoes at the gym.', 'The store is offering a two-for-one clearance.'],
    answerIndex: 1,
    explanationId: 'Sepatu sebelumnya untuk jalur tanah (trail), sedangkan ia butuh sepatu ringan khusus lintasan (track meet).',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'Is the campus health clinic accepting walk-ins for flu shots today?' },
      { speaker: 'Woman', role: 'female', text: 'Only until two o’clock; after that, you’ll need to schedule an appointment online.' },
    ],
    prompt: 'What must the man do if he arrives at three o’clock?',
    choices: ['Wait in the walk-in line until four.', 'Book an appointment through the online system.', 'Visit an off-campus pharmacy instead.', 'Return tomorrow morning before nine.'],
    answerIndex: 1,
    explanationId: 'Tanpa janji (walk-in) hanya diterima sampai pukul 14.00; setelah itu wajib menjadwalkan janji secara daring.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'I’ve been staring at this calculus proof for an hour and I’m getting nowhere.' },
      { speaker: 'Man', role: 'male', text: 'Step away for fifteen minutes—a fresh pair of eyes usually spots the flaw immediately.' },
    ],
    prompt: 'What does the man recommend?',
    choices: ['Copying the proof from the solutions manual.', 'Taking a short break before trying again.', 'Switching to an easier mathematics course.', 'Asking the professor to cancel the assignment.'],
    answerIndex: 1,
    explanationId: '"Step away for fifteen minutes" menyarankan beristirahat sejenak agar pikiran kembali segar.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'Did the biology department approve your grant request for the water-testing sensors?' },
      { speaker: 'Woman', role: 'female', text: 'They funded half of what I asked for, so I’ll have to sample four streams instead of eight.' },
    ],
    prompt: 'How will the funding decision affect the woman’s project?',
    choices: ['She must cancel the field study completely.', 'She will reduce the number of streams she monitors.', 'She will borrow sensors from the chemistry lab.', 'She will postpone data collection until next autumn.'],
    answerIndex: 1,
    explanationId: 'Karena hanya separuh dana yang disetujui, ia mengurangi sampel dari delapan sungai menjadi empat sungai.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'I can’t believe how fast the orchestra sold out its winter concert.' },
      { speaker: 'Man', role: 'male', text: 'Good news—they just announced a Sunday matinee performance for people on the waitlist.' },
    ],
    prompt: 'What does the man tell the woman?',
    choices: ['Extra tickets were added through an additional Sunday show.', 'The winter concert has been moved to a larger venue.', 'Students can enter the Saturday concert for free.', 'The waitlist has been closed permanently.'],
    answerIndex: 0,
    explanationId: 'Orkestra menambah jadwal pertunjukan siang hari Minggu (Sunday matinee) bagi pendaftar daftar tunggu.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'Are you bringing your own tent for the geology field camp next weekend?' },
      { speaker: 'Woman', role: 'female', text: 'The outdoor rec center rents them to students for five dollars, so why haul mine on the bus?' },
    ],
    prompt: 'What will the woman probably do?',
    choices: ['Bring her own tent on the bus.', 'Rent a tent from the campus recreation center.', 'Stay at a nearby hotel instead of camping.', 'Share a tent with the geology professor.'],
    answerIndex: 1,
    explanationId: 'Ia lebih memilih menyewa tenda seharga lima dolar di pusat rekreasi kampus daripada repot membawa sendiri.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Did you understand the distinction Professor Lin made between correlation and causation?' },
      { speaker: 'Man', role: 'male', text: 'Her ice-cream-and-sunburn example finally made it click for me.' },
    ],
    prompt: 'What does the man mean?',
    choices: ['He is still confused by the professor’s explanation.', 'A concrete example helped him understand the concept clearly.', 'He thinks the example was irrelevant to statistics.', 'He missed that portion of Professor Lin’s lecture.'],
    answerIndex: 1,
    explanationId: 'Ungkapan "made it click for me" berarti contoh konkret tersebut akhirnya membuatnya paham betul.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'You’re heading to the financial aid office? It’s almost four-thirty.' },
      { speaker: 'Woman', role: 'female', text: 'On Wednesdays they stay open until six specifically for evening students.' },
    ],
    prompt: 'Why is the woman not worried about the time?',
    choices: ['She already submitted her forms online.', 'The office has extended Wednesday hours.', 'Her appointment is scheduled for Thursday.', 'She knows someone who works inside after hours.'],
    answerIndex: 1,
    explanationId: 'Pada hari Rabu kantor bantuan keuangan buka lebih lama hingga pukul 18.00.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'What did you think of the visiting architect’s proposal for the new student center?' },
      { speaker: 'Man', role: 'male', text: 'The daylight atrium is stunning, though I’m skeptical about the maintenance cost of the glass roof.' },
    ],
    prompt: 'How does the man feel about the architectural proposal?',
    choices: ['He dislikes every element of the design.', 'He admires its aesthetics but questions its upkeep expenses.', 'He believes the atrium lacks sufficient natural light.', 'He wants the roof built entirely out of timber.'],
    answerIndex: 1,
    explanationId: 'Ia mengagumi keindahan atrium cahaya alami, namun meragukan biaya perawatan atap kacanya.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'Have you received your official transcript from the registrar yet?' },
      { speaker: 'Woman', role: 'female', text: 'Not the sealed paper copy, though they emailed a verified digital version this morning.' },
    ],
    prompt: 'What has the woman received so far?',
    choices: ['A sealed paper transcript by mail.', 'An authenticated electronic copy via email.', 'A notice that her account has a billing hold.', 'Nothing at all from the registrar’s office.'],
    answerIndex: 1,
    explanationId: 'Ia sudah menerima salinan digital terverifikasi lewat email pagi ini, meski salinan kertas bersegel belum datang.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'I’m torn between taking intermediate Arabic or data visualization as my spring elective.' },
      { speaker: 'Man', role: 'male', text: 'Arabic is only offered once a year, whereas data visualization runs every single term.' },
    ],
    prompt: 'What does the man imply the woman should consider?',
    choices: ['Arabic is much easier than data visualization.', 'She may want to take Arabic now since it is offered less frequently.', 'She should enroll in both electives simultaneously.', 'Data visualization is being discontinued next fall.'],
    answerIndex: 1,
    explanationId: 'Bahasa Arab hanya dibuka setahun sekali sedangkan visualisasi data ada tiap semester, menyiratkan prioritas mengambil Arab lebih dulu.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'Sorry I’m ten minutes late—the campus bike-share dock near my dorm was completely empty.' },
      { speaker: 'Woman', role: 'female', text: 'No worries; the seminar speaker hasn’t even finished setting up his slides.' },
    ],
    prompt: 'What does the woman reassure the man about?',
    choices: ['He did not miss the start of the presentation.', 'Another bike dock opened right outside the building.', 'The seminar has been rescheduled to next week.', 'She saved him a printed copy of the slides.'],
    answerIndex: 0,
    explanationId: 'Pembicara bahkan belum selesai menyiapkan salindia, jadi ia tidak ketinggalan awal presentasi.',
  },
  {
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Should I email the internship coordinator again? It’s been three days since I sent my portfolio.' },
      { speaker: 'Man', role: 'male', text: 'Give it until Friday—she mentioned she was reviewing over a hundred applications this week.' },
    ],
    prompt: 'What does the man suggest?',
    choices: ['Call the coordinator immediately.', 'Wait a couple more days before following up.', 'Resend the portfolio with different work samples.', 'Apply to a different department instead.'],
    answerIndex: 1,
    explanationId: 'Ia menyarankan menunggu hingga hari Jumat karena koordinator sedang meninjau lebih dari seratus lamaran.',
  },
  {
    lines: [
      { speaker: 'Man', role: 'male', text: 'This documentary on coral reef restoration was far more hopeful than I expected.' },
      { speaker: 'Woman', role: 'female', text: 'I know! Seeing heat-tolerant coral fragments regrow in just two years really changed my outlook.' },
    ],
    prompt: 'What surprised both speakers about the documentary?',
    choices: ['Its pessimistic tone regarding ocean warming.', 'Its encouraging evidence of rapid coral recovery.', 'The low budget used to film underwater scenes.', 'The lack of interviews with marine biologists.'],
    answerIndex: 1,
    explanationId: 'Keduanya terkesan oleh bukti pemulihan terumbu karang tahan panas yang tumbuh cepat dan memberi harapan.',
  },
];

export const TOEFL_SET3_LONGER_CONVOS = [
  {
    title: 'Archival Map Digitization Fellowship',
    lines: [
      { speaker: 'Student', role: 'male', text: 'Excuse me, Dr. Patel? I saw the notice on the geography bulletin board about the archival map digitization project.' },
      { speaker: 'Librarian', role: 'female', text: 'Hello! Yes, we’re recruiting two graduate assistants to help scan and georeference nineteenth-century maritime charts from our Special Collections vault.' },
      { speaker: 'Student', role: 'male', text: 'That sounds fascinating. I’ve worked extensively with QGIS for environmental modeling, though I haven’t handled fragile paper manuscripts before.' },
      { speaker: 'Librarian', role: 'female', text: 'Your GIS experience is actually the harder skill to train. Our conservation specialist runs a mandatory two-day workshop on handling linen-backed charts and operating the overhead cradle scanner so nothing gets creased.' },
      { speaker: 'Student', role: 'male', text: 'What kind of time commitment are you looking for? I have a lab TA shift on Tuesday and Thursday mornings.' },
      { speaker: 'Librarian', role: 'female', text: 'We ask for twelve hours a week, completely flexible between nine and five on weekdays. You’d also get co-authorship credit on the public digital atlas we’re launching in October.' },
      { speaker: 'Student', role: 'male', text: 'That fits my schedule nicely. What should I include in my application?' },
      { speaker: 'Librarian', role: 'female', text: 'Just a one-page statement of interest, one sample map you’ve georeferenced, and the name of a faculty reference by this Friday at five.' },
    ],
    questions: [
      {
        prompt: 'What is the main purpose of the conversation?',
        choices: ['To complain about restricted access to Special Collections', 'To discuss eligibility and responsibilities for a map digitization assistantship', 'To request funding for a new QGIS software license', 'To reschedule a Tuesday morning lab teaching shift'],
        answerIndex: 1,
        explanationId: 'Mahasiswa menanyakan syarat, pelatihan, jadwal, dan berkas lamaran untuk posisi asisten digitalisasi peta arsip.',
      },
      {
        prompt: 'Why is the librarian not concerned about the student’s lack of manuscript-handling experience?',
        choices: ['Only senior librarians are allowed to touch the maps.', 'A conservation specialist provides dedicated hands-on training.', 'The charts have already been photocopied onto modern paper.', 'The scanner operates automatically without human placement.'],
        answerIndex: 1,
        explanationId: 'Spesialis konservasi menyelenggarakan lokakarya wajib dua hari untuk menangani peta rapuh dan mengoperasikan pemindai.',
      },
      {
        prompt: 'What non-monetary academic benefit does the librarian mention?',
        choices: ['Waiver of spring semester tuition', 'Co-authorship credit on the upcoming public digital atlas', 'Free travel to a maritime museum in London', 'Exemption from comprehensive exams'],
        answerIndex: 1,
        explanationId: 'Asisten akan memperoleh kredit penulis bersama (co-authorship) pada atlas digital publik yang diluncurkan Oktober.',
      },
      {
        prompt: 'Which item is the student required to submit by Friday?',
        choices: ['A full undergraduate transcript', 'A sample georeferenced map', 'Two published journal articles', 'A letter from the laboratory director'],
        answerIndex: 1,
        explanationId: 'Berkas yang diminta: pernyataan minat 1 halaman, satu contoh peta ter-georeferensi, dan nama referensi dosen.',
      },
    ],
  },
  {
    title: 'Revising an Experimental Psychology Survey',
    lines: [
      { speaker: 'Student', role: 'female', text: 'Professor Brooks, thanks for meeting with me. The ethics review board sent back comments on my sleep-habits questionnaire.' },
      { speaker: 'Professor', role: 'male', text: 'Let’s take a look. Usually their first round of feedback is minor—did they flag consent wording or data storage?' },
      { speaker: 'Student', role: 'female', text: 'Two things actually. First, they noticed I asked for students’ university ID numbers to match the pre- and post-semester surveys, and they said that compromises anonymity.' },
      { speaker: 'Professor', role: 'male', text: 'Easy fix. Have participants generate their own four-character anonymous code—like the first two letters of their birth month plus the last two digits of their phone number. You can pair the two surveys without ever seeing an identity.' },
      { speaker: 'Student', role: 'female', text: 'That’s clever. Their second note was about question fourteen, where I asked, "Don’t you agree that late-night smartphone use harms exam performance?"' },
      { speaker: 'Professor', role: 'male', text: 'Ah, yes—that’s a classic leading question. Phrase it neutrally on a five-point scale, such as asking how strongly they agree or disagree with a plain factual statement, or better yet, measure their actual screen-time logs alongside self-reported sleep hours.' },
      { speaker: 'Student', role: 'female', text: 'If I resubmit the revised protocol by Monday, will we still make the fall recruitment window?' },
      { speaker: 'Professor', role: 'male', text: 'Expedited revisions normally clear in five business days, so you’ll be right on schedule.' },
    ],
    questions: [
      {
        prompt: 'Why did the ethics board object to collecting university ID numbers?',
        choices: ['ID numbers are too long for the spreadsheet software.', 'Collecting them would weaken participant anonymity.', 'Not all first-year students have received ID numbers.', 'The university forbids matching pre- and post-surveys.'],
        answerIndex: 1,
        explanationId: 'Komite etik menilai pengumpulan nomor induk mahasiswa mengganggu anonimitas peserta.',
      },
      {
        prompt: 'How does the professor propose matching the two surveys safely?',
        choices: ['By collecting only participants’ full legal names', 'By having participants create a self-generated anonymous code', 'By conducting face-to-face interviews instead of surveys', 'By assigning seats in the lecture hall'],
        answerIndex: 1,
        explanationId: 'Profesor menyarankan peserta membuat kode anonim empat karakter sendiri untuk mencocokkan survei awal dan akhir.',
      },
      {
        prompt: 'What flaw did the board identify in question fourteen?',
        choices: ['It contained complex medical jargon.', 'It was phrased as a leading question that nudges respondents.', 'It repeated question two word for word.', 'It lacked a Spanish translation.'],
        answerIndex: 1,
        explanationId: 'Pertanyaan "Don’t you agree..." bersifat mengarahkan (leading question) sehingga harus diubah menjadi netral.',
      },
      {
        prompt: 'How long does the professor expect the revised review to take?',
        choices: ['About five business days', 'At least six weeks', 'Less than twenty-four hours', 'Until the end of the spring semester'],
        answerIndex: 0,
        explanationId: 'Revisi dipercepat (expedited revisions) umumnya disetujui dalam lima hari kerja.',
      },
    ],
  },
  {
    title: 'Designing a Campus Rain-Garden Pilot',
    lines: [
      { speaker: 'Student', role: 'male', text: 'Maya, did Facilities Management get back to us about the stormwater runoff problem behind the science quad?' },
      { speaker: 'Coordinator', role: 'female', text: 'They did! Every heavy rainstorm floods the footpath there because the sloped lawn is compacted clay that barely absorbs water.' },
      { speaker: 'Student', role: 'male', text: 'So are they approving our student club’s proposal to convert that strip into a native rain garden?' },
      { speaker: 'Coordinator', role: 'female', text: 'Conditionally yes. They love that deep-rooted native sedges and irises can filter runoff before it hits the storm drains, and it costs a fraction of digging concrete culverts.' },
      { speaker: 'Student', role: 'male', text: 'What’s the condition?' },
      { speaker: 'Coordinator', role: 'female', text: 'Two things: first, we have to excavate a shallow basin lined with sandy compost so standing water drains completely within twenty-four hours—that prevents mosquito breeding. Second, our club has to commit to seasonal weeding during the first two summers until the native plants crowd out invasive weeds.' },
      { speaker: 'Student', role: 'male', text: 'We can definitely organize a student volunteer roster for summer maintenance, and the botany department offered to donate starter plugs from their greenhouse.' },
      { speaker: 'Coordinator', role: 'female', text: 'Even better! Send me the maintenance schedule by Wednesday and I’ll sign off on the soil delivery.' },
    ],
    questions: [
      {
        prompt: 'Why does the footpath behind the science quad flood during storms?',
        choices: ['A nearby underground water pipe is cracked.', 'The surrounding compacted clay soil absorbs very little water.', 'Fallen autumn leaves permanently block the storm drains.', 'The footpath sits below sea level.'],
        answerIndex: 1,
        explanationId: 'Tanah liat yang padat ("compacted clay") hampir tidak menyerap air hujan sehingga meluap ke jalur pejalan kaki.',
      },
      {
        prompt: 'Why must the rain garden drain within twenty-four hours?',
        choices: ['To avoid drowning deep-rooted sedges', 'To prevent mosquitoes from breeding in standing water', 'To comply with winter snow-removal rules', 'To protect underground electrical cables'],
        answerIndex: 1,
        explanationId: 'Air harus surut dalam 24 jam agar tidak menjadi tempat berkembang biak nyamuk.',
      },
      {
        prompt: 'What ongoing responsibility must the student club accept?',
        choices: ['Paying for concrete culverts', 'Weeding the plot seasonally for the first two summers', 'Testing drinking water inside the science building', 'Operating heavy excavation machinery'],
        answerIndex: 1,
        explanationId: 'Klub mahasiswa wajib melakukan penyiangan berkala selama dua musim panas pertama sampai tanaman asli dominan.',
      },
      {
        prompt: 'How is the botany department supporting the project?',
        choices: ['By donating starter native plants from its greenhouse', 'By grading student volunteers for course credit', 'By funding a paved bridge over the lawn', 'By supplying chemical herbicides'],
        answerIndex: 0,
        explanationId: 'Departemen botani menyumbangkan bibit tanaman asli ("starter plugs") dari rumah kaca mereka.',
      },
    ],
  },
];

export const TOEFL_SET3_ACADEMIC_TALKS = [
  {
    title: 'Roman Concrete and Marine Self-Healing Chemistry',
    audioLocale: 'en-US',
    lines: [
      { speaker: 'Professor', role: 'narrator', text: 'Modern Portland cement structures exposed to saltwater typically begin corroding within fifty years, yet ancient Roman seawalls and breakwaters have endured two millennia of Mediterranean waves. For decades, materials scientists wondered what gave Roman marine concrete its extraordinary durability.' },
      { speaker: 'Professor', role: 'narrator', text: 'The recipe combined volcanic ash—specifically pozzolana from near Mount Vesuvius—with quicklime and seawater. Recent high-resolution spectroscopy revealed tiny white mineral clasts called lime clasts embedded throughout the mortar. Previously dismissed as sloppy mixing, these clasts actually formed when builders used hot mixing with quicklime.' },
      { speaker: 'Professor', role: 'narrator', text: 'Whenever microscopic cracks develop in the seawall, seawater seeps in and dissolves the calcium-rich lime clasts. That calcium-saturated solution then recrystallizes inside the fissures as calcium carbonate or reacts with volcanic ash to form interlocking aluminum tobermorite crystals, literally healing the crack before it can spread.' },
      { speaker: 'Professor', role: 'narrator', text: 'Engineers today are adapting this hot-mixing chemistry to design longer-lasting coastal infrastructure that also emits less carbon dioxide during manufacturing than conventional Portland cement.' },
    ],
    questions: [
      {
        prompt: 'What is the main topic of the lecture?',
        choices: ['Why Roman aqueducts collapsed during earthquakes', 'The chemical mechanisms that make ancient Roman marine concrete self-healing and durable', 'How modern Portland cement replaced volcanic ash in Europe', 'Methods for excavating sunken ships in the Mediterranean'],
        answerIndex: 1,
        explanationId: 'Kuliah membahas rahasia kimia beton laut Romawi kuno yang mampu memperbaiki retakan mikro secara mandiri.',
      },
      {
        prompt: 'How did scientists previously misinterpret the white lime clasts in Roman mortar?',
        choices: ['As decorative marble fragments added intentionally', 'As evidence of poor or sloppy mixing techniques', 'As salt deposits left by modern ocean pollution', 'As fossilized shells from ancient reefs'],
        answerIndex: 1,
        explanationId: 'Sebelumnya gumpalan kapur putih tersebut keliru dianggap sebagai hasil pencampuran yang ceroboh ("sloppy mixing").',
      },
      {
        prompt: 'What happens when seawater enters a tiny crack in Roman marine concrete?',
        choices: ['It weakens the volcanic ash and widens the fissure.', 'It dissolves lime clasts that recrystallize and seal the crack.', 'It turns the mortar into liquid clay within weeks.', 'It accelerates rust inside iron reinforcement bars.'],
        answerIndex: 1,
        explanationId: 'Air laut melarutkan gumpalan kapur kaya kalsium lalu mengkristal ulang menutup retakan.',
      },
      {
        prompt: 'What environmental advantage could modern adaptations of this technique offer?',
        choices: ['Lower carbon dioxide emissions during cement production', 'Elimination of all sand mining worldwide', 'Immediate removal of plastics from coastal waters', 'Zero need for water during mixing'],
        answerIndex: 0,
        explanationId: 'Adaptasi modernnya berpotensi menghasilkan emisi karbon dioksida lebih rendah dibanding semen Portland konvensional.',
      },
    ],
  },
  {
    title: 'Magnetoreception in Migratory Songbirds',
    audioLocale: 'en-US',
    lines: [
      { speaker: 'Professor', role: 'narrator', text: 'Every autumn, tiny European robins weighing less than twenty grams navigate thousands of kilometers at night without ever having made the journey before. Alongside star patterns and polarized twilight, these songbirds rely on an internal magnetic compass.' },
      { speaker: 'Professor', role: 'narrator', text: 'Crucially, a robin’s compass does not distinguish north from south the way a hiker’s bar magnet does. Instead, it is an inclination compass: it senses the angle at which Earth’s magnetic field lines dip toward the ground, distinguishing poleward from equatorward.' },
      { speaker: 'Professor', role: 'narrator', text: 'Biophysicists believe this sensitivity arises inside light-activated proteins called cryptochromes located in the bird’s retina. When blue light strikes a cryptochrome molecule, it creates a pair of quantum-entangled electrons whose chemical reaction rate shifts subtly depending on the bird’s alignment with Earth’s magnetic field—meaning the bird may literally see magnetic direction overlaid on its vision.' },
      { speaker: 'Professor', role: 'narrator', text: 'Remarkably, controlled cage experiments show that faint urban radio-frequency noise in the AM broadcast band can disrupt this quantum compass, prompting ecologists to investigate how electromagnetic pollution affects nocturnal migrations.' },
    ],
    questions: [
      {
        prompt: 'How does a robin’s magnetic compass differ from a standard hiking compass?',
        choices: ['It functions only in complete darkness without light.', 'It detects the dip angle of field lines (poleward vs. equatorward) rather than polarity.', 'It requires the bird to follow coastlines visually.', 'It is located in the bird’s wing feathers rather than its eyes.'],
        answerIndex: 1,
        explanationId: 'Kompas burung robin adalah kompas inklinasi yang membaca sudut kemiringan garis medan magnet (ke arah kutub vs ekuator).',
      },
      {
        prompt: 'What role does blue light play in the proposed cryptochrome mechanism?',
        choices: ['It blinds nocturnal predators during migration.', 'It triggers the formation of electron pairs sensitive to magnetic alignment.', 'It warms the bird’s retina in cold northern air.', 'It converts star patterns into audible clicks.'],
        answerIndex: 1,
        explanationId: 'Cahaya biru mengaktifkan protein kriptokrom membentuk pasangan elektron terjerat kuantum yang peka terhadap arah medan magnet.',
      },
      {
        prompt: 'What surprising factor disrupted bird orientation in controlled experiments?',
        choices: ['Low-frequency ocean waves', 'Faint urban radio-frequency noise in the AM band', 'Changes in barometric air pressure', 'Artificial green streetlights'],
        answerIndex: 1,
        explanationId: 'Derau frekuensi radio perkotaan lemah pada pita AM mengganggu kompas kuantum burung.',
      },
      {
        prompt: 'According to the lecture, where are cryptochrome proteins found in the bird?',
        choices: ['Inside the inner ear', 'In the retina of the eye', 'Along the upper beak bone', 'Within the flight muscles'],
        answerIndex: 1,
        explanationId: 'Protein kriptokrom berada di retina mata burung sehingga arah magnet kemungkinan terlihat secara visual.',
      },
    ],
  },
  {
    title: 'The Economics of Behavioral Nudges in Public Policy',
    audioLocale: 'en-US',
    lines: [
      { speaker: 'Professor', role: 'narrator', text: 'Traditional policy tools rely either on mandates—forbidding a behavior by law—or on financial incentives like taxes and subsidies. Behavioral economics introduced a third approach popularized as the "nudge": subtly reshaping the choice architecture without removing anyone’s freedom to choose.' },
      { speaker: 'Professor', role: 'narrator', text: 'One of the clearest illustrations is default enrollment in retirement savings plans. When companies switched from requiring new hires to opt in to automatically enrolling them while allowing effortless opt-out, participation rates routinely jumped from around forty-five percent to over eighty-five percent.' },
      { speaker: 'Professor', role: 'narrator', text: 'Similarly, utility bills that compare a household’s electricity usage with that of energy-efficient neighbors consistently trim consumption by two to four percent. However, critics caution against treating nudges as a magic cure-all.' },
      { speaker: 'Professor', role: 'narrator', text: 'Large-scale meta-analyses show that nudge effects often fade once reminders stop, and structural crises—such as underfunded transit networks or high housing costs—cannot be solved merely by clever form design. Most policy scholars therefore view nudges as a low-cost complement to, rather than a substitute for, substantive regulation and investment.' },
    ],
    questions: [
      {
        prompt: 'What defines a behavioral "nudge" in public policy?',
        choices: ['Imposing heavy fines on undesirable choices', 'Adjusting how options are presented while preserving freedom of choice', 'Replacing all government taxes with voluntary donations', 'Using subliminal advertising without public disclosure'],
        answerIndex: 1,
        explanationId: 'Nudge menata ulang arsitektur pilihan secara halus tanpa mencabut kebebasan individu untuk memilih.',
      },
      {
        prompt: 'What happened when companies changed retirement plans to automatic enrollment with easy opt-out?',
        choices: ['Employee participation rose sharply from roughly 45% to above 85%.', 'Most employees immediately opted out in protest.', 'Total savings dropped because employees contributed less.', 'Only senior executives remained enrolled.'],
        answerIndex: 0,
        explanationId: 'Tingkat partisipasi melonjak drastis dari sekitar 45% menjadi lebih dari 85%.',
      },
      {
        prompt: 'What limitation of nudges do critics and meta-analyses highlight?',
        choices: ['They are far more expensive to administer than infrastructure projects.', 'Their impact can diminish over time and cannot replace structural solutions.', 'They are illegal in most European democracies.', 'They work only for utility bills and never for financial savings.'],
        answerIndex: 1,
        explanationId: 'Efek nudge sering memudar jika pengingat berhenti dan tidak bisa menggantikan perbaikan struktural maupun investasi nyata.',
      },
      {
        prompt: 'How do most policy scholars currently view nudges?',
        choices: ['As an outdated theory disproven by recent data', 'As an inexpensive complement to substantive regulation and investment', 'As a complete replacement for taxation and public spending', 'As effective only in private corporate offices'],
        answerIndex: 1,
        explanationId: 'Mayoritas pakar memandang nudge sebagai pelengkap berbiaya rendah bagi regulasi dan investasi substantif.',
      },
    ],
  },
  {
    title: 'Hydrothermal Vents and Chemosynthetic Ecosystems',
    audioLocale: 'en-US',
    lines: [
      { speaker: 'Professor', role: 'narrator', text: 'Until 1977, biologists assumed that virtually all complex life on Earth ultimately depended on sunlight and photosynthesis. That assumption shattered when the submersible Alvin descended two and a half kilometers along the Galápagos Rift and photographed thriving colonies of two-meter-long giant tube worms clustered around superheated mineral chimneys.' },
      { speaker: 'Professor', role: 'narrator', text: 'These hydrothermal vents form where seawater percolates down through cracks in oceanic crust, heats to over three hundred fifty degrees Celsius near magma chambers, and erupts back into the freezing abyss loaded with dissolved hydrogen sulfide and iron.' },
      { speaker: 'Professor', role: 'narrator', text: 'Because sunlight never penetrates two kilometers down, the base of this food web is chemosynthesis. Specialized bacteria oxidize hydrogen sulfide to fix carbon into organic nutrients. Giant tube worms lack mouths and digestive tracts altogether; instead, they house billions of these symbiotic bacteria inside an internal organ called a trophosome.' },
      { speaker: 'Professor', role: 'narrator', text: 'Beyond rewriting marine biology, hydrothermal ecosystems have reshaped astrobiology: similar seafloor vents may exist beneath the icy crusts of Jupiter’s moon Europa and Saturn’s moon Enceladus, making them prime targets in the search for extraterrestrial microbial life.' },
    ],
    questions: [
      {
        prompt: 'What long-held biological assumption was overturned by the 1977 Galápagos Rift discovery?',
        choices: ['That volcanic activity cannot occur beneath ocean floors', 'That all complex food webs ultimately require sunlight and photosynthesis', 'That bacteria cannot survive at freezing temperatures', 'That marine worms exist only in shallow coral reefs'],
        answerIndex: 1,
        explanationId: 'Penemuan 1977 mematahkan asumsi bahwa semua rantai makanan kompleks bergantung pada sinar matahari dan fotosintesis.',
      },
      {
        prompt: 'How do giant tube worms obtain nourishment without a mouth or digestive tract?',
        choices: ['By absorbing dissolved sunlight through their red plumes', 'Through symbiotic chemosynthetic bacteria living inside their trophosome', 'By filtering dead plankton falling from the ocean surface', 'By preying on smaller deep-sea crabs'],
        answerIndex: 1,
        explanationId: 'Cacing tabung raksasa menampung miliaran bakteri kemosintesis simbiotik di dalam organ trofosomnya.',
      },
      {
        prompt: 'What energy source drives chemosynthesis around hydrothermal vents?',
        choices: ['Ultraviolet radiation from bioluminescent fish', 'Chemical oxidation of dissolved compounds such as hydrogen sulfide', 'Kinetic friction from ocean tides', 'Heat absorbed directly by green algae'],
        answerIndex: 1,
        explanationId: 'Bakteri khusus mengoksidasi hidrogen sulfida untuk memfiksasi karbon menjadi nutrisi organik.',
      },
      {
        prompt: 'Why are astrobiologists particularly excited about hydrothermal vents?',
        choices: ['They prove Mars once had coral reefs.', 'Analogous seafloor vents beneath icy moons like Europa and Enceladus could support life without sunlight.', 'Vent bacteria can survive travel through open space.', 'They produce breathable oxygen for human astronauts.'],
        answerIndex: 1,
        explanationId: 'Ventilasi serupa di bawah kerak es bulan Europa dan Enceladus berpotensi menopang kehidupan mikroba tanpa cahaya matahari.',
      },
    ],
  },
  {
    title: 'Acoustic Design in Ancient Greek Amphitheaters',
    audioLocale: 'en-US',
    lines: [
      { speaker: 'Professor', role: 'narrator', text: 'Stand at the center of the fourth-century BCE theater of Epidaurus in Greece, drop a coin or strike a match, and a spectator sitting sixty meters away in the top row can hear it distinctly—even though the open-air amphitheater holds fourteen thousand people.' },
      { speaker: 'Professor', role: 'narrator', text: 'For years, tour guides credited prevailing winds or hidden bronze resonators. However, acoustic physicists who measured Epidaurus discovered that the true secret lies in the geometry of the stepped limestone seating rows themselves.' },
      { speaker: 'Professor', role: 'narrator', text: 'The corrugated rows act as an acoustic filter—specifically, a Bragg grating—that selectively dampens low-frequency background noise below five hundred hertz, such as wind rustling and audience murmurs. Meanwhile, higher frequencies carrying the clarity of human speech reflect cleanly toward listeners.' },
      { speaker: 'Professor', role: 'narrator', text: 'Wait—you might wonder why cutting out low frequencies doesn’t make actors’ voices sound tinny. Thanks to a psychoacoustic phenomenon called virtual pitch, the human brain automatically reconstructs the missing fundamental bass tone from the remaining higher harmonics, preserving natural warmth while eliminating rumble.' },
    ],
    questions: [
      {
        prompt: 'According to acoustic physicists, what primarily accounts for the exceptional clarity at Epidaurus?',
        choices: ['Prevailing hillside winds blowing toward the top row', 'The stepped geometry of the limestone seats acting as an acoustic filter', 'Hidden bronze jars buried beneath the orchestra floor', 'A wooden roof that originally covered the theater'],
        answerIndex: 1,
        explanationId: 'Fisikawan akustik menemukan bahwa bentuk berundak kursi batu kapur berfungsi sebagai filter akustik (Bragg grating).',
      },
      {
        prompt: 'Which sounds are selectively suppressed by the stepped seating rows?',
        choices: ['High-pitched consonant sounds from actors’ voices', 'Low-frequency background noises such as wind and crowd murmurs', 'All frequencies above two thousand hertz', 'Echoes produced by musical flutes'],
        answerIndex: 1,
        explanationId: 'Deretan kursi meredam bising latar berfrekuensi rendah (<500 Hz) seperti angin dan gumaman penonton.',
      },
      {
        prompt: 'Why do actors’ voices still sound rich and natural despite the suppression of low frequencies?',
        choices: ['Actors wore special brass megaphones inside their masks.', 'The human brain reconstructs the missing bass pitch from higher harmonics.', 'The stage floor amplified low frequencies electronically.', 'Spectators sat much closer than sixty meters in antiquity.'],
        answerIndex: 1,
        explanationId: 'Melalui fenomena psikoakustik "virtual pitch", otak manusia merekonstruksi nada dasar rendah dari harmonik tinggi yang tersisa.',
      },
      {
        prompt: 'How does the professor organize the explanation?',
        choices: ['By dismissing popular myths before explaining the physical and perceptual mechanisms', 'By comparing Greek theaters chronologically with Roman coliseums', 'By arguing that modern concert halls should abandon limestone', 'By listing biographies of classical Greek playwrights'],
        answerIndex: 0,
        explanationId: 'Profesor membantah anggapan lama (angin/resonator perunggu), lalu menjelaskan mekanisme fisika (Bragg grating) dan persepsi otak (virtual pitch).',
      },
    ],
  },
];

export const TOEFL_SET3_STRUCTURE = [
  {
    prompt: 'Not until the mid-nineteenth century ______ widely accepted by European physicians.',
    choices: ['did the germ theory of disease become', 'the germ theory of disease became', 'became the germ theory of disease', 'was becoming the germ theory of disease'],
    answerIndex: 0,
    explanationId: 'Frasa negatif "Not until + keterangan waktu" di awal kalimat mewajibkan inversi pada klausa utama: "did + subjek + V1".',
  },
  {
    prompt: 'The Arctic tern migrates farther each year than ______ known on Earth.',
    choices: ['any other bird', 'any bird', 'all birds', 'other bird'],
    answerIndex: 0,
    explanationId: 'Saat membandingkan satu anggota dengan anggota lain dalam kelompok yang sama, gunakan "any other + kata benda tunggal" ("any other bird").',
  },
  {
    prompt: '______ by subterranean geothermal heat, Iceland’s greenhouses cultivate tomatoes and cucumbers throughout the dark winter.',
    choices: ['Warming', 'Warmed', 'Having warm', 'To warming'],
    answerIndex: 1,
    explanationId: 'Klausa partisipel pasif ("Warmed by...") menerangkan subjek "Iceland’s greenhouses" yang dipanaskan oleh panas bumi.',
  },
  {
    prompt: 'Archaeologists excavated a Bronze Age settlement ______ sophisticated irrigation canals surprised historians.',
    choices: ['which', 'whose', 'that', 'whom'],
    answerIndex: 1,
    explanationId: 'Kata ganti relatif posesif "whose" menunjukkan kepemilikan ("whose sophisticated irrigation canals").',
  },
  {
    prompt: 'Had the coastal levee been reinforced earlier, the storm surge ______ far less severe damage.',
    choices: ['would cause', 'would have caused', 'caused', 'will have caused'],
    answerIndex: 1,
    explanationId: 'Inversi pengandaian tipe 3 ("Had + S + V3") menuntut klausa utama "would have + V3".',
  },
  {
    prompt: 'The committee recommended that every laboratory technician ______ annual biosafety certification.',
    choices: ['completes', 'completed', 'complete', 'to complete'],
    answerIndex: 2,
    explanationId: 'Subjunctive sesudah "recommended that" memakai kata kerja dasar tanpa -s ("complete").',
  },
  {
    prompt: 'So dense ______ that explorers required radar imaging to map the ancient plazas beneath the canopy.',
    choices: ['the rainforest foliage was', 'was the rainforest foliage', 'did the rainforest foliage', 'were the rainforest foliage'],
    answerIndex: 1,
    explanationId: 'Pola inversi penekanan "So + adj + verb + subject + that..." → "So dense was the rainforest foliage that...".',
  },
  {
    prompt: 'Neither the chief economist nor the regional analysts ______ able to predict the sudden currency rebound.',
    choices: ['was', 'were', 'has been', 'is'],
    answerIndex: 1,
    explanationId: 'Pada konstruksi "Neither A nor B", kata kerja mengikuti subjek terdekat ("the regional analysts" jamak → "were").',
  },
  {
    prompt: 'Copper is prized in electrical engineering not only for its high conductivity ______ for its remarkable ductility.',
    choices: ['and also', 'but also', 'as well', 'or else'],
    answerIndex: 1,
    explanationId: 'Pasangan korelatif baku untuk "not only" adalah "but also".',
  },
  {
    prompt: 'The denser the ocean water becomes through cooling and salinity, ______ it sinks toward the abyssal plain.',
    choices: ['the rapid', 'more rapidly', 'the more rapidly', 'most rapidly'],
    answerIndex: 2,
    explanationId: 'Pola perbandingan ganda "The + comparative ..., the + comparative ..." → "the more rapidly".',
  },
  {
    prompt: 'In addition to ______ atmospheric carbon, mature mangrove forests buffer tropical coastlines against cyclones.',
    choices: ['sequester', 'sequestering', 'sequestered', 'sequestration of'],
    answerIndex: 1,
    explanationId: 'Frasa preposisi "In addition to" diikuti gerund ("sequestering") yang memiliki objek langsung "atmospheric carbon".',
  },
  {
    prompt: 'A supernova occurs when a massive star exhausts its nuclear fuel and its core collapses under ______.',
    choices: ['its own gravity', 'their own gravity', 'itself gravity', 'it own gravity'],
    answerIndex: 0,
    explanationId: 'Subjek tunggal "a massive star / its core" memerlukan kata sifat posesif tunggal "its own gravity".',
  },
  {
    prompt: '______ of the newly synthesized alloys withstood temperatures exceeding twelve hundred degrees Celsius.',
    choices: ['Little', 'Much', 'Several', 'Every'],
    answerIndex: 2,
    explanationId: '"Alloys" adalah kata benda jamak yang dapat dihitung, sehingga determiner yang tepat adalah "Several".',
  },
  {
    prompt: 'Marie Curie remains the only scientist ______ Nobel Prizes in two distinct scientific disciplines.',
    choices: ['winning', 'to have won', 'who winning', 'has won'],
    answerIndex: 1,
    explanationId: 'Sesudah "the only + noun", infinitive sempurna ("to have won") menyatakan pencapaian lampau secara tepat dan ringkas.',
  },
  {
    prompt: 'Although ______ as a simple decorative art, origami has inspired deployable solar arrays for space telescopes.',
    choices: ['often regarded', 'often regarding', 'it regarding', 'regarded it'],
    answerIndex: 0,
    explanationId: 'Reduksi klausa adverbial pasif ("Although [it is] often regarded...") menggunakan past participle "often regarded".',
  },
];

export const TOEFL_SET3_ERROR_ID = [
  { errorSentenceParts: [{ text: 'The ' }, { text: 'discovering', segment: 'A' }, { text: ' of exoplanets orbiting ' }, { text: 'distant', segment: 'B' }, { text: ' stars ' }, { text: 'has transformed', segment: 'C' }, { text: ' modern ' }, { text: 'astronomy', segment: 'D' }, { text: '.' }], answerIndex: 0, explanationId: '(A) salah: harus menggunakan kata benda "discovery", bukan gerund "discovering" di depan "of".' },
  { errorSentenceParts: [{ text: 'Each of the ' }, { text: 'volunteers', segment: 'A' }, { text: ' participating in the clinical trial ' }, { text: 'were given', segment: 'B' }, { text: ' a detailed ' }, { text: 'schedule', segment: 'C' }, { text: ' prior to ' }, { text: 'enrollment', segment: 'D' }, { text: '.' }], answerIndex: 1, explanationId: '(B) salah: subjeknya tunggal ("Each"), sehingga kata kerja harus tunggal "was given".' },
  { errorSentenceParts: [{ text: 'The museum’s ' }, { text: 'newly', segment: 'A' }, { text: ' restored frescoes are ' }, { text: 'much more', segment: 'B' }, { text: ' vivid ' }, { text: 'as', segment: 'C' }, { text: ' historians had ' }, { text: 'expected', segment: 'D' }, { text: '.' }], answerIndex: 2, explanationId: '(C) salah: perbandingan tingkat lebih ("more vivid") harus berpasangan dengan "than", bukan "as".' },
  { errorSentenceParts: [{ text: 'Despite ' }, { text: 'of', segment: 'A' }, { text: ' prolonged drought conditions, the desert shrub ' }, { text: 'managed', segment: 'B' }, { text: ' to produce ' }, { text: 'viable', segment: 'C' }, { text: ' seeds ' }, { text: 'every spring', segment: 'D' }, { text: '.' }], answerIndex: 0, explanationId: '(A) salah: "Despite" tidak pernah diikuti "of" (gunakan "Despite" saja atau "In spite of").' },
  { errorSentenceParts: [{ text: 'Geologists ' }, { text: 'measure', segment: 'A' }, { text: ' both the ' }, { text: 'deep', segment: 'B' }, { text: ' and the ' }, { text: 'chemical composition', segment: 'C' }, { text: ' of ' }, { text: 'subsurface', segment: 'D' }, { text: ' aquifers.' }], answerIndex: 1, explanationId: '(B) salah: paralel dengan "chemical composition" membutuhkan kata benda "depth", bukan kata sifat "deep".' },
  { errorSentenceParts: [{ text: 'The documentary examines ' }, { text: 'how', segment: 'A' }, { text: ' urban birds ' }, { text: 'adapts', segment: 'B' }, { text: ' their vocal pitch ' }, { text: 'to overcome', segment: 'C' }, { text: ' traffic ' }, { text: 'noise', segment: 'D' }, { text: '.' }], answerIndex: 1, explanationId: '(B) salah: subjek jamak "urban birds" memerlukan kata kerja jamak "adapt".' },
  { errorSentenceParts: [{ text: 'Because the ' }, { text: 'equipments', segment: 'A' }, { text: ' inside the cleanroom ' }, { text: 'are', segment: 'B' }, { text: ' highly sensitive, ' }, { text: 'technicians', segment: 'C' }, { text: ' wear ' }, { text: 'protective', segment: 'D' }, { text: ' suits.' }], answerIndex: 0, explanationId: '(A) salah: "equipment" adalah kata benda tak terhitung (uncountable) dan tidak memakai akhiran -s.' },
  { errorSentenceParts: [{ text: 'The composer ' }, { text: 'was', segment: 'A' }, { text: ' praised for ' }, { text: 'blending', segment: 'B' }, { text: ' classical orchestration, ' }, { text: 'folk melodies', segment: 'C' }, { text: ', and ' }, { text: 'improvising jazz', segment: 'D' }, { text: '.' }], answerIndex: 3, explanationId: '(D) salah: tidak paralel dengan dua frasa nomina sebelumnya; seharusnya "jazz improvisation".' },
  { errorSentenceParts: [{ text: 'Between ' }, { text: 'you and I', segment: 'A' }, { text: ', the revised zoning ' }, { text: 'ordinance', segment: 'B' }, { text: ' will ' }, { text: 'likely', segment: 'C' }, { text: ' face strong ' }, { text: 'opposition', segment: 'D' }, { text: '.' }], answerIndex: 0, explanationId: '(A) salah: setelah preposisi "Between" harus memakai kata ganti objek "me" ("Between you and me").' },
  { errorSentenceParts: [{ text: 'Seismographs ' }, { text: 'located', segment: 'A' }, { text: ' along the Pacific Rim ' }, { text: 'can detect', segment: 'B' }, { text: ' tremors ' }, { text: 'so faint', segment: 'C' }, { text: ' that humans barely ' }, { text: 'feeling', segment: 'D' }, { text: ' them.' }], answerIndex: 3, explanationId: '(D) salah: klausa "that humans barely..." membutuhkan kata kerja finit "feel", bukan participle "feeling".' },
  { errorSentenceParts: [{ text: 'The ' }, { text: 'number of', segment: 'A' }, { text: ' electric buses ' }, { text: 'operating', segment: 'B' }, { text: ' in metropolitan fleets ' }, { text: 'have doubled', segment: 'C' }, { text: ' since ' }, { text: '2022', segment: 'D' }, { text: '.' }], answerIndex: 2, explanationId: '(C) salah: subjek "The number of..." selalu tunggal → harus "has doubled".' },
  { errorSentenceParts: [{ text: 'Professor Alvarez spoke ' }, { text: 'so quick', segment: 'A' }, { text: ' during the ' }, { text: 'opening', segment: 'B' }, { text: ' briefing that ' }, { text: 'several', segment: 'C' }, { text: ' students struggled to take ' }, { text: 'notes', segment: 'D' }, { text: '.' }], answerIndex: 0, explanationId: '(A) salah: menerangkan kata kerja "spoke" membutuhkan adverbia "so quickly", bukan kata sifat "quick".' },
  { errorSentenceParts: [{ text: 'A ' }, { text: 'five-years', segment: 'A' }, { text: ' longitudinal study ' }, { text: 'tracked', segment: 'B' }, { text: ' reading fluency ' }, { text: 'among', segment: 'C' }, { text: ' bilingual elementary ' }, { text: 'pupils', segment: 'D' }, { text: '.' }], answerIndex: 0, explanationId: '(A) salah: kata sifat majemuk penghubung tidak berbentuk jamak → seharusnya "five-year".' },
  { errorSentenceParts: [{ text: 'Algae blooms ' }, { text: 'consume', segment: 'A' }, { text: ' dissolved oxygen ' }, { text: 'when', segment: 'B' }, { text: ' they decompose, ' }, { text: 'which', segment: 'C' }, { text: ' ' }, { text: 'harmful', segment: 'D' }, { text: ' to aquatic wildlife.' }], answerIndex: 3, explanationId: '(D) salah: klausa relatif "which..." kehilangan kata kerja penghubung → seharusnya "which is harmful".' },
  { errorSentenceParts: [{ text: 'The curator ' }, { text: 'insisted', segment: 'A' }, { text: ' that the fragile tapestry ' }, { text: 'was kept', segment: 'B' }, { text: ' away from ' }, { text: 'direct', segment: 'C' }, { text: ' ultraviolet ' }, { text: 'light', segment: 'D' }, { text: '.' }], answerIndex: 1, explanationId: '(B) salah: subjunctive pasif sesudah "insisted that" harus "be kept", bukan "was kept".' },
  { errorSentenceParts: [{ text: 'Unlike ' }, { text: 'another', segment: 'A' }, { text: ' marsupials, the Virginia opossum ' }, { text: 'thrives', segment: 'B' }, { text: ' across ' }, { text: 'diverse', segment: 'C' }, { text: ' North American ' }, { text: 'habitats', segment: 'D' }, { text: '.' }], answerIndex: 0, explanationId: '(A) salah: "marsupials" berbentuk jamak sehingga harus memakai "other", bukan "another".' },
  { errorSentenceParts: [{ text: 'The pharmaceutical firm ' }, { text: 'had already began', segment: 'A' }, { text: ' ' }, { text: 'phase-two', segment: 'B' }, { text: ' trials ' }, { text: 'before', segment: 'C' }, { text: ' securing ' }, { text: 'international', segment: 'D' }, { text: ' partners.' }], answerIndex: 0, explanationId: '(A) salah: sesudah "had already" harus memakai past participle V3 "begun", bukan V2 "began" ("had already begun").' },
  { errorSentenceParts: [{ text: 'By ' }, { text: 'analyzing', segment: 'A' }, { text: ' tree rings, climatologists ' }, { text: 'can reconstruct', segment: 'B' }, { text: ' rainfall patterns ' }, { text: 'dating back', segment: 'C' }, { text: ' for ' }, { text: 'thousand', segment: 'D' }, { text: ' of years.' }], answerIndex: 3, explanationId: '(D) salah: ungkapan jumlah tak tentu harus jamak → "thousands of years".' },
  { errorSentenceParts: [{ text: 'The ' }, { text: 'principal', segment: 'A' }, { text: ' difference between ' }, { text: 'mitosis', segment: 'B' }, { text: ' and meiosis ' }, { text: 'lie', segment: 'C' }, { text: ' in the number of ' }, { text: 'daughter cells', segment: 'D' }, { text: ' produced.' }], answerIndex: 2, explanationId: '(C) salah: subjek utamanya tunggal ("The principal difference"), sehingga kata kerja harus "lies".' },
  { errorSentenceParts: [{ text: 'Although ' }, { text: 'she was', segment: 'A' }, { text: ' trained ' }, { text: 'primarily', segment: 'B' }, { text: ' as a botanist, ' }, { text: 'but', segment: 'C' }, { text: ' Dr. Sato also ' }, { text: 'published', segment: 'D' }, { text: ' essays on ethics.' }], answerIndex: 2, explanationId: '(C) salah: "Although" tidak boleh dipasangkan dengan "but" dalam kalimat yang sama.' },
  { errorSentenceParts: [{ text: 'The ' }, { text: 'more closer', segment: 'A' }, { text: ' a planet orbits ' }, { text: 'its', segment: 'B' }, { text: ' host star, the ' }, { text: 'shorter', segment: 'C' }, { text: ' its orbital ' }, { text: 'period', segment: 'D' }, { text: ' becomes.' }], answerIndex: 0, explanationId: '(A) salah: perbandingan ganda (double comparative) — cukup "The closer", tanpa "more".' },
  { errorSentenceParts: [{ text: 'Solar microgrids ' }, { text: 'enable', segment: 'A' }, { text: ' remote island clinics ' }, { text: 'maintaining', segment: 'B' }, { text: ' cold storage ' }, { text: 'for', segment: 'C' }, { text: ' vital ' }, { text: 'vaccines', segment: 'D' }, { text: '.' }], answerIndex: 1, explanationId: '(B) salah: pola baku "enable + objek + to-infinitive" → seharusnya "to maintain".' },
  { errorSentenceParts: [{ text: 'Few ' }, { text: 'architectural', segment: 'A' }, { text: ' landmarks ' }, { text: 'in', segment: 'B' }, { text: ' Kyoto attract ' }, { text: 'as many', segment: 'C' }, { text: ' annual visitors ' }, { text: 'than', segment: 'D' }, { text: ' Kiyomizu-dera.' }], answerIndex: 3, explanationId: '(D) salah: pasangan perbandingan setara "as many ... as", bukan "than".' },
  { errorSentenceParts: [{ text: 'The ' }, { text: 'astronomer', segment: 'A' }, { text: ' ' }, { text: 'whom discovered', segment: 'B' }, { text: ' the comet ' }, { text: 'received', segment: 'C' }, { text: ' an honorary medal ' }, { text: 'in Geneva', segment: 'D' }, { text: '.' }], answerIndex: 1, explanationId: '(B) salah: subjek klausa relatif sebelum "discovered" harus "who", bukan "whom" ("who discovered").' },
  { errorSentenceParts: [{ text: 'Water ' }, { text: 'expands', segment: 'A' }, { text: ' when it ' }, { text: 'freezes', segment: 'B' }, { text: ', making ice ' }, { text: 'less', segment: 'C' }, { text: ' dense than ' }, { text: 'liquid waters', segment: 'D' }, { text: '.' }], answerIndex: 3, explanationId: '(D) salah: "water" sebagai zat kimia bersifat uncountable → seharusnya "liquid water".' },
];
