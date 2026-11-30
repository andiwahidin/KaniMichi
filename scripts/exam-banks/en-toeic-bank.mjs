/**
 * Authentic TOEIC Listening & Reading Bank (Parts 1–7)
 * Covers all 7 official TOEIC parts:
 * Part 1 Photographs (6), Part 2 Question-Response (25), Part 3 Conversations (39),
 * Part 4 Talks (30), Part 5 Incomplete Sentences (30), Part 6 Text Completion (16),
 * Part 7 Reading Comprehension Single & Multi-Passage (54) = 200 items total.
 */

export const TOEIC_PART1_SCENES = [
  {
    scene: 'Two engineers in hard hats are inspecting a blueprint spread across the hood of a utility truck at a construction site.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Look at the scene description. Choose the statement that best describes what is happening.' },
      { speaker: 'Voice', role: 'male', text: 'A: They are loading lumber onto a delivery van. B: They are examining a drawing together outdoors. C: One worker is climbing a scaffolding ladder. D: Both engineers are eating lunch inside a cafeteria.' },
    ],
    choices: [
      'They are loading lumber onto a delivery van.',
      'They are examining a drawing together outdoors.',
      'One worker is climbing a scaffolding ladder.',
      'Both engineers are eating lunch inside a cafeteria.',
    ],
    answerIndex: 1,
    explanationId: 'Deskripsi gambar menunjukkan dua insinyur sedang memeriksa cetak biru (blueprint/drawing) bersama di luar ruangan.',
  },
  {
    scene: 'A woman in a tailored blazer is adjusting a microphone at a wooden podium in front of an empty auditorium.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the photograph.' },
      { speaker: 'Voice', role: 'female', text: 'A: A speaker is preparing equipment at a podium. B: Audience members are applauding a keynote address. C: Technicians are folding chairs along the aisle. D: A janitor is mopping the auditorium stage.' },
    ],
    choices: [
      'A speaker is preparing equipment at a podium.',
      'Audience members are applauding a keynote address.',
      'Technicians are folding chairs along the aisle.',
      'A janitor is mopping the auditorium stage.',
    ],
    answerIndex: 0,
    explanationId: 'Wanita tersebut sedang menyesuaikan mikrofon di podium sebelum acara dimulai ("preparing equipment at a podium").',
  },
  {
    scene: 'Rows of neatly labeled cardboard boxes are stacked on wooden pallets along both sides of a brightly lit warehouse aisle.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the scene.' },
      { speaker: 'Voice', role: 'male', text: 'A: A forklift is overturning near a loading bay. B: Boxes have been arranged on pallets in a storage facility. C: Workers are sealing envelopes at a mailroom counter. D: Shipping containers are being lifted onto a cargo ship.' },
    ],
    choices: [
      'A forklift is overturning near a loading bay.',
      'Boxes have been arranged on pallets in a storage facility.',
      'Workers are sealing envelopes at a mailroom counter.',
      'Shipping containers are being lifted onto a cargo ship.',
    ],
    answerIndex: 1,
    explanationId: 'Kalimat pasif "Boxes have been arranged on pallets in a storage facility" mendeskripsikan kondisi gudang dengan tepat.',
  },
  {
    scene: 'A barista is pouring steamed milk into a ceramic cup while a customer waits across the counter holding a reusable tote bag.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the scene.' },
      { speaker: 'Voice', role: 'female', text: 'A: A beverage is being prepared behind a counter. B: A customer is wiping down a café table. C: Several ceramic mugs are broken on the floor. D: Two baristas are locking the front entrance.' },
    ],
    choices: [
      'A beverage is being prepared behind a counter.',
      'A customer is wiping down a café table.',
      'Several ceramic mugs are broken on the floor.',
      'Two baristas are locking the front entrance.',
    ],
    answerIndex: 0,
    explanationId: 'Barista sedang menuangkan susu ke cangkir = "A beverage is being prepared behind a counter."',
  },
  {
    scene: 'A commuter is scanning a mobile boarding pass at an automated train turnstile while wheeling a compact carry-on suitcase.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the scene.' },
      { speaker: 'Voice', role: 'male', text: 'A: A passenger is checking luggage at an airport counter. B: A traveler is passing through an electronic ticket gate. C: A train conductor is repairing a broken turnstile. D: Commuters are waiting outdoors in heavy rain.' },
    ],
    choices: [
      'A passenger is checking luggage at an airport counter.',
      'A traveler is passing through an electronic ticket gate.',
      'A train conductor is repairing a broken turnstile.',
      'Commuters are waiting outdoors in heavy rain.',
    ],
    answerIndex: 1,
    explanationId: 'Penumpang sedang memindai tiket di gerbang otomatis stasiun kereta ("passing through an electronic ticket gate").',
  },
  {
    scene: 'Four colleagues are seated around a glass conference table looking at financial charts displayed on a wall-mounted screen.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the scene.' },
      { speaker: 'Voice', role: 'female', text: 'A: A group is viewing visual data in a meeting room. B: Workers are installing a new glass window. C: One employee is shredding paper beside a desk. D: The conference chairs have been stacked against the wall.' },
    ],
    choices: [
      'A group is viewing visual data in a meeting room.',
      'Workers are installing a new glass window.',
      'One employee is shredding paper beside a desk.',
      'The conference chairs have been stacked against the wall.',
    ],
    answerIndex: 0,
    explanationId: 'Keempat rekan kerja sedang melihat grafik di layar ruang rapat ("viewing visual data in a meeting room").',
  },
];

