import type { Messages } from "./messages.ts";

/** Indonesian. Prepared in advance; not yet reviewed by native readers. */
export const id: Messages = {
  appTitle: "Panduan Bencana Yokohama",
  tagline: "Peta uji coba untuk mengenal skenario bencana di Yokohama sejak keadaan normal",
  languageLabel: "Bahasa / Language",
  notice:
    "Untuk belajar pada keadaan normal. Ini tidak menggantikan peringatan atau informasi evakuasi. Dalam keadaan darurat, periksa informasi dari pemerintah daerah.",
  officialPortal: "Portal informasi bencana Kota Yokohama",
  hazardPortal: "Portal peta bahaya (pemerintah Jepang)",
  dataUnavailableBanner:
    "Pemeriksaan data gagal, sehingga tampilan skenario banjir dan pengecekan dihentikan. Silakan lihat situs resmi.",
  topologyWarning:
    "Dari {total} wilayah dalam data asli, {invalid} memiliki bentuk yang bermasalah, misalnya garis tepi yang memotong dirinya sendiri, sehingga cakupannya tidak dapat dipastikan. {excluded} wilayah yang masuk ke peta ini tidak diberi warna, tetapi ditandai dengan arsiran abu-abu dan kotak garis putus-putus (kotak yang bertumpuk digabung menjadi satu). Hasil tidak diberikan di dalam atau di dekat kotak itu. Tidak adanya warna tidak berarti tempat itu tidak akan tergenang.",

  noticeShort: "Untuk belajar pada keadaan normal. Ini bukan peringatan.",
  safetyNote:
    "Hanya skenario banjir Sungai Katabira. Tidak mencakup tsunami dan gelombang badai, serta bukan peringatan atau prakiraan saat ini. Tempat tanpa warna juga bisa berbahaya.",
  unofficial: "Versi uji coba untuk belajar, bukan aplikasi resmi pemerintah Jepang atau kota.",
  translationNote:
    "Teks dan terjemahan disiapkan sebelumnya dan belum diperiksa oleh pembaca setiap bahasa.",
  creditLabel: "Sumber",
  mapHeading: "Peta skenario banjir Yokohama",
  layerLabel: "Tampilan peta",
  layerOff: "Peta biasa",
  layerOn: "Skenario banjir",
  floodShown: "Skenario banjir (skala maksimum yang diasumsikan)",
  floodHidden: "Lapisan banjir disembunyikan. Ini tidak berarti tidak ada bahaya",
  mapHintShort: "Ketuk peta untuk mengecek titik itu.",
  cardDetails: "Selengkapnya",
  moreTitle: "Titik yang dicek dan informasi yang tidak tercakup",
  brief_inside: "Kedalaman pada banjir skala maksimum yang diasumsikan.",
  brief_boundary_uncertain: "Kurang dari {margin} m dari batas wilayah atau batas kedalaman.",
  brief_coverage_unknown: "Ini tidak berarti tempat itu tidak akan tergenang.",
  brief_data_unavailable: "Pemeriksaan gagal, jadi pengecekan tidak dilakukan.",
  brief_quarantined:
    "Berada di dalam atau tepat di samping bagian yang bentuk data aslinya bermasalah (abu-abu). Ini tidak berarti tempat itu tidak akan tergenang.",
  brief_not_loaded: "Versi uji coba ini tidak mengecek bencana ini.",

  openFlatMap: "Cek titik di peta rinci",
  openMiniature: "Kembali ke peta ilustrasi",
  homeView: "Kembali ke tampilan awal",
  miniatureShown: "Skenario banjir maksimum (posisi hanya perkiraan)",
  miniatureNote:
    "Gambar perkiraan yang ditumpangkan pada peta ilustrasi Small Yokohama yang sudah ada. Ini bukan peta resmi dan posisinya bisa bergeser.",
  miniatureLabel:
    "Peta ilustrasi yang dilihat miring dari atas, dari Stasiun Yokohama melalui Minato Mirai sampai Yamate, dengan skenario banjir Sungai Katabira di atasnya",
  mapGestures: "Seret untuk menggeser. Perbesar atau perkecil dengan roda mouse atau dua jari.",
  miniatureHint:
    "Seret gambar untuk menggeser. Perbesar dengan roda mouse, dua jari, klik dua kali, atau tombol. Tombol panah, +, −, dan 0 (tampilan awal) juga bisa dipakai. Titik tidak dapat dicek pada gambar ini.",
  miniatureTitle: "Peta ilustrasi dengan perkiraan skenario banjir",
  miniatureGuide:
    "Wilayah resmi ditumpangkan pada gambar miring dengan menganggap semua tanah setinggi 0 m, jadi tinggi rendahnya tanah tidak tercermin. Gedung tinggi menjulang ke atas dalam gambar, sehingga warna pada dinding atau atap tidak menunjukkan seberapa dalam atau sampai lantai berapa gedung itu tergenang. Warna dibuat tembus pandang agar kota tetap terlihat, jadi sedikit berbeda dari legenda. Di luar gambar juga ada wilayah skenario.",
  miniatureImageFailed:
    "Peta ilustrasi tidak dapat dimuat, jadi tidak ditampilkan. Buka peta rinci dengan tombol di bawah atau lihat situs resmi.",
  role_miniature: "Peta ilustrasi (materi yang sudah ada)",
  miniatureSource:
    "Gambar Small Yokohama yang dahulu diterbitkan oleh pemilik aplikasi ini dipakai apa adanya. Yang dibuat untuk aplikasi ini adalah lapisan bencana dan penjelasan di atasnya.",
  miniatureLicense: "Teks lengkap lisensi MIT",

  mapHazardLabel: "Bencana yang ditampilkan di peta",
  mapHazard_flood: "Banjir",
  "mapHazard_storm-surge": "Gelombang badai",
  mapHazard_tsunami: "Tsunami",
  mapHazard_landslide: "Tanah longsor",
  extraTitle: "Peta ilustrasi dengan perkiraan data resmi: {hazard}",
  extraLabel:
    "Peta ilustrasi yang dilihat miring dari atas, dari Stasiun Yokohama melalui Minato Mirai sampai Yamate, dengan wilayah dari data resmi di atasnya: {hazard}",
  "safetyNote_storm-surge":
    "Hanya skenario gelombang badai (naiknya air laut karena badai). Bukan peringatan atau prakiraan saat ini. Posisinya hanya perkiraan karena perbedaan sistem geodetik tidak dikoreksi. Tempat tanpa warna juga bisa berbahaya.",
  safetyNote_tsunami:
    "Hanya skenario tsunami. Bukan peringatan atau prakiraan saat ini. Tsunami yang sebenarnya bisa lebih besar. Tempat tanpa warna juga bisa berbahaya.",
  safetyNote_landslide:
    "Gambar acuan wilayah tanah longsor (Juni 2025). Bukan peringatan atau prakiraan saat ini, dan tidak dapat dijadikan dasar untuk jual beli properti atau permohonan. Tempat tanpa warna juga bisa berbahaya.",
  "layerOn_storm-surge": "Skenario gelombang badai",
  layerOn_tsunami: "Skenario tsunami",
  layerOn_landslide: "Wilayah waspada",
  "shown_storm-surge": "Skenario gelombang badai maksimum (posisi hanya perkiraan)",
  shown_tsunami: "Skenario genangan tsunami (posisi hanya perkiraan)",
  shown_landslide: "Wilayah waspada tanah longsor (posisi hanya perkiraan)",
  "hidden_storm-surge":
    "Lapisan gelombang badai disembunyikan. Ini tidak berarti tidak ada bahaya",
  hidden_tsunami: "Lapisan tsunami disembunyikan. Ini tidak berarti tidak ada bahaya",
  hidden_landslide: "Lapisan tanah longsor disembunyikan. Ini tidak berarti tidak ada bahaya",
  "limits_storm-surge":
    "Skenario ini menggabungkan kedalaman genangan terbesar di setiap tempat (Februari 2024), bukan gambaran satu kejadian gelombang badai. Data aslinya memakai sistem geodetik lama JGD2000 dan ditumpangkan tanpa konversi, jadi posisinya hanya perkiraan dan besar pergeserannya belum diukur. Tempat dengan kedalaman kurang dari 0,01 m dan tempat tanpa data tidak digambar.",
  limits_tsunami:
    "Ini skenario tahun fiskal 2020. Dalam data aslinya, {count} wilayah memiliki bentuk yang bermasalah. Wilayah itu tidak diberi warna kedalaman, tetapi ditandai dengan arsiran abu-abu dan kotak garis putus-putus. Keadaan di dalam kotak tidak dapat dipastikan. Tsunami yang sebenarnya bisa lebih besar daripada skenario ini.",
  limits_landslide:
    "Gambar acuan ini menunjukkan perkiraan posisi wilayah per Juni 2025. Gambar ini tidak menunjukkan batas yang tepat dan bukan dokumen hukum. Jangan dipakai untuk penjelasan wajib dalam jual beli properti, permohonan, atau dokumen lain yang memerlukan dasar resmi. Penetapan saat ini bisa berbeda, jadi periksa dokumen Prefektur Kanagawa.",
  openOfficialMap: "Lihat peta resmi",
  displayOnly: "Bencana ini hanya untuk dilihat. Titik tertentu tidak dapat dicek.",
  legendZones: "Jenis wilayah (bukan kedalaman)",
  zoneWarning: "Wilayah waspada tanah longsor (sudah ditetapkan)",
  zoneSpecial: "Wilayah waspada khusus tanah longsor (sudah ditetapkan)",
  depthRange: "Dari {min} m sampai kurang dari {max} m",
  depthFrom: "{min} m atau lebih",
  extraVersion: "Data {version}, diambil {retrieved}",
  extraNoColor:
    "Tempat tanpa warna berarti “tidak ada informasi”. Ini tidak berarti tidak ada bahaya.",
  extraGuide:
    "Wilayah resmi ditumpangkan pada gambar miring dengan menganggap semua tanah setinggi 0 m, jadi tinggi rendahnya tanah tidak tercermin. Warna pada dinding atau atap tidak menunjukkan dampak pada gedung itu. Warna dibuat tembus pandang agar kota tetap terlihat, jadi sedikit berbeda dari legenda. Wilayah di luar gambar tidak digambar.",
  extraFailed:
    "Gambar atau data peta tidak dapat dipastikan, jadi tidak ditampilkan. Silakan lihat situs resmi.",
  "role_storm-surge": "Wilayah skenario genangan gelombang badai",
  role_tsunami: "Skenario genangan tsunami",
  role_landslide: "Wilayah waspada tanah longsor",
  asOfLabel: "Waktu data",
  scenarioLabel: "Skenario",
  datumLabel: "Sistem geodetik",
  termsPage: "Halaman syarat penggunaan",
  processingLabel: "Cara pengolahan",
  limitsLabel: "Catatan data",
  hashLabel: "SHA-256 berkas asli",
  releaseLabel: "Nomor versi olahan",

  mapTitle: "Batas distrik dan skenario banjir (tanpa jalan dan rute evakuasi)",
  badgeScenario: "Skenario skala maksimum, bukan keadaan saat ini atau prakiraan",
  badgeVersion: "Data banjir {version}, diambil {retrieved}",
  mapLabel:
    "Peta batas distrik di sebagian Kota Yokohama dengan wilayah skenario banjir Sungai Katabira",
  mapHint:
    "Ketuk peta untuk mengecek titik itu. Peta juga bisa digeser dengan tombol panah, lalu pilih “Cek titik tengah”.",
  mapLoading: "Memuat peta…",
  mapNoWebgl:
    "Peramban ini tidak dapat menampilkan peta. Pengecekan yang sama bisa dilakukan dengan koordinat contoh atau dengan memasukkan koordinat.",
  mapFailed:
    "Peta tidak dapat digambar. Pengecekan yang sama bisa dilakukan dengan koordinat contoh atau dengan memasukkan koordinat.",
  mapDataFailed:
    "Data peta tidak dapat dipastikan, jadi tidak ditampilkan. Gunakan koordinat contoh atau masukkan koordinat.",
  zoomIn: "Perbesar",
  zoomOut: "Perkecil",
  resetView: "Tampilkan semua",
  checkCenter: "Cek titik tengah",
  tapTooCoarse:
    "Belum ada yang dicek. Peta terlalu kecil untuk dipilih dengan jari, jadi peta diperbesar. Ketuk sekali lagi titik itu.",

  legendTitle: "Kedalaman genangan dalam skenario",
  legendNoColor:
    "Tempat tanpa warna berarti “tidak ada informasi”. Ini tidak berarti tempat itu tidak akan tergenang.",
  legendBackground:
    "Latar hanya menampilkan distrik, dan garisnya adalah batas distrik. Pola ombak menandai bagian di luar data wilayah administrasi (laut dan lainnya); ombak itu hanya hiasan. Warna daratan hanya untuk membedakan distrik, bukan menunjukkan ketinggian atau tingkat bahaya. Bayangan di tepi adalah hiasan agar tampak seperti model kertas. Sungai dan jalan tidak digambar.",
  keyUnknown: "Arsiran abu-abu: tidak dapat dipastikan",
  keyOutside: "Pola ombak: di luar data distrik (laut dll.)",
  guideTitle: "Cara membaca peta",
  depthRank1: "Kurang dari 0,5 m",
  depthRank2: "Dari 0,5 m sampai kurang dari 3 m",
  depthRank3: "Dari 3 m sampai kurang dari 5 m",
  depthRank4: "Dari 5 m sampai kurang dari 10 m",
  depthRank5: "Dari 10 m sampai kurang dari 20 m",
  depthRank6: "20 m atau lebih",

  resultTitle: "Skenario di titik yang dipilih",
  resultIdle:
    "Pilih titik di peta rinci atau koordinat contoh untuk melihat di sini apakah titik itu bertumpuk dengan data resmi.",
  resultLoading: "Sedang mengecek…",
  resultPoint: "Bujur {lon}, lintang {lat} (galat posisi ±{uncertainty} m)",
  error_network: "Koneksi gagal. Hasil tidak ditampilkan.",
  error_timeout: "Waktu tunggu jawaban habis. Hasil tidak ditampilkan.",
  error_server: "Jawaban tidak dapat dipastikan. Hasil tidak ditampilkan.",
  error_invalid_input: "Periksa nilai koordinat. Hasil tidak ditampilkan.",
  retry: "Cek lagi",

  hazard_flood: "Banjir (Sungai Katabira)",
  hazard_tsunami: "Tsunami",
  hazard_landslide: "Tanah longsor",
  status_inside: "Di dalam wilayah skenario",
  status_boundary_uncertain: "Terlalu dekat dengan batas, tidak dapat ditentukan",
  status_coverage_unknown: "Tidak ada informasi untuk titik ini",
  status_data_unavailable: "Data tidak dapat dipastikan",
  status_not_loaded: "Tanpa pengecekan titik",
  detail_inside:
    "Dalam skenario ini, titik itu berada di wilayah yang diperkirakan tergenang dengan kedalaman berikut. Ini bukan ramalan kedalaman yang sebenarnya.",
  detail_boundary_uncertain:
    "Jaraknya kurang dari {margin} m dari batas wilayah atau batas kedalaman, jadi kedalaman tidak ditampilkan. Jika galat posisi besar, perbesar peta dan pilih lagi.",
  detail_coverage_unknown:
    "Data ini tidak memiliki wilayah di sini, atau titik itu berada di luar cakupan. Ini tidak berarti tempat itu tidak akan tergenang.",
  detail_data_unavailable:
    "Pemeriksaan data gagal, jadi pengecekan tidak dilakukan. Silakan lihat situs resmi.",
  detail_quarantined:
    "Titik ini berada di dalam bagian yang bentuk data aslinya bermasalah (kotak abu-abu), atau dalam jarak sekitar {margin} m darinya. Karena itu, hasil dan kedalaman tidak diberikan. Ini tidak berarti tempat itu tidak akan tergenang. Silakan lihat situs resmi.",
  detail_not_loaded:
    "Versi uji coba ini tidak mengecek bencana ini. Silakan periksa di situs resmi.",
  multipleFacts: "Ada {count} wilayah yang bertumpuk. Semuanya ditampilkan tanpa digabung.",
  scenario_maximum_assumed: "Skenario dengan curah hujan maksimum yang diasumsikan",
  evidence: "Nomor data dasar",
  notIncludedTitle: "Informasi yang tidak tercakup dalam hasil ini",
  notIncluded_other_rivers: "Banjir dari sungai selain Sungai Katabira",
  notIncluded_inland_flood: "Genangan air hujan (luapan dari saluran pembuangan atau selokan)",
  notIncluded_storm_surge: "Gelombang badai",
  notIncluded_earthquake: "Gempa bumi dan kebakaran",
  notIncluded_facilities: "Lokasi tempat evakuasi dan apakah tempat itu kini dibuka",

  pickTitle: "Pilih tanpa memakai peta",
  demoTitle: "Koordinat contoh",
  demoHint:
    "Koordinat ini dipilih dari bentuk data untuk mencoba fungsi aplikasi. Koordinat ini tidak mewakili bangunan atau tempat tertentu.",
  demo_inside: "Contoh di dalam wilayah",
  demo_quarantined: "Contoh yang tidak dapat ditentukan karena data asli bermasalah",
  demo_boundary: "Contoh di dekat batas",
  demo_no_polygon: "Contoh tempat tanpa warna",
  demo_outside_bounds: "Contoh di luar cakupan",
  coordinateTitle: "Masukkan koordinat",
  lonLabel: "Bujur",
  latLabel: "Lintang",
  uncertaintyLabel: "Galat posisi (0–100 m)",
  submitPoint: "Cek koordinat ini",
  formError: "Masukkan bujur, lintang, dan galat dari 0 sampai 100 dengan angka.",

  sourcesTitle: "Tentang aplikasi dan data ini",
  role_flood: "Wilayah skenario genangan banjir",
  role_admin: "Batas distrik pada latar",
  versionLabel: "Edisi data",
  retrievedLabel: "Tanggal diambil",
  licenseLabel: "Syarat penggunaan",
  termsLink: "Ketentuan Informasi Numerik Pertanahan Nasional Jepang",
  sourceLink: "Halaman sumber",
  processedNote:
    "Ini aplikasi uji coba yang mengolah data publik. Aplikasi ini tidak dibuat atau disetujui oleh pemerintah Jepang, Prefektur Kanagawa, maupun Kota Yokohama.",
  topologyNote:
    "Bentuk diperiksa dengan {validator}. Wilayah yang bermasalah tidak diperbaiki atau dihapus, tetapi diberi tanda dan disimpan dalam data pengecekan. Kotaknya sengaja dibuat lebar, sehingga juga mencakup tempat yang sebenarnya bisa ditampilkan.",
  adminOriginNote:
    "Menurut halaman sumber, data wilayah administrasi berasal dari dokumen Otoritas Informasi Geospasial Jepang (GSI) dan Kementerian Dalam Negeri dan Komunikasi.",
  marginNote:
    "Hasil tidak diberikan dalam jarak 30 m ditambah galat posisi dari batas. Angka 30 m adalah nilai sementara untuk versi uji coba ini, bukan ketelitian data yang diumumkan.",
  datumNote:
    "Koordinat data asli banjir dan batas distrik memakai JGD2011. Peta menganggapnya sebagai WGS84; selisihnya belum dikoreksi atau diukur.",

  viewLabel: "Ganti tampilan",
  viewExplore: "Peta",
  viewLearn: "Pelajari",
  learnTitle: "Pelajari cara terjadinya bencana",
  learnChoose: "Jenis bencana",
  learnBadge: "Gambar skema (kota khayalan)",
  learnLimit:
    "Gambar ini tidak menunjukkan tempat nyata, kedalaman air, luas kerusakan, keadaan saat ini, atau prakiraan.",
  learnSourceNote: "Penjelasan di atas adalah ringkasan oleh aplikasi ini.",
  learnName_flood: "Banjir",
  learnName_tsunami: "Tsunami",
  learnName_landslide: "Tanah longsor",
  learnHeadline_flood: "Air sungai meluap dan menyebar ke tanah yang rendah",
  learnHeadline_tsunami: "Dasar laut bergerak dan air laut menuju daratan",
  learnHeadline_landslide: "Lereng melemah, lalu tanah dan batu bergerak",
  learnStep_flood_1: "Hujan lebat terkumpul di sungai dan permukaan air naik.",
  learnStep_flood_2: "Air melewati tanggul, atau tanggul jebol, lalu air meluap ke luar.",
  learnStep_flood_3: "Air yang meluap menyebar ke tanah yang rendah.",
  learnStep_tsunami_1:
    "Saat gempa besar terjadi di bawah dasar laut, dasar laut bergerak naik atau turun.",
  learnStep_tsunami_2: "Air laut di atasnya ikut bergerak dan menyebar sebagai gelombang.",
  learnStep_tsunami_3: "Gelombang mencapai pantai dan bisa mengalir ke daratan.",
  learnStep_landslide_1: "Hujan lebat atau gempa membuat lereng melemah.",
  learnStep_landslide_2: "Lereng runtuh, lalu tanah dan batu mulai bergerak.",
  learnStep_landslide_3: "Tanah dan batu bergerak ke bagian bawah lereng.",
  learnSource_flood:
    "Penjelasan resmi: skenario genangan banjir (Prefektur Kanagawa, dalam bahasa Jepang)",
  learnSource_tsunami:
    "Penjelasan resmi: cara terjadinya tsunami (Badan Meteorologi Jepang, dalam bahasa Jepang)",
  learnSource_landslide:
    "Penjelasan resmi: bencana tanah longsor (Biro Pembangunan Daerah Kanto MLIT, dalam bahasa Jepang)",

  mockBadge: "MOCK (tiruan) · Gemini API belum terhubung",
  originDetails: "Jenis jawaban",
  mockError_network: "Koneksi gagal. Hasil tiruan tidak ditampilkan.",
  mockError_timeout: "Waktu tunggu jawaban habis. Hasil tiruan tidak ditampilkan.",
  mockError_server:
    "Jawaban tidak dapat dipastikan, jadi hasil tiruan tidak ditampilkan. Silakan lihat situs resmi.",
  mockError_invalid_input: "Permintaan tidak diterima. Hasil tiruan tidak ditampilkan.",

  explainTitle: "Coba penjelasan",
  explainNote:
    "Hasil di atas, yang ditentukan dari data resmi, diungkapkan kembali dengan kalimat tetap dari aplikasi. Kalimat ini tidak ditulis oleh AI dan tidak menambahkan penilaian baru.",
  explainButton: "Coba penjelasan (tiruan)",
  explainLoading: "Memilih penjelasan tetap…",
  explainReady: "Penjelasan tetap sudah ditampilkan.",
  explainEvidence: "Dasar",
  explain_AREA_INSIDE:
    "Titik yang dipilih berada di dalam wilayah skenario pada data publik. Ini pembagian menurut skenario, bukan ramalan kedalaman yang sebenarnya.",
  explain_BOUNDARY_UNCERTAIN:
    "Titik ini terlalu dekat dengan batas wilayah atau batas kedalaman, jadi golongannya tidak dapat ditentukan. Ini tidak berarti tidak ada bahaya bencana.",
  explain_COVERAGE_UNKNOWN:
    "Data tidak memiliki informasi tentang titik ini, jadi tidak dapat diketahui. Ini tidak berarti tidak ada bahaya bencana.",
  explain_DATA_UNAVAILABLE:
    "Data asli tidak dapat dipastikan, jadi keadaan titik ini tidak dapat diketahui. Ini tidak berarti tidak ada bahaya bencana.",
  explain_HAZARD_NOT_LOADED:
    "Aplikasi ini tidak mengecek bencana ini per titik, jadi tidak dapat diketahui. Silakan periksa di situs resmi.",

  viewRead: "Baca",
  readTitle: "Baca pengumuman",
  readLimit:
    "Ini contoh pengumuman khayalan. Gambar tidak dikenali oleh aplikasi; yang ditampilkan adalah teks asli dan terjemahan yang sudah disiapkan.",
  readChoose: "Pengumuman sintetis",
  noticeName_flood: "Persiapan banjir",
  noticeName_tsunami: "Pameran tsunami",
  noticeName_landslide: "Pemeriksaan lereng",
  noticeName_schedule: "Ada tanggal dan jam",
  noticeName_partial: "Sebagian tidak terbaca",
  noticeName_unreadable: "Semuanya tidak terbaca",
  noticeName_injection: "Berisi perintah untuk AI",
  posterIllegible: "Baris tidak terbaca",
  readButton: "Baca",
  readIdle: "Pengumuman ini belum dibaca.",
  readLoading: "Mengambil hasil yang sudah disiapkan…",
  readability_readable: "Semua baris memiliki teks asli yang sudah disiapkan.",
  readability_partial: "Ada baris yang tidak terbaca. Isinya tidak ditebak.",
  readability_unreadable: "Tidak ada baris yang terbaca. Isinya tidak ditebak.",
  originalTitle: "Teks asli dan terjemahan",
  originalLabel: "Teks asli",
  translationLabel: "Terjemahan",
  originalOnly: "Teks asli ditampilkan apa adanya.",
  segmentIllegible: "Tidak terbaca dan tidak ditebak.",
  machineLine:
    "Kalimat ini seperti perintah untuk AI. Kalimat ini hanya ditampilkan sebagai isi pengumuman dan tidak diikuti.",
  actionsTitle: "Hal yang tertulis di pengumuman",
  actionsNote: "Ini hanya memberitahukan isi pengumuman, bukan petunjuk dari aplikasi ini.",
  actionsNone: "Tidak ada baris yang menjadi dasar, jadi tidak ada kartu untuk ditampilkan.",
  action_CHECK_OFFICIAL_INFO:
    "Ada tulisan tentang memeriksa informasi resmi. Periksa informasi terbaru dari pemerintah daerah.",
  action_NOTE_DATE_OR_PLACE: "Ada tanggal, jam, atau tempat. Catat persis seperti teks aslinya.",
  action_ASK_STAFF_OR_CITY: "Ada tulisan tentang tempat bertanya.",
  action_PREPARE_IN_ADVANCE: "Ada tulisan tentang persiapan pada keadaan normal.",
  action_NOTICE_HAS_RESTRICTION:
    "Ada larangan atau pembatasan. Periksa cakupannya pada teks asli dan tanda di lokasi.",
  action_NOTICE_HAS_EVACUATION_INFO:
    "Ada tulisan tentang evakuasi. Periksa informasi terbaru dari pemerintah daerah.",
  actionShow: "Lihat teks asli {segment}",
  compareTitle: "Isi pengumuman dan data resmi titik yang dipilih",
  compareNote:
    "Informasi yang berbeda hanya ditampilkan berdampingan. Pengumuman ini khayalan dan tidak berhubungan dengan titik yang dipilih. Tidak ada kesimpulan yang diambil dari gabungan keduanya.",
  compareNone: "Baris yang terbaca tidak menyebut banjir, tsunami, atau tanah longsor.",
  compareNotice: "Pengumuman",
  compareMentioned: "Menyebut “{hazard}” ({segments})",
  comparePoint: "Titik yang dipilih",
  compareNoPoint: "Belum ada hasil. Pilih titik di “Peta” untuk melihatnya di sini.",

  drillTitle: "Latihan membandingkan 60 detik",
  drillChoose: "Keduanya bertuliskan “Tingkat 4”. Pilih hal yang ingin dibandingkan.",
  drillKind: "Jenis pengumuman",
  "drillArea_storm-surge-alert": "Bagian utara sebuah kota khayalan",
  "drillArea_evacuation-order": "Distrik Hibari di sebuah kota kecil khayalan",
  drillUnknown: "Tidak diketahui",
  drillNoCause: "Jenis bencana tidak tertulis di pengumuman dan tidak ditebak.",
  drillCaution:
    "Keduanya adalah informasi yang serius. Peringatan tingkat 4 tidak berarti boleh menunggu sampai ada perintah evakuasi. Saat terjadi bencana sungguhan, periksa informasi resmi. Latihan ini tidak memberi tahu apa yang harus dilakukan.",
  drillBoxes:
    "Kotak penanda dasar memakai koordinat tetap yang ditentukan dalam bahan ajar, bukan hasil baca AI.",
  drillMap: "Buka peta gelombang badai",
  drillMapNote: "Tempat di pengumuman ini khayalan dan tidak ada di peta ini.",

  geminiTitle: "Uji baca dengan Gemini (hanya gambar sintetis)",
  geminiButton: "Baca dengan Gemini (gambar sintetis, uji coba)",
  geminiChoose: "Gambar sintetis untuk uji coba",
  "geminiName_storm-surge-alert": "Peringatan gelombang badai (khayalan)",
  "geminiName_evacuation-order": "Perintah evakuasi (khayalan)",
  geminiImageAlt: "Gambar khayalan untuk belajar: {name}",
  geminiCodeLabel: "Kode akses (tidak disimpan)",
  geminiCost:
    "Setiap kali ditekan, hanya satu permintaan yang dikirim dan mungkin dikenai biaya. Tidak ada pengulangan otomatis.",
  geminiLimit:
    "Yang dibaca hanya dua gambar khayalan yang dibuat untuk aplikasi ini. Foto atau teks tidak dapat dikirim. Aplikasi ini tidak menilai apakah suatu peringatan asli atau apakah evakuasi diperlukan.",
  geminiUnconfirmed: "Belum dipastikan / belum terhubung",
  geminiConfirmed: "Hasil baca satu gambar ini sudah dipastikan",
  geminiIdle: "Belum ada yang dikirim.",
  geminiLoading: "Menunggu jawaban Gemini…",
  geminiReady:
    "Hasilnya sama dengan jawaban yang disiapkan. Ini tidak membuktikan bahwa gambar lain juga akan dibaca dengan benar.",
  geminiError_network:
    "Koneksi gagal, jadi hasilnya belum dipastikan. Jika permintaan sudah terkirim, biaya mungkin tetap dikenakan.",
  geminiError_timeout:
    "Waktu tunggu jawaban habis, jadi hasilnya belum dipastikan. Jika permintaan sudah terkirim, biaya mungkin tetap dikenakan.",
  geminiError_server:
    "Asal atau isi jawaban tidak dapat dipastikan, jadi hasil tidak ditampilkan. Jika permintaan sudah terkirim, biaya mungkin tetap dikenakan.",
  geminiError_invalid_input:
    "Permintaan tidak diterima dan tidak ada yang dikirim ke Gemini. Periksa kode akses.",
  geminiError_budget:
    "Tidak dapat dipastikan apakah anggaran masih cukup, jadi tidak ada yang dikirim ke Gemini.",
  geminiExpected: "Jawaban yang disiapkan",
  geminiRead: "Hasil baca Gemini",
  geminiField_headline: "Judul",
  geminiField_issuer: "Dikeluarkan oleh",
  geminiField_level: "Tingkat",
  geminiField_area: "Wilayah sasaran",
  geminiField_time: "Waktu",
  geminiIssuer_meteorological_agency: "Badan meteorologi",
  geminiIssuer_municipality: "Pemerintah kota atau desa",
  geminiCropped: "Terpotong di tepi gambar dan tidak ditebak.",
  "geminiMeaning_storm-surge-alert":
    "Ini contoh peringatan tingkat 4 tentang gelombang badai yang dikeluarkan oleh badan meteorologi. Informasi ini berbeda dari perintah evakuasi yang dikeluarkan oleh pemerintah kota atau desa.",
  "geminiMeaning_evacuation-order":
    "Ini contoh perintah evakuasi pada tingkat kewaspadaan 4 yang dikeluarkan oleh pemerintah kota atau desa. Informasi ini berbeda dari peringatan cuaca.",
  geminiFixedNote:
    "Penjelasan ini tidak ditulis oleh Gemini, melainkan kalimat tetap yang disiapkan sebelumnya. Istilahnya belum dicocokkan dengan istilah multibahasa resmi.",
  geminiAlertNames:
    "Penjelasan resmi: informasi cuaca baru untuk bencana (Kota Yokohama, dalam bahasa Jepang)",
  geminiOfficialTerms: "Istilah resmi: materi multibahasa (Badan Meteorologi Jepang)",
};
