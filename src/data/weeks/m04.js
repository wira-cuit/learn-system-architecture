// Bulan 4 — Performance Engineering
export default [
  {
    title: 'Profiling',
    summary: 'CPU profiling, memory profiling, garbage collection, dan memory leak: berhenti menebak, mulai mengukur di mana waktu dan memori benar-benar habis.',
    brief: { case: 'CPU dan memory server meningkat', theory: 'CPU profiling, memory profiling, garbage collection, memory leak', experiment: 'Profiling backend menggunakan tool bahasa masing-masing', assessment: 'Identifikasi bottleneck' },
    analogy: {
      emoji: '🩺',
      title: 'Dokter yang memeriksa, bukan menebak',
      story: [
        'Pasien datang mengeluh lemas. Dokter yang buruk langsung memberi vitamin. Dokter yang baik **memeriksa dulu**: tensi, tes darah, rontgen. Bisa jadi masalahnya anemia, bisa jadi kurang tidur, bisa jadi infeksi. Obatnya sangat berbeda.',
        'Developer yang buruk melihat CPU tinggi lalu "mengoptimasi" bagian yang menurutnya lambat. Developer yang baik menjalankan **profiler**: alat yang merekam, ratusan kali per detik, fungsi apa yang sedang dijalankan CPU. Hasilnya sering mengejutkan: bottleneck ada di tempat yang tidak pernah dicurigai (serialisasi JSON, regex, logging).',
        '**Flame graph** itu seperti hasil rontgen: lebar setiap balok menunjukkan berapa lama fungsi itu memakan waktu. Cari balok yang paling lebar, di situlah penyakitnya.',
      ],
      map: [
        ['Memeriksa sebelum memberi obat', '**Measure first**: profiling sebelum optimasi'],
        ['Tes darah berkala', '**Sampling profiler**: rekam stack trace tiap beberapa ms'],
        ['Hasil rontgen', '**Flame graph**'],
        ['Penumpukan lemak di pembuluh darah', '**Memory leak**: objek tertahan'],
        ['Petugas kebersihan yang menghentikan aktivitas', '**GC pause**: garbage collector'],
      ],
    },
    case: {
      story: 'Setelah rilis fitur "laporan mutasi", CPU server API naik dari 30% ke 85% dan P95 latency naik dari 120 ms ke 900 ms. Tim menebak penyebabnya query database, lalu menambah index; tidak ada perubahan. Tim lain menebak karena Laravel lambat dan mengusulkan rewrite ke Go. Belum ada yang menjalankan profiler.',
      questions: [
        'Jika CPU naik (bukan hanya latency), apa artinya: CPU-bound atau I/O-bound?',
        'Alat apa yang akan kamu pakai untuk PHP? Untuk Go?',
        'Bagaimana memprofil di produksi tanpa membuat server makin lambat?',
        'Bagaimana kamu membuktikan perbaikanmu benar-benar menyelesaikan masalah?',
      ],
    },
    theory: [
      {
        h: 'Jenis profiler',
        body: 'Profiler menjawab pertanyaan **"waktu/memori habis di mana?"**.',
        points: [
          '**Sampling profiler**: mengambil sampel call stack beberapa ratus kali per detik. Overhead rendah, cocok untuk produksi (Go pprof, PHP: Excimer, SPX, Blackfire, Datadog/Pyroscope continuous profiling).',
          '**Instrumenting/tracing profiler**: mencatat setiap pemanggilan fungsi. Akurat, tapi overhead besar (Xdebug profiler). Hanya untuk development.',
          '**CPU profile**: fungsi mana memakai CPU. **Heap/alloc profile**: siapa yang mengalokasikan memori. **Wall-clock profile**: termasuk waktu menunggu I/O dan lock.',
        ],
      },
      {
        h: 'Membaca flame graph',
        body: 'Sumbu Y adalah kedalaman call stack (bawah = pemanggil, atas = yang dipanggil). **Lebar** balok = proporsi waktu sampel. Urutan kiri-kanan tidak bermakna waktu. Cari "plateau" lebar di bagian atas: itu fungsi yang benar-benar memakan CPU, bukan sekadar pemanggil.',
      },
      {
        h: 'Garbage collection dan alokasi',
        body: 'Bahasa dengan GC (Go, PHP, Java) membebaskan memori otomatis, tapi itu ada biayanya. Semakin banyak objek dialokasikan, semakin sering GC bekerja dan memakan CPU. Di Go, GC berjalan bersamaan dengan program tapi tetap butuh CPU dan sesekali jeda singkat. Mengurangi alokasi (pre-allocate slice, reuse buffer dengan `sync.Pool`, hindari konversi string berulang) sering memberi percepatan besar.\n\nPHP-FPM membersihkan semua memori di akhir setiap request, sehingga leak biasanya hanya berbahaya pada proses jangka panjang (queue worker, Octane, Swoole).',
      },
      {
        h: 'Metodologi: baseline → hipotesis → ukur → ubah satu hal',
        body: 'Optimasi yang baik adalah eksperimen ilmiah: (1) catat **baseline** dengan beban yang bisa diulang, (2) profil dan buat hipotesis, (3) ubah **satu** hal, (4) ukur ulang dengan beban yang sama, (5) simpan hasil di `benchmark.md`. Hukum Amdahl mengingatkan: mempercepat bagian yang hanya 5% dari total waktu tidak akan pernah memberi lebih dari 5% perbaikan.',
      },
    ],
    diagram: {
      title: 'Siklus optimasi berbasis data',
      rows: [['📏 Baseline\nbeban tetap'], ['🔬 Profil\nflame graph', '💡 Hipotesis'], ['🛠️ Ubah SATU hal'], [['📊 Ukur ulang\nbandingkan baseline', 'good']]],
      edges: [['📏 Baseline\nbeban tetap', '🔬 Profil\nflame graph'], ['🔬 Profil\nflame graph', '💡 Hipotesis'], ['💡 Hipotesis', '🛠️ Ubah SATU hal'], ['🛠️ Ubah SATU hal', '📊 Ukur ulang\nbandingkan baseline'], ['📊 Ukur ulang\nbandingkan baseline', '🔬 Profil\nflame graph', 'ulangi', 'dashed']],
    },
    experiment: {
      goal: 'Memprofil endpoint yang lambat di Go dan Laravel, menemukan bottleneck yang sebenarnya, dan membuktikan perbaikannya.',
      steps: [
        'Buat endpoint Go `/report` yang (sengaja) membangun string dengan `+=` dalam loop, memakai regex yang di-compile ulang setiap request, dan `json.Marshal` struct besar.',
        'Aktifkan `net/http/pprof`. Beri beban dengan k6 30 detik, lalu ambil profil: `go tool pprof -http=:9090 http://localhost:8080/debug/pprof/profile?seconds=20`.',
        'Buka flame graph, identifikasi 3 fungsi terlebar. Perbaiki satu per satu (strings.Builder, regex global, pre-allocate) dan ukur setiap perubahan.',
        'Di Laravel, pasang SPX atau Excimer pada endpoint serupa dan lakukan hal yang sama.',
        'Ambil heap profile (`/debug/pprof/heap`) sebelum dan sesudah, bandingkan `alloc_space`.',
      ],
      code: {
        lang: 'go',
        src: `import _ "net/http/pprof" // daftarkan /debug/pprof/*

func main() {
	go http.ListenAndServe("localhost:6060", nil) // port debug terpisah, jangan expose publik
	// ... server utama
}

// ❌ Regex di-compile setiap request + string concat O(n²)
func slow(rows []Row) string {
	out := ""
	for _, r := range rows {
		re := regexp.MustCompile(\`\\d{4}-\\d{2}\`)
		out += re.FindString(r.Note) + ","
	}
	return out
}

// ✅
var monthRe = regexp.MustCompile(\`\\d{4}-\\d{2}\`)
func fast(rows []Row) string {
	var b strings.Builder
	b.Grow(len(rows) * 8)
	for _, r := range rows { b.WriteString(monthRe.FindString(r.Note)); b.WriteByte(',') }
	return b.String()
}`,
      },
      expected: 'Flame graph menunjukkan `regexp.Compile` dan alokasi string mendominasi. Setelah perbaikan, CPU per request turun drastis dan alokasi berkurang berlipat.',
    },
    pitfalls: [
      'Mengoptimasi berdasarkan intuisi tanpa profil.',
      'Memprofil di laptop dengan data 10 baris lalu menyimpulkan perilaku produksi.',
      'Mengekspos endpoint `/debug/pprof` ke internet: membocorkan informasi internal dan bisa dipakai untuk DoS.',
    ],
    quiz: [
      { q: 'Pada flame graph, balok yang **lebar** menandakan…', options: ['Fungsi dipanggil paling awal', 'Fungsi (beserta turunannya) memakan proporsi waktu sampel terbesar', 'Fungsi memakai memori paling banyak', 'Fungsi memiliki bug'], answer: 1, why: 'Lebar balok sebanding dengan jumlah sampel di mana fungsi tersebut ada di call stack.' },
      { q: 'Profiler yang paling aman dipakai di produksi adalah…', options: ['Xdebug profiler', 'Sampling profiler dengan overhead rendah', 'var_dump di setiap fungsi', 'Step debugger'], answer: 1, why: 'Sampling profiler hanya mengambil cuplikan stack secara berkala sehingga overhead-nya kecil.' },
      { q: 'Bagian kode A memakan 5% waktu request. Jika A dipercepat 10×, total waktu request membaik maksimal sekitar…', options: ['10×', '50%', '±4,5%', '0%'], answer: 2, why: 'Hukum Amdahl: hanya 5% yang bisa dipercepat; 5% menjadi 0,5%, sehingga total turun ±4,5%.' },
      { q: 'Mengapa memory leak jarang berbahaya di PHP-FPM tapi berbahaya di Laravel queue worker?', options: ['Queue worker tidak memakai GC', 'PHP-FPM membersihkan memori setiap akhir request, sedangkan worker berjalan terus-menerus', 'PHP-FPM memakai Go', 'Queue worker selalu memakai Redis'], answer: 1, why: 'Proses yang berumur panjang mengakumulasi objek yang tidak dibebaskan.' },
      { q: 'Langkah pertama yang benar sebelum optimasi adalah…', options: ['Rewrite ke bahasa lain', 'Menetapkan baseline yang bisa diulang dan memprofil', 'Menambah index di semua kolom', 'Menambah server'], answer: 1, why: 'Tanpa baseline dan data profil, kamu tidak tahu apa yang harus diubah atau apakah perubahan berhasil.' },
    ],
  },
  {
    title: 'Database Performance',
    summary: 'N+1 query, indexing, query optimization, dan connection pooling: alasan paling umum aplikasi web lambat, dan cara memperbaikinya dengan bukti.',
    brief: { case: 'API menghasilkan ribuan query', theory: 'N+1, indexing, query optimization, connection pooling', experiment: 'Optimasi query dan benchmark', assessment: 'Bandingkan execution plan' },
    analogy: {
      emoji: '🛒',
      title: 'Belanja ke minimarket bolak-balik',
      story: [
        'Kamu disuruh membeli 50 barang. Cara pertama: jalan ke minimarket, beli **satu barang**, pulang, lalu berangkat lagi untuk barang kedua... 50 kali. Itu **N+1 query**: satu query untuk daftar, lalu N query untuk detail masing-masing. Setiap perjalanan pendek, tapi totalnya sangat lama.',
        'Cara kedua: tulis **daftar belanja**, berangkat sekali, ambil semuanya. Itu **eager loading** (`with()`) atau `WHERE id IN (...)`.',
        'Lalu ada **connection pool**: alih-alih membeli mobil baru setiap kali mau belanja, keluarga punya beberapa **mobil bersama** yang dipakai bergantian. Kalau semua mobil sedang dipakai, anggota keluarga lain harus menunggu. Kalau mobilnya terlalu banyak, garasi (database) tidak muat.',
      ],
      map: [
        ['Bolak-balik 50 kali', '**N+1 query**'],
        ['Daftar belanja sekali jalan', '**Eager loading / batch query**'],
        ['Waktu perjalanan', '**Network round-trip** ke database'],
        ['Mobil bersama keluarga', '**Connection pool**'],
        ['Garasi terbatas', '`max_connections` PostgreSQL'],
      ],
    },
    case: {
      story: 'Endpoint `GET /accounts/{id}/statement` menampilkan 100 transaksi terakhir beserta nama penerima, nama bank, dan kategori. Laravel Debugbar menunjukkan **301 query** per request. Saat trafik naik, PostgreSQL mulai menolak koneksi baru: `FATAL: sorry, too many clients already`. Tim menaikkan `max_connections` ke 2.000, dan database justru menjadi lebih lambat.',
      questions: [
        'Dari mana angka 301 query itu berasal?',
        'Kenapa menaikkan `max_connections` ke 2.000 malah memperburuk keadaan?',
        'Bagaimana menghitung jumlah koneksi yang dibutuhkan semua instance aplikasi?',
        'Apa peran PgBouncer dalam situasi ini?',
      ],
    },
    theory: [
      {
        h: 'N+1 query',
        body: 'Pola: 1 query mengambil daftar, lalu setiap item memicu query tambahan saat relasinya diakses (lazy loading). 100 transaksi × 3 relasi = 300 query + 1. Walau tiap query hanya 1 ms, 301 round-trip menjadi 300+ ms, belum termasuk beban di database.',
        points: [
          'Laravel: gunakan `with([\'recipient\', \'bank\', \'category\'])` dan aktifkan `Model::preventLazyLoading()` di non-produksi agar N+1 langsung ketahuan.',
          'Go: kumpulkan ID lalu satu query `WHERE id = ANY($1)`, atau gunakan JOIN.',
          'Deteksi otomatis: hitung jumlah query per request di test (`DB::getQueryLog()`), gagal jika melebihi batas.',
        ],
      },
      {
        h: 'Optimasi query: baca execution plan',
        body: 'Gunakan `EXPLAIN (ANALYZE, BUFFERS)` dan perhatikan: node dengan waktu terbesar, **Seq Scan** pada tabel besar dengan filter selektif, **Sort** yang tumpah ke disk (`external merge`), **Nested Loop** dengan perkiraan baris yang meleset jauh.',
        points: [
          'Ambil hanya kolom yang dibutuhkan; `SELECT *` mencegah index-only scan dan memperbesar transfer data.',
          'Pagination dengan `OFFSET 100000` tetap membaca 100.000 baris. Gunakan **keyset pagination**: `WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 20`.',
          'Agregasi berat untuk dashboard: pertimbangkan tabel ringkasan atau materialized view.',
        ],
      },
      {
        h: 'Connection pooling',
        body: 'Setiap koneksi PostgreSQL adalah **satu process** di server database (±5–10 MB memori, plus biaya context switch). Ribuan koneksi aktif membuat database sibuk mengelola koneksi, bukan menjalankan query. Throughput database biasanya optimal pada jumlah koneksi aktif yang kecil, kira-kira **(jumlah core × 2) + jumlah disk**.',
        points: [
          '**PgBouncer** (mode transaction pooling) memungkinkan ribuan koneksi client berbagi puluhan koneksi server.',
          'Hitung total: `jumlah instance × worker per instance × koneksi per worker` harus di bawah batas pool.',
          'Di Go, atur `SetMaxOpenConns`, `SetMaxIdleConns`, `SetConnMaxLifetime` secara eksplisit.',
        ],
      },
    ],
    diagram: {
      title: 'N+1 vs eager loading',
      rows: [[['❌ Lazy loading', 'bad'], ['✅ Eager loading', 'good']], ['1 query transaksi\n+ 100 × recipient\n+ 100 × bank …', '1 query transaksi\n+ 1 query WHERE id IN (…)\nper relasi'], [['301 round-trip', 'bad'], ['4 round-trip', 'good']]],
      edges: [['❌ Lazy loading', '1 query transaksi\n+ 100 × recipient\n+ 100 × bank …'], ['1 query transaksi\n+ 100 × recipient\n+ 100 × bank …', '301 round-trip'], ['✅ Eager loading', '1 query transaksi\n+ 1 query WHERE id IN (…)\nper relasi'], ['1 query transaksi\n+ 1 query WHERE id IN (…)\nper relasi', '4 round-trip']],
    },
    experiment: {
      goal: 'Menemukan dan memperbaiki N+1, mengoptimasi query berat, dan menguji efek ukuran connection pool.',
      steps: [
        'Seed 100.000 akun dan 5 juta transaksi dengan relasi recipient, bank, category.',
        'Buat endpoint statement versi lazy loading. Hitung jumlah query dan waktu dengan k6 (50 VU, 1 menit).',
        'Perbaiki dengan eager loading, aktifkan `preventLazyLoading`, ukur ulang.',
        'Ganti pagination OFFSET dengan keyset pagination, bandingkan EXPLAIN untuk halaman ke-5.000.',
        'Pasang PgBouncer di docker-compose. Uji throughput dengan pool server 10, 50, 200 dan catat titik optimalnya.',
      ],
      code: {
        lang: 'php',
        src: `// AppServiceProvider::boot()
Model::preventLazyLoading(! app()->isProduction());

// ❌ N+1
$txs = Transaction::where('account_id', $id)->latest()->take(100)->get();
foreach ($txs as $t) { $t->recipient->name; $t->bank->name; }

// ✅ Eager loading + kolom secukupnya + keyset pagination
$txs = Transaction::query()
    ->select(['id', 'account_id', 'recipient_id', 'bank_id', 'amount', 'created_at'])
    ->with(['recipient:id,name', 'bank:id,name'])
    ->where('account_id', $id)
    ->when($cursor, fn ($q) => $q->where('created_at', '<', $cursor))
    ->orderByDesc('created_at')
    ->limit(100)
    ->get();`,
      },
      expected: 'Jumlah query turun dari ±301 menjadi ±3, latency turun berlipat. Keyset pagination konstan di halaman berapa pun. Throughput naik seiring pool sampai titik tertentu lalu turun ketika pool terlalu besar.',
    },
    pitfalls: [
      'Menaikkan `max_connections` sebagai solusi "too many clients".',
      'Eager loading berlebihan: memuat relasi yang tidak dipakai dan ribuan baris anak.',
      'Mengoptimasi query satu per satu tanpa melihat jumlah query per request.',
    ],
    quiz: [
      { q: 'Halaman menampilkan 50 order dan nama customer masing-masing dengan 51 query. Ini disebut…', options: ['Deadlock', 'N+1 query', 'Phantom read', 'Cache stampede'], answer: 1, why: '1 query daftar + 50 query relasi = pola N+1.' },
      { q: 'Kenapa menaikkan max_connections PostgreSQL ke ribuan bisa memperlambat database?', options: ['Koneksi dienkripsi', 'Setiap koneksi adalah process; overhead memori & context switch menurunkan throughput', 'Index menjadi tidak valid', 'WAL berhenti'], answer: 1, why: 'Database menghabiskan sumber daya untuk mengelola banyak process, bukan mengeksekusi query.' },
      { q: 'Masalah utama `OFFSET 200000 LIMIT 20` adalah…', options: ['Hasilnya acak', 'Database tetap harus membaca dan membuang 200.000 baris pertama', 'Tidak bisa memakai ORDER BY', 'Membutuhkan transaksi'], answer: 1, why: 'Offset tidak bisa melompat; keyset pagination memakai index untuk langsung mulai dari posisi terakhir.' },
      { q: 'Fungsi PgBouncer dalam mode transaction pooling adalah…', options: ['Membuat backup', 'Membiarkan banyak koneksi client berbagi sedikit koneksi server', 'Membagi data ke beberapa shard', 'Mengenkripsi query'], answer: 1, why: 'Koneksi server dipinjamkan per transaksi lalu dikembalikan ke pool.' },
      { q: 'Cara efektif mencegah N+1 kembali masuk ke codebase Laravel adalah…', options: ['Code review manual', 'Model::preventLazyLoading() di non-produksi + test batas jumlah query', 'Menghapus relasi Eloquent', 'Memakai raw SQL di semua tempat'], answer: 1, why: 'Lazy loading menjadi exception saat development/test sehingga langsung ketahuan.' },
    ],
  },
  {
    title: 'Caching Architecture',
    summary: 'Cache-aside, write-through, write-behind, TTL, invalidation, dan cache stampede: mempercepat sistem tanpa menyajikan data yang salah.',
    brief: { case: 'Database overload akibat request berulang', theory: 'Cache aside, write through, write behind, TTL, invalidation, cache stampede', experiment: 'Integrasi Redis dan simulasi cache failure', assessment: 'Ukur cache hit ratio' },
    sim: 'cache',
    analogy: {
      emoji: '📝',
      title: 'Kertas contekan harga di kasir',
      story: [
        'Kasir warung setiap kali ditanya harga harus **menelepon gudang pusat** (database), 30 detik per pertanyaan. Kasir cerdas menulis harga yang sering ditanya di **kertas contekan** (cache) di mejanya. Pertanyaan berikutnya dijawab dalam 1 detik.',
        'Masalahnya: harga bisa berubah. Kalau contekan tidak pernah diperbarui, kasir menjual dengan **harga basi**. Jadi kasir memberi tanda "berlaku sampai jam 3" (**TTL**), atau gudang menelepon setiap ada perubahan harga agar contekan dicoret (**invalidation**).',
        'Bahaya lain: jam 3 tepat, semua contekan kedaluwarsa bersamaan, dan 100 pembeli bertanya di detik yang sama. Kasir menelepon gudang 100 kali sekaligus dan gudang kewalahan. Itulah **cache stampede**.',
      ],
      map: [
        ['Kertas contekan', '**Cache** (Redis)'],
        ['Telepon gudang pusat', 'Query **database**'],
        ['Tulis di contekan setelah menelepon', '**Cache-aside**'],
        ['Tanda "berlaku sampai jam 3"', '**TTL**'],
        ['Coret contekan saat harga berubah', '**Invalidation**'],
        ['100 telepon serentak saat kedaluwarsa', '**Cache stampede / thundering herd**'],
      ],
    },
    case: {
      story: 'Endpoint `GET /products/{id}` dipanggil 20.000×/menit, 95% untuk 200 produk populer. Database CPU 90%. Tim menambahkan Redis cache-aside dengan TTL 10 menit, CPU turun ke 20%. Namun muncul dua masalah baru: (1) admin mengubah harga promo tapi user masih melihat harga lama selama 10 menit, dan (2) setiap 10 menit CPU database melonjak ke 100% selama beberapa detik.',
      questions: [
        'Mengapa harga lama masih tampil? Apa pilihan invalidation-nya?',
        'Apa penyebab lonjakan CPU setiap 10 menit?',
        'Data apa yang **tidak boleh** di-cache begitu saja di sistem keuangan (misalnya saldo)?',
        'Bagaimana jika Redis mati? Apakah aplikasi ikut mati?',
      ],
    },
    theory: [
      {
        h: 'Pola-pola caching',
        body: 'Setiap pola punya trade-off antara kecepatan, konsistensi, dan kompleksitas.',
        points: [
          '**Cache-aside (lazy loading)**: baca cache → miss → baca DB → simpan ke cache. Paling umum dan sederhana. Data bisa basi sampai TTL habis atau di-invalidate.',
          '**Read-through**: cache sendiri yang memuat dari DB saat miss (logika sama, letaknya di library cache).',
          '**Write-through**: setiap tulis ke DB juga langsung menulis cache. Cache selalu segar, tapi penulisan lebih lambat.',
          '**Write-behind (write-back)**: tulis ke cache dulu, DB disinkronkan belakangan secara batch. Sangat cepat, tapi data bisa **hilang** jika cache mati. Hampir tidak pernah cocok untuk data keuangan.',
        ],
      },
      {
        h: 'Invalidation: masalah tersulit',
        body: '"There are only two hard things in Computer Science: cache invalidation and naming things." Strategi: (1) **TTL** pendek: sederhana, data basi maksimal sebesar TTL; (2) **hapus key saat data berubah** (delete-on-write), sebaiknya setelah transaksi DB commit; (3) **versioned key** (`product:42:v17`) sehingga versi baru otomatis memakai key baru.\n\nUrutan penting: **update DB dulu, lalu hapus cache**. Jika urutannya terbalik, request lain bisa mengisi ulang cache dengan data lama di antara dua langkah.',
      },
      {
        h: 'Cache stampede dan cara mencegahnya',
        body: 'Ketika key populer kedaluwarsa, ribuan request miss bersamaan dan semuanya menghantam database.',
        points: [
          '**Lock/single-flight**: hanya satu request yang memuat ulang; sisanya menunggu atau memakai nilai lama (`Cache::lock()` di Laravel, `singleflight` di Go).',
          '**TTL jitter**: tambahkan acak ±10% ke TTL agar key tidak kedaluwarsa serentak.',
          '**Stale-while-revalidate / early refresh**: perbarui di latar belakang sebelum benar-benar kedaluwarsa (`Cache::flexible()` di Laravel 11+).',
        ],
      },
      {
        h: 'Apa yang boleh dan tidak boleh di-cache',
        body: 'Cache cocok untuk data yang **sering dibaca, jarang berubah, dan boleh sedikit basi**: katalog, konfigurasi, kurs referensi, profil publik. Untuk **saldo dan keputusan transaksi**, sumber kebenaran harus database dengan locking yang benar; cache boleh dipakai untuk **tampilan**, tidak untuk validasi "saldo cukup?".\n\nRancang aplikasi agar **tetap berjalan** (lebih lambat) jika Redis mati: tangkap error cache, fallback ke DB, dan lindungi DB dengan rate limit.',
      },
    ],
    diagram: {
      title: 'Cache-aside',
      rows: [['📱 Request'], [['⚡ Redis\ncek key', 'good']], ['✅ HIT → kembalikan', ['🐢 MISS → query DB', 'warn']], ['🗄️ PostgreSQL'], ['💾 SET key TTL']],
      edges: [['📱 Request', '⚡ Redis\ncek key'], ['⚡ Redis\ncek key', '✅ HIT → kembalikan', '~1 ms'], ['⚡ Redis\ncek key', '🐢 MISS → query DB'], ['🐢 MISS → query DB', '🗄️ PostgreSQL', '~50 ms'], ['🗄️ PostgreSQL', '💾 SET key TTL']],
    },
    experiment: {
      goal: 'Mengintegrasikan Redis, mengukur hit ratio, mereproduksi stampede, dan menguji perilaku saat Redis mati.',
      steps: [
        'Tambahkan Redis ke docker-compose. Implementasikan cache-aside untuk `GET /products/{id}` dengan TTL 60 detik.',
        'Beri beban k6 dengan distribusi realistis (80% request ke 20 produk). Catat hit ratio dari `INFO stats` (`keyspace_hits / (hits + misses)`) dan CPU database.',
        'Set TTL semua key sama, tunggu kedaluwarsa saat beban jalan, amati lonjakan query (stampede). Lalu perbaiki dengan `Cache::lock` + jitter.',
        'Implementasikan invalidation saat admin mengubah harga (setelah commit). Buktikan harga baru tampil < 1 detik.',
        'Matikan container Redis saat beban jalan. Aplikasi harus tetap melayani (fallback ke DB), bukan error 500.',
      ],
      code: {
        lang: 'php',
        src: `public function find(int $id): array
{
    $key = "product:{$id}";
    try {
        return Cache::remember($key, now()->addSeconds(60 + random_int(0, 10)), // jitter
            fn () => Cache::lock("lock:{$key}", 5)->block(3,          // single-flight
                fn () => Cache::get($key) ?? Product::findOrFail($id)->toArray()
            )
        );
    } catch (\\Throwable $e) {             // Redis mati → tetap jalan
        report($e);
        return Product::findOrFail($id)->toArray();
    }
}

// Saat update harga:
DB::afterCommit(fn () => Cache::forget("product:{$id}"));`,
      },
      expected: 'Hit ratio > 90%, CPU database turun drastis, tidak ada lonjakan saat kedaluwarsa, harga baru langsung terlihat, dan aplikasi tetap hidup ketika Redis mati.',
    },
    pitfalls: [
      'Memvalidasi saldo atau stok dari cache.',
      'Menghapus cache **sebelum** transaksi DB commit sehingga cache terisi ulang dengan data lama.',
      'Cache tanpa batas memori atau tanpa eviction policy (`maxmemory-policy`) sehingga Redis kehabisan memori.',
    ],
    quiz: [
      { q: 'Pola "cek cache, jika miss ambil dari DB lalu simpan ke cache" disebut…', options: ['Write-behind', 'Cache-aside', 'Write-through', 'Sharding'], answer: 1, why: 'Aplikasi sendiri yang mengatur pemuatan cache saat miss.' },
      { q: 'Lonjakan beban DB setiap kali key populer kedaluwarsa disebut…', options: ['Cache stampede', 'Cache hit', 'Deadlock', 'Replication lag'], answer: 0, why: 'Banyak request miss bersamaan dan semuanya memuat ulang dari DB.' },
      { q: 'Urutan yang lebih aman saat data berubah adalah…', options: ['Hapus cache, lalu update DB', 'Update DB (commit), lalu hapus cache', 'Update cache saja', 'Tidak perlu invalidation jika ada TTL'], answer: 1, why: 'Jika cache dihapus duluan, request lain bisa mengisinya lagi dengan data lama sebelum DB terupdate.' },
      { q: 'Mengapa write-behind berisiko untuk data transaksi keuangan?', options: ['Terlalu lambat', 'Data yang belum disinkronkan ke DB hilang jika cache mati', 'Tidak bisa memakai TTL', 'Membutuhkan index'], answer: 1, why: 'Cache menjadi sumber kebenaran sementara tanpa jaminan durability database.' },
      { q: 'Menambahkan nilai acak kecil pada TTL bertujuan…', options: ['Keamanan', 'Mencegah banyak key kedaluwarsa pada saat yang sama', 'Menghemat memori', 'Mempercepat SET'], answer: 1, why: 'Jitter menyebarkan waktu kedaluwarsa sehingga mengurangi risiko stampede.' },
    ],
  },
  {
    title: 'Load Testing',
    summary: 'Latency, throughput, P50/P95/P99, serta load, stress, spike, dan soak testing dengan k6: mengetahui batas sistem sebelum user yang menemukannya.',
    brief: { case: 'Sistem lambat saat trafik meningkat', theory: 'Latency, throughput, P50, P95, P99, load, stress, spike, soak testing', experiment: 'Gunakan k6 untuk menguji 100–1.000 virtual users', assessment: 'Buat performance report' },
    sim: 'latency',
    analogy: {
      emoji: '🌉',
      title: 'Uji beban jembatan sebelum dibuka',
      story: [
        'Sebelum jembatan dibuka untuk umum, insinyur **menguji bebannya**: truk demi truk ditambahkan sambil mengukur lenturan. Mereka mencari tahu: berapa beban normal yang aman (**load test**), di titik mana jembatan mulai retak (**stress test**), apa yang terjadi kalau tiba-tiba 50 truk masuk sekaligus (**spike test**), dan apakah jembatan tetap kuat setelah dilalui beban berjam-jam (**soak test**).',
        'Mengukur kecepatan juga ada triknya. Kalau 99 mobil melintas dalam 1 menit tapi 1 ambulans tertahan 2 jam, **rata-ratanya** masih terlihat bagus. Padahal ambulans itu yang paling penting. Karena itu engineer melihat **persentil**: P95 berarti 95% mobil lebih cepat dari angka ini. Coba simulasi di bawah dan lihat bagaimana rata-rata menipu!',
      ],
      map: [
        ['Beban normal harian', '**Load test**'],
        ['Tambah terus sampai retak', '**Stress test**: cari breaking point'],
        ['50 truk masuk sekaligus', '**Spike test**: flash sale, push notification'],
        ['Beban berjam-jam', '**Soak test**: memory leak, pool exhaustion'],
        ['Mobil per menit', '**Throughput** (RPS)'],
        ['Waktu tempuh satu mobil', '**Latency** (P50/P95/P99)'],
      ],
    },
    case: {
      story: 'Marketing berencana kampanye cashback yang diperkirakan membawa 10× trafik normal. Satu-satunya data performa yang ada: "rata-rata response time 180 ms". Di kampanye sebelumnya, sistem tumbang 15 menit setelah notifikasi push dikirim ke 2 juta user, padahal "rata-rata response time masih normal" di dashboard sampai menit ke-14.',
      questions: [
        'Kenapa rata-rata response time tidak memperingatkan apa-apa sebelum sistem tumbang?',
        'Jenis pengujian apa saja yang perlu dilakukan sebelum kampanye?',
        'Bagaimana menentukan target P95 yang masuk akal?',
        'Bagaimana memastikan hasil load test mencerminkan produksi?',
      ],
    },
    theory: [
      {
        h: 'Latency, throughput, dan hubungan keduanya',
        body: '**Latency** = berapa lama satu request selesai. **Throughput** = berapa request selesai per detik. Saat beban rendah, menambah beban menaikkan throughput dengan latency stabil. Setelah melewati kapasitas, request mulai **antre**: throughput datar, latency melonjak eksponensial. Titik belok itu adalah kapasitas sistemmu.\n\n**Little\'s Law**: jumlah request yang sedang diproses = throughput × latency. Jika 500 RPS dan latency 0,2 detik, rata-rata ada 100 request bersamaan: kamu butuh minimal 100 worker.',
      },
      {
        h: 'Kenapa persentil, bukan rata-rata',
        body: 'Distribusi latency selalu **miring** dengan ekor panjang (GC pause, lock, cache miss, retry). Rata-rata menyembunyikan ekor itu.',
        points: [
          '**P50** (median): pengalaman user tipikal.',
          '**P95/P99**: pengalaman user yang kurang beruntung. Pada 1 juta request per hari, P99 = 10.000 request yang lebih lambat dari angka itu.',
          'Satu halaman memanggil banyak API: jika memanggil 20 API, peluang setidaknya satu terkena latency P95 adalah 1 − 0,95²⁰ ≈ **64%**.',
          'Jangan merata-rata persentil antar server; hitung dari data mentah/histogram.',
        ],
      },
      {
        h: 'Empat jenis load test',
        body: 'Setiap jenis menjawab pertanyaan berbeda.',
        points: [
          '**Load**: beban yang diharapkan (mis. 2× puncak normal) selama 10–30 menit. Apakah SLO terpenuhi?',
          '**Stress**: naikkan bertahap sampai gagal. Di mana breaking point dan **bagaimana** sistem gagal (graceful atau runtuh total)?',
          '**Spike**: lonjakan mendadak 10×. Apakah autoscaling/antrian/rate limit bekerja?',
          '**Soak**: beban sedang selama berjam-jam. Ada leak memori atau koneksi?',
        ],
      },
      {
        h: 'Load test yang jujur',
        body: 'Hasil hanya berarti jika lingkungan dan skenario realistis: data sebesar produksi (index dan cache berperilaku beda di data kecil), campuran endpoint sesuai pola trafik nyata, **think time** antar aksi, dan generator beban di mesin terpisah agar tidak berebut CPU. Selalu definisikan **threshold** (mis. P95 < 300 ms, error < 0,1%) sehingga load test bisa lulus/gagal otomatis di CI.',
      },
    ],
    diagram: {
      title: 'Throughput vs latency saat beban naik',
      rows: [['🙂 Beban rendah\nlatency stabil'], [['😐 Mendekati kapasitas\nantrean mulai terbentuk', 'warn']], [['🔥 Melewati kapasitas\nlatency meledak, error naik', 'bad']]],
      edges: [['🙂 Beban rendah\nlatency stabil', '😐 Mendekati kapasitas\nantrean mulai terbentuk', 'tambah VU'], ['😐 Mendekati kapasitas\nantrean mulai terbentuk', '🔥 Melewati kapasitas\nlatency meledak, error naik', 'tambah VU']],
      caption: 'Tujuan stress test: menemukan titik kuning sebelum produksi menemukannya, dan memastikan titik merah gagal dengan anggun.',
    },
    experiment: {
      goal: 'Membuat baseline performa project utama dan performance report yang bisa dipertanggungjawabkan.',
      steps: [
        'Tulis skrip k6 dengan skenario campuran: 60% cek saldo, 25% riwayat transaksi, 15% transfer. Tambahkan `sleep` sebagai think time.',
        'Jalankan load test 100 VU selama 10 menit dengan threshold P95 < 300 ms dan error < 1%.',
        'Jalankan stress test bertahap 100 → 1.000 VU. Catat di VU berapa P95 melewati target dan apa yang pertama kali habis (CPU app, koneksi DB, CPU DB).',
        'Jalankan spike test (0 → 800 VU dalam 10 detik) dan soak test (150 VU, 1 jam). Pantau memori proses.',
        'Tulis `performance-report.md`: lingkungan, skenario, grafik, bottleneck, rekomendasi, dan kapasitas yang aman.',
      ],
      code: {
        lang: 'javascript',
        src: `import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    stress: {
      executor: 'ramping-vus',
      stages: [
        { duration: '2m', target: 100 },
        { duration: '3m', target: 500 },
        { duration: '3m', target: 1000 },
        { duration: '2m', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<300', 'p(99)<800'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const r = Math.random();
  const url = r < 0.6 ? '/api/balance' : r < 0.85 ? '/api/statement' : '/api/transfer';
  const res = url === '/api/transfer'
    ? http.post(\`http://localhost:8000\${url}\`, JSON.stringify({ to: 2, amount: 1000 }), { headers: { 'Content-Type': 'application/json' } })
    : http.get(\`http://localhost:8000\${url}\`);
  check(res, { 'status 2xx': (x) => x.status < 300 });
  sleep(1);
}`,
      },
      expected: 'Kamu tahu kapasitas sistem dalam angka (mis. "aman sampai 420 RPS dengan P95 < 300 ms"), komponen yang pertama kali jenuh, dan perilaku sistem saat melewati batas.',
    },
    pitfalls: [
      'Melaporkan rata-rata saja tanpa P95/P99 dan error rate.',
      'Menjalankan k6 di mesin yang sama dengan aplikasi yang diuji.',
      'Menguji endpoint tunggal dengan data kecil yang seluruhnya muat di cache.',
    ],
    quiz: [
      { q: 'P95 = 400 ms artinya…', options: ['Rata-rata latency 400 ms', '95% request selesai dalam 400 ms atau kurang', '5% request selesai dalam 400 ms', 'Latency maksimum 400 ms'], answer: 1, why: 'Persentil ke-95: 95% sampel berada di bawah nilai tersebut.' },
      { q: 'Tes yang tujuannya menemukan memory leak atau koneksi bocor adalah…', options: ['Spike test', 'Stress test', 'Soak test', 'Smoke test'], answer: 2, why: 'Soak test menjalankan beban sedang dalam waktu lama sehingga kebocoran bertahap terlihat.' },
      { q: 'Throughput 200 RPS dengan latency rata-rata 0,5 detik. Menurut Little\'s Law, rata-rata request bersamaan adalah…', options: ['40', '100', '400', '200'], answer: 1, why: 'L = λ × W = 200 × 0,5 = 100.' },
      { q: 'Saat beban melewati kapasitas, pola yang biasa terlihat adalah…', options: ['Throughput naik terus, latency turun', 'Throughput mendatar, latency melonjak karena antrean', 'Latency stabil, error nol', 'CPU turun'], answer: 1, why: 'Sistem tidak bisa memproses lebih cepat, sehingga request menumpuk di antrean.' },
      { q: 'Halaman memanggil 20 API, masing-masing dengan P95 tertentu. Peluang satu page view terkena setidaknya satu request lambat (di atas P95) kira-kira…', options: ['5%', '20%', '64%', '95%'], answer: 2, why: '1 − 0,95²⁰ ≈ 0,64. Tail latency sangat terasa pada halaman yang memanggil banyak layanan.' },
    ],
  },
]