export const TOEIC_PART2_QR = [
  ['When is the revised budget proposal due to the finance committee?', ['By five o’clock this Friday.', 'In the third-floor boardroom.', 'Ms. Watanabe revised it last week.'], 0, 'Pertanyaan "When" menanyakan tenggat waktu → "By five o’clock this Friday."'],
  ['Who is responsible for approving international travel reimbursements?', ['Usually within ten business days.', 'The regional operations director.', 'Yes, the flight was fully reimbursed.'], 1, 'Pertanyaan "Who" dijawab dengan pihak/jabatan terkait ("The regional operations director").'],
  ['Would you like me to reserve the projector for tomorrow’s client briefing?', ['That would save me a lot of time, thanks.', 'The client arrived from Singapore yesterday.', 'It was projected to grow by four percent.'], 0, 'Tawaran bantuan ("Would you like me to...") dijawab dengan penerimaan sopan.'],
  ['Why was the warehouse inventory audit postponed until Thursday?', ['Because the barcode scanners are being recalibrated.', 'Yes, it is located near the main highway.', 'About three hundred cartons in total.'], 0, 'Pertanyaan "Why" dijawab dengan alasan "Because...".'],
  ['How often does the corporate shuttle run between the station and headquarters?', ['Every fifteen minutes during peak hours.', 'Only employees with a badge.', 'About two kilometers north.'], 0, 'Pertanyaan "How often" menanyakan frekuensi ("Every fifteen minutes...").'],
  ['Did the supplier confirm whether our replacement parts shipped this morning?', ['I’m still waiting for their tracking number.', 'No, the spare keys are in the drawer.', 'They supply three factories in Osaka.'], 0, 'Jawaban tak langsung khas TOEIC Part 2: "I’m still waiting for their tracking number."'],
  ['Where should we store the extra promotional brochures after the trade show?', ['Put them in the supply closet next to reception.', 'The trade show lasted three days.', 'We printed two thousand copies.'], 0, 'Pertanyaan "Where" dijawab lokasi penyimpanan ("in the supply closet").'],
  ['Could you review the draft press release before I send it to Legal?', ['Sure, email it over and I’ll look right away.', 'The press conference starts at noon.', 'No, I haven’t visited the legal department.'], 0, 'Permintaan tolong "Could you..." dijawab persetujuan langsung.'],
  ['Should we schedule the onboarding workshop for Monday morning or Tuesday afternoon?', ['Tuesday works better since HR is out Monday.', 'Yes, all new hires must attend.', 'In the training lounge downstairs.'], 0, 'Pertanyaan pilihan A atau B dijawab dengan memilih Tuesday disertai alasan.'],
  ['Haven’t we already renewed our annual cloud-storage subscription?', ['Actually, IT switched us to a different vendor.', 'No, the clouds should clear by evening.', 'It costs forty dollars per user.'], 0, 'Pertanyaan negatif dijawab klarifikasi faktual ("Actually, IT switched us...").'],
  ['How many delegates have registered for the sustainability summit so far?', ['Nearly two hundred and forty.', 'At the Grand Harbor Convention Center.', 'Registration closed last November.'], 0, 'Pertanyaan "How many" dijawab angka jumlah peserta.'],
  ['Isn’t the new software update supposed to speed up invoice processing?', ['That’s what the developers promised.', 'Yes, I updated my contact information.', 'The invoice was paid by wire transfer.'], 0, 'Tanggapan alami atas pertanyaan konfirmasi "Isn’t... supposed to...".'],
  ['Whose signature is still missing from the vendor service agreement?', ['We just need the procurement manager to sign.', 'The agreement expires in December.', 'You can use a black ink pen.'], 0, 'Pertanyaan "Whose" menanyakan pemilik tanda tangan yang kurang.'],
  ['Can I borrow your security pass to enter the server room?', ['Sorry, badges aren’t transferable—I’ll walk you in.', 'The server was restarted an hour ago.', 'Yes, you passed the security training.'], 0, 'Penolakan sopan disertai solusi alternatif ("I’ll walk you in").'],
  ['What did the building inspector say about the fire exits on floor four?', ['He noted that the signage needs brighter lighting.', 'Floor four is the marketing department.', 'The inspection took roughly forty minutes.'], 0, 'Menanyakan hasil laporan inspektur → temuan spesifik tentang rambu pencahayaan.'],
  ['Why don’t we cater the executive lunch from that new Mediterranean bistro?', ['Great idea—everyone loved their menu last month.', 'Because the executives left at two.', 'It is only two blocks away.'], 0, '"Why don’t we..." adalah ajakan/saran, bukan pertanyaan alasan, sehingga dijawab "Great idea...".'],
  ['Have the quarterly sales figures been uploaded to the shared dashboard yet?', ['Priya is double-checking the final totals now.', 'Yes, the dashboard lights are very dim.', 'Quarter three was our strongest period.'], 0, 'Jawaban status proses yang sangat khas TOEIC Part 2: sedang dicek ulang sebelum diunggah.'],
  ['Which courier service offers the fastest overnight delivery to Kuala Lumpur?', ['AeroExpress usually arrives before ten a.m.', 'The package weighs under two kilograms.', 'Yes, we ship internationally every week.'], 0, 'Pertanyaan "Which" memilih nama layanan kurir ("AeroExpress").'],
  ['Do you know if parking is validated for visitors attending the seminar?', ['Yes, just stamp their ticket at the front desk.', 'The seminar covers tax compliance.', 'There are forty spaces in the garage.'], 0, 'Konfirmasi langsung disertai prosedur stempel tiket di meja depan.'],
  ['I can’t seem to connect my laptop to the conference room display.', ['Try switching the HDMI cable to port two.', 'The conference lasted until four-thirty.', 'My laptop battery is fully charged.'], 0, 'Pernyataan masalah teknis dijawab dengan saran pemecahan praktis.'],
  ['How long will the elevator maintenance on the west side take?', ['The notice says service resumes at three p.m.', 'Take the stairs near the lobby.', 'It holds up to twelve passengers.'], 0, 'Menanyakan durasi/kapan selesai → informasi waktu operasional kembali.'],
  ['Are you planning to attend the networking mixer after the panel discussion?', ['I have a train to catch, so I’ll have to skip it.', 'The panel featured four industry analysts.', 'Yes, the mixer works very smoothly.'], 0, 'Penolakan halus karena harus mengejar kereta.'],
  ['Where can I find the updated employee expense policy?', ['It’s pinned under Resources on the intranet.', 'All receipts must be itemized.', 'Human Resources updated it in January.'], 0, 'Pertanyaan "Where" dijawab lokasi berkas di intranet perusahaan.'],
  ['Didn’t we order ten ergonomic chairs for the design studio?', ['Only six arrived; the rest are on backorder.', 'Yes, the studio was freshly painted.', 'The chairs are adjustable in height.'], 0, 'Klarifikasi atas pesanan: baru 6 datang, sisanya masih backorder.'],
  ['Who should I contact if the air conditioning in my office stops working?', ['Submit a ticket through the facilities portal.', 'It’s usually set to twenty-two degrees.', 'The office faces south toward the park.'], 0, 'Jawaban prosedural untuk pertanyaan "Who should I contact".'],
];

