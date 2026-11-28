// Bulan 9 — Reliability Engineering & SRE
export default [
  {
    title: 'Fault Tolerance',
    summary: 'Circuit breaker, bulkhead, fallback, dan graceful degradation: membuat satu komponen yang gagal tidak menjatuhkan seluruh sistem.',
    brief: { case: 'Satu service mati menyebabkan aplikasi berhenti', theory: 'Circuit breaker, bulkhead, fallback, graceful degradation', experiment: 'Matikan service dan amati dampak', assessment: 'Buat failure handling report' },
    sim: 'circuit',
    analogy: {
      emoji: '⚡',
      title: 'MCB listrik dan sekat kapal',
      story: [
        'Di rumahmu ada **MCB** (sakelar pemutus). Saat ada korsleting di dapur, MCB dapur **turun** dan memutus aliran ke sana, sehingga kabel tidak terbakar dan ruangan lain tetap menyala. Setelah diperbaiki, kamu menaikkannya lagi, coba sebentar, dan kalau aman, listrik normal kembali. Itulah **circuit breaker**: berhenti memanggil service yang sedang rusak, beri ia waktu pulih, lalu coba lagi pelan-pelan.',
        '**Kapal laut** dibagi menjadi kompartemen bersekat. Jika satu kompartemen bocor, air tidak membanjiri seluruh kapal. Itulah **bulkhead**: pisahkan sumber daya (thread pool, koneksi) per dependency agar satu yang bermasalah tidak menghabiskan semuanya.',
        'Dan saat listrik PLN padam, rumah sakit menyalakan **genset** untuk ruang vital saja: lampu taman boleh mati. Itulah **graceful degradation** dan **fallback**: fitur penting tetap jalan dengan kualitas dikurangi.',
      ],
      map: [
        ['MCB turun saat korsleting', '**Circuit breaker OPEN**'],
        ['Mencoba menaikkan MCB sebentar', '**HALF-OPEN**: request percobaan'],
        ['Sekat kompartemen kapal', '**Bulkhead**: pool terpisah per dependency'],
        ['Genset untuk ruang vital', '**Graceful degradation**'],
        ['Lampu darurat', '**Fallback**: nilai default, cache, antrean'],
      ],
    },
    case: {
      story: 'Halaman beranda aplikasi menampilkan saldo, riwayat singkat, promo, dan rekomendasi. Service rekomendasi (dikelola tim lain) mengalami memory leak dan merespons 30 detik. Karena semua panggilan memakai HTTP client yang sama dengan pool 50 koneksi dan tanpa timeout yang ketat, pool habis dipakai menunggu rekomendasi. Akibatnya cek saldo dan transfer ikut gagal. Aplikasi mobile menampilkan layar error penuh hanya karena kartu rekomendasi gagal dimuat.',
      questions: [
        'Bagaimana komponen yang paling tidak penting bisa menjatuhkan yang paling penting?',
        'Pola apa yang mencegah habisnya pool koneksi bersama?',
        'Apa fallback yang wajar untuk rekomendasi, promo, dan saldo?',
        'Bagaimana mendeteksi bahwa service rekomendasi sedang sakit tanpa terus-menerus menunggunya?',
      ],
    },
    theory: [
      {
        h: 'Circuit breaker',
        body: 'Circuit breaker membungkus panggilan ke dependency dan melacak kegagalan.',
        points: [
          '**CLOSED**: request mengalir normal; kegagalan dihitung.',
          '**OPEN**: setelah ambang kegagalan (misal 50% dari 20 request terakhir, atau 5 gagal beruntun), panggilan langsung ditolak tanpa menunggu (**fail fast**) dan fallback dijalankan.',
          '**HALF-OPEN**: setelah cooldown, beberapa request percobaan diizinkan. Sukses → CLOSED; gagal → OPEN lagi.',
          'Manfaat ganda: penelepon tidak tersandera timeout, dan service yang sakit mendapat ruang untuk pulih.',
        ],
      },
      {
        h: 'Bulkhead dan timeout',
        body: 'Isolasi sumber daya per dependency: pool koneksi terpisah, batas concurrency (semaphore), atau queue worker terpisah per jenis job. Jika service rekomendasi menghabiskan 10 slot miliknya, 40 slot lain untuk saldo dan transfer tetap aman. Bulkhead hanya efektif bila dikombinasikan dengan **timeout ketat**.',
      },
      {
        h: 'Fallback dan graceful degradation',
        body: 'Klasifikasikan fitur: **kritis** (saldo, transfer), **penting** (riwayat), **opsional** (rekomendasi, promo). Untuk setiap dependency, tentukan perilaku saat gagal:',
        points: [
          'Opsional → sembunyikan komponen atau tampilkan konten default.',
          'Penting → data dari cache (dengan label "diperbarui 5 menit lalu").',
          'Kritis yang bergantung pada pihak ketiga → masukkan ke antrean dan proses nanti ("transfer sedang diproses"), jika bisnis mengizinkan.',
          'Jangan membuat fallback yang **menyesatkan**: saldo dari cache untuk validasi transfer tetap terlarang.',
          'Load shedding: saat kelebihan beban, tolak sebagian request kurang penting lebih awal (429/503) untuk melindungi yang penting.',
        ],
      },
    ],
    diagram: {
      title: 'Bulkhead + circuit breaker di halaman beranda',
      rows: [['📱 Beranda'], [['🧱 Pool saldo\n20 slot', 'good'], ['🧱 Pool riwayat\n15 slot', 'good'], ['🧱 Pool rekomendasi\n5 slot + breaker', 'warn']], ['💰 Account Service', '📜 History Service', ['🤖 Recommendation\n(sakit)', 'bad']], [['🧩 Fallback: kartu disembunyikan', 'good']]],
      edges: [['📱 Beranda', '🧱 Pool saldo\n20 slot'], ['📱 Beranda', '🧱 Pool riwayat\n15 slot'], ['📱 Beranda', '🧱 Pool rekomendasi\n5 slot + breaker'], ['🧱 Pool saldo\n20 slot', '💰 Account Service'], ['🧱 Pool riwayat\n15 slot', '📜 History Service'], ['🧱 Pool rekomendasi\n5 slot + breaker', '🤖 Recommendation\n(sakit)', 'OPEN', 'dashed'], ['🧱 Pool rekomendasi\n5 slot + breaker', '🧩 Fallback: kartu disembunyikan']],
      caption: 'Service rekomendasi yang sakit hanya bisa menghabiskan 5 slot miliknya sendiri.',
    },
    experiment: {
      goal: 'Mematikan dan memperlambat service secara sengaja, mengamati dampaknya, lalu memasang circuit breaker, bulkhead, dan fallback.',
      steps: [
        'Buat endpoint `GET /home` yang memanggil 3 service (account, history, recommendation) secara paralel.',
        'Baseline: beri beban k6, lalu buat recommendation lambat 30 detik (Toxiproxy). Catat dampak pada P95 dan error rate seluruh `/home` dan `/transfer`.',
        'Pasang timeout per dependency, bulkhead (pool/semaphore terpisah), dan circuit breaker (gobreaker di Go, atau implementasi sederhana dengan Redis di Laravel).',
        'Definisikan fallback untuk setiap komponen. Ulangi eksperimen: matikan recommendation total, lalu history.',
        'Tulis failure handling report: skenario, dampak sebelum/sesudah, keputusan fallback, dan sisa risiko.',
      ],
      code: {
        lang: 'go',
        src: `import "github.com/sony/gobreaker/v2"

var recoBreaker = gobreaker.NewCircuitBreaker[[]Item](gobreaker.Settings{
	Name:        "recommendation",
	MaxRequests: 3,                 // request percobaan saat HALF-OPEN
	Timeout:     15 * time.Second,  // lama OPEN sebelum HALF-OPEN
	ReadyToTrip: func(c gobreaker.Counts) bool {
		return c.Requests >= 20 && float64(c.TotalFailures)/float64(c.Requests) > 0.5
	},
})

var recoSlots = make(chan struct{}, 5) // bulkhead: maks 5 panggilan bersamaan

func recommendations(ctx context.Context, userID int64) []Item {
	select {
	case recoSlots <- struct{}{}:
		defer func() { <-recoSlots }()
	default:
		return nil // bulkhead penuh → fallback
	}
	ctx, cancel := context.WithTimeout(ctx, 300*time.Millisecond)
	defer cancel()
	items, err := recoBreaker.Execute(func() ([]Item, error) { return recoClient.Get(ctx, userID) })
	if err != nil {
		return nil // fallback: kartu rekomendasi disembunyikan
	}
	return items
}`,
      },
      expected: 'Sebelum: kegagalan rekomendasi menjatuhkan beranda dan transfer. Sesudah: beranda tetap cepat tanpa kartu rekomendasi, transfer tidak terpengaruh, dan breaker kembali CLOSED setelah service pulih.',
    },
    pitfalls: [
      'Circuit breaker tanpa timeout: breaker tidak pernah melihat kegagalan karena request menggantung.',
      'Fallback yang menyembunyikan masalah serius tanpa alert.',
      'Satu breaker global untuk semua dependency.',
    ],
    quiz: [
      { q: 'Saat circuit breaker dalam status OPEN, panggilan ke dependency…', options: ['Tetap dikirim dengan timeout lebih panjang', 'Langsung ditolak (fail fast) dan fallback dijalankan', 'Dikirim dua kali', 'Diantrekan selamanya'], answer: 1, why: 'Tujuannya tidak membuang waktu dan sumber daya untuk dependency yang sedang rusak.' },
      { q: 'Bulkhead mencegah…', options: ['SQL injection', 'Satu dependency yang bermasalah menghabiskan seluruh sumber daya bersama', 'Data basi', 'Deadlock database'], answer: 1, why: 'Sumber daya diisolasi per dependency, seperti sekat kapal.' },
      { q: 'Status HALF-OPEN berfungsi untuk…', options: ['Mematikan service', 'Menguji pemulihan dengan sejumlah kecil request percobaan', 'Menggandakan request', 'Menghapus cache'], answer: 1, why: 'Jika percobaan sukses, breaker kembali CLOSED; jika gagal, kembali OPEN.' },
      { q: 'Fallback yang **tidak** boleh dipakai adalah…', options: ['Menyembunyikan kartu rekomendasi', 'Menampilkan riwayat dari cache dengan label waktu', 'Memvalidasi saldo transfer dari cache karena DB lambat', 'Mengantrekan notifikasi'], answer: 2, why: 'Keputusan uang harus berdasarkan sumber kebenaran; fallback tidak boleh mengorbankan integritas.' },
      { q: 'Load shedding berarti…', options: ['Menghapus data lama', 'Sengaja menolak sebagian request kurang penting saat kelebihan beban untuk melindungi yang penting', 'Mematikan server', 'Menambah instance'], answer: 1, why: 'Lebih baik sebagian request ditolak cepat daripada semua request lambat dan gagal.' },
    ],
  },
  {
    title: 'Reliability Metrics',
    summary: 'Availability, reliability, SLI, SLO, SLA, dan error budget: mendefinisikan "sehat" dengan angka yang disepakati bersama.',
    brief: { case: 'Tim tidak tahu apakah sistem sehat', theory: 'Availability, reliability, SLI, SLO, SLA, error budget', experiment: 'Definisikan SLI/SLO aplikasi', assessment: 'Buat SLO document' },
    analogy: {
      emoji: '🚆',
      title: 'Janji ketepatan waktu kereta',
      story: [
        'Operator kereta tidak bisa menjanjikan **100%** kereta tepat waktu; itu mustahil dan sangat mahal. Ia mengukur **apa yang dirasakan penumpang**: "persentase kereta yang tiba kurang dari 5 menit dari jadwal" (**SLI**). Lalu menetapkan target internal: "99% kereta tepat waktu setiap bulan" (**SLO**). Kepada pelanggan korporat ia memberi kontrak: "jika di bawah 97%, kami beri kompensasi" (**SLA**).',
        'Selisih antara 100% dan 99% adalah **jatah keterlambatan** (error budget): 1% kereta boleh telat. Kalau jatah bulan ini masih banyak, operator boleh melakukan perawatan jalur atau uji coba jadwal baru. Kalau jatah sudah habis, semua perubahan berisiko **dibekukan** sampai keandalan pulih.',
      ],
      map: [
        ['% kereta tiba ≤ 5 menit dari jadwal', '**SLI**: metrik dari sudut pandang user'],
        ['Target internal 99%', '**SLO**'],
        ['Kontrak dengan kompensasi', '**SLA**'],
        ['Jatah keterlambatan 1%', '**Error budget**'],
        ['Bekukan perubahan saat jatah habis', '**Error budget policy**'],
      ],
    },
    case: {
      story: 'Rapat bulanan: tim infra bilang sistem "sehat" karena uptime server 99,98%. Tim bisnis bilang "banyak komplain transfer gagal". Data menunjukkan 2,1% request transfer gagal atau > 5 detik di jam sibuk. Dashboard punya 140 grafik, tapi tidak ada yang bisa menjawab pertanyaan CEO: "Apakah keandalan kita bulan ini cukup baik?" Tim produk ingin rilis fitur besar minggu depan; tim ops minta ditunda.',
      questions: [
        'Kenapa uptime server bukan ukuran yang baik untuk pengalaman user?',
        'SLI apa yang tepat untuk transfer dan cek saldo?',
        'Berapa target SLO yang masuk akal, dan siapa yang memutuskan?',
        'Bagaimana error budget bisa menyelesaikan perdebatan rilis vs stabilitas?',
      ],
    },
    theory: [
      {
        h: 'SLI: ukur dari sudut pandang user',
        body: 'SLI paling umum berbentuk **rasio peristiwa baik / total peristiwa**, diukur sedekat mungkin dengan user (load balancer atau client, bukan CPU server).',
        points: [
          '**Availability**: request sukses (non-5xx) / total request.',
          '**Latency**: request yang selesai < X ms / total request (misal < 1 s).',
          '**Correctness/freshness**: untuk pipeline data, persentase data yang diproses < 5 menit.',
          'Pilih sedikit SLI untuk **user journey** penting: login, cek saldo, transfer, pembayaran.',
        ],
      },
      {
        h: 'SLO, SLA, dan angka sembilan',
        body: 'SLO = target SLI dalam jendela waktu (misal 30 hari bergulir). SLA = kontrak dengan konsekuensi, biasanya lebih longgar dari SLO internal.',
        points: [
          '99% → ±7,2 jam downtime per 30 hari. 99,9% → ±43 menit. 99,99% → ±4,3 menit.',
          'Setiap sembilan tambahan biasanya jauh lebih mahal dan membatasi kecepatan perubahan.',
          'User tidak bisa membedakan 99,99% dari 99,999% jika jaringan seluler mereka sendiri 99%.',
          'SLO ditentukan bersama bisnis berdasarkan kebutuhan user dan biaya, bukan angka sembarang.',
        ],
      },
      {
        h: 'Error budget',
        body: 'Error budget = 1 − SLO. Dengan SLO 99,9% dan 10 juta request/bulan, budget = 10.000 request gagal. Budget adalah **alat negosiasi** antara kecepatan dan stabilitas: selama budget masih ada, tim bebas rilis dan bereksperimen; jika habis, prioritas pindah ke keandalan sesuai **error budget policy** yang disepakati sebelumnya.\n\n**Burn rate** = kecepatan budget terpakai. Burn rate 1 = budget habis tepat di akhir periode; burn rate 14 = habis dalam ±2 hari. Alert yang baik berbasis burn rate, bukan setiap error.',
      },
    ],
    diagram: {
      title: 'Dari SLI ke keputusan',
      rows: [['📏 SLI\n% transfer sukses < 2 s'], [['🎯 SLO\n99,5% / 30 hari', 'accent']], [['💰 Error budget\n0,5% = 50rb request', 'warn']], [['🚀 Budget tersisa\nboleh rilis', 'good'], ['🧊 Budget habis\nfreeze, fokus reliability', 'bad']]],
      edges: [['📏 SLI\n% transfer sukses < 2 s', '🎯 SLO\n99,5% / 30 hari'], ['🎯 SLO\n99,5% / 30 hari', '💰 Error budget\n0,5% = 50rb request'], ['💰 Error budget\n0,5% = 50rb request', '🚀 Budget tersisa\nboleh rilis'], ['💰 Error budget\n0,5% = 50rb request', '🧊 Budget habis\nfreeze, fokus reliability']],
    },
    experiment: {
      goal: 'Mendefinisikan SLI/SLO untuk project utama, mengukurnya dari data nyata (lab), dan menulis SLO document.',
      steps: [
        'Pilih 3 user journey kritis (login, cek saldo, transfer). Untuk masing-masing, tulis SLI availability dan latency.',
        'Ekspos metrik request (status, durasi histogram, route) dari aplikasi ke Prometheus (persiapan Minggu 38).',
        'Tulis query PromQL untuk SLI dan hitung pencapaian 7 hari dari hasil load test berulang.',
        'Tetapkan SLO dan hitung error budget dalam menit dan jumlah request. Rancang alert burn rate (jendela 1 jam & 6 jam).',
        'Tulis SLO document: journey, SLI, SLO, alasan pemilihan angka, error budget policy, pemilik, dan jadwal review.',
      ],
      code: {
        lang: 'promql',
        src: `# SLI availability transfer (30 hari)
sum(rate(http_requests_total{route="POST /transfer", status!~"5.."}[30d]))
/
sum(rate(http_requests_total{route="POST /transfer"}[30d]))

# SLI latency: % request transfer < 2 detik
sum(rate(http_request_duration_seconds_bucket{route="POST /transfer", le="2"}[30d]))
/
sum(rate(http_request_duration_seconds_count{route="POST /transfer"}[30d]))

# Burn rate 1 jam untuk SLO 99,5% (budget 0,005)
(1 - (sum(rate(http_requests_total{route="POST /transfer",status!~"5.."}[1h]))
      / sum(rate(http_requests_total{route="POST /transfer"}[1h])))) / 0.005`,
      },
      expected: 'SLO document yang bisa dipakai untuk memutuskan rilis, dashboard pencapaian SLO, dan alert berbasis burn rate.',
    },
    pitfalls: [
      'Menetapkan SLO 99,999% karena terdengar bagus.',
      'Mengukur SLI dari metrik internal (CPU, uptime server) alih-alih pengalaman user.',
      'Menetapkan error budget policy setelah budget habis, bukan sebelumnya.',
    ],
    quiz: [
      { q: 'Contoh SLI yang baik untuk layanan transfer adalah…', options: ['Penggunaan CPU server', 'Persentase request transfer yang sukses dan selesai di bawah 2 detik', 'Jumlah server', 'Ukuran database'], answer: 1, why: 'SLI harus mencerminkan pengalaman user pada journey yang penting.' },
      { q: 'SLO 99,9% dalam 30 hari setara dengan downtime sekitar…', options: ['4 menit', '43 menit', '7 jam', '3 hari'], answer: 1, why: '0,1% × 30 × 24 × 60 ≈ 43 menit.' },
      { q: 'Perbedaan SLO dan SLA adalah…', options: ['Tidak ada bedanya', 'SLO target internal; SLA kontrak dengan konsekuensi bagi pelanggan', 'SLA untuk latency, SLO untuk availability', 'SLO dibuat oleh pelanggan'], answer: 1, why: 'SLA biasanya lebih longgar dari SLO agar ada ruang aman sebelum melanggar kontrak.' },
      { q: 'Error budget habis di pertengahan bulan. Menurut praktik SRE, yang dilakukan adalah…', options: ['Menaikkan target SLO', 'Mengikuti error budget policy: membekukan rilis berisiko dan fokus pada keandalan', 'Menghapus metrik', 'Tidak ada perubahan'], answer: 1, why: 'Policy yang disepakati sebelumnya menentukan tindakan tanpa perdebatan ulang.' },
      { q: 'Burn rate 10 berarti…', options: ['10 error per detik', 'Error budget terpakai 10× lebih cepat dari laju yang membuatnya habis tepat di akhir periode', 'SLO 10%', '10 server mati'], answer: 1, why: 'Dengan periode 30 hari, budget akan habis dalam ±3 hari.' },
    ],
  },
  {
    title: 'Disaster Recovery',
    summary: 'Backup strategy, RPO, RTO, disaster recovery, dan failover: bersiap untuk hari terburuk, dan membuktikan bahwa pemulihan benar-benar bisa dilakukan.',
    brief: { case: 'Database rusak dan backup tidak bisa digunakan', theory: 'Backup strategy, RPO, RTO, disaster recovery, failover', experiment: 'Simulasi restore database dan service recovery', assessment: 'Ukur RPO/RTO aktual' },
    analogy: {
      emoji: '🧯',
      title: 'Asuransi rumah dan latihan kebakaran',
      story: [
        'Punya **polis asuransi** tidak ada gunanya kalau dokumennya ikut terbakar di rumah yang sama, atau ternyata polisnya kedaluwarsa. Begitu juga backup: harus disimpan **di tempat lain** dan **diuji**.',
        'Dua pertanyaan penting saat bencana: **"Berapa banyak yang boleh hilang?"** — kalau foto keluarga terakhir dicadangkan seminggu lalu, foto minggu ini hilang. Itu **RPO**. **"Berapa lama sampai bisa tinggal lagi?"** — sewa rumah sementara dalam 1 hari atau 1 bulan? Itu **RTO**.',
        'Gedung perkantoran mengadakan **latihan kebakaran** rutin. Bukan karena yakin akan terbakar, tapi karena saat panik, orang hanya bisa melakukan apa yang sudah dilatih. Backup yang belum pernah di-restore hanyalah **harapan**, bukan rencana.',
      ],
      map: [
        ['Polis disimpan di tempat lain', '**Off-site / cross-region backup**'],
        ['Seberapa banyak foto yang boleh hilang', '**RPO** (Recovery Point Objective)'],
        ['Seberapa cepat bisa tinggal lagi', '**RTO** (Recovery Time Objective)'],
        ['Rumah cadangan siap huni', '**Standby / failover site**'],
        ['Latihan kebakaran', '**Restore test / DR drill**'],
      ],
    },
    case: {
      story: 'Seorang engineer menjalankan migration yang salah dan menghapus kolom `balance` di produksi pukul 14:20. Tim mencoba restore dari backup harian pukul 02:00, dan ternyata: file backup 3 hari terakhir korup (job backup gagal diam-diam), backup yang valid berusia 4 hari, restore 800 GB memakan 11 jam, dan tidak ada yang tahu prosedurnya karena terakhir dilakukan 2 tahun lalu. Replica juga ikut kehilangan kolom karena replikasi berjalan sempurna.',
      questions: [
        'Kenapa replica tidak menyelamatkan dari kesalahan ini?',
        'Berapa RPO dan RTO aktual dari kejadian ini, dan berapa seharusnya untuk sistem keuangan?',
        'Teknik backup apa yang memungkinkan restore ke pukul 14:19?',
        'Bagaimana memastikan backup benar-benar bisa dipakai?',
      ],
    },
    theory: [
      {
        h: 'RPO dan RTO',
        body: '**RPO**: titik waktu terakhir data yang bisa dipulihkan, yaitu maksimal data yang hilang (backup harian → RPO hingga 24 jam). **RTO**: waktu dari bencana sampai layanan pulih. Keduanya ditetapkan per sistem berdasarkan dampak bisnis; RPO/RTO yang lebih kecil = biaya lebih besar.',
      },
      {
        h: 'Strategi backup',
        body: 'Replica **bukan** backup: kesalahan manusia, bug, dan ransomware ikut tereplikasi.',
        points: [
          '**Aturan 3-2-1**: 3 salinan, 2 media berbeda, 1 di lokasi lain (dan sebaiknya 1 immutable/offline).',
          '**Full + incremental/differential** backup untuk menghemat waktu dan ruang.',
          '**Point-in-Time Recovery (PITR)** di PostgreSQL: base backup + arsip WAL berkelanjutan → bisa restore ke detik tertentu (`recovery_target_time`). Tool: pgBackRest, WAL-G, Barman.',
          'Enkripsi backup dan batasi aksesnya; backup berisi seluruh data sensitif.',
          'Monitor job backup: sukses, ukuran wajar, usia backup terakhir. Backup yang gagal diam-diam adalah kasus klasik.',
        ],
      },
      {
        h: 'Disaster recovery dan failover',
        body: 'Pola DR dari termurah ke termahal: **backup & restore** (RTO jam–hari) → **pilot light** (infrastruktur minimal selalu siap) → **warm standby** (versi kecil berjalan, tinggal di-scale) → **active-active multi-region** (RTO mendekati nol, paling kompleks). Failover database butuh mekanisme untuk mencegah **split-brain** (dua primary menerima tulisan), misalnya Patroni dengan konsensus etcd.',
      },
      {
        h: 'Uji, uji, uji',
        body: 'Jadwalkan **restore test** otomatis (restore backup ke lingkungan terpisah setiap hari/minggu lalu jalankan query verifikasi) dan **DR drill** berkala dengan runbook. Ukur RPO/RTO **aktual**, bandingkan dengan target, dan perbaiki prosedurnya.',
      },
    ],
    diagram: {
      title: 'RPO dan RTO pada garis waktu bencana',
      rows: [['💾 Backup / WAL terakhir', ['💥 Bencana 14:20', 'bad'], ['✅ Layanan pulih', 'good']], [['⏪ RPO\ndata yang hilang', 'warn'], ['⏩ RTO\nwaktu pemulihan', 'warn']]],
      edges: [['💾 Backup / WAL terakhir', '💥 Bencana 14:20'], ['💥 Bencana 14:20', '✅ Layanan pulih'], ['💾 Backup / WAL terakhir', '⏪ RPO\ndata yang hilang', '', 'dashed'], ['✅ Layanan pulih', '⏩ RTO\nwaktu pemulihan', '', 'dashed']],
      caption: 'Dengan PITR (arsip WAL kontinu), RPO bisa turun dari 24 jam menjadi hitungan detik.',
    },
    experiment: {
      goal: 'Menyiapkan backup dengan PITR, menyimulasikan bencana, melakukan restore, dan mengukur RPO/RTO aktual.',
      steps: [
        'Konfigurasi pgBackRest (atau WAL-G) untuk PostgreSQL di Docker: full backup + arsip WAL ke MinIO (simulasi object storage off-site).',
        'Jalankan beban transfer terus-menerus. Pada waktu T, jalankan "migration salah" (`DROP` kolom/tabel).',
        'Lakukan PITR ke T − 1 detik di instance baru. Catat waktu mulai dan selesai (RTO) serta transaksi terakhir yang terpulihkan (RPO).',
        'Jalankan verifikasi invariant ledger dari Minggu 21 pada hasil restore.',
        'Tulis DR plan + runbook langkah demi langkah, otomatisasi restore test mingguan, dan tambahkan alert usia backup terakhir.',
      ],
      code: {
        lang: 'bash',
        src: `# Backup penuh & arsip WAL berkelanjutan (pgBackRest)
pgbackrest --stanza=ledger --type=full backup

# --- BENCANA terjadi pukul 14:20:00 ---

# Restore ke satu detik sebelum bencana pada instance baru
pgbackrest --stanza=ledger --delta \\
  --type=time --target="2026-11-28 14:19:59+07" \\
  --target-action=promote restore

# Verifikasi setelah start
psql -c "SELECT SUM(amount) FROM postings;"          -- harus 0
psql -c "SELECT max(created_at) FROM postings;"      -- titik pemulihan (RPO)`,
      },
      expected: 'Restore ke titik sebelum kesalahan berhasil dengan kehilangan data hanya beberapa detik, waktu pemulihan terukur, dan runbook yang bisa dijalankan orang lain.',
    },
    pitfalls: [
      'Menganggap replica sebagai backup.',
      'Backup tidak pernah diuji restore.',
      'Backup disimpan di server/akun yang sama dengan produksi, sehingga ikut hilang saat server/akun dikompromikan.',
    ],
    quiz: [
      { q: 'RPO adalah…', options: ['Waktu untuk memulihkan layanan', 'Jumlah maksimum data (dalam waktu) yang boleh hilang', 'Jumlah replica', 'Ukuran backup'], answer: 1, why: 'Recovery Point Objective: titik terakhir yang bisa dipulihkan.' },
      { q: 'Kenapa read replica tidak cukup sebagai backup?', options: ['Replica lebih lambat', 'Kesalahan seperti DROP TABLE atau data korup ikut tereplikasi', 'Replica tidak bisa dibaca', 'Replica tidak punya index'], answer: 1, why: 'Replikasi menyalin semua perubahan, termasuk yang merusak.' },
      { q: 'Teknik yang memungkinkan restore PostgreSQL ke detik tertentu adalah…', options: ['pg_dump harian', 'Point-in-Time Recovery dengan base backup + arsip WAL', 'Snapshot cache', 'Replikasi logical'], answer: 1, why: 'WAL berisi semua perubahan sehingga bisa diputar ulang sampai waktu target.' },
      { q: 'Aturan 3-2-1 untuk backup artinya…', options: ['3 server, 2 database, 1 cache', '3 salinan, 2 media berbeda, 1 di lokasi lain', '3 hari, 2 minggu, 1 bulan', '3 admin, 2 kunci, 1 brankas'], answer: 1, why: 'Diversifikasi salinan melindungi dari kegagalan media dan lokasi.' },
      { q: 'Satu-satunya cara memastikan backup bisa dipakai adalah…', options: ['Memeriksa ukuran file', 'Melakukan restore test secara berkala dan memverifikasi datanya', 'Menyimpan lebih banyak backup', 'Mengenkripsinya'], answer: 1, why: 'Backup yang belum pernah di-restore belum terbukti berguna.' },
    ],
  },
  {
    title: 'Incident Management',
    summary: 'Incident lifecycle, severity, escalation, troubleshooting, dan blameless postmortem: menangani gangguan produksi dengan tenang, terstruktur, dan belajar darinya.',
    brief: { case: 'Produksi mengalami gangguan', theory: 'Incident lifecycle, severity, escalation, troubleshooting, blameless postmortem', experiment: 'Simulasikan incident dan recovery', assessment: 'Buat incident report dan postmortem' },
    analogy: {
      emoji: '🚒',
      title: 'Tim pemadam kebakaran',
      story: [
        'Saat ada kebakaran, pemadam tidak berdebat siapa yang menyalakan kompor. Ada **satu komandan** yang mengatur, ada yang memadamkan api, ada yang mengevakuasi dan memberi kabar ke warga. Prioritas pertama adalah **memadamkan api** (mitigasi), bukan mencari penyebab detail.',
        'Setelah api padam, baru diadakan **investigasi**: apa penyebabnya, kenapa alarm terlambat, apa yang bisa dicegah. Tujuannya memperbaiki sistem (kabel, alarm, prosedur), **bukan mencari kambing hitam**. Kalau orang takut disalahkan, mereka akan menyembunyikan informasi, dan kebakaran berikutnya akan lebih parah. Itulah semangat **blameless postmortem**.',
      ],
      map: [
        ['Alarm kebakaran', '**Alert / deteksi**'],
        ['Komandan lapangan', '**Incident Commander**'],
        ['Petugas yang memberi kabar warga', '**Communications lead** / status page'],
        ['Memadamkan api dulu', '**Mitigasi sebelum root cause**'],
        ['Tingkat bahaya kebakaran', '**Severity** (SEV1–SEV4)'],
        ['Investigasi tanpa mencari kambing hitam', '**Blameless postmortem**'],
      ],
    },
    case: {
      story: 'Jumat 19:40, transfer gagal 60%. Lima engineer bergabung ke chat dan masing-masing mencoba hal berbeda secara paralel: satu me-restart database, satu me-rollback deploy, satu mengubah konfigurasi pool. Tidak ada yang tahu siapa memutuskan apa. CS tidak mendapat informasi untuk menjawab user. Gangguan berlangsung 2 jam 15 menit; belakangan diketahui penyebabnya sertifikat TLS ke bank partner kedaluwarsa. Senin pagi, manajer bertanya: "Siapa yang salah?"',
      questions: [
        'Apa yang salah dari cara tim merespons insiden?',
        'Peran apa yang seharusnya ada selama insiden?',
        'Apa yang seharusnya dilakukan dalam 15 menit pertama?',
        'Bagaimana postmortem bisa menjawab pertanyaan manajer dengan cara yang membangun?',
      ],
    },
    theory: [
      {
        h: 'Incident lifecycle',
        body: '**Deteksi** (alert, laporan user) → **triase** (tentukan severity, buka channel insiden, tunjuk Incident Commander) → **mitigasi** (hentikan dampak: rollback, failover, feature flag off, scale) → **resolusi** (perbaikan permanen) → **postmortem** → **tindak lanjut**. Ukur **MTTD** (waktu mendeteksi), **MTTA** (waktu acknowledge), **MTTR** (waktu pulih).',
      },
      {
        h: 'Severity, peran, dan eskalasi',
        body: 'Severity menentukan siapa yang dibangunkan dan seberapa sering update dikirim.',
        points: [
          '**SEV1**: dampak luas ke fungsi kritis (transfer gagal massal, kebocoran data). Semua tangan, update tiap 15–30 menit, eskalasi ke manajemen.',
          '**SEV2**: fungsi penting terganggu sebagian. **SEV3/4**: dampak kecil, bisa ditangani jam kerja.',
          '**Incident Commander (IC)**: mengoordinasi dan memutuskan, **tidak** ikut debugging. **Ops/Subject matter experts**: investigasi dan eksekusi. **Comms lead**: update stakeholder dan status page. **Scribe**: mencatat timeline.',
          'Satu perubahan dalam satu waktu, diumumkan di channel, agar efeknya bisa diamati.',
        ],
      },
      {
        h: 'Troubleshooting yang sistematis',
        body: 'Mulai dari **apa yang berubah** (deploy, konfigurasi, trafik, dependency, sertifikat, kuota). Gunakan metode **USE** (utilization, saturation, errors) untuk resource dan **RED** (rate, errors, duration) untuk service. Bentuk hipotesis, uji dengan data, persempit. Utamakan mitigasi yang reversibel (rollback, matikan feature flag) dibanding perbaikan cepat yang berisiko.',
      },
      {
        h: 'Blameless postmortem',
        body: 'Postmortem berfokus pada **sistem dan proses**, bukan individu. Asumsinya: setiap orang bertindak masuk akal berdasarkan informasi yang mereka punya saat itu. Pertanyaan "kenapa sistem membiarkan sertifikat kedaluwarsa tanpa peringatan?" jauh lebih berguna daripada "siapa yang lupa memperpanjang?".',
        points: [
          'Isi: ringkasan, dampak (user, durasi, uang), timeline, root cause & faktor pendukung, apa yang berjalan baik, apa yang buruk, di mana kita beruntung, action items (pemilik + tenggat).',
          'Gunakan teknik **5 Whys** atau analisis faktor penyumbang; insiden besar hampir selalu punya lebih dari satu penyebab.',
          'Action item harus konkret dan bisa diverifikasi ("alert 30 hari sebelum sertifikat kedaluwarsa"), bukan "lebih berhati-hati".',
        ],
      },
    ],
    diagram: {
      title: 'Siklus hidup insiden',
      rows: [['🔔 Deteksi'], [['🧭 Triase\nseverity + IC', 'accent']], [['🩹 Mitigasi\nhentikan dampak', 'warn']], ['🔧 Resolusi'], [['📝 Postmortem\n+ action items', 'good']]],
      edges: [['🔔 Deteksi', '🧭 Triase\nseverity + IC', 'MTTA'], ['🧭 Triase\nseverity + IC', '🩹 Mitigasi\nhentikan dampak'], ['🩹 Mitigasi\nhentikan dampak', '🔧 Resolusi', 'MTTR'], ['🔧 Resolusi', '📝 Postmortem\n+ action items'], ['📝 Postmortem\n+ action items', '🔔 Deteksi', 'perbaiki deteksi', 'dashed']],
    },
    experiment: {
      goal: 'Menjalankan simulasi insiden (game day) pada project utama, menanganinya dengan peran yang jelas, lalu menulis incident report dan postmortem.',
      steps: [
        'Siapkan skenario rahasia (minta teman/AI sebagai "game master"): misalnya pool koneksi DB dikecilkan, sertifikat dummy kedaluwarsa, atau Redis dimatikan.',
        'Tulis incident response procedure singkat: definisi severity, peran, template update, dan channel.',
        'Jalankan game day: catat timeline per menit, hipotesis yang dicoba, keputusan mitigasi, dan waktu deteksi/pemulihan.',
        'Setelah pulih, tulis incident report (untuk stakeholder) dan blameless postmortem (untuk tim) menggunakan template.',
        'Implementasikan minimal 2 action item (misal alert baru, runbook) dan ulangi skenario untuk membuktikan MTTD/MTTR membaik.',
      ],
      code: {
        lang: 'markdown',
        src: `# Postmortem: Transfer gagal 60% — 2026-11-21 (SEV1)

## Ringkasan
Transfer ke Bank Partner gagal 19:40–21:55 WIB (2j 15m) karena sertifikat mTLS kedaluwarsa.

## Dampak
- 18.240 transfer gagal (60% dari total), 0 kehilangan dana, 3.100 tiket CS.

## Timeline (WIB)
- 19:40 Error rate transfer naik (alert terpicu 19:52 — terlambat 12 menit)
- 19:58 IC ditunjuk, channel #inc-transfer dibuka
- 21:30 Root cause ditemukan dari log TLS handshake
- 21:55 Sertifikat diperbarui, error rate normal

## Root cause & faktor penyumbang
- Sertifikat diperpanjang manual; tidak ada pemantauan masa berlaku.
- Error TLS dicatat sebagai "connection error" generik.

## Yang berjalan baik / buruk / beruntung
## Action items
| Aksi | Pemilik | Tenggat |
|------|---------|---------|
| Alert 30/7/1 hari sebelum sertifikat kedaluwarsa | Tim Platform | 2026-12-05 |
| Log error TLS dengan detail spesifik | Tim Payment | 2026-12-01 |`,
      },
      expected: 'Insiden simulasi ditangani dengan peran jelas, timeline terdokumentasi, postmortem tanpa menyalahkan, dan perbaikan yang terbukti menurunkan waktu deteksi/pemulihan.',
    },
    pitfalls: [
      'Banyak orang mengubah banyak hal sekaligus tanpa koordinasi.',
      'Mencari root cause sebelum menghentikan dampak.',
      'Postmortem yang berakhir dengan "human error" sebagai root cause.',
    ],
    quiz: [
      { q: 'Prioritas pertama saat insiden SEV1 berlangsung adalah…', options: ['Menemukan root cause lengkap', 'Memitigasi dampak ke user secepat mungkin', 'Menulis postmortem', 'Mencari siapa yang salah'], answer: 1, why: 'Hentikan pendarahan dulu; analisis mendalam dilakukan setelah stabil.' },
      { q: 'Peran Incident Commander adalah…', options: ['Melakukan semua debugging sendiri', 'Mengoordinasi respons, menentukan keputusan, dan menjaga komunikasi', 'Menulis kode perbaikan', 'Menghubungi media'], answer: 1, why: 'IC menjaga gambaran besar; jika ikut debugging, koordinasi terbengkalai.' },
      { q: 'Postmortem disebut blameless karena…', options: ['Tidak ada yang bertanggung jawab', 'Berfokus pada perbaikan sistem dan proses, bukan menghukum individu', 'Tidak boleh menyebut nama sistem', 'Tidak ditulis'], answer: 1, why: 'Lingkungan tanpa takut membuat orang jujur berbagi informasi penting.' },
      { q: 'Action item postmortem yang baik adalah…', options: ['"Lebih berhati-hati saat deploy"', '"Tambahkan alert 30 hari sebelum sertifikat kedaluwarsa, pemilik X, tenggat Y"', '"Jangan ulangi lagi"', '"Tim harus lebih teliti"'], answer: 1, why: 'Action item harus spesifik, punya pemilik, tenggat, dan bisa diverifikasi.' },
      { q: 'Pertanyaan pertama yang sangat berguna saat troubleshooting adalah…', options: ['Bahasa apa yang dipakai?', 'Apa yang berubah baru-baru ini?', 'Berapa jumlah engineer?', 'Kapan terakhir rekrutmen?'], answer: 1, why: 'Sebagian besar insiden dipicu perubahan: deploy, konfigurasi, trafik, atau dependency.' },
    ],
  },
]
