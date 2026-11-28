// Bulan 12 — Enterprise Engineering Governance & Capstone
export default [
  {
    title: 'Engineering Governance',
    summary: 'Coding standards, code ownership, versioning, API compatibility, dan technical debt: aturan main yang membuat codebase besar tetap sehat walau dikerjakan puluhan orang.',
    brief: { case: 'Codebase besar tidak memiliki standar', theory: 'Coding standards, code ownership, versioning, API compatibility, technical debt', experiment: 'Buat engineering standards dan CI quality gates', assessment: 'Governance review' },
    analogy: {
      emoji: '🚦',
      title: 'Aturan lalu lintas kota besar',
      story: [
        'Di desa kecil, jalanan bisa berjalan tanpa lampu merah karena semua orang saling kenal. Di **kota besar**, tanpa aturan yang sama (jalur kiri, lampu lalu lintas, marka), kemacetan dan kecelakaan tak terhindarkan. Aturan tidak dibuat untuk menyulitkan, tapi agar ribuan orang asing bisa bergerak bersama dengan aman.',
        'Aturan yang baik juga **ditegakkan otomatis**: kamera tilang dan palang pintu tol, bukan polisi di setiap sudut. Di engineering, itu **CI quality gates**: linter, formatter, test, dan pengecekan kompatibilitas API yang berjalan di setiap pull request.',
        'Setiap ruas jalan punya **dinas yang bertanggung jawab** (code ownership), dan rambu yang diubah harus diumumkan jauh hari (**versioning & deprecation policy**) agar pengendara tidak tersesat.',
      ],
      map: [
        ['Aturan lalu lintas yang sama', '**Coding & API standards**'],
        ['Kamera tilang otomatis', '**CI quality gates**'],
        ['Dinas pemilik ruas jalan', '**CODEOWNERS / code ownership**'],
        ['Pengumuman perubahan rambu', '**Semantic versioning & deprecation policy**'],
        ['Jalan berlubang yang dibiarkan', '**Technical debt**'],
      ],
    },
    case: {
      story: 'Codebase berusia 6 tahun dengan 40 kontributor. Tidak ada formatter, sehingga setiap PR berisi ratusan baris perubahan whitespace. Review bergantung pada siapa yang sempat. API publik untuk partner diubah tanpa versi, dan 3 partner tiba-tiba gagal integrasi setelah field `amount` berubah dari angka menjadi string. Module ledger yang kritis bisa diubah siapa saja tanpa persetujuan pemiliknya.',
      questions: [
        'Standar apa yang paling berdampak untuk diterapkan pertama kali?',
        'Bagaimana menentukan dan menegakkan siapa pemilik setiap bagian kode?',
        'Perubahan API apa yang termasuk breaking change, dan bagaimana menghindarinya?',
        'Bagaimana memperkenalkan standar ke codebase lama tanpa menghentikan pekerjaan?',
      ],
    },
    theory: [
      {
        h: 'Standar yang ditegakkan mesin',
        body: 'Perdebatan gaya kode di review adalah pemborosan. Serahkan ke mesin: **formatter** (Laravel Pint, gofmt), **linter & static analysis** (PHPStan/Larastan level bertahap, golangci-lint), konvensi commit, dan template PR. Untuk codebase lama, gunakan **baseline**: aturan berlaku untuk kode baru, hutang lama dilunasi bertahap.\n\nStandar yang ditulis manusia fokus pada hal yang tidak bisa diotomatisasi: penamaan domain, pola error handling, kebijakan logging, keamanan, dan desain API.',
      },
      {
        h: 'Code ownership dan review',
        body: 'Setiap direktori/module punya pemilik (tim) di file **CODEOWNERS**, dan perubahan di area kritis (ledger, auth, payment) **wajib** disetujui pemiliknya melalui branch protection. Praktik review yang sehat (Google Engineering Practices): PR kecil, review cepat (target < 1 hari kerja), fokus pada desain, kebenaran, kompleksitas, test, dan penamaan; standar persetujuannya adalah "kode ini memperbaiki kesehatan codebase secara keseluruhan", bukan kesempurnaan.',
      },
      {
        h: 'Versioning dan kompatibilitas API',
        body: '**Semantic Versioning**: MAJOR (breaking), MINOR (fitur kompatibel), PATCH (perbaikan).',
        points: [
          '**Breaking change**: menghapus/mengganti nama field, mengubah tipe, mengubah makna, menambah field wajib di request, mengubah kode status.',
          '**Aman**: menambah endpoint, menambah field opsional di request, menambah field di response (dengan client yang toleran: *tolerant reader*).',
          'Jaga kompatibilitas dengan **contract test**, spesifikasi OpenAPI yang di-diff di CI (oasdiff), dan **deprecation policy** (umumkan, header `Deprecation`/`Sunset`, masa transisi, pantau pemakaian versi lama).',
        ],
      },
      {
        h: 'Governance yang tidak menjadi birokrasi',
        body: 'Governance yang baik **mempercepat** tim: "paved road" (template project dengan standar sudah terpasang), aturan otomatis, dan pengecualian yang bisa diajukan dengan ADR. Ukur dampaknya dengan metrik DORA (lead time, deployment frequency, change failure rate, time to restore), bukan jumlah dokumen.',
      },
    ],
    diagram: {
      title: 'Quality gates pada setiap pull request',
      rows: [['🔀 Pull request'], ['🎨 Format\n(Pint/gofmt)', '🔍 Static analysis\n(PHPStan/golangci)', '🧪 Tests\n+ coverage', '📜 API diff\n(oasdiff)'], [['👥 CODEOWNERS approval', 'accent']], [['✅ Merge ke main', 'good']]],
      edges: [['🔀 Pull request', '🎨 Format\n(Pint/gofmt)'], ['🔀 Pull request', '🔍 Static analysis\n(PHPStan/golangci)'], ['🔀 Pull request', '🧪 Tests\n+ coverage'], ['🔀 Pull request', '📜 API diff\n(oasdiff)'], ['🎨 Format\n(Pint/gofmt)', '👥 CODEOWNERS approval'], ['🔍 Static analysis\n(PHPStan/golangci)', '👥 CODEOWNERS approval'], ['🧪 Tests\n+ coverage', '👥 CODEOWNERS approval'], ['📜 API diff\n(oasdiff)', '👥 CODEOWNERS approval'], ['👥 CODEOWNERS approval', '✅ Merge ke main']],
    },
    experiment: {
      goal: 'Menyusun engineering standards untuk project utama dan menegakkannya lewat CI quality gates, lalu melakukan governance review.',
      steps: [
        'Tulis `engineering-standards.md`: struktur module, penamaan, error handling (Problem Details), logging, keamanan, desain API & versioning, aturan migration, definisi "done".',
        'Pasang Pint + PHPStan (mulai level 5 dengan baseline) dan golangci-lint; jalankan di GitLab CI / GitHub Actions.',
        'Tambahkan `CODEOWNERS` dan branch protection: wajib CI hijau + approval pemilik untuk `app/Modules/Ledger`.',
        'Buat spesifikasi OpenAPI untuk API partner, lalu tambahkan job `oasdiff breaking` yang menggagalkan PR jika ada breaking change tanpa naik versi MAJOR.',
        'Lakukan governance review: ukur waktu review rata-rata dan durasi pipeline, lalu identifikasi gate yang memperlambat tanpa nilai.',
      ],
      code: {
        lang: 'yaml',
        src: `# .github/workflows/quality.yml
name: quality-gates
on: [pull_request]
jobs:
  php:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with: { php-version: '8.3' }
      - run: composer install --no-interaction --prefer-dist
      - run: vendor/bin/pint --test                 # format
      - run: vendor/bin/phpstan analyse --memory-limit=1G
      - run: php artisan test --parallel --coverage --min=70
  api-compat:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - run: git show origin/main:openapi.yaml > base.yaml
      - run: docker run --rm -v $PWD:/w tufin/oasdiff breaking /w/base.yaml /w/openapi.yaml --fail-on ERR`,
      },
      expected: 'Standar tertulis yang ringkas, PR yang otomatis ditolak jika melanggar format/static analysis/kompatibilitas API, dan module kritis yang terlindungi CODEOWNERS.',
    },
    pitfalls: [
      'Mengaktifkan static analysis level maksimum pada codebase lama sekaligus sehingga ribuan error membuat tim menonaktifkannya.',
      'Pipeline 40 menit yang membuat developer menghindari PR kecil.',
      'Mengubah API publik tanpa versi dan tanpa masa deprecation.',
    ],
    quiz: [
      { q: 'Mengubah tipe field `amount` dari number ke string di response API publik adalah…', options: ['Perubahan PATCH', 'Perubahan MINOR', 'Breaking change (MAJOR)', 'Bukan perubahan'], answer: 2, why: 'Client yang sudah ada akan gagal mem-parse; itu breaking change.' },
      { q: 'Cara paling efektif mengakhiri perdebatan gaya kode di review adalah…', options: ['Rapat mingguan', 'Formatter dan linter otomatis di CI', 'Dokumen gaya 50 halaman', 'Reviewer senior memutuskan'], answer: 1, why: 'Mesin konsisten dan tidak menimbulkan friksi personal.' },
      { q: 'Fungsi CODEOWNERS adalah…', options: ['Menyimpan password', 'Menetapkan pemilik bagian kode dan mewajibkan approval mereka untuk perubahan', 'Menghitung coverage', 'Mendeploy aplikasi'], answer: 1, why: 'Area kritis hanya berubah dengan persetujuan tim yang bertanggung jawab.' },
      { q: 'Menambah field baru (opsional) di response API umumnya…', options: ['Breaking change', 'Kompatibel ke belakang, selama client toleran terhadap field tak dikenal', 'Dilarang', 'Butuh versi MAJOR'], answer: 1, why: 'Prinsip tolerant reader: client mengabaikan field yang tidak ia kenal.' },
      { q: 'Memperkenalkan PHPStan ke codebase lama sebaiknya dengan…', options: ['Level maksimum sekaligus', 'Baseline: kode baru wajib bersih, error lama dilunasi bertahap', 'Tidak perlu', 'Hanya di laptop developer'], answer: 1, why: 'Baseline mencegah regresi tanpa menghentikan seluruh pekerjaan.' },
    ],
  },
  {
    title: 'Secure SDLC & Quality',
    summary: 'Test pyramid, contract testing, integration testing, SAST, DAST, dependency scanning, dan supply chain security: membangun kualitas dan keamanan ke dalam proses, bukan menambalnya di akhir.',
    brief: { case: 'Bug dan vulnerability masuk ke production', theory: 'Test pyramid, contract testing, integration testing, SAST, DAST, dependency scanning, supply chain security', experiment: 'Integrasikan quality gates ke CI/CD', assessment: 'Security & quality audit' },
    analogy: {
      emoji: '🏭',
      title: 'Pabrik mobil dengan pemeriksaan di setiap tahap',
      story: [
        'Pabrik mobil yang buruk hanya memeriksa mobil **di akhir jalur produksi**. Kalau ditemukan rem cacat, seluruh mobil harus dibongkar. Pabrik yang baik memeriksa **setiap komponen** saat dibuat (unit test), memeriksa saat komponen dirakit (integration test), memastikan baut dari pemasok cocok dengan spesifikasi (contract test), dan baru di akhir melakukan uji jalan (end-to-end test).',
        'Mereka juga memeriksa **pemasok**: apakah bautnya asli, dari pabrik yang benar, tidak dipalsukan di jalan? Di software, pemasok adalah **library open source** dan **pipeline build**-mu. Itulah **supply chain security**.',
        'Semakin awal cacat ditemukan, semakin murah memperbaikinya. Itulah ide **shift left**.',
      ],
      map: [
        ['Periksa tiap komponen', '**Unit test** (banyak, cepat)'],
        ['Periksa saat dirakit', '**Integration test**'],
        ['Baut pemasok sesuai spesifikasi', '**Contract test**'],
        ['Uji jalan', '**End-to-end test** (sedikit, lambat)'],
        ['Inspeksi gambar teknik', '**SAST** (analisis kode)'],
        ['Uji tabrak', '**DAST** (uji aplikasi berjalan)'],
        ['Periksa keaslian suku cadang pemasok', '**Dependency scanning & SBOM**'],
      ],
    },
    case: {
      story: 'Dalam satu kuartal: (1) bug pembulatan biaya admin lolos ke produksi padahal ada 1.200 test, karena hampir semuanya test end-to-end yang lambat dan sering di-skip; (2) perubahan Payment Service mematahkan Order Service karena tidak ada contract test; (3) library parsing XML yang dipakai punya CVE kritis selama 8 bulan tanpa ada yang tahu; (4) secret CI bocor lewat dependency npm yang disusupi.',
      questions: [
        'Bentuk test suite yang sehat seperti apa? Kenapa terlalu banyak E2E justru berbahaya?',
        'Bagaimana contract test mencegah kasus (2) tanpa menjalankan kedua service bersamaan?',
        'Tool apa yang menangkap kasus (3) dan kapan harus berjalan?',
        'Langkah apa saja untuk mengurangi risiko supply chain seperti kasus (4)?',
      ],
    },
    theory: [
      {
        h: 'Test pyramid',
        body: '**Banyak unit test** (milidetik, terisolasi, untuk aturan bisnis dan edge case seperti pembulatan), **lebih sedikit integration test** (dengan database/broker sungguhan via Testcontainers atau docker-compose), **sedikit end-to-end test** untuk journey paling kritis. Piramida terbalik ("ice cream cone") menghasilkan suite yang lambat, rapuh (flaky), dan akhirnya diabaikan.\n\nTambahkan test khusus yang relevan untuk sistem keuangan: **property-based test** (invariant ledger selalu seimbang untuk input acak), concurrency test, dan migration test.',
      },
      {
        h: 'Contract testing',
        body: 'Consumer-driven contract (Pact): consumer menuliskan ekspektasinya terhadap provider dalam bentuk kontrak; provider memverifikasi kontrak itu di pipeline-nya sendiri. Perubahan yang mematahkan consumer ketahuan **sebelum deploy**, tanpa lingkungan integrasi penuh. Untuk event/pesan, kontrak juga bisa berupa skema (JSON Schema/Avro) yang divalidasi di CI.',
      },
      {
        h: 'SAST, DAST, SCA, dan secret scanning',
        body: 'Setiap alat menangkap kelas masalah berbeda; gunakan bersama di pipeline.',
        points: [
          '**SAST** (Semgrep, CodeQL, PHPStan security rules): pola kode berbahaya, dijalankan di setiap PR.',
          '**SCA / dependency scanning** (composer audit, govulncheck, Trivy, Dependabot/Renovate): CVE di library; jalankan di PR dan terjadwal harian, karena CVE baru muncul untuk kode yang tidak berubah.',
          '**Secret scanning** (gitleaks): di pre-commit dan CI.',
          '**DAST** (OWASP ZAP): menyerang aplikasi yang berjalan di lingkungan staging/lab.',
          'Container/IaC scanning (Trivy) untuk image dan konfigurasi.',
        ],
      },
      {
        h: 'Supply chain security',
        body: 'Pipeline build adalah target bernilai tinggi. Praktik dasar (selaras dengan NIST SSDF dan SLSA): kunci versi dependency (lockfile), verifikasi integritas, pin action CI ke commit SHA, prinsip least privilege untuk token CI (secret hanya di job yang membutuhkan), buat **SBOM** (daftar komponen perangkat lunak), tanda tangani artefak/image (cosign), dan lacak provenance. **OWASP SAMM** membantu menilai kematangan praktik keamanan organisasi secara bertahap.',
      },
    ],
    diagram: {
      title: 'Secure SDLC pipeline (shift left)',
      rows: [['💻 Commit\npre-commit: gitleaks'], [['🔀 PR: unit + SAST + SCA\n+ contract test', 'accent']], [['🏗️ Build: SBOM + sign image\n+ Trivy', 'accent']], [['🧪 Staging: integration\n+ DAST (ZAP) + k6', 'warn']], [['🚀 Deploy produksi', 'good']]],
      edges: [['💻 Commit\npre-commit: gitleaks', '🔀 PR: unit + SAST + SCA\n+ contract test'], ['🔀 PR: unit + SAST + SCA\n+ contract test', '🏗️ Build: SBOM + sign image\n+ Trivy'], ['🏗️ Build: SBOM + sign image\n+ Trivy', '🧪 Staging: integration\n+ DAST (ZAP) + k6'], ['🧪 Staging: integration\n+ DAST (ZAP) + k6', '🚀 Deploy produksi', 'semua gate hijau']],
    },
    experiment: {
      goal: 'Membangun pipeline CI/CD lengkap dengan quality & security gates untuk project utama, lalu melakukan security & quality audit.',
      steps: [
        'Petakan test suite saat ini ke piramida. Tambahkan property-based test untuk invariant ledger dan unit test untuk pembulatan biaya.',
        'Tambahkan integration test dengan PostgreSQL & RabbitMQ sungguhan (service container CI / Testcontainers untuk Go).',
        'Tambahkan contract test (Pact) antara Order (consumer) dan Payment (provider).',
        'Tambahkan job: Semgrep (SAST), `composer audit` + `govulncheck` (SCA), gitleaks, Trivy image scan, SBOM (syft), dan ZAP baseline di staging lokal.',
        'Lakukan audit: daftar temuan per kategori, status, dan risiko yang diterima beserta justifikasinya. Pastikan tidak ada critical/high tanpa justifikasi.',
      ],
      code: {
        lang: 'yaml',
        src: `# .gitlab-ci.yml (potongan)
stages: [test, security, build, dast]

sast:
  stage: security
  image: semgrep/semgrep:1.95.0
  script: semgrep scan --config p/php --config p/golang --config p/secrets --error

dependency_scan:
  stage: security
  script:
    - composer audit --locked
    - go run golang.org/x/vuln/cmd/govulncheck@v1.1.3 ./...

image_scan:
  stage: build
  script:
    - trivy image --exit-code 1 --severity CRITICAL,HIGH $IMAGE
    - syft $IMAGE -o spdx-json > sbom.json
    - cosign sign --yes $IMAGE
  artifacts: { paths: [sbom.json] }

dast_baseline:
  stage: dast
  script: zap-baseline.py -t http://app.staging.local -r zap.html -I`,
      },
      expected: 'Pipeline yang menolak perubahan dengan bug terkenal, kontrak yang patah, CVE kritis, atau secret bocor, serta laporan audit yang menunjukkan postur keamanan dan kualitas proyek.',
    },
    pitfalls: [
      'Test suite didominasi E2E yang lambat dan flaky.',
      'Dependency scanning hanya saat PR, bukan terjadwal.',
      'Token CI dengan hak penuh tersedia untuk semua job, termasuk yang menjalankan kode dari dependency.',
    ],
    quiz: [
      { q: 'Bentuk test suite yang sehat menurut test pyramid adalah…', options: ['Banyak E2E, sedikit unit test', 'Banyak unit test, lebih sedikit integration, sedikit E2E', 'Hanya manual test', 'Hanya integration test'], answer: 1, why: 'Unit test cepat dan presisi; E2E mahal dan rapuh sehingga dipakai secukupnya.' },
      { q: 'Contract testing membantu mendeteksi…', options: ['CVE di library', 'Perubahan provider yang mematahkan ekspektasi consumer sebelum deploy', 'Memory leak', 'Typo di UI'], answer: 1, why: 'Provider memverifikasi kontrak consumer di pipeline-nya sendiri.' },
      { q: 'Alat yang mendeteksi library dengan CVE dikenal adalah…', options: ['DAST', 'SCA / dependency scanning', 'Formatter', 'Load test'], answer: 1, why: 'Software Composition Analysis mencocokkan dependency dengan database kerentanan.' },
      { q: 'Kenapa dependency scanning perlu dijalankan terjadwal, tidak hanya saat PR?', options: ['Agar CI lebih lama', 'Karena CVE baru bisa diumumkan untuk dependency yang tidak berubah', 'Karena PR tidak punya kode', 'Tidak perlu'], answer: 1, why: 'Kerentanan ditemukan setiap hari pada versi yang sudah lama dipakai.' },
      { q: 'SBOM adalah…', options: ['Laporan bug', 'Daftar seluruh komponen perangkat lunak (dan versinya) dalam sebuah artefak', 'Tool load testing', 'Format log'], answer: 1, why: 'SBOM memungkinkan menjawab cepat "apakah kita memakai library X versi Y?"' },
    ],
  },
  {
    title: 'Capstone Hardening',
    summary: 'Capacity planning, resilience testing, security validation, dan operational readiness: menguji sistem capstone dengan beban, kegagalan, dan serangan sekaligus sebelum dinyatakan siap produksi.',
    brief: { case: 'Sistem mengalami beban dan kegagalan bersamaan', theory: 'Capacity planning, resilience testing, security validation, operational readiness', experiment: 'Stress test, fault injection, security test, backup recovery', assessment: 'Full system audit' },
    analogy: {
      emoji: '✈️',
      title: 'Uji kelayakan pesawat sebelum terbang komersial',
      story: [
        'Sebelum pesawat baru boleh membawa penumpang, ia diuji habis-habisan: terbang dengan **beban maksimum**, salah satu **mesin dimatikan** di udara, sistem kelistrikan dibuat gagal, sayap dibengkokkan sampai batas. Pilot juga berlatih di simulator untuk keadaan darurat, dan ada **checklist** yang harus lengkap sebelum setiap penerbangan.',
        'Pengujian dilakukan **bersamaan**, karena di dunia nyata masalah jarang datang sendirian: badai terjadi saat pesawat penuh, dan mesin bermasalah saat cuaca buruk. Sistemmu juga begitu: Redis mati tepat saat flash sale, dan bot credential stuffing menyerang di malam gajian.',
      ],
      map: [
        ['Terbang dengan beban maksimum', '**Stress & soak test**'],
        ['Mesin dimatikan di udara', '**Fault injection / chaos engineering**'],
        ['Simulasi serangan', '**Security validation** (DAST, pentest internal)'],
        ['Latihan darurat di simulator', '**Game day / DR drill**'],
        ['Checklist sebelum terbang', '**Production readiness checklist**'],
      ],
    },
    case: {
      story: 'Capstone Enterprise Financial Transaction System sudah memiliki semua komponen dari 11 bulan sebelumnya. Sebelum "go-live" simulasi, kamu harus membuktikan bahwa sistem tetap memenuhi acceptance criteria ketika: beban 3× puncak normal, salah satu node RabbitMQ dan Redis dimatikan, database primary di-failover, dan pada saat yang sama ada percobaan credential stuffing serta IDOR dari "penyerang".',
      questions: [
        'Hipotesis apa yang ingin kamu buktikan untuk setiap eksperimen?',
        'Bagaimana membatasi "blast radius" eksperimen chaos?',
        'Metrik dan invariant apa yang menjadi penentu lulus/gagal?',
        'Apa saja isi production readiness checklist untuk sistem keuangan?',
      ],
    },
    theory: [
      {
        h: 'Capacity planning',
        body: 'Gabungkan estimasi (Minggu 42) dengan pengukuran (Minggu 16): tentukan beban target (puncak × faktor pertumbuhan), kapasitas per komponen, headroom (30–50%), dan **leading indicator** kapan harus menambah kapasitas (misal utilisasi DB > 60% selama 1 minggu). Perhitungkan juga skenario degradasi: berapa kapasitas yang tersisa jika satu zona/instance hilang (N+1).',
      },
      {
        h: 'Resilience testing dan chaos engineering',
        body: 'Chaos engineering adalah **eksperimen ilmiah** terhadap sistem, bukan merusak secara acak.',
        points: [
          '1. Definisikan **steady state** yang terukur (SLI, invariant ledger).',
          '2. Buat **hipotesis**: "Jika Redis mati, transfer tetap berjalan dengan P95 < 800 ms dan tidak ada saldo tidak konsisten."',
          '3. Injeksi kegagalan nyata: matikan node, latency, packet loss, CPU/memori penuh, disk penuh, clock skew, dependency error.',
          '4. Batasi **blast radius** dan siapkan tombol berhenti (abort).',
          '5. Bandingkan dengan steady state; perbaiki kelemahan, ulangi.',
          'Tool: Toxiproxy, Pumba, Chaos Mesh/Litmus (Kubernetes), atau `docker kill` + `tc` untuk lab.',
        ],
      },
      {
        h: 'Security validation dan operational readiness',
        body: '**Security validation**: jalankan ulang threat model (Minggu 20) terhadap implementasi akhir, DAST, uji authorization matrix otomatis, uji rate limit terhadap credential stuffing, dan verifikasi tidak ada critical/high tanpa justifikasi.\n\n**Operational readiness**: apakah sistem bisa **dioperasikan** oleh orang lain? Dashboard & alert dengan runbook, on-call, prosedur deploy & rollback, backup & restore teruji, kapasitas terdokumentasi, kontak dependency, kebijakan data & akses. Google SRE menyebutnya **Production Readiness Review (PRR)**.',
      },
    ],
    diagram: {
      title: 'Eksperimen gabungan pada capstone',
      rows: [['📈 k6: 3× puncak', '💥 Fault: Redis & 1 node MQ mati\nDB failover', '😈 Attack: credential stuffing\n+ IDOR'], [['🏦 Capstone system', 'accent']], [['📏 Steady state?\nSLO, Σ ledger = 0, tidak ada double charge', 'warn']], [['✅ Hipotesis terbukti', 'good'], ['🔧 Temuan → perbaikan → ulangi', 'bad']]],
      edges: [['📈 k6: 3× puncak', '🏦 Capstone system'], ['💥 Fault: Redis & 1 node MQ mati\nDB failover', '🏦 Capstone system'], ['😈 Attack: credential stuffing\n+ IDOR', '🏦 Capstone system'], ['🏦 Capstone system', '📏 Steady state?\nSLO, Σ ledger = 0, tidak ada double charge'], ['📏 Steady state?\nSLO, Σ ledger = 0, tidak ada double charge', '✅ Hipotesis terbukti'], ['📏 Steady state?\nSLO, Σ ledger = 0, tidak ada double charge', '🔧 Temuan → perbaikan → ulangi']],
    },
    experiment: {
      goal: 'Menjalankan rangkaian hardening terhadap capstone (beban, kegagalan, serangan, pemulihan) dan menghasilkan full system audit.',
      steps: [
        'Tulis steady state dan 6 hipotesis chaos (Redis mati, 1 node RabbitMQ mati, DB failover, latency payment provider 3 detik, disk log penuh, clock skew 2 detik).',
        'Jalankan stress test 3× puncak + soak 2 jam sambil menjalankan eksperimen satu per satu, lalu gabungan.',
        'Jalankan security validation: ZAP, test authorization matrix, credential stuffing (k6 dengan kredensial dummy) terhadap rate limit & lockout.',
        'Lakukan backup → restore (PITR) penuh dan ukur RPO/RTO aktual.',
        'Isi production readiness checklist dan tulis full system audit: hasil per acceptance criteria, temuan, perbaikan, dan risiko yang diterima.',
      ],
      code: {
        lang: 'markdown',
        src: `## Production Readiness Checklist (ringkas)
### Reliability
- [ ] SLO per journey terdefinisi & dashboard tersedia
- [ ] Alert burn rate + runbook untuk setiap alert page
- [ ] Timeout, retry+backoff, circuit breaker di setiap dependency
- [ ] Backup PITR terjadwal; restore teruji (RPO ___ / RTO ___ aktual)
### Data integrity
- [ ] Invariant ledger diverifikasi otomatis (harian) + alert
- [ ] Idempotency di semua endpoint uang & consumer
- [ ] Rekonsiliasi eksternal harian berjalan
### Security
- [ ] Threat model diperbarui; tidak ada critical/high tanpa justifikasi
- [ ] Secret di secrets manager; rotasi teruji
- [ ] Audit log tamper-evident aktif
### Operations
- [ ] Deploy canary + rollback teruji
- [ ] Capacity plan & leading indicator
- [ ] On-call, eskalasi, dan kontak dependency terdokumentasi`,
      },
      expected: 'Bukti terukur bahwa sistem memenuhi acceptance criteria di bawah tekanan gabungan, daftar kelemahan yang ditemukan dan diperbaiki, serta checklist produksi yang lengkap.',
    },
    pitfalls: [
      'Chaos tanpa hipotesis dan tanpa steady state yang terukur.',
      'Hanya menguji satu kegagalan pada satu waktu dalam kondisi beban rendah.',
      'Menganggap sistem siap karena fiturnya lengkap, padahal belum pernah dioperasikan saat gagal.',
    ],
    quiz: [
      { q: 'Langkah pertama eksperimen chaos engineering adalah…', options: ['Mematikan server acak', 'Mendefinisikan steady state yang terukur dan hipotesis', 'Menulis postmortem', 'Menambah server'], answer: 1, why: 'Tanpa steady state, kamu tidak tahu apakah sistem bertahan atau tidak.' },
      { q: '"Blast radius" dalam chaos engineering berarti…', options: ['Ukuran server', 'Cakupan dampak eksperimen yang harus dibatasi', 'Jumlah alert', 'Kecepatan jaringan'], answer: 1, why: 'Eksperimen dimulai kecil dan bisa dihentikan agar tidak merugikan user.' },
      { q: 'Kapasitas N+1 berarti…', options: ['Selalu menambah satu server setiap bulan', 'Sistem tetap mampu menangani beban target walau satu unit/instance hilang', 'Satu server cadangan untuk dev', 'N user + 1 admin'], answer: 1, why: 'Redundansi memastikan kehilangan satu komponen tidak menurunkan kapasitas di bawah kebutuhan.' },
      { q: 'Invariant yang paling tepat untuk menilai integritas sistem keuangan saat chaos adalah…', options: ['CPU < 80%', 'Σ seluruh posting ledger = 0 dan tidak ada double charge', 'Jumlah log', 'Ukuran database'], answer: 1, why: 'Ketersediaan bisa turun sementara, tapi integritas uang tidak boleh dilanggar.' },
      { q: 'Production readiness review bertujuan memastikan…', options: ['Semua fitur sudah ada', 'Sistem bisa dioperasikan, dipantau, dipulihkan, dan aman oleh tim yang menjalankannya', 'Desain UI final', 'Kode sudah di-format'], answer: 1, why: 'Siap produksi adalah soal operasional, bukan hanya fungsional.' },
    ],
  },
  {
    title: 'Architecture Defense',
    summary: 'Trade-off arsitektur, biaya, reliability, security, scalability, dan maintainability: mempertanggungjawabkan seluruh desain capstone di hadapan reviewer.',
    brief: { case: 'Harus mempertanggungjawabkan desain sistem', theory: 'Architecture trade-offs, cost, reliability, security, scalability, maintainability', experiment: 'Final system demonstration', assessment: 'Presentasi dan technical defense' },
    analogy: {
      emoji: '🎓',
      title: 'Sidang skripsi dan dosen penguji',
      story: [
        'Di sidang skripsi, penguji tidak bertanya "apa yang kamu buat?" saja. Mereka bertanya **"kenapa begini, bukan begitu?"**, "bagaimana kalau datanya 100× lebih banyak?", "apa kelemahan metodemu?". Mahasiswa yang lulus dengan baik bukan yang mengklaim desainnya sempurna, tapi yang **memahami batas dan trade-off** dari pilihannya, dan punya **bukti** (data, eksperimen) untuk setiap klaim.',
        'Inilah puncak program ini: dari developer yang tahu cara membuat sistem bekerja, menjadi engineer yang tahu **kenapa** sistem dibuat seperti itu, **bagaimana** ia bisa gagal, dan **berapa harga** setiap keputusan.',
      ],
      map: [
        ['Pertanyaan "kenapa begini?"', '**Trade-off & ADR**'],
        ['Data penelitian', '**Bukti eksperimen** (benchmark, chaos, audit)'],
        ['Bab keterbatasan penelitian', '**Known risks & technical debt**'],
        ['Saran penelitian lanjutan', '**Roadmap evolusi arsitektur**'],
        ['Sidang', '**Architecture defense**'],
      ],
    },
    case: {
      story: 'Kamu mempresentasikan capstone kepada panel "CTO", "Head of Security", "Head of Finance", dan "SRE Lead" (bisa diperankan oleh rekan atau AI). Mereka akan bertanya: "Kenapa tidak microservices penuh?", "Berapa biaya infrastruktur per bulan untuk 5 juta user?", "Apa yang terjadi jika payment provider timeout setelah menerima pembayaran?", "Bagaimana kamu tahu tidak ada uang yang hilang?", "Apa risiko terbesar sistem ini dan rencanamu?"',
      questions: [
        'Apa 3 keputusan arsitektur terpenting dan trade-off masing-masing?',
        'Bukti apa yang kamu punya untuk setiap acceptance criteria?',
        'Bagaimana menjawab pertanyaan yang tidak kamu ketahui jawabannya dengan jujur?',
        'Apa yang akan kamu ubah jika kebutuhan bisnis berubah (misal 50 juta user atau ekspansi regional)?',
      ],
    },
    theory: [
      {
        h: 'Berpikir dalam trade-off',
        body: '"Everything in software architecture is a trade-off" (Richards & Ford). Untuk setiap keputusan, nyatakan: apa yang dioptimalkan, apa yang dikorbankan, dan pada kondisi apa keputusan itu harus ditinjau ulang. Gunakan **quality attributes** sebagai bahasa: performance, scalability, availability, security, maintainability, cost, operability.',
        points: [
          'Modular monolith → kesederhanaan & konsistensi transaksi; dikorbankan: scaling independen per module.',
          'Outbox + at-least-once → tidak ada event hilang; dikorbankan: consumer harus idempotent, latency event bertambah.',
          'Strong consistency untuk saldo → integritas; dikorbankan: throughput pada akun panas.',
        ],
      },
      {
        h: 'Komunikasi arsitektur: C4 model',
        body: 'Sajikan arsitektur berlapis sesuai audiens dengan **C4**: **Context** (sistem dan pihak luar, untuk eksekutif), **Container** (aplikasi, database, broker, untuk engineer & SRE), **Component** (isi satu container), dan **Code** (jarang perlu). Setiap diagram punya judul, legenda, dan menjawab satu pertanyaan.',
      },
      {
        h: 'Biaya dan keberlanjutan',
        body: 'Arsitek bertanggung jawab atas **biaya total**: infrastruktur (dari capacity plan), operasional (on-call, tooling observability), dan biaya kompleksitas (waktu engineer). Tunjukkan unit economics (biaya per 1.000 transaksi) dan apa yang mendorongnya. Keberlanjutan juga berarti tim lain bisa memelihara sistem: dokumentasi, ADR, runbook, standar, dan fitness function.',
      },
      {
        h: 'Struktur technical defense',
        body: 'Struktur presentasi 20–30 menit: (1) masalah bisnis & requirement kunci, (2) arsitektur (C4 Context → Container), (3) 3–5 keputusan utama + trade-off + ADR, (4) **bukti**: hasil load test, chaos, security audit, rekonsiliasi, (5) risiko yang diketahui & mitigasinya, (6) roadmap evolusi. Saat ditanya hal yang belum kamu ketahui: akui, jelaskan bagaimana kamu akan mencari tahu, dan sebutkan asumsi sementara.',
      },
    ],
    diagram: {
      title: 'Struktur architecture defense',
      rows: [['🎯 Masalah bisnis\n& requirement kunci'], [['🗺️ C4: Context → Container', 'accent']], ['⚖️ Keputusan & trade-off\n(ADR)', '📊 Bukti\nload, chaos, audit, rekonsiliasi'], ['⚠️ Risiko & mitigasi', '🛤️ Roadmap evolusi'], [['🎓 Q&A panel', 'good']]],
      edges: [['🎯 Masalah bisnis\n& requirement kunci', '🗺️ C4: Context → Container'], ['🗺️ C4: Context → Container', '⚖️ Keputusan & trade-off\n(ADR)'], ['🗺️ C4: Context → Container', '📊 Bukti\nload, chaos, audit, rekonsiliasi'], ['⚖️ Keputusan & trade-off\n(ADR)', '⚠️ Risiko & mitigasi'], ['📊 Bukti\nload, chaos, audit, rekonsiliasi', '🛤️ Roadmap evolusi'], ['⚠️ Risiko & mitigasi', '🎓 Q&A panel'], ['🛤️ Roadmap evolusi', '🎓 Q&A panel']],
    },
    experiment: {
      goal: 'Menyiapkan dan menjalankan demonstrasi sistem final serta technical defense, lalu menyusun dokumentasi arsitektur akhir dan engineering handbook.',
      steps: [
        'Buat diagram C4 Context dan Container untuk capstone, plus satu Component diagram untuk module Ledger.',
        'Susun tabel acceptance criteria → bukti (link ke benchmark, laporan chaos, audit keamanan, query rekonsiliasi).',
        'Siapkan demo live: transfer bersamaan tanpa race condition, retry pembayaran tanpa double charge, fraud terdeteksi, trace end-to-end, failover dan pemulihan.',
        'Latihan defense dengan panel (rekan/AI) memakai daftar pertanyaan sulit; rekam, lalu perbaiki jawaban yang lemah.',
        'Finalisasi engineering handbook: standar, ADR, runbook, SLO, threat model, capacity plan, dan lessons learned 12 bulan.',
      ],
      code: {
        lang: 'text',
        src: `PERTANYAAN LATIHAN DEFENSE
1. Kenapa modular monolith, bukan microservices? Kapan kamu akan memecahnya?
2. Payment provider timeout setelah menerima pembayaran. Jelaskan seluruh alurnya
   (timeout vs failure, idempotency key, status PENDING, webhook + signature,
   rekonsiliasi, recovery jika webhook terlambat).
3. Bagaimana kamu membuktikan tidak ada uang yang hilang atau tercipta?
4. Akun merchant menerima 2.000 kredit/detik. Apa yang terjadi dan apa solusimu?
5. Redis mati saat flash sale. Apa yang user rasakan?
6. Seorang admin ingin menaikkan limit tanpa persetujuan. Apa yang mencegahnya?
7. Berapa biaya per 1.000 transaksi, dan apa pendorong terbesarnya?
8. Apa risiko terbesar sistem ini hari ini, dan apa rencanamu 6 bulan ke depan?`,
      },
      expected: 'Kamu bisa menjelaskan mengapa setiap masalah terjadi, menunjukkan eksperimen yang membuktikan solusi bekerja, dan menjelaskan trade-off setiap pilihan. Itulah standar kelulusan program ini. Selamat! 🎉',
    },
    pitfalls: [
      'Mengklaim desain tanpa kelemahan.',
      'Klaim tanpa bukti ("sistem kami scalable") tanpa angka dan eksperimen.',
      'Satu diagram raksasa untuk semua audiens.',
    ],
    quiz: [
      { q: 'Jawaban yang paling kuat di architecture defense adalah yang…', options: ['Mengklaim desain sempurna', 'Menyatakan trade-off secara eksplisit dan didukung bukti eksperimen', 'Memakai teknologi paling baru', 'Paling panjang'], answer: 1, why: 'Arsitektur dinilai dari kualitas keputusan dan buktinya, bukan dari klaim.' },
      { q: 'Diagram C4 level "Container" menunjukkan…', options: ['Kelas dan fungsi', 'Aplikasi, database, broker, dan bagaimana mereka berkomunikasi', 'Hanya user', 'Struktur folder'], answer: 1, why: 'Container = unit yang bisa dijalankan/di-deploy secara terpisah.' },
      { q: 'Ditanya hal yang belum kamu ketahui saat defense, respons terbaik adalah…', options: ['Mengarang jawaban', 'Mengakui, menyatakan asumsi, dan menjelaskan cara memverifikasinya', 'Mengalihkan topik', 'Diam'], answer: 1, why: 'Kejujuran dan cara berpikir yang terstruktur lebih bernilai daripada jawaban palsu.' },
      { q: 'Biaya arsitektur yang sering terlupakan adalah…', options: ['Harga server', 'Biaya kompleksitas dan operasional (waktu engineer, on-call, tooling)', 'Harga domain', 'Biaya listrik kantor'], answer: 1, why: 'Kompleksitas memperlambat setiap perubahan dan menambah risiko operasional.' },
      { q: 'Tiga syarat kelulusan modul di program ini adalah…', options: ['Kode rapi, cepat, murah', 'Menjelaskan mengapa masalah terjadi, membuktikan solusi dengan eksperimen, menjelaskan trade-off', 'Hafal pattern, hafal SQL, hafal Go', 'Hadir, tugas, ujian'], answer: 1, why: 'Ketiganya adalah inti dari kemampuan mengambil keputusan engineering yang tepat.' },
    ],
  },
]
