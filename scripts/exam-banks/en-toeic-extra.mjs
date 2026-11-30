/**
 * Additional unique TOEIC Part 3 (7 convos × 3 = 21 Qs), Part 4 (5 talks × 3 = 15 Qs),
 * and Part 7 (7 business passages = 29 Qs) so TOEIC Paket 1 has 200 100% distinct items.
 */

export const TOEIC_PART3_EXTRA = [
  {
    title: 'Trade Fair Booth Shipping',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Amina, did the display banners for the Frankfurt trade fair leave our warehouse yet?' },
      { speaker: 'Woman', role: 'female', text: 'Yes, AirCargo picked up all three crates at nine a.m. They are scheduled to reach the exhibition hall Thursday morning.' },
      { speaker: 'Man', role: 'male', text: 'Great—what about the printed product catalogs? Did Marketing finish correcting the Euro pricing table?' },
      { speaker: 'Woman', role: 'female', text: 'They finished late last night, so our local printer in Frankfurt will deliver two thousand fresh copies directly to Booth C18 on Friday before doors open.' },
    ],
    questions: [
      ['What happened at 9:00 a.m.?', ['The Frankfurt trade fair opened.', 'AirCargo collected three crates of display banners.', 'Marketing canceled the product catalog.', 'Booth C18 was relocated.'], 1, 'AirCargo menjemput tiga peti spanduk pameran pukul 09.00 pagi.'],
      ['Why were the product catalogs delayed?', ['The exhibition hall ran out of storage.', 'Marketing had to fix errors in the Euro pricing table.', 'AirCargo refused to carry paper boxes.', 'The Frankfurt printer closed for holidays.'], 1, 'Tim pemasaran harus memperbaiki tabel harga Euro hingga larut malam.'],
      ['How will the catalogs reach Booth C18?', ['Shipped from headquarters via ocean freight', 'Delivered directly by a local printer in Frankfurt on Friday', 'Carried in the man’s suitcase', 'Distributed exclusively as QR downloads'], 1, 'Percetakan lokal di Frankfurt akan mengantar 2.000 eksemplar langsung ke Booth C18 hari Jumat.'],
    ],
  },
  {
    title: 'Corporate Shuttle Route Change',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Excuse me, are you waiting for the Westgate corporate shuttle too? It’s already ten minutes past eight.' },
      { speaker: 'Man', role: 'male', text: 'Yes, I just checked the commuter app—road paving on Maple Avenue forced the driver onto a detour around the bridge.' },
      { speaker: 'Woman', role: 'female', text: 'Oh no, I have a client pitch at eight-thirty. Does the app show an updated arrival time?' },
      { speaker: 'Man', role: 'male', text: 'It says three minutes away. If you’re worried about time, we could split a taxi from the corner stand and expense it under transit disruption.' },
    ],
    questions: [
      ['Why is the corporate shuttle delayed?', ['The driver missed a morning shift.', 'Road paving on Maple Avenue caused a detour.', 'The bus had a flat tire near Westgate.', 'Heavy snow closed the bridge.'], 1, 'Pengaspalan jalan di Maple Avenue memaksa pengemudi memutar jalur.'],
      ['Why is the woman concerned about arriving late?', ['She has to lock up the warehouse.', 'She is scheduled to deliver a client pitch at 8:30.', 'Her transit card expires at nine.', 'She forgot her presentation slides at home.'], 1, 'Ia memiliki presentasi klien ("client pitch") pukul 08.30.'],
      ['What alternative does the man suggest?', ['Walking along Maple Avenue', 'Sharing a taxi from the corner stand', 'Rescheduling the pitch to tomorrow', 'Taking the subway to the airport'], 1, 'Ia mengusulkan berbagi taksi dari pangkalan sudut jalan.'],
    ],
  },
  {
    title: 'Customer Loyalty App Bug',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Mei, our customer care inbox has forty tickets from shoppers saying they can’t redeem their reward points on version 4.2 of our mobile app.' },
      { speaker: 'Woman', role: 'female', text: 'I saw the spike ten minutes ago. Our backend engineer traced it to a caching mismatch after last night’s checkout update.' },
      { speaker: 'Man', role: 'male', text: 'How soon can we push a fix? Our weekend flash sale starts in six hours.' },
      { speaker: 'Woman', role: 'female', text: 'The hotfix is already in QA testing and should deploy within ninety minutes. Meanwhile, let’s post a banner assuring customers their points are safe and give them a ten-percent promo code.' },
    ],
    questions: [
      ['What problem are mobile app users reporting?', ['They are being charged twice for shipping.', 'They cannot redeem reward points on app version 4.2.', 'Their order history disappeared completely.', 'The app cannot load product photographs.'], 1, 'Pelanggan tidak bisa menukar poin loyalitas pada aplikasi versi 4.2.'],
      ['What caused the issue?', ['An expired security certificate', 'A caching mismatch following last night’s checkout update', 'A power outage at the data center', 'High traffic from an overseas advertisement'], 1, 'Insinyur backend melacak penyebabnya pada caching mismatch seusai pembaruan checkout semalam.'],
      ['What interim step does the woman recommend?', ['Canceling the weekend flash sale', 'Posting an assurance banner and offering a 10% promo code', 'Shutting down the customer care inbox', 'Refunding all orders from the past month'], 1, 'Ia menyarankan memasang banner penenang dan kode promo 10% selagi menunggu hotfix.'],
    ],
  },
  {
    title: 'Office Lease Expansion Negotiation',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Mr. Delgado, since our engineering headcount grew by twenty-five people this quarter, we’re running short of desk space on floor nine.' },
      { speaker: 'Man', role: 'male', text: 'Good timing—the legal firm occupying the east wing of floor ten just gave notice that they’re relocating in November.' },
      { speaker: 'Woman', role: 'female', text: 'Really? Would the landlord let us add that suite to our current lease without resetting our rent rate?' },
      { speaker: 'Man', role: 'male', text: 'I’ll speak with the property manager this afternoon and ask for a walkthrough on Monday so your facilities team can inspect the wiring and meeting rooms.' },
    ],
    questions: [
      ['Why does the woman need additional office space?', ['Her team grew by 25 engineers this quarter.', 'Floor nine is undergoing flood repairs.', 'The company is opening a retail storefront.', 'Their current lease expires tomorrow.'], 0, 'Jumlah insinyur bertambah 25 orang pada kuartal ini.'],
      ['Why will the east wing of floor ten become available?', ['The landlord is building an extra floor.', 'The legal firm currently there is moving out in November.', 'The marketing team moved to remote work.', 'The wing has been vacant for five years.'], 1, 'Firma hukum di sayap timur lantai 10 akan pindah pada bulan November.'],
      ['What does the man plan to arrange for Monday?', ['A company-wide moving day', 'A walkthrough for the facilities team to inspect the suite', 'An interview with the legal firm', 'A rent auction with neighboring tenants'], 1, 'Ia akan meminta kunjungan survei (walkthrough) hari Senin agar tim fasilitas memeriksa instalasi kabel dan ruang rapat.'],
    ],
  },
  {
    title: 'Factory Quality Control Inspection',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Sofia, we pulled five electric kettles from Batch 704 during random inspection, and two had slightly loose lid hinges.' },
      { speaker: 'Woman', role: 'female', text: 'Thanks for flagging that immediately. Let’s place a hold on the remaining four hundred units in Batch 704 before they reach packing.' },
      { speaker: 'Man', role: 'male', text: 'Should we check the torque settings on Assembly Line Three? That’s where the lid pins are fastened.' },
      { speaker: 'Woman', role: 'female', text: 'Definitely—have Maintenance recalibrate Line Three right now and run a 100% manual hinge check on Batch 704 so our shipment to Osaka isn’t compromised.' },
    ],
    questions: [
      ['What defect was discovered during random inspection?', ['Scratched stainless-steel handles', 'Slightly loose lid hinges on two kettles', 'Incorrect power plugs for Japan', 'Missing instruction booklets'], 1, 'Dua dari lima ketel sampel di Batch 704 memiliki engsel tutup yang agak longgar.'],
      ['What does Sofia order regarding the rest of Batch 704?', ['Ship them at a discounted price', 'Hold all 400 remaining units and perform a 100% manual hinge check', 'Discard the entire batch immediately', 'Send them back to the steel supplier'], 1, 'Ia menahan 400 unit tersisa sebelum pengepakan dan memerintahkan pemeriksaan engsel manual 100%.'],
      ['What will Maintenance inspect?', ['The warehouse forklift chargers', 'Torque settings on Assembly Line Three', 'The shipping dock temperature sensors', 'Packaging ink cartridges'], 1, 'Tim pemeliharaan diminta mengkalibrasi ulang pengaturan torsi di Lini Perakitan 3.'],
    ],
  },
  {
    title: 'Annual Employee Wellness Benefit',
    lines: [
      { speaker: 'Woman', role: 'female', text: 'Hi Victor, I noticed the new HR handbook mentions a $500 annual wellness stipend. Does that cover ergonomic desk equipment for my home office?' },
      { speaker: 'Man', role: 'male', text: 'It covers gym memberships, fitness classes, and mental health counseling, as well as standing-desk converters or ergonomic chairs—as long as you upload an itemized receipt.' },
      { speaker: 'Woman', role: 'female', text: 'Wonderful! Do unused funds roll over into next calendar year if I only spend three hundred dollars now?' },
      { speaker: 'Man', role: 'male', text: 'No, the stipend resets on January first, so be sure to submit all claims through BenefitsHub by December fifteenth.' },
    ],
    questions: [
      ['What is the woman asking about?', ['Dental insurance coverage for dependents', 'Whether the $500 wellness stipend covers home-office ergonomic gear', 'How to request unpaid sabbatical leave', 'When annual performance bonuses are paid'], 1, 'Ia menanyakan apakah tunjangan kebugaran $500 mencakup perlengkapan ergonomis kantor rumah.'],
      ['What documentation is required to claim the stipend?', ['A doctor’s prescription', 'An itemized purchase receipt uploaded to BenefitsHub', 'A signed letter from a gym trainer', 'A photo of the home office desk'], 1, 'Karyawan wajib mengunggah kuitansi terperinci ("itemized receipt").'],
      ['What is the deadline to submit claims for the current year?', ['November first', 'December fifteenth', 'December thirty-first', 'January fifteenth'], 1, 'Semua klaim harus diajukan melalui BenefitsHub paling lambat 15 Desember.'],
    ],
  },
  {
    title: 'Bookstore Author Signing Setup',
    lines: [
      { speaker: 'Man', role: 'male', text: 'Claire, we’ve already sold one hundred and forty tickets for Chef Navarro’s cookbook signing tonight—that’s forty more than our café seating holds.' },
      { speaker: 'Woman', role: 'female', text: 'That’s fantastic news! Let’s clear the center display tables from the travel section and set up fifty folding chairs with an extra speaker.' },
      { speaker: 'Man', role: 'male', text: 'Smart move. Also, did the bakery drop off the bite-sized tasting samples from page thirty of his book?' },
      { speaker: 'Woman', role: 'female', text: 'They’re chilling in the back refrigerator right now. Could you print directional signs for the signing queue so shoppers don’t block the main cash registers?' },
    ],
    questions: [
      ['What challenge does the bookstore face for tonight’s event?', ['Chef Navarro’s flight was canceled.', 'Ticket sales exceeded the café’s regular seating capacity.', 'The cookbooks did not arrive from the publisher.', 'The main cash registers stopped working.'], 1, 'Tiket terjual 140 lembar, melebihi kapasitas kafe sebanyak 40 orang.'],
      ['How will the staff accommodate the extra attendees?', ['By moving the event to a nearby hotel', 'By clearing travel-section tables and adding folding chairs', 'By splitting the signing into two separate days', 'By turning away the last forty ticket holders'], 1, 'Mereka akan memindahkan meja pajang bagian perjalanan dan menata 50 kursi lipat.'],
      ['What does Claire ask the man to do?', ['Pick up samples from the bakery', 'Print directional signs for the signing queue', 'Test Chef Navarro’s wireless microphone', 'Restock the travel-guide shelves'], 1, 'Claire memintanya mencetak papan penunjuk arah antrean agar tidak menghalangi kasir utama.'],
    ],
  },
];

