// Bulan 10 — Observability & Production Engineering
export default [
  {
    title: 'Logging Architecture',
    summary: 'Structured logging, correlation ID, trace ID, dan log level: log yang bisa dicari, dihubungkan, dan dipakai untuk menjawab "apa yang terjadi pada transaksi ini?".',
    brief: { case: 'Sulit menemukan penyebab transaksi gagal', theory: 'Structured logging, correlation ID, trace ID, log levels', experiment: 'Implementasi centralized logging', assessment: 'Analisis log transaksi' },
    analogy: {
      emoji: '🧳',
      title: 'Nomor resi bagasi di bandara',
      story: [
        'Saat kamu check-in bagasi, koper diberi **label dengan nomor resi**. Koper melewati banyak petugas: konter, ban berjalan, pemindai, gudang, pesawat, bandara tujuan. Setiap petugas mencatat nomor resi yang sama di catatannya. Kalau koper hilang, cukup cari nomor resi itu di semua catatan, dan perjalanan koper terlihat lengkap.',
        'Bayangkan jika setiap petugas menulis catatan bebas tanpa nomor resi: "ada koper biru lewat jam 3-an". Mencari kopermu di antara jutaan catatan seperti itu hampir mustahil. Itulah log tidak terstruktur tanpa **correlation ID**.',
        'Catatan juga harus ditulis dalam **format formulir yang sama** (tanggal, petugas, resi, lokasi, status), bukan karangan bebas. Itulah **structured logging**: log berupa field yang bisa difilter dan dihitung.',
      ],
      map: [
        ['Nomor resi bagasi', '**Correlation ID / trace ID**'],
        ['Catatan setiap petugas', '**Log** dari setiap service'],
        ['Formulir seragam', '**Structured log** (JSON dengan field tetap)'],
        ['Pusat informasi bagasi', '**Centralized logging** (Loki, ELK)'],
        ['Tingkat urgensi catatan', '**Log level**: DEBUG, INFO, WARN, ERROR'],
      ],
    },
    case: {
      story: 'User melapor: "Transfer saya Rp2 juta tanggal 20 jam 10 pagi gagal tapi saldo terpotong." Engineer harus SSH ke 6 server aplikasi, `grep` file log masing-masing, menemukan ribuan baris "Transfer failed" tanpa ID transaksi, dan log dari Payment Service memakai format berbeda. Butuh 4 jam untuk menemukan bahwa request tersebut timeout di Payment Service lalu di-retry oleh worker. Sementara itu, log produksi berisi nomor kartu dan token user dalam plaintext.',
      questions: [
        'Informasi apa yang harus ada di setiap baris log agar kasus ini bisa ditelusuri dalam 5 menit?',
        'Bagaimana satu ID bisa mengikuti request melintasi HTTP, queue, dan worker?',
        'Log level apa untuk timeout yang di-retry dan berhasil? Untuk yang akhirnya gagal?',
        'Data apa yang tidak boleh masuk log?',
      ],
    },
    theory: [
      {
        h: 'Structured logging',
        body: 'Tulis log sebagai **event terstruktur** (JSON) dengan field konsisten, bukan kalimat bebas. Field minimum: `timestamp` (UTC, ISO 8601), `level`, `service`, `env`, `message` (singkat & konstan), `trace_id`, `request_id`, `user_id`/`account_id` (jika relevan dan aman), serta konteks spesifik (`transfer_id`, `amount`, `error_code`, `duration_ms`).\n\nPesan yang konstan (`"transfer.debit_failed"`) dan nilai variabel di field terpisah membuat log bisa dihitung dan dikelompokkan.',
      },
      {
        h: 'Correlation ID dan konteks',
        body: 'Buat ID di tepi sistem (load balancer/middleware) jika belum ada, kembalikan di response header, dan **propagasikan** ke setiap panggilan HTTP keluar, pesan queue (header/metadata), dan job. Di Laravel gunakan `Log::withContext()` di middleware; di Go simpan di `context.Context` dan gunakan logger yang membaca dari context (`slog`). Dengan W3C `traceparent` (Minggu 39), ID ini sama dengan trace ID.',
      },
      {
        h: 'Log level dan volume',
        body: 'Gunakan level dengan disiplin, karena level menentukan alert dan biaya penyimpanan.',
        points: [
          '**ERROR**: operasi gagal dan butuh perhatian (transfer gagal final, invariant dilanggar).',
          '**WARN**: hal tidak normal yang tertangani (retry berhasil, fallback dipakai).',
          '**INFO**: peristiwa bisnis penting (transfer dibuat, pembayaran sukses).',
          '**DEBUG**: detail untuk pengembangan; mati di produksi atau di-sampling.',
          'Log volume tinggi mahal: sampling untuk log sukses yang sangat sering, retensi berbeda per level.',
        ],
      },
      {
        h: 'Keamanan log',
        body: 'Log adalah salah satu sumber kebocoran data terbesar. **Jangan pernah** mencatat password, PIN, OTP, token, nomor kartu lengkap, atau secret. Masking otomatis di logger (redact field berdasarkan nama), batasi akses ke sistem log, dan tetapkan retensi sesuai regulasi. Log juga harus **tahan manipulasi** untuk kebutuhan audit (OWASP Logging Cheat Sheet).',
      },
    ],
    diagram: {
      title: 'Satu trace_id mengikuti request lintas komponen',
      rows: [['📱 Client'], [['🚪 Gateway\nbuat trace_id=7f3a', 'accent']], ['💸 Transfer API\nlog{trace_id:7f3a}', '📨 Queue\nheader trace_id', '⚙️ Worker\nlog{trace_id:7f3a}'], [['🔎 Loki / Elasticsearch\nquery: trace_id="7f3a"', 'good']]],
      edges: [['📱 Client', '🚪 Gateway\nbuat trace_id=7f3a'], ['🚪 Gateway\nbuat trace_id=7f3a', '💸 Transfer API\nlog{trace_id:7f3a}'], ['💸 Transfer API\nlog{trace_id:7f3a}', '📨 Queue\nheader trace_id'], ['📨 Queue\nheader trace_id', '⚙️ Worker\nlog{trace_id:7f3a}'], ['💸 Transfer API\nlog{trace_id:7f3a}', '🔎 Loki / Elasticsearch\nquery: trace_id="7f3a"', '', 'dashed'], ['⚙️ Worker\nlog{trace_id:7f3a}', '🔎 Loki / Elasticsearch\nquery: trace_id="7f3a"', '', 'dashed']],
    },
    experiment: {
      goal: 'Menerapkan structured logging dengan correlation ID di Laravel dan Go, mengirimnya ke sistem log terpusat, dan menelusuri satu transaksi end-to-end.',
      steps: [
        'Tambahkan Grafana Loki + Promtail (atau Grafana Alloy) ke docker-compose; aplikasi menulis log JSON ke stdout.',
        'Di Laravel: middleware yang membaca/membuat `X-Request-Id`, `Log::withContext([...])`, dan meneruskannya ke HTTP client dan payload job.',
        'Di Go: `slog` dengan JSONHandler, ambil trace ID dari context di setiap log.',
        'Tambahkan processor redaction untuk field sensitif (password, pin, token, card_number) dan buat test-nya.',
        'Simulasikan transfer yang timeout lalu di-retry. Temukan seluruh jejaknya di Grafana dengan satu query, dan tulis analisis log transaksi tersebut.',
      ],
      code: {
        lang: 'php',
        src: `// app/Http/Middleware/AssignRequestId.php
public function handle(Request $request, Closure $next)
{
    $id = $request->header('X-Request-Id') ?: (string) Str::uuid();
    Log::withContext(['request_id' => $id, 'user_id' => $request->user()?->id, 'route' => $request->route()?->uri()]);
    Http::globalRequestMiddleware(fn ($r) => $r->withHeader('X-Request-Id', $id));

    return tap($next($request), fn ($res) => $res->headers->set('X-Request-Id', $id));
}

// Contoh log terstruktur
Log::warning('transfer.debit_retry', [
    'transfer_id' => $transfer->id,
    'attempt'     => $attempt,
    'error_code'  => 'PAYMENT_TIMEOUT',
    'duration_ms' => $elapsed,
]);
// LogQL di Grafana: {app="fintech"} | json | request_id="7f3a..."`,
      },
      expected: 'Seluruh perjalanan satu transfer (API → payment → queue → worker) ditemukan dalam satu query, dengan log yang rapi dan tanpa data sensitif.',
    },
    pitfalls: [
      'Log kalimat bebas yang tidak bisa difilter atau dihitung.',
      'Mencatat request/response body mentah yang berisi data sensitif.',
      'Semua log level ERROR sehingga alert menjadi kebisingan.',
    ],
    quiz: [
      { q: 'Manfaat utama correlation/trace ID dalam log adalah…', options: ['Mengurangi ukuran log', 'Menghubungkan semua log dari satu request lintas service dan proses', 'Mengenkripsi log', 'Mempercepat aplikasi'], answer: 1, why: 'Satu ID memungkinkan penelusuran end-to-end.' },
      { q: 'Log level yang tepat untuk "request ke payment timeout, retry kedua berhasil" adalah…', options: ['DEBUG', 'WARN', 'ERROR', 'FATAL'], answer: 1, why: 'Kondisi tidak normal tapi tertangani: WARN.' },
      { q: 'Data mana yang **tidak boleh** dicatat di log?', options: ['transfer_id', 'duration_ms', 'PIN dan token akses', 'error_code'], answer: 2, why: 'Kredensial dan secret di log adalah kebocoran data.' },
      { q: 'Kenapa pesan log sebaiknya konstan (mis. "transfer.debit_failed") dengan nilai variabel di field terpisah?', options: ['Lebih singkat', 'Agar log bisa dikelompokkan, dihitung, dan dicari secara konsisten', 'Lebih aman', 'Wajib di JSON'], answer: 1, why: 'Pesan yang mengandung nilai variabel menghasilkan jutaan pesan unik yang sulit dianalisis.' },
      { q: 'Agar ID tetap mengikuti request yang berlanjut di queue worker, ID harus…', options: ['Dibuat ulang di worker', 'Disertakan di metadata/payload pesan dan dipasang kembali sebagai konteks log di worker', 'Disimpan di cookie', 'Tidak mungkin'], answer: 1, why: 'Propagasi konteks harus dilakukan eksplisit melintasi batas asinkron.' },
    ],
  },
  {
    title: 'Metrics & Monitoring',
    summary: 'RED method, USE method, Prometheus, Grafana, dan alerting: dashboard yang menjawab pertanyaan, dan alert yang membangunkan orang hanya untuk hal yang penting.',
    brief: { case: 'Server lambat tetapi penyebab tidak diketahui', theory: 'RED method, USE method, Prometheus, Grafana, alerting', experiment: 'Buat monitoring dashboard', assessment: 'Evaluasi dashboard dan alert' },
    analogy: {
      emoji: '🚗',
      title: 'Dashboard mobil',
      story: [
        'Dashboard mobil tidak menampilkan 200 angka. Ia menampilkan beberapa hal penting: **kecepatan**, **putaran mesin**, **bahan bakar**, **suhu**. Dan ada **lampu peringatan** yang hanya menyala jika ada masalah yang perlu tindakan: oli habis, rem bermasalah.',
        'Bayangkan lampu peringatan yang menyala setiap kali kamu mengerem mendadak. Setelah seminggu, kamu akan **mengabaikan semua lampu**, termasuk saat oli benar-benar habis. Itulah **alert fatigue**.',
        'Untuk service, "speedometer"-nya adalah **RED**: berapa banyak request (Rate), berapa yang gagal (Errors), berapa lama (Duration). Untuk mesin/resource, gunakan **USE**: seberapa terpakai (Utilization), seberapa antre (Saturation), berapa error (Errors).',
      ],
      map: [
        ['Speedometer, indikator', '**Metrics**: angka agregat dari waktu ke waktu'],
        ['Dashboard mobil', '**Grafana dashboard**'],
        ['Sensor yang dibaca berkala', '**Prometheus scraping /metrics**'],
        ['Lampu peringatan penting', '**Alert berbasis gejala (SLO)**'],
        ['Lampu yang menyala terus', '**Alert fatigue**'],
      ],
    },
    case: {
      story: 'Setiap Senin pagi, transfer terasa lambat. Dashboard tim berisi 80 panel: CPU per core, memori, disk, jumlah goroutine, dan sebagainya. Tidak ada panel yang menunjukkan latency transfer atau error rate. Alert yang ada: "CPU > 70%" berbunyi 40 kali per minggu dan selalu diabaikan. Saat insiden nyata (queue worker macet), tidak ada alert sama sekali; user yang lebih dulu tahu lewat media sosial.',
      questions: [
        'Panel apa yang seharusnya muncul paling atas di dashboard?',
        'Kenapa alert "CPU > 70%" adalah alert yang buruk?',
        'Metrik apa yang akan mendeteksi queue worker macet?',
        'Bagaimana membedakan alert yang harus membangunkan orang (page) dan yang cukup jadi tiket?',
      ],
    },
    theory: [
      {
        h: 'Tipe metrik dan Prometheus',
        body: 'Prometheus **menarik (scrape)** endpoint `/metrics` secara berkala dan menyimpan time series berlabel.',
        points: [
          '**Counter**: hanya naik (total request, total error). Selalu dibaca dengan `rate()`.',
          '**Gauge**: naik-turun (koneksi aktif, panjang queue, memori).',
          '**Histogram**: distribusi nilai dalam bucket (durasi request) untuk menghitung persentil dengan `histogram_quantile()`.',
          'Hati-hati **cardinality**: label dengan nilai tak terbatas (user_id, transfer_id, URL mentah) akan meledakkan jumlah time series. Gunakan route template, bukan URL.',
        ],
      },
      {
        h: 'RED dan USE',
        body: '**RED** (untuk service, per endpoint): **R**ate (request/detik), **E**rrors (request gagal/detik atau rasio), **D**uration (histogram latency, P50/P95/P99). **USE** (untuk resource: CPU, memori, disk, koneksi DB, pool, queue): **U**tilization (% sibuk), **S**aturation (antrean/kerja yang menunggu), **E**rrors.\n\nDitambah **four golden signals** Google: latency, traffic, errors, saturation. Plus metrik **bisnis**: transfer sukses per menit, nominal per menit; sering mendeteksi masalah yang tidak terlihat di metrik teknis.',
      },
      {
        h: 'Dashboard yang menjawab pertanyaan',
        body: 'Susun dashboard secara **hierarkis**: paling atas status SLO dan RED untuk user journey utama; di bawahnya RED per service; lalu USE per resource; terakhir detail untuk debugging. Setiap panel harus menjawab pertanyaan spesifik. Tandai deploy (annotation) agar korelasi dengan perubahan terlihat.',
      },
      {
        h: 'Alerting yang sehat',
        body: 'Alert yang **membangunkan orang** (page) harus: berbasis **gejala** yang dirasakan user (error rate, latency, SLO burn rate), **actionable**, **urgent**, dan disertai **runbook**. Penyebab (CPU tinggi, disk 70%) lebih cocok sebagai dashboard atau tiket. Gunakan `for: 5m` agar lonjakan sesaat tidak memicu alert. Tinjau alert berkala: alert yang selalu diabaikan harus dihapus atau diperbaiki.',
      },
    ],
    diagram: {
      title: 'Pipeline monitoring',
      rows: [['🐘 App /metrics', '🗄️ postgres_exporter', '🐇 rabbitmq metrics'], [['🔥 Prometheus\nscrape + rules', 'accent']], [['📊 Grafana\nRED / USE / SLO', 'good'], ['🚨 Alertmanager\nroute + dedup', 'warn']], ['📟 On-call (page)', '🎫 Tiket (non-urgent)']],
      edges: [['🐘 App /metrics', '🔥 Prometheus\nscrape + rules', 'scrape'], ['🗄️ postgres_exporter', '🔥 Prometheus\nscrape + rules'], ['🐇 rabbitmq metrics', '🔥 Prometheus\nscrape + rules'], ['🔥 Prometheus\nscrape + rules', '📊 Grafana\nRED / USE / SLO'], ['🔥 Prometheus\nscrape + rules', '🚨 Alertmanager\nroute + dedup'], ['🚨 Alertmanager\nroute + dedup', '📟 On-call (page)', 'SLO burn'], ['🚨 Alertmanager\nroute + dedup', '🎫 Tiket (non-urgent)']],
    },
    experiment: {
      goal: 'Menginstrumentasi project utama, membangun dashboard RED/USE/SLO di Grafana, dan merancang alert yang actionable.',
      steps: [
        'Tambahkan Prometheus, Grafana, Alertmanager, postgres_exporter, dan metrik RabbitMQ ke docker-compose.',
        'Instrumentasi aplikasi Go dengan `prometheus/client_golang` (counter request, histogram durasi dengan label route/method/status) dan ekspos metrik dari Laravel (paket Prometheus exporter atau via OpenTelemetry).',
        'Tambahkan metrik bisnis: `transfers_total{status}` dan gauge panjang queue + usia pesan tertua.',
        'Bangun dashboard: baris 1 SLO & RED journey transfer; baris 2 RED per service; baris 3 USE (CPU, pool DB, queue).',
        'Buat 3 alert: SLO burn rate tinggi (page), queue tidak berkurang 10 menit (page), disk > 80% (tiket). Uji dengan mematikan worker dan buat evaluasi dashboard & alert.',
      ],
      code: {
        lang: 'yaml',
        src: `# alert-rules.yml
groups:
- name: transfer
  rules:
  - alert: TransferErrorBudgetBurnFast
    expr: |
      (1 - sum(rate(http_requests_total{route="POST /transfer",status!~"5.."}[1h]))
         / sum(rate(http_requests_total{route="POST /transfer"}[1h]))) > 14 * 0.005
    for: 5m
    labels: { severity: page }
    annotations:
      summary: "Error budget transfer terbakar 14x lebih cepat"
      runbook: "https://wiki.local/runbooks/transfer-errors"

  - alert: QueueStuck
    expr: rabbitmq_queue_messages_ready{queue="q.notification"} > 100
          and delta(rabbitmq_queue_messages_ready{queue="q.notification"}[10m]) >= 0
    for: 10m
    labels: { severity: page }`,
      },
      expected: 'Dashboard yang langsung menjawab "apakah user terdampak?", alert yang berbunyi saat worker dimatikan, dan tidak ada alert yang berbunyi untuk hal yang tidak butuh tindakan.',
    },
    pitfalls: [
      'Label berkardinalitas tinggi (user_id, URL mentah) yang membuat Prometheus kehabisan memori.',
      'Merata-rata persentil dari beberapa instance.',
      'Alert tanpa runbook dan tanpa pemilik.',
    ],
    quiz: [
      { q: 'RED method terdiri dari…', options: ['Read, Execute, Delete', 'Rate, Errors, Duration', 'Redis, Elastic, Docker', 'Replication, Encryption, Durability'], answer: 1, why: 'RED dipakai untuk memantau service dari sudut pandang request.' },
      { q: 'Tipe metrik yang tepat untuk mengukur distribusi durasi request adalah…', options: ['Counter', 'Gauge', 'Histogram', 'Label'], answer: 2, why: 'Histogram menyimpan bucket sehingga persentil bisa dihitung.' },
      { q: 'Kenapa `user_id` tidak boleh menjadi label metrik Prometheus?', options: ['Melanggar privasi saja', 'Menciptakan cardinality sangat tinggi (satu time series per user) yang membebani Prometheus', 'Tidak bisa difilter', 'Prometheus tidak mendukung angka'], answer: 1, why: 'Setiap kombinasi label unik adalah time series baru.' },
      { q: 'Alert yang layak membangunkan engineer jam 3 pagi adalah…', options: ['CPU > 70%', 'Error budget transfer terbakar cepat (user terdampak)', 'Disk 60%', 'Deploy berhasil'], answer: 1, why: 'Page hanya untuk gejala yang berdampak ke user, urgent, dan actionable.' },
      { q: 'USE method paling cocok untuk memantau…', options: ['Endpoint API', 'Resource seperti CPU, disk, pool koneksi, queue', 'Kode sumber', 'Konversi penjualan'], answer: 1, why: 'Utilization, Saturation, Errors menggambarkan kesehatan resource.' },
    ],
  },
  {
    title: 'Distributed Tracing',
    summary: 'Trace, span, context propagation, dan OpenTelemetry: melihat perjalanan satu request melintasi banyak service dan menemukan di mana waktunya habis.',
    brief: { case: 'Request melewati banyak service', theory: 'Trace, span, context propagation, OpenTelemetry', experiment: 'Implementasi distributed tracing', assessment: 'Temukan bottleneck lintas service' },
    analogy: {
      emoji: '🗺️',
      title: 'Lacak paket dengan stempel waktu di setiap hub',
      story: [
        'Paket online dari Jakarta ke Makassar melewati gudang seller, hub sortir Jakarta, bandara, hub Makassar, dan kurir lokal. Aplikasi pelacak menampilkan **setiap tahap dengan jam masuk dan jam keluar**. Kalau paket terlambat 3 hari, kamu langsung melihat: "tertahan 2 hari di hub Jakarta".',
        'Itulah **distributed tracing**. Seluruh perjalanan satu request adalah **trace**. Setiap tahap (memanggil service, query database, publish ke queue) adalah **span** dengan waktu mulai dan selesai, dan setiap span tahu siapa "induknya". Hasilnya digambar sebagai **waterfall** sehingga bottleneck langsung terlihat.',
        'Syaratnya: setiap hub harus **meneruskan nomor resi** ke hub berikutnya (**context propagation**). Satu hub yang lupa meneruskan akan memutus jejak.',
      ],
      map: [
        ['Seluruh perjalanan paket', '**Trace**'],
        ['Satu tahap dengan jam masuk/keluar', '**Span**'],
        ['Tahap di dalam tahap', '**Parent/child span**'],
        ['Meneruskan nomor resi', '**Context propagation** (header `traceparent`)'],
        ['Aplikasi pelacak', '**Jaeger / Tempo / Grafana**'],
        ['Standar format resi semua kurir', '**OpenTelemetry**'],
      ],
    },
    case: {
      story: 'Endpoint `POST /checkout` memiliki P99 4,8 detik. Request ini menyentuh API Gateway, Checkout, Promo, Inventory, Payment, dan 11 query database. Masing-masing tim mengklaim service-nya cepat ("P95 kami 80 ms!"). Log dan metrik per service tidak bisa menjelaskan dari mana 4,8 detik itu berasal.',
      questions: [
        'Kenapa metrik per service tidak cukup untuk menemukan bottleneck di request yang lambat?',
        'Seperti apa waterfall trace yang mengindikasikan panggilan berurutan yang bisa diparalelkan?',
        'Bagaimana trace context berpindah dari HTTP ke message queue?',
        'Bagaimana memilih trace mana yang disimpan tanpa menyimpan semuanya?',
      ],
    },
    theory: [
      {
        h: 'Trace, span, dan atribut',
        body: 'Trace adalah pohon span dengan satu `trace_id`. Setiap span punya `span_id`, `parent_span_id`, nama operasi, waktu mulai/selesai, status, dan **atribut** (`http.route`, `db.statement` yang disanitasi, `transfer.id`). Span juga bisa punya **events** (titik waktu penting) dan **links** (menghubungkan trace yang berbeda, misalnya produsen dan konsumen batch).',
      },
      {
        h: 'Context propagation',
        body: 'Standar **W3C Trace Context** memakai header `traceparent` (versi-traceid-spanid-flags). Instrumentasi otomatis untuk HTTP client/server dan driver database umumnya sudah meneruskannya. Untuk queue, context harus disisipkan ke header pesan oleh producer dan diekstrak oleh consumer. Trace yang "terputus" hampir selalu disebabkan satu komponen yang tidak meneruskan context.',
      },
      {
        h: 'OpenTelemetry',
        body: 'OpenTelemetry (OTel) adalah standar terbuka untuk **traces, metrics, dan logs**: API + SDK di setiap bahasa, instrumentasi otomatis, dan **OTel Collector** yang menerima, memproses (batching, sampling, redaksi), dan mengekspor data ke backend apa pun (Jaeger, Tempo, vendor). Keuntungannya: tidak terkunci vendor, dan ketiga sinyal bisa dihubungkan lewat trace_id yang sama.',
      },
      {
        h: 'Sampling dan membaca waterfall',
        body: 'Menyimpan semua trace mahal. **Head sampling** memutuskan di awal (misal 10%); murah tapi bisa melewatkan trace lambat/error. **Tail sampling** (di Collector) memutuskan setelah trace selesai: simpan semua yang error atau lambat, sampling sisanya.\n\nSaat membaca waterfall, cari: span terpanjang di **critical path**, span berurutan yang bisa diparalelkan, pola N+1 (puluhan span DB identik), dan celah kosong (waktu menunggu yang tidak terinstrumentasi, misalnya antre pool koneksi).',
      },
    ],
    diagram: {
      title: 'Waterfall trace POST /checkout (contoh)',
      rows: [[['checkout  ████████████████ 4,8 s', 'accent']], ['promo ██ 0,2 s', ['inventory ████████ 2,9 s', 'bad'], 'payment ███ 1,1 s'], [['inventory → DB × 40 query\n(N+1!)', 'bad']]],
      edges: [['checkout  ████████████████ 4,8 s', 'promo ██ 0,2 s'], ['checkout  ████████████████ 4,8 s', 'inventory ████████ 2,9 s'], ['checkout  ████████████████ 4,8 s', 'payment ███ 1,1 s'], ['inventory ████████ 2,9 s', 'inventory → DB × 40 query\n(N+1!)']],
      caption: 'Tanpa trace, tim Inventory melihat P95-nya "normal"; dengan trace, terlihat jelas bahwa satu request checkout memicu 40 query.',
    },
    experiment: {
      goal: 'Menginstrumentasi project utama (Laravel + Go + RabbitMQ) dengan OpenTelemetry, melihat trace end-to-end, dan menemukan bottleneck lintas service.',
      steps: [
        'Tambahkan OTel Collector dan Grafana Tempo (atau Jaeger) ke docker-compose.',
        'Instrumentasi service Go dengan `otelhttp`, `otelsql`/pgx tracer; instrumentasi Laravel dengan OpenTelemetry PHP (auto-instrumentation extension).',
        'Propagasikan context lewat header pesan RabbitMQ di producer dan consumer.',
        'Sengaja buat bottleneck: N+1 di inventory dan panggilan promo → payment berurutan. Temukan dari waterfall, perbaiki, bandingkan trace sebelum/sesudah.',
        'Konfigurasi tail sampling di Collector: simpan 100% trace error dan > 1 detik, 10% sisanya. Hubungkan log (trace_id) dan metrik (exemplar) ke trace di Grafana.',
      ],
      code: {
        lang: 'go',
        src: `tracer := otel.Tracer("transfer")

func (s *Service) Transfer(ctx context.Context, cmd TransferCmd) error {
	ctx, span := tracer.Start(ctx, "Transfer",
		trace.WithAttributes(attribute.Int64("transfer.amount", cmd.Amount)))
	defer span.End()

	if err := s.accounts.Debit(ctx, cmd.From, cmd.Amount); err != nil { // HTTP client otelhttp → traceparent otomatis
		span.RecordError(err)
		span.SetStatus(codes.Error, "debit failed")
		return err
	}

	// Propagasi ke RabbitMQ: sisipkan context ke header pesan
	headers := amqp.Table{}
	otel.GetTextMapPropagator().Inject(ctx, amqpHeaderCarrier(headers))
	return s.ch.PublishWithContext(ctx, "transfers", "completed", false, false,
		amqp.Publishing{Headers: headers, Body: body})
}`,
      },
      expected: 'Satu trace menampilkan perjalanan lengkap dari gateway hingga worker queue; bottleneck N+1 dan panggilan berurutan langsung terlihat dan terbukti hilang setelah diperbaiki.',
    },
    pitfalls: [
      'Lupa propagasi context melewati queue/job sehingga trace terputus.',
      'Menyimpan nilai sensitif (token, isi request) di atribut span.',
      'Head sampling sangat rendah sehingga trace error yang langka tidak pernah tersimpan.',
    ],
    quiz: [
      { q: 'Dalam distributed tracing, span adalah…', options: ['Seluruh request end-to-end', 'Satu unit kerja (operasi) dengan waktu mulai, selesai, dan induk', 'Satu baris log', 'Satu metrik'], answer: 1, why: 'Trace terdiri dari banyak span yang membentuk pohon.' },
      { q: 'Header standar W3C untuk propagasi trace context adalah…', options: ['X-Request-Id', 'traceparent', 'Authorization', 'X-Forwarded-For'], answer: 1, why: 'traceparent membawa trace id, span id induk, dan flag sampling.' },
      { q: 'Keunggulan tail sampling dibanding head sampling adalah…', options: ['Lebih murah di semua kasus', 'Bisa memutuskan menyimpan trace berdasarkan hasilnya (error/lambat)', 'Tidak butuh collector', 'Tidak butuh trace id'], answer: 1, why: 'Keputusan diambil setelah trace selesai sehingga trace penting tidak terlewat.' },
      { q: 'Waterfall menunjukkan 40 span DB kecil identik di bawah satu span service. Ini indikasi…', options: ['Cache stampede', 'N+1 query', 'Deadlock', 'Clock skew'], answer: 1, why: 'Pola query berulang per item adalah ciri N+1.' },
      { q: 'Kenapa metrik per service saja tidak cukup untuk menjelaskan latency end-to-end yang tinggi?', options: ['Metrik tidak akurat', 'Metrik agregat tidak menunjukkan bagaimana panggilan dalam satu request tersusun (berurutan/paralel, berulang)', 'Metrik hanya untuk CPU', 'Metrik tidak punya label'], answer: 1, why: 'Trace menunjukkan struktur dan critical path satu request.' },
    ],
  },
  {
    title: 'Deployment Reliability',
    summary: 'Blue-green, canary, rolling deployment, rollback, dan feature flags: merilis perubahan sering tanpa downtime dan tanpa menjadikan user sebagai kelinci percobaan massal.',
    brief: { case: 'Deployment menyebabkan downtime', theory: 'Blue-green, canary, rolling deployment, rollback, feature flags', experiment: 'Simulasikan strategi deployment', assessment: 'Buat release strategy' },
    analogy: {
      emoji: '🌉',
      title: 'Mengganti jembatan tanpa menutup jalan',
      story: [
        'Mengganti jembatan dengan **menutup jalan** sehari penuh membuat kota macet (deploy dengan downtime). Cara lebih baik: **bangun jembatan baru di sebelahnya**, uji, lalu alihkan lalu lintas sekaligus; jembatan lama tetap berdiri untuk berjaga-jaga (**blue-green**).',
        'Atau alihkan **sebagian kecil** kendaraan dulu ke jembatan baru, misal 5%, amati, lalu naikkan bertahap (**canary**, dari burung kenari yang dulu dibawa penambang untuk mendeteksi gas beracun). Atau ganti **lajur demi lajur** sambil lajur lain tetap berjalan (**rolling**).',
        '**Feature flag** seperti rambu yang bisa dibuka-tutup dari pos pengendali: jembatan baru sudah dibangun (kode sudah di-deploy), tapi rambunya baru dibuka untuk kendaraan tertentu saat siap. Deploy dan release menjadi dua hal terpisah.',
      ],
      map: [
        ['Jembatan baru di sebelah lama', '**Blue-green deployment**'],
        ['5% kendaraan dulu', '**Canary release**'],
        ['Ganti lajur demi lajur', '**Rolling deployment**'],
        ['Kembali ke jembatan lama', '**Rollback**'],
        ['Rambu yang bisa dibuka-tutup', '**Feature flag**'],
      ],
    },
    case: {
      story: 'Deploy dilakukan setiap Jumat malam dengan SSH, `git pull`, `composer install`, `php artisan migrate`, lalu restart. Selama 3–5 menit aplikasi error. Rilis terakhir menyertakan migration yang mengganti nama kolom `amount` menjadi `amount_cents`; versi lama yang masih berjalan di server lain langsung error, dan rollback tidak bisa dilakukan karena migration tidak reversibel. Fitur "transfer terjadwal" yang belum siap juga ikut aktif karena sudah ter-merge.',
      questions: [
        'Apa saja sumber downtime pada proses deploy ini?',
        'Kenapa perubahan skema database adalah bagian tersulit dari zero-downtime deployment?',
        'Bagaimana feature flag bisa memisahkan "kode sudah di produksi" dan "fitur sudah dirilis"?',
        'Strategi deployment mana yang cocok untuk perubahan berisiko tinggi di sistem keuangan?',
      ],
    },
    theory: [
      {
        h: 'Strategi deployment',
        body: 'Setiap strategi menukar biaya infrastruktur, kecepatan rollback, dan paparan risiko.',
        points: [
          '**Rolling**: ganti instance satu per satu. Hemat, tapi untuk sementara versi lama & baru berjalan bersamaan; rollback = rolling lagi.',
          '**Blue-green**: dua lingkungan penuh, alihkan trafik sekaligus. Rollback instan (alihkan balik), tapi butuh kapasitas 2× dan database tetap satu.',
          '**Canary**: alihkan persentase kecil trafik ke versi baru, bandingkan metrik (error, latency, metrik bisnis) dengan versi lama, naikkan bertahap atau batalkan otomatis.',
          'Semua strategi butuh **health check** (readiness), **graceful shutdown**, dan aplikasi yang **stateless**.',
        ],
      },
      {
        h: 'Perubahan database: expand → migrate → contract',
        body: 'Karena versi lama dan baru berjalan bersamaan, skema harus kompatibel dengan **keduanya**. Pola **expand/contract** (parallel change):',
        points: [
          '**Expand**: tambahkan kolom baru `amount_cents` (nullable), jangan hapus yang lama.',
          '**Migrate**: kode menulis ke kedua kolom; backfill data lama secara bertahap (batch kecil).',
          'Pindahkan pembacaan ke kolom baru, deploy.',
          '**Contract**: setelah semua versi lama tidak ada, hapus kolom lama di rilis terpisah.',
          'Hindari operasi yang mengunci tabel besar (menambah kolom NOT NULL dengan default di versi lama, membuat index tanpa `CONCURRENTLY`).',
        ],
      },
      {
        h: 'Feature flags',
        body: 'Feature flag memisahkan **deploy** (memasang kode) dari **release** (mengaktifkan untuk user). Manfaat: merge ke main lebih sering (trunk-based), rilis bertahap per segmen (internal → 1% → 100%), dan **kill switch** untuk mematikan fitur bermasalah tanpa deploy ulang. Di Laravel tersedia **Pennant**.\n\nRisiko: utang teknis. Setiap flag harus punya pemilik dan tanggal kedaluwarsa, lalu dihapus setelah fitur stabil.',
      },
      {
        h: 'Rollback dan roll-forward',
        body: 'Pastikan rollback **diuji** dan cepat (artefak versi sebelumnya tersedia, skema kompatibel). Kadang roll-forward (perbaikan cepat) lebih aman, misalnya jika data sudah ditulis dalam format baru. Keputusannya harus jelas di release strategy sebelum deploy, bukan saat panik.',
      },
    ],
    diagram: {
      title: 'Canary release dengan analisis otomatis',
      rows: [['⚖️ Load balancer'], [['🟦 v1 stabil\n95% trafik', 'good'], ['🟨 v2 canary\n5% trafik', 'warn']], [['📊 Bandingkan metrik\nerror, P95, transfer sukses', 'accent']], [['✅ Naikkan ke 25% → 100%', 'good'], ['↩️ Rollback otomatis', 'bad']]],
      edges: [['⚖️ Load balancer', '🟦 v1 stabil\n95% trafik'], ['⚖️ Load balancer', '🟨 v2 canary\n5% trafik'], ['🟦 v1 stabil\n95% trafik', '📊 Bandingkan metrik\nerror, P95, transfer sukses'], ['🟨 v2 canary\n5% trafik', '📊 Bandingkan metrik\nerror, P95, transfer sukses'], ['📊 Bandingkan metrik\nerror, P95, transfer sukses', '✅ Naikkan ke 25% → 100%', 'sehat'], ['📊 Bandingkan metrik\nerror, P95, transfer sukses', '↩️ Rollback otomatis', 'memburuk', 'dashed']],
    },
    experiment: {
      goal: 'Mensimulasikan rolling, blue-green, dan canary di lab Docker/Nginx, menerapkan migration expand/contract, dan menulis release strategy.',
      steps: [
        'Pastikan aplikasi punya endpoint `/health/ready` dan menangani SIGTERM dengan graceful shutdown.',
        'Blue-green: jalankan `app_blue` dan `app_green`, alihkan upstream Nginx dengan reload tanpa memutus koneksi. Jalankan k6 selama peralihan dan catat error (target: 0).',
        'Canary: gunakan `split_clients` Nginx untuk 5% trafik ke versi baru yang sengaja punya bug 10% error. Deteksi dari metrik Prometheus dan rollback.',
        'Lakukan rename kolom `amount` → `amount_cents` dengan pola expand/migrate/contract dalam 3 rilis, sambil k6 berjalan terus tanpa error.',
        'Pasang Laravel Pennant untuk fitur "transfer terjadwal" (internal user dulu). Tulis release strategy: strategi per jenis perubahan, kriteria promosi/rollback, dan checklist.',
      ],
      code: {
        lang: 'nginx',
        src: `# Canary 5% berdasarkan request_id (acak per request)
split_clients "$request_id" $upstream_pool {
    5%      app_canary;
    *       app_stable;
}

upstream app_stable { server app_v1:9000; }
upstream app_canary { server app_v2:9000; }

server {
    location / {
        proxy_pass http://$upstream_pool;
        add_header X-Version $upstream_pool always;   # bantu debugging
    }
}
# Untuk sticky per user, gunakan $cookie_uid atau header user sebagai kunci split.`,
      },
      expected: 'Deploy tanpa error di sisi k6, canary yang buruk terdeteksi dan dibatalkan sebelum menyentuh mayoritas user, dan migration kolom tanpa downtime.',
    },
    pitfalls: [
      'Migration yang tidak kompatibel dengan versi lama yang masih berjalan.',
      'Feature flag yang tidak pernah dihapus.',
      'Rollback yang belum pernah diuji.',
    ],
    quiz: [
      { q: 'Keunggulan utama blue-green deployment adalah…', options: ['Hemat infrastruktur', 'Rollback instan dengan mengalihkan trafik kembali ke lingkungan lama', 'Tidak butuh load balancer', 'Tidak butuh database'], answer: 1, why: 'Lingkungan lama tetap utuh sehingga peralihan balik sangat cepat.' },
      { q: 'Canary release berarti…', options: ['Mengganti semua server sekaligus', 'Mengirim sebagian kecil trafik ke versi baru, memantau, lalu menaikkan bertahap', 'Deploy di malam hari', 'Menguji di laptop'], answer: 1, why: 'Paparan risiko dibatasi pada sebagian kecil user.' },
      { q: 'Cara aman mengganti nama kolom tanpa downtime adalah…', options: ['ALTER TABLE RENAME COLUMN langsung', 'Expand (tambah kolom baru) → migrate (tulis keduanya, backfill) → contract (hapus kolom lama)', 'Matikan aplikasi dulu', 'Buat database baru'], answer: 1, why: 'Selama transisi, skema kompatibel dengan versi lama dan baru.' },
      { q: 'Feature flag memungkinkan…', options: ['Menghapus kebutuhan testing', 'Memisahkan deploy kode dari release fitur, termasuk kill switch', 'Mempercepat query', 'Mengenkripsi data'], answer: 1, why: 'Kode bisa ada di produksi tanpa aktif, dan bisa dimatikan cepat.' },
      { q: 'Syarat agar rolling deployment tidak memutus request yang sedang berjalan adalah…', options: ['Restart paksa', 'Health check readiness + graceful shutdown', 'Menghapus cache', 'Menaikkan timeout client'], answer: 1, why: 'Instance hanya menerima trafik saat siap, dan menyelesaikan request sebelum berhenti.' },
    ],
  },
]
