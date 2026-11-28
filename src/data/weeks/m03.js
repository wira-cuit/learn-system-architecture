// Bulan 3 — Application Architecture & Design Principles
export default [
  {
    title: 'Code Architecture',
    summary: 'Layered, MVC, modular monolith, coupling, dan cohesion: menyusun kode agar banyak developer bisa bekerja tanpa saling menginjak kaki.',
    brief: { case: 'Codebase menjadi sulit dikembangkan', theory: 'Layered, MVC, modular monolith, coupling, cohesion', experiment: 'Refactor aplikasi menjadi beberapa module', assessment: 'Evaluasi struktur dependency' },
    analogy: {
      emoji: '🏬',
      title: 'Mal dengan toko-toko yang rapi vs pasar tumpah',
      story: [
        'Bayangkan **pasar tumpah**: semua pedagang berjualan di satu hamparan, barang bercampur, kabel listrik saling sambung. Menambah satu lapak baru bisa membuat lampu lapak lain mati. Itu **big ball of mud**: kode di mana semua bagian saling bergantung.',
        'Sekarang bayangkan **mal**: setiap toko punya ruangan sendiri (module), etalase depan yang jelas (public interface), dan gudang belakang yang tidak boleh dimasuki toko lain (internal). Toko sepatu bisa renovasi total tanpa mengganggu toko buku. Semua toko berbagi gedung, listrik, dan satpam yang sama (satu deployment, satu database). Itulah **modular monolith**.',
        '**Cohesion** tinggi = satu toko menjual barang yang saling berkaitan (toko sepatu tidak menjual obat). **Coupling** rendah = toko tidak perlu tahu isi gudang toko lain; cukup lewat etalase.',
      ],
      map: [
        ['Pasar tumpah', '**Big ball of mud**: semua saling bergantung'],
        ['Toko di mal', '**Module** / bounded context (Account, Transfer, Payment)'],
        ['Etalase depan', '**Public API** module (service/interface)'],
        ['Gudang belakang', '**Internal** module: model, tabel, helper'],
        ['Toko yang fokus satu jenis barang', '**High cohesion**'],
        ['Toko yang tidak bergantung gudang tetangga', '**Low coupling**'],
      ],
    },
    case: {
      story: 'Aplikasi Laravel berusia 4 tahun dengan 380 model di satu folder `app/Models` dan controller berisi 2.000 baris. Menambah fitur "biaya admin transfer" butuh mengubah 23 file. Setiap release, bug muncul di fitur yang tidak disentuh. Developer baru butuh 3 bulan untuk produktif. Tim mulai berdiskusi: "Ayo pindah ke microservices!"',
      questions: [
        'Apa gejala tight coupling yang terlihat dari cerita ini?',
        'Apakah microservices akan menyelesaikan masalah ini atau justru memindahkannya ke jaringan?',
        'Bagaimana kamu menentukan batas-batas module?',
        'Aturan apa yang perlu dijaga agar module tidak kembali saling mengikat?',
      ],
    },
    theory: [
      {
        h: 'Coupling dan cohesion: dua ukuran utama',
        body: '**Coupling** mengukur seberapa besar satu bagian bergantung pada detail bagian lain. **Cohesion** mengukur seberapa erat isi satu bagian berhubungan satu sama lain. Target: **high cohesion, low coupling**.',
        points: [
          'Tanda coupling tinggi: perubahan kecil merambat ke banyak file; module A mengakses tabel milik module B langsung; class saling import melingkar.',
          'Tanda cohesion rendah: folder `Helpers`/`Utils` raksasa; class `TransactionService` yang mengurus email, PDF, dan perhitungan pajak sekaligus.',
        ],
      },
      {
        h: 'Layered architecture dan MVC',
        body: '**Layered**: presentasi (controller) → aplikasi/service → domain → infrastruktur (database). Setiap layer hanya memanggil layer di bawahnya. **MVC** adalah pola untuk layer presentasi: Model, View, Controller.\n\nKelemahannya: pembagian **horizontal** (berdasarkan jenis teknis) membuat satu fitur tersebar di banyak folder. Untuk aplikasi besar, kombinasikan dengan pembagian **vertikal** berdasarkan domain bisnis.',
      },
      {
        h: 'Modular monolith',
        body: 'Satu aplikasi, satu deployment, tapi dibagi menjadi module berdasarkan domain bisnis (Account, Transfer, Payment, Ledger, Notification). Setiap module punya model, service, dan tabelnya sendiri, serta hanya berinteraksi dengan module lain lewat **public interface** atau **event**.',
        points: [
          'Mendapat sebagian besar manfaat microservices (batas yang jelas, tim bisa fokus) tanpa biaya distributed systems (network failure, distributed transaction).',
          'Jika suatu hari perlu dipecah, module yang batasnya bersih jauh lebih mudah diekstrak menjadi service.',
          'Aturan: module A **tidak boleh** query tabel module B. Gunakan service B atau dengarkan event B.',
        ],
      },
      {
        h: 'Menjaga batas: dependency rules yang bisa diuji',
        body: 'Batas yang hanya ada di dokumen akan dilanggar. Gunakan tool untuk menguji arah dependency secara otomatis di CI: **deptrac** atau **Pest Arch** di PHP, `go list` + linter di Go. Contoh aturan: `Modules\\Transfer` hanya boleh bergantung pada `Modules\\Account\\Contracts`, bukan `Modules\\Account\\Models`.',
      },
    ],
    diagram: {
      title: 'Modular monolith: satu deployment, batas module yang jelas',
      rows: [[['🌐 HTTP / API Layer', 'accent']], ['👤 Account\nmodule', '💸 Transfer\nmodule', '💳 Payment\nmodule', '📒 Ledger\nmodule'], [['📢 Event bus internal', 'warn']], ['🗄️ PostgreSQL\n(skema/tabel per module)']],
      edges: [['🌐 HTTP / API Layer', '👤 Account\nmodule'], ['🌐 HTTP / API Layer', '💸 Transfer\nmodule'], ['🌐 HTTP / API Layer', '💳 Payment\nmodule'], ['💸 Transfer\nmodule', '👤 Account\nmodule', 'contract'], ['💸 Transfer\nmodule', '📢 Event bus internal', 'TransferCompleted'], ['📢 Event bus internal', '📒 Ledger\nmodule', '', 'dashed'], ['📒 Ledger\nmodule', '🗄️ PostgreSQL\n(skema/tabel per module)']],
    },
    experiment: {
      goal: 'Mulai membangun project utama sebagai modular monolith dan mengukur struktur dependency-nya.',
      steps: [
        'Buat project Laravel baru `fintech-sim`. Buat folder `app/Modules/{Account,Transfer,Ledger}` masing-masing dengan `Models`, `Services`, `Contracts`, `Http`.',
        'Pindahkan logika transfer (dari Minggu 6–8) ke module Transfer. Transfer hanya memanggil Account lewat interface `AccountService`.',
        'Pasang deptrac (atau Pest Arch) dengan aturan: module hanya boleh bergantung pada `Contracts` module lain.',
        'Sengaja buat pelanggaran (Transfer import `Account\\Models\\Account`). Pastikan CI/test gagal.',
        'Buat dependency diagram (bisa dari output deptrac) dan simpan di repo.',
      ],
      code: {
        lang: 'php',
        src: `// tests/ArchTest.php (Pest)
arch('Transfer tidak boleh menyentuh internal Account')
    ->expect('App\\Modules\\Transfer')
    ->not->toUse('App\\Modules\\Account\\Models');

arch('Modules hanya bicara lewat Contracts')
    ->expect('App\\Modules\\Transfer')
    ->toOnlyUse([
        'App\\Modules\\Transfer',
        'App\\Modules\\Account\\Contracts',
        'Illuminate',
    ]);`,
      },
      expected: 'Struktur project per domain, aturan dependency teruji otomatis, dan diagram dependency yang menunjukkan arah panah satu jalur tanpa siklus.',
    },
    pitfalls: [
      'Lompat ke microservices untuk menyelesaikan masalah coupling. Coupling yang buruk akan menjadi **distributed big ball of mud**.',
      'Membagi module berdasarkan teknis (module "Database", module "Email") alih-alih domain bisnis.',
      'Module berbagi model Eloquent yang sama sehingga batasnya hanya di nama folder.',
    ],
    quiz: [
      { q: 'Menambah satu fitur kecil harus mengubah 23 file di berbagai folder. Ini gejala…', options: ['High cohesion', 'Tight coupling / low cohesion', 'Performa buruk', 'Kurang unit test'], answer: 1, why: 'Perubahan yang merambat luas menandakan logika satu konsep tersebar dan saling bergantung.' },
      { q: 'Keuntungan utama modular monolith dibanding microservices di tahap awal adalah…', options: ['Bisa di-scale per module secara independen', 'Batas domain jelas tanpa biaya kompleksitas jaringan dan distributed transaction', 'Wajib memakai banyak database', 'Tidak perlu testing'], answer: 1, why: 'Modular monolith memberi batas yang rapi sambil tetap memakai panggilan fungsi dan transaksi database lokal.' },
      { q: 'Module Transfer butuh data saldo akun. Cara yang benar dalam modular monolith adalah…', options: ['Query langsung tabel accounts', 'Memanggil interface/kontrak publik module Account', 'Copy model Account ke module Transfer', 'Menyimpan saldo duplikat di tabel transfer'], answer: 1, why: 'Interaksi lewat kontrak publik menjaga module Account bebas mengubah detail internalnya.' },
      { q: 'Folder `Helpers` berisi 150 fungsi tidak berhubungan adalah contoh…', options: ['High cohesion', 'Low cohesion', 'Low coupling', 'Clean Architecture'], answer: 1, why: 'Isinya tidak saling berkaitan, jadi cohesion rendah.' },
      { q: 'Cara paling andal menjaga aturan dependency antar module adalah…', options: ['Menulis aturan di README', 'Mengujinya otomatis di CI dengan tool arsitektur (deptrac, Pest Arch)', 'Code review saja', 'Memakai nama folder yang jelas'], answer: 1, why: 'Aturan yang diuji otomatis tidak bisa dilanggar diam-diam.' },
    ],
  },
  {
    title: 'SOLID & Design Principles',
    summary: 'SOLID, DRY, KISS, YAGNI, dan dependency inversion: prinsip yang membuat perubahan satu fitur tidak merusak fitur lain.',
    brief: { case: 'Perubahan satu fitur merusak fitur lain', theory: 'SOLID, DRY, KISS, YAGNI, dependency inversion', experiment: 'Refactor kode yang tightly coupled', assessment: 'Code review dan justifikasi' },
    analogy: {
      emoji: '🔌',
      title: 'Stopkontak dan peralatan listrik',
      story: [
        'Di rumah, kamu bisa mencolokkan kipas, charger, atau rice cooker ke **stopkontak yang sama**. Stopkontak tidak peduli alat apa yang dicolokkan, selama colokannya mengikuti standar. Dan kipas tidak peduli listriknya dari PLN atau genset. Keduanya bergantung pada **standar colokan** (interface), bukan satu sama lain. Itulah **Dependency Inversion**.',
        'Bayangkan kalau kipas **disolder langsung** ke kabel PLN. Mau pindah ruangan? Bongkar tembok. Mau pakai genset? Rombak kipasnya. Itu kode yang tightly coupled: class yang membuat sendiri dependency-nya dengan `new`.',
        'Prinsip lain juga punya padanannya: **Single Responsibility** = rice cooker hanya memasak nasi, bukan sekaligus mesin cuci. **Open/Closed** = menambah alat baru tanpa membongkar instalasi listrik. **YAGNI** = jangan pasang 40 stopkontak "untuk jaga-jaga".',
      ],
      map: [
        ['Standar colokan', '**Interface / contract**'],
        ['Kipas disolder ke kabel', '`new StripeClient()` di dalam class: **tight coupling**'],
        ['Colok-cabut alat', '**Dependency Injection**'],
        ['Rice cooker hanya memasak', '**Single Responsibility**'],
        ['Tambah alat tanpa bongkar instalasi', '**Open/Closed**'],
        ['40 stopkontak untuk jaga-jaga', 'Melanggar **YAGNI**'],
      ],
    },
    case: {
      story: 'Tim menambahkan metode pembayaran QRIS. Developer mengubah `PaymentService::pay()` yang sudah berisi `if ($method === "va") ... elseif ($method === "card") ...` sepanjang 600 baris. Setelah deploy, pembayaran **kartu kredit** gagal karena variabel `$fee` yang dipakai bersama ikut berubah. Unit test tidak ada karena class itu langsung memanggil API bank sungguhan dan database.',
      questions: [
        'Prinsip SOLID mana yang dilanggar oleh `PaymentService`?',
        'Kenapa class ini sulit di-unit-test?',
        'Bagaimana desain yang memungkinkan menambah QRIS **tanpa menyentuh** kode kartu kredit?',
        'Kapan menerapkan prinsip ini justru berlebihan (over-engineering)?',
      ],
    },
    theory: [
      {
        h: 'SOLID dalam bahasa sehari-hari',
        body: 'Lima prinsip ini semuanya bertujuan sama: **membatasi radius dampak perubahan**.',
        points: [
          '**S — Single Responsibility**: satu class hanya punya satu alasan untuk berubah (satu "pemilik" kebutuhan bisnis).',
          '**O — Open/Closed**: terbuka untuk ditambah, tertutup untuk diubah. Tambah perilaku baru dengan class baru, bukan dengan `elseif` baru.',
          '**L — Liskov Substitution**: subclass/implementasi harus bisa menggantikan induknya tanpa mengejutkan pemanggil (jangan melempar exception untuk method yang dijanjikan bekerja).',
          '**I — Interface Segregation**: interface kecil dan spesifik lebih baik daripada satu interface gemuk yang memaksa implementasi metode yang tidak dipakai.',
          '**D — Dependency Inversion**: modul tingkat tinggi (aturan bisnis) bergantung pada abstraksi, bukan pada detail (SDK bank, Eloquent).',
        ],
      },
      {
        h: 'Dependency Injection: cara praktis menerapkan DIP',
        body: 'Alih-alih `new BcaClient()` di dalam class, terima dependency lewat **constructor**. Container Laravel atau wiring manual di Go akan menyuntikkan implementasi yang tepat. Bonusnya: di test, kamu bisa menyuntikkan **fake** sehingga test berjalan cepat tanpa API sungguhan.',
      },
      {
        h: 'DRY, KISS, YAGNI: penyeimbang',
        body: '**DRY** (Don\'t Repeat Yourself) tentang duplikasi **pengetahuan**, bukan duplikasi baris kode. Dua kode yang mirip tapi berubah karena alasan berbeda sebaiknya **tidak** digabung. **KISS**: pilih solusi paling sederhana yang benar. **YAGNI**: jangan membangun abstraksi untuk kebutuhan yang belum ada.\n\nPrinsip SOLID yang diterapkan berlebihan menghasilkan 15 interface dengan satu implementasi masing-masing. Terapkan abstraksi di **titik yang memang berubah**: integrasi eksternal, aturan bisnis yang bervariasi.',
      },
    ],
    diagram: {
      title: 'Dependency Inversion pada pembayaran',
      rows: [[['💼 PaymentService\n(aturan bisnis)', 'accent']], [['🔌 interface PaymentGateway', 'good']], ['🏦 VaGateway', '💳 CardGateway', '📱 QrisGateway', '🧪 FakeGateway\n(untuk test)']],
      edges: [['💼 PaymentService\n(aturan bisnis)', '🔌 interface PaymentGateway', 'bergantung pada'], ['🏦 VaGateway', '🔌 interface PaymentGateway', 'implements', 'dashed'], ['💳 CardGateway', '🔌 interface PaymentGateway', 'implements', 'dashed'], ['📱 QrisGateway', '🔌 interface PaymentGateway', 'implements', 'dashed'], ['🧪 FakeGateway\n(untuk test)', '🔌 interface PaymentGateway', '', 'dashed']],
      caption: 'Panah dependency mengarah ke abstraksi. Menambah QRIS = menambah satu class, tanpa menyentuh VA atau kartu.',
    },
    experiment: {
      goal: 'Refactor `PaymentService` yang tightly coupled menjadi desain yang mudah diperluas dan diuji.',
      steps: [
        'Tulis versi "buruk": satu class dengan if-else untuk VA dan kartu, memanggil HTTP client langsung.',
        'Coba tulis unit test untuknya. Catat kesulitannya.',
        'Ekstrak interface `PaymentGateway { charge(Money $amount, string $ref): ChargeResult }` dan buat implementasi per metode.',
        'Gunakan container untuk resolve gateway berdasarkan metode. Tambahkan QRIS dan pastikan **diff** tidak menyentuh file VA/kartu.',
        'Tulis unit test dengan `FakeGateway`. Lakukan code review mandiri: tulis justifikasi tiap abstraksi yang kamu buat (dan yang sengaja tidak kamu buat).',
      ],
      code: {
        lang: 'php',
        src: `interface PaymentGateway
{
    public function charge(Money $amount, string $reference): ChargeResult;
}

final class PaymentService
{
    public function __construct(private GatewayResolver $gateways) {}

    public function pay(Order $order, string $method): ChargeResult
    {
        return $this->gateways->for($method)->charge($order->total(), $order->reference());
    }
}

// Di test:
$service = new PaymentService(new GatewayResolver(['qris' => new FakeGateway(succeed: true)]));`,
      },
      expected: 'Menambah metode baru tidak mengubah kode metode lain. Unit test berjalan dalam milidetik tanpa jaringan.',
    },
    pitfalls: [
      'Membuat interface untuk setiap class "karena SOLID" padahal hanya ada satu implementasi dan tidak ada kebutuhan untuk menggantinya.',
      'Menggabungkan dua kode mirip atas nama DRY, lalu menambah parameter `$mode` di mana-mana saat kebutuhannya berpisah.',
      'Memanggil `app()` / service locator di dalam class: dependency tersembunyi tetap tight coupling.',
    ],
    quiz: [
      { q: 'Menambah metode pembayaran baru dengan menambah `elseif` di method yang sama melanggar…', options: ['Liskov Substitution', 'Open/Closed', 'Interface Segregation', 'KISS'], answer: 1, why: 'Kode lama harus diubah untuk menambah perilaku baru; Open/Closed menyarankan perluasan lewat class baru.' },
      { q: 'Manfaat langsung Dependency Injection untuk testing adalah…', options: ['Kode berjalan lebih cepat di produksi', 'Dependency nyata bisa diganti dengan fake/mock saat test', 'Tidak perlu interface', 'Database otomatis di-reset'], answer: 1, why: 'Karena dependency datang dari luar, test bisa menyuntikkan implementasi palsu yang cepat dan deterministik.' },
      { q: 'DRY yang benar berarti…', options: ['Tidak boleh ada dua baris kode yang mirip', 'Satu pengetahuan/aturan bisnis hanya punya satu sumber kebenaran', 'Semua fungsi harus di folder Helpers', 'Memakai inheritance sebanyak mungkin'], answer: 1, why: 'DRY tentang pengetahuan. Kode mirip yang berubah karena alasan berbeda boleh terpisah.' },
      { q: 'Class `ReadOnlyAccount` mengimplementasikan `Account::withdraw()` dengan melempar exception "tidak didukung". Prinsip yang dilanggar…', options: ['Single Responsibility', 'Liskov Substitution', 'Dependency Inversion', 'YAGNI'], answer: 1, why: 'Pemanggil yang mengharapkan Account bisa withdraw akan terkejut; implementasi tidak bisa menggantikan abstraksinya.' },
      { q: 'Kapan abstraksi (interface) paling layak dibuat?', options: ['Untuk setiap class tanpa kecuali', 'Di titik yang memang bervariasi atau berbatasan dengan sistem eksternal', 'Hanya di controller', 'Tidak pernah, karena menambah kompleksitas'], answer: 1, why: 'Abstraksi mahal; ia bernilai di tempat perubahan/variasi benar-benar terjadi, seperti integrasi pihak ketiga.' },
    ],
  },
  {
    title: 'Design Patterns',
    summary: 'Factory, Strategy, Observer, Adapter, Decorator, Repository: kosakata solusi untuk masalah desain yang berulang, dan cara memilih yang tepat.',
    brief: { case: 'Logic bisnis memiliki banyak kondisi', theory: 'Factory, Strategy, Observer, Adapter, Decorator, Repository', experiment: 'Implementasi pattern pada payment processing', assessment: 'Pilih pattern sesuai masalah' },
    analogy: {
      emoji: '🧰',
      title: 'Kotak perkakas tukang',
      story: [
        'Design pattern itu seperti **perkakas tukang**. Tukang yang baik tidak membawa semua perkakas ke setiap pekerjaan; ia melihat masalahnya dulu, lalu memilih alat yang pas. Memaku sekrup dengan palu tetap bisa, tapi hasilnya jelek.',
        '**Strategy** = mata bor yang bisa diganti-ganti sesuai bahan (kayu, beton, besi) tanpa mengganti mesin bornya. **Adapter** = colokan travel yang mengubah colokan Indonesia agar muat di stopkontak Inggris. **Decorator** = menambahkan lapisan: casing HP + anti gores + ring holder, HP-nya tetap sama. **Observer** = grup WhatsApp: satu orang mengumumkan, semua anggota menerima. **Factory** = bengkel yang merakitkan alat sesuai pesanan. **Repository** = petugas gudang: kamu minta barang, ia yang tahu raknya di mana.',
      ],
      map: [
        ['Mata bor yang bisa diganti', '**Strategy**: algoritma dipilih saat runtime'],
        ['Colokan travel', '**Adapter**: menyesuaikan API pihak ketiga ke interface kita'],
        ['Casing + anti gores', '**Decorator**: tambah perilaku (log, retry, cache) tanpa ubah class asli'],
        ['Grup WhatsApp', '**Observer** / event: satu kejadian, banyak pendengar'],
        ['Bengkel perakitan', '**Factory**: logika pembuatan objek terpusat'],
        ['Petugas gudang', '**Repository**: abstraksi akses penyimpanan data'],
      ],
    },
    case: {
      story: 'Perhitungan biaya transfer kini punya 14 aturan: beda bank, beda jenis akun (personal/bisnis), promo bulan tertentu, jam operasional, dan nominal. Kodenya berupa `if` bersarang 6 level. Selain itu, setiap transfer sukses harus mengirim notifikasi, mencatat audit, mengupdate poin loyalty, dan memicu fraud check. Semuanya dipanggil berurutan di akhir method `transfer()`, sehingga jika poin loyalty error, notifikasi tidak terkirim.',
      questions: [
        'Pattern apa yang cocok untuk 14 aturan biaya?',
        'Pattern apa yang cocok untuk "setelah transfer sukses, lakukan banyak hal"?',
        'Payment gateway A dan B punya format API berbeda. Bagaimana kode kita tetap bersih?',
        'Bagaimana menambah logging dan retry ke gateway tanpa mengubah kode gateway?',
      ],
    },
    theory: [
      {
        h: 'Strategy: ganti algoritma tanpa if-else',
        body: 'Bungkus setiap variasi algoritma dalam class terpisah dengan interface yang sama, lalu pilih saat runtime. Untuk biaya transfer: `FeeRule` dengan method `appliesTo(Transfer)` dan `calculate(Transfer)`. Engine menjalankan aturan yang cocok. Menambah aturan = menambah class.',
      },
      {
        h: 'Observer / Domain Events: memisahkan efek samping',
        body: 'Transfer cukup menerbitkan event `TransferCompleted`. Listener terpisah menangani notifikasi, audit, loyalty, fraud check. Transfer tidak perlu tahu siapa yang mendengarkan.\n\nDi Laravel: `Event` + `Listener`, dan listener yang lambat atau rawan gagal dijadikan `ShouldQueue`. Hati-hati: jika listener dijalankan di dalam DB transaction dan transaksi rollback, event sudah terlanjur terkirim. Gunakan `afterCommit` (dan nanti, outbox pattern di Minggu 30).',
      },
      {
        h: 'Adapter dan Decorator: membungkus dunia luar',
        body: '**Adapter** menerjemahkan API pihak ketiga yang berbeda-beda ke satu interface milik kita (`PaymentGateway`). Domain kita tidak pernah tahu format JSON Xendit atau Midtrans.\n\n**Decorator** membungkus objek dengan interface yang sama untuk menambah perilaku: `LoggingGateway(RetryingGateway(XenditAdapter))`. Setiap lapisan punya satu tanggung jawab dan bisa disusun ulang.',
      },
      {
        h: 'Factory dan Repository',
        body: '**Factory** memusatkan logika pembuatan objek yang rumit (mis. memilih adapter gateway berdasarkan metode dan konfigurasi). **Repository** menyediakan antarmuka seperti koleksi untuk aggregate (`TransferRepository::save()`, `byId()`), menyembunyikan detail ORM/SQL dari domain.\n\nPeringatan: di Laravel, Repository yang hanya membungkus Eloquent satu-satu sering menjadi lapisan tanpa nilai. Gunakan saat ia benar-benar melindungi domain dari detail persistensi.',
      },
    ],
    diagram: {
      title: 'Pattern yang bekerja sama pada alur pembayaran',
      rows: [['💼 PaymentService'], [['🧮 Strategy\nFeeRule[]', 'accent'], ['🏭 Factory\nGatewayFactory', 'accent']], [['🎁 Decorator\nLogging(Retry(…))', 'warn']], [['🔌 Adapter\nXendit / Midtrans', 'good']], [['📢 Observer\nPaymentSucceeded', 'accent']]],
      edges: [['💼 PaymentService', '🧮 Strategy\nFeeRule[]', 'hitung biaya'], ['💼 PaymentService', '🏭 Factory\nGatewayFactory', 'minta gateway'], ['🏭 Factory\nGatewayFactory', '🎁 Decorator\nLogging(Retry(…))', 'rakit'], ['🎁 Decorator\nLogging(Retry(…))', '🔌 Adapter\nXendit / Midtrans'], ['🔌 Adapter\nXendit / Midtrans', '📢 Observer\nPaymentSucceeded', 'sukses → event']],
    },
    experiment: {
      goal: 'Menerapkan pattern di module Payment project utama, dan belajar memilih (serta menolak) pattern.',
      steps: [
        'Implementasikan `FeeRule` (Strategy) untuk minimal 5 aturan biaya, plus unit test per aturan.',
        'Buat dua adapter untuk gateway simulasi dengan format request/response berbeda.',
        'Buat decorator `RetryingGateway` (retry hanya untuk error jaringan, maks 2×) dan `LoggingGateway`.',
        'Ubah efek samping transfer menjadi event + listener; jadikan notifikasi `ShouldQueue` dan `afterCommit`.',
        'Tulis tabel "masalah → pattern → alasan → alternatif yang ditolak".',
      ],
      code: {
        lang: 'php',
        src: `interface FeeRule
{
    public function appliesTo(Transfer $t): bool;
    public function fee(Transfer $t): Money;
}

final class FeeCalculator
{
    /** @param FeeRule[] $rules  urut berdasarkan prioritas */
    public function __construct(private array $rules) {}

    public function for(Transfer $t): Money
    {
        foreach ($this->rules as $rule) {
            if ($rule->appliesTo($t)) return $rule->fee($t);
        }
        return Money::zero();
    }
}`,
      },
      expected: 'If-else bersarang hilang, setiap aturan teruji terpisah, gateway bisa ditukar, dan efek samping tidak saling menggagalkan.',
    },
    pitfalls: [
      'Pattern-driven development: mencari tempat untuk memakai pattern alih-alih memulai dari masalah.',
      'Event listener sinkron yang melempar exception membatalkan seluruh request utama.',
      'Retry pada decorator tanpa idempotency: retry pembayaran bisa menyebabkan charge ganda (Minggu 30).',
    ],
    quiz: [
      { q: 'Perhitungan biaya dengan 14 variasi aturan paling cocok memakai…', options: ['Singleton', 'Strategy', 'Adapter', 'Repository'], answer: 1, why: 'Strategy membungkus tiap variasi algoritma dalam class sendiri yang bisa dipilih saat runtime.' },
      { q: 'Dua payment gateway dengan format API berbeda disatukan ke interface milik kita dengan…', options: ['Observer', 'Decorator', 'Adapter', 'Factory'], answer: 2, why: 'Adapter menerjemahkan antarmuka asing ke antarmuka yang diharapkan sistem kita.' },
      { q: 'Menambah logging dan retry tanpa mengubah class gateway memakai…', options: ['Decorator', 'Strategy', 'Repository', 'Inheritance dari gateway'], answer: 0, why: 'Decorator membungkus objek dengan interface yang sama dan menambah perilaku di sekelilingnya.' },
      { q: 'Risiko mengirim event "TransferCompleted" di dalam DB transaction yang kemudian rollback adalah…', options: ['Event hilang', 'Listener bereaksi terhadap transfer yang sebenarnya tidak pernah terjadi', 'Database deadlock', 'Tidak ada risiko'], answer: 1, why: 'Event sudah diproses sementara data di-rollback; gunakan afterCommit atau outbox.' },
      { q: 'Repository paling bernilai ketika…', options: ['Membungkus setiap method Eloquent satu-satu', 'Melindungi domain dari detail penyimpanan dan menyediakan akses berbasis aggregate', 'Dipakai untuk semua tabel tanpa kecuali', 'Menggantikan migration'], answer: 1, why: 'Repository bernilai sebagai batas antara domain dan persistensi, bukan sebagai lapisan pass-through.' },
    ],
  },
  {
    title: 'Clean Architecture & DDD',
    summary: 'Entities, use cases, adapters, aggregates, bounded contexts, domain events, dan ADR: menjaga aturan bisnis tetap murni dan terpisah dari framework serta database.',
    brief: { case: 'Domain bisnis bercampur dengan database', theory: 'Entities, use cases, adapters, aggregates, bounded contexts, domain events', experiment: 'Rancang domain transfer dan account', assessment: 'Buat architecture diagram dan ADR' },
    analogy: {
      emoji: '🧅',
      title: 'Bawang bombay dan kantor imigrasi',
      story: [
        'Clean Architecture sering digambar seperti **bawang**: lapisan terdalam berisi **aturan bisnis** (saldo tidak boleh negatif, transfer harus punya penerima). Lapisan luar berisi hal-hal yang sering berganti: framework, database, UI, API pihak ketiga. Aturannya: **lapisan dalam tidak boleh tahu lapisan luar**. Kalau besok ganti dari MySQL ke PostgreSQL, atau dari Laravel ke Go, inti bawang tidak berubah.',
        'DDD menambahkan cara berpikir tentang **bahasa**. Di sebuah bank, kata "akun" bagi tim **CS** berarti data nasabah, bagi tim **Akuntansi** berarti buku besar, bagi tim **Fraud** berarti profil risiko. Setiap tim seperti negara dengan bahasanya sendiri: itu **bounded context**. Saat data menyeberang antar negara, ia melewati **kantor imigrasi** (anti-corruption layer) yang menerjemahkannya.',
      ],
      map: [
        ['Inti bawang', '**Entities**: aturan bisnis paling stabil'],
        ['Lapisan berikutnya', '**Use cases**: alur aplikasi (TransferMoney)'],
        ['Kulit luar', '**Adapters & frameworks**: controller, Eloquent, HTTP client'],
        ['Negara dengan bahasa sendiri', '**Bounded context** (Account, Ledger, Fraud)'],
        ['Kantor imigrasi', '**Anti-corruption layer** / translator'],
        ['Satu keluarga di satu rumah', '**Aggregate**: grup objek yang dijaga konsistensinya bersama'],
      ],
    },
    case: {
      story: 'Aturan "transfer di atas Rp10 juta perlu verifikasi tambahan" tersebar di: validasi FormRequest, Eloquent observer, query scope, dan satu stored procedure. Saat regulasi berubah menjadi Rp5 juta, dua tempat terlewat. Unit test aturan bisnis tidak bisa berjalan tanpa database, karena model `Account` adalah Eloquent model yang penuh relasi dan event.',
      questions: [
        'Di mana seharusnya aturan "batas verifikasi transfer" tinggal?',
        'Bagaimana memisahkan aturan bisnis dari Eloquent tanpa membuat proyek terlalu rumit?',
        'Apa itu aggregate dan apa aggregate yang tepat untuk transfer?',
        'Bagaimana mendokumentasikan keputusan "kita pakai Clean Architecture hanya di module inti" agar tim berikutnya paham alasannya?',
      ],
    },
    theory: [
      {
        h: 'Dependency rule Clean Architecture',
        body: 'Lingkaran dari dalam ke luar: **Entities** → **Use Cases** → **Interface Adapters** (controller, presenter, repository implementation) → **Frameworks & Drivers** (Laravel, PostgreSQL, Redis). Dependency **hanya boleh mengarah ke dalam**. Use case mendefinisikan interface yang ia butuhkan (`AccountRepository`), dan lapisan luar yang mengimplementasikannya.',
        points: [
          'Manfaat: aturan bisnis bisa diuji tanpa database dan framework, dan bertahan lebih lama dari teknologi apa pun.',
          'Biaya: lebih banyak class dan mapping. Terapkan penuh hanya pada domain inti yang kompleks (transfer, ledger), bukan pada CRUD sederhana.',
        ],
      },
      {
        h: 'Building blocks DDD',
        body: 'DDD memberi kosakata untuk memodelkan domain yang rumit.',
        points: [
          '**Entity**: punya identitas yang tetap walau atributnya berubah (Account #123).',
          '**Value Object**: didefinisikan oleh nilainya, immutable (Money(500000, IDR), AccountNumber). Banyak bug uang hilang dengan Value Object `Money` yang benar.',
          '**Aggregate**: kluster entity/value object yang konsistensinya dijaga bersama melalui satu pintu (**aggregate root**). Satu transaksi database idealnya mengubah satu aggregate.',
          '**Domain Event**: fakta bisnis yang sudah terjadi, ditulis dalam bentuk lampau (`MoneyTransferred`).',
          '**Ubiquitous Language**: istilah yang sama dipakai di percakapan bisnis, dokumen, dan kode.',
        ],
      },
      {
        h: 'Bounded context',
        body: 'Model yang sempurna untuk seluruh perusahaan tidak ada. DDD membagi domain menjadi **bounded context**, masing-masing dengan model dan bahasanya sendiri. Hubungan antar context digambarkan dalam **context map** (customer-supplier, anti-corruption layer, shared kernel). Batas bounded context sering menjadi kandidat batas module, dan kelak, batas service.',
      },
      {
        h: 'Architecture Decision Record (ADR)',
        body: 'ADR adalah dokumen pendek (1 halaman) yang mencatat **satu keputusan arsitektur**: konteks, keputusan, alternatif yang dipertimbangkan, dan konsekuensinya. ADR disimpan di repo (`docs/adr/0001-modular-monolith.md`) dan tidak dihapus walau keputusannya diganti; ADR baru menandai yang lama sebagai *superseded*. Hasilnya: tim berikutnya tahu **kenapa**, bukan hanya **apa**.',
      },
    ],
    diagram: {
      title: 'Clean Architecture: dependency mengarah ke dalam',
      rows: [['🌐 Controller (Laravel)', '🗄️ EloquentAccountRepo', '📨 Queue / Mail'], [['🎬 Use Case\nTransferMoney', 'accent']], [['💎 Entities & Value Objects\nAccount, Money, Transfer', 'good']]],
      edges: [['🌐 Controller (Laravel)', '🎬 Use Case\nTransferMoney', 'memanggil'], ['🗄️ EloquentAccountRepo', '🎬 Use Case\nTransferMoney', 'implements port', 'dashed'], ['📨 Queue / Mail', '🎬 Use Case\nTransferMoney', 'implements port', 'dashed'], ['🎬 Use Case\nTransferMoney', '💎 Entities & Value Objects\nAccount, Money, Transfer']],
      caption: 'Entities tidak tahu Laravel atau PostgreSQL. Use case mendefinisikan port (interface); infrastruktur mengimplementasikannya.',
    },
    experiment: {
      goal: 'Merancang domain Account & Transfer dengan Value Object dan aggregate yang bisa diuji tanpa database, lalu mendokumentasikan keputusannya.',
      steps: [
        'Buat Value Object `Money` (amount integer sen + currency, immutable, operasi add/subtract yang menolak currency berbeda) dengan unit test.',
        'Buat entity `Account` murni PHP (bukan Eloquent) dengan method `debit(Money)` yang menegakkan aturan saldo dan batas transfer.',
        'Buat use case `TransferMoney` yang bergantung pada interface `AccountRepository` dan `EventPublisher`. Uji dengan in-memory repository.',
        'Implementasikan `EloquentAccountRepository` yang memetakan entity ↔ model.',
        'Gambar context map (Account, Transfer, Ledger, Fraud, Notification) dan tulis 2 ADR: "Modular monolith" dan "Clean Architecture hanya untuk module inti".',
      ],
      code: {
        lang: 'php',
        src: `final class Money
{
    private function __construct(public readonly int $cents, public readonly string $currency) {}

    public static function idr(int $rupiah): self { return new self($rupiah * 100, 'IDR'); }

    public function subtract(Money $o): self
    {
        $this->assertSameCurrency($o);
        return new self($this->cents - $o->cents, $this->currency);
    }

    public function isNegative(): bool { return $this->cents < 0; }
    // add(), greaterThan(), assertSameCurrency() ...
}

final class Account   // entity murni, bukan Eloquent
{
    public function debit(Money $amount): void
    {
        $after = $this->balance->subtract($amount);
        if ($after->isNegative()) throw new InsufficientBalance($this->id);
        $this->balance = $after;
        $this->record(new AccountDebited($this->id, $amount));
    }
}`,
      },
      expected: 'Aturan bisnis teruji dalam hitungan milidetik tanpa database, satu sumber kebenaran untuk batas verifikasi, serta ADR yang menjelaskan konteks dan trade-off.',
    },
    pitfalls: [
      'Menerapkan Clean Architecture penuh pada fitur CRUD sederhana sehingga satu field baru butuh mengubah 8 file.',
      'Anemic domain model: entity hanya berisi getter/setter, semua aturan tetap di service.',
      'Aggregate terlalu besar (Account memuat seluruh riwayat transaksi) sehingga lambat dan sering konflik.',
    ],
    quiz: [
      { q: 'Dalam Clean Architecture, arah dependency yang benar adalah…', options: ['Entities bergantung pada database', 'Lapisan luar bergantung pada lapisan dalam', 'Use case bergantung pada controller', 'Semua lapisan saling bergantung'], answer: 1, why: 'Dependency rule: kode sumber hanya boleh bergantung ke arah dalam (ke aturan bisnis).' },
      { q: '`Money(500000, IDR)` paling tepat dimodelkan sebagai…', options: ['Entity', 'Value Object', 'Aggregate root', 'Repository'], answer: 1, why: 'Money tidak punya identitas; dua Money dengan nilai sama adalah setara. Itu ciri Value Object.' },
      { q: 'Kata "akun" berarti hal berbeda bagi tim CS, Akuntansi, dan Fraud. Konsep DDD yang menangani ini adalah…', options: ['Aggregate', 'Bounded context', 'Repository', 'Domain event'], answer: 1, why: 'Setiap bounded context punya model dan bahasa sendiri yang valid di dalam batasnya.' },
      { q: 'Isi minimal sebuah ADR adalah…', options: ['Kode lengkap implementasi', 'Konteks, keputusan, alternatif, dan konsekuensi', 'Daftar anggota tim', 'Diagram database lengkap'], answer: 1, why: 'ADR mencatat alasan dan trade-off sebuah keputusan agar bisa dipahami di kemudian hari.' },
      { q: 'Nama domain event yang baik adalah…', options: ['TransferMoney', 'DoTransfer', 'MoneyTransferred', 'TransferHandler'], answer: 2, why: 'Domain event merepresentasikan fakta yang sudah terjadi, sehingga ditulis dalam bentuk lampau.' },
    ],
  },
]