export const TOEIC_PART4_EXTRA = [
  {
    title: 'Train Onboard Service Announcement',
    lines: [
      { speaker: 'Conductor', role: 'male', text: 'Good afternoon passengers aboard Express Train 204 bound for Kyoto and Osaka. We will be making a brief unscheduled signal stop outside Nagoya for approximately seven minutes while track crews clear a routine switch check ahead. Our dining car in Car Four remains open for hot beverages and bento boxes, and complimentary Wi-Fi vouchers are available from attendants in every carriage. We expect to recover most of this delay along the high-speed corridor and arrive in Kyoto only three minutes behind schedule.' },
    ],
    questions: [
      ['Why is Express Train 204 making a brief stop outside Nagoya?', ['To board additional commuters', 'Because track crews are finishing a routine switch inspection', 'Due to severe coastal winds', 'To restock the dining car'], 1, 'Kru jalur sedang menyelesaikan pemeriksaan wesel rutin ("routine switch check").'],
      ['Where can passengers buy hot beverages and bento boxes?', ['In Car One', 'In Car Four', 'At Nagoya platform kiosk only', 'From the conductor’s cabin'], 1, 'Kereta makan tersedia di Gerbong 4 ("Car Four").'],
      ['How late is the train expected to arrive in Kyoto?', ['About thirty minutes late', 'Exactly seven minutes late', 'Only three minutes behind schedule', 'Five minutes ahead of schedule'], 2, 'Kondektur memperkirakan keterlambatan di Kyoto hanya tersisa 3 menit.'],
    ],
  },
  {
    title: 'Employee Orientation Welcome Speech',
    lines: [
      { speaker: 'HR Lead', role: 'female', text: 'Welcome to Horizon Renewable Energy’s spring orientation! Over the next two days, you’ll complete IT security setup, meet your team mentors, and tour our turbine simulation lab. Before we break for coffee at ten-thirty, please stop by the registration table in the lobby to pick up your permanent photo ID badge and sign your parking or transit-subsidy election form. Lunch today is catered in the sunlit courtyard on the ground floor—just show your temporary lanyard at the buffet counter.' },
    ],
    questions: [
      ['Who is the intended audience of this talk?', ['Visiting university students', 'Newly hired employees at Horizon Renewable Energy', 'External safety auditors', 'Retiring turbine engineers'], 1, 'Sambutan orientasi karyawan baru ("spring orientation") lengkap dengan mentor tim dan ID permanen.'],
      ['What are listeners asked to do before the 10:30 coffee break?', ['Complete an online engineering exam', 'Pick up their permanent ID badge and sign a commute-benefit form in the lobby', 'Tour the turbine simulation lab', 'Reserve a seat in the courtyard'], 1, 'Peserta diminta mengambil kartu ID permanen dan menandatangani formulir subsidi parkir/transportasi di lobi.'],
      ['What do attendees need to present at the ground-floor lunch buffet?', ['Their payroll direct-deposit slip', 'Their temporary lanyard', 'A printed email invitation', 'Their driver’s license'], 1, 'Cukup menunjukkan tali tanda pengenal sementara ("temporary lanyard") di meja prasmanan.'],
    ],
  },
  {
    title: 'Recorded Store Hours & Customer Service Menu',
    lines: [
      { speaker: 'Voice System', role: 'female', text: 'Thank you for calling Crestline Outdoor Gear, your destination for hiking, camping, and cycling equipment. Our flagship store on Riverwalk Boulevard is open Monday through Saturday from nine a.m. to eight p.m., and Sundays from ten a.m. to six p.m. Please note that our bicycle repair workshop closes one hour earlier than the main retail floor every evening. To check the status of a repair ticket, press one. To reserve rental tents or kayaks for the weekend, press two. For group outfitting or corporate orders, press three.' },
    ],
    questions: [
      ['What time does the bicycle repair workshop close on weekdays?', ['6:00 p.m.', '7:00 p.m.', '8:00 p.m.', '9:00 p.m.'], 1, 'Toko tutup pukul 20.00 Senin–Sabtu, dan bengkel sepeda tutup 1 jam lebih awal → pukul 19.00 (7:00 p.m.).'],
      ['Which keypad option should a caller press to reserve rental kayaks?', ['Press one', 'Press two', 'Press three', 'Stay on the line'], 1, 'Untuk reservasi tenda atau kayak sewaan, tekan angka 2 ("press two").'],
      ['What business is Crestline Outdoor Gear?', ['A downtown travel agency', 'A retailer and service center for outdoor recreation gear', 'A municipal park reservation office', 'A commercial bicycle manufacturer'], 1, 'Toko perlengkapan mendaki, berkemah, bersepeda, sekaligus layanan bengkel dan sewa.'],
    ],
  },
  {
    title: 'Podcast Segment on Urban Micro-Warehouses',
    lines: [
      { speaker: 'Host', role: 'male', text: 'Welcome back to Supply Chain Weekly. Today we’re examining why major grocery chains are converting vacant downtown parking garages into automated micro-fulfillment centers. Traditionally, online orders were picked at massive warehouses forty kilometers outside city limits, driving up fuel bills and delaying same-day delivery. By placing compact robotic shelving units directly inside dense neighborhoods, retailers can assemble a thirty-item grocery basket in under six minutes and dispatch electric cargo bikes within a two-kilometer radius—cutting last-mile delivery costs by nearly thirty percent.' },
    ],
    questions: [
      ['What urban spaces are grocery retailers repurposing according to the podcast?', ['Historic train depots', 'Vacant downtown parking garages', 'Public school gymnasiums', 'Suburban shopping malls'], 1, 'Jaringan supermarket mengubah garasi parkir kosong di pusat kota menjadi pusat pemenuhan mikro otomatis.'],
      ['How quickly can robotic shelving units assemble a 30-item order?', ['In under six minutes', 'In thirty minutes', 'In forty minutes', 'Within two hours'], 0, 'Rak robotik mampu menyiapkan keranjang 30 barang dalam waktu kurang dari 6 menit.'],
      ['What financial advantage is cited for using micro-fulfillment centers and electric cargo bikes?', ['Zero warehouse electricity bills', 'Nearly a 30% reduction in last-mile delivery costs', 'Double the price per grocery item', 'Elimination of all refrigeration equipment'], 1, 'Biaya pengiriman tahap akhir ("last-mile delivery costs") turun hampir 30%.'],
    ],
  },
  {
    title: 'Conference Closing Remarks & Certificate Instructions',
    lines: [
      { speaker: 'Chair', role: 'female', text: 'On behalf of the Asia-Pacific FinTech Forum committee, thank you for three inspiring days of keynote talks and breakout workshops. Before you head to the airport, please remember to complete the brief post-event feedback survey using the link emailed to your registration address; doing so automatically unlocks your downloadable Continuing Education certificate and access to all recorded panel videos for the next six months. Finally, our early-bird registration window for next year’s summit in Bangkok opens Monday morning with a twenty-five-percent alumni discount.' },
    ],
    questions: [
      ['What must attendees do to download their Continuing Education certificate?', ['Visit the hotel concierge desk', 'Submit the post-event feedback survey via the emailed link', 'Pay an additional certificate processing fee', 'Register for next year’s Bangkok summit first'], 1, 'Mengisi survei umpan balik otomatis membuka akses sertifikat dan rekaman video panel.'],
      ['How long will recorded panel videos remain accessible?', ['Thirty days', 'Three months', 'Six months', 'Indefinitely'], 2, 'Rekaman video panel dapat diakses selama 6 bulan ("next six months").'],
      ['Where will next year’s FinTech Forum take place?', ['Singapore', 'Tokyo', 'Bangkok', 'Jakarta'], 2, 'Konferensi tahun depan akan berlangsung di Bangkok ("next year’s summit in Bangkok").'],
    ],
  },
];

