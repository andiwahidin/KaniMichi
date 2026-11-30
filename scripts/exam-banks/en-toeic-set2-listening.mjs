/**
 * Full 100-Question TOEIC Listening Set 2 Bank (Parts 1–4):
 * - Part 1: 6 Workplace Photographs
 * - Part 2: 25 Question-Response (A–C)
 * - Part 3: 13 Workplace Conversations × 3 = 39 Qs
 * - Part 4: 10 Business Talks / Announcements × 3 = 30 Qs (also supplies IELTS Paket 2 Part 2)
 * Total = 100 completely fresh TOEIC Listening items.
 */

export const TOEIC_SET2_PART1 = [
  {
    scene: 'A technician wearing safety goggles is soldering a circuit board under a magnifying lamp at a workbench.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Look at the scene description and choose the statement that best describes it.' },
      { speaker: 'Voice', role: 'female', text: 'A: A technician is repairing electronic components at a desk. B: Two mechanics are washing a delivery van outdoors. C: Circuit boards are scattered across a carpeted hallway. D: A customer is returning a broken lamp at a counter.' },
    ],
    choices: [
      'A technician is repairing electronic components at a desk.',
      'Two mechanics are washing a delivery van outdoors.',
      'Circuit boards are scattered across a carpeted hallway.',
      'A customer is returning a broken lamp at a counter.',
    ],
    answerIndex: 0,
    explanationId: 'Teknisi berkacamata pengaman sedang menyolder papan sirkuit di meja kerja ("repairing electronic components at a desk").',
  },
  {
    scene: 'Several glass display cases filled with pastries are lined up beside a brass espresso machine in a quiet bakery before opening hours.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the photograph.' },
      { speaker: 'Voice', role: 'male', text: 'A: Shoppers are lining up outside a crowded bakery. B: Baked goods have been arranged inside display cases. C: A chef is slicing bread on a wooden dining table. D: The espresso machine is being loaded onto a truck.' },
    ],
    choices: [
      'Shoppers are lining up outside a crowded bakery.',
      'Baked goods have been arranged inside display cases.',
      'A chef is slicing bread on a wooden dining table.',
      'The espresso machine is being loaded onto a truck.',
    ],
    answerIndex: 1,
    explanationId: 'Kalimat pasif "Baked goods have been arranged inside display cases" tepat menggambarkan etalase kue sebelum jam buka.',
  },
  {
    scene: 'A landscaper is trimming a row of ornamental hedges along the stone walkway leading to a corporate office plaza.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the scene.' },
      { speaker: 'Voice', role: 'female', text: 'A: A gardener is maintaining bushes beside a path. B: Office workers are planting flowers on a balcony. C: Stone tiles are being removed from a courtyard. D: Fallen branches are blocking a glass doorway.' },
    ],
    choices: [
      'A gardener is maintaining bushes beside a path.',
      'Office workers are planting flowers on a balcony.',
      'Stone tiles are being removed from a courtyard.',
      'Fallen branches are blocking a glass doorway.',
    ],
    answerIndex: 0,
    explanationId: 'Tukang taman sedang memangkas pagar tanaman di sepanjang jalan setapak ("maintaining bushes beside a path").',
  },
  {
    scene: 'Two warehouse clerks are scanning barcode labels on stacked shipping crates with handheld devices near an open loading dock.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the scene.' },
      { speaker: 'Voice', role: 'male', text: 'A: Workers are painting lines on a warehouse floor. B: Employees are checking inventory near a loading area. C: A truck driver is closing the rear cargo door. D: Empty wooden crates are floating beside a pier.' },
    ],
    choices: [
      'Workers are painting lines on a warehouse floor.',
      'Employees are checking inventory near a loading area.',
      'A truck driver is closing the rear cargo door.',
      'Empty wooden crates are floating beside a pier.',
    ],
    answerIndex: 1,
    explanationId: 'Dua staf memindai kode batang peti barang di dekat area bongkar muat ("checking inventory near a loading area").',
  },
  {
    scene: 'A presenter is pointing to a regional sales map projected onto a whiteboard while seated attendees take notes on laptops.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the photograph.' },
      { speaker: 'Voice', role: 'female', text: 'A: Attendees are packing up their laptops to leave. B: A speaker is gesturing toward a projected map. C: Two people are erasing a whiteboard together. D: A projector is being repaired on a ceiling ladder.' },
    ],
    choices: [
      'Attendees are packing up their laptops to leave.',
      'A speaker is gesturing toward a projected map.',
      'Two people are erasing a whiteboard together.',
      'A projector is being repaired on a ceiling ladder.',
    ],
    answerIndex: 1,
    explanationId: 'Pembicara sedang menunjuk peta yang diproyeksikan di papan tulis ("gesturing toward a projected map").',
  },
  {
    scene: 'Rows of matching gray bicycles are parked neatly under a covered rack outside a modern commuter rail station.',
    lines: [
      { speaker: 'Narrator', role: 'narrator', text: 'Choose the statement that best describes the scene.' },
      { speaker: 'Voice', role: 'male', text: 'A: Cyclists are racing down a crowded boulevard. B: Bicycles are lined up beneath a sheltered rack. C: A mechanic is inflating tires near a bus stop. D: Commuters are carrying folded bikes up stairs.' },
    ],
    choices: [
      'Cyclists are racing down a crowded boulevard.',
      'Bicycles are lined up beneath a sheltered rack.',
      'A mechanic is inflating tires near a bus stop.',
      'Commuters are carrying folded bikes up stairs.',
    ],
    answerIndex: 1,
    explanationId: 'Deretan sepeda terparkir rapi di bawah rak beratap ("lined up beneath a sheltered rack").',
  },
];

