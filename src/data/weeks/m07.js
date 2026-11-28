// Bulan 7 — Distributed Systems Fundamentals
export default [
  {
    title: 'Distributed Computing',
    summary: 'Distributed nodes, partial failure, network partition, latency, dan clock skew: kenapa dua komputer jauh lebih sulit daripada satu.',
    brief: { case: 'Dua server menghasilkan data berbeda', theory: 'Distributed nodes, partial failure, network partition, latency, clock skew', experiment: 'Simulasi dua service dengan network delay', assessment: 'Jelaskan sumber ketidakkonsistenan' },
    analogy: {
      emoji: '✉️',
      title: 'Koordinasi lewat surat pos',
      story: [
        'Bayangkan dua kantor cabang yang hanya bisa berkomunikasi lewat **surat pos**. Surat bisa terlambat, hilang, atau datang tidak berurutan. Kalau kantor A tidak menerima balasan dari kantor B, A **tidak tahu** apakah: suratnya hilang, B sedang sibuk, B sudah membalas tapi balasannya hilang, atau kantor B kebakaran.',
        'Selain itu, **jam dinding** di kedua kantor tidak pernah benar-benar sama. Kalau A mencatat "kejadian pukul 10:00:01" dan B mencatat "pukul 10:00:00", belum tentu kejadian di B terjadi duluan.',
        'Inilah sistem terdistribusi: kumpulan komputer yang bekerja sama hanya lewat pesan di jaringan yang tidak andal. Satu komputer bisa mati sementara yang lain tetap hidup (**partial failure**), dan kamu harus mendesain sistem yang tetap benar di tengah ketidakpastian itu.',
      ],
      map: [
        ['Kantor cabang', '**Node** / service'],
        ['Surat pos', '**Pesan jaringan** (HTTP, gRPC, queue)'],
        ['Surat terlambat/hilang', '**Latency, packet loss, timeout**'],
        ['Jalan antar kantor terputus', '**Network partition**'],
        ['Satu kantor kebakaran, lainnya tetap buka', '**Partial failure**'],
        ['Jam dinding berbeda', '**Clock skew**'],
      ],
    },
    case: {
      story: 'Sistem dipecah menjadi Account Service dan Transfer Service, masing-masing dengan database sendiri. Suatu sore, jaringan antar datacenter tersendat 40 detik. Hasilnya: beberapa transfer tercatat "sukses" di Transfer Service tapi saldo di Account Service tidak berubah; beberapa lainnya tercatat dua kali karena di-retry. Laporan urutan transaksi juga kacau karena timestamp dari dua server tidak sinkron hingga 2 detik.',
      questions: [
        'Pada monolith dengan satu database, kenapa masalah ini tidak terjadi?',
        'Ketika Transfer Service tidak mendapat respons dari Account Service, kemungkinan apa saja yang sebenarnya terjadi?',
        'Kenapa memakai timestamp server untuk menentukan urutan kejadian berbahaya?',
        'Asumsi apa tentang jaringan yang diam-diam dipegang oleh developer?',
      ],
    },
    theory: [
      {
        h: 'Fallacies of distributed computing',
        body: 'Delapan asumsi keliru yang sering dipegang developer (Peter Deutsch dkk): jaringan **andal**; latency **nol**; bandwidth **tak terbatas**; jaringan **aman**; topologi **tidak berubah**; ada **satu administrator**; biaya transport **nol**; jaringan **homogen**. Setiap asumsi itu, jika dipegang, menjadi sumber bug produksi.',
      },
      {
        h: 'Partial failure dan ketidakpastian',
        body: 'Pada satu mesin, fungsi biasanya berhasil atau gagal. Pada sistem terdistribusi ada hasil ketiga: **tidak tahu**. Request bisa hilang sebelum sampai, diproses tapi responsnya hilang, atau masih diproses saat timeout. Karena itu operasi lintas jaringan harus dirancang **aman untuk diulang** (idempotent) dan sistem harus bisa **merekonsiliasi** keadaannya.',
        points: [
          '**Network partition**: node-node terpisah menjadi kelompok yang tidak bisa saling bicara, tapi masing-masing tetap hidup.',
          'Node yang lambat tidak bisa dibedakan dari node yang mati, hanya dari sudut pandang timeout.',
          'GC pause panjang bisa membuat node "menghilang" lalu kembali dengan anggapan ia masih pemimpin.',
        ],
      },
      {
        h: 'Waktu dan urutan',
        body: 'Jam di setiap server bergeser (**clock drift**) dan NTP hanya mengurangi, tidak menghilangkan, perbedaan (**clock skew**). Jam bahkan bisa **mundur** saat disinkronkan. Akibatnya, "last write wins" berdasarkan timestamp bisa menghapus tulisan yang sebenarnya lebih baru.',
        points: [
          'Gunakan **monotonic clock** untuk mengukur durasi, bukan wall clock.',
          'Untuk urutan, gunakan **sequence dari satu sumber** (database sequence, offset Kafka) atau **logical clock** (Lamport clock, vector clock).',
          'Lamport clock: setiap node menaikkan counter saat ada kejadian, dan saat menerima pesan mengambil `max(lokal, pesan) + 1`. Ia menjamin urutan sebab-akibat, bukan urutan waktu nyata.',
        ],
      },
    ],
    diagram: {
      title: 'Tiga kemungkinan di balik satu timeout',
      rows: [['💸 Transfer Service\nkirim debit'], [['📭 Request hilang\nbelum diproses', 'warn'], ['📬 Diproses,\nrespons hilang', 'bad'], ['🐢 Masih diproses\n(lambat)', 'warn']], [['⌛ Yang terlihat: TIMEOUT', 'accent']]],
      edges: [['💸 Transfer Service\nkirim debit', '📭 Request hilang\nbelum diproses'], ['💸 Transfer Service\nkirim debit', '📬 Diproses,\nrespons hilang'], ['💸 Transfer Service\nkirim debit', '🐢 Masih diproses\n(lambat)'], ['📭 Request hilang\nbelum diproses', '⌛ Yang terlihat: TIMEOUT'], ['📬 Diproses,\nrespons hilang', '⌛ Yang terlihat: TIMEOUT'], ['🐢 Masih diproses\n(lambat)', '⌛ Yang terlihat: TIMEOUT']],
      caption: 'Pengirim tidak bisa membedakan ketiganya. Desain harus aman untuk semua kemungkinan.',
    },
    experiment: {
      goal: 'Merasakan langsung partial failure, latency, dan clock skew dengan dua service Go di Docker.',
      steps: [
        'Buat dua service Go: `account` (menyimpan saldo) dan `transfer` (memanggil account via HTTP untuk debit/kredit).',
        'Jalankan di docker-compose dan tambahkan delay/packet loss dengan Toxiproxy atau `tc netem` (mis. 300 ms ± 200 ms, 5% loss).',
        'Kirim 1.000 transfer dengan timeout 500 ms dan retry naif. Hitung: transfer gagal, transfer ganda, dan selisih saldo total.',
        'Pisahkan jaringan kedua container (partition) selama 30 detik saat beban berjalan, lalu sambungkan kembali. Catat keadaan data.',
        'Atur jam salah satu container mundur 2 detik (libfaketime) dan tunjukkan bagaimana urutan berbasis timestamp menjadi salah.',
      ],
      code: {
        lang: 'yaml',
        src: `# docker-compose.yml (potongan)
services:
  toxiproxy:
    image: ghcr.io/shopify/toxiproxy:2.9.0
    ports: ["8474:8474"]
  account:
    build: ./account
  transfer:
    build: ./transfer
    environment:
      ACCOUNT_URL: http://toxiproxy:9000   # lewat proxy yang bisa disabotase

# Tambahkan latency & partition:
# toxiproxy-cli create -l 0.0.0.0:9000 -u account:8080 account
# toxiproxy-cli toxic add -t latency -a latency=300 -a jitter=200 account
# toxiproxy-cli toggle account   # putus/sambung = network partition`,
      },
      expected: 'Dengan jaringan sempurna semuanya terlihat benar. Begitu ada delay, loss, dan partition: muncul transfer ganda, transfer setengah jalan, dan urutan yang salah. Ini motivasi untuk idempotency, saga, dan outbox di bulan depan.',
    },
    pitfalls: [
      'Mengira memecah monolith menjadi service otomatis membuat sistem lebih andal.',
      'Memperlakukan timeout sebagai kegagalan pasti.',
      'Memakai timestamp dari beberapa server untuk menentukan urutan transaksi.',
    ],
    quiz: [
      { q: 'Partial failure berarti…', options: ['Seluruh sistem mati', 'Sebagian komponen gagal sementara yang lain tetap berjalan', 'Server restart', 'Database penuh'], answer: 1, why: 'Ciri khas sistem terdistribusi: kegagalan tidak bersifat semua-atau-tidak-sama-sekali.' },
      { q: 'Service A tidak menerima respons dari B dalam batas waktu. Yang bisa A simpulkan dengan pasti adalah…', options: ['B mati', 'Request tidak sampai', 'A tidak tahu apakah B sudah memproses request', 'B memproses request dua kali'], answer: 2, why: 'Timeout hanya memberi tahu bahwa respons tidak datang tepat waktu.' },
      { q: 'Mengapa "last write wins" berbasis timestamp server berbahaya?', options: ['Timestamp memakan banyak storage', 'Clock skew dapat membuat tulisan yang lebih baru dianggap lebih lama dan terbuang', 'Timestamp tidak bisa diindex', 'Timestamp selalu UTC'], answer: 1, why: 'Jam antar server tidak pernah sinkron sempurna dan bisa mundur.' },
      { q: 'Untuk mengukur durasi request di dalam satu proses, sebaiknya memakai…', options: ['Wall clock', 'Monotonic clock', 'Timestamp database', 'Jam client'], answer: 1, why: 'Monotonic clock tidak mundur saat sinkronisasi NTP.' },
      { q: 'Salah satu "fallacies of distributed computing" adalah anggapan bahwa…', options: ['Jaringan bisa gagal', 'Latency adalah nol', 'Server punya CPU', 'Database punya index'], answer: 1, why: 'Latency selalu ada dan bervariasi; mengabaikannya menyebabkan desain yang rapuh.' },
    ],
  },
  {
    title: 'Consistency Models',
    summary: 'Strong consistency, eventual consistency, linearizability, dan CAP theorem: memilih seberapa "segar" data yang harus dilihat user, dan berapa harganya.',
    brief: { case: 'Saldo berbeda pada dua replica', theory: 'Strong consistency, eventual consistency, linearizability, CAP theorem', experiment: 'Simulasi database replication dan stale reads', assessment: 'Tentukan consistency requirement' },
    analogy: {
      emoji: '📰',
      title: 'Papan pengumuman di banyak gedung',
      story: [
        'Sebuah kampus punya **papan pengumuman** di setiap gedung. Saat ada pengumuman baru, petugas menempelkannya di gedung pusat, lalu kurir membawanya ke gedung lain. Selama kurir di perjalanan, mahasiswa di gedung B masih membaca pengumuman lama. Lama-lama semua papan **akan** sama: itu **eventual consistency**.',
        'Kalau pengumumannya "kuliah dipindah ke ruang 301", terlambat 5 menit tidak masalah. Tapi kalau "sisa kursi beasiswa: 1", dua mahasiswa di gedung berbeda bisa sama-sama mendaftar. Untuk informasi seperti itu, semua orang harus membaca dari **satu papan resmi**: **strong consistency**, dengan konsekuensi antrean lebih panjang dan papan itu menjadi titik kritis.',
      ],
      map: [
        ['Papan di gedung pusat', '**Primary / leader** database'],
        ['Papan di gedung lain', '**Replica / follower**'],
        ['Kurir di perjalanan', '**Replication lag**'],
        ['Membaca pengumuman lama', '**Stale read**'],
        ['Semua papan akhirnya sama', '**Eventual consistency**'],
        ['Satu papan resmi untuk hal kritis', '**Strong consistency / linearizability**'],
      ],
    },
    case: {
      story: 'Untuk mengurangi beban, tim mengarahkan semua query baca ke read replica. Keluhan pun berdatangan: user transfer Rp1 juta, lalu halaman saldo masih menampilkan saldo lama; user mengira transfer gagal lalu mengulanginya. Yang lebih parah: validasi "saldo cukup" juga membaca dari replica, sehingga dua penarikan berurutan cepat sama-sama lolos.',
      questions: [
        'Kenapa replica menampilkan data lama?',
        'Data mana yang boleh dibaca dari replica dan mana yang tidak?',
        'Apa itu "read-your-writes" dan bagaimana mewujudkannya?',
        'Bagaimana CAP theorem menjelaskan pilihan sulit saat jaringan antar datacenter putus?',
      ],
    },
    theory: [
      {
        h: 'Spektrum consistency',
        body: 'Consistency model adalah **kontrak** antara sistem dan pemakainya tentang data apa yang bisa terlihat.',
        points: [
          '**Linearizability (strong)**: sistem berperilaku seolah hanya ada satu salinan data; setelah tulis berhasil, semua pembaca melihat nilai baru. Mahal dan butuh koordinasi.',
          '**Sequential/causal consistency**: urutan sebab-akibat dijaga (balasan komentar tidak muncul sebelum komentarnya).',
          '**Read-your-writes**: user selalu melihat tulisannya sendiri (penting untuk UX).',
          '**Monotonic reads**: user tidak melihat data "mundur" ke versi lebih lama.',
          '**Eventual consistency**: jika tidak ada tulisan baru, semua replica akhirnya sama. Tidak ada jaminan kapan.',
        ],
      },
      {
        h: 'CAP dan PACELC',
        body: '**CAP**: saat terjadi **P**artition jaringan, sistem harus memilih antara **C**onsistency (tolak request agar tidak menyajikan data salah) atau **A**vailability (layani request walau mungkin data basi). Karena partisi pasti terjadi di sistem terdistribusi, pilihan sebenarnya adalah C atau A **saat partisi**.\n\n**PACELC** melengkapinya: **E**lse (saat normal), pilih antara **L**atency rendah atau **C**onsistency. Replikasi sinkron = konsisten tapi lebih lambat; asinkron = cepat tapi bisa stale.',
      },
      {
        h: 'Memilih consistency per kebutuhan',
        body: 'Consistency bukan pilihan global untuk satu sistem, melainkan **per jenis data/operasi**.',
        points: [
          'Validasi saldo, stok, keputusan uang → **baca dari primary** dalam transaksi (strong).',
          'Halaman saldo setelah user transfer → read-your-writes: baca dari primary selama N detik setelah user menulis, atau gunakan "sticky" ke primary (Laravel `sticky => true`).',
          'Laporan bulanan, katalog, statistik → replica (eventual) boleh.',
          'Tentukan **toleransi staleness** secara eksplisit, misalnya "dashboard boleh terlambat ≤ 30 detik".',
        ],
      },
    ],
    diagram: {
      title: 'Replikasi asinkron dan stale read',
      rows: [['📝 Write: saldo = 4 jt'], [['🗄️ Primary\nsaldo = 4 jt', 'good']], [['🗄️ Replica 1\nsaldo = 4 jt', 'good'], ['🗄️ Replica 2\nsaldo = 5 jt (lag)', 'bad']], ['👀 Read via replica 2\n→ data basi']],
      edges: [['📝 Write: saldo = 4 jt', '🗄️ Primary\nsaldo = 4 jt'], ['🗄️ Primary\nsaldo = 4 jt', '🗄️ Replica 1\nsaldo = 4 jt', 'WAL'], ['🗄️ Primary\nsaldo = 4 jt', '🗄️ Replica 2\nsaldo = 5 jt (lag)', 'WAL tertunda', 'dashed'], ['🗄️ Replica 2\nsaldo = 5 jt (lag)', '👀 Read via replica 2\n→ data basi']],
    },
    experiment: {
      goal: 'Membangun primary + replica PostgreSQL, mengukur replication lag, mereproduksi stale read, dan menerapkan read-your-writes.',
      steps: [
        'Jalankan PostgreSQL primary dan satu streaming replica dengan docker-compose (image bitnami/postgresql mendukung variabel replikasi).',
        'Ukur lag dengan `SELECT now() - pg_last_xact_replay_timestamp();` di replica saat beban tulis tinggi.',
        'Tambahkan delay buatan (`recovery_min_apply_delay = 2s` di replica) agar stale read mudah terlihat.',
        'Konfigurasi Laravel read/write connection. Buktikan: setelah transfer, GET saldo dari replica masih menampilkan nilai lama.',
        'Terapkan `sticky => true` dan pastikan validasi saldo selalu memakai primary (`DB::connection()->...->useWritePdo()` atau `lockForUpdate`). Tulis tabel consistency requirement per endpoint.',
      ],
      code: {
        lang: 'php',
        src: `// config/database.php
'pgsql' => [
    'read'  => ['host' => [env('DB_READ_HOST')]],
    'write' => ['host' => [env('DB_WRITE_HOST')]],
    'sticky' => true,   // setelah request menulis, baca berikutnya di request yang sama ke primary
    // ...
],

// Validasi uang: selalu primary + lock
DB::transaction(function () use ($id, $amount) {
    $acc = Account::whereKey($id)->lockForUpdate()->firstOrFail(); // FOR UPDATE → primary
    if ($acc->balance < $amount) throw new InsufficientBalance();
    // ...
});`,
      },
      expected: 'Lag terukur dalam milidetik saat normal dan membesar saat beban tinggi; stale read tereproduksi; read-your-writes menghilangkan kebingungan user tanpa memindahkan semua beban baca ke primary.',
    },
    pitfalls: [
      'Mengarahkan semua query baca ke replica tanpa memilah mana yang butuh data terbaru.',
      'Melakukan validasi bisnis kritis (saldo, stok) dari replica atau cache.',
      'Tidak memonitor replication lag, padahal lag bisa membesar diam-diam.',
    ],
    quiz: [
      { q: 'User baru transfer lalu halaman saldo menampilkan saldo lama. Penyebab paling mungkin…', options: ['Deadlock', 'Membaca dari replica yang tertinggal (replication lag)', 'Index rusak', 'Cache stampede'], answer: 1, why: 'Replika asinkron belum menerima perubahan terbaru dari primary.' },
      { q: 'Jaminan bahwa user selalu melihat perubahan yang ia buat sendiri disebut…', options: ['Eventual consistency', 'Read-your-writes', 'Linearizability global', 'Monotonic writes'], answer: 1, why: 'Read-your-writes adalah jaminan per user/sesi, lebih murah daripada strong consistency global.' },
      { q: 'Menurut CAP, saat terjadi network partition, sistem harus memilih antara…', options: ['Latency dan throughput', 'Consistency dan availability', 'CPU dan memori', 'Replica dan primary'], answer: 1, why: 'Menolak request (C) atau melayani dengan risiko data tidak konsisten (A).' },
      { q: 'Data mana yang paling aman dibaca dari read replica?', options: ['Saldo untuk validasi penarikan', 'Stok untuk checkout', 'Laporan transaksi bulan lalu', 'Status pembayaran sebelum mengirim barang'], answer: 2, why: 'Data historis yang tidak berubah toleran terhadap lag beberapa detik.' },
      { q: 'PACELC menambahkan pertimbangan bahwa saat kondisi normal, sistem memilih antara…', options: ['Availability dan partition', 'Latency dan consistency', 'Security dan performance', 'SQL dan NoSQL'], answer: 1, why: 'Replikasi sinkron menambah latency; asinkron mengurangi latency tapi melemahkan consistency.' },
    ],
  },
  {
    title: 'Service Communication',
    summary: 'REST, gRPC, synchronous vs asynchronous, timeout, retry, dan exponential backoff: cara service saling bicara tanpa saling menjatuhkan.',
    brief: { case: 'Service saling bergantung dan sering timeout', theory: 'REST, gRPC, synchronous vs asynchronous, timeout, retry, backoff', experiment: 'Buat komunikasi antarservice', assessment: 'Uji timeout dan retry behavior' },
    analogy: {
      emoji: '📞',
      title: 'Telepon vs pesan WhatsApp',
      story: [
        '**Komunikasi sinkron** seperti **menelepon**: kamu menunggu di saluran sampai lawan bicara menjawab. Cepat jika ia ada, tapi kalau ia sibuk, kamu tertahan dan tidak bisa melakukan hal lain. Kalau rantai teleponnya panjang (A menelepon B, B menelepon C, C menelepon D), satu orang yang lambat membuat semua orang menunggu.',
        '**Komunikasi asinkron** seperti **mengirim pesan WhatsApp**: kamu kirim, lalu lanjut bekerja. Balasan datang kapan pun. Lebih tahan terhadap orang yang sibuk, tapi kamu tidak langsung tahu hasilnya.',
        'Dan kalau telepon tidak diangkat? Jangan menelepon ulang **setiap detik** tanpa henti; itu namanya meneror. Tunggu 1 detik, lalu 2, lalu 4, lalu 8, dengan sedikit acak supaya tidak bersamaan dengan orang lain yang juga menelepon: **exponential backoff with jitter**.',
      ],
      map: [
        ['Menelepon dan menunggu', '**Synchronous** (REST, gRPC request-response)'],
        ['Mengirim pesan lalu lanjut kerja', '**Asynchronous** (message queue, event)'],
        ['Menutup telepon setelah 30 detik', '**Timeout**'],
        ['Menelepon ulang', '**Retry**'],
        ['Jeda makin lama + acak', '**Exponential backoff + jitter**'],
        ['Rantai telepon panjang', '**Call chain**: latency & kegagalan menumpuk'],
      ],
    },
    case: {
      story: 'Endpoint checkout memanggil berurutan: User Service → Promo Service → Payment Service → Notification Service, masing-masing via REST tanpa timeout dan dengan retry 3× langsung tanpa jeda. Suatu hari Notification Service melambat menjadi 20 detik. Dalam 2 menit, seluruh worker Payment dan Checkout habis menunggu, retry melipatgandakan beban ke Notification, dan checkout down total. Padahal notifikasi bukan bagian penting dari checkout.',
      questions: [
        'Kenapa service yang tidak kritis (notifikasi) bisa menjatuhkan checkout?',
        'Kenapa retry tanpa jeda memperburuk keadaan (retry storm)?',
        'Bagian mana yang sebaiknya sinkron dan mana yang asinkron?',
        'Bagaimana menentukan nilai timeout untuk setiap panggilan?',
      ],
    },
    theory: [
      {
        h: 'REST vs gRPC',
        body: '**REST/JSON over HTTP**: universal, mudah di-debug dengan curl, cocok untuk API publik. **gRPC**: kontrak ketat dengan Protocol Buffers, biner dan efisien, HTTP/2 multiplexing, streaming, dan code generation; cocok untuk komunikasi internal antar service yang intens. Apa pun pilihannya, kontrak API harus **versioned** dan perubahan harus kompatibel ke belakang.',
      },
      {
        h: 'Sinkron vs asinkron',
        body: 'Panggilan sinkron menciptakan **temporal coupling**: penelepon hanya sehat jika semua yang dipanggil sehat. Availability berantai dikalikan: 4 service dengan availability 99,9% → 99,6% untuk keseluruhan.',
        points: [
          'Gunakan **sinkron** jika penelepon benar-benar butuh jawaban untuk melanjutkan (cek saldo sebelum transfer).',
          'Gunakan **asinkron** untuk efek samping yang bisa menyusul (notifikasi, poin loyalty, analitik).',
          'Kurangi kedalaman call chain; hindari service A → B → C → D untuk satu request user.',
        ],
      },
      {
        h: 'Timeout, retry, dan backoff',
        body: '**Timeout** wajib di setiap panggilan, dan disetel dari data (misal sedikit di atas P99 dependency), bukan default library. Propagasikan **deadline**: jika user hanya punya sisa 800 ms, panggilan ke service berikutnya tidak boleh menunggu 5 detik.',
        points: [
          'Retry hanya untuk error yang **transien** (timeout, 503, connection reset), bukan 400/422.',
          'Retry hanya untuk operasi **idempotent**, atau yang dilengkapi idempotency key.',
          '**Exponential backoff + jitter**: `sleep = random(0, base × 2^attempt)` dengan batas maksimum.',
          '**Retry budget**: batasi persentase request yang boleh di-retry (misal 10%) agar retry tidak menjadi badai.',
          'Retry di banyak lapisan berlipat: 3 retry × 3 lapisan = 27× beban. Retry di satu lapisan saja.',
        ],
      },
    ],
    diagram: {
      title: 'Checkout: kritis sinkron, sisanya asinkron',
      rows: [['🛒 Checkout'], [['👤 User\n(sync, 300 ms)', 'accent'], ['💳 Payment\n(sync, 2 s)', 'accent']], [['📨 Queue / event bus', 'warn']], ['🔔 Notification', '🎁 Loyalty', '📊 Analytics']],
      edges: [['🛒 Checkout', '👤 User\n(sync, 300 ms)', 'timeout'], ['🛒 Checkout', '💳 Payment\n(sync, 2 s)', 'timeout'], ['🛒 Checkout', '📨 Queue / event bus', 'OrderPlaced'], ['📨 Queue / event bus', '🔔 Notification', '', 'dashed'], ['📨 Queue / event bus', '🎁 Loyalty', '', 'dashed'], ['📨 Queue / event bus', '📊 Analytics', '', 'dashed']],
      caption: 'Jika Notification lambat atau mati, checkout tetap berjalan; pesan menunggu di queue.',
    },
    experiment: {
      goal: 'Membangun komunikasi antarservice (REST dan gRPC) dan menguji perilaku timeout dan retry di bawah gangguan.',
      steps: [
        'Buat `account` service di Go dengan endpoint REST dan gRPC untuk `GetBalance` dan `Debit`.',
        'Dari Laravel (transfer), panggil REST dengan timeout 500 ms dan retry 2× dengan backoff + jitter hanya untuk error transien.',
        'Gunakan Toxiproxy: latency 2 detik pada 30% request. Bandingkan (a) tanpa timeout, (b) timeout tanpa retry, (c) timeout + retry naif tanpa jeda, (d) timeout + backoff + jitter. Ukur P95 dan beban di account service.',
        'Tunjukkan bahaya retry pada `Debit` tanpa idempotency key (saldo terpotong dua kali).',
        'Bandingkan ukuran payload dan latency REST vs gRPC untuk 10.000 panggilan.',
      ],
      code: {
        lang: 'go',
        src: `func withRetry(ctx context.Context, attempts int, base time.Duration, fn func(context.Context) error) error {
	var err error
	for i := 0; i < attempts; i++ {
		callCtx, cancel := context.WithTimeout(ctx, 500*time.Millisecond)
		err = fn(callCtx)
		cancel()
		if err == nil || !isTransient(err) {
			return err
		}
		// full jitter: acak antara 0 dan base*2^i, maksimal 2 detik
		backoff := time.Duration(rand.Int63n(int64(min(base<<i, 2*time.Second))))
		select {
		case <-time.After(backoff):
		case <-ctx.Done():
			return ctx.Err() // hormati deadline penelepon
		}
	}
	return err
}`,
      },
      expected: 'Tanpa timeout: worker habis dan semua request ikut lambat. Retry naif: beban ke service yang sakit berlipat. Backoff + jitter: beban terkendali dan pulih lebih cepat. Debit tanpa idempotency key: saldo terpotong ganda.',
    },
    pitfalls: [
      'Retry di setiap lapisan (client, gateway, service) sehingga berlipat ganda.',
      'Retry untuk operasi non-idempotent tanpa idempotency key.',
      'Memanggil service non-kritis secara sinkron di jalur utama request.',
    ],
    quiz: [
      { q: 'Retry yang langsung dikirim tanpa jeda oleh banyak client saat service melambat menyebabkan…', options: ['Pemulihan lebih cepat', 'Retry storm yang memperberat service yang sedang sakit', 'Cache hit', 'Deadlock database'], answer: 1, why: 'Beban berlipat tepat saat service paling tidak mampu menanganinya.' },
      { q: 'Jitter pada backoff bertujuan…', options: ['Membuat request lebih aman', 'Menyebarkan waktu retry agar client tidak serempak', 'Mengurangi ukuran payload', 'Menambah timeout'], answer: 1, why: 'Tanpa jitter, semua client retry di detik yang sama dan membentuk gelombang beban.' },
      { q: 'Error mana yang **tidak** layak di-retry?', options: ['503 Service Unavailable', 'Connection timeout', '422 Validation Error', 'Connection reset'], answer: 2, why: '422 adalah kesalahan input; mengulang dengan data sama akan selalu gagal.' },
      { q: 'Empat service berantai sinkron masing-masing 99,9% availability. Availability gabungan kira-kira…', options: ['99,9%', '99,6%', '96%', '99,99%'], answer: 1, why: '0,999⁴ ≈ 0,996.' },
      { q: 'Notifikasi setelah checkout sebaiknya dikirim…', options: ['Sinkron dalam transaksi checkout', 'Asinkron lewat queue/event', 'Tidak perlu dikirim', 'Lewat cron setiap jam'], answer: 1, why: 'Notifikasi tidak menentukan keberhasilan checkout; asinkron mencegah kegagalannya merambat.' },
    ],
  },
  {
    title: 'Message Broker',
    summary: 'Queue, pub/sub, acknowledgement, delivery semantics, dan dead letter queue: memastikan pesan tidak hilang ketika service mati.',
    brief: { case: 'Notification hilang ketika server mati', theory: 'Queue, pub/sub, acknowledgement, delivery semantics, dead letter queue', experiment: 'Integrasi RabbitMQ dan simulasi consumer failure', assessment: 'Analisis message delivery guarantee' },
    analogy: {
      emoji: '📦',
      title: 'Kantor pos dan tanda terima',
      story: [
        'Message broker seperti **kantor pos**. Pengirim (producer) tidak perlu tahu kapan penerima di rumah; cukup titipkan ke kantor pos. Kantor pos menyimpan paket dengan aman sampai diambil.',
        'Saat kurir (consumer) mengantar paket, ia meminta **tanda terima** (acknowledgement). Jika kurir kecelakaan sebelum mendapat tanda tangan, kantor pos menganggap paket belum terkirim dan **mengirim ulang** dengan kurir lain. Akibatnya, penerima bisa saja menerima paket yang sama **dua kali** (kalau kurir pertama sebenarnya sudah menyerahkan paket tapi belum sempat melapor).',
        'Paket yang alamatnya salah dan sudah dicoba diantar 5 kali tidak dibuang; ia ditaruh di **gudang paket bermasalah** (dead letter queue) untuk diperiksa petugas.',
      ],
      map: [
        ['Kantor pos', '**Message broker** (RabbitMQ, Kafka)'],
        ['Pengirim paket', '**Producer / publisher**'],
        ['Kurir', '**Consumer / worker**'],
        ['Tanda terima', '**Acknowledgement (ack)**'],
        ['Kirim ulang jika tanda terima tidak ada', '**Redelivery** → at-least-once'],
        ['Gudang paket bermasalah', '**Dead letter queue (DLQ)**'],
        ['Papan pengumuman untuk banyak orang', '**Pub/sub** (fanout/topic exchange)'],
      ],
    },
    case: {
      story: 'Notifikasi "transfer berhasil" dikirim dengan cara: setelah commit, aplikasi memanggil job queue berbasis database. Worker mengambil job, **menandainya selesai**, lalu mengirim email. Saat server worker di-restart untuk deploy, sekitar 300 notifikasi hilang. Setelah dipindah ke RabbitMQ dengan auto-ack, masalah serupa terjadi. Lalu tim mengubahnya ke manual ack, dan kini beberapa user menerima email yang sama dua kali.',
      questions: [
        'Kenapa menandai job selesai **sebelum** mengirim email menyebabkan kehilangan pesan?',
        'Apa beda auto-ack dan manual ack?',
        'Kenapa setelah memakai manual ack muncul duplikat? Apakah itu bug?',
        'Bagaimana menangani pesan yang selalu gagal diproses (poison message)?',
      ],
    },
    theory: [
      {
        h: 'Queue vs pub/sub',
        body: '**Queue (point-to-point)**: setiap pesan diproses oleh **satu** consumer; banyak consumer berbagi beban (competing consumers). Cocok untuk job/tugas. **Pub/sub**: satu pesan dikirim ke **banyak** subscriber, masing-masing dengan queue sendiri. Cocok untuk event (`TransferCompleted` didengar Notification, Audit, Fraud).\n\nDi RabbitMQ: producer mengirim ke **exchange** (direct, fanout, topic), exchange merutekan ke **queue** berdasarkan binding, consumer membaca dari queue.',
      },
      {
        h: 'Acknowledgement dan delivery semantics',
        body: 'Jaminan pengiriman bergantung pada **kapan** ack dikirim relatif terhadap pemrosesan.',
        points: [
          '**At-most-once**: ack sebelum/tanpa memproses (auto-ack). Tidak ada duplikat, tapi pesan bisa **hilang** jika consumer mati.',
          '**At-least-once**: ack **setelah** pemrosesan berhasil. Pesan tidak hilang, tapi bisa **terkirim ulang** (duplikat) jika consumer mati setelah memproses dan sebelum ack.',
          '**Exactly-once** end-to-end praktis tidak mungkin dijamin hanya oleh broker. Yang dilakukan sistem nyata: **at-least-once + consumer idempotent** = efek exactly-once.',
          'Sisi producer juga penting: gunakan **publisher confirms** dan queue/pesan **durable/persistent** agar pesan tidak hilang di broker.',
        ],
      },
      {
        h: 'Retry, DLQ, dan poison message',
        body: 'Pesan yang gagal diproses di-retry dengan jeda (delayed retry queue). Setelah N kali gagal, pindahkan ke **dead letter queue** agar tidak menyumbat antrean dan bisa diinvestigasi atau di-replay setelah bug diperbaiki. Pantau panjang queue, umur pesan tertua, dan jumlah pesan di DLQ sebagai metrik kesehatan.',
      },
      {
        h: 'Urutan pesan',
        body: 'Satu queue dengan satu consumer menjaga urutan, tapi begitu ada banyak consumer atau retry, urutan bisa berubah. Jika urutan penting (event untuk akun yang sama), rancang consumer agar toleran (cek versi/sequence) atau gunakan partisi berdasarkan key (Kafka, Minggu 30–32).',
      },
    ],
    diagram: {
      title: 'Pub/sub dengan ack dan DLQ di RabbitMQ',
      rows: [['💸 Transfer service\n(producer)'], [['🔀 Exchange: transfers\n(topic)', 'accent']], ['📥 q.notification', '📥 q.audit', '📥 q.fraud'], ['🔔 Notification worker', '🧾 Audit worker', ['☠️ DLQ\nsetelah 5× gagal', 'bad']]],
      edges: [['💸 Transfer service\n(producer)', '🔀 Exchange: transfers\n(topic)', 'publish + confirm'], ['🔀 Exchange: transfers\n(topic)', '📥 q.notification'], ['🔀 Exchange: transfers\n(topic)', '📥 q.audit'], ['🔀 Exchange: transfers\n(topic)', '📥 q.fraud'], ['📥 q.notification', '🔔 Notification worker', 'ack setelah sukses'], ['📥 q.audit', '🧾 Audit worker'], ['📥 q.notification', '☠️ DLQ\nsetelah 5× gagal', '', 'dashed']],
    },
    experiment: {
      goal: 'Mengintegrasikan RabbitMQ, membuktikan perbedaan at-most-once dan at-least-once dengan mematikan consumer, dan membangun DLQ.',
      steps: [
        'Tambahkan RabbitMQ (dengan management UI) ke docker-compose. Buat exchange topic `transfers` dan tiga queue durable.',
        'Producer mengirim 10.000 event `TransferCompleted` dengan publisher confirms dan pesan persistent.',
        'Consumer A memakai auto-ack; consumer B memakai manual ack setelah memproses. Matikan paksa (`kill -9`) masing-masing di tengah pemrosesan. Hitung pesan hilang dan pesan ganda.',
        'Buat consumer B idempotent: simpan `message_id` yang sudah diproses di tabel dengan UNIQUE constraint. Ulangi dan buktikan tidak ada efek ganda.',
        'Konfigurasi dead-letter exchange + retry dengan TTL, kirim pesan "beracun", dan pastikan berakhir di DLQ setelah 5 percobaan.',
      ],
      code: {
        lang: 'go',
        src: `msgs, _ := ch.Consume("q.notification", "", false /* autoAck=false */, false, false, false, nil)

for m := range msgs {
	var ev TransferCompleted
	if err := json.Unmarshal(m.Body, &ev); err != nil {
		m.Nack(false, false) // format rusak → langsung ke DLQ
		continue
	}
	// Idempotent: INSERT ... ON CONFLICT DO NOTHING pada processed_messages(message_id)
	first, err := markProcessed(ctx, m.MessageId)
	if err != nil {
		m.Nack(false, true) // error transien → antre ulang
		continue
	}
	if first {
		sendEmail(ev) // efek samping hanya sekali
	}
	m.Ack(false) // ack SETELAH berhasil → at-least-once
}`,
      },
      expected: 'Auto-ack kehilangan pesan saat consumer mati. Manual ack tidak kehilangan pesan tapi bisa menghasilkan duplikat, yang kemudian dinetralkan oleh consumer idempotent. Pesan beracun terkumpul di DLQ.',
    },
    pitfalls: [
      'Auto-ack untuk pesan yang penting.',
      'Mengira broker menjamin exactly-once sehingga consumer tidak dibuat idempotent.',
      'Tidak memonitor DLQ sehingga pesan gagal menumpuk tanpa diketahui.',
    ],
    quiz: [
      { q: 'Consumer melakukan ack **setelah** memproses pesan. Jaminan yang didapat adalah…', options: ['At-most-once', 'At-least-once', 'Exactly-once', 'Tidak ada jaminan'], answer: 1, why: 'Pesan tidak hilang, tapi bisa terkirim ulang jika consumer mati sebelum ack.' },
      { q: 'Cara praktis mendapatkan efek exactly-once adalah…', options: ['Auto-ack', 'At-least-once delivery + consumer idempotent', 'Menambah consumer', 'Memakai pub/sub'], answer: 1, why: 'Duplikat tetap bisa datang, tapi pemrosesan kedua tidak menimbulkan efek tambahan.' },
      { q: 'Satu event perlu diterima oleh Notification, Audit, dan Fraud. Pola yang tepat adalah…', options: ['Satu queue dengan tiga competing consumers', 'Pub/sub: exchange fanout/topic ke tiga queue', 'Tiga request HTTP sinkron', 'Cron job'], answer: 1, why: 'Competing consumers membagi pesan; pub/sub menggandakannya ke setiap subscriber.' },
      { q: 'Fungsi dead letter queue adalah…', options: ['Menghapus pesan lama', 'Menampung pesan yang gagal berkali-kali agar tidak menyumbat antrean dan bisa diinvestigasi', 'Mempercepat pengiriman', 'Menyimpan backup broker'], answer: 1, why: 'DLQ mengisolasi poison message tanpa menghilangkannya.' },
      { q: 'Agar pesan tidak hilang ketika **broker** restart, producer sebaiknya memakai…', options: ['Auto-ack', 'Queue durable, pesan persistent, dan publisher confirms', 'Consumer lebih banyak', 'Prefetch besar'], answer: 1, why: 'Durability di broker dan konfirmasi ke producer menutup celah kehilangan di sisi pengiriman.' },
    ],
  },
]