export const TOEIC_PART7_EXTRA = [
  {
    title: 'Text Message Chain: Pop-Up Bakery Inventory Coordination',
    subtitle: 'Instant Messaging Thread',
    paragraphs: [
      '09:12 a.m. — Nadia (Pop-Up Stall Lead): Morning everyone! Foot traffic at the Civic Plaza farmers’ market is way busier than last Saturday. We’ve already sold 65 of our 80 sourdough loaves and almost all cardamom buns.',
      '09:15 a.m. — Bram (Central Kitchen): Wow! Good thing we baked an extra tray of 30 cardamom buns and 25 country sourdough loaves just in case. They’re cooling right now and will be packed by 9:40.',
      '09:17 a.m. — Nadia: Lifesaver! Could you also throw in two extra rolls of thermal receipt paper? Our card reader is showing the red stripe.',
      '09:19 a.m. — Tariq (Delivery Driver): I’m loading the van at the kitchen now. I’ll grab the receipt paper from the office shelf and leave at 9:45. Expect me at the north loading zone around 10:05.',
      '09:21 a.m. — Nadia: Perfect, I’ll send Jonah out with the collapsible cart at 10:00 sharp so you don’t have to hunt for parking.',
    ],
    questions: [
      ['Why did Nadia message her colleagues at 9:12 a.m.?', ['The farmers’ market was canceled due to rain.', 'Sales are unusually brisk and key baked goods are almost sold out.', 'The card reader lost internet connectivity.', 'Jonah called in sick for his morning shift.'], 1, 'Arus pengunjung sangat ramai sehingga 65 dari 80 roti sourdough dan hampir semua cardamom buns sudah terjual.'],
      ['What extra non-food item does Nadia request?', ['A collapsible cart', 'Two rolls of thermal receipt paper', 'Extra paper coffee cups', 'A spare battery pack'], 1, 'Ia meminta tambahan dua gulung kertas struk termal karena mesin kartu sudah menunjukkan garis merah.'],
      ['At 9:17 a.m., what does Nadia mean when she writes "Lifesaver!"?', ['She is thanking Bram for having extra pastries ready to restock the stall.', 'She wants Bram to bring a first-aid kit to the plaza.', 'She is canceling the rest of the morning delivery.', 'She found more loaves hidden under the counter.'], 0, 'Nadia mengekspresikan kelegaan besar karena dapur pusat sudah memanggang stok cadangan.'],
      ['Where will Jonah meet Tariq around 10:00 a.m.?', ['At the central kitchen loading dock', 'Inside the bakery office', 'At the north loading zone of Civic Plaza', 'Near the south subway exit'], 2, 'Tariq menyebut tiba di north loading zone sekitar 10.05 dan Nadia mengirim Jonah dengan troli lipat pukul 10.00.'],
    ],
  },
  {
    title: 'Job Posting: Senior UX Researcher — Kestrel Health Systems',
    subtitle: 'Careers Listing',
    paragraphs: [
      'KESTREL HEALTH SYSTEMS | POSITION: SENIOR UX RESEARCHER (HYBRID — MELBOURNE OR REMOTE WITHIN AUSTRALIA)',
      'About the Role: Kestrel develops clinician-facing electronic medical record (EMR) tablets used in 160 regional hospitals. We seek an experienced UX Researcher to lead observational hospital shadowing, usability testing, and longitudinal workflow interviews with emergency-room nurses and pharmacists.',
      'Key Requirements:\n• Minimum 4 years conducting mixed-methods UX research in enterprise SaaS, healthcare, or regulated industries.\n• Demonstrated proficiency synthesizing qualitative transcripts and quantitative task-completion metrics into clear product roadmaps.\n• Ability to travel domestically up to 20% of the time for on-site clinic visits (all expenses covered).\n• Master’s degree in Human-Computer Interaction or Cognitive Psychology preferred, though equivalent industry portfolio will be weighted equally.',
      'Compensation & Process: AUD 135,000–155,000 + 11.5% superannuation + AUD 2,500 annual learning grant. Submit a résumé and two redacted case studies via kestrelhealth.com.au/careers by August 18. Applications without case studies cannot advance to panel review.',
    ],
    questions: [
      ['Who are the primary end users of Kestrel Health Systems’ tablet software?', ['Retail pharmacy shoppers', 'Hospital clinicians such as emergency nurses and pharmacists', 'Insurance billing auditors', 'Fitness center trainers'], 1, 'Perangkat lunak ditujukan bagi tenaga klinis rumah sakit termasuk perawat UGD dan apoteker.'],
      ['What is stated about holding a Master’s degree?', ['It is strictly mandatory for every applicant.', 'An equivalent industry portfolio is given equal consideration.', 'Only candidates from Melbourne universities qualify.', 'It increases the annual learning grant automatically.'], 1, 'Gelar Master disukai, namun portofolio industri setara dinilai sama bobotnya ("weighted equally").'],
      ['What could disqualify an application from reaching panel review?', ['Requesting remote work outside Melbourne', 'Failing to include two redacted case studies', 'Having only five years of enterprise SaaS experience', 'Being willing to travel 20% domestically'], 1, 'Lamaran tanpa dua studi kasus tidak dapat melaju ke tahap tinjauan panel.'],
      ['How much annual professional-development funding is offered?', ['AUD 1,150', 'AUD 2,500', 'AUD 13,500', 'AUD 20,000'], 1, 'Tercantum tunjangan belajar tahunan sebesar AUD 2,500 ("annual learning grant").'],
    ],
  },
  {
    title: 'Web FAQ: GreenGrid Home Solar Battery Rebate',
    subtitle: 'Municipal Utility Portal',
    paragraphs: [
      'FREQUENTLY ASKED QUESTIONS — GREENGRID RESIDENTIAL BATTERY REBATE',
      'Q1: Who is eligible? Homeowners with an active GreenGrid electricity account and an existing rooftop solar array rated at 3 kW or larger may claim up to $1,800 toward the installation of an approved lithium-iron-phosphate (LFP) home battery (minimum 8 kWh capacity).',
      'Q2: Can I install the battery myself to save on labor costs? No. To qualify for the rebate and municipal fire-safety sign-off, all equipment must be installed by a GreenGrid-accredited electrician listed on our online directory.',
      'Q3: How is the rebate paid? Accredited installers deduct the rebate directly from your final invoice as a point-of-sale discount—homeowners do not need to wait months for a mailed check. Installers then claim reimbursement from GreenGrid within 14 days of commissioning.',
      'Q4: Does joining the Virtual Power Plant (VPP) program affect my warranty? Participating in the optional VPP lets GreenGrid draw up to 15% of stored battery energy during summer grid emergencies in exchange for a $25 monthly bill credit, and all approved LFP manufacturers honor full 10-year warranties for VPP members.',
    ],
    questions: [
      ['What is a prerequisite for claiming the $1,800 battery rebate?', ['Enrolling in the mandatory VPP program', 'Already having a rooftop solar array of at least 3 kW and a GreenGrid account', 'Installing the battery personally without hiring an electrician', 'Purchasing a battery smaller than 8 kWh'], 1, 'Pemilik rumah harus punya akun GreenGrid aktif dan panel surya atap minimal 3 kW.'],
      ['How do homeowners receive the financial rebate?', ['As an upfront discount deducted directly on the installer’s invoice', 'As a paper check mailed ninety days after installation', 'As a federal tax credit next April', 'As free solar panels delivered next summer'], 0, 'Insentif langsung dipotong dari faktur akhir oleh pemasang terakreditasi ("point-of-sale discount").'],
      ['What incentive is provided to residents who opt into the Virtual Power Plant (VPP)?', ['An extra 5 years of warranty coverage', 'A $25 credit applied to their monthly electricity bill', 'Free replacement of rooftop solar panels', 'Waived municipal property taxes'], 1, 'Peserta VPP menerima potongan tagihan listrik sebesar $25 per bulan.'],
      ['Why is self-installation ineligible for the rebate?', ['LFP batteries cannot be purchased by consumers.', 'Municipal fire-safety approval and rebate rules require a GreenGrid-accredited electrician.', 'Self-installed batteries void the rooftop solar array.', 'GreenGrid only rebates commercial warehouses.'], 1, 'Demi persetujuan keselamatan kebakaran kota dan syarat rabat, pemasangan wajib oleh teknisi terakreditasi GreenGrid.'],
    ],
  },
  {
    title: 'Memo & Schedule: Quarterly Retail Store Inventory Audit',
    subtitle: 'Operations Directive',
    paragraphs: [
      'MEMORANDUM — TO: All District Store Managers | FROM: Elaine Brooks, VP of Retail Operations | SUBJECT: Q2 Physical Inventory Audit',
      'To maintain inventory accuracy above 99%, all twelve regional outlets will conduct after-hours barcode stock counts between May 12 and May 15. Stores will close to the public one hour early at 7:00 p.m. on their assigned audit evening; signage announcing the temporary early closure must be posted at entrances at least 48 hours beforehand.',
      'ASSIGNED AUDIT DATES:\n• Monday, May 12: Downtown Flagship, Harbor Mall, Westside Crossing\n• Tuesday, May 13: Northgate Plaza, Riverbend Outlet, Airport Concourse\n• Wednesday, May 14: Oak Park Center, Lakeside Promenade, Tech District\n• Thursday, May 15: Southview Commons, University Square, Old Town',
      'All seasonal markdown tags and pending online return parcels must be processed into the POS system before 6:30 p.m. on audit day. External auditors from ClearCount LLC will arrive at 7:15 p.m. and must be escorted by at least two salaried store supervisors until final reconciliation is signed off (estimated 11:30 p.m.).',
    ],
    questions: [
      ['What must store managers do at least two days before their audit evening?', ['Submit all overtime payroll forms', 'Post entrance signs informing shoppers of the 7:00 p.m. early closing', 'Ship pending online returns back to headquarters', 'Close the store for the entire day'], 1, 'Pengumuman tutup lebih awal pukul 19.00 harus dipasang di pintu masuk minimal 48 jam sebelumnya.'],
      ['On which evening will the Lakeside Promenade store undergo its inventory audit?', ['Monday, May 12', 'Tuesday, May 13', 'Wednesday, May 14', 'Thursday, May 15'], 2, 'Jadwal mencantumkan Lakeside Promenade pada Rabu, 14 Mei.'],
      ['What task must be finished by 6:30 p.m. on audit day?', ['Signing off the final reconciliation report', 'Entering all markdown tags and pending online returns into the POS system', 'Escorting ClearCount auditors out of the building', 'Restocking the front display windows'], 1, 'Label diskon musiman dan paket retur online tertunda wajib diinput ke POS sebelum 18.30.'],
      ['Who will conduct the physical barcode stock count?', ['Part-time cashiers working alone', 'External auditors from ClearCount LLC accompanied by two store supervisors', 'Regional delivery drivers', 'Corporate marketing interns'], 1, 'Auditor eksternal dari ClearCount LLC hadir pukul 19.15 dan didampingi minimal dua supervisor toko bergaji tetap.'],
    ],
  },
  {
    title: 'Double Passage: Hotel Guest Review & General Manager Response',
    subtitle: 'Hospitality Feedback Set',
    paragraphs: [
      'DOCUMENT 1 — VERIFIED GUEST REVIEW (STAY: OCTOBER 4–7) | THE CEDARBROOK HOTEL, PORTLAND\nRating: 4 out of 5 Stars — Reviewed by Martin K.\n"I stayed three nights in a Deluxe River View room while attending an architecture conference at the nearby convention center. Location-wise, you can’t beat it—the streetcar stops half a block away and the lobby espresso bar opens at 6:00 a.m. My room was spotless and the soundproofing against downtown traffic was superb. My only frustration was the fitness studio on floor three: two of the four treadmills had out-of-order signs throughout my entire stay, creating a long morning wait. Also, breakfast service on Sunday morning felt noticeably understaffed compared to Friday and Saturday."',
      'DOCUMENT 2 — MANAGEMENT RESPONSE (POSTED OCTOBER 10)\nDear Martin,\nThank you for choosing The Cedarbrook Hotel during your Portland conference and for sharing such thoughtful feedback. We’re delighted you enjoyed the river views, quiet room acoustics, and early espresso bar. Regarding the third-floor fitness studio, replacement motor belts for both treadmills were held up by our equipment distributor and were finally installed yesterday, October 9—all four machines are now fully operational. We also recognized the heavier Sunday checkout brunch rush and have added two dedicated weekend floor servers starting this week. Should your work bring you back to Portland, please email me directly at gm@cedarbrookpdx.com so I can arrange a complimentary room upgrade and breakfast voucher.\nWarm regards, Sandra Ortiz, General Manager',
    ],
    questions: [
      ['Why was Martin staying in Portland?', ['For a family reunion', 'To attend an architecture conference', 'To inspect fitness equipment distributors', 'To open an espresso bar'], 1, 'Ia menginap tiga malam untuk menghadiri konferensi arsitektur di convention center terdekat.'],
      ['What aspect of the hotel did Martin praise?', ['The Sunday brunch staffing speed', 'The room cleanliness, quiet soundproofing, and convenient transit location', 'The newly renovated swimming pool', 'All four treadmills working smoothly'], 1, 'Ia memuji lokasi dekat trem, kebersihan kamar, kedap suara yang luar biasa, dan espresso bar pukul 06.00.'],
      ['When were the broken treadmills finally repaired?', ['October 4', 'October 7', 'October 9', 'October 10'], 2, 'Tanggapan tertanggal 10 Oktober menyatakan perbaikan selesai kemarin, 9 Oktober ("installed yesterday, October 9").'],
      ['How has the hotel addressed the Sunday breakfast complaint?', ['By closing the restaurant on Sundays', 'By switching to a self-service vending machine', 'By hiring two additional dedicated weekend servers', 'By moving breakfast to the third floor'], 2, 'Manajemen menambah dua pramusaji khusus akhir pekan mulai minggu tersebut.'],
      ['What does Sandra Ortiz invite Martin to do on his next trip?', ['Leave a five-star rating online first', 'Email her directly for a complimentary room upgrade and breakfast voucher', 'Book through a conference travel agent', 'Bring his own running gear'], 1, 'Ia meminta Martin mengirim email langsung ke gm@cedarbrookpdx.com untuk upgrade kamar dan voucher sarapan gratis.'],
    ],
  },
  {
    title: 'Customer Letter: Commercial Fleet EV Leasing Proposal',
    subtitle: 'B2B Sales Proposal',
    paragraphs: [
      'VOLTDRIVE COMMERCIAL FLEETS — PROPOSAL #VD-912 | PREPARED FOR: METRO FLORAL DISTRIBUTORS',
      'Dear Mr. Tan, Following our fleet audit of your fourteen refrigerated delivery vans operating across Greater Singapore, VoltDrive proposes a phased 36-month lease transition to our E-Cargo Chill 400 electric vans.',
      'PHASED ROLLOUT & ECONOMICS:\n• Phase 1 (Months 1–6): Replace your 6 oldest diesel vans (average mileage > 180,000 km). Estimated monthly lease: S$1,480 per van including preventative maintenance, tire rotation, and 24/7 roadside battery swap.\n• Phase 2 (Months 7–12): Replace remaining 8 vans once two 60 kW DC fast chargers are commissioned at your Jurong depot (VoltDrive subsidizes 50% of charger hardware installation on leases of 10+ vehicles).\n• Projected Operating Savings: Switching all 14 vans reduces annual fuel and engine-maintenance outlays by approximately S$54,000 while qualifying Metro Floral for the Municipal Green Fleet Road-Tax Rebate.',
      'To lock in 2026 chassis production slots for Q3 delivery, please sign the enclosed Letter of Intent by June 15. A refundable S$3,000 reservation deposit applies toward your first month’s lease invoice.',
    ],
    questions: [
      ['How many delivery vans does Metro Floral Distributors currently operate?', ['Six', 'Eight', 'Ten', 'Fourteen'], 3, 'Audit armada mencakup 14 van pengiriman berpendingin ("fourteen refrigerated delivery vans").'],
      ['Why does Metro Floral qualify for VoltDrive’s 50% charger installation subsidy?', ['Because it is leasing ten or more vehicles', 'Because it pays cash for all vans upfront', 'Because its depot is located outside Singapore', 'Because its diesel vans have under 50,000 km'], 0, 'Subsidi 50% pemasangan charger berlaku untuk kontrak sewa 10 kendaraan atau lebih ("leases of 10+ vehicles").'],
      ['Which expense is included in the S$1,480 monthly lease rate?', ['Depot electricity bills', 'Preventative maintenance, tire rotation, and 24/7 roadside battery swap', 'Driver salaries and uniforms', 'Municipal parking fines'], 1, 'Biaya sewa mencakup perawatan berkala, rotasi ban, dan tukar baterai darurat 24/7.'],
      ['What happens to the S$3,000 reservation deposit once the lease begins?', ['It is forfeited as an administrative charge.', 'It is applied toward the first month’s lease invoice.', 'It pays for the Jurong depot chargers in full.', 'It is held until month 36 with no interest.'], 1, 'Deposit reservasi yang dapat dikembalikan itu diperhitungkan untuk faktur sewa bulan pertama.'],
    ],
  },
  {
    title: 'Press Release: Pacific Airways Launches Direct Surabaya–Tokyo Route',
    subtitle: 'Aviation Business Release',
    paragraphs: [
      'SURABAYA — Pacific Airways announced today that it will inaugurate four-times-weekly nonstop flights linking Juanda International Airport (SUB) and Tokyo Haneda Airport (HND) beginning December 2. Operated aboard next-generation Airbus A350-900 aircraft featuring 32 lie-flat Business suites and 268 Economy seats, the new corridor cuts total door-to-door travel time between East Java and central Tokyo by nearly four hours compared with one-stop itineraries.',
      'Flights depart Surabaya on Mondays, Wednesdays, Fridays, and Sundays at 22:40 local time, arriving at Tokyo Haneda at 07:55 the next morning—timed specifically for business travelers connecting to morning meetings or domestic Shinkansen transfers. Return flights leave Haneda at 10:15 and touch down in Surabaya at 16:05.',
      'In addition to passenger service, the A350 belly hold provides 18 metric tons of temperature-controlled cargo capacity per flight, creating a vital overnight export lane for East Java’s specialty coffee, fresh seafood, and precision electronics components. Introductory round-trip Economy fares starting at IDR 7.4 million are open for booking through October 31.',
    ],
    questions: [
      ['How frequently will Pacific Airways fly nonstop between Surabaya and Tokyo Haneda?', ['Daily', 'Four times per week', 'Twice per week', 'Only on weekends'], 1, 'Rute baru beroperasi empat kali seminggu (Senin, Rabu, Jumat, Minggu).'],
      ['Why is the 07:55 a.m. arrival time at Tokyo Haneda highlighted?', ['It avoids night landing curfews in Surabaya.', 'It aligns conveniently with morning business meetings and domestic rail connections.', 'It allows passengers to claim free hotel nights.', 'It reduces airplane fuel consumption by half.'], 1, 'Jadwal tiba 07.55 dirancang agar pebisnis langsung mengejar rapat pagi atau koneksi Shinkansen.'],
      ['What commercial sectors in East Java are expected to benefit from the aircraft’s cargo capacity?', ['Timber and coal mining', 'Specialty coffee, fresh seafood, and precision electronics', 'Automotive steel stamping', 'Cotton textile mills'], 1, 'Ruang kargo berpendingin 18 ton melayani ekspor kopi spesialti, hasil laut segar, dan komponen elektronik presisi.'],
      ['When does the introductory round-trip fare promotion expire?', ['October 31', 'November 15', 'December 2', 'January 1'], 0, 'Tarif perkenalan Rp7,4 juta pulang-pergi dapat dipesan hingga 31 Oktober.'],
    ],
  },
];
