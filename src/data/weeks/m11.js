// Bulan 11 — Enterprise System Design
export default [
  {
    title: 'Requirement Engineering',
    summary: 'Functional dan non-functional requirements, use case, constraint, dan quality attributes: menerjemahkan keinginan stakeholder yang kabur menjadi spesifikasi yang bisa dibangun dan diuji.',
    brief: { case: 'Stakeholder meminta sistem tanpa spesifikasi jelas', theory: 'Functional/non-functional requirements, use cases, constraints, quality attributes', experiment: 'Buat requirement specification', assessment: 'Requirement review' },
    analogy: {
      emoji: '🏠',
      title: 'Arsitek yang mewawancarai calon pemilik rumah',
      story: [
        'Calon pemilik rumah berkata: "Saya mau rumah yang **bagus dan nyaman**." Arsitek amatir langsung menggambar. Arsitek berpengalaman bertanya: "Berapa orang yang tinggal? Ada lansia? Sering menerima tamu? Berapa anggarannya? Tanahnya di daerah banjir? Kapan harus selesai?"',
        'Ada hal yang **dilakukan** rumah: 3 kamar tidur, dapur, garasi untuk 2 mobil (**functional requirements**). Ada **kualitas** rumah: tahan gempa, sejuk tanpa AC, mudah dirawat, aman dari maling (**non-functional / quality attributes**). Dan ada **batasan** yang tidak bisa ditawar: luas tanah 120 m², anggaran Rp800 juta, aturan IMB (**constraints**).',
        'Kata "nyaman" tidak bisa dibangun. "Suhu dalam ruangan ≤ 28°C di siang hari tanpa AC" bisa dibangun **dan diuji**.',
      ],
      map: [
        ['3 kamar, dapur, garasi', '**Functional requirements**'],
        ['Tahan gempa, sejuk, aman', '**Non-functional requirements / quality attributes**'],
        ['Luas tanah, anggaran, IMB', '**Constraints** (regulasi, teknologi, waktu, biaya)'],
        ['"Nyaman" → "≤ 28°C tanpa AC"', 'Requirement yang **terukur dan dapat diuji**'],
        ['Skenario "tamu datang saat hujan"', '**Use case / user story**'],
      ],
    },
    case: {
      story: 'Direktur bisnis meminta: "Kita butuh fitur **bayar tagihan** seperti aplikasi lain, harus cepat, aman, dan bisa menangani banyak user. Targetnya live bulan depan." Tidak ada dokumen lain. Tim engineering, produk, compliance, dan CS masing-masing punya bayangan berbeda tentang biller apa saja, batas nominal, cara refund, jam operasional, dan apa arti "cepat".',
      questions: [
        'Siapa saja stakeholder yang harus diwawancarai?',
        'Bagaimana mengubah "cepat, aman, banyak user" menjadi requirement terukur?',
        'Constraint apa yang mungkin datang dari regulasi dan dari pihak biller?',
        'Bagaimana menentukan apa yang masuk rilis pertama dan apa yang ditunda?',
      ],
    },
    theory: [
      {
        h: 'Functional requirements dan use case',
        body: 'Functional requirement menjelaskan **apa yang dilakukan sistem**. Tulis dalam bentuk **use case** (aktor, prasyarat, alur utama, alur alternatif, alur gagal) atau **user story** dengan **acceptance criteria** (Given/When/Then). Alur gagal sering lebih penting daripada alur utama: biller timeout, saldo kurang, tagihan sudah dibayar, pembayaran ganda.',
      },
      {
        h: 'Quality attributes yang terukur',
        body: 'Non-functional requirements (NFR) menentukan arsitektur jauh lebih banyak daripada fitur. Tulis sebagai **skenario quality attribute**: sumber, stimulus, lingkungan, artefak, respons, **ukuran respons**.',
        points: [
          '**Performance**: "Saat 300 pembayaran/detik pada jam sibuk, P95 respons < 1,5 detik."',
          '**Availability**: "Pembayaran tagihan memiliki SLO 99,9% per 30 hari."',
          '**Security**: "Semua transaksi > Rp5 juta membutuhkan step-up authentication."',
          '**Reliability**: "Tidak ada pembayaran ganda; status ambigu direkonsiliasi ≤ 15 menit."',
          '**Auditability, maintainability, scalability, compliance, cost**.',
        ],
      },
      {
        h: 'Constraint dan prioritas',
        body: '**Constraint** adalah keputusan yang sudah ditentukan dan tidak bisa ditawar: regulasi (perlindungan data pribadi, ketentuan otoritas keuangan), kontrak dengan biller, teknologi yang wajib dipakai, anggaran, tenggat.\n\nPrioritaskan dengan **MoSCoW** (Must, Should, Could, Won\'t) dan identifikasi **architecturally significant requirements**: requirement yang jika berubah akan memaksa perubahan arsitektur besar. Itu yang harus dipastikan paling awal.',
      },
      {
        h: 'Software Requirement Specification (SRS)',
        body: 'SRS yang ringkas berisi: tujuan & ruang lingkup (termasuk yang **tidak** termasuk), stakeholder, glosarium (ubiquitous language), use case, NFR terukur, constraint, asumsi, risiko, dan pertanyaan terbuka. SRS adalah dokumen hidup yang di-review bersama stakeholder, bukan dikerjakan sendirian lalu dilempar.',
      },
    ],
    diagram: {
      title: 'Dari permintaan kabur ke spesifikasi yang bisa diuji',
      rows: [['💬 "Cepat, aman, banyak user"'], [['🎤 Wawancara stakeholder\nbisnis, compliance, CS, ops', 'accent']], ['📋 Functional\nuse case + acceptance', '📐 NFR terukur\nP95, SLO, security', '🚧 Constraints\nregulasi, biller, budget'], [['📄 SRS + MoSCoW\ndi-review bersama', 'good']]],
      edges: [['💬 "Cepat, aman, banyak user"', '🎤 Wawancara stakeholder\nbisnis, compliance, CS, ops'], ['🎤 Wawancara stakeholder\nbisnis, compliance, CS, ops', '📋 Functional\nuse case + acceptance'], ['🎤 Wawancara stakeholder\nbisnis, compliance, CS, ops', '📐 NFR terukur\nP95, SLO, security'], ['🎤 Wawancara stakeholder\nbisnis, compliance, CS, ops', '🚧 Constraints\nregulasi, biller, budget'], ['📋 Functional\nuse case + acceptance', '📄 SRS + MoSCoW\ndi-review bersama'], ['📐 NFR terukur\nP95, SLO, security', '📄 SRS + MoSCoW\ndi-review bersama'], ['🚧 Constraints\nregulasi, biller, budget', '📄 SRS + MoSCoW\ndi-review bersama']],
    },
    experiment: {
      goal: 'Menulis SRS untuk fitur "bayar tagihan" di project utama, lengkap dengan NFR terukur, lalu melakukan requirement review.',
      steps: [
        'Buat daftar stakeholder dan 10 pertanyaan wawancara untuk masing-masing (minta AI berperan sebagai stakeholder yang tidak sempurna).',
        'Tulis 5 use case utama, masing-masing dengan alur alternatif dan alur gagal.',
        'Tulis minimal 8 NFR dalam format skenario quality attribute dengan angka yang bisa diuji.',
        'Daftar constraint, asumsi, dan pertanyaan terbuka. Prioritaskan dengan MoSCoW.',
        'Lakukan requirement review dengan checklist: setiap requirement jelas, terukur, dapat diuji, tidak kontradiktif, dan punya pemilik.',
      ],
      code: {
        lang: 'markdown',
        src: `## UC-03 Bayar tagihan listrik prabayar
Aktor: Customer | Prasyarat: login, akun aktif

Alur utama
1. Customer memasukkan nomor meter → sistem inquiry ke biller (≤ 3 dtk).
2. Sistem menampilkan nama pelanggan + nominal + biaya.
3. Customer konfirmasi dengan PIN → sistem mendebit saldo (idempotent).
4. Sistem mengirim payment ke biller → menerima token → menampilkan & mengirim notifikasi.

Alur gagal
3a. Saldo kurang → tolak, tidak ada debit.
4a. Biller timeout → status PENDING, rekonsiliasi otomatis ≤ 15 menit;
    jika gagal final → refund otomatis + notifikasi.

## NFR-PERF-01
Sumber: customer | Stimulus: 300 bayar/dtk (jam sibuk) | Artefak: Bill Payment API
Respons: diproses tanpa error | Ukuran: P95 < 1,5 dtk (tidak termasuk waktu biller), error < 0,1%`,
      },
      expected: 'Dokumen SRS yang bisa dipakai tim engineering, QA, dan compliance dengan bahasa yang sama, berisi requirement yang semuanya dapat diuji.',
    },
    pitfalls: [
      'Menulis NFR tanpa angka ("harus cepat", "harus aman").',
      'Hanya mendokumentasikan alur sukses.',
      'Menulis spesifikasi sendirian tanpa review stakeholder.',
    ],
    quiz: [
      { q: '"Sistem harus bisa mencetak bukti pembayaran" adalah…', options: ['Non-functional requirement', 'Functional requirement', 'Constraint', 'Asumsi'], answer: 1, why: 'Menjelaskan apa yang dilakukan sistem.' },
      { q: 'Versi terukur dari "sistem harus cepat" adalah…', options: ['"Sistem harus sangat cepat"', '"P95 waktu respons pembayaran < 1,5 detik pada 300 transaksi/detik"', '"Sistem memakai Redis"', '"Sistem secepat kompetitor"'], answer: 1, why: 'Requirement harus punya ukuran dan kondisi agar dapat diuji.' },
      { q: '"Data nasabah wajib disimpan di dalam negeri" termasuk…', options: ['Functional requirement', 'Constraint', 'Use case', 'Acceptance criteria'], answer: 1, why: 'Batasan dari regulasi yang tidak bisa ditawar.' },
      { q: 'Architecturally significant requirement adalah…', options: ['Requirement yang paling banyak', 'Requirement yang berdampak besar pada arsitektur jika berubah', 'Requirement dari CTO', 'Requirement UI'], answer: 1, why: 'Requirement ini harus dipastikan sejak awal karena mahal diubah belakangan.' },
      { q: 'Kategori MoSCoW "Won\'t" berarti…', options: ['Tidak akan pernah dibuat', 'Disepakati tidak masuk dalam rilis/lingkup ini', 'Sedang dikerjakan', 'Wajib'], answer: 1, why: 'Won\'t (this time) memperjelas batas lingkup agar ekspektasi selaras.' },
    ],
  },
  {
    title: 'System Design',
    summary: 'Capacity estimation, bottleneck analysis, scalability, dan architecture trade-offs: merancang sistem dengan hitungan, bukan perasaan.',
    brief: { case: 'Sistem tidak siap menghadapi pertumbuhan pengguna', theory: 'Capacity estimation, bottleneck analysis, scalability, architecture trade-offs', experiment: 'Hitung estimasi trafik, storage, dan resource', assessment: 'System design interview' },
    analogy: {
      emoji: '🎪',
      title: 'Panitia konser stadion',
      story: [
        'Panitia konser tidak menebak-nebak. Mereka menghitung: **60.000 penonton**, 80% datang dalam 2 jam sebelum acara → ±400 orang per menit di gerbang. Satu petugas memindai 10 tiket per menit → butuh 40 petugas, ditambah cadangan 50%. Setiap penonton minum 2 botol → 120.000 botol. Toilet, parkir, keamanan, semua dihitung dengan cara yang sama.',
        'Hitungannya tidak harus presisi, cukup **benar dalam orde besaran**. Yang penting mereka tahu di mana **leher botol**nya: kalau parkir hanya 5.000 mobil, menambah petugas gerbang tidak menyelesaikan kemacetan di jalan masuk.',
        'Itulah **back-of-the-envelope estimation**: menghitung kebutuhan sistem dengan angka kasar yang masuk akal, lalu menemukan komponen yang akan jebol lebih dulu.',
      ],
      map: [
        ['60.000 penonton', '**Daily/Monthly Active Users**'],
        ['400 orang per menit di jam puncak', '**Peak RPS / TPS**'],
        ['Kapasitas petugas per menit', '**Kapasitas per instance**'],
        ['Botol minum, tempat sampah', '**Storage, bandwidth**'],
        ['Parkir yang jadi leher botol', '**Bottleneck**'],
        ['Cadangan 50%', '**Headroom**'],
      ],
    },
    case: {
      story: 'Sistem saat ini melayani 200.000 user aktif harian. Tim bisnis menandatangani kerja sama dengan e-commerce besar yang akan membawa **5 juta user** dalam 6 bulan, dengan puncak saat flash sale tanggal kembar. CTO bertanya: "Berapa server, database, dan storage yang kita butuhkan? Komponen mana yang akan jebol duluan? Dan berapa biayanya?" Tim belum pernah menghitung kapasitas.',
      questions: [
        'Data apa yang perlu kamu ketahui untuk memulai estimasi?',
        'Bagaimana menghitung TPS puncak dari jumlah user harian?',
        'Berapa storage ledger yang dibutuhkan per tahun?',
        'Komponen mana yang kemungkinan menjadi bottleneck pertama, dan bagaimana membuktikannya?',
      ],
    },
    theory: [
      {
        h: 'Langkah system design',
        body: 'Kerangka yang dipakai baik untuk pekerjaan nyata maupun interview: (1) **klarifikasi requirement** dan ruang lingkup, (2) **estimasi kapasitas**, (3) **API & model data**, (4) **desain tingkat tinggi**, (5) **pendalaman** komponen kritis (konsistensi, kegagalan, scaling), (6) **trade-off** dan alternatif, (7) **bottleneck & evolusi**.',
      },
      {
        h: 'Back-of-the-envelope estimation',
        body: 'Gunakan angka bulat dan asumsi tertulis.',
        points: [
          '1 hari ≈ 86.400 detik ≈ **10⁵ detik**. 1 juta request/hari ≈ 12 RPS rata-rata.',
          '**Puncak** biasanya 3–10× rata-rata (flash sale bisa 50×). Rancang untuk puncak, bukan rata-rata.',
          'Contoh: 5 juta DAU × 4 transaksi/hari = 20 juta/hari ≈ 230 TPS rata-rata → puncak 10× ≈ **2.300 TPS**.',
          'Storage ledger: 20 juta transaksi × 3 posting × ±200 byte ≈ 12 GB/hari → ±4,4 TB/tahun (sebelum index & replika, kalikan ±2–3).',
          'Bandingkan dengan kapasitas komponen yang diukur sendiri (dari load test Minggu 16), bukan angka dari internet.',
        ],
      },
      {
        h: 'Bottleneck analysis',
        body: 'Untuk setiap komponen di jalur kritis, tanyakan: berapa kapasitasnya, berapa beban puncaknya, berapa **utilisasi**-nya? Komponen dengan utilisasi tertinggi akan gagal pertama. Biasanya urutannya: database tulis (lock pada akun panas, WAL), koneksi database, dependency pihak ketiga (rate limit bank/biller), lalu aplikasi (yang paling mudah di-scale).\n\n**Hot spot** juga penting: akun merchant raksasa yang menerima ribuan kredit per detik bisa menjadi kontensi lock pada satu baris, terlepas dari total kapasitas.',
      },
      {
        h: 'Trade-off arsitektur',
        body: 'Setiap keputusan menukar sesuatu: konsistensi vs latency, kesederhanaan vs skalabilitas, biaya vs ketersediaan, kecepatan rilis vs keandalan. Desain yang baik **menyatakan trade-off secara eksplisit** beserta alasannya ("kami memilih saldo merchant diperbarui secara asinkron per 1 detik karena kontensi lock; konsekuensinya saldo merchant tertunda ≤ 2 detik").',
      },
    ],
    diagram: {
      title: 'Estimasi kapasitas kasar',
      rows: [['👥 5 jt DAU × 4 tx/hari'], [['📈 20 jt tx/hari ≈ 230 TPS rata-rata', 'accent']], ['🔥 Puncak ×10 ≈ 2.300 TPS', '💾 Storage ±12 GB/hari\n≈ 4,4 TB/tahun'], [['🧱 Bottleneck: tulis DB & akun merchant panas', 'bad']]],
      edges: [['👥 5 jt DAU × 4 tx/hari', '📈 20 jt tx/hari ≈ 230 TPS rata-rata'], ['📈 20 jt tx/hari ≈ 230 TPS rata-rata', '🔥 Puncak ×10 ≈ 2.300 TPS'], ['📈 20 jt tx/hari ≈ 230 TPS rata-rata', '💾 Storage ±12 GB/hari\n≈ 4,4 TB/tahun'], ['🔥 Puncak ×10 ≈ 2.300 TPS', '🧱 Bottleneck: tulis DB & akun merchant panas']],
    },
    experiment: {
      goal: 'Menghitung capacity plan untuk skenario 5 juta user, memvalidasinya dengan data load test, dan berlatih system design interview.',
      steps: [
        'Buat spreadsheet estimasi: DAU, transaksi per user, rasio puncak, RPS per endpoint, ukuran baris, storage per hari/tahun, bandwidth.',
        'Ambil kapasitas terukur per komponen dari load test (RPS per instance app, TPS database untuk transfer). Hitung jumlah instance + headroom 30–50%.',
        'Identifikasi 3 bottleneck teratas dan desain mitigasinya (misal: saldo merchant dengan sub-account/bucket, batching kredit, partisi ledger).',
        'Validasi satu asumsi dengan eksperimen (misal kontensi pada satu akun merchant dengan 500 kredit/detik).',
        'Latihan system design interview 45 menit dengan AI sebagai interviewer: "Rancang sistem pembayaran QR untuk 5 juta user." Rekam dan evaluasi dirimu dengan rubrik.',
      ],
      code: {
        lang: 'text',
        src: `ASUMSI
  DAU                         5.000.000
  Transaksi/user/hari         4
  Rasio puncak                10x (flash sale)
  Posting per transaksi       3
  Ukuran posting (+index)     ~400 byte

HITUNGAN
  Transaksi/hari  = 5e6 × 4                 = 2e7
  TPS rata-rata   = 2e7 / 86.400            ≈ 230
  TPS puncak      = 230 × 10                ≈ 2.300
  Storage/hari    = 2e7 × 3 × 400 B         ≈ 24 GB
  Storage/tahun   = 24 GB × 365             ≈ 8,8 TB (+ replika ×2)

KAPASITAS TERUKUR (lab)
  App instance    ~350 TPS transfer @ P95 < 300 ms
  → instance      = 2.300 / 350 × 1,5 headroom ≈ 10 instance`,
      },
      expected: 'Capacity plan dengan asumsi eksplisit, angka yang bisa dipertanggungjawabkan, bottleneck yang teridentifikasi, dan rencana evolusi arsitektur.',
    },
    pitfalls: [
      'Merancang untuk rata-rata, bukan puncak.',
      'Memakai angka kapasitas dari blog tanpa mengukur sistem sendiri.',
      'Hanya menghitung total beban dan melupakan hot spot (satu akun/key yang sangat panas).',
    ],
    quiz: [
      { q: '8,64 juta request per hari setara dengan rata-rata sekitar…', options: ['10 RPS', '100 RPS', '1.000 RPS', '10.000 RPS'], answer: 1, why: '8,64 juta / 86.400 detik = 100 RPS.' },
      { q: 'Kapasitas sistem sebaiknya dirancang berdasarkan…', options: ['Beban rata-rata', 'Beban puncak ditambah headroom', 'Beban minimum', 'Jumlah developer'], answer: 1, why: 'Sistem gagal saat puncak, bukan saat rata-rata.' },
      { q: 'Merchant besar menerima ribuan kredit per detik ke satu baris saldo. Masalah utamanya adalah…', options: ['Storage penuh', 'Kontensi lock pada satu baris (hot spot)', 'Cache miss', 'DNS lambat'], answer: 1, why: 'Semua transaksi antre untuk mengunci baris yang sama.' },
      { q: 'Tujuan back-of-the-envelope estimation adalah…', options: ['Angka yang presisi hingga desimal', 'Mendapat orde besaran yang benar untuk mengarahkan keputusan desain', 'Menggantikan load test', 'Menentukan bahasa pemrograman'], answer: 1, why: 'Estimasi kasar cukup untuk tahu apakah butuh 1, 10, atau 100 server.' },
      { q: 'Langkah pertama dalam system design adalah…', options: ['Menggambar microservices', 'Mengklarifikasi requirement dan ruang lingkup', 'Memilih database', 'Menulis kode'], answer: 1, why: 'Tanpa requirement yang jelas, desain apa pun bisa benar atau salah.' },
    ],
  },
  {
    title: 'Enterprise Integration',
    summary: 'API gateway, identity provider, ESB, legacy integration, dan data integration: menghubungkan banyak sistem yang berbeda umur, teknologi, dan pemilik.',
    brief: { case: 'Sistem harus terhubung dengan banyak aplikasi', theory: 'API gateway, identity provider, ESB, legacy integration, data integration', experiment: 'Integrasikan payment dan notification provider simulasi', assessment: 'Integration architecture review' },
    analogy: {
      emoji: '🌏',
      title: 'Bandara internasional dan penerjemah',
      story: [
        'Bandara internasional adalah titik masuk tunggal ke sebuah negara. Semua penumpang melewati **imigrasi, pemeriksaan keamanan, dan bea cukai** di satu tempat, bukan di setiap hotel. Itulah **API gateway**: satu pintu untuk autentikasi, rate limit, logging, dan routing.',
        'Paspor diterbitkan oleh **negara asal** yang dipercaya; petugas tidak perlu mengenal setiap orang secara pribadi. Itulah **identity provider** (SSO): sistem lain mempercayai token dari IdP.',
        'Saat bertemu mitra yang hanya bisa berbahasa kuno (sistem **legacy** mainframe, file CSV via SFTP), kamu butuh **penerjemah** agar bahasanya tidak mencemari percakapan internal. Itulah **anti-corruption layer / adapter**. Dulu ada "kantor penerjemah pusat" yang mengurus semua komunikasi semua pihak (**ESB**); praktis di awal, tapi lama-lama menjadi birokrasi yang lambat dan rapuh.',
      ],
      map: [
        ['Imigrasi & pemeriksaan bandara', '**API gateway**'],
        ['Paspor dari negara asal', '**Identity provider / SSO** (OIDC, SAML)'],
        ['Penerjemah untuk mitra kuno', '**Adapter / anti-corruption layer**'],
        ['Kantor penerjemah pusat', '**ESB** (Enterprise Service Bus)'],
        ['Kurir dokumen massal harian', '**Batch / file integration** (SFTP, ETL)'],
      ],
    },
    case: {
      story: 'Sistem kini harus terhubung dengan: 3 payment provider (REST, format berbeda), 2 bank via SFTP file settlement harian, core banking lama berbasis SOAP, provider notifikasi SMS/email/WhatsApp, data warehouse untuk tim analitik, dan SSO perusahaan untuk dashboard internal. Saat ini setiap tim membuat integrasi sendiri-sendiri: format error berbeda, retry berbeda, kredensial tersebar, dan tidak ada yang tahu peta integrasinya.',
      questions: [
        'Fungsi apa yang sebaiknya dipusatkan di API gateway, dan apa yang tidak boleh?',
        'Bagaimana melindungi domain kita dari format SOAP/CSV pihak luar?',
        'Pola integrasi apa yang cocok untuk settlement harian vs notifikasi real-time vs data warehouse?',
        'Bagaimana menangani provider yang down atau mengubah API tanpa pemberitahuan?',
      ],
    },
    theory: [
      {
        h: 'API gateway dan identity provider',
        body: 'API gateway menangani **cross-cutting concern** di tepi: terminasi TLS, autentikasi token, rate limiting & kuota per client, routing, request ID, logging, versioning. Hindari menaruh **logika bisnis** di gateway; itu membuatnya menjadi monolith baru yang sulit diubah.\n\n**Identity provider** (Keycloak, Okta, Entra ID) memusatkan login, MFA, dan siklus hidup akun. Aplikasi menerima token OIDC/SAML dan memvalidasinya. Untuk machine-to-machine gunakan OAuth client credentials atau mTLS.',
      },
      {
        h: 'Integrasi dengan sistem eksternal dan legacy',
        body: 'Setiap integrasi pihak luar adalah sumber kegagalan dan perubahan yang tidak kita kendalikan.',
        points: [
          '**Adapter/ACL** per provider: menerjemahkan format luar ke model domain kita (Minggu 11 & 12).',
          'Bungkus dengan timeout, retry + backoff, circuit breaker, idempotency, dan **rekonsiliasi** status.',
          'Kontrak tertulis + **contract test** terhadap sandbox provider; pantau perubahan versi.',
          'Legacy: gunakan **strangler fig pattern**: bangun fungsi baru di samping sistem lama, alihkan bertahap, sampai sistem lama bisa dimatikan.',
        ],
      },
      {
        h: 'Pola integrasi data',
        body: 'Pilih pola berdasarkan kebutuhan kesegaran dan volume.',
        points: [
          '**Request/response API**: interaktif, real-time, volume per request kecil.',
          '**Event/messaging**: notifikasi perubahan ke banyak konsumen secara asinkron.',
          '**File/batch** (SFTP, ETL): volume besar, periodik (settlement bank). Validasi checksum, idempotent per file, dan rekonsiliasi.',
          '**CDC** (Debezium) ke data warehouse/lake: analitik tanpa membebani database transaksi.',
          '**ESB vs smart endpoints, dumb pipes**: tren modern menaruh logika di service, bukan di bus tengah.',
        ],
      },
    ],
    diagram: {
      title: 'Peta integrasi enterprise',
      rows: [['📱 Mobile/Web', '🤝 Partner API', '👩‍💼 Admin (SSO)'], [['🚪 API Gateway', 'accent'], ['🪪 Identity Provider', 'accent']], [['💼 Core services\n(domain kita)', 'good']], ['🔌 PG Adapter ×3', '🔌 Bank SFTP\nsettlement', '🔌 SOAP core\nbanking (ACL)', '🔁 CDC → DWH']],
      edges: [['📱 Mobile/Web', '🚪 API Gateway'], ['🤝 Partner API', '🚪 API Gateway'], ['👩‍💼 Admin (SSO)', '🪪 Identity Provider'], ['🚪 API Gateway', '🪪 Identity Provider', 'validasi token', 'dashed'], ['🚪 API Gateway', '💼 Core services\n(domain kita)'], ['💼 Core services\n(domain kita)', '🔌 PG Adapter ×3'], ['💼 Core services\n(domain kita)', '🔌 Bank SFTP\nsettlement'], ['💼 Core services\n(domain kita)', '🔌 SOAP core\nbanking (ACL)'], ['💼 Core services\n(domain kita)', '🔁 CDC → DWH']],
    },
    experiment: {
      goal: 'Mengintegrasikan provider pembayaran dan notifikasi simulasi dengan pola yang tangguh, memasang API gateway & IdP, dan melakukan integration architecture review.',
      steps: [
        'Buat 2 provider pembayaran simulasi (WireMock/Go kecil) dengan format berbeda, latency acak, error 5%, dan webhook bertanda tangan. Buat adapter + contract test untuk masing-masing.',
        'Buat provider notifikasi simulasi; kirim lewat queue dengan retry dan DLQ.',
        'Simulasikan file settlement CSV harian via SFTP (container atmoz/sftp) dan job import yang idempotent + rekonsiliasi.',
        'Pasang Kong/Traefik sebagai API gateway (rate limit, auth) dan Keycloak sebagai IdP untuk dashboard admin.',
        'Gambar peta integrasi dan lakukan review: setiap integrasi memiliki pemilik, SLA provider, timeout, retry, idempotency, monitoring, dan rencana saat provider down.',
      ],
      code: {
        lang: 'php',
        src: `// Anti-corruption layer: domain kita tidak pernah melihat format provider
final class XenditLikeAdapter implements PaymentGateway
{
    public function charge(Money $amount, string $ref): ChargeResult
    {
        $res = $this->http->timeout(3)->retry(2, 200, throw: false)
            ->withHeaders(['Idempotency-Key' => $ref])
            ->post('/v2/charges', ['amount' => $amount->cents / 100, 'external_id' => $ref]);

        return match (true) {
            $res->successful() && $res['status'] === 'SUCCEEDED' => ChargeResult::succeeded($res['id']),
            $res->successful() && $res['status'] === 'PENDING'   => ChargeResult::pending($res['id']),
            $res->clientError()                                  => ChargeResult::rejected($res['error_code']),
            default                                              => ChargeResult::unknown(), // → rekonsiliasi
        };
    }
}`,
      },
      expected: 'Integrasi yang konsisten (format error, retry, idempotency, monitoring), domain yang bersih dari format pihak luar, dan dokumen review integrasi.',
    },
    pitfalls: [
      'Logika bisnis ditaruh di API gateway atau ESB.',
      'Memperlakukan status "unknown" dari provider sebagai gagal tanpa rekonsiliasi.',
      'Integrasi file tanpa idempotency: file yang sama diproses dua kali.',
    ],
    quiz: [
      { q: 'Fungsi yang tepat untuk API gateway adalah…', options: ['Menghitung biaya transfer', 'Autentikasi token, rate limiting, routing, logging', 'Menyimpan saldo', 'Menjalankan saga'], answer: 1, why: 'Gateway menangani concern lintas service di tepi, bukan logika domain.' },
      { q: 'Strangler fig pattern digunakan untuk…', options: ['Mengenkripsi data legacy', 'Mengganti sistem lama secara bertahap dengan sistem baru di sampingnya', 'Mempercepat query', 'Membuat backup'], answer: 1, why: 'Fungsi dialihkan sedikit demi sedikit sampai sistem lama bisa dipensiunkan.' },
      { q: 'Settlement harian berisi jutaan baris dari bank paling cocok diintegrasikan dengan…', options: ['Satu request API per transaksi secara real-time', 'File/batch integration dengan validasi, idempotency per file, dan rekonsiliasi', 'WebSocket', 'Email'], answer: 1, why: 'Volume besar dan periodik cocok dengan pola batch.' },
      { q: 'Kritik utama terhadap ESB yang terlalu pintar adalah…', options: ['Terlalu murah', 'Menjadi pusat logika yang rapuh dan bottleneck organisasi', 'Tidak bisa mengirim pesan', 'Tidak mendukung XML'], answer: 1, why: 'Logika tersebar di bus tengah yang dikelola satu tim sehingga perubahan lambat.' },
      { q: 'Untuk komunikasi machine-to-machine antar sistem internal, autentikasi yang tepat adalah…', options: ['Username/password user admin', 'OAuth client credentials atau mTLS', 'Tanpa autentikasi karena internal', 'Cookie session'], answer: 1, why: 'Identitas mesin harus terpisah, terbatas scope-nya, dan bisa dirotasi.' },
    ],
  },
  {
    title: 'Architecture Decision',
    summary: 'ADR, architecture fitness functions, architecture review, dan technical debt: membuat keputusan arsitektur yang konsisten, terdokumentasi, dan terjaga secara otomatis.',
    brief: { case: 'Tim berbeda menggunakan pendekatan berbeda', theory: 'ADR, architecture fitness functions, architecture review, technical debt', experiment: 'Buat ADR dan automated architecture checks', assessment: 'Architecture defense' },
    analogy: {
      emoji: '⚖️',
      title: 'Yurisprudensi di pengadilan',
      story: [
        'Hakim tidak memutus perkara dari nol setiap kali. Mereka merujuk **putusan sebelumnya** (yurisprudensi): apa kasusnya, apa putusannya, dan **apa pertimbangannya**. Hakim berikutnya bisa mengikuti atau membuat putusan berbeda, tapi harus menjelaskan kenapa kondisinya berbeda.',
        'Tim engineering yang tidak mencatat keputusan akan terus mengulang perdebatan yang sama ("kenapa kita pakai PostgreSQL, bukan MongoDB?") atau mengubah keputusan tanpa tahu konteks aslinya. **ADR** adalah yurisprudensi arsitektur.',
        'Dan aturan yang hanya ditulis tidak cukup. Seperti **alat ukur kalibrasi** di pabrik yang otomatis menolak produk di luar toleransi, **fitness function** adalah tes otomatis yang memastikan arsitektur tetap sesuai keputusan, misalnya "module Transfer tidak boleh mengakses tabel module Account" atau "P95 transfer < 300 ms".',
      ],
      map: [
        ['Putusan + pertimbangan hakim', '**Architecture Decision Record**'],
        ['Putusan baru yang menggantikan', 'ADR **superseded**'],
        ['Alat ukur kalibrasi otomatis', '**Architecture fitness function**'],
        ['Sidang banding', '**Architecture review**'],
        ['Utang yang berbunga', '**Technical debt**'],
      ],
    },
    case: {
      story: 'Lima tim mengembangkan bagian berbeda dari sistem. Tim A memakai REST dengan format error sendiri, tim B gRPC, tim C memanggil database tim A langsung "karena lebih cepat". Dua tim memakai library logging berbeda tanpa trace ID. Setiap kali engineer senior keluar, alasan di balik desain lama ikut hilang. Daftar "hal yang harus diperbaiki nanti" mencapai 300 item tanpa prioritas.',
      questions: [
        'Keputusan mana yang harus distandarkan di seluruh organisasi, dan mana yang boleh bebas per tim?',
        'Bagaimana mencegah tim C kembali mengakses database tim lain?',
        'Bagaimana memprioritaskan 300 item technical debt?',
        'Seperti apa proses architecture review yang tidak menjadi birokrasi?',
      ],
    },
    theory: [
      {
        h: 'Architecture Decision Record',
        body: 'Satu file Markdown per keputusan signifikan, disimpan di repo, dinomori, dan **immutable** (keputusan baru menggantikan yang lama dengan status *superseded by ADR-0xx*). Format populer (Michael Nygard / MADR):',
        points: [
          '**Judul** dan **status** (proposed, accepted, deprecated, superseded).',
          '**Konteks**: kekuatan dan constraint yang berlaku saat itu.',
          '**Keputusan**: apa yang dipilih, dalam kalimat aktif.',
          '**Alternatif** yang dipertimbangkan dan alasan penolakannya.',
          '**Konsekuensi**: positif, negatif, dan risiko; apa yang menjadi lebih mudah dan lebih sulit.',
        ],
      },
      {
        h: 'Architecture fitness functions',
        body: 'Fitness function (dari buku *Building Evolutionary Architectures*) adalah mekanisme **objektif dan otomatis** untuk menilai karakteristik arsitektur. Contoh: test dependency antar module (deptrac/Pest Arch), batas kompleksitas siklomatik, test kontrak API (tidak ada breaking change), threshold performa di CI (k6), scan keamanan tanpa temuan high, larangan import library tertentu. Fitness function mengubah keputusan arsitektur menjadi **penjaga otomatis** di pipeline.',
      },
      {
        h: 'Architecture review yang ringan',
        body: 'Review dibutuhkan untuk keputusan yang mahal diubah (one-way door), bukan untuk semuanya. Gunakan template RFC/design doc singkat, minta umpan balik asinkron, batasi waktu, dan akhiri dengan ADR. Pusatkan perhatian pada **quality attributes dan trade-off** (metode seperti ATAM), bukan selera pribadi.\n\nTentukan "paved road": standar yang dianjurkan (format error, logging, observability, auth) dengan template siap pakai, sehingga cara yang benar adalah cara yang paling mudah.',
      },
      {
        h: 'Technical debt',
        body: 'Technical debt adalah biaya masa depan akibat jalan pintas hari ini, disengaja maupun tidak (**technical debt quadrant**: reckless/prudent × deliberate/inadvertent). Kelola seperti utang finansial: catat di backlog dengan **dampak** (bunga: seberapa sering memperlambat/menyebabkan insiden) dan **biaya pelunasan**, prioritaskan yang bunganya tinggi dan biayanya rendah, dan alokasikan kapasitas rutin (misal 15–20% per sprint).',
      },
    ],
    diagram: {
      title: 'Dari keputusan ke penjaga otomatis',
      rows: [['💡 Masalah arsitektur'], [['📝 RFC / design doc\n+ review', 'accent']], [['📄 ADR-0007 accepted', 'good']], [['🤖 Fitness function di CI\n(deptrac, k6, contract test)', 'warn']], ['✅ PR lolos', ['⛔ PR melanggar → gagal', 'bad']]],
      edges: [['💡 Masalah arsitektur', '📝 RFC / design doc\n+ review'], ['📝 RFC / design doc\n+ review', '📄 ADR-0007 accepted'], ['📄 ADR-0007 accepted', '🤖 Fitness function di CI\n(deptrac, k6, contract test)', 'otomatisasi'], ['🤖 Fitness function di CI\n(deptrac, k6, contract test)', '✅ PR lolos'], ['🤖 Fitness function di CI\n(deptrac, k6, contract test)', '⛔ PR melanggar → gagal']],
    },
    experiment: {
      goal: 'Menulis ADR untuk keputusan-keputusan utama project, mengubah sebagian menjadi fitness function otomatis, dan mempertahankannya dalam architecture defense.',
      steps: [
        'Tulis 5 ADR: modular monolith, PostgreSQL sebagai sumber kebenaran, RabbitMQ + outbox untuk event, format error API standar (RFC 9457 Problem Details), OpenTelemetry untuk observability.',
        'Buat fitness function: aturan dependency module (Pest Arch/deptrac), test bahwa semua response error mengikuti Problem Details, k6 threshold di CI, dan larangan query lintas skema module.',
        'Inventaris technical debt project (minimal 15 item) dengan skor dampak × frekuensi dan biaya; pilih 3 untuk dilunasi.',
        'Tulis satu RFC untuk perubahan besar (misal memisahkan Ledger menjadi service) lengkap dengan alternatif dan trade-off.',
        'Architecture defense: presentasikan RFC 15 menit ke AI yang berperan sebagai reviewer skeptis, dan catat pertanyaan yang tidak bisa kamu jawab.',
      ],
      code: {
        lang: 'markdown',
        src: `# ADR-0004: Format error API memakai RFC 9457 (Problem Details)

Status: Accepted (2026-11-28)

## Konteks
Lima tim memakai format error berbeda; client mobile harus menangani 5 bentuk JSON.
Kita butuh format yang konsisten, mendukung kode error mesin, dan ber-standar.

## Keputusan
Semua API HTTP mengembalikan error dengan Content-Type application/problem+json:
{ "type", "title", "status", "detail", "instance", "code", "trace_id" }

## Alternatif
- Format internal sendiri: fleksibel, tapi tidak ada tooling & perlu didokumentasikan sendiri.
- gRPC status untuk semua: tidak cocok untuk API publik berbasis REST.

## Konsekuensi
+ Client cukup satu error handler; trace_id memudahkan support.
− Migrasi endpoint lama butuh ±2 sprint; versi lama dipertahankan sampai v2.
Fitness function: tests/Arch/ErrorFormatTest.php gagal jika ada error non-problem+json.`,
      },
      expected: 'Keputusan arsitektur terdokumentasi dengan alasan, sebagian dijaga otomatis oleh CI, technical debt terprioritaskan, dan kamu bisa mempertahankan desain di depan reviewer.',
    },
    pitfalls: [
      'ADR ditulis setelah bertahun-tahun sebagai formalitas, tanpa alternatif dan konsekuensi.',
      'Menyeragamkan semua hal sehingga tim kehilangan otonomi untuk keputusan yang mudah dibalik.',
      'Technical debt dicatat tanpa dampak sehingga tidak pernah diprioritaskan.',
    ],
    quiz: [
      { q: 'Bagian ADR yang paling sering dilupakan padahal paling berharga adalah…', options: ['Judul', 'Konteks, alternatif, dan konsekuensi', 'Tanggal', 'Nama penulis'], answer: 1, why: 'Tanpa itu, pembaca masa depan tidak tahu kenapa keputusan diambil.' },
      { q: 'Architecture fitness function adalah…', options: ['Rapat bulanan arsitek', 'Pengukuran objektif dan otomatis atas karakteristik arsitektur', 'Diagram C4', 'Dokumen requirement'], answer: 1, why: 'Fitness function mengotomatiskan penjagaan keputusan arsitektur.' },
      { q: 'Keputusan arsitektur lama tidak lagi berlaku. Yang dilakukan pada ADR lama adalah…', options: ['Menghapusnya', 'Mengedit isinya', 'Menandainya superseded dan menautkan ke ADR baru', 'Membiarkan tanpa perubahan'], answer: 2, why: 'Sejarah keputusan tetap tersimpan, dengan jejak penggantinya.' },
      { q: 'Prioritas pelunasan technical debt sebaiknya berdasarkan…', options: ['Item yang paling lama', 'Dampak/bunga (frekuensi memperlambat atau menyebabkan insiden) dibanding biaya pelunasan', 'Item yang paling mudah', 'Pilihan acak'], answer: 1, why: 'Seperti utang finansial: lunasi yang bunganya paling mahal.' },
      { q: 'Architecture review paling dibutuhkan untuk…', options: ['Setiap perubahan nama variabel', 'Keputusan yang mahal atau sulit dibalik (one-way door)', 'Perubahan CSS', 'Perubahan teks UI'], answer: 1, why: 'Keputusan yang mudah dibalik bisa diambil cepat oleh tim.' },
    ],
  },
]