export const TOEIC_SET2_PART2 = [
  ['When does the renovation of the west lobby officially wrap up?', ['By the end of next month.', 'Near the south elevator bank.', 'Yes, the contractor signed it.'], 0, 'Pertanyaan "When" dijawab tenggat waktu penyelesaian ("By the end of next month").'],
  ['Who will be chairing the quarterly supply-chain review this Thursday?', ['In Conference Room 4C.', 'Ms. Takahashi from Tokyo HQ.', 'About ninety minutes long.'], 1, 'Pertanyaan "Who" dijawab nama pemimpin rapat ("Ms. Takahashi").'],
  ['Would you mind sharing your screen so everyone can view the spreadsheet?', ['Not at all—give me just a second.', 'The monitor is twenty-seven inches.', 'Yes, I shared a taxi with them.'], 0, 'Permintaan sopan "Would you mind..." dijawab persetujuan "Not at all".'],
  ['Why was the Kuala Lumpur flight rerouted through Bangkok?', ['Because of severe weather near the runway.', 'Ticket prices dropped by ten percent.', 'At Terminal Two, Gate 14.'], 0, 'Pertanyaan "Why" dijawab alasan cuaca buruk ("Because of severe weather").'],
  ['How long does it take to process a corporate credit-card application?', ['Usually five to seven business days.', 'Only managers are eligible.', 'Through the internal finance portal.'], 0, 'Pertanyaan "How long" menanyakan durasi proses ("five to seven business days").'],
  ['Did the graphic designer send over the updated trade-show banner yet?', ['She said it’ll be in my inbox before noon.', 'No, the trade show is in Frankfurt.', 'We ordered three vinyl banners.'], 0, 'Jawaban tak langsung khas Part 2: mengabarkan jadwal pengiriman sebelum tengah hari.'],
  ['Where are we hosting the farewell reception for Mr. Alvarez?', ['At the rooftop bistro across the street.', 'Next Wednesday evening at six.', 'Around forty colleagues RSVP’d.'], 0, 'Pertanyaan "Where" dijawab lokasi acara ("At the rooftop bistro").'],
  ['Could you double-check the serial numbers on the medical shipment?', ['I already verified them before lunch.', 'The clinic opens at eight-thirty.', 'Yes, shipping insurance is included.'], 0, 'Jawaban faktual yang menjelaskan tugas sudah diselesaikan sebelumnya.'],
  ['Should we print the annual report in-house or hire an external press?', ['An external press gives much crisper color.', 'Yes, both copies are on your desk.', 'Last year’s report had sixty pages.'], 0, 'Pertanyaan pilihan A atau B dijawab rekomendasi beserta alasannya.'],
  ['Haven’t the fire alarms been tested already this quarter?', ['That was only in the warehouse wing.', 'No, the hallway is very bright.', 'Every employee received a manual.'], 0, 'Klarifikasi tepat atas pertanyaan negatif: uji coba sebelumnya baru di sayap gudang.'],
  ['How many technicians are assigned to the night maintenance shift?', ['Six on weekdays and four on weekends.', 'The shift begins at eleven p.m.', 'In the basement mechanical room.'], 0, 'Pertanyaan "How many" dijawab jumlah teknisi.'],
  ['Isn’t the new client portal supposed to support multi-currency invoicing?', ['Yes, once the phase-two patch launches Friday.', 'No, I haven’t visited their headquarters.', 'The invoice number is 4092.'], 0, 'Konfirmasi disertai keterangan kapan fitur aktif ("once the phase-two patch launches Friday").'],
  ['Whose proposal won the municipal solar-lighting contract?', ['Helios Grid Engineering came in lowest.', 'The contract runs for five years.', 'Along the downtown riverfront.'], 0, 'Pertanyaan "Whose" dijawab nama pemenang tender.'],
  ['Can we move our one-on-one meeting from Tuesday to Wednesday afternoon?', ['Let me check my calendar after this call.', 'Yes, we met twice last month.', 'In the glass huddle room.'], 0, 'Tanggapan alami penjadwalan ulang: akan mengecek kalender seusai telepon ini.'],
  ['What did the focus group think of the redesigned packaging?', ['They loved the grip, though the font felt small.', 'The factory operates twenty-four hours.', 'About twenty participants joined.'], 0, 'Menjawab umpan balik spesifik dari kelompok fokus ("They loved the grip...").'],
  ['Why don’t we ask Legal to review the nondisclosure template first?', ['Good call—better safe than sorry.', 'Because the template is two pages long.', 'On the tenth floor beside HR.'], 0, '"Why don’t we..." adalah saran yang disambut persetujuan ("Good call").'],
  ['Has the catering deposit for the leadership retreat been wired yet?', ['Accounting scheduled the transfer for this afternoon.', 'Yes, the vegetarian pasta was delicious.', 'About eighty managers are attending.'], 0, 'Menjawab status pembayaran: bagian akuntansi menjadwalkan transfer sore ini.'],
  ['Which conference room has the strongest video-conferencing microphone?', ['Boardroom B was just upgraded last week.', 'The video call starts at ten.', 'Yes, the microphone is muted.'], 0, 'Pertanyaan "Which" memilih ruang rapat spesifik beserta alasannya.'],
  ['Do you know if parking validations are available at the front desk?', ['Yes, just show them your visitor badge.', 'The garage has three underground levels.', 'I parked near the north entrance.'], 0, 'Konfirmasi beserta cara mendapatkan validasi parkir.'],
  ['How did you learn about the logistics analyst opening?', ['A former colleague sent me the posting.', 'I analyzed shipping data for four years.', 'The office opens at eight-thirty.'], 0, 'Pertanyaan "How did you learn..." dijawab sumber informasi lowongan kerja.'],
  ['When will the new biometric entry scanners go live?', ['Security plans to activate them Monday morning.', 'At every side entrance.', 'Yes, please carry your ID card.'], 0, 'Pertanyaan "When" dijawab jadwal aktivasi Senin pagi.'],
  ['Have you tried the acoustic booths they installed on the third floor?', ['Yes, they block out hallway noise completely.', 'The elevator stops on floor three.', 'About four booths in total.'], 0, 'Pertanyaan pengalaman dijawab testimoni langsung tentang efektivitas bilik akustik.'],
  ['Should I forward the customs declaration directly to the freight broker?', ['Please copy me on the email as well.', 'The shipment arrived in Rotterdam.', 'No, customs rules changed in May.'], 0, 'Instruksi lanjutan yang natural: setuju sekaligus meminta di-CC pada email.'],
  ['Why is the breakroom espresso machine unplugged?', ['Facilities is descaling the water line.', 'I prefer green tea in the afternoon.', 'Next to the microwave oven.'], 0, 'Menjelaskan penyebab mesin dicabut: sedang dibersihkan kerak saluran airnya.'],
  ['Who authorized the overtime hours for Saturday’s server migration?', ['The chief information officer signed off on it.', 'The migration took six hours.', 'Yes, all data was backed up safely.'], 0, 'Pertanyaan "Who" dijawab jabatan pemberi otorisasi (CIO).'],
];

