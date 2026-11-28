// Bulan 8 — Distributed Transactions & Scalability
export default [
  {
    title: 'Distributed Transaction',
    summary: 'Saga, choreography, orchestration, 2PC, dan compensating transaction: menjaga konsistensi ketika satu proses bisnis melintasi banyak service dan database.',
    brief: { case: 'Pembayaran sukses, inventory gagal', theory: 'Saga, choreography, orchestration, 2PC, compensating transaction', experiment: 'Buat alur transaksi dengan Saga', assessment: 'Simulasikan rollback lintas service' },
    analogy: {
      emoji: '✈️',
      title: 'Agen perjalanan memesan paket liburan',
      story: [
        'Kamu memesan paket liburan: **tiket pesawat, hotel, dan sewa mobil** dari tiga perusahaan berbeda. Tidak ada satu "notaris" yang bisa menjamin ketiganya sukses atau gagal bersamaan, karena masing-masing punya sistem sendiri.',
        'Agen perjalanan melakukannya **langkah demi langkah**: pesan tiket → pesan hotel → sewa mobil. Jika sewa mobil gagal, ia tidak bisa "rollback" seperti database; ia harus **membatalkan** hotel dan tiket yang sudah dipesan (mungkin dengan biaya pembatalan). Itulah **saga** dengan **compensating transaction**.',
        'Ada dua gaya kerja. **Orchestration**: satu agen memegang daftar dan menelepon setiap perusahaan sesuai urutan. **Choreography**: tidak ada pemimpin; maskapai mengumumkan "tiket terbit", hotel mendengar lalu memesan kamar dan mengumumkan "kamar siap", dan seterusnya.',
      ],
      map: [
        ['Paket liburan', '**Proses bisnis lintas service** (checkout)'],
        ['Pesan per perusahaan', '**Local transaction** per service'],
        ['Pembatalan dengan biaya', '**Compensating transaction**'],
        ['Agen memegang daftar', '**Orchestration** (saga orchestrator)'],
        ['Saling mengumumkan', '**Choreography** (event-driven)'],
        ['Notaris yang mengunci semua pihak', '**2PC** (two-phase commit)'],
      ],
    },
    case: {
      story: 'Checkout marketplace: Order Service membuat order → Payment Service men-charge kartu → Inventory Service mengurangi stok → Shipping Service membuat label. Kemarin, 230 pembayaran berhasil tapi Inventory Service error karena stok di gudang ternyata habis. Order tetap "PAID", user sudah terpotong uangnya, dan tidak ada barang. CS harus refund manual satu per satu.',
      questions: [
        'Kenapa tidak bisa memakai satu DB transaction untuk keempat langkah?',
        'Apa "kompensasi" untuk setiap langkah? Langkah mana yang tidak bisa dikompensasi?',
        'Urutan langkah seperti apa yang meminimalkan kebutuhan kompensasi?',
        'Orchestration atau choreography untuk alur ini? Kenapa?',
      ],
    },
    theory: [
      {
        h: 'Kenapa bukan 2PC?',
        body: '**Two-Phase Commit**: koordinator bertanya ke semua peserta "siap commit?" (prepare), lalu jika semua siap, perintahkan commit. Ia memberi atomicity, tapi: peserta memegang lock selama menunggu, koordinator yang mati di tengah membuat peserta **terblokir**, dan banyak teknologi (API pihak ketiga, broker) tidak mendukungnya. Karena itu 2PC jarang dipakai antar microservice; ia lebih cocok di dalam satu sistem database terdistribusi.',
      },
      {
        h: 'Saga',
        body: 'Saga memecah transaksi bisnis menjadi urutan **local transaction**, masing-masing commit di service-nya sendiri. Jika satu langkah gagal, saga menjalankan **compensating transaction** untuk langkah-langkah sebelumnya dalam urutan terbalik. Konsistensinya **eventual**: ada jeda di mana sistem dalam keadaan "sedang berproses".',
        points: [
          'Kompensasi adalah aksi bisnis baru (refund, release stok), **bukan** undo; ia meninggalkan jejak.',
          'Urutkan langkah: yang mudah dikompensasi dulu (reservasi stok), yang sulit/tidak bisa dibatalkan terakhir (**pivot**: charge kartu, kirim barang).',
          'Gunakan status yang eksplisit (`PENDING`, `STOCK_RESERVED`, `PAID`, `CANCELLED`) dan **semantic lock** agar data setengah jadi tidak dipakai proses lain.',
          'Setiap langkah dan kompensasi harus **idempotent** dan bisa di-retry.',
        ],
      },
      {
        h: 'Orchestration vs choreography',
        body: '**Orchestration**: satu orchestrator (state machine) memerintahkan setiap service dan menangani kegagalan. Alur mudah dibaca dan dipantau di satu tempat; risikonya orchestrator menjadi pusat logika. **Choreography**: service bereaksi terhadap event satu sama lain. Lepas-ikat dan sederhana untuk 2–3 langkah, tapi alur menjadi sulit dilacak saat langkah bertambah ("event spaghetti").\n\nUntuk alur keuangan dengan banyak langkah dan kompensasi, orchestration (atau workflow engine seperti Temporal) biasanya lebih mudah dipertanggungjawabkan.',
      },
    ],
    diagram: {
      title: 'Saga checkout (orchestration) dengan kompensasi',
      rows: [[['🎼 Saga Orchestrator', 'accent']], ['1️⃣ Buat order\nPENDING', '2️⃣ Reservasi stok', '3️⃣ Charge pembayaran\n(pivot)', '4️⃣ Konfirmasi order'], [['↩️ Release stok', 'warn'], ['↩️ Cancel order', 'warn']]],
      edges: [['🎼 Saga Orchestrator', '1️⃣ Buat order\nPENDING'], ['1️⃣ Buat order\nPENDING', '2️⃣ Reservasi stok'], ['2️⃣ Reservasi stok', '3️⃣ Charge pembayaran\n(pivot)'], ['3️⃣ Charge pembayaran\n(pivot)', '4️⃣ Konfirmasi order'], ['3️⃣ Charge pembayaran\n(pivot)', '↩️ Release stok', 'gagal', 'dashed'], ['↩️ Release stok', '↩️ Cancel order', 'lalu', 'dashed']],
      caption: 'Stok direservasi sebelum charge: jika stok habis, tidak ada uang yang perlu di-refund.',
    },
    experiment: {
      goal: 'Membangun saga checkout dengan orchestrator, lalu menyimulasikan kegagalan di setiap langkah dan membuktikan kompensasinya.',
      steps: [
        'Buat tiga service minimal (Order, Inventory, Payment) dengan database masing-masing (boleh skema terpisah).',
        'Buat orchestrator dengan tabel `saga_instances(id, state, step, payload, updated_at)` sebagai state machine yang tersimpan.',
        'Implementasikan langkah + kompensasi: reserve/release stock, charge/refund, create/cancel order. Setiap command membawa `saga_id` sebagai idempotency key.',
        'Injeksikan kegagalan di setiap langkah (flag di env atau Toxiproxy), termasuk orchestrator yang di-restart di tengah saga. Pastikan saga dilanjutkan dari state tersimpan.',
        'Jalankan 1.000 checkout dengan 10% kegagalan acak, lalu verifikasi invariant: tidak ada order PAID tanpa stok, tidak ada charge tanpa order aktif.',
      ],
      code: {
        lang: 'go',
        src: `type Step struct {
	Name       string
	Do         func(ctx context.Context, s *Saga) error
	Compensate func(ctx context.Context, s *Saga) error
}

var checkout = []Step{
	{"create_order", createOrder, cancelOrder},
	{"reserve_stock", reserveStock, releaseStock},
	{"charge", chargePayment, refundPayment}, // pivot
	{"confirm", confirmOrder, nil},
}

func run(ctx context.Context, s *Saga) error {
	for i := s.Step; i < len(checkout); i++ {
		if err := checkout[i].Do(ctx, s); err != nil {
			for j := i - 1; j >= 0; j-- { // kompensasi urutan terbalik
				if c := checkout[j].Compensate; c != nil {
					retryForever(ctx, func() error { return c(ctx, s) })
				}
			}
			return s.Save(ctx, "CANCELLED")
		}
		s.Step = i + 1
		s.Save(ctx, "RUNNING") // persist progres agar bisa dilanjutkan setelah crash
	}
	return s.Save(ctx, "COMPLETED")
}`,
      },
      expected: 'Kegagalan di langkah mana pun berakhir pada keadaan konsisten (selesai penuh atau dibatalkan penuh), termasuk saat orchestrator crash di tengah jalan.',
    },
    pitfalls: [
      'Menganggap kompensasi selalu berhasil. Kompensasi juga harus di-retry dan dimonitor.',
      'Menjalankan langkah yang tidak bisa dibatalkan (kirim barang, charge) di awal saga.',
      'Saga tanpa status yang tersimpan sehingga tidak bisa dilanjutkan setelah crash.',
    ],
    quiz: [
      { q: 'Compensating transaction adalah…', options: ['ROLLBACK database', 'Aksi bisnis baru yang membatalkan efek langkah sebelumnya (mis. refund)', 'Retry otomatis', 'Lock terdistribusi'], answer: 1, why: 'Setelah local transaction commit, efeknya hanya bisa dinetralkan dengan aksi baru.' },
      { q: 'Kelemahan utama 2PC untuk microservices adalah…', options: ['Tidak menjamin atomicity', 'Peserta bisa terblokir memegang lock jika koordinator gagal, dan banyak sistem tidak mendukungnya', 'Terlalu sederhana', 'Hanya untuk NoSQL'], answer: 1, why: '2PC bersifat blocking dan membutuhkan dukungan protokol dari semua peserta.' },
      { q: 'Urutan langkah saga yang baik adalah…', options: ['Langkah yang tidak bisa dibatalkan duluan', 'Langkah yang mudah dikompensasi dulu, langkah pivot/irreversible di akhir', 'Acak', 'Semua paralel'], answer: 1, why: 'Kegagalan sebelum pivot hanya butuh kompensasi yang murah.' },
      { q: 'Kelebihan orchestration dibanding choreography adalah…', options: ['Tidak butuh database', 'Alur dan status saga terlihat di satu tempat sehingga mudah dipantau dan di-debug', 'Tidak ada single point', 'Tidak butuh idempotency'], answer: 1, why: 'Orchestrator menyimpan state machine yang eksplisit.' },
      { q: 'Konsistensi yang diberikan saga adalah…', options: ['Strong consistency setiap saat', 'Eventual consistency dengan keadaan antara yang terlihat', 'Tidak ada konsistensi', 'Linearizability'], answer: 1, why: 'Setiap langkah commit sendiri; sistem baru konsisten penuh setelah saga selesai atau terkompensasi.' },
    ],
  },
  {
    title: 'Delivery & Idempotency',
    summary: 'Idempotency key, transactional outbox, inbox, duplicate delivery, dan ordering: menjamin request yang diulang tidak menggandakan efeknya.',
    brief: { case: 'Request timeout menyebabkan pembayaran ganda', theory: 'Idempotency key, outbox, inbox, duplicate delivery, ordering', experiment: 'Implementasi transactional outbox dan idempotent consumer', assessment: 'Buktikan tidak ada efek ganda' },
    sim: 'idempotency',
    analogy: {
      emoji: '🧾',
      title: 'Nomor antrean dan buku catatan kasir',
      story: [
        'Kamu membayar tagihan listrik di loket. Setelah menyerahkan uang, listrik mati dan kamu tidak menerima struk. Apakah pembayaranmu masuk? Kamu tidak tahu. Kalau kamu bayar lagi, bisa jadi **terbayar dua kali**.',
        'Loket yang cerdas memberi setiap transaksi **nomor referensi** yang kamu bawa sendiri (misalnya nomor tagihan + bulan). Kalau kamu datang lagi dengan nomor yang sama, kasir melihat bukunya: "Nomor ini sudah dibayar jam 10:02, ini struknya." Tidak ada pembayaran ganda. Itulah **idempotency key**.',
        'Lalu **outbox**: kasir menulis "kirim SMS konfirmasi ke pelanggan" di **buku yang sama** dengan catatan pembayaran, dalam satu tulisan. Petugas lain membaca buku itu dan mengirim SMS. Tidak mungkin pembayaran tercatat tapi SMS terlupa, atau SMS terkirim untuk pembayaran yang batal. Coba simulasi di bawah!',
      ],
      map: [
        ['Nomor referensi yang dibawa pelanggan', '**Idempotency key** (dibuat client)'],
        ['Kasir mengecek buku sebelum memproses', 'Tabel **idempotency_keys** + UNIQUE constraint'],
        ['Memberikan struk yang sama', 'Mengembalikan **respons tersimpan**'],
        ['Tugas SMS ditulis di buku yang sama', '**Transactional outbox**'],
        ['Petugas yang membaca buku lalu kirim SMS', '**Outbox relay / publisher**'],
        ['Penerima mencatat SMS yang sudah diproses', '**Inbox / idempotent consumer**'],
      ],
    },
    case: {
      story: 'Aplikasi mobile mengirim `POST /payments` ke backend, backend meneruskan ke payment gateway. Gateway memproses dalam 9 detik, tapi timeout client hanya 8 detik. Client menampilkan "Gagal, coba lagi" dan user menekan tombol bayar lagi. Hasil: 1.800 user terkena **double charge** dalam sebulan. Di sisi lain, event `PaymentSucceeded` kadang tidak pernah sampai ke Order Service karena aplikasi crash tepat setelah commit dan sebelum publish ke RabbitMQ.',
      questions: [
        'Siapa yang seharusnya membuat idempotency key: client atau server? Kenapa?',
        'Apa yang harus server lakukan jika request kedua datang saat request pertama masih diproses?',
        'Kenapa "commit DB lalu publish ke broker" tidak atomik? Apa saja yang bisa salah?',
        'Bagaimana transactional outbox menutup celah tersebut?',
      ],
    },
    theory: [
      {
        h: 'Idempotency',
        body: 'Operasi **idempotent** memberikan efek yang sama walau dijalankan berkali-kali. `PUT /accounts/1/limit = 5jt` idempotent; `POST /payments` tidak, kecuali kita membuatnya idempotent dengan **idempotency key**.',
        points: [
          'Client membuat key unik (UUID) **per niat bisnis** dan mengirim ulang key yang sama saat retry.',
          'Server menyimpan key + hash request + status + response dengan UNIQUE constraint. Request duplikat → kembalikan response tersimpan.',
          'Request dengan key sama tapi isi berbeda → tolak (422), karena kemungkinan bug client.',
          'Request kedua saat yang pertama masih diproses → kembalikan 409/"in progress" (gunakan lock), jangan proses paralel.',
          'Teruskan key ke pihak ketiga (payment gateway umumnya mendukung idempotency key) sehingga perlindungan berlaku end-to-end.',
        ],
      },
      {
        h: 'Dual-write problem dan transactional outbox',
        body: 'Menulis ke database **dan** broker adalah dua sistem berbeda; tidak bisa atomik. Commit lalu crash sebelum publish → event hilang. Publish lalu commit gagal → event untuk data yang tidak ada.\n\n**Transactional outbox**: tulis event ke tabel `outbox` **dalam DB transaction yang sama** dengan perubahan bisnis. Proses terpisah (**relay**) membaca outbox dan mem-publish ke broker, lalu menandainya terkirim. Karena relay bisa crash setelah publish dan sebelum menandai, hasilnya **at-least-once** sehingga consumer harus idempotent.',
        points: [
          'Relay dengan polling (`SELECT ... FOR UPDATE SKIP LOCKED LIMIT 100`) atau CDC (Debezium membaca WAL).',
          'Bersihkan outbox yang sudah terkirim secara berkala.',
        ],
      },
      {
        h: 'Inbox / idempotent consumer dan ordering',
        body: 'Consumer menyimpan `message_id` yang sudah diproses di tabel **inbox** (UNIQUE), dalam transaksi yang sama dengan efek bisnisnya. Duplikat otomatis diabaikan.\n\nUntuk urutan: sertakan **sequence/version** per aggregate di event. Consumer mengabaikan event dengan versi lebih lama dari yang sudah diproses, atau menunda event yang datang terlalu cepat. Di Kafka, event dengan key yang sama (account_id) masuk partisi yang sama sehingga urutannya terjaga per key.',
      },
    ],
    diagram: {
      title: 'Transactional outbox + idempotent consumer',
      rows: [['💳 Payment Service'], [['🗄️ Satu DB transaction\npayments + outbox', 'good']], ['🔁 Outbox relay\n(SKIP LOCKED)'], [['📨 Broker', 'warn']], [['📥 Order Service\ninbox UNIQUE(message_id)', 'good']]],
      edges: [['💳 Payment Service', '🗄️ Satu DB transaction\npayments + outbox', 'COMMIT atomik'], ['🗄️ Satu DB transaction\npayments + outbox', '🔁 Outbox relay\n(SKIP LOCKED)', 'poll'], ['🔁 Outbox relay\n(SKIP LOCKED)', '📨 Broker', 'publish (≥1×)'], ['📨 Broker', '📥 Order Service\ninbox UNIQUE(message_id)', 'deliver (≥1×)']],
      caption: 'Tidak ada event yang hilang (outbox), dan duplikat tidak berefek ganda (inbox).',
    },
    experiment: {
      goal: 'Membuat endpoint pembayaran idempotent, transactional outbox, dan idempotent consumer, lalu membuktikan tidak ada efek ganda di bawah retry dan crash.',
      steps: [
        'Buat middleware `Idempotency` di Laravel: wajibkan header `Idempotency-Key` untuk POST pembayaran, simpan key + hash body + response, gunakan `Cache::lock` atau row lock untuk request bersamaan.',
        'Uji dengan k6: kirim request yang sama 50× paralel dengan key yang sama. Buktikan hanya 1 charge.',
        'Implementasikan tabel `outbox` dan relay worker (`FOR UPDATE SKIP LOCKED`). Matikan worker/aplikasi secara acak (`kill -9`) selama 10.000 pembayaran.',
        'Consumer di Order Service memakai tabel `inbox` dengan UNIQUE(message_id).',
        'Verifikasi: jumlah pembayaran = jumlah order PAID = jumlah event unik yang diproses; tidak ada event hilang meski ada crash.',
      ],
      code: {
        lang: 'php',
        src: `// Dalam use case pembayaran
DB::transaction(function () use ($cmd) {
    $payment = Payment::create([...]);

    DB::table('outbox')->insert([
        'id'             => (string) Str::uuid(),         // = message_id
        'aggregate_type' => 'payment',
        'aggregate_id'   => $payment->id,
        'type'           => 'PaymentSucceeded',
        'payload'        => json_encode(['payment_id' => $payment->id, 'order_id' => $cmd->orderId]),
        'created_at'     => now(),
    ]);
}); // keduanya commit bersama, atau tidak sama sekali

// Relay (dijalankan worker terpisah)
DB::transaction(function () {
    $rows = DB::select('SELECT * FROM outbox WHERE published_at IS NULL ORDER BY created_at LIMIT 100 FOR UPDATE SKIP LOCKED');
    foreach ($rows as $r) {
        $this->broker->publish($r->type, $r->payload, messageId: $r->id);
        DB::update('UPDATE outbox SET published_at = now() WHERE id = ?', [$r->id]);
    }
});`,
      },
      expected: '50 request identik → 1 charge. 10.000 pembayaran dengan crash acak → 0 event hilang, 0 efek ganda di Order Service.',
    },
    pitfalls: [
      'Server membuat idempotency key sendiri setiap request: retry dari client tetap dianggap request baru.',
      'Publish ke broker di dalam DB transaction (event terkirim walau transaksi rollback).',
      'Menyimpan idempotency key tanpa batas waktu dan tanpa membandingkan isi request.',
    ],
    quiz: [
      { q: 'Idempotency key untuk pembayaran sebaiknya dibuat oleh…', options: ['Server setiap kali request masuk', 'Client, per niat bisnis, dan dikirim ulang sama persis saat retry', 'Database sequence', 'Payment gateway'], answer: 1, why: 'Hanya client yang tahu bahwa request kedua adalah pengulangan dari niat yang sama.' },
      { q: 'Masalah "commit ke DB lalu publish ke broker" disebut…', options: ['Lost update', 'Dual-write problem', 'Deadlock', 'Cache stampede'], answer: 1, why: 'Dua sistem ditulis terpisah tanpa atomicity bersama.' },
      { q: 'Transactional outbox menjamin…', options: ['Exactly-once delivery ke consumer', 'Event tercatat secara atomik bersama perubahan bisnis dan akhirnya terkirim (at-least-once)', 'Tidak perlu broker', 'Urutan global semua event'], answer: 1, why: 'Event tidak hilang, tapi bisa terkirim lebih dari sekali sehingga consumer harus idempotent.' },
      { q: 'Request kedua dengan idempotency key sama datang saat request pertama masih diproses. Respons yang tepat…', options: ['Proses keduanya paralel', 'Tolak/tunda dengan status "in progress" (mis. 409) sampai yang pertama selesai', 'Hapus key lama', 'Abaikan tanpa respons'], answer: 1, why: 'Memproses paralel justru menimbulkan efek ganda yang ingin dicegah.' },
      { q: 'Request dengan idempotency key yang sama tetapi nominal berbeda sebaiknya…', options: ['Diproses sebagai pembayaran baru', 'Ditolak karena menandakan bug/penyalahgunaan di client', 'Menimpa pembayaran lama', 'Diproses dengan nominal terbesar'], answer: 1, why: 'Key mewakili satu niat; isi berbeda berarti key dipakai ulang secara salah.' },
    ],
  },
  {
    title: 'Scalability',
    summary: 'Horizontal vs vertical scaling, load balancing, stateless service, dan autoscaling: menambah kapasitas dengan menambah mesin, bukan hanya membesarkan satu mesin.',
    brief: { case: 'Server tidak mampu menangani pertumbuhan trafik', theory: 'Horizontal scaling, vertical scaling, load balancing, stateless service, autoscaling', experiment: 'Scale backend menggunakan Docker', assessment: 'Bandingkan throughput dan latency' },
    analogy: {
      emoji: '🍜',
      title: 'Warung mie yang makin ramai',
      story: [
        'Warung mie makin ramai. Pilihan pertama: ganti koki dengan **koki super** yang dua kali lebih cepat dan kompor lebih besar (**vertical scaling**). Mudah, tapi ada batasnya: tidak ada koki 100× lebih cepat, dan kalau koki super sakit, warung tutup.',
        'Pilihan kedua: tambah **beberapa koki biasa** dan seorang **pelayan** yang membagi pesanan ke koki yang sedang kosong (**horizontal scaling** + **load balancer**). Syaratnya: resep dan bahan harus **ada di tempat bersama**, bukan di kepala satu koki. Kalau pelanggan harus selalu dilayani koki yang sama karena "koki itu yang ingat pesanan sebelumnya", maka menambah koki tidak banyak membantu. Itulah kenapa service harus **stateless**.',
        'Dan di jam makan siang, warung memanggil koki tambahan, lalu memulangkannya sore hari: **autoscaling**.',
      ],
      map: [
        ['Koki super', '**Vertical scaling** (CPU/RAM lebih besar)'],
        ['Banyak koki biasa', '**Horizontal scaling** (lebih banyak instance)'],
        ['Pelayan pembagi pesanan', '**Load balancer**'],
        ['Resep di tempat bersama', '**Stateless service**: state di DB/Redis'],
        ['Pelanggan harus koki yang sama', '**Sticky session** (hindari)'],
        ['Koki tambahan saat jam sibuk', '**Autoscaling**'],
      ],
    },
    case: {
      story: 'Server API tunggal (16 core) sudah 90% CPU saat jam sibuk. Tim menambah 2 server dan memasang load balancer, tapi masalah muncul: user tiba-tiba logout (session disimpan di file lokal), file upload kadang "hilang" (disimpan di disk lokal server lain), cron job pengingat tagihan terkirim 3× (berjalan di setiap server), dan database kini menjadi bottleneck baru.',
      questions: [
        'State apa saja yang tersimpan di server lokal dan harus dipindahkan?',
        'Bagaimana memastikan scheduled job hanya berjalan sekali walau ada banyak instance?',
        'Kenapa bottleneck pindah ke database, dan apakah itu tanda kegagalan?',
        'Metrik apa yang dipakai untuk memicu autoscaling?',
      ],
    },
    theory: [
      {
        h: 'Vertical vs horizontal',
        body: '**Vertical**: tidak ada perubahan kode, tapi ada batas fisik, biaya melonjak non-linear, dan tetap single point of failure. **Horizontal**: hampir tak terbatas dan lebih tahan gagal, tapi membutuhkan aplikasi yang **stateless** dan memindahkan masalah ke komponen bersama (database, cache). Strategi umum: vertical dulu untuk database (lebih sulit di-scale), horizontal untuk lapisan aplikasi.',
      },
      {
        h: 'Stateless service',
        body: 'Instance mana pun harus bisa melayani request mana pun. Pindahkan state ke tempat bersama.',
        points: [
          'Session → Redis/database (atau token).',
          'File upload → object storage (S3/MinIO), bukan disk lokal.',
          'Cache lokal in-memory → boleh untuk data yang toleran basi, tapi invalidation lintas instance perlu dipikirkan (atau gunakan Redis).',
          'Scheduled job → jalankan di satu tempat atau gunakan lock terdistribusi (`->onOneServer()` di Laravel dengan cache Redis).',
          'Konfigurasi dari environment variable, bukan file yang diubah manual (12-factor app).',
        ],
      },
      {
        h: 'Load balancing dan autoscaling',
        body: 'Load balancer membagi request dengan algoritma round robin, **least connections** (bagus jika durasi request bervariasi), atau hashing. Ia juga melakukan **health check** untuk mengeluarkan instance yang sakit. Pastikan aplikasi mendukung **graceful shutdown**: berhenti menerima request baru, selesaikan yang sedang berjalan, baru mati.\n\nAutoscaling dipicu metrik (CPU, latency, panjang queue, RPS per instance). Waktu start instance baru (boot + warm up) menentukan seberapa cepat sistem bereaksi terhadap lonjakan, jadi lonjakan tajam tetap butuh kapasitas cadangan atau antrean.',
      },
      {
        h: 'Hukum skalabilitas',
        body: 'Menambah instance tidak menghasilkan peningkatan linear selamanya. **Amdahl**: bagian yang serial (lock global, satu database) membatasi percepatan. **Universal Scalability Law**: koordinasi antar node (contention + coherency) bahkan bisa membuat throughput **turun** setelah titik tertentu. Karena itu ukur kurva throughput vs jumlah instance, jangan mengasumsikan.',
      },
    ],
    diagram: {
      title: 'Horizontal scaling yang stateless',
      rows: [['🌍 User'], [['⚖️ Load balancer\n+ health check', 'accent']], ['🐘 App #1', '🐘 App #2', '🐘 App #3'], [['⚡ Redis\nsession, lock, cache', 'good'], ['🗄️ PostgreSQL', 'warn'], ['🪣 Object storage\nfile upload', 'good']]],
      edges: [['🌍 User', '⚖️ Load balancer\n+ health check'], ['⚖️ Load balancer\n+ health check', '🐘 App #1'], ['⚖️ Load balancer\n+ health check', '🐘 App #2'], ['⚖️ Load balancer\n+ health check', '🐘 App #3'], ['🐘 App #1', '⚡ Redis\nsession, lock, cache'], ['🐘 App #2', '🗄️ PostgreSQL'], ['🐘 App #3', '🪣 Object storage\nfile upload']],
      caption: 'Instance aplikasi bisa ditambah/dibuang kapan saja karena tidak menyimpan state sendiri. Bottleneck berikutnya: database.',
    },
    experiment: {
      goal: 'Membuat aplikasi stateless, men-scale dengan Docker Compose di belakang Nginx, dan mengukur kurva throughput vs jumlah instance.',
      steps: [
        'Audit state lokal di project: session, file, cache, cron. Pindahkan ke Redis dan MinIO; pasang `onOneServer()` pada scheduler.',
        'Siapkan Nginx sebagai load balancer (`least_conn`) di depan service `app`.',
        'Jalankan k6 dengan beban tetap untuk 1, 2, 4, 8 replika (`docker compose up --scale app=N`). Catat RPS maksimum dan P95 untuk setiap N.',
        'Plot kurva throughput vs N, dan identifikasi kapan database menjadi bottleneck (CPU DB, koneksi aktif).',
        'Matikan satu replika saat beban berjalan. Pastikan error minimal berkat health check dan graceful shutdown.',
      ],
      code: {
        lang: 'nginx',
        src: `upstream app_pool {
    least_conn;
    server app:9000 max_fails=3 fail_timeout=10s;   # docker DNS → semua replika
    keepalive 64;
}

server {
    listen 80;
    location / {
        proxy_pass http://app_pool;
        proxy_set_header X-Request-Id $request_id;
        proxy_next_upstream error timeout http_502 http_503;  # hanya aman untuk request idempotent!
        proxy_connect_timeout 1s;
        proxy_read_timeout 5s;
    }
}

# docker compose up -d --scale app=4`,
      },
      expected: 'Throughput naik hampir linear di awal lalu melandai saat database jenuh. User tidak logout saat berpindah instance, file tetap ada, dan cron berjalan sekali.',
    },
    pitfalls: [
      'Mengandalkan sticky session untuk menutupi aplikasi yang stateful.',
      'Retry otomatis di load balancer untuk request POST non-idempotent.',
      'Menambah instance aplikasi tanpa menghitung total koneksi ke database.',
    ],
    quiz: [
      { q: 'Syarat utama agar aplikasi bisa di-scale horizontal dengan mudah adalah…', options: ['Bahasa yang cepat', 'Aplikasi stateless: state disimpan di komponen bersama', 'Memakai microservices', 'Server dengan RAM besar'], answer: 1, why: 'Tanpa state lokal, request bisa dilayani oleh instance mana pun.' },
      { q: 'Setelah menambah server, cron job berjalan 3×. Solusinya…', options: ['Matikan cron', 'Gunakan lock terdistribusi / jalankan scheduler di satu instance (mis. onOneServer)', 'Tambah server lagi', 'Jalankan cron lebih jarang'], answer: 1, why: 'Setiap instance menjalankan scheduler yang sama kecuali dikoordinasikan.' },
      { q: 'Kelemahan vertical scaling adalah…', options: ['Membutuhkan perubahan kode besar', 'Ada batas fisik, biaya naik tajam, dan tetap single point of failure', 'Tidak bisa dipakai untuk database', 'Tidak mempercepat apa pun'], answer: 1, why: 'Satu mesin besar tetap satu mesin.' },
      { q: 'Algoritma load balancing yang cocok ketika durasi request sangat bervariasi adalah…', options: ['Round robin', 'Least connections', 'Random', 'Alfabetis'], answer: 1, why: 'Least connections mengirim request ke instance yang paling sedikit menangani pekerjaan saat itu.' },
      { q: 'Throughput berhenti naik saat instance ditambah dari 4 ke 8. Penjelasan yang paling mungkin…', options: ['Load balancer rusak', 'Ada komponen bersama yang jenuh (mis. database) atau kontensi', 'Docker lambat', 'Instance tidak menyala'], answer: 1, why: 'Bagian serial/bersama membatasi skalabilitas (Amdahl/USL).' },
    ],
  },
  {
    title: 'Distributed Data',
    summary: 'Replication, partitioning, sharding, CQRS, event sourcing, dan read model: strategi ketika database menjadi bottleneck utama.',
    brief: { case: 'Database menjadi bottleneck', theory: 'Replication, partitioning, sharding, CQRS, event sourcing, read model', experiment: 'Simulasi read replica dan partitioning', assessment: 'Rancang strategi data scaling' },
    analogy: {
      emoji: '🏛️',
      title: 'Perpustakaan nasional yang kewalahan',
      story: [
        'Perpustakaan nasional kewalahan. Langkah pertama: buat **fotokopi koleksi** di beberapa cabang untuk melayani pembaca (**read replica**). Pembaca tersebar, tapi semua buku baru tetap harus didaftarkan di pusat.',
        'Langkah kedua: koleksi dibagi ke beberapa **gedung berdasarkan abjad pengarang**: A–H di gedung 1, I–P di gedung 2, Q–Z di gedung 3 (**sharding**). Setiap gedung mengurus pendaftaran dan peminjaman bagiannya sendiri. Masalahnya: pertanyaan "berapa total buku tentang sejarah?" harus menanyai semua gedung.',
        'Ada juga ide memisahkan **meja pendaftaran** dan **ruang katalog**: petugas pendaftaran mencatat dengan teliti (write model), sementara katalog disusun ulang dalam berbagai bentuk yang nyaman dicari, per topik, per tahun (read model). Itulah **CQRS**. Dan jika setiap kejadian dicatat sebagai riwayat ("buku X dipinjam", "buku X dikembalikan") lalu keadaan sekarang dihitung dari riwayat itu, itulah **event sourcing**.',
      ],
      map: [
        ['Fotokopi koleksi di cabang', '**Replication** (read replica)'],
        ['Gedung per abjad pengarang', '**Sharding / partitioning** dengan shard key'],
        ['Pertanyaan ke semua gedung', '**Scatter-gather / cross-shard query**'],
        ['Meja pendaftaran vs ruang katalog', '**CQRS**: write model vs read model'],
        ['Buku riwayat kejadian', '**Event sourcing**'],
      ],
    },
    case: {
      story: 'Tabel `postings` (ledger) mencapai 4 miliar baris dan bertambah 15 juta per hari. Query dashboard admin ("total transaksi per merchant per hari, 90 hari terakhir") membuat CPU database primary 100% dan memperlambat transaksi user. Backup memakan 9 jam. Seseorang mengusulkan sharding berdasarkan `merchant_id`, yang lain mengusulkan memindahkan laporan ke read model terpisah.',
      questions: [
        'Masalah mana yang sebenarnya masalah **baca**, mana yang masalah **tulis/ukuran**?',
        'Apakah sharding langkah pertama yang tepat? Apa biayanya?',
        'Bagaimana partitioning berdasarkan waktu membantu tabel ledger?',
        'Kapan CQRS dan read model layak, dan kapan event sourcing layak?',
      ],
    },
    theory: [
      {
        h: 'Urutan strategi: dari termurah',
        body: 'Sebelum sharding, habiskan opsi yang lebih murah: optimasi query & index → cache → **read replica** untuk beban baca → **partitioning** dalam satu database → **pemisahan beban** (read model/OLAP untuk laporan) → baru **sharding** untuk beban tulis yang tidak muat di satu mesin. Setiap langkah menambah kompleksitas operasional.',
      },
      {
        h: 'Partitioning dan sharding',
        body: '**Partitioning** (di PostgreSQL: declarative partitioning) membagi satu tabel logis menjadi beberapa tabel fisik di **server yang sama**, misalnya per bulan. Query dengan filter tanggal hanya menyentuh partisi relevan (partition pruning), dan data lama bisa di-detach/arsip dengan murah.\n\n**Sharding** membagi data ke **beberapa server**. Kuncinya adalah **shard key**:',
        points: [
          'Shard key harus sering ada di query dan menyebar beban merata (`account_id` atau `merchant_id` dengan hashing).',
          'Hindari **hot shard**: satu merchant raksasa bisa membebani satu shard.',
          'Query lintas shard dan transaksi lintas shard mahal atau tidak mungkin; rancang agar operasi kritis berada dalam satu shard.',
          'Resharding (menambah shard) sulit: gunakan consistent hashing atau banyak shard logis yang dipetakan ke sedikit server fisik.',
        ],
      },
      {
        h: 'CQRS dan read model',
        body: '**CQRS** memisahkan model tulis (normalisasi, invariant, transaksi) dari model baca (denormalisasi, dioptimasi untuk query tertentu). Read model diperbarui dari event (via outbox/CDC) sehingga **eventually consistent**. Contoh: tabel `daily_merchant_summary` atau data di ClickHouse/Elasticsearch untuk dashboard, sehingga laporan tidak menyentuh database transaksi.',
      },
      {
        h: 'Event sourcing',
        body: 'Alih-alih menyimpan keadaan terakhir, simpan **seluruh event** (`AccountOpened`, `MoneyDeposited`, `MoneyWithdrawn`), dan keadaan dihitung dengan memutar ulang event (dibantu **snapshot**). Manfaat: audit sempurna, bisa membangun read model baru dari histori, time travel. Biaya: kompleksitas tinggi, evolusi skema event, query keadaan sekarang membutuhkan projection. Ledger double-entry (Minggu 21) sebenarnya sudah mendekati ide ini. Gunakan event sourcing hanya di domain yang benar-benar butuh histori sebagai sumber kebenaran.',
      },
    ],
    diagram: {
      title: 'Strategi data scaling untuk ledger',
      rows: [[['✍️ Write: Ledger primary\npartisi per bulan', 'accent']], [['📖 Read replica\nquery user', 'good'], ['🔁 CDC / outbox', 'warn']], [['📊 Read model\nsummary per merchant/hari', 'good']], ['👩‍💼 Dashboard admin']],
      edges: [['✍️ Write: Ledger primary\npartisi per bulan', '📖 Read replica\nquery user', 'replikasi'], ['✍️ Write: Ledger primary\npartisi per bulan', '🔁 CDC / outbox', 'event'], ['🔁 CDC / outbox', '📊 Read model\nsummary per merchant/hari', 'projection'], ['📊 Read model\nsummary per merchant/hari', '👩‍💼 Dashboard admin']],
      caption: 'Primary hanya melayani transaksi; laporan berat dipindah ke read model yang diperbarui secara asinkron.',
    },
    experiment: {
      goal: 'Mensimulasikan partitioning, read replica, dan read model untuk ledger, lalu merancang strategi data scaling tertulis.',
      steps: [
        'Buat tabel `postings` yang dipartisi per bulan (`PARTITION BY RANGE (created_at)`), isi 50 juta baris dummy untuk 12 bulan.',
        'Bandingkan EXPLAIN query 1 bulan pada tabel terpartisi vs tidak terpartisi. Coba detach partisi lama dan ukur waktunya dibanding `DELETE`.',
        'Gunakan replica dari Minggu 26 untuk query riwayat user; ukur penurunan beban primary.',
        'Bangun read model `daily_merchant_summary` yang diperbarui dari event outbox. Bandingkan latency dashboard sebelum/sesudah.',
        'Tulis dokumen strategi data scaling: kondisi pemicu (angka) untuk setiap langkah, termasuk kapan dan dengan shard key apa sharding akan dilakukan.',
      ],
      code: {
        lang: 'sql',
        src: `CREATE TABLE postings (
  id          bigint GENERATED ALWAYS AS IDENTITY,
  entry_id    bigint NOT NULL,
  account_id  bigint NOT NULL,
  amount      bigint NOT NULL,          -- sen
  created_at  timestamptz NOT NULL,
  PRIMARY KEY (id, created_at)          -- kunci partisi wajib ada di PK
) PARTITION BY RANGE (created_at);

CREATE TABLE postings_2026_11 PARTITION OF postings
  FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE INDEX ON postings_2026_11 (account_id, created_at DESC);

-- Arsip data lama: instan, tanpa DELETE jutaan baris
ALTER TABLE postings DETACH PARTITION postings_2025_11;`,
      },
      expected: 'Query per bulan hanya menyentuh satu partisi, penghapusan data lama dari jam menjadi detik, dashboard tidak lagi membebani primary, dan ada rencana scaling dengan pemicu yang jelas.',
    },
    pitfalls: [
      'Melompat ke sharding sebelum mencoba replica, partitioning, dan read model.',
      'Memilih shard key yang membuat query utama selalu lintas shard.',
      'Menerapkan event sourcing di seluruh sistem hanya karena terdengar canggih.',
    ],
    quiz: [
      { q: 'Dashboard laporan berat memperlambat transaksi di primary. Langkah yang paling tepat dan murah adalah…', options: ['Sharding semua tabel', 'Memindahkan beban laporan ke read replica/read model', 'Menghapus index', 'Menaikkan max_connections'], answer: 1, why: 'Masalahnya beban baca analitik; pisahkan dari jalur transaksi.' },
      { q: 'Keuntungan partitioning per bulan pada tabel ledger adalah…', options: ['Data otomatis terenkripsi', 'Partition pruning untuk query per periode dan pengarsipan data lama yang murah', 'Transaksi lintas server', 'Tidak butuh index'], answer: 1, why: 'Query hanya menyentuh partisi relevan; partisi lama bisa di-detach tanpa DELETE besar.' },
      { q: 'Risiko shard key berupa `merchant_id` jika ada satu merchant sangat besar adalah…', options: ['Data hilang', 'Hot shard: satu shard menanggung beban jauh lebih besar', 'Tidak bisa backup', 'Query menjadi lebih cepat'], answer: 1, why: 'Distribusi beban tidak merata menghilangkan manfaat sharding.' },
      { q: 'CQRS berarti…', options: ['Semua query lewat cache', 'Memisahkan model untuk perintah (tulis) dan query (baca)', 'Satu database per service', 'Menghapus transaksi'], answer: 1, why: 'Command Query Responsibility Segregation.' },
      { q: 'Konsekuensi read model yang diperbarui dari event adalah…', options: ['Strong consistency', 'Eventual consistency: ada jeda sebelum read model mencerminkan perubahan', 'Tidak bisa di-query', 'Harus memakai NoSQL'], answer: 1, why: 'Projection berjalan asinkron setelah event diterbitkan.' },
    ],
  },
]