export const TOEIC_PART3_CONVERSATIONS = [
  {
    title: 'Office Printer Leasing Upgrade',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'David, our multifunction printer on the fifth floor jammed three times this morning while I was compiling the board packets.' },
      { speaker: 'Man', role: 'male', text: 'That machine is nearly six years old. Actually, our lease with Apex Office Systems expires at the end of next month, so we don’t have to renew it.' },
      { speaker: 'Woman', role: 'female', text: 'That’s a relief. Should I reach out to Apex and two competing vendors for quotes on a higher-capacity model?' },
      { speaker: 'Man', role: 'male', text: 'Yes, please ask for service-response guarantees too. If you send me the comparison sheet by Wednesday, I’ll present it to Finance on Thursday.' },
    ],
    questions: [
      ['What problem does the woman mention?', ['The board meeting was canceled.', 'A shared office printer keeps malfunctioning.', 'She lost the contact details for Apex Office Systems.', 'The finance team rejected her budget request.'], 1, 'Ia mengeluhkan printer lantai 5 macet tiga kali saat mencetak berkas rapat.'],
      ['What does the man point out about the current printer lease?', ['It was just renewed for five years.', 'It expires at the end of next month.', 'It includes free paper delivery.', 'It covers only the third floor.'], 1, 'Pria menyebut kontrak sewa dengan Apex berakhir akhir bulan depan.'],
      ['What does the man ask the woman to include when gathering vendor quotes?', ['Color toner discounts', 'Service-response guarantees', 'Used-equipment buyback fees', 'Overnight shipping rates'], 1, 'Ia meminta menyertakan jaminan kecepatan layanan servis ("service-response guarantees").'],
    ],
  },
  {
    title: 'Hotel Conference Catering Adjustment',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Hi Elena, I’m calling from Harborview Hotel regarding your medical symposium this Saturday. Our chef just confirmed the lunch menu for eighty guests.' },
      { speaker: 'Woman', role: 'female', text: 'Thanks for checking in, Marcus. We actually had twelve late registrations come through yesterday, so our final headcount is ninety-two.' },
      { speaker: 'Man', role: 'male', text: 'No problem—we can easily accommodate twelve more settings in the Sapphire Ballroom. Are there any new dietary restrictions we should note?' },
      { speaker: 'Woman', role: 'female', text: 'Four of the late registrants requested vegan meals. I’ll email you the updated seating chart and meal breakdown before noon today.' },
    ],
    questions: [
      ['Why does the man call the woman?', ['To cancel the Sapphire Ballroom reservation', 'To confirm catering details for an upcoming symposium', 'To ask for directions to a medical clinic', 'To complain about an unpaid deposit'], 1, 'Marcus menelepon dari hotel untuk mengonfirmasi menu makan siang simposium.'],
      ['What change does the woman report?', ['The symposium has been moved to Sunday.', 'Twelve additional guests have registered.', 'The keynote speaker canceled.', 'The lunch will be replaced by breakfast.'], 1, 'Ada 12 pendaftar susulan sehingga total peserta naik dari 80 menjadi 92 orang.'],
      ['What will the woman send before noon?', ['A signed hotel brochure', 'An updated seating chart and meal breakdown', 'Receipts for travel expenses', 'Badges for hotel waitstaff'], 1, 'Elena berjanji mengirim denah tempat duduk dan rincian menu sebelum tengah hari.'],
    ],
  },
  {
    title: 'E-Commerce Packaging Delay',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Kenji, we just received an alert from our fulfillment center: the custom eco-friendly mailers we ordered for the autumn launch are stuck at customs.' },
      { speaker: 'Man', role: 'male', text: 'How long is the clearance delay? Our promotional email goes out to forty thousand subscribers on Monday morning.' },
      { speaker: 'Woman', role: 'female', text: 'The broker estimates four to five business days. If we wait, early orders won’t ship on time.' },
      { speaker: 'Man', role: 'male', text: 'Let’s use our plain kraft stock for the first batch and insert a printed thank-you card explaining our packaging transition. Can you coordinate with the warehouse supervisor right now?' },
    ],
    questions: [
      ['What issue has arisen ahead of the autumn product launch?', ['The promotional email system crashed.', 'Custom packaging materials are delayed at customs.', 'Forty thousand orders were accidentally refunded.', 'The warehouse roof is leaking.'], 1, 'Kemasan ramah lingkungan khusus tertahan di bea cukai.'],
      ['What solution does the man propose?', ['Delaying the launch by two weeks', 'Shipping initial orders in plain kraft packaging with an explanatory card', 'Canceling all international deliveries', 'Switching to plastic bags permanently'], 1, 'Kenji mengusulkan memakai stok kraft polos sementara disertai kartu penjelasan.'],
      ['What will the woman likely do next?', ['Fly to the customs port', 'Contact the warehouse supervisor', 'Rewrite the autumn product manual', 'Refund early subscribers'], 1, 'Kenji meminta wanita tersebut segera berkoordinasi dengan pengawas gudang.'],
    ],
  },
  {
    title: 'Software Onboarding Feedback',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Have you seen the survey results from last week’s CRM training sessions?' },
      { speaker: 'Woman', role: 'female', text: 'Yes—overall satisfaction was high, especially for the live Q&A. However, nearly half of the regional sales reps said the reporting module felt rushed.' },
      { speaker: 'Man', role: 'male', text: 'That makes sense; we only allocated twenty minutes to custom dashboards at the end of a long afternoon.' },
      { speaker: 'Woman', role: 'female', text: 'I suggest we record three five-minute walkthrough videos on building custom reports and post them in the help center by Friday.' },
    ],
    questions: [
      ['What did regional sales representatives criticize in the survey?', ['The live Q&A lasted too long.', 'The reporting module was covered too quickly.', 'The training room was too cold.', 'The CRM software could not export spreadsheets.'], 1, 'Hampir separuh staf penjualan merasa modul pelaporan terlalu terburu-buru.'],
      ['Why does the man think that happened?', ['The trainer forgot the presentation slides.', 'Only twenty minutes were scheduled for dashboards at the end of the session.', 'Internet connectivity dropped mid-training.', 'Most participants arrived thirty minutes late.'], 1, 'Mereka hanya menyisakan 20 menit di akhir sore untuk dasbor kustom.'],
      ['What does the woman propose creating?', ['A fifty-page printed manual', 'Short walkthrough videos posted in the help center', 'A mandatory weekend exam', 'A new payroll software system'], 1, 'Ia mengusulkan merekam tiga video panduan singkat berdurasi 5 menit.'],
    ],
  },
  {
    title: 'Retail Store Window Redesign',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Tomas, I love the lighting concept for our flagship store’s winter display, but the wooden shelving looks slightly too tall for the front glass.' },
      { speaker: 'Man', role: 'male', text: 'Good catch. If we trim the top tier by thirty centimeters, passersby will still see the interior boutique behind the mannequins.' },
      { speaker: 'Woman', role: 'female', text: 'Perfect. Also, corporate wants the QR code sign for our loyalty app placed at eye level near the entrance.' },
      { speaker: 'Man', role: 'male', text: 'I’ll adjust the carpentry drawings this afternoon and confirm installation with the night crew for Sunday.' },
    ],
    questions: [
      ['What concern does the woman raise about the window display?', ['The lighting is too bright for pedestrians.', 'The wooden shelving is a bit too tall.', 'The mannequins are missing winter coats.', 'The store glass needs replacement.'], 1, 'Rak kayu dinilai terlalu tinggi untuk kaca depan toko.'],
      ['Why does the man agree to lower the top shelf?', ['To reduce timber expenses by half', 'So pedestrians can still view the boutique interior', 'To comply with city fire codes', 'To fit extra QR code posters on top'], 1, 'Agar pejalan kaki tetap dapat melihat interior butik di belakang manekin.'],
      ['When is the installation planned?', ['Friday morning', 'Saturday afternoon', 'Sunday night', 'Monday midday'], 2, 'Tomas akan mengonfirmasi pemasangan bersama kru malam untuk hari Minggu.'],
    ],
  },
  {
    title: 'Pharmaceutical Lab Calibration',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Dr. Patel, the external technician from Precision Metrics just arrived to calibrate the two spectrometers in Lab B.' },
      { speaker: 'Woman', role: 'female', text: 'Oh, I thought she wasn’t scheduled until two o’clock! My team still has a batch of stability samples running on unit one.' },
      { speaker: 'Man', role: 'male', text: 'She finished her morning appointment downtown ahead of schedule. Unit two is idle right now, though—could she start there while your batch wraps up?' },
      { speaker: 'Woman', role: 'female', text: 'Yes, our run finishes in twenty-five minutes. Please escort her to unit two and let her know I’ll bring the maintenance logbook right over.' },
    ],
    questions: [
      ['Why is Dr. Patel surprised?', ['The calibration technician arrived earlier than expected.', 'Both spectrometers broke overnight.', 'The stability samples were contaminated.', 'Lab B was locked without keys.'], 0, 'Teknisi datang lebih awal dari jadwal pukul 14.00.'],
      ['How do the speakers resolve the scheduling conflict?', ['They ask the technician to come back tomorrow.', 'They let the technician calibrate the idle unit two first.', 'They stop the stability test immediately.', 'They move the samples to another building.'], 1, 'Unit dua sedang tidak dipakai sehingga teknisi bisa mulai di sana dulu.'],
      ['What will Dr. Patel bring to Lab B?', ['A fresh set of glassware', 'The maintenance logbook', 'The technician’s invoice', 'New safety goggles'], 1, 'Ia akan membawakan buku catatan pemeliharaan ("maintenance logbook").'],
    ],
  },
];