export const TOEIC_SET2_PART3 = [
  {
    title: 'Replacing a Defective Warehouse Forklift Battery',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Hannah, Forklift Number Four lost charge twice during the morning receiving shift. The battery indicator drops from full to twenty percent in under an hour.' },
      { speaker: 'Woman', role: 'female', text: 'That unit is already four years old, so the lithium cells have probably degraded. Do we have a spare battery pack in Maintenance?' },
      { speaker: 'Man', role: 'male', text: 'We used our last spare on Unit Two last month. I called Apex Industrial Supply, and they can deliver a replacement pack by Thursday morning if we approve the purchase order before three today.' },
      { speaker: 'Woman', role: 'female', text: 'Go ahead and submit the requisition right now—I’ll authorize it as soon as it hits my queue. In the meantime, tag Unit Four out of service so nobody relies on it.' },
    ],
    questions: [
      ['What problem does the man report?', ['A forklift battery drains far too quickly.', 'A loading dock door will not close.', 'An order from Apex Industrial Supply is missing.', 'Unit Two collided with a storage rack.'], 0, 'Baterai Forklift Nomor 4 turun dari penuh ke 20% dalam kurang dari sejam.'],
      ['Why can they not install a spare battery immediately?', ['The spare battery was already used on another forklift.', 'Maintenance lost the key to the battery cage.', 'Apex Industrial Supply went out of business.', 'The warranty prohibits internal replacements.'], 0, 'Baterai cadangan terakhir sudah dipasang pada Unit Dua bulan lalu.'],
      ['What does the woman instruct the man to do in the meantime?', ['Use Unit Four only for lightweight boxes.', 'Mark Unit Four as out of service.', 'Drive to Apex Industrial Supply personally.', 'Cancel Thursday’s receiving shift.'], 1, 'Ia meminta menandai Unit Empat tidak beroperasi ("tag Unit Four out of service").'],
    ],
  },
  {
    title: 'Hotel Conference Room Audio-Visual Setup',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Good morning! I’m Priya Nair from Horizon Pharma. We’ve booked the Grand Cedar Ballroom for tomorrow’s medical symposium, and I wanted to check the AV layout.' },
      { speaker: 'Man', role: 'male', text: 'Welcome, Ms. Nair. Our crew just finished mounting the two side screens and testing the wireless lapel microphones for your four keynote speakers.' },
      { speaker: 'Woman', role: 'female', text: 'Wonderful. One small change: our afternoon panel will now include a fifth doctor joining live via video from Zurich. Will the ballroom Wi-Fi handle a high-definition feed smoothly?' },
      { speaker: 'Man', role: 'male', text: 'For live video feeds, we always run a dedicated wired Ethernet line straight to the podium so there’s zero buffering. If your team can send us the meeting link by five p.m., our AV engineer will run a test call with Zurich at eight tomorrow morning.' },
    ],
    questions: [
      ['Why is the woman visiting the hotel today?', ['To cancel a catering order', 'To inspect the audio-visual setup for tomorrow’s symposium', 'To check into a guest suite early', 'To pick up printed name badges'], 1, 'Ia ingin memeriksa persiapan tata letak AV untuk simposium medis besok.'],
      ['What last-minute change does the woman mention?', ['The symposium has been moved to Zurich.', 'A fifth panelist will participate remotely via live video.', 'All four keynote speakers canceled their flights.', 'They need two extra side screens installed.'], 1, 'Panel sore kini menyertakan dokter kelima secara live video dari Zurich.'],
      ['How will the hotel ensure a reliable video connection?', ['By upgrading the public guest Wi-Fi password', 'By connecting a dedicated wired Ethernet cable to the podium', 'By pre-recording the Zurich doctor’s remarks tonight', 'By moving the panel into a smaller boardroom'], 1, 'Hotel memasang kabel Ethernet khusus langsung ke podium agar tidak buffering.'],
    ],
  },
  {
    title: 'Coordinating a Product Packaging Redesign',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Claire, did Legal finish reviewing the nutrition-label wording for our new oat-milk cartons?' },
      { speaker: 'Woman', role: 'female', text: 'Almost—they approved the ingredient panel, but they asked us to soften the front-of-pack claim from "Zero Added Sugars" to "No Cane Sugar Added" because oat processing naturally creates trace maltose.' },
      { speaker: 'Man', role: 'male', text: 'Good catch—better to adjust the artwork now than risk a regulatory recall after printing fifty thousand cartons. How quickly can the studio update the print plates?' },
      { speaker: 'Woman', role: 'female', text: 'Marco said he can turn around the revised PDF proof by noon tomorrow, which still keeps our October retail launch right on track.' },
    ],
    questions: [
      ['What change did the Legal department request?', ['Removing the nutrition table from the carton', 'Rewording the sugar claim on the front of the package', 'Switching from oat milk to almond milk', 'Increasing the print run to fifty thousand cartons'], 1, 'Divisi hukum meminta mengubah klaim depan kemasan menjadi "No Cane Sugar Added".'],
      ['Why did Legal recommend that wording change?', ['Natural oat processing generates small amounts of maltose.', 'Customers disliked the font color on the front panel.', 'Cane sugar is cheaper than oat extract.', 'Competitors trademarked the phrase "Zero Added Sugars."'], 0, 'Pemrosesan oat secara alami menghasilkan sedikit maltosa.'],
      ['When will the revised proof be ready?', ['Later this evening', 'By noon tomorrow', 'At the start of October', 'Next Monday morning'], 1, 'Marco dapat menyelesaikan bukti cetak PDF revisi sebelum tengah hari besok.'],
    ],
  },
  {
    title: 'Troubleshooting a Client Software Integration',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Kenji, Northstar Logistics just opened a priority support ticket. Their automated invoice sync has been throwing a timeout error since midnight.' },
      { speaker: 'Man', role: 'male', text: 'Wait—didn’t our infrastructure team rotate the API security certificates at midnight? Let me check the logs... yes! Northstar is still connecting with the old expired token.' },
      { speaker: 'Woman', role: 'female', text: 'We emailed all enterprise admins two weeks ago with instructions to refresh their keys, though their lead developer was on parental leave.' },
      { speaker: 'Man', role: 'male', text: 'I’ll generate a temporary forty-eight-hour grace token right now to restore their sync immediately, and then call their backup IT manager to walk him through installing the permanent key.' },
    ],
    questions: [
      ['What caused Northstar Logistics’ sync error?', ['Their server ran out of hard-drive space.', 'They were still using an expired API security token after midnight’s rotation.', 'Their subscription payment failed to clear.', 'A storm cut fiber-optic lines to their office.'], 1, 'Sertifikat keamanan API diputar tengah malam sementara klien masih memakai token lama yang kedaluwarsa.'],
      ['Why did Northstar likely miss the advance email notice?', ['The email was blocked by their spam filter.', 'Their lead developer was away on parental leave.', 'The notice was sent to the wrong company.', 'They do not read emails on weekends.'], 1, 'Pengembang utama klien sedang cuti orang tua ("on parental leave").'],
      ['What will the man do first?', ['Wait for the lead developer to return next month', 'Issue a temporary 48-hour token to restore service right away', 'Disable Northstar’s automated invoicing feature', 'Fly to Northstar’s headquarters in person'], 1, 'Ia menerbitkan token sementara 48 jam agar sinkronisasi langsung pulih.'],
    ],
  },
  {
    title: 'Reserving a Corporate Fleet Vehicle',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Hi, I need to reserve one of the company’s electric sedans for a site inspection in Bandung next Tuesday.' },
      { speaker: 'Woman', role: 'female', text: 'Let’s check the fleet calendar. All three sedans are booked Tuesday morning by the regional audit team, though we do have the hybrid SUV free all day.' },
      { speaker: 'Man', role: 'male', text: 'Actually, the SUV might work even better—I’m bringing two soil-testing kits and a colleague from Engineering, so extra trunk space will help.' },
      { speaker: 'Woman', role: 'female', text: 'Great, I’ll assign Hybrid SUV 07 to you. Just remember to upload the toll receipts in the travel app within forty-eight hours of returning the keys.' },
    ],
    questions: [
      ['Why are the electric sedans unavailable next Tuesday?', ['They are undergoing battery recall service.', 'The regional audit team already reserved all three.', 'Charging stations in Bandung are closed.', 'The fleet calendar software is offline.'], 1, 'Ketiga sedan listrik sudah dipesan oleh tim audit regional Selasa pagi.'],
      ['Why is the man happy to take the hybrid SUV instead?', ['It gets reimbursed at a higher mileage rate.', 'He needs extra trunk space for testing kits and a colleague.', 'He prefers driving larger vehicles on highways.', 'It does not require paying highway tolls.'], 1, 'Ia membawa dua perangkat uji tanah dan seorang rekan kerja sehingga bagasi lega justru lebih cocok.'],
      ['What reminder does the woman give the man?', ['Wash the vehicle before returning it.', 'Submit toll receipts in the travel app within 48 hours.', 'Refuel only at company-owned gas stations.', 'Pick up the keys on Monday night.'], 1, 'Ia mengingatkan untuk mengunggah struk tol ke aplikasi perjalanan maksimal 48 jam setelah mengembalikan kunci.'],
    ],
  },
  {
    title: 'Evaluating a New Office Coffee Vendor',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Tom, we’ve collected eighty employee surveys after the two-week trial with BeanCraft Roasters. How do the numbers look?' },
      { speaker: 'Man', role: 'male', text: 'Over ninety percent rated the flavor and machine reliability much higher than our previous vendor. Plus, BeanCraft’s monthly maintenance plan covers filter swaps at no extra charge.' },
      { speaker: 'Woman', role: 'female', text: 'What about pricing? Procurement wanted us to stay within five percent of last year’s pantry budget.' },
      { speaker: 'Man', role: 'male', text: 'Their standard tier is eight percent higher, but if we commit to a twenty-four-month agreement instead of twelve, they’ll match last year’s exact price.' },
    ],
    questions: [
      ['How did employees respond to the BeanCraft Roasters trial?', ['Most preferred the previous vendor’s machines.', 'Over ninety percent rated flavor and reliability higher.', 'Only a handful bothered to complete the survey.', 'Half requested tea options instead of coffee.'], 1, 'Lebih dari 90% responden menilai rasa dan keandalan mesinnya jauh lebih baik.'],
      ['What is included free of charge in BeanCraft’s monthly plan?', ['Ceramic mugs for every desk', 'Filter replacements', 'Daily pastry deliveries', 'An on-site barista'], 1, 'Paket perawatan bulanan mencakup penggantian filter tanpa biaya tambahan.'],
      ['How can the company stay within last year’s pantry budget?', ['By reducing coffee deliveries by half', 'By signing a 24-month contract instead of a 12-month one', 'By charging employees per cup', 'By purchasing the machines outright'], 1, 'Komitmen kontrak 24 bulan membuat vendor menyamai harga tahun lalu.'],
    ],
  },
  {
    title: 'Adjusting Retail Staffing for a Holiday Sale',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Sofia, our online pre-sale numbers for Saturday’s anniversary event just crossed twelve hundred orders for in-store pickup.' },
      { speaker: 'Woman', role: 'female', text: 'Whoa—that’s almost double last year’s volume! If everyone arrives between ten and two, our regular service desk will get overwhelmed.' },
      { speaker: 'Man', role: 'male', text: 'Agreed. I was thinking of converting the back furniture alcove into an express pickup counter and assigning three seasonal associates strictly to order handoffs.' },
      { speaker: 'Woman', role: 'female', text: 'Smart idea. I’ll print large directional floor decals this afternoon so pickup shoppers head straight there without clogging the checkout lines.' },
    ],
    questions: [
      ['What prompted the speakers to change Saturday’s store plan?', ['A delivery truck broke down on the highway.', 'In-store pickup pre-orders nearly doubled compared with last year.', 'Several cash registers need emergency repairs.', 'The city reduced weekend parking near the store.'], 1, 'Pesanan ambil di toko (in-store pickup) melampaui 1.200—hampir dua kali lipat tahun lalu.'],
      ['What does the man propose?', ['Canceling in-store pickup for Saturday', 'Turning the back alcove into a dedicated express pickup counter', 'Extending store hours until midnight', 'Hiring a local courier to deliver orders instead'], 1, 'Ia mengusulkan mengubah sudut furnitur belakang menjadi loket ambil cepat khusus.'],
      ['What will Sofia prepare this afternoon?', ['Extra gift bags for VIP shoppers', 'Directional floor decals to guide pickup customers', 'A revised payroll schedule for Monday', 'An apology email to online customers'], 1, 'Sofia akan mencetak stiker penunjuk arah lantai agar pelanggan pickup tidak menumpuk di kasir.'],
    ],
  },
  {
    title: 'Reviewing Architectural Acoustics for an Open Office',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Thanks for coming out to walk the renovated seventh floor, Mr. Park. Since teams moved back in last Monday, we’ve gotten feedback that phone calls carry way too far across the workstations.' },
      { speaker: 'Man', role: 'male', text: 'I can hear why immediately—you have polished concrete floors, exposed ceilings, and glass partitions, which reflect mid-frequency speech like an echo chamber.' },
      { speaker: 'Woman', role: 'female', text: 'We’d rather not tear down the glass walls since everyone loves the natural daylight. What are our least disruptive acoustic fixes?' },
      { speaker: 'Man', role: 'male', text: 'Suspending felt acoustic baffles from the ceiling grid and installing carpet tiles along the main walkways will cut reverberation by roughly sixty percent—and we can install both over a single weekend.' },
    ],
    questions: [
      ['What complaint have employees raised about the seventh floor?', ['There is not enough natural sunlight.', 'Spoken phone calls echo loudly across desks.', 'The air conditioning is too cold near the glass walls.', 'The floor layout has too few desks.'], 1, 'Suara percakapan telepon memantul terlalu jauh melintasi meja kerja.'],
      ['Why does the woman want to keep the glass partitions?', ['Replacing them violates the building lease.', 'Employees appreciate the natural daylight they let in.', 'They are required for fire-code compliance.', 'Glass partitions absorb sound better than drywall.'], 1, 'Karyawan menyukai cahaya alami yang masuk lewat partisi kaca.'],
      ['How long will the recommended acoustic installation take?', ['One weekend', 'Three weeks', 'Two business days during office hours', 'A full month'], 0, 'Pemasangan panel akustik gantung dan ubin karpet dapat diselesaikan dalam satu akhir pekan.'],
    ],
  },
  {
    title: 'Coordinating a Clinical Trial Sample Shipment',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Dr. Lindholm, the cold-chain courier just confirmed pickup of our forty blood-serum vials for the Singapore reference lab at four p.m. today.' },
      { speaker: 'Woman', role: 'female', text: 'Great—did you verify that the dry-ice weight is rated for seventy-two hours in case customs holds the crate overnight?' },
      { speaker: 'Man', role: 'male', text: 'Yes, we packed twelve kilograms of dry ice plus a calibrated digital temperature logger that uploads readings via cellular signal every fifteen minutes.' },
      { speaker: 'Woman', role: 'female', text: 'Perfect. Please also tape a waterproof sleeve with the import permit on the outside of the box so inspectors don’t have to break the thermal seal to check paperwork.' },
    ],
    questions: [
      ['What is being shipped to Singapore?', ['Calibration equipment for a pharmacy', 'Forty temperature-sensitive blood-serum vials', 'Printed consent forms for trial volunteers', 'Spare dry-ice manufacturing units'], 1, '40 botol serum darah yang sensitif suhu dikirim ke lab rujukan Singapura.'],
      ['How will the team monitor the shipment’s temperature during transit?', ['A courier manually checks a glass thermometer hourly.', 'A digital logger transmits readings over cellular signal every 15 minutes.', 'The Singapore lab inspects it only upon arrival.', 'Customs officers email a report at the airport.'], 1, 'Logger suhu digital mengirim data via sinyal seluler setiap 15 menit.'],
      ['Why does Dr. Lindholm want the import permit placed on the outside of the crate?', ['So customs inspectors can verify documents without opening the thermal seal', 'Because airline rules forbid paper inside dry-ice boxes', 'So the courier knows which airport terminal to use', 'To advertise the research university’s logo'], 0, 'Agar petugas bea cukai bisa memeriksa dokumen tanpa membuka segel termal kotak.'],
    ],
  },
  {
    title: 'Updating a Museum Membership App',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Devon, our digital membership cards launched smoothly, but front-desk staff say members keep having trouble redeeming their two free guest passes inside the app.' },
      { speaker: 'Man', role: 'male', text: 'Let me open the analytics dashboard. Ah—look at the drop-off rate. People tap "My Benefits," see the guest-pass counter, and don’t realize they have to swipe left to reveal the QR code.' },
      { speaker: 'Woman', role: 'female', text: 'No wonder! Especially for older members, a hidden swipe gesture isn’t obvious at all.' },
      { speaker: 'Man', role: 'male', text: 'Let’s replace that hidden swipe with a prominent "Show Guest Pass QR" button right underneath the pass count. I can push that update to both app stores by Friday.' },
    ],
    questions: [
      ['What usability issue have museum members encountered?', ['The app crashes whenever they buy café vouchers.', 'They struggle to find the QR code for their free guest passes.', 'Digital cards fail to scan in dim lobby lighting.', 'Membership renewal fees are billed twice.'], 1, 'Anggota tidak menyadari harus menggeser ke kiri (swipe left) untuk memunculkan QR tiket tamu gratis.'],
      ['How did Devon pinpoint the cause of the problem?', ['By interviewing twenty museum visitors in the lobby', 'By checking user drop-off patterns in the analytics dashboard', 'By reading negative reviews on social media', 'By calling the app-store support line'], 1, 'Ia melihat tingkat drop-off pengguna pada dasbor analitik aplikasi.'],
      ['What design change will Devon implement by Friday?', ['Adding a visible "Show Guest Pass QR" button below the pass count', 'Reverting completely back to plastic membership cards', 'Sending QR codes exclusively by postal mail', 'Adding a five-minute tutorial video on app launch'], 0, 'Ia mengganti gestur tersembunyi dengan tombol "Show Guest Pass QR" yang jelas.'],
    ],
  },
  {
    title: 'Negotiating a Commercial Lease Renewal',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Ms. Morales, thank you for sending over the renewal terms for our Suite 600 architecture studio. We love the building, though the proposed twelve-percent rent increase is steep given current neighborhood vacancies.' },
      { speaker: 'Woman', role: 'female', text: 'I understand your concern, Mr. Sato. Our operating costs for utilities and security rose significantly this year. However, we deeply value long-term tenants with your track record.' },
      { speaker: 'Man', role: 'male', text: 'If we lock in a five-year renewal instead of three, could you cap the annual escalation at four percent and include a fresh coat of paint in the client reception area?' },
      { speaker: 'Woman', role: 'female', text: 'A five-year commitment gives our owners real stability. Let me confirm with our asset manager this afternoon, and I’m confident we can accept both requests.' },
    ],
    questions: [
      ['Why is Mr. Sato hesitant about the initial lease renewal offer?', ['The building’s security staff was reduced.', 'The proposed 12% rent increase feels too high for the local market.', 'Suite 600 no longer has enough desks for his studio.', 'He wants to move closer to the airport.'], 1, 'Kenaikan sewa 12% dinilai terlalu tinggi dibanding tingkat kekosongan gedung di kawasan tersebut.'],
      ['What counteroffer does Mr. Sato make?', ['Signing a five-year lease in exchange for a 4% cap and reception repainting', 'Paying a full year’s rent upfront for a 20% discount', 'Subleasing half the suite to an accounting firm', 'Moving to a smaller office on the second floor'], 0, 'Ia menawarkan komitmen sewa 5 tahun dengan batas kenaikan 4% dan pengecatan ulang area resepsionis.'],
      ['What will Ms. Morales do this afternoon?', ['Advertise Suite 600 to competing tenants', 'Seek final sign-off from her asset manager', 'Deliver paint samples to the architecture studio', 'Cancel the building’s security contract'], 1, 'Ia akan mengonfirmasi persetujuan akhir kepada manajer asetnya sore ini.'],
    ],
  },
  {
    title: 'Planning an Employee Wellness Challenge',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Mateo, HR wants to boost participation in next month’s Step-Up wellness challenge. Last year only thirty percent of staff joined because people felt intimidated by competitive individual leaderboards.' },
      { speaker: 'Man', role: 'male', text: 'That makes total sense—not everyone wants their daily step count ranked against marathon runners. What if we switch to team milestones instead, where departments pool steps to unlock a company donation to local youth sports?' },
      { speaker: 'Woman', role: 'female', text: 'Ooh, I love the charitable tie-in! And let’s also allow cycling, swimming, and wheelchair-pushing minutes to convert into equivalent steps so the program is genuinely inclusive.' },
      { speaker: 'Man', role: 'male', text: 'Count me in. Let’s draft the conversion chart today and announce registration during Friday’s all-hands town hall.' },
    ],
    questions: [
      ['Why was participation low in last year’s wellness challenge?', ['The entry fee was too expensive.', 'Employees felt discouraged by competitive individual rankings.', 'The fitness app only worked on desktop computers.', 'Managers banned walking breaks during work hours.'], 1, 'Banyak staf merasa terintimidasi oleh papan peringkat individu yang terlalu kompetitif.'],
      ['What incentive does Mateo suggest to encourage teamwork?', ['Cash bonuses for the top three walkers', 'Company donations to local youth sports unlocked by shared team milestones', 'Extra vacation days for the HR department', 'Free gym memberships exclusively for executives'], 1, 'Target langkah kolektif tim membuka donasi perusahaan untuk olahraga pemuda setempat.'],
      ['How will they make the challenge more inclusive?', ['By converting swimming, cycling, and wheelchair activity into equivalent steps', 'By lowering the step goal to ten steps per day', 'By limiting participation to new hires only', 'By replacing exercise with cooking classes'], 0, 'Menyetarakan menit bersepeda, berenang, dan kursi roda menjadi langkah agar inklusif bagi semua.'],
    ],
  },
  {
    title: 'Finalizing a Bookshop Author Signing Event',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Nadia, the publisher just confirmed that historian Dr. Helena Cho will be here next Thursday at seven for her book launch. How many copies of her hardcover do we have on hand?' },
      { speaker: 'Woman', role: 'female', text: 'We received eighty copies yesterday, and sixty-five readers have already reserved seats online—most of whom prepaid for a signed copy.' },
      { speaker: 'Man', role: 'male', text: 'That leaves only fifteen copies for walk-in shoppers! Let’s request an overnight restock of forty more copies from the regional distributor today.' },
      { speaker: 'Woman', role: 'female', text: 'Good thinking. I’ll call the distributor now and also ask the café next door if they’ll keep their pastry counter open until eight for event guests.' },
    ],
    questions: [
      ['Why is the man concerned about their current book inventory?', ['The shipment arrived with water-damaged covers.', 'Only fifteen copies remain for walk-in guests after online pre-orders.', 'Dr. Helena Cho requested fifty complimentary copies.', 'The regional distributor refused to ship hardcovers.'], 1, 'Dari 80 buku, 65 sudah dipesan online sehingga tersisa 15 eksemplar untuk pengunjung langsung.'],
      ['How many additional copies will the shop order?', ['Fifteen', 'Forty', 'Sixty-five', 'Eighty'], 1, 'Pria itu meminta pesan ulang kilat sebanyak 40 eksemplar tambahan.'],
      ['What else will Nadia arrange with the neighboring café?', ['Discounted coffee coupons for staff', 'Extended pastry counter hours until eight p.m. for guests', 'Borrowing extra folding chairs for the bookstore', 'Hosting the author reading inside the café'], 1, 'Nadia akan meminta kafe sebelah tetap membuka konter kue sampai pukul 20.00 bagi tamu acara.'],
    ],
  },
];

