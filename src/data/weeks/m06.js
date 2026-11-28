// Bulan 6 — Fraud Prevention & Risk Engineering
export default [
  {
    title: 'Financial Integrity',
    summary: 'Double spending, double-entry bookkeeping, ledger, dan immutable records: cara sistem keuangan memastikan setiap rupiah bisa dipertanggungjawabkan.',
    brief: { case: 'Saldo tidak cocok dengan histori transaksi', theory: 'Double spending, double entry bookkeeping, ledger, immutable records', experiment: 'Buat ledger debit/kredit dan reconciliation', assessment: 'Buktikan balance consistency' },
    analogy: {
      emoji: '📒',
      title: 'Buku kas koperasi yang ditulis pakai pulpen',
      story: [
        'Bendahara koperasi yang baik tidak pernah **menghapus** tulisan di buku kas. Kalau salah catat, ia menulis baris baru: "Koreksi atas baris 47". Bukunya ditulis dengan **pulpen, bukan pensil**. Itulah **immutable ledger**.',
        'Ia juga memakai **pembukuan berpasangan**: setiap uang yang masuk ke satu tempat pasti keluar dari tempat lain. Anggota setor Rp100 ribu? Kas bertambah Rp100 ribu (debit) DAN simpanan anggota bertambah Rp100 ribu (kredit). Jika di akhir bulan total debit ≠ total kredit, pasti ada yang salah. Uang tidak bisa muncul atau hilang tanpa jejak.',
        'Bandingkan dengan sistem yang hanya punya kolom `balance` lalu di-`UPDATE`. Kalau angkanya salah, tidak ada yang bisa menjawab "**kenapa** saldonya segini?"',
      ],
      map: [
        ['Buku kas pakai pulpen', '**Immutable / append-only ledger**'],
        ['Baris koreksi, bukan hapus', '**Reversal entry**'],
        ['Setiap uang punya pasangan', '**Double-entry**: Σ debit = Σ kredit'],
        ['Saldo = jumlah semua baris', '**Balance derived from ledger**'],
        ['Cocokkan buku dengan rekening koran bank', '**Reconciliation**'],
      ],
    },
    case: {
      story: 'Tim finance menemukan selisih Rp37 juta antara total saldo di tabel `accounts` dengan jumlah seluruh transaksi di tabel `transactions`. Sistem hanya menyimpan saldo sebagai kolom yang di-update, dan transaksi dicatat terpisah, kadang dalam transaksi database yang berbeda. Ada juga laporan user yang bisa menarik uang dua kali dengan mengirim dua request penarikan dalam milidetik yang sama (**double spending**).',
      questions: [
        'Apa yang membuat saldo dan histori bisa berbeda?',
        'Bagaimana model ledger double-entry mencegah uang "muncul" atau "hilang"?',
        'Apakah saldo harus dihitung ulang dari ledger setiap kali? Apa trade-off-nya?',
        'Hubungkan double spending di kasus ini dengan materi Minggu 7–8.',
      ],
    },
    theory: [
      {
        h: 'Double-entry bookkeeping',
        body: 'Setiap transaksi keuangan dicatat sebagai **journal entry** yang terdiri dari minimal dua **posting** dengan total debit sama dengan total kredit. Transfer Rp500.000 dari A ke B: posting debit akun A Rp500.000 dan posting kredit akun B Rp500.000. Biaya admin Rp2.500: posting tambahan ke akun pendapatan biaya.\n\nInvariant yang bisa diuji kapan saja: **Σ seluruh posting = 0** (jika debit positif, kredit negatif). Ini jaring pengaman yang sangat kuat.',
      },
      {
        h: 'Ledger yang immutable',
        body: 'Baris ledger **tidak pernah di-UPDATE atau DELETE**. Kesalahan diperbaiki dengan **reversal entry** (pembalik) lalu entry yang benar. Manfaatnya: histori lengkap, audit mudah, dan saldo pada tanggal berapa pun bisa dihitung ulang.',
        points: [
          'Cabut hak UPDATE/DELETE pada tabel ledger untuk user aplikasi di database.',
          'Simpan `idempotency_key` / `external_ref` yang unik agar entry yang sama tidak tercatat dua kali.',
          'Hash chain (setiap baris menyimpan hash baris sebelumnya) membuat perubahan diam-diam bisa terdeteksi.',
        ],
      },
      {
        h: 'Saldo: dihitung atau disimpan?',
        body: 'Menghitung `SUM(postings)` setiap kali selalu benar tapi mahal untuk akun dengan jutaan entry. Pola umum: simpan **saldo materialized** di tabel `accounts` yang di-update **dalam transaksi database yang sama** dengan insert ledger (dengan lock baris akun), lalu verifikasi berkala bahwa saldo = SUM ledger. Ledger tetap sumber kebenaran; saldo adalah cache yang bisa diverifikasi.',
      },
      {
        h: 'Double spending dan rekonsiliasi',
        body: '**Double spending** = uang yang sama dipakai dua kali, biasanya akibat race condition (cek saldo lalu debit tanpa lock) atau retry tanpa idempotency. Pencegahannya: lock baris akun/atomic update, constraint saldo ≥ 0, dan idempotency key yang unik.\n\n**Reconciliation** membandingkan dua sumber yang seharusnya cocok: saldo vs ledger (internal), ledger kita vs laporan bank/payment gateway (eksternal). Perbedaan dicatat sebagai **exception** untuk diinvestigasi, bukan dipaksa cocok.',
      },
    ],
    diagram: {
      title: 'Transfer Rp500.000 + biaya Rp2.500 sebagai journal entry',
      rows: [[['🧾 Journal entry #9812\nTRANSFER, ref: TRF-77', 'accent']], ['Akun A\nDEBIT 502.500', 'Akun B\nKREDIT 500.000', 'Pendapatan biaya\nKREDIT 2.500'], [['⚖️ Σ debit = Σ kredit ✓', 'good']]],
      edges: [['🧾 Journal entry #9812\nTRANSFER, ref: TRF-77', 'Akun A\nDEBIT 502.500'], ['🧾 Journal entry #9812\nTRANSFER, ref: TRF-77', 'Akun B\nKREDIT 500.000'], ['🧾 Journal entry #9812\nTRANSFER, ref: TRF-77', 'Pendapatan biaya\nKREDIT 2.500'], ['Akun A\nDEBIT 502.500', '⚖️ Σ debit = Σ kredit ✓'], ['Akun B\nKREDIT 500.000', '⚖️ Σ debit = Σ kredit ✓'], ['Pendapatan biaya\nKREDIT 2.500', '⚖️ Σ debit = Σ kredit ✓']],
    },
    experiment: {
      goal: 'Membangun ledger double-entry untuk project utama dan membuktikan konsistensinya di bawah beban bersamaan.',
      steps: [
        'Buat tabel `journal_entries(id, type, external_ref UNIQUE, created_at)` dan `postings(id, entry_id, account_id, amount, created_at)` (amount bertanda).',
        'Implementasikan `LedgerService::post(entry, postings[])` yang menolak entry jika Σ amount ≠ 0, dalam satu DB transaction bersama update saldo (dengan lock akun berurutan).',
        'Cabut hak UPDATE/DELETE pada tabel postings untuk user aplikasi.',
        'Jalankan 10.000 transfer acak bersamaan (k6). Lalu jalankan query rekonsiliasi: Σ semua posting = 0 dan saldo setiap akun = SUM posting akun itu.',
        'Simulasikan koreksi transaksi salah dengan reversal entry, dan tunjukkan histori tetap utuh.',
      ],
      code: {
        lang: 'sql',
        src: `-- Invariant 1: seluruh ledger seimbang
SELECT SUM(amount) AS must_be_zero FROM postings;

-- Invariant 2: saldo materialized = jumlah ledger
SELECT a.id, a.balance, COALESCE(SUM(p.amount), 0) AS ledger_balance
FROM accounts a
LEFT JOIN postings p ON p.account_id = a.id
GROUP BY a.id, a.balance
HAVING a.balance <> COALESCE(SUM(p.amount), 0);   -- harus 0 baris

-- Invariant 3: setiap entry seimbang
SELECT entry_id FROM postings GROUP BY entry_id HAVING SUM(amount) <> 0;

-- Ledger tidak boleh diubah
REVOKE UPDATE, DELETE ON postings FROM app_user;`,
      },
      expected: 'Ketiga query invariant mengembalikan nol/0 baris setelah 10.000 transfer bersamaan; percobaan UPDATE ledger ditolak database.',
    },
    pitfalls: [
      'Menyimpan saldo dan transaksi di DB transaction yang berbeda.',
      'Mengoreksi kesalahan dengan UPDATE/DELETE baris transaksi.',
      'Memaksa hasil rekonsiliasi cocok dengan "penyesuaian" tanpa investigasi akar masalah.',
    ],
    quiz: [
      { q: 'Invariant utama double-entry bookkeeping adalah…', options: ['Saldo selalu positif', 'Total debit sama dengan total kredit', 'Setiap akun punya satu transaksi', 'Transaksi tidak boleh lebih dari 1 juta'], answer: 1, why: 'Setiap entry seimbang sehingga uang tidak muncul atau hilang tanpa pasangan.' },
      { q: 'Transaksi tercatat dengan nominal salah. Cara yang benar memperbaikinya di ledger immutable adalah…', options: ['UPDATE nominal', 'DELETE lalu insert ulang', 'Buat reversal entry lalu entry yang benar', 'Ubah saldo secara manual'], answer: 2, why: 'Ledger append-only menjaga jejak lengkap: kesalahan dan koreksinya sama-sama tercatat.' },
      { q: 'User berhasil menarik uang dua kali dengan dua request bersamaan. Ini disebut…', options: ['Reconciliation', 'Double spending', 'Reversal', 'Settlement'], answer: 1, why: 'Uang yang sama digunakan dua kali, biasanya akibat race condition atau retry tanpa idempotency.' },
      { q: 'Jika saldo disimpan di tabel accounts, syarat agar tetap konsisten dengan ledger adalah…', options: ['Di-update oleh cron setiap malam', 'Di-update dalam DB transaction yang sama dengan insert ledger, dan diverifikasi berkala', 'Disimpan di Redis', 'Tidak perlu syarat'], answer: 1, why: 'Atomicity menjaga keduanya berubah bersamaan; verifikasi berkala mendeteksi anomali.' },
      { q: 'Tujuan rekonsiliasi dengan laporan bank adalah…', options: ['Mempercepat transfer', 'Mendeteksi perbedaan antara catatan internal dan pihak eksternal untuk diinvestigasi', 'Menghapus transaksi lama', 'Menghitung pajak'], answer: 1, why: 'Rekonsiliasi menemukan transaksi yang hilang, ganda, atau berbeda nominal di salah satu sisi.' },
    ],
  },
  {
    title: 'Fraud Detection',
    summary: 'Rule-based detection, velocity checking, behavioral analysis, dan anomaly detection: membedakan perilaku normal dari yang mencurigakan, beserta biaya false positive dan false negative.',
    brief: { case: 'Akun melakukan transaksi tidak wajar', theory: 'Rule-based detection, velocity checking, behavioral analysis, anomaly detection', experiment: 'Buat fraud detection rules dari data dummy', assessment: 'Evaluasi false positive dan false negative' },
    analogy: {
      emoji: '🛂',
      title: 'Petugas bea cukai di bandara',
      story: [
        'Petugas bea cukai tidak memeriksa semua koper; itu akan membuat antrean berjam-jam. Ia punya **aturan** ("bawa uang tunai > Rp100 juta wajib lapor"), memperhatikan **kecepatan** ("orang ini sudah 8 kali bolak-balik minggu ini"), dan membaca **perilaku** ("gelisah, tiket dibeli tunai sejam sebelum terbang").',
        'Petugas bisa salah dua arah. Menahan turis jujur (**false positive**) membuat orang kesal dan antrean panjang. Meloloskan penyelundup (**false negative**) membuat negara rugi. Tidak ada petugas yang sempurna; yang ada adalah petugas yang **menyeimbangkan** keduanya sesuai risiko.',
      ],
      map: [
        ['Aturan bea cukai', '**Rule-based detection**'],
        ['8 kali bolak-balik seminggu', '**Velocity check**: jumlah/nominal per jendela waktu'],
        ['Perilaku tidak biasa dari orang itu', '**Behavioral analysis**: dibanding baseline user'],
        ['Pola yang belum pernah terlihat', '**Anomaly detection**'],
        ['Menahan turis jujur', '**False positive**'],
        ['Meloloskan penyelundup', '**False negative**'],
      ],
    },
    case: {
      story: 'Dalam satu malam, 40 akun baru (dibuat dalam 2 hari terakhir) menerima transfer kecil dari akun-akun lama, lalu dalam 10 menit memindahkan semuanya ke 3 rekening bank yang sama. Di saat bersamaan, aturan fraud lama "blokir semua transaksi > Rp5 juta" memblokir ratusan pembayaran sah dari pelanggan bisnis, sehingga CS kewalahan dan merchant komplain.',
      questions: [
        'Pola apa yang terlihat pada 40 akun baru itu? (Petunjuk: money mule.)',
        'Aturan apa yang bisa menangkap pola ini tanpa memblokir pelanggan bisnis?',
        'Bagaimana kamu mengukur apakah aturan baru lebih baik dari aturan lama?',
        'Apa beda security attack, business abuse, dan transaction fraud dalam kasus ini?',
      ],
    },
    theory: [
      {
        h: 'Security attack vs business abuse vs fraud',
        body: '**Security attack** mengeksploitasi celah teknis (SQLi, IDOR). **Business abuse** memakai fitur yang bekerja sesuai desain untuk tujuan yang tidak diinginkan (memanfaatkan promo cashback dengan 500 akun palsu). **Transaction fraud** adalah transaksi oleh atau atas nama pihak yang tidak berhak (akun diambil alih, kartu curian, money mule). Ketiganya butuh pertahanan berbeda: kode aman tidak menghentikan abuse promo.',
      },
      {
        h: 'Teknik deteksi',
        body: 'Mulai dari yang sederhana dan dapat dijelaskan, lalu tingkatkan.',
        points: [
          '**Rule-based**: kondisi eksplisit (`akun < 7 hari AND nominal > 10 jt`). Mudah dijelaskan dan diaudit, tapi kaku dan mudah dipelajari penipu.',
          '**Velocity**: hitungan dalam jendela waktu (jumlah transfer keluar per jam, jumlah penerima baru per hari, jumlah akun per device). Diimplementasikan efisien dengan counter di Redis (sliding window).',
          '**Behavioral**: bandingkan dengan kebiasaan user sendiri (jam aktif, nominal median, lokasi, device). Transaksi Rp20 juta wajar bagi merchant, aneh bagi pelajar.',
          '**Anomaly / ML**: z-score, isolation forest, atau model supervised dari data berlabel. Kuat, tapi butuh data, monitoring, dan penjelasan.',
          '**Graph**: deteksi jaringan akun yang terhubung (penerima sama, device sama) untuk menemukan ring/mule.',
        ],
      },
      {
        h: 'Mengukur kualitas deteksi',
        body: 'Gunakan **confusion matrix**: TP (fraud tertangkap), FP (sah tapi ditandai), FN (fraud lolos), TN. Lalu: **precision** = TP / (TP + FP) — dari yang ditandai, berapa yang benar fraud. **Recall** = TP / (TP + FN) — dari seluruh fraud, berapa yang tertangkap.\n\nKarena fraud sangat jarang (misal 0,1%), **accuracy menyesatkan**: sistem yang tidak pernah menandai apa pun tetap 99,9% akurat. Keputusan akhir harus memperhitungkan **biaya**: kerugian per fraud lolos vs biaya per FP (CS, churn, merchant kesal).',
      },
    ],
    diagram: {
      title: 'Pipeline deteksi fraud',
      rows: [['💸 Transaksi masuk'], ['📏 Rules', '⏱️ Velocity\n(Redis counter)', '🧍 Behavior\nvs baseline user'], [['🎯 Sinyal digabung', 'accent']], [['✅ Lolos', 'good'], ['🔍 Review manual', 'warn'], ['⛔ Tahan', 'bad']]],
      edges: [['💸 Transaksi masuk', '📏 Rules'], ['💸 Transaksi masuk', '⏱️ Velocity\n(Redis counter)'], ['💸 Transaksi masuk', '🧍 Behavior\nvs baseline user'], ['📏 Rules', '🎯 Sinyal digabung'], ['⏱️ Velocity\n(Redis counter)', '🎯 Sinyal digabung'], ['🧍 Behavior\nvs baseline user', '🎯 Sinyal digabung'], ['🎯 Sinyal digabung', '✅ Lolos'], ['🎯 Sinyal digabung', '🔍 Review manual'], ['🎯 Sinyal digabung', '⛔ Tahan']],
    },
    experiment: {
      goal: 'Membuat dataset dummy berlabel, merancang aturan deteksi, dan mengevaluasinya dengan precision/recall.',
      steps: [
        'Generate 100.000 transaksi dummy: 99,5% normal (pola harian, nominal wajar per segmen user) dan 0,5% fraud berlabel (account takeover, money mule, card testing dengan nominal kecil berulang).',
        'Implementasikan 5 aturan: akun baru + nominal besar, velocity transfer keluar per jam, penerima baru > N per hari, nominal > 5× median user, banyak akun per device.',
        'Jalankan aturan pada dataset, hitung TP/FP/FN/TN, precision, recall untuk setiap aturan dan kombinasinya.',
        'Bandingkan dengan aturan lama "blokir > Rp5 juta". Tulis analisis biaya dengan asumsi rata-rata kerugian fraud dan biaya per FP.',
        'Implementasikan velocity counter di Redis (sorted set / INCR + EXPIRE) dan ukur latensinya per transaksi.',
      ],
      code: {
        lang: 'php',
        src: `// Velocity: berapa transfer keluar dalam 60 menit terakhir (sliding window)
public function outgoingLastHour(int $accountId): int
{
    $key = "vel:out:{$accountId}";
    $now = microtime(true);
    Redis::pipeline(function ($p) use ($key, $now) {
        $p->zadd($key, $now, (string) Str::uuid());
        $p->zremrangebyscore($key, 0, $now - 3600);
        $p->expire($key, 3700);
    });
    return Redis::zcard($key);
}

// Evaluasi
$precision = $tp / max(1, $tp + $fp);
$recall    = $tp / max(1, $tp + $fn);`,
      },
      expected: 'Aturan lama: recall rendah dan FP tinggi pada pelanggan bisnis. Kombinasi aturan baru menangkap pola mule dengan FP jauh lebih rendah, dan keputusan dibuktikan dengan angka.',
    },
    pitfalls: [
      'Menilai sistem fraud dengan accuracy.',
      'Satu ambang batas untuk semua segmen user (pelajar dan merchant diperlakukan sama).',
      'Aturan yang tidak pernah ditinjau ulang padahal pola penipu terus berubah.',
    ],
    quiz: [
      { q: 'Precision dalam deteksi fraud berarti…', options: ['Persentase semua fraud yang tertangkap', 'Dari transaksi yang ditandai, persentase yang benar-benar fraud', 'Persentase transaksi normal', 'Kecepatan deteksi'], answer: 1, why: 'Precision = TP / (TP + FP).' },
      { q: 'Kenapa accuracy menyesatkan untuk fraud detection?', options: ['Sulit dihitung', 'Karena fraud sangat jarang, model yang tidak pernah menandai apa pun tetap terlihat sangat akurat', 'Karena membutuhkan ML', 'Karena hanya berlaku di bank'], answer: 1, why: 'Data sangat tidak seimbang; metrik harus fokus pada kelas minoritas (precision/recall).' },
      { q: 'Membuat 500 akun palsu untuk memanen promo cashback termasuk…', options: ['Security attack', 'Business abuse', 'SQL injection', 'Denial of service'], answer: 1, why: 'Fitur bekerja sesuai desain, tapi disalahgunakan untuk keuntungan yang tidak dimaksudkan.' },
      { q: '"Akun ini melakukan 15 transfer keluar dalam 10 menit" adalah contoh…', options: ['Behavioral baseline', 'Velocity check', 'Reconciliation', 'Graph analysis'], answer: 1, why: 'Velocity menghitung frekuensi/nominal dalam jendela waktu.' },
      { q: 'Banyak akun baru menerima dana lalu memindahkannya cepat ke beberapa rekening yang sama. Pola ini paling khas untuk…', options: ['Card testing', 'Money mule network', 'Credential stuffing', 'Promo abuse'], answer: 1, why: 'Akun perantara dipakai untuk mengaburkan jejak uang hasil kejahatan.' },
    ],
  },
  {
    title: 'Risk Scoring',
    summary: 'Risk score, weighted rules, threshold, device fingerprinting, dan IP reputation: mengubah banyak sinyal menjadi satu keputusan allow, challenge, atau block.',
    brief: { case: 'Sistem harus menentukan transaksi mencurigakan', theory: 'Risk score, weighted rules, thresholds, device fingerprinting, IP reputation', experiment: 'Implementasi risk scoring engine', assessment: 'Uji skenario allow/challenge/block' },
    analogy: {
      emoji: '🚦',
      title: 'Satpam kompleks dengan lampu lalu lintas',
      story: [
        'Satpam kompleks perumahan tidak hanya punya dua pilihan "boleh masuk" atau "tolak". Ia menilai beberapa hal: plat nomor dikenal? (device dikenal), datang jam 3 pagi? (waktu tidak biasa), membawa truk besar? (nominal besar), pernah bermasalah? (reputasi IP). Setiap tanda menambah **poin kecurigaan**.',
        'Poin rendah: **lampu hijau**, langsung masuk. Poin sedang: **lampu kuning**, ditanya "mau ke rumah siapa?" lalu satpam menelepon penghuni (**challenge**: OTP, verifikasi). Poin tinggi: **lampu merah**, ditahan (**block**). Dengan begini, penghuni normal tidak terganggu, tapi yang mencurigakan diperiksa lebih ketat.',
      ],
      map: [
        ['Poin kecurigaan', '**Risk score** (0–100)'],
        ['Bobot tiap tanda', '**Weighted rules**'],
        ['Plat nomor dikenal', '**Device fingerprint**'],
        ['Daftar alamat bermasalah', '**IP reputation**'],
        ['Hijau / kuning / merah', '**Allow / challenge / block** threshold'],
        ['Menelepon penghuni', '**Step-up authentication** (OTP, biometrik)'],
      ],
    },
    case: {
      story: 'Product manager mengeluh: aturan fraud memblokir 2% transaksi sah, dan user yang diblokir tidak punya cara membuktikan diri, sehingga mereka pindah ke kompetitor. Di sisi lain, tim risk ingin lebih ketat karena kerugian akibat account takeover naik. Kedua tim meminta "satu sistem" yang bisa menyeimbangkan keduanya dan bisa dijelaskan ke auditor.',
      questions: [
        'Kenapa keputusan biner (allow/block) memaksa trade-off yang buruk?',
        'Sinyal apa saja yang relevan untuk account takeover?',
        'Bagaimana menentukan threshold challenge dan block secara data-driven?',
        'Bagaimana menjelaskan ke auditor kenapa transaksi tertentu diblokir?',
      ],
    },
    theory: [
      {
        h: 'Dari aturan ke skor',
        body: 'Alih-alih setiap aturan langsung memblokir, setiap sinyal menyumbang **poin berbobot**. Skor akhir dibandingkan dengan threshold. Keuntungannya: satu sinyal lemah tidak memblokir, tapi beberapa sinyal lemah bersama-sama bisa. Bobot awal ditentukan dengan intuisi domain, lalu dikalibrasi dengan data historis (precision/recall pada threshold berbeda).',
        points: [
          'Simpan **alasan** (sinyal apa saja dan berapa poinnya) di setiap keputusan: kebutuhan audit dan debugging.',
          'Mulai dengan **shadow mode**: hitung skor dan catat keputusan tanpa menindak, lalu bandingkan dengan hasil nyata.',
        ],
      },
      {
        h: 'Sinyal-sinyal penting',
        body: 'Sinyal terbaik biasanya menggabungkan konteks transaksi, user, dan perangkat.',
        points: [
          '**Device fingerprint**: kombinasi atribut perangkat/aplikasi untuk mengenali device yang sama. Device baru + login dari device baru + ganti nomor HP = sinyal kuat ATO.',
          '**IP reputation**: IP dari datacenter/VPN/Tor, IP yang terkait banyak akun, negara yang tidak biasa.',
          '**Kontekstual**: nominal relatif terhadap kebiasaan, penerima baru, waktu, perubahan data sensitif baru-baru ini (email/HP/PIN).',
          'Perlakukan data perangkat dan lokasi sebagai **data pribadi**: minimalkan, jelaskan di kebijakan privasi, dan batasi retensi.',
        ],
      },
      {
        h: 'Allow / challenge / block',
        body: 'Tiga keputusan memungkinkan keseimbangan: **allow** untuk skor rendah (pengalaman mulus), **challenge** untuk skor menengah (step-up: OTP, biometrik, konfirmasi via aplikasi; user sah bisa lolos, penipu biasanya gagal), **block/hold** untuk skor tinggi (tahan dan kirim ke tim review). Threshold dipilih berdasarkan kurva biaya: berapa fraud yang tertangkap vs berapa user sah yang terganggu di setiap titik.',
      },
    ],
    diagram: {
      title: 'Risk scoring engine',
      rows: [['📱 Device baru +25', '🌐 IP datacenter +20', '💰 5× median +30', '👥 Penerima baru +10'], [['🧮 Risk score = 85', 'accent']], [['🟢 0–39 Allow', 'good'], ['🟡 40–74 Challenge (OTP)', 'warn'], ['🔴 ≥ 75 Block & review', 'bad']]],
      edges: [['📱 Device baru +25', '🧮 Risk score = 85'], ['🌐 IP datacenter +20', '🧮 Risk score = 85'], ['💰 5× median +30', '🧮 Risk score = 85'], ['👥 Penerima baru +10', '🧮 Risk score = 85'], ['🧮 Risk score = 85', '🔴 ≥ 75 Block & review', 'keputusan']],
    },
    experiment: {
      goal: 'Membangun risk scoring engine yang dapat dijelaskan, terkalibrasi dengan data dummy, dan teruji untuk skenario allow/challenge/block.',
      steps: [
        'Desain interface `Signal { name(); evaluate(Context): ?int }` dan implementasikan 6 sinyal (device baru, IP reputation dari daftar dummy, nominal relatif, penerima baru, perubahan data sensitif < 24 jam, velocity).',
        'Engine menjumlahkan poin, menentukan keputusan berdasarkan threshold di konfigurasi, dan menyimpan `risk_assessments` (skor, keputusan, alasan JSON).',
        'Jalankan atas dataset Minggu 22. Buat tabel precision/recall untuk threshold 40, 50, 60, 75, 90.',
        'Tulis 12 skenario test (4 allow, 4 challenge, 4 block) dalam bentuk feature test, termasuk kasus batas.',
        'Tambahkan mode shadow lewat feature flag dan dashboard sederhana distribusi skor.',
      ],
      code: {
        lang: 'php',
        src: `final class RiskEngine
{
    /** @param Signal[] $signals */
    public function __construct(private array $signals, private array $thresholds) {}

    public function assess(TxContext $ctx): RiskDecision
    {
        $reasons = [];
        foreach ($this->signals as $s) {
            if (($points = $s->evaluate($ctx)) !== null) $reasons[$s->name()] = $points;
        }
        $score = min(100, array_sum($reasons));
        $decision = match (true) {
            $score >= $this->thresholds['block']     => Decision::Block,
            $score >= $this->thresholds['challenge'] => Decision::Challenge,
            default                                   => Decision::Allow,
        };
        return new RiskDecision($score, $decision, $reasons); // disimpan untuk audit
    }
}`,
      },
      expected: 'Keputusan bertingkat dengan alasan yang tercatat, threshold yang dipilih berdasarkan data, dan pengurangan blokir terhadap user sah dibanding aturan biner.',
    },
    pitfalls: [
      'Skor tanpa alasan tercatat: tidak bisa diaudit dan tidak bisa di-debug.',
      'Langsung menerapkan aturan baru ke produksi tanpa shadow mode.',
      'Mengumpulkan data perangkat sebanyak mungkin tanpa memperhatikan privasi dan regulasi data pribadi.',
    ],
    quiz: [
      { q: 'Keuntungan utama keputusan tiga tingkat (allow/challenge/block) dibanding biner adalah…', options: ['Lebih cepat dihitung', 'User sah dengan skor sedang bisa membuktikan diri, sehingga FP tidak langsung berarti blokir', 'Tidak perlu threshold', 'Tidak perlu data'], answer: 1, why: 'Challenge memberi jalan tengah: penipu tersaring, user sah tetap bisa bertransaksi.' },
      { q: 'Shadow mode berarti…', options: ['Engine dimatikan', 'Skor dihitung dan dicatat tanpa menindak, untuk dibandingkan dengan hasil nyata', 'Hanya admin yang bisa melihat skor', 'Engine berjalan di malam hari'], answer: 1, why: 'Shadow mode memvalidasi aturan baru tanpa risiko mengganggu user.' },
      { q: 'Kombinasi sinyal yang paling khas untuk account takeover adalah…', options: ['Transaksi kecil rutin dari device lama', 'Login dari device baru + perubahan nomor HP + transfer besar ke penerima baru', 'Top-up saldo setiap gajian', 'Cek saldo berulang'], answer: 1, why: 'Penyerang biasanya memakai perangkat baru, mengamankan akun (ubah kontak), lalu menguras dana.' },
      { q: 'Mengapa alasan (reasons) setiap skor harus disimpan?', options: ['Untuk mempercepat query', 'Untuk audit, investigasi, dan menjelaskan keputusan ke user/regulator', 'Agar skor bisa diubah', 'Tidak perlu disimpan'], answer: 1, why: 'Keputusan risiko berdampak pada user; harus bisa dipertanggungjawabkan.' },
      { q: 'Threshold block sebaiknya ditentukan dengan…', options: ['Angka bulat yang mudah diingat', 'Kurva precision/recall dan biaya FP vs FN dari data historis', 'Meniru kompetitor', 'Dipilih acak lalu tidak diubah'], answer: 1, why: 'Threshold yang baik menyeimbangkan kerugian fraud dan biaya mengganggu user sah.' },
    ],
  },
  {
    title: 'Audit & Transaction Integrity',
    summary: 'Audit trail, event history, non-repudiation, reconciliation, dan segregation of duties: memastikan setiap perubahan bisa dilacak siapa, kapan, apa, dan kenapa.',
    brief: { case: 'User memanipulasi transaksi atau menghapus histori', theory: 'Audit trail, event history, non-repudiation, reconciliation, segregation of duties', experiment: 'Implementasi audit log dan rekonsiliasi transaksi', assessment: 'Buat fraud investigation report' },
    analogy: {
      emoji: '📹',
      title: 'CCTV, buku tamu, dan dua kunci brankas',
      story: [
        'Di ruang brankas bank, ada **CCTV** yang merekam semua orang yang masuk, dan rekamannya disimpan di tempat yang **tidak bisa dihapus** oleh petugas brankas sendiri. Ada **buku tamu** yang ditandatangani: siapa, jam berapa, untuk apa. Dan brankas besar butuh **dua kunci** yang dipegang dua orang berbeda.',
        'Kenapa dua kunci? Karena satu orang yang jujur pun bisa tergoda, ditekan, atau salah. Dengan **segregation of duties**, orang yang membuat permintaan bukan orang yang menyetujuinya. Dan karena ada rekaman yang tidak bisa diubah, tidak ada yang bisa berkata "bukan saya" (**non-repudiation**).',
      ],
      map: [
        ['Rekaman CCTV yang tidak bisa dihapus', '**Append-only / tamper-evident audit log**'],
        ['Buku tamu', '**Audit trail**: who, what, when, where, why'],
        ['Tanda tangan di buku tamu', '**Non-repudiation**'],
        ['Dua kunci, dua orang', '**Segregation of duties / maker-checker**'],
        ['Mencocokkan isi brankas dengan catatan', '**Reconciliation**'],
      ],
    },
    case: {
      story: 'Audit internal menemukan seorang admin operasional menaikkan limit transfer 12 akun, lalu akun-akun itu melakukan transfer besar dan limitnya dikembalikan lagi. Log aplikasi hanya berisi "limit updated" tanpa nilai lama/baru, dan admin yang sama punya akses ke database sehingga sebagian log bisa saja sudah dihapus. Tidak ada proses persetujuan untuk perubahan limit.',
      questions: [
        'Informasi apa yang seharusnya ada di setiap catatan audit?',
        'Bagaimana membuat log yang tidak bisa diubah diam-diam bahkan oleh admin?',
        'Kontrol proses apa yang akan mencegah kejadian ini sejak awal?',
        'Bagaimana kamu menyusun laporan investigasi dari data yang tersedia?',
      ],
    },
    theory: [
      {
        h: 'Audit trail yang berguna',
        body: 'Setiap aksi penting (perubahan limit, data sensitif, role, approval, transaksi manual) dicatat dengan: **siapa** (actor id, role, session/device), **apa** (aksi, resource, nilai lama → nilai baru), **kapan** (timestamp UTC dari server), **dari mana** (IP, user agent, request/trace id), **kenapa** (alasan/ticket ref), dan **hasil** (sukses/gagal).',
        points: [
          'Audit log ≠ application log. Audit log punya retensi panjang, skema terstruktur, dan akses dibatasi.',
          'Jangan menulis data rahasia (password, PIN, nomor kartu lengkap) ke audit log.',
          'Catat juga **percobaan yang gagal** (ditolak authorization): sering menjadi tanda awal penyalahgunaan.',
        ],
      },
      {
        h: 'Tamper-evident: membuat perubahan terdeteksi',
        body: 'Audit log harus **append-only** dan terpisah dari hak akses orang yang diaudit. Teknik: tabel dengan REVOKE UPDATE/DELETE, kirim ke storage terpisah (WORM / object lock), dan **hash chain**: setiap baris menyimpan `hash = SHA256(prev_hash + isi_baris)`. Mengubah satu baris di tengah akan memutus rantai sehingga terdeteksi saat verifikasi. Inilah dasar **non-repudiation**: bukti yang kuat bahwa aksi dilakukan oleh aktor tertentu.',
      },
      {
        h: 'Segregation of duties dan maker-checker',
        body: 'Tidak ada satu orang yang bisa menyelesaikan proses berisiko sendirian. **Maker** mengajukan perubahan (naikkan limit), **checker** yang berbeda menyetujui. Sistem menegakkan aturan: maker ≠ checker, dan peran admin aplikasi dipisahkan dari akses database produksi (akses DB lewat break-glass yang tercatat).',
      },
      {
        h: 'Investigasi fraud',
        body: 'Laporan investigasi yang baik berisi: ringkasan, kronologi (timeline berbasis audit log & ledger), pihak dan akun terkait, nilai kerugian, bukti (query + hasil), akar masalah (teknis dan proses), dan rekomendasi kontrol. Fakta dipisahkan dari dugaan.',
      },
    ],
    diagram: {
      title: 'Hash chain pada audit log',
      rows: [['#101\nprev: a1f…\nhash: 7c2…', '#102\nprev: 7c2…\nhash: e90…', '#103\nprev: e90…\nhash: 41b…'], [['✏️ Baris #102 diubah diam-diam', 'bad']], [['🔍 Verifikasi: hash #103 tidak cocok → terdeteksi', 'warn']]],
      edges: [['#101\nprev: a1f…\nhash: 7c2…', '#102\nprev: 7c2…\nhash: e90…'], ['#102\nprev: 7c2…\nhash: e90…', '#103\nprev: e90…\nhash: 41b…'], ['✏️ Baris #102 diubah diam-diam', '🔍 Verifikasi: hash #103 tidak cocok → terdeteksi']],
    },
    experiment: {
      goal: 'Membangun audit log tamper-evident, maker-checker untuk perubahan limit, rekonsiliasi transaksi, dan menulis laporan investigasi dari skenario simulasi.',
      steps: [
        'Buat tabel `audit_logs` (actor, action, resource, before, after, reason, ip, trace_id, prev_hash, hash) dan REVOKE UPDATE/DELETE untuk user aplikasi.',
        'Implementasikan `AuditLogger` yang menghitung hash chain (dengan lock agar urutan konsisten) dan command `audit:verify`.',
        'Implementasikan maker-checker untuk perubahan limit: request → approval oleh user lain → baru diterapkan.',
        'Buat job rekonsiliasi harian: ledger internal vs file settlement dummy dari "bank"; hasilkan daftar exception (missing, duplicate, amount mismatch).',
        'Simulasikan skenario kasus minggu ini dengan data dummy, lalu tulis fraud investigation report berdasarkan audit log dan ledger.',
      ],
      code: {
        lang: 'php',
        src: `public function record(string $action, Model $resource, array $before, array $after, ?string $reason = null): void
{
    DB::transaction(function () use (...) {
        $prev = DB::table('audit_logs')->lockForUpdate()->latest('id')->value('hash') ?? str_repeat('0', 64);
        $row = [
            'actor_id'  => auth()->id(),
            'action'    => $action,
            'resource'  => $resource::class . ':' . $resource->getKey(),
            'before'    => json_encode($before),
            'after'     => json_encode($after),
            'reason'    => $reason,
            'ip'        => request()->ip(),
            'trace_id'  => request()->header('X-Request-Id'),
            'created_at'=> now('UTC')->toIso8601String(),
            'prev_hash' => $prev,
        ];
        $row['hash'] = hash('sha256', $prev . json_encode($row));
        DB::table('audit_logs')->insert($row);
    });
}`,
      },
      expected: 'Setiap perubahan limit membutuhkan dua orang, audit log yang diubah langsung terdeteksi oleh `audit:verify`, dan rekonsiliasi menghasilkan daftar exception yang jelas.',
    },
    pitfalls: [
      'Audit log disimpan di database yang sama dan bisa dihapus oleh orang yang diaudit.',
      'Mencatat "updated" tanpa nilai sebelum/sesudah dan alasan.',
      'Maker-checker yang bisa dilewati karena user yang sama punya dua role.',
    ],
    quiz: [
      { q: 'Elemen yang **wajib** ada pada catatan audit perubahan limit adalah…', options: ['Hanya timestamp', 'Siapa, apa (nilai lama → baru), kapan, dari mana, kenapa, dan hasil', 'Password admin', 'Isi seluruh tabel'], answer: 1, why: 'Tanpa nilai sebelum/sesudah dan identitas aktor, catatan tidak bisa dipakai untuk investigasi.' },
      { q: 'Hash chain pada audit log berguna untuk…', options: ['Mengompres log', 'Mendeteksi perubahan atau penghapusan baris di tengah rantai', 'Mengenkripsi log', 'Mempercepat query'], answer: 1, why: 'Setiap baris bergantung pada hash sebelumnya, sehingga manipulasi memutus rantai.' },
      { q: 'Maker-checker adalah penerapan dari…', options: ['Least privilege', 'Segregation of duties', 'Defense in depth', 'Caching'], answer: 1, why: 'Proses berisiko dipisah ke dua orang yang berbeda.' },
      { q: 'Non-repudiation berarti…', options: ['Data dienkripsi', 'Pelaku tidak dapat menyangkal telah melakukan aksi karena ada bukti yang kuat', 'Sistem tidak pernah down', 'Log dihapus otomatis'], answer: 1, why: 'Bukti yang terikat pada identitas dan tidak bisa diubah mencegah penyangkalan.' },
      { q: 'Dalam laporan investigasi, praktik yang benar adalah…', options: ['Langsung menyimpulkan pelaku', 'Memisahkan fakta (dengan bukti) dari dugaan, dan menyusun kronologi', 'Hanya melampirkan screenshot', 'Menghapus data yang tidak relevan dari database'], answer: 1, why: 'Laporan harus bisa diverifikasi dan dipertanggungjawabkan.' },
    ],
  },
]