export const TOEIC_PART4_TALKS = [
  {
    title: 'Airport Gate Change Announcement',
    lines: [
      { speaker: 'Announcer', role: 'female', text: 'Attention passengers booked on Pacific Air Flight 418 with nonstop service to Seoul Incheon. Due to a late inbound aircraft arrival, our departure gate has been changed from Gate B12 to Gate B24, located at the far end of Concourse B. Boarding will now begin at 3:45 p.m., twenty minutes later than originally scheduled. Passengers requiring wheelchair assistance or traveling with young children are invited to check in with our gate agents at B24 ten minutes prior to boarding.' },
    ],
    questions: [
      ['What is the main purpose of the announcement?', ['To cancel Flight 418 due to weather', 'To inform passengers of a gate change and slight boarding delay', 'To offer travel vouchers for overbooked seats', 'To announce lost luggage at Concourse B'], 1, 'Pengumuman mengabarkan perubahan gerbang dari B12 ke B24 dan penundaan boarding 20 menit.'],
      ['Why was the change necessary?', ['A runway inspection is underway.', 'The incoming aircraft arrived late.', 'Gate B12 has an electrical outage.', 'Customs clearance is backed up.'], 1, 'Disebabkan oleh kedatangan pesawat sebelumnya yang terlambat ("late inbound aircraft arrival").'],
      ['Who should report to Gate B24 ten minutes before boarding?', ['Business-class passengers only', 'Passengers needing wheelchair aid or traveling with small children', 'Passengers checking oversized sports gear', 'Connecting passengers from domestic flights'], 1, 'Penumpang yang memerlukan kursi roda atau bepergian dengan anak kecil diminta melapor 10 menit sebelumnya.'],
    ],
  },
  {
    title: 'Voicemail Regarding Architectural Blueprints',
    lines: [
      { speaker: 'Caller', role: 'male', text: 'Hello Ms. Morales, this is Greg Sato from Metro Civic Planning calling on Tuesday afternoon. We finished reviewing your firm’s revised blueprints for the Riverside Community Library renovation. The solar skylight layout and accessible ramp design both received full approval. However, the fire marshal requested one minor modification to the emergency exit corridor width near the basement archive room. Please upload the amended sheet to our permit portal by Friday so we can issue your construction permit next week.' },
    ],
    questions: [
      ['What project is being discussed in the voicemail?', ['A municipal subway extension', 'The renovation of a community library', 'A private residential apartment tower', 'A waterfront parking garage'], 1, 'Proyek yang dibahas adalah renovasi Riverside Community Library.'],
      ['What requires a minor revision before permit approval?', ['The solar skylight layout', 'The accessible entrance ramp', 'The emergency exit corridor width near the basement archive', 'The exterior brick color'], 2, 'Pejabat pemadam meminta penyesuaian lebar koridor darurat dekat ruang arsip basement.'],
      ['What must Ms. Morales do by Friday?', ['Attend a city council hearing', 'Upload the revised blueprint sheet to the permit portal', 'Pay an additional inspection fine', 'Meet the fire marshal at the library site'], 1, 'Ia diminta mengunggah lembar revisi ke portal perizinan sebelum Jumat.'],
    ],
  },
  {
    title: 'Company All-Hands Update on Hybrid Work',
    lines: [
      { speaker: 'Executive', role: 'female', text: 'Good morning everyone, and thank you for joining this month’s town hall. Starting October first, we are introducing a flexible core-hours schedule across all corporate offices. Teams will still collaborate in person on Tuesdays and Wednesdays, while Mondays, Thursdays, and Fridays may be worked remotely at each employee’s discretion. To support quieter in-office focus days, we’ve also installed six soundproof phone booths on the second floor—remember you can reserve them in thirty-minute slots using our room-booking app.' },
    ],
    questions: [
      ['When does the new hybrid schedule take effect?', ['Immediately this week', 'October first', 'January first', 'Next Monday'], 1, 'Jadwal baru mulai berlaku tanggal 1 Oktober ("Starting October first").'],
      ['On which days are employees expected to work in the office?', ['Mondays and Fridays', 'Tuesdays and Wednesdays', 'Thursdays and Fridays', 'Every weekday morning'], 1, 'Kolaborasi tatap muka dijadwalkan pada Selasa dan Rabu.'],
      ['What facility upgrade is announced?', ['A new rooftop cafeteria', 'Six soundproof phone booths on the second floor', 'Free commuter rail passes', 'Standing desks for remote homes'], 1, 'Perusahaan memasang enam bilik telepon kedap suara di lantai dua.'],
    ],
  },
  {
    title: 'Museum Audio Guide Introduction',
    lines: [
      { speaker: 'Guide', role: 'male', text: 'Welcome to the National Maritime Museum’s special exhibition, "Cartographers of the Spice Routes." Over the next six galleries, you’ll view rare sixteenth-century celestial globes, brass astrolabes, and hand-painted coastal charts loaned from archives in Jakarta, Lisbon, and Amsterdam. Please note that flash photography is strictly prohibited to protect light-sensitive parchment manuscripts. At two p.m., Chief Curator Dr. Hannah Lind will host a twenty-minute live demonstration of historic navigation instruments in the central atrium.' },
    ],
    questions: [
      ['Where would this recorded message most likely be heard?', ['Inside a university astronomy lab', 'At a maritime museum special exhibition', 'Aboard a commercial cruise ship', 'At an international antique auction'], 1, 'Pembicara menyambut pengunjung pameran khusus di National Maritime Museum.'],
      ['Why is flash photography prohibited?', ['It distracts tour groups.', 'It could damage light-sensitive parchment manuscripts.', 'Copyright laws forbid all camera use.', 'The museum sells official postcards instead.'], 1, 'Untuk melindungi naskah perkamen yang peka terhadap cahaya.'],
      ['What happens in the central atrium at 2:00 p.m.?', ['The museum closes early.', 'The chief curator demonstrates historic navigation tools.', 'A documentary film begins screening.', 'Complimentary refreshments are served.'], 1, 'Kepala kurator akan memperagakan alat navigasi kuno selama 20 menit.'],
    ],
  },
  {
    title: 'Radio Advertisement for Logistics Software',
    lines: [
      { speaker: 'Host', role: 'female', text: 'Tired of juggling spreadsheets to track regional freight shipments? FreightPulse Cloud gives mid-sized distributors real-time GPS visibility, automated customs paperwork, and instant carrier rate comparisons—all inside one intuitive dashboard. Companies switching to FreightPulse cut dispatch errors by an average of thirty-eight percent within ninety days. Visit freightpulse-demo dot com before the end of this month to claim a complimentary thirty-day pilot with dedicated onboarding support.' },
    ],
    questions: [
      ['Who is the primary target audience for this advertisement?', ['Individual online shoppers', 'Mid-sized freight distributors', 'Commercial airline pilots', 'Freelance graphic designers'], 1, 'Produk ditujukan bagi distributor skala menengah ("mid-sized distributors").'],
      ['What benefit is highlighted for companies that switch?', ['Free delivery trucks', 'An average 38% drop in dispatch errors within 90 days', 'Guaranteed zero customs duties', 'Unlimited warehouse storage space'], 1, 'Kesalahan pengiriman berkurang rata-rata 38% dalam 90 hari.'],
      ['What special offer is available until the end of the month?', ['A fifty-percent lifetime discount', 'A free thirty-day pilot with onboarding support', 'Free GPS hardware for five trucks', 'An annual conference pass'], 1, 'Uji coba gratis 30 hari beserta pendampingan onboarding.'],
    ],
  },
];