export const TOEIC_SET2_PART4 = [
  {
    title: 'Botanical Conservatory Guided Tour Orientation',
    lines: [
      { speaker: 'Guide', role: 'female', text: 'Welcome everyone to the Emerald Dome Botanical Conservatory. Before we step into the Cloud Forest Pavilion, please make sure your camera lenses have a moment to adjust to the eighty-five-percent humidity so they don’t fog up. Our walking route follows a one-way elevated boardwalk spanning four climate zones—from Andean orchids to rare Sumatran pitcher plants—and takes approximately fifty minutes. Please keep to the timber rails and avoid touching foliage, as several tropical specimens carry irritating sap. At the exit, your timed ticket also grants complimentary admission to the Bonsai Courtyard, where our master horticulturist gives a pruning demonstration at half past two.' },
    ],
    questions: [
      ['Why does the guide warn visitors about eighty-five-percent humidity?', ['It may make the wooden boardwalk slippery.', 'Camera lenses may fog up upon entering.', 'Visitors should remove heavy raincoats first.', 'Several orchids close their petals in humid air.'], 1, 'Pemandu mengingatkan agar lensa kamera diberi waktu menyesuaikan diri supaya tidak berembun.'],
      ['Why must visitors refrain from touching the plants?', ['Touching slows down orchid flowering.', 'Some tropical species have sap that irritates skin.', 'Hidden sensors trigger an immediate alarm.', 'Water misters spray every two minutes.'], 1, 'Beberapa spesimen tropis memiliki getah yang mengiritasi kulit ("irritating sap").'],
      ['What extra activity is included with the visitors’ ticket at 2:30?', ['A boat ride across the conservatory pond', 'A bonsai pruning demonstration in the courtyard', 'A complimentary herbal tea tasting', 'A guided tour of the seed storage vault'], 1, 'Tiket sudah mencakup akses gratis ke halaman Bonsai dan demonstrasi pemangkasan pukul 14.30.'],
    ],
  },
  {
    title: 'Municipal Ferry Service Schedule Update',
    lines: [
      { speaker: 'Announcer', role: 'male', text: 'Good morning, Harbor Commuters. Starting Monday, May 4, the Metro Water Authority is launching expanded weekday express ferry service between Bayside Pier and Downtown Financial Terminal. During morning rush hour from six-thirty to nine a.m., high-speed catamarans will depart every twelve minutes instead of every twenty, shaving nearly fifteen minutes off the cross-bay commute. Please note that bicycles are welcome on the lower stern deck at no extra fare, limited to twelve bikes per sailing on a first-come basis. Commuters holding monthly rail passes may tap the exact same contactless card at pier gates with zero transfer surcharge.' },
    ],
    questions: [
      ['What is the main purpose of the announcement?', ['To announce temporary closure of Bayside Pier', 'To introduce more frequent weekday express ferry sailings', 'To raise commuter ferry fares for summer tourists', 'To ban bicycles from harbor vessels'], 1, 'Pengumuman mengabarkan peluncuran jadwal feri ekspres hari kerja yang lebih sering (setiap 12 menit).'],
      ['What rule applies to passengers bringing bicycles?', ['They must purchase a five-dollar bike permit.', 'Up to twelve bikes per trip ride free on the lower stern deck.', 'Bicycles are permitted only after nine a.m.', 'Only folding bicycles may board catamarans.'], 1, 'Maksimal 12 sepeda per keberangkatan boleh naik gratis di dek buritan bawah.'],
      ['How can monthly rail pass holders pay for the ferry?', ['By tapping their existing contactless card with no transfer fee', 'By exchanging their rail card for paper ferry tokens', 'By downloading a separate maritime ticketing app', 'By paying half-price cash at the pier booth'], 0, 'Pemegang kartu kereta bulanan cukup menempelkan kartu nirsentuh yang sama tanpa biaya transfer.'],
    ],
  },
  {
    title: 'Public Library Digital Media Lab Opening',
    lines: [
      { speaker: 'Librarian', role: 'female', text: 'Attention Central Library patrons: we are thrilled to open our newly outfitted Community Digital Media Lab on the fourth floor this Saturday! Any resident with a valid library card may reserve two-hour studio sessions completely free of charge. The lab features two sound-treated podcast booths with broadcast microphones, four high-speed workstations preloaded with video-editing and 3D-modeling software, and a flat-bed scanner capable of digitizing old family photo slides and VHS tapes. To reserve equipment, simply complete our quick fifteen-minute online orientation quiz on the library website, after which booking slots open fourteen days in advance.' },
    ],
    questions: [
      ['Who is eligible to use the new Digital Media Lab?', ['Only university film students', 'Any local resident holding a valid library card', 'Paid commercial production studios', 'Library staff and city council members'], 1, 'Setiap warga dengan kartu perpustakaan aktif dapat memesan sesi 2 jam secara gratis.'],
      ['Which equipment is NOT mentioned as available in the lab?', ['Podcast recording booths', 'Workstations with 3D-modeling software', 'A VHS and photo-slide digitizing scanner', 'Large-format commercial printing presses'], 3, 'Mesin cetak skala komersial besar tidak disebutkan dalam daftar fasilitas lab.'],
      ['What must patrons complete before booking their first session?', ['A fifteen-minute online orientation quiz', 'A fifty-dollar refundable security deposit', 'An in-person interview with the head librarian', 'A two-week audio engineering course'], 0, 'Pengunjung harus menyelesaikan kuis orientasi daring berdurasi 15 menit di situs perpustakaan.'],
    ],
  },
  {
    title: 'City Marathon Street Closure & Transit Advisory',
    lines: [
      { speaker: 'Broadcaster', role: 'male', text: 'Here is a traffic advisory for residents heading downtown this Sunday morning for the Annual Riverfront Half-Marathon. Beginning at five-thirty a.m., Riverfront Boulevard and Elm Street Bridge will close to all vehicular traffic until one p.m. Bus routes 14, 22, and 38 will detour along Highland Avenue, adding roughly ten minutes to normal travel times. Spectators planning to cheer near the finish line at Civic Park are strongly encouraged to take the Green Line subway, which will run additional six-car trains every five minutes starting at six a.m. Emergency access lanes along Oak Street will remain clear throughout the event.' },
    ],
    questions: [
      ['When will Riverfront Boulevard reopen to cars?', ['At 5:30 a.m.', 'At 6:00 a.m.', 'At 1:00 p.m.', 'At 5:00 p.m.'], 2, 'Penutupan jalan berlaku dari pukul 05.30 hingga 13.00 ("until one p.m.").'],
      ['How will city bus routes 14, 22, and 38 be affected?', ['They are canceled all Sunday.', 'They will detour via Highland Avenue with slight delays.', 'They will operate fare-free all weekend.', 'They will terminate at Elm Street Bridge.'], 1, 'Ketiga rute bus dialihkan lewat Highland Avenue dengan tambahan waktu sekitar 10 menit.'],
      ['What transportation option is recommended for spectators going to Civic Park?', ['Driving and parking along Oak Street', 'Taking the Green Line subway with extra frequent trains', 'Using riverfront water taxis', 'Riding route 38 express buses'], 1, 'Penonton dianjurkan naik kereta bawah tanah Green Line yang menambah frekuensi tiap 5 menit.'],
    ],
  },
  {
    title: 'Voicemail Regarding a Custom Furniture Delivery',
    lines: [
      { speaker: 'Caller', role: 'male', text: 'Hello Ms. Tan, this is Lucas calling from Nordic Craft Furniture’s regional dispatch desk. Your custom walnut dining table and six upholstered chairs passed final quality inspection this morning and are loaded for delivery this Wednesday between one and four p.m. Because your apartment building requires a freight-elevator reservation for oversized deliveries, please confirm with your building concierge that the elevator is booked for that window. Our two-person crew will handle full assembly and remove all cardboard packaging. If Wednesday afternoon doesn’t work, please call us back at 555-0194 before five today so we can move you to Friday morning.' },
    ],
    questions: [
      ['What is the purpose of the voicemail?', ['To apologize for a manufacturing defect', 'To confirm a Wednesday afternoon furniture delivery and elevator booking', 'To request final payment before shipping', 'To inform Ms. Tan that walnut chairs are out of stock'], 1, 'Penelepon mengonfirmasi jadwal pengiriman Rabu siang sekaligus mengingatkan reservasi lift barang.'],
      ['What does Lucas ask Ms. Tan to arrange with her building concierge?', ['A parking pass on the street', 'A reservation for the freight elevator', 'A signature waiver for unattended drop-off', 'Removal of her old dining table'], 1, 'Ia meminta memastikan lift barang ("freight-elevator reservation") sudah dipesan untuk jam 13.00–16.00.'],
      ['What service will the delivery crew perform upon arrival?', ['Staining the walnut finish on-site', 'Assembling the furniture and taking away packaging', 'Installing protective felt pads on hallway walls', 'Inspecting the apartment floor for scratches'], 1, 'Kru dua orang akan merakit penuh furnitur dan membawa pergi semua kardus kemasan.'],
    ],
  },
  {
    title: 'Quarterly Company Town Hall Opening Remarks',
    lines: [
      { speaker: 'Executive', role: 'female', text: 'Good afternoon everyone—both those packed into our Jakarta auditorium and the four hundred colleagues streaming live from Surabaya, Singapore, and Manila. I’m delighted to kick off our Q3 town hall by celebrating a huge milestone: our green-packaging division just secured a three-year supply partnership with Southeast Asia’s largest supermarket group, lifting quarterly revenue eighteen percent above forecast. Because this contract doubles our production demand, we will be opening thirty-five new engineering and logistics roles next month—and current employees who refer qualified candidates will receive an expanded referral bonus. After finance shares the full figures, we’ll leave twenty-five minutes open for live Q&A.' },
    ],
    questions: [
      ['What major achievement does the speaker announce?', ['Opening a new headquarters in Manila', 'Winning a three-year supply contract that boosted revenue 18% above forecast', 'Reducing packaging production costs by half', 'Acquiring a rival supermarket chain'], 1, 'Divisi kemasan hijau memenangkan kontrak pasok 3 tahun sehingga pendapatan naik 18% di atas target.'],
      ['What opportunity is highlighted for current employees?', ['Transferring automatically to the Singapore office', 'Earning a higher referral bonus for recommending new hires', 'Receiving free shares in the supermarket group', 'Working a four-day week starting next month'], 1, 'Karyawan yang mereferensikan kandidat untuk 35 posisi baru akan memperoleh bonus referensi lebih besar.'],
      ['What will follow the financial presentation?', ['A tour of the manufacturing plant', 'A twenty-five-minute live question-and-answer session', 'Departmental award ceremonies', 'A catered dinner in the auditorium'], 1, 'Setelah paparan keuangan, tersedia sesi tanya jawab langsung selama 25 menit.'],
    ],
  },
  {
    title: 'Tech Support Automated Call-Center Greeting',
    lines: [
      { speaker: 'Voice', role: 'male', text: 'Thank you for calling CloudPulse Business Support. Please note that our billing portal is currently undergoing scheduled security upgrades until six p.m. Eastern Time; during this window, invoice downloads are temporarily paused, though all cloud hosting servers remain 100 percent operational. If you are calling about a live server outage, press one to reach our 24/7 engineering escalation desk immediately. For account renewals or adding user seats, press two. To reduce wait times, you may also press nine to receive an automated callback without losing your place in line.' },
    ],
    questions: [
      ['Which service is temporarily unavailable until 6 p.m.?', ['Live cloud hosting servers', 'Invoice downloads on the billing portal', '24/7 engineering escalation', 'Automated telephone callbacks'], 1, 'Unduhan faktur pada portal penagihan dijeda sementara selama pembaruan keamanan.'],
      ['Which key should a caller press for an active server outage?', ['Press one', 'Press two', 'Press six', 'Press nine'], 0, 'Tekan angka 1 untuk langsung terhubung ke meja eskalasi teknik 24/7.'],
      ['What option lets callers avoid waiting on hold?', ['Sending a fax to the billing department', 'Pressing nine for an automated callback that holds their queue position', 'Calling back after six p.m. tomorrow', 'Visiting the regional sales office'], 1, 'Menekan angka 9 mengaktifkan panggilan balik otomatis tanpa kehilangan urutan antrean.'],
    ],
  },
  {
    title: 'Podcast Introduction on Circular Fashion',
    lines: [
      { speaker: 'Host', role: 'female', text: 'Welcome back to Future Makers, the weekly podcast exploring how entrepreneurs are redesigning everyday industries. Today we’re tackling textiles—an industry responsible for nearly ninety-two million tons of garment waste every year. My guest is Amara Okafor, co-founder of ReWeave Labs in London. Rather than downcycling old cotton shirts into low-grade insulation rags, Amara’s chemists developed a nontoxic solvent that dissolves blended polyester-cotton fabrics and spins them back into virgin-quality yarn. Stay tuned as she explains how her pilot plant scaled from a university bench to supplying two major European sportswear brands.' },
    ],
    questions: [
      ['What problem does the podcast episode address?', ['Rising shipping costs for European sportswear', 'Massive global textile and garment waste', 'Shortages of synthetic dye pigments', 'Labor strikes in London fashion houses'], 1, 'Episode membahas limbah tekstil dan pakaian global sebesar hampir 92 juta ton per tahun.'],
      ['What makes ReWeave Labs’ recycling process distinctive?', ['It burns discarded fabrics to generate electricity.', 'It uses a nontoxic solvent to turn blended fabrics back into virgin-quality yarn.', 'It relies solely on hand-weaving organic wool.', 'It converts plastic bottles into metal zippers.'], 1, 'Pelarut nontoksik melarutkan kain campuran poliester-katun dan memintalnya kembali menjadi benang kualitas baru.'],
      ['Who is already sourcing yarn from ReWeave Labs’ pilot plant?', ['Two major European sportswear brands', 'London municipal bus operators', 'Five university chemistry departments', 'Luxury furniture upholsterers'], 0, 'Pabrik percontohan mereka sudah memasok dua merek pakaian olahraga besar Eropa.'],
    ],
  },
  {
    title: 'Factory Floor Safety Briefing for Visiting Auditors',
    lines: [
      { speaker: 'Supervisor', role: 'male', text: 'Good morning, visiting ISO auditors, and welcome to Precision Optics Assembly Plant B. Before we pass through the airlock onto the production floor, everyone must put on the blue anti-static smock, shoe covers, and clear side-shield glasses provided on the rack to your left. Please leave mobile phones inside the lockers here, as wireless signals can interfere with our laser calibration benches—and photography is strictly prohibited in cleanroom zones. Stay inside the green painted pedestrian corridors at all times so automated supply carts have clear right-of-way. Our lead quality engineer will meet us at Station Three to review batch traceability logs.' },
    ],
    questions: [
      ['Who is the intended audience for this briefing?', ['Newly hired forklift drivers', 'Visiting ISO quality auditors', 'High school robotics students', 'Delivery truck drivers'], 1, 'Pengarahan ditujukan bagi para auditor ISO yang berkunjung ke pabrik perakitan optik.'],
      ['Why must visitors leave mobile phones in lockers?', ['Phones can scratch the optical lenses.', 'Wireless signals may disrupt laser calibration equipment and photography is barred.', 'There is no cellular reception inside the building.', 'The anti-static smocks have no pockets.'], 1, 'Sinyal nirkabel dapat mengganggu meja kalibrasi laser dan foto dilarang di ruang bersih.'],
      ['Why must visitors walk strictly within the green painted corridors?', ['To avoid wet floor sealant', 'To stay clear of automated supply carts', 'To stay visible to overhead security cameras', 'To reach the cafeteria faster'], 1, 'Koridor hijau memberi ruang aman agar kereta pasok otomatis dapat melintas lancar.'],
    ],
  },
  {
    title: 'Employee Onboarding Seminar on Hybrid Work Etiquette',
    lines: [
      { speaker: 'Trainer', role: 'female', text: 'As we wrap up day one of orientation, let’s review our hybrid collaboration norms here at Veridian Analytics. Most teams work on-site Tuesdays through Thursdays and remotely on Mondays and Fridays. Because your teammates span three time zones, we keep a strict "core overlap window" from ten a.m. to three p.m. Jakarta time for live meetings; outside those hours, please default to asynchronous updates in our project workspace rather than expecting instant chat replies. Finally, remember to claim a hot-desk seat in the workplace app by eight p.m. the night before you commute in so our floor coordinators can balance workspace capacity.' },
    ],
    questions: [
      ['Which days are teams generally expected to work in the office?', ['Mondays and Fridays', 'Tuesdays through Thursdays', 'Mondays through Wednesdays', 'Every weekday except Friday'], 1, 'Sebagian besar tim masuk kantor hari Selasa hingga Kamis, dan bekerja jarak jauh Senin serta Jumat.'],
      ['What is the purpose of the 10 a.m. to 3 p.m. core overlap window?', ['To schedule live meetings across three time zones', 'To reserve quiet focus time with zero meetings', 'To hold daily company lunches', 'To perform IT server maintenance'], 0, 'Jendela tumpang tindih inti 10.00–15.00 dipakai untuk rapat langsung lintas tiga zona waktu.'],
      ['What must employees do the evening before coming into the office?', ['Email their manager a detailed task list', 'Book a hot-desk seat via the workplace app by 8 p.m.', 'Download offline copies of all project files', 'Request a temporary visitor badge from security'], 1, 'Karyawan wajib memesan kursi hot-desk di aplikasi kantor sebelum pukul 20.00 malam sebelumnya.'],
    ],
  },
];