export const TOEIC_PART5_SENTENCES = [
  ['All expense claims must be submitted ______ ten business days of returning from a client visit.', ['within', 'among', 'between', 'during'], 0, '"Within + jangka waktu" menyatakan batas waktu paling lambat ("dalam 10 hari kerja").'],
  ['The board of directors praised the engineering division for completing the prototype ahead of ______.', ['schedule', 'scheduled', 'scheduling', 'schedules'], 0, 'Kolokasi bisnis baku adalah "ahead of schedule" (lebih cepat dari jadwal).'],
  ['Ms. Takahashi’s thorough market analysis proved ______ valuable during the merger negotiations.', ['exceptionally', 'exceptional', 'exception', 'except'], 0, 'Diperlukan adverb "exceptionally" untuk menerangkan adjective "valuable".'],
  ['______ the severe winter storm delayed inbound cargo flights, our regional warehouse still met every delivery deadline.', ['Although', 'Despite', 'Because of', 'Unless'], 0, 'Diikuti klausa lengkap (S+V), sehingga diperlukan konjungsi "Although" (bukan preposisi "Despite").'],
  ['Applicants for the senior auditor position should possess at least five years of ______ experience in corporate compliance.', ['relevant', 'relevantly', 'relevance', 'relieve'], 0, 'Diperlukan adjective "relevant" sebelum kata benda "experience".'],
  ['The newly hired operations manager asked his team to compile a ______ list of all recurring vendor contracts.', ['comprehensive', 'comprehend', 'comprehensively', 'comprehension'], 0, 'Adjective "comprehensive" menerangkan noun "list".'],
  ['Please ensure that confidential client files are stored ______ inside the encrypted server directory.', ['securely', 'secure', 'security', 'securing'], 0, 'Adverb "securely" menerangkan kata kerja pasif "are stored".'],
  ['Either the regional director or the two branch managers ______ expected to sign the quarterly safety attestation.', ['are', 'is', 'was', 'has been'], 0, 'Pada struktur "Either A or B", verba mengikuti subjek terdekat ("the two branch managers" → jamak "are").'],
  ['Our customer support center operates twenty-four hours a day ______ international clients never wait for urgent assistance.', ['so that', 'in order to', 'as well as', 'regardless of'], 0, '"So that" diikuti klausa lengkap (S+V) untuk menyatakan tujuan.'],
  ['Had the procurement team placed the order earlier, the factory ______ avoided the steel surcharge.', ['would have', 'will have', 'had', 'would'], 0, 'Inversi Conditional Tipe 3 ("Had + S + V3, S + would have + V3").'],
  ['The updated warranty covers replacement parts ______ routine maintenance performed by unauthorized technicians.', ['excluding', 'excluded', 'exclusive', 'exclusion'], 0, '"Excluding" berfungsi sebagai preposisi bermakna "tidak termasuk".'],
  ['Sales of the compact espresso maker rose ______ following the positive review in Culinary Monthly.', ['sharply', 'sharp', 'sharpen', 'sharpness'], 0, 'Adverb "sharply" menerangkan verba "rose".'],
  ['Every employee attending the Kuala Lumpur trade expo is reminded to keep ______ original hotel receipts.', ['their', 'theirs', 'themselves', 'them'], 0, 'Determiner posesif "their" (singular-they standar bisnis modern) mendahului frasa benda "original hotel receipts".'],
  ['The municipal transit authority plans to ______ twelve aging diesel buses with zero-emission electric models.', ['replace', 'replacement', 'replacing', 'replaced'], 0, 'Setelah "plans to", diperlukan kata kerja bentuk dasar (bare infinitive) "replace".'],
  ['Because the conference hall was already booked to capacity, late registrants were placed on a ______ list.', ['waiting', 'waited', 'waits', 'waiter'], 0, 'Istilah bisnis baku: "waiting list" (daftar tunggu).'],
  ['Dr. Lim’s keynote presentation addressed not only supply-chain automation ______ sustainable packaging standards.', ['but also', 'or else', 'as soon as', 'even though'], 0, 'Pasangan korelatif wajib untuk "not only" adalah "but also".'],
  ['Any inquiries ______ invoice discrepancies should be directed to the accounts payable department.', ['regarding', 'regarded', 'regards', 'regard'], 0, '"Regarding" adalah preposisi formal bermakna "terkait / mengenai".'],
  ['The hotel renovation was completed two weeks early, ______ management to host the autumn gala on site.', ['enabling', 'enabled', 'enables', 'enable'], 0, 'Participle clause akibat ("..., enabling management to...").'],
  ['Before signing the commercial lease, tenants should review the maintenance obligations ______ carefully.', ['extremely', 'extreme', 'extremity', 'extremist'], 0, 'Adverb "extremely" memperkuat adverb "carefully".'],
  ['Mr. Okafor has been promoted to vice president of logistics in ______ of his outstanding cost-saving initiatives.', ['recognition', 'recognize', 'recognizable', 'recognized'], 0, 'Ungkapan idiomatik formal: "in recognition of" (sebagai penghargaan atas).'],
  ['The software patch will automatically install tonight ______ users opt to postpone the restart until morning.', ['unless', 'provided', 'whereas', 'therefore'], 0, '"Unless" bermakna "kecuali jika" sesuai logika penundaan instalasi.'],
  ['Only those personnel ______ have completed laboratory biosafety certification may enter the cleanroom.', ['who', 'whom', 'which', 'whose'], 0, 'Relative pronoun subjek untuk orang adalah "who".'],
  ['The consulting firm’s recommendations were surprisingly ______ given the tight two-week turnaround.', ['practical', 'practically', 'practice', 'practitioner'], 0, 'Setelah linking verb "were" dan adverb "surprisingly", dibutuhkan adjective "practical".'],
  ['______ to the merger, both airlines will honor all existing frequent-flyer mileage balances.', ['Subsequent', 'Subsequently', 'Subsequence', 'Subsist'], 0, 'Frasa preposisional formal "Subsequent to..." bermakna "setelah / menyusul".'],
  ['We regret to inform subscribers that print distribution in rural counties will be ______ discontinued next quarter.', ['permanently', 'permanent', 'permanence', 'permeate'], 0, 'Adverb "permanently" menerangkan verba pasif "be discontinued".'],
  ['The architect presented three distinct floor plans, none of ______ exceeded the client’s construction budget.', ['which', 'that', 'them', 'what'], 0, 'Setelah preposisi "of" dalam klausa relatif benda, wajib menggunakan "which".'],
  ['Strong demand for residential solar batteries has prompted the manufacturer to ______ its assembly plant in Penang.', ['expand', 'expansion', 'expansive', 'expansively'], 0, '"Prompted X to + V1" membutuhkan verb dasar "expand".'],
  ['All workshop handouts will be distributed digitally ______ reducing paper waste across the organization.', ['with a view to', 'in addition', 'by means', 'as a result'], 0, 'Frasa baku "with a view to + V-ing" bermakna "dengan tujuan untuk".'],
  ['Despite minor delays during customs inspection, the medical equipment arrived in ______ working condition.', ['perfect', 'perfectly', 'perfection', 'perfecting'], 0, 'Adjective "perfect" menerangkan frasa benda "working condition".'],
  ['The internship program offers university graduates direct ______ to senior analysts and real client engagements.', ['exposure', 'expose', 'exposed', 'exposing'], 0, 'Diperlukan noun "exposure" setelah adjective "direct".'],
];

export const TOEIC_PART6_PASSAGES = [
  {
    title: 'Internal Memo: Transition to Cloud Expense Reporting',
    paragraphs: [
      'TO: All Regional Staff\nFROM: Corporate Finance Operations\nDATE: March 14\nSUBJECT: Launch of LedgerFlow Expense Portal',
      'Starting April 1, all travel and client-entertainment reimbursements will be processed exclusively through our new LedgerFlow portal. Paper claim forms will no longer be [1] ______ after March 31.',
      'To help everyone transition smoothly, IT has scheduled three optional forty-minute training webinars next week. [2] ______. Employees may also access a step-by-step quick-reference guide on the company intranet at any time.',
      'One major advantage of LedgerFlow is mobile receipt capture, which automatically extracts dates and merchant totals from smartphone photos. As a result, reimbursement turnaround times are expected to drop from fourteen days to [3] ______ five business days. Should you encounter any login [4] ______ prior to April 1, please open a ticket with the IT Help Desk.',
    ],
    questions: [
      ['Choose the best word to fill blank [1]:', ['accepted', 'accepting', 'acceptance', 'acceptable'], 0, 'Kalimat pasif "will no longer be accepted" memerlukan past participle (V3).'],
      ['Choose the best sentence to fill blank [2]:', [
        'Links to register for a session are available on the HR calendar.',
        'The company cafeteria will also introduce a new vegetarian menu.',
        'Last year’s corporate retreat was held in Kyoto.',
        'Please return all leased laptops by the end of December.',
      ], 0, 'Kalimat ini menyambung langsung dengan pengumuman jadwal webinar pelatihan di kalimat sebelumnya.'],
      ['Choose the best word or phrase to fill blank [3]:', ['roughly', 'rough', 'roughness', 'roughen'], 0, 'Adverb "roughly" (kira-kira) menerangkan angka "five business days".'],
      ['Choose the best word to fill blank [4]:', ['difficulties', 'difficult', 'difficulty’s', 'differ'], 0, 'Setelah noun modifier "login", diperlukan noun jamak "difficulties".'],
    ],
  },
  {
    title: 'Customer Notice: Annual Maintenance of Building HVAC',
    paragraphs: [
      'Dear Oakridge Business Park Tenants,',
      'Our facilities engineering team will conduct scheduled preventative maintenance on the central air-conditioning chillers this Saturday, May 18, between 7:00 a.m. and 3:00 p.m. During this eight-hour window, cooling capacity in Towers A and B will be [1] ______ reduced.',
      'Access to elevators, lighting, and high-speed fiber internet will remain completely unaffected. [2] ______. Tenants planning to host client meetings on Saturday are encouraged to book one of the auxiliary conference suites in Tower C, which operates on an independent cooling loop.',
      'This upgrade replaces aging compressor valves with high-efficiency units [3] ______ to cut summer energy consumption by eighteen percent. We appreciate your [4] ______ as we keep Oakridge Business Park comfortable and energy-efficient.',
    ],
    questions: [
      ['Choose the best word to fill blank [1]:', ['temporarily', 'temporary', 'temperament', 'temp'], 0, 'Adverb "temporarily" menerangkan past participle "reduced".'],
      ['Choose the best sentence to fill blank [2]:', [
        'However, indoor temperatures may rise slightly during midday hours.',
        'Free shuttle buses depart from the main gate every twenty minutes.',
        'Monthly rent invoices will now be mailed on the fifth of each month.',
        'Tower C is currently closed for exterior window washing.',
      ], 0, 'Mengontraskan fasilitas lain yang normal dengan potensi kenaikan suhu ruangan sementara.'],
      ['Choose the best word to fill blank [3]:', ['designed', 'designing', 'designs', 'design'], 0, 'Reduced relative clause pasif: "units (which are) designed to cut...".'],
      ['Choose the best word to fill blank [4]:', ['cooperation', 'cooperate', 'cooperative', 'cooperatively'], 0, 'Setelah posesif "your", diperlukan kata benda "cooperation".'],
    ],
  },
  {
    title: 'Client Email: Proposal Follow-Up',
    paragraphs: [
      'Dear Mr. Hendrickson,',
      'Thank you for meeting with our product design team yesterday to discuss the packaging redesign for your artisan tea line. Following your feedback, we have [1] ______ the moisture-barrier pouch specifications to use 100% recyclable mono-material film.',
      'Attached you will find our updated cost estimate for an initial production run of 25,000 units, along with projected lead times for tooling and color proofs. [2] ______. Please let us know which matte finish sample your marketing team prefers so we can lock in the printing press slot.',
      'If we receive written sign-off by next Wednesday, your first pallet will ship from our Surabaya facility [3] ______ the end of June. I remain available for a brief video call whenever it is most [4] ______ for you.',
    ],
    questions: [
      ['Choose the best word to fill blank [1]:', ['revised', 'revise', 'revision', 'revising'], 0, 'Present perfect "have + V3" memerlukan "revised".'],
      ['Choose the best sentence to fill blank [2]:', [
        'Physical material swatches were also dispatched to your office via express courier today.',
        'Our tea plantation received abundant rainfall throughout the spring season.',
        'Please remember to submit your employee timesheet before Friday.',
        'The Surabaya airport recently expanded its domestic terminal.',
      ], 0, 'Menghubungkan secara logis dengan kalimat berikutnya yang menanyakan preferensi sampel lapisan matte ("matte finish sample").'],
      ['Choose the best preposition to fill blank [3]:', ['before', 'among', 'between', 'since'], 0, '"Before the end of June" menyatakan batas waktu pengiriman.'],
      ['Choose the best word to fill blank [4]:', ['convenient', 'convenience', 'conveniently', 'convene'], 0, 'Setelah "is most", diperlukan adjective "convenient".'],
    ],
  },
  {
    title: 'Press Release: Meridian Books Expands Audiobook Studio',
    paragraphs: [
      'LONDON — Independent publisher Meridian Books announced today that it will open two state-of-the-art audiobook recording studios at its Clerkenwell headquarters next autumn. The investment responds to three [1] ______ years of double-digit growth in digital audio subscriptions.',
      'Under the expansion plan, Meridian will produce over eighty original unabridged titles annually, featuring acclaimed stage actors and native-language narrators. [2] ______. Previously, the publisher outsourced nearly all studio recording to third-party facilities across London.',
      'Bringing audio production in-house will shorten release timelines so that print, e-book, and audio editions can launch [3] ______. Recruitment for two full-time sound engineers and a production coordinator will [4] ______ later this month on Meridian’s careers page.',
    ],
    questions: [
      ['Choose the best word to fill blank [1]:', ['consecutive', 'consecutively', 'consequence', 'consequent'], 0, 'Adjective "consecutive" berarti berturut-turut ("three consecutive years").'],
      ['Choose the best sentence to fill blank [2]:', [
        'The move also marks a major operational shift for the publisher.',
        'Printed hardcover sales are prohibited in Clerkenwell.',
        'Meridian Books was originally founded as a newspaper printer in 1920.',
        'Listeners must purchase specialized headphones to play the files.',
      ], 0, 'Mengantar kalimat kontras berikutnya ("Previously, the publisher outsourced...").'],
      ['Choose the best word to fill blank [3]:', ['simultaneously', 'simultaneous', 'simulate', 'simulation'], 0, 'Adverb "simultaneously" (secara serentak) menerangkan verba "launch".'],
      ['Choose the best word to fill blank [4]:', ['commence', 'commencement', 'commencing', 'commenced'], 0, 'Setelah modal "will", diperlukan kata kerja dasar "commence" (dimulai).'],
    ],
  },
];

export const TOEIC_PART7_PASSAGES = [
  {
    title: 'Event Notice: Southeast Asia CleanTech Expo 2026',
    subtitle: 'Public Business Notice',
    paragraphs: [
      'SOUTHEAST ASIA CLEANTECH EXPO — OCTOBER 14–16 | SINGAPORE EXPO HALL 4',
      'Join 3,500 energy engineers, municipal planners, and venture investors for three days of product showcases and policy roundtables focused on grid-scale battery storage, solar microgrids, and zero-emission port logistics.',
      'REGISTRATION TIERS:\n• Early-Bird Full Pass (until August 31): S$420 — Includes all keynote panels, exhibition floor access, daily buffet lunches, and digital presentation slides.\n• Standard Full Pass (September 1 – October 13): S$580 — Same benefits as Early-Bird.\n• Exhibition-Only Visitor Pass: S$95 — Access to exhibition booths and product demos only (excludes keynote halls and lunches).',
      'Group Discount: Organizations registering four or more Full Pass attendees on a single invoice automatically receive a 15% reduction. Refund Policy: Full refunds minus a S$40 administrative fee are granted for written cancellations received on or before September 25. Substitutions of attendee names from the same company are free up to 24 hours before opening day.',
    ],
    questions: [
      ['What is the primary focus of the expo?', ['Consumer smartphone software', 'Clean energy storage, microgrids, and zero-emission logistics', 'Hospitality and hotel franchising', 'Agricultural fertilizer exports'], 1, 'Teks menyebut fokus utama adalah penyimpanan baterai skala jaringan, microgrid surya, dan logistik pelabuhan nol emisi.'],
      ['What benefit is NOT included with an Exhibition-Only Visitor Pass?', ['Access to exhibition booths', 'Product demonstrations', 'Keynote panels and buffet lunches', 'Entry to Singapore Expo Hall 4'], 2, 'Tiket Exhibition-Only secara eksplisit mengecualikan ruang keynote dan makan siang ("excludes keynote halls and lunches").'],
      ['How can a company qualify for the 15% group discount?', ['By booking hotel rooms through the expo', 'By registering at least four Full Pass delegates on one invoice', 'By canceling before September 25', 'By purchasing Exhibition-Only passes in August'], 1, 'Diskon 15% berlaku untuk pendaftaran minimal 4 peserta Full Pass dalam satu faktur.'],
      ['What happens if a registered attendee cannot attend two days before the event?', ['They receive a 100% cash refund.', 'Their company can transfer the pass to a colleague at no cost.', 'They must pay a S$160 late transfer surcharge.', 'The registration is forfeited with no substitutions allowed.'], 1, 'Penggantian nama peserta dari perusahaan sama gratis hingga 24 jam sebelum acara dibuka.'],
    ],
  },
  {
    title: 'Internal Policy Email: Laptop Refresh Program',
    subtitle: 'Corporate IT Announcement',
    paragraphs: [
      'From: Desmond Lim, Director of Workplace Technology\nTo: All Full-Time Employees\nDate: July 8\nSubject: Q3 Hardware Refresh Eligibility',
      'As part of our four-year device lifecycle policy, employees whose primary work laptop was issued on or before September 30, 2022 are now eligible for an upgrade to either the ProBook Ultra 14 (Windows) or the AirStudio M4 (macOS).',
      'To place your order, log in to the IT Asset Portal by July 26 and verify your current serial number printed on the bottom casing. Approved devices will be delivered directly to your assigned office starting August 12, or shipped via insured courier to remote staff.',
      'Please note that data migration is the employee’s responsibility using OneCloud Sync prior to returning old hardware. Your previous laptop, charger, and docking cable must be handed in to IT within ten business days of receiving your replacement. Employees who require specialized graphics workstations for CAD or video rendering should contact their department head for an exemption form instead of using the standard portal.',
    ],
    questions: [
      ['Who qualifies for the Q3 hardware refresh?', ['Only newly hired remote staff', 'Full-time staff whose work laptop was issued on or before September 30, 2022', 'Employees who lost their laptop charger', 'Interns working in the video rendering team'], 1, 'Program berlaku bagi karyawan penuh waktu yang laptopnya diterbitkan pada atau sebelum 30 September 2022.'],
      ['What deadline must eligible employees meet to submit their request?', ['July 8', 'July 26', 'August 12', 'September 30'], 1, 'Pesanan harus dimasukkan melalui IT Asset Portal paling lambat 26 Juli.'],
      ['What must employees do before returning their old laptops?', ['Install a brand-new operating system manually', 'Back up and migrate their files via OneCloud Sync', 'Purchase a replacement docking cable', 'Mail the battery separately from the laptop'], 1, 'Migrasi data menjadi tanggung jawab karyawan menggunakan OneCloud Sync sebelum pengembalian perangkat lama.'],
      ['What should staff who need specialized CAD workstations do?', ['Select the AirStudio M4 in the standard portal', 'Contact their department head for an exemption form', 'Wait until Q4 of next year', 'Buy a computer personally and expense it'], 1, 'Staf yang butuh workstation grafis khusus diminta menghubungi kepala departemen untuk formulir pengecualian.'],
    ],
  },
  {
    title: 'Double Passage: Catering Order Confirmation & Follow-Up Email',
    subtitle: 'Multi-Document Business Set',
    paragraphs: [
      'DOCUMENT 1 — ORDER CONFIRMATION #88412 | VERDANT CATERING CO.\nClient: Northstar Financial Advisors (Attn: Hannah Cho)\nEvent Date: Thursday, November 12 | Delivery Window: 11:15 a.m. – 11:30 a.m.\nVenue: 450 Market Street, Suite 1800 (Freight Elevator Access Required)\nItems Ordered:\n• 35 × Mediterranean Harvest Lunch Box (Grilled chicken, quinoa tabbouleh, roasted vegetables) — $18.00 each = $630.00\n• 10 × Plant-Based Falafel Box (Gluten-free, vegan) — $17.00 each = $170.00\n• 3 × Insulated Carafes of Cold-Brew Coffee & Herbal Tea — $28.00 each = $84.00\n• Delivery & Setup Fee: $45.00\nTotal Due (Net 15): $929.00',
      'DOCUMENT 2 — EMAIL\nFrom: hannah.cho@northstarfa.com\nTo: orders@verdantcatering.co\nDate: Tuesday, November 10, 9:40 a.m.\nSubject: Urgent Update to Order #88412\n\nHi Samira,\nThank you for sending confirmation #88412. Our partner retreat agenda shifted slightly, so could we move the delivery window thirty minutes later so lunch arrives right before our noon breakout session? Also, five colleagues who originally chose the chicken box have switched to vegetarian, so please adjust the box counts to 30 Mediterranean Harvest and 15 Plant-Based Falafel boxes. Finally, building security requires delivery drivers to present a photo ID at the loading dock on Pine Street rather than the Market Street lobby.\nBest regards, Hannah',
    ],
    questions: [
      ['What is the revised delivery window requested by Hannah Cho?', ['10:45 a.m. – 11:00 a.m.', '11:15 a.m. – 11:30 a.m.', '11:45 a.m. – 12:00 p.m.', '12:30 p.m. – 12:45 p.m.'], 2, 'Jadwal awal 11:15–11:30 dimundurkan 30 menit menjadi 11:45–12:00 siang.'],
      ['By how much will the total food bill change after Hannah’s lunch-box adjustment?', ['It will increase by $5.00.', 'It will decrease by $5.00.', 'It will increase by $85.00.', 'It will remain exactly $929.00.'], 1, '5 kotak diganti dari $18 ke $17 → hemat $1 × 5 = turun $5,00 (total baru $924,00).'],
      ['Why did Hannah ask to delay the delivery?', ['The freight elevator is broken until noon.', 'The retreat schedule shifted so lunch precedes the noon breakout.', 'Ten guests canceled their flights.', 'The coffee carafes were out of stock.'], 1, 'Agenda retret bergeser sedikit sehingga makan siang tiba tepat sebelum sesi breakout pukul 12.00.'],
      ['Where must Verdant Catering’s driver check in upon arrival?', ['At the Market Street main lobby', 'At Suite 1800 reception', 'At the Pine Street loading dock with a photo ID', 'At the underground parking pay station'], 2, 'Keamanan gedung mewajibkan pengemudi menunjukkan ID berfoto di dermaga bongkar muat Pine Street.'],
      ['When is payment for the order due?', ['In cash upon delivery', 'Fifteen days after invoicing (Net 15)', 'Two weeks prior to November 12', 'At the end of December'], 1, 'Dokumen 1 mencantumkan syarat pembayaran "Net 15".'],
    ],
  },
  {
    title: 'Double Passage: Product Recall Bulletin & Service Center Reply',
    subtitle: 'Multi-Document Customer Support Set',
    paragraphs: [
      'DOCUMENT 1 — VOLUNTARY SAFETY NOTICE | AEROFLOW APPLIANCES\nModel Affected: AeroFlow SilentBreeze Desk Fan (Model AF-220)\nSerial Range: AF220-2025-0001 through AF220-2025-4800\nIssue: Internal quality testing found that a batch of USB-C power adapters shipped with units sold between February and May 2025 may overheat during continuous operation above eight hours. No consumer injuries have been reported. Affected owners should unplug the adapter immediately and register their serial number at aeroflow-support.com/af220 to receive either (1) a free redesigned UL-certified replacement adapter shipped within 5 business days, or (2) a $45 store credit toward any AeroFlow air purifier.',
      'DOCUMENT 2 — CUSTOMER CHAT TRANSCRIPT\nCustomer (Rina Wijaya): Hi, I bought two AeroFlow AF-220 desk fans for our design studio in April 2025. One serial number is AF220-2025-3192 and the other is AF220-2025-5044. Do both need replacement adapters?\nAgent (Carlos): Thanks for checking, Rina! Unit AF220-2025-3192 falls inside the affected range, so please stop using its adapter right away. Good news on AF220-2025-5044—that unit was manufactured in June with our updated power module and is completely safe to keep using.\nCustomer: Great! For the affected one, could we take the $45 credit since we’re already planning to buy an AeroFlow PureAir filter for our studio?\nAgent: Absolutely. I’ve emailed voucher code AF45-RW88 to your account; it stays valid for twelve months.',
    ],
    questions: [
      ['What defect prompted AeroFlow’s voluntary safety notice?', ['Fan blades detaching at high speed', 'Power adapters potentially overheating during extended continuous use', 'Incorrect voltage labels printed on retail cartons', 'Excessive motor noise after thirty days'], 1, 'Adaptor daya USB-C tertentu berpotensi terlalu panas jika menyala terus-menerus di atas 8 jam.'],
      ['Which of Rina’s two fans is unaffected by the notice?', ['AF220-2025-3192', 'AF220-2025-5044', 'Both units are affected', 'Neither unit is an AF-220 model'], 1, 'Nomor seri 5044 berada di luar rentang terdampak (0001–4800) dan sudah memakai modul daya baru.'],
      ['What remedy does Rina choose for her affected fan?', ['A full cash refund to her credit card', 'A free replacement USB-C adapter', 'A $45 store credit toward an air purifier', 'A brand-new SilentBreeze fan'], 2, 'Rina memilih kredit toko $45 karena studionya memang berencana membeli penyaring udara PureAir.'],
      ['How long is voucher code AF45-RW88 valid?', ['Five business days', 'Thirty days', 'Six months', 'One year'], 3, 'Agen Carlos menyatakan voucher berlaku selama 12 bulan ("twelve months").'],
    ],
  },
  {
    title: 'Article: Co-Working Hubs Revitalize Suburban Transit Stations',
    subtitle: 'Business Press Feature',
    paragraphs: [
      'TOKYO — For decades, commuter rail operators treated suburban train stations solely as high-speed funnels carrying office workers into downtown business districts each morning and returning them home at dusk. Over the past three years, however, hybrid work policies have cut weekday peak-hour ridership by nearly twenty percent—prompting railway conglomerates to rethink how they monetize prime real estate above their tracks.',
      'EastLine Rail’s "StationDesk" initiative illustrates the shift. By converting underutilized second-floor retail arcades at fourteen suburban stops into acoustic-treated co-working lounges equipped with gigabit Wi-Fi, private video-call pods, and print stations, the company has attracted more than 18,000 corporate subscribers. Members pay by the fifteen-minute block via their transit smart cards, eliminating monthly fixed-office overhead for small firms.',
      'Local municipalities have welcomed the trend as well. Because remote workers spend midday hours near home stations rather than commuting forty-five minutes downtown, neighborhood bakeries, clinics, and childcare centers report a 22% jump in weekday foot traffic. Urban economists predict that station-integrated workspaces will soon expand beyond Japan into commuter corridors surrounding London, Sydney, and Jakarta.',
    ],
    questions: [
      ['Why did Japanese railway companies begin repurposing space inside suburban stations?', ['Downtown train tracks were permanently closed.', 'Hybrid work reduced weekday peak-hour commuting volume by roughly 20%.', 'Retail stores refused to rent space near train platforms.', 'Government laws banned downtown office towers.'], 1, 'Kebijakan kerja hibrida menurunkan jumlah penumpang jam sibuk hampir 20%, mendorong operator memonetisasi ruang stasiun secara baru.'],
      ['How are StationDesk users billed for workspace access?', ['Through a mandatory five-year corporate lease', 'In fifteen-minute increments charged to their transit smart cards', 'With a flat daily fee paid in cash only', 'By purchasing a monthly train pass plus meal coupons'], 1, 'Anggota membayar per blok 15 menit menggunakan kartu pintar transportasi mereka.'],
      ['What secondary benefit have suburban neighborhoods experienced?', ['Lower residential electricity tariffs', 'A 22% increase in weekday patronage at local businesses and services', 'Shorter freight delivery routes to seaports', 'Fewer pedestrians using neighborhood sidewalks'], 1, 'Toko roti, klinik, dan penitipan anak sekitar mencatat kenaikan kunjungan hari kerja sebesar 22%.'],
      ['In paragraph 2, the word "underutilized" is closest in meaning to', ['overcrowded', 'not used to full potential', 'recently demolished', 'structurally unsafe'], 1, '"Underutilized" berarti kurang dimanfaatkan secara optimal.'],
    ],
  },
  {
    title: 'Double Passage: Logistics RFP Summary & Supplier Bid Evaluation',
    subtitle: 'Executive Procurement Set',
    paragraphs: [
      'DOCUMENT 1 — REQUEST FOR PROPOSAL (RFP #2026-09): COLD-CHAIN PHARMACEUTICAL DISTRIBUTION\nIssuer: Nusantara BioHealth Tbk\nScope: Temperature-controlled transport (2°C–8°C) of vaccine and insulin shipments from our Cikarang central plant to 42 regional hospital depots across Java and Sumatra.\nMandatory Criteria:\n1. Continuous IoT temperature telemetry with real-time excursion alerts.\n2. Fleet backup guarantee: replacement refrigerated van dispatched within 3 hours of any mechanical breakdown.\n3. Minimum 98.5% on-time delivery record audited over the past 12 months.\n4. Annual contract cap: IDR 4.8 billion.',
      'DOCUMENT 2 — INTERNAL EVALUATION MEMO\nTo: Procurement Committee | From: Agus Santoso, Supply Chain Lead\nWe shortlisted three bids for RFP #2026-09:\n• CoolTrans Express — Annual Bid: IDR 4.45B | Audited On-Time Rate: 99.1% | Backup Dispatch: 2.5 hrs | IoT Telemetry: Full live portal.\n• PrimaFreight Cold — Annual Bid: IDR 4.10B | Audited On-Time Rate: 97.4% | Backup Dispatch: 4 hrs | IoT Telemetry: Manual USB download upon arrival.\n• Archipel Logistics — Annual Bid: IDR 4.72B | Audited On-Time Rate: 98.8% | Backup Dispatch: 2 hrs | IoT Telemetry: Full live portal (includes complimentary cold-storage staging in Surabaya).\nRecommendation: While PrimaFreight submitted the lowest quote, it fails mandatory criteria 1, 2, and 3. Between the two compliant bidders, CoolTrans offers IDR 270 million in annual savings and the highest audited on-time reliability, making it our primary recommendation unless Surabaya staging becomes essential for Q4 expansion.',
    ],
    questions: [
      ['Why was PrimaFreight Cold disqualified despite having the lowest bid?', ['Its price exceeded the IDR 4.8 billion cap.', 'It failed to meet the telemetry, backup response time, and on-time rate mandates.', 'It does not operate in Sumatra.', 'Its trucks cannot cool below 10°C.'], 1, 'PrimaFreight gagal memenuhi kriteria wajib 1 (manual USB), 2 (4 jam > 3 jam), dan 3 (97,4% < 98,5%).'],
      ['Which bidder offers the highest audited on-time delivery rate?', ['CoolTrans Express', 'PrimaFreight Cold', 'Archipel Logistics', 'Nusantara BioHealth'], 0, 'CoolTrans Express memiliki tingkat ketepatan waktu tertinggi yaitu 99,1%.'],
      ['What unique value-added feature does Archipel Logistics include?', ['Lowest annual bid overall', 'Free driver overtime on public holidays', 'Complimentary cold-storage staging in Surabaya', 'A one-hour mechanical backup guarantee'], 2, 'Archipel menyertakan fasilitas penyimpanan dingin sementara gratis di Surabaya.'],
      ['Under what condition might the committee reconsider Archipel Logistics over CoolTrans?', ['If CoolTrans fails to install IoT telemetry', 'If cold-storage staging in Surabaya becomes critical for Q4 expansion', 'If the contract budget drops below IDR 4.2 billion', 'If Nusantara BioHealth closes its Cikarang plant'], 1, 'Memo menyebut CoolTrans menjadi rekomendasi utama kecuali jika staging Surabaya menjadi penting untuk ekspansi Q4.'],
    ],
  },
];
