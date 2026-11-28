// Bulan 2 — Database Engineering & Transaction Management
export default [
  {
    title: 'Database Internals',
    summary: 'Storage engine, page, B-Tree index, query planner, dan buffer pool: bagaimana PostgreSQL sebenarnya menyimpan dan menemukan datamu.',
    brief: { case: 'Query aplikasi semakin lambat', theory: 'Storage engine, B-Tree, index, query planner, buffer pool', experiment: 'Bandingkan sequential scan dan index scan di PostgreSQL', assessment: 'Analisis execution plan' },
    analogy: {
      emoji: '📖',
      title: 'Buku tebal, daftar isi, dan meja baca',
      story: [
        'Tabel database itu seperti **buku tebal** yang dibagi menjadi halaman-halaman berukuran sama (di PostgreSQL, 1 page = 8 KB). Setiap halaman berisi beberapa baris data.',
        'Kalau kamu mencari "transaksi milik akun 4821" tanpa bantuan apa pun, kamu harus **membalik semua halaman**: itu **sequential scan**. Kalau buku punya **indeks di belakang** yang terurut ("akun 4821 → halaman 9.312"), kamu cukup lihat indeks lalu loncat: itu **index scan** dengan B-Tree.',
        'Membuka buku dari rak (disk) itu lambat, jadi halaman yang sering dibaca kamu taruh di **meja baca** (buffer pool di RAM). Selama halamannya masih di meja, membaca sangat cepat.',
        'Dan sebelum mulai membaca, ada **pustakawan cerdas** (query planner) yang memperkirakan: "lebih cepat lewat indeks atau baca semua halaman saja?" Keputusannya bergantung pada statistik yang ia ketahui tentang isi buku.',
      ],
      map: [
        ['Halaman buku', '**Page / block** (8 KB di PostgreSQL)'],
        ['Membalik semua halaman', '**Sequential scan**'],
        ['Indeks di belakang buku', '**B-Tree index**'],
        ['Meja baca', '**Buffer pool / shared_buffers** di RAM'],
        ['Pustakawan yang merencanakan', '**Query planner/optimizer**'],
        ['Catatan statistik pustakawan', '`ANALYZE` / pg_statistic'],
      ],
    },
    case: {
      story: 'Halaman "Riwayat Transaksi" dulu tampil dalam 50 ms. Sekarang tabel `transactions` berisi 30 juta baris dan halaman itu butuh 6 detik. Query-nya: `SELECT * FROM transactions WHERE account_id = $1 ORDER BY created_at DESC LIMIT 20`. Ada index di `created_at`, tapi tidak ada di `account_id`. Tim lalu menambahkan index di setiap kolom "biar aman", dan sekarang **insert transaksi menjadi lambat**.',
      questions: [
        'Bagaimana database menjalankan query ini tanpa index di `account_id`?',
        'Index apa yang paling tepat untuk query tersebut, dan kenapa urutan kolomnya penting?',
        'Kenapa menambah banyak index membuat INSERT lambat?',
        'Bagaimana kamu **membuktikan** index dipakai atau tidak?',
      ],
    },
    theory: [
      {
        h: 'Dari baris ke disk: page, heap, dan buffer pool',
        body: 'PostgreSQL menyimpan baris tabel di file **heap** yang dibagi menjadi page 8 KB. Database tidak membaca baris satuan dari disk; ia selalu membaca **satu page utuh** ke **shared buffers** (buffer pool di RAM). Jika page yang dibutuhkan sudah ada di buffer, itu **buffer hit** dan sangat cepat; jika tidak, harus baca dari disk.\n\nItulah kenapa jumlah page yang disentuh (bukan jumlah baris) adalah ukuran biaya query yang sebenarnya.',
      },
      {
        h: 'B-Tree: indeks yang selalu terurut dan seimbang',
        body: 'B-Tree adalah pohon dengan banyak cabang per node (ratusan). Root menunjuk ke rentang nilai, turun ke node internal, sampai ke **leaf** yang berisi nilai kunci + pointer ke baris di heap. Karena cabangnya lebar, tabel 1 miliar baris hanya butuh tinggi pohon ±4 level: 4 page dibaca untuk menemukan satu baris.',
        points: [
          'B-Tree mendukung `=`, `<`, `>`, `BETWEEN`, `ORDER BY`, dan prefix `LIKE abc%`.',
          '**Composite index** `(account_id, created_at)` diurutkan berdasarkan kolom pertama dulu, lalu kedua. Sangat cocok untuk `WHERE account_id = ? ORDER BY created_at`. Index `(created_at, account_id)` tidak sebaik itu untuk query ini.',
          '**Covering index** (`INCLUDE`) bisa menjawab query hanya dari index tanpa membuka heap (**index-only scan**).',
          'Setiap index harus **ikut di-update** setiap INSERT/UPDATE/DELETE: lebih banyak index = penulisan lebih lambat + storage lebih besar.',
        ],
      },
      {
        h: 'Query planner dan EXPLAIN',
        body: 'Planner membuat beberapa kemungkinan rencana (seq scan, index scan, bitmap scan; nested loop, hash join, merge join), memperkirakan biayanya dengan **statistik** tabel, lalu memilih yang termurah. Kalau statistik usang, planner bisa salah pilih.\n\n`EXPLAIN` menunjukkan rencana; `EXPLAIN (ANALYZE, BUFFERS)` benar-benar menjalankan query dan menunjukkan waktu nyata, baris nyata vs perkiraan, dan berapa page yang dibaca dari buffer vs disk.',
        points: [
          'Seq scan **tidak selalu buruk**: jika query mengambil sebagian besar baris, membaca berurutan lebih murah daripada loncat-loncat lewat index.',
          'Perhatikan perbedaan `rows=` (perkiraan) dan `actual rows=`. Selisih besar = statistik buruk.',
        ],
      },
      {
        h: 'Write-Ahead Log (WAL)',
        body: 'Sebelum mengubah page data, PostgreSQL menulis catatan perubahan ke **WAL** secara berurutan (append-only, cepat). Jika server mati mendadak, database memutar ulang WAL saat start untuk memulihkan perubahan yang sudah commit. WAL juga menjadi dasar replikasi (Minggu 26) dan point-in-time recovery (Minggu 35).',
      },
    ],
    diagram: {
      title: 'Bagaimana query menemukan data',
      rows: [['🧾 SQL query'], [['🧠 Query planner\nstatistik → pilih rencana', 'accent']], ['🌳 Index scan\nB-Tree → pointer', '📜 Sequential scan\nbaca semua page'], [['⚡ Buffer pool (RAM)', 'good'], '💾 Disk (heap file)']],
      edges: [['🧾 SQL query', '🧠 Query planner\nstatistik → pilih rencana'], ['🧠 Query planner\nstatistik → pilih rencana', '🌳 Index scan\nB-Tree → pointer', 'selektif'], ['🧠 Query planner\nstatistik → pilih rencana', '📜 Sequential scan\nbaca semua page', 'banyak baris'], ['🌳 Index scan\nB-Tree → pointer', '⚡ Buffer pool (RAM)'], ['📜 Sequential scan\nbaca semua page', '⚡ Buffer pool (RAM)'], ['⚡ Buffer pool (RAM)', '💾 Disk (heap file)', 'miss → baca page']],
    },
    experiment: {
      goal: 'Melihat dengan mata sendiri perbedaan sequential scan dan index scan, serta biaya index terhadap penulisan.',
      steps: [
        'Jalankan PostgreSQL via Docker, buat tabel `transactions` dan isi 5 juta baris dengan `generate_series` (lihat kode).',
        'Jalankan `EXPLAIN (ANALYZE, BUFFERS)` untuk query riwayat transaksi. Catat waktu dan jumlah buffer.',
        'Buat index `(account_id, created_at DESC)`, jalankan `ANALYZE`, ulangi EXPLAIN. Bandingkan.',
        'Coba query dengan filter yang mengambil 60% baris. Apakah planner tetap memakai index? Jelaskan.',
        'Ukur waktu insert 100.000 baris dengan 1 index vs 6 index.',
      ],
      code: {
        lang: 'sql',
        src: `CREATE TABLE transactions (
  id          bigserial PRIMARY KEY,
  account_id  int NOT NULL,
  amount      numeric(18,2) NOT NULL,
  created_at  timestamptz NOT NULL
);

INSERT INTO transactions (account_id, amount, created_at)
SELECT (random() * 100000)::int, (random() * 1000000)::numeric(18,2),
       now() - (random() * interval '365 days')
FROM generate_series(1, 5000000);

EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM transactions
WHERE account_id = 4821 ORDER BY created_at DESC LIMIT 20;

CREATE INDEX idx_tx_account_created ON transactions (account_id, created_at DESC);
ANALYZE transactions;`,
      },
      expected: 'Sebelum index: Parallel Seq Scan, ratusan ms sampai detik, puluhan ribu buffer. Sesudah index: Index Scan, < 1 ms, hanya beberapa buffer. Insert dengan 6 index terasa jelas lebih lambat.',
    },
    pitfalls: [
      'Menambahkan index di semua kolom "biar aman". Setiap index memperlambat penulisan dan memakan storage.',
      'Fungsi pada kolom mematikan index: `WHERE DATE(created_at) = ...` atau `WHERE LOWER(email) = ...` (gunakan range atau expression index).',
      'Membaca `EXPLAIN` tanpa `ANALYZE`: itu hanya perkiraan, bukan kenyataan.',
    ],
    quiz: [
      { q: 'Query: `WHERE account_id = ? ORDER BY created_at DESC LIMIT 20`. Index paling tepat adalah…', options: ['(created_at)', '(account_id, created_at DESC)', '(created_at, account_id)', 'Index terpisah di account_id dan created_at'], answer: 1, why: 'Composite index dengan kolom equality di depan dan kolom urutan di belakang memungkinkan database langsung mengambil 20 baris teratas tanpa sorting.' },
      { q: 'Kenapa menambah banyak index memperlambat INSERT?', options: ['Index mengunci seluruh tabel', 'Setiap index adalah struktur terpisah yang harus ikut di-update untuk setiap baris baru', 'Index menghapus cache', 'INSERT harus menunggu VACUUM'], answer: 1, why: 'Satu INSERT ke tabel dengan 6 index berarti 7 struktur ditulis, plus WAL untuk masing-masing.' },
      { q: 'Planner memilih Seq Scan padahal ada index. Penjelasan yang **mungkin benar** adalah…', options: ['Index rusak', 'Query mengambil sebagian besar baris sehingga membaca berurutan lebih murah', 'PostgreSQL tidak mendukung index pada integer', 'Seq scan selalu lebih cepat'], answer: 1, why: 'Jika selektivitas rendah (banyak baris cocok), loncat-loncat lewat index lebih mahal daripada membaca semua page berurutan.' },
      { q: 'Apa fungsi buffer pool (shared_buffers)?', options: ['Menyimpan password user', 'Menyimpan page data yang sering diakses di RAM agar tidak perlu baca disk', 'Mengirim data ke replica', 'Menyimpan query yang sering dipakai'], answer: 1, why: 'Buffer pool adalah cache page di memori; buffer hit jauh lebih cepat daripada membaca disk.' },
      { q: '`WHERE DATE(created_at) = \'2026-01-10\'` tidak memakai index di created_at. Perbaikan terbaik?', options: ['Hapus index', 'Ubah menjadi range: `created_at >= \'2026-01-10\' AND created_at < \'2026-01-11\'`', 'Tambah index di kolom amount', 'Gunakan SELECT DISTINCT'], answer: 1, why: 'Fungsi pada kolom membuat nilai index tidak bisa dipakai langsung. Kondisi range pada kolom asli bisa memakai B-Tree.' },
    ],
  },
  {
    title: 'ACID & Transaction',
    summary: 'Atomicity, Consistency, Isolation, Durability: janji database agar transfer uang tidak pernah berhasil setengah.',
    brief: { case: 'Transfer berhasil hanya pada satu sisi', theory: 'Atomicity, consistency, isolation, durability, commit, rollback', experiment: 'Implementasi transfer dengan database transaction', assessment: 'Buktikan konsistensi saldo' },
    analogy: {
      emoji: '🏧',
      title: 'Tukar barang di depan notaris',
      story: [
        'Andi menjual motor ke Budi. Transaksinya baru sah jika **dua hal terjadi bersamaan**: uang pindah ke Andi DAN BPKB pindah ke Budi. Kalau hanya uang yang pindah, Budi rugi. Kalau hanya BPKB, Andi rugi. Karena itu mereka bertransaksi **di depan notaris**: semua terjadi, atau tidak ada yang terjadi.',
        '**Atomicity**: notaris menjamin semua-atau-tidak-sama-sekali. **Consistency**: aturan tetap terjaga (uang tidak muncul dari udara, saldo tidak negatif). **Isolation**: transaksi Andi–Budi tidak terganggu orang lain yang sedang bertransaksi di meja sebelah. **Durability**: setelah akta ditandatangani dan dicap, dokumen tersimpan di arsip; kebakaran kantor besok tidak membatalkannya.',
      ],
      map: [
        ['Notaris', '**Database transaction** (`BEGIN … COMMIT`)'],
        ['Semua atau tidak sama sekali', '**Atomicity**: COMMIT atau ROLLBACK'],
        ['Aturan jual-beli yang sah', '**Consistency**: constraint, saldo ≥ 0, total uang tetap'],
        ['Meja terpisah dari pembeli lain', '**Isolation**: transaksi tidak saling mengintip setengah jadi'],
        ['Akta di arsip tahan api', '**Durability**: WAL + fsync, aman walau server mati'],
      ],
    },
    case: {
      story: 'Laporan customer service: user A transfer Rp500.000 ke user B. Saldo A berkurang, tapi saldo B **tidak bertambah**. Di log terlihat server PHP terkena timeout tepat di antara dua query: `UPDATE accounts SET balance = balance - 500000 WHERE id = A` sudah jalan, `UPDATE ... WHERE id = B` tidak sempat dieksekusi. Kodenya tidak memakai database transaction.',
      questions: [
        'Ke mana "hilangnya" Rp500.000 tersebut?',
        'Apa yang berbeda jika dua query dibungkus `BEGIN ... COMMIT`?',
        'Apa yang harus terjadi jika di tengah transaksi ada exception di kode PHP?',
        'Bagaimana kamu bisa **membuktikan** bahwa total uang di sistem selalu konsisten?',
      ],
    },
    theory: [
      {
        h: 'Atomicity: semua atau tidak sama sekali',
        body: 'Semua perintah antara `BEGIN` dan `COMMIT` diperlakukan sebagai satu unit. Jika ada yang gagal, atau koneksi putus sebelum COMMIT, database melakukan **ROLLBACK** dan seluruh perubahan dibatalkan seolah tak pernah terjadi. Di PostgreSQL ini dimungkinkan karena perubahan belum terlihat oleh siapa pun sebelum commit (MVCC) dan dicatat di WAL.',
        points: [
          'Di Laravel: `DB::transaction(function () { ... })` otomatis commit jika closure selesai dan rollback jika ada exception.',
          'Di Go: `tx, _ := db.BeginTx(ctx, nil)`, selalu `defer tx.Rollback()` lalu `tx.Commit()` di akhir.',
        ],
      },
      {
        h: 'Consistency: aturan yang tidak boleh dilanggar',
        body: 'Consistency berarti setiap transaksi membawa database dari satu keadaan valid ke keadaan valid lain. Sebagian dijaga database (**constraint**: `NOT NULL`, `UNIQUE`, `FOREIGN KEY`, `CHECK (balance >= 0)`), sebagian lagi oleh **logika aplikasi** (total debit = total kredit).\n\nPrinsip penting: aturan bisnis yang kritis sebaiknya juga dijaga di level database sebagai **jaring pengaman terakhir**, karena kode aplikasi bisa punya bug atau dilewati.',
      },
      {
        h: 'Isolation: tidak saling melihat pekerjaan setengah jadi',
        body: 'Isolation menentukan seberapa jauh transaksi yang berjalan bersamaan bisa saling mempengaruhi. Isolasi sempurna (**Serializable**) mahal, sehingga database menawarkan level yang lebih longgar. Detailnya akan dibedah di Minggu 7.',
      },
      {
        h: 'Durability: COMMIT berarti tersimpan',
        body: 'Setelah database menjawab `COMMIT` sukses, data dijamin selamat meskipun server mati satu milidetik kemudian. PostgreSQL mencapainya dengan menulis WAL ke disk (**fsync**) sebelum melaporkan commit sukses.\n\nDurability di satu server tidak melindungi dari disk rusak: untuk itu dibutuhkan replikasi dan backup (Minggu 35).',
      },
      {
        h: 'Transaksi pendek, jangan ada network call di dalamnya',
        body: 'Transaksi yang lama memegang lock dan koneksi lebih lama, memperbesar kontensi dan risiko deadlock. **Jangan** memanggil API pihak ketiga (payment gateway, email) di dalam transaksi database: jika API lambat 30 detik, baris yang terkunci ikut tertahan 30 detik, dan rollback database tidak bisa membatalkan email yang sudah terkirim.',
      },
    ],
    diagram: {
      title: 'Transfer dengan transaction',
      rows: [['BEGIN'], ['UPDATE saldo A − 500rb', 'UPDATE saldo B + 500rb', 'INSERT ledger'], [['✅ COMMIT\nsemua tersimpan', 'good'], ['↩️ ROLLBACK\ntidak ada yang berubah', 'bad']]],
      edges: [['BEGIN', 'UPDATE saldo A − 500rb'], ['UPDATE saldo A − 500rb', 'UPDATE saldo B + 500rb'], ['UPDATE saldo B + 500rb', 'INSERT ledger'], ['INSERT ledger', '✅ COMMIT\nsemua tersimpan', 'semua sukses'], ['UPDATE saldo B + 500rb', '↩️ ROLLBACK\ntidak ada yang berubah', 'error/crash', 'dashed']],
    },
    experiment: {
      goal: 'Mereproduksi transfer setengah jalan, lalu membuktikan bahwa transaction mencegahnya.',
      steps: [
        'Buat tabel `accounts(id, balance numeric CHECK (balance >= 0))` dengan 100 akun, saldo awal masing-masing 1.000.000.',
        'Implementasi transfer TANPA transaction. Sisipkan `throw new Exception()` atau `exit` di antara dua UPDATE secara acak (10% peluang).',
        'Jalankan 1.000 transfer acak. Hitung `SELECT SUM(balance) FROM accounts` sebelum dan sesudah.',
        'Ulangi dengan `DB::transaction()`. Bandingkan total uang.',
        'Bonus: matikan container PostgreSQL di tengah transaksi (`docker kill`) dan periksa hasilnya setelah restart.',
      ],
      code: {
        lang: 'php',
        src: `public function transfer(int $from, int $to, string $amount): void
{
    DB::transaction(function () use ($from, $to, $amount) {
        $affected = DB::update(
            'UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?',
            [$amount, $from, $amount]
        );
        if ($affected === 0) {
            throw new InsufficientBalance();   // → otomatis ROLLBACK
        }

        // if (random_int(1, 10) === 1) throw new RuntimeException('crash!');

        DB::update('UPDATE accounts SET balance = balance + ? WHERE id = ?', [$amount, $to]);
    });
}`,
      },
      expected: 'Tanpa transaction: total uang berkurang setiap kali crash terjadi. Dengan transaction: total uang selalu tepat 100.000.000, berapa pun crash yang disimulasikan.',
    },
    pitfalls: [
      'Menangkap exception di dalam closure `DB::transaction` lalu tidak melemparnya kembali: transaksi justru di-COMMIT.',
      'Memanggil payment gateway atau mengirim email di dalam transaksi database.',
      'Memakai `float`/`double` untuk uang. Gunakan `numeric/decimal` atau integer dalam satuan terkecil (sen).',
    ],
    quiz: [
      { q: 'Saldo A berkurang tapi saldo B tidak bertambah. Properti ACID mana yang dilanggar?', options: ['Durability', 'Atomicity', 'Isolation', 'Tidak ada'], answer: 1, why: 'Atomicity menjamin semua perubahan dalam satu unit terjadi semua atau tidak sama sekali.' },
      { q: 'Apa yang terjadi pada perubahan dalam transaksi jika koneksi database putus sebelum COMMIT?', options: ['Disimpan sebagian', 'Disimpan semua', 'Dibatalkan (rollback)', 'Tergantung urutan query'], answer: 2, why: 'Transaksi yang belum commit tidak pernah terlihat permanen; database membatalkannya.' },
      { q: 'Mengapa memanggil payment gateway di dalam DB transaction adalah ide buruk?', options: ['Payment gateway tidak mendukung HTTPS', 'Lock database tertahan selama menunggu API, dan rollback DB tidak bisa membatalkan efek di sistem eksternal', 'Laravel melarangnya', 'Transaction otomatis timeout dalam 1 detik'], answer: 1, why: 'Network call memperpanjang durasi lock dan efek eksternal berada di luar kendali rollback database.' },
      { q: 'Constraint `CHECK (balance >= 0)` berguna karena…', options: ['Mempercepat query', 'Menjadi jaring pengaman terakhir jika logika aplikasi punya bug', 'Menggantikan kebutuhan transaction', 'Membuat index otomatis'], answer: 1, why: 'Aturan kritis yang dijaga database tetap berlaku walau ada bug atau jalur kode lain yang lupa memeriksa.' },
      { q: 'Tipe data yang tepat untuk menyimpan nominal uang adalah…', options: ['float', 'double', 'numeric/decimal atau integer satuan terkecil', 'varchar'], answer: 2, why: 'Floating point tidak bisa merepresentasikan banyak angka desimal secara tepat (0,1 + 0,2 ≠ 0,3).' },
    ],
  },
  {
    title: 'Concurrency Control',
    summary: 'Race condition, lost update, dirty read, non-repeatable read, phantom read, dan isolation level: apa yang terjadi ketika banyak orang mengubah data yang sama di waktu yang sama.',
    brief: { case: 'Dua user mengubah stok bersamaan', theory: 'Race condition, lost update, dirty read, non-repeatable read, phantom read', experiment: 'Jalankan 100–1.000 request bersamaan', assessment: 'Identifikasi concurrency anomaly' },
    sim: 'race',
    analogy: {
      emoji: '🎟️',
      title: 'Dua kasir, satu tiket konser terakhir',
      story: [
        'Sebuah konser tinggal **1 tiket**. Dua kasir di loket berbeda sama-sama melihat papan stok: "Sisa 1". Kasir A berkata ke pembelinya "Masih ada!", kasir B juga berkata "Masih ada!". Keduanya menerima uang, keduanya menulis "Sisa 0" di papan. Hasilnya: **dua tiket terjual untuk satu kursi**.',
        'Tidak ada yang salah menghitung. Masalahnya ada di **jeda** antara melihat papan (read) dan menulis papan (write). Selama jeda itu, dunia berubah tanpa mereka sadari. Inilah **race condition**: hasil akhir bergantung pada siapa yang lebih dulu, dan urutannya tidak bisa diprediksi.',
        'Solusinya bisa bermacam-macam: hanya satu kasir yang boleh memegang papan dalam satu waktu (lock), atau perintahnya diubah menjadi satu gerakan "kurangi 1 jika masih ada" (atomic update). Coba simulasi di bawah!',
      ],
      map: [
        ['Dua kasir', 'Dua **request/transaksi** yang berjalan bersamaan'],
        ['Melihat papan', '**READ**: SELECT stok'],
        ['Menulis papan', '**WRITE**: UPDATE stok'],
        ['Jeda antara lihat dan tulis', '**Race window**'],
        ['Dua tiket untuk satu kursi', '**Lost update / oversell**'],
      ],
    },
    case: {
      story: 'Flash sale 12.12: 100 unit HP dijual Rp1. Dalam 3 detik masuk 8.000 request. Hasilnya: 147 pesanan berhasil dibuat, padahal stok hanya 100, dan stok di database menunjukkan **37**, bukan 0. Kodenya: `$p = Product::find($id); if ($p->stock > 0) { $p->stock = $p->stock - 1; $p->save(); Order::create(...); }`.',
      questions: [
        'Bagaimana 147 pesanan bisa terjadi dengan stok 100?',
        'Kenapa stok akhir 37, bukan 0 atau negatif?',
        'Apakah membungkus kode itu dengan `DB::transaction()` saja sudah cukup? Kenapa?',
        'Anomali concurrency apa saja yang mungkin muncul di sistem keuangan kita?',
      ],
    },
    theory: [
      {
        h: 'Race condition dan lost update',
        body: 'Race condition terjadi ketika operasi **read-modify-write** tidak atomik. Dua transaksi membaca nilai yang sama (stok = 5), masing-masing menghitung nilai baru (4), lalu keduanya menulis 4. Satu pengurangan **hilang** (lost update). Pada kasus flash sale, banyak request yang membaca stok sama sehingga pesanan lebih banyak dari pengurangan stok.\n\nPenting: `DB::transaction()` dengan isolation default **tidak** otomatis mencegah lost update. Transaction menjamin atomicity, bukan bahwa data yang kamu baca masih sama saat kamu menulis.',
      },
      {
        h: 'Anomali klasik yang perlu kamu kenali',
        body: 'Standar SQL mendefinisikan anomali berdasarkan apa yang bisa "bocor" antar transaksi.',
        points: [
          '**Dirty read**: membaca data yang belum di-commit transaksi lain (dan mungkin di-rollback). PostgreSQL tidak pernah mengizinkan ini.',
          '**Non-repeatable read**: membaca baris yang sama dua kali dalam satu transaksi dan hasilnya berbeda karena transaksi lain commit di antaranya.',
          '**Phantom read**: query dengan kondisi yang sama mengembalikan **himpunan baris** berbeda (ada baris baru muncul).',
          '**Lost update**: dua read-modify-write saling menimpa.',
          '**Write skew**: dua transaksi membaca kondisi yang sama lalu menulis ke baris berbeda sehingga aturan gabungan dilanggar (contoh: dua dokter jaga sama-sama izin pulang karena melihat masih ada satu dokter lain).',
        ],
      },
      {
        h: 'Isolation level dan MVCC',
        body: 'PostgreSQL memakai **MVCC** (Multi-Version Concurrency Control): setiap update membuat versi baris baru, dan setiap transaksi melihat **snapshot** data. Pembaca tidak memblokir penulis dan sebaliknya.',
        points: [
          '**Read Committed** (default PostgreSQL): setiap statement melihat data yang sudah commit saat statement dimulai. Rentan lost update pada pola read-modify-write di aplikasi.',
          '**Repeatable Read**: seluruh transaksi melihat snapshot yang sama. Jika mencoba update baris yang sudah diubah transaksi lain, muncul error serialization dan harus **retry**.',
          '**Serializable**: hasil dijamin sama seperti jika transaksi dijalankan satu per satu. Paling aman, tapi lebih banyak transaksi gagal dan harus di-retry.',
          'Semakin tinggi isolation, semakin sedikit anomali, tapi throughput turun dan aplikasi **wajib** menangani retry.',
        ],
      },
      {
        h: 'Tiga strategi untuk kasus stok',
        body: 'Ada tiga pendekatan utama yang akan kamu dalami di Minggu 8: (1) **atomic update** `UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0` dan cek jumlah baris yang berubah, (2) **pessimistic lock** `SELECT ... FOR UPDATE`, (3) **optimistic lock** dengan kolom `version`. Untuk kasus sederhana, atomic update sering menjadi pilihan paling efisien.',
      },
    ],
    diagram: {
      title: 'Lost update: timeline dua transaksi',
      rows: [['🧑 Transaksi A', '🗄️ stok = 1', '👩 Transaksi B'], ['A: READ → 1', 'B: READ → 1'], ['A: WRITE 0\n+ order A', 'B: WRITE 0\n+ order B'], [['💥 2 order, stok 0', 'bad']]],
      edges: [['🧑 Transaksi A', 'A: READ → 1'], ['👩 Transaksi B', 'B: READ → 1'], ['A: READ → 1', 'A: WRITE 0\n+ order A'], ['B: READ → 1', 'B: WRITE 0\n+ order B'], ['A: WRITE 0\n+ order A', '💥 2 order, stok 0'], ['B: WRITE 0\n+ order B', '💥 2 order, stok 0']],
      caption: 'Keduanya membaca sebelum salah satu menulis. Hasil akhir terlihat "benar" (stok 0), tapi ada 2 pesanan.',
    },
    experiment: {
      goal: 'Mereproduksi oversell dengan ratusan request bersamaan, lalu membuktikan solusi yang benar.',
      steps: [
        'Buat endpoint `POST /buy/{productId}` dengan kode naif (read → cek → write) di Laravel. Set stok produk = 100.',
        'Tembak dengan 1.000 request bersamaan menggunakan k6 (kode di bawah) atau `xargs -P 100 curl`.',
        'Hitung jumlah order vs stok akhir. Ulangi 3×; apakah hasilnya selalu sama? (Race condition bersifat non-deterministik.)',
        'Perbaiki dengan atomic update. Ulangi pengujian dan buktikan: jumlah order = 100, stok = 0.',
        'Coba juga level `SERIALIZABLE` tanpa mengubah logika. Catat berapa banyak error serialization yang muncul.',
        'Dengan dua sesi `psql`, reproduksi secara manual non-repeatable read, lost update, dan write skew (contoh tabungan + giro) di Read Committed, Repeatable Read, dan Serializable. Catat level mana yang mencegah anomali mana.',
      ],
      code: {
        lang: 'javascript',
        src: `// k6 run buy.js
import http from 'k6/http';
export const options = { vus: 200, iterations: 1000 };
export default function () {
  http.post('http://localhost:8000/api/buy/1');
}

/* Solusi atomic di Laravel:
$ok = DB::update(
  'UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0', [$id]
);
if ($ok === 0) abort(409, 'Stok habis');
Order::create([...]);   // dalam DB::transaction yang sama
*/`,
      },
      expected: 'Versi naif: jumlah order > 100 dan berbeda di setiap percobaan. Versi atomic: selalu tepat 100 order, sisanya mendapat 409.',
    },
    pitfalls: [
      'Mengira `DB::transaction()` otomatis menyelesaikan race condition.',
      'Menguji concurrency dengan klik manual satu per satu. Race condition hanya muncul dengan request yang benar-benar bersamaan.',
      'Menaikkan isolation ke SERIALIZABLE tanpa menambahkan mekanisme retry di aplikasi.',
    ],
    quiz: [
      { q: 'Kode `$p->stock = $p->stock - 1; $p->save();` di bawah beban tinggi menyebabkan…', options: ['Dirty read', 'Lost update', 'Phantom read', 'Deadlock pasti'], answer: 1, why: 'Banyak request membaca nilai yang sama lalu menulis hasil hitungan masing-masing, sehingga sebagian pengurangan tertimpa.' },
      { q: 'Isolation level default PostgreSQL adalah…', options: ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'], answer: 1, why: 'PostgreSQL default Read Committed: tiap statement melihat data yang sudah commit saat statement dimulai.' },
      { q: 'Membaca baris yang sama dua kali dalam satu transaksi dan mendapat nilai berbeda disebut…', options: ['Dirty read', 'Non-repeatable read', 'Phantom read', 'Write skew'], answer: 1, why: 'Non-repeatable read: transaksi lain mengubah dan commit baris itu di antara dua pembacaan.' },
      { q: 'Mengapa `UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0` aman dari oversell?', options: ['Karena memakai index', 'Karena pengecekan dan pengurangan terjadi dalam satu statement atomik yang mengunci baris saat update', 'Karena memakai Serializable', 'Karena tidak ada SELECT'], answer: 1, why: 'Database mengunci baris saat UPDATE dan mengevaluasi ulang kondisi `stock > 0` pada versi terbaru, sehingga tidak ada jeda read-write.' },
      { q: 'Konsekuensi memakai isolation SERIALIZABLE yang wajib ditangani aplikasi adalah…', options: ['Data bisa dirty read', 'Transaksi bisa gagal dengan serialization error dan harus di-retry', 'Index tidak bisa dipakai', 'Commit tidak durable'], answer: 1, why: 'Serializable mencegah anomali dengan membatalkan transaksi yang konflik; aplikasi harus mengulanginya.' },
    ],
  },
  {
    title: 'Locking & Deadlock',
    summary: 'Shared/exclusive lock, pessimistic vs optimistic locking, dan deadlock: memilih cara mengunci yang tepat, dan apa yang terjadi saat dua transaksi saling menunggu.',
    brief: { case: 'Transaksi saling menunggu', theory: 'Shared/exclusive lock, pessimistic locking, optimistic locking, deadlock', experiment: 'Simulasi SELECT FOR UPDATE, version column, atomic update', assessment: 'Bandingkan strategi locking' },
    analogy: {
      emoji: '🚗',
      title: 'Persimpangan jalan dan toilet umum',
      story: [
        '**Pessimistic lock** itu seperti **toilet umum**: kamu masuk, kunci pintu, dan orang lain harus antre sampai kamu keluar. Aman, tapi antrean bisa panjang.',
        '**Optimistic lock** itu seperti **mengedit dokumen Google Docs offline**: semua orang boleh mengedit bebas. Saat menyimpan, sistem mengecek "apakah dokumen sudah diubah orang lain sejak kamu buka?" Kalau ya, simpananmu ditolak dan kamu harus mengulang. Cepat jika jarang bentrok, merepotkan jika sering.',
        '**Deadlock** itu seperti **persimpangan tanpa lampu**: mobil A menunggu mobil B maju, mobil B menunggu mobil C, mobil C menunggu mobil A. Tidak ada yang bisa bergerak selamanya. Polisi (database) akhirnya datang dan menyuruh satu mobil mundur (transaksi dibatalkan).',
      ],
      map: [
        ['Kunci pintu toilet', '**Exclusive lock** / `SELECT … FOR UPDATE`'],
        ['Ruang baca: banyak orang boleh membaca bersama', '**Shared lock**: banyak pembaca, tidak ada penulis'],
        ['Cek versi dokumen saat menyimpan', '**Optimistic lock**: kolom `version`'],
        ['Mobil saling menunggu melingkar', '**Deadlock**: siklus tunggu antar transaksi'],
        ['Polisi menyuruh satu mobil mundur', '**Deadlock detector** membatalkan satu transaksi'],
      ],
    },
    case: {
      story: 'Di jam sibuk, log PostgreSQL penuh dengan `ERROR: deadlock detected`. Investigasi menemukan: transfer A→B mengunci akun A lalu akun B, sementara transfer B→A di waktu yang sama mengunci akun B lalu akun A. Di sisi lain, fitur "edit profil merchant" memakai `SELECT ... FOR UPDATE` dan sering membuat request lain menunggu hingga timeout, padahal konflik edit hampir tidak pernah terjadi.',
      questions: [
        'Gambarkan urutan lock yang membuat transfer A→B dan B→A saling menunggu.',
        'Bagaimana cara mencegah deadlock pada transfer tanpa menghilangkan lock?',
        'Untuk fitur edit profil merchant, strategi locking apa yang lebih cocok, dan kenapa?',
        'Kapan atomic update lebih baik daripada kedua jenis lock?',
      ],
    },
    theory: [
      {
        h: 'Shared lock vs exclusive lock',
        body: '**Shared lock (S)**: banyak transaksi boleh memegangnya bersamaan untuk membaca, tapi tidak ada yang boleh menulis. **Exclusive lock (X)**: hanya satu pemegang; transaksi lain yang ingin membaca-dengan-lock atau menulis harus menunggu. Di PostgreSQL: `FOR SHARE` (S), `FOR UPDATE` (X), dan `UPDATE`/`DELETE` otomatis mengambil row lock eksklusif. Lock dilepas saat COMMIT/ROLLBACK.\n\nBerkat MVCC, `SELECT` biasa (tanpa FOR UPDATE) tidak mengambil row lock dan tidak terblokir.',
      },
      {
        h: 'Pessimistic vs optimistic locking',
        body: 'Pilih berdasarkan **seberapa sering konflik terjadi** dan **seberapa mahal mengulang**.',
        points: [
          '**Pessimistic** (`SELECT ... FOR UPDATE`): kunci dulu, baru kerjakan. Cocok saat konflik sering dan operasi tidak boleh gagal (saldo akun yang ramai). Risiko: antrean, deadlock, lock tertahan lama.',
          '**Optimistic** (kolom `version`): baca tanpa lock, lalu `UPDATE ... SET version = version + 1 WHERE id = ? AND version = ?`. Jika 0 baris berubah, ada yang mendahului: tampilkan konflik atau retry. Cocok saat konflik jarang (edit profil, form admin).',
          '**Atomic update**: hitung langsung di SQL (`balance = balance - ?`) dengan kondisi di `WHERE`. Paling efisien jika logikanya bisa diekspresikan dalam satu statement.',
        ],
      },
      {
        h: 'Deadlock: siklus menunggu',
        body: 'Deadlock butuh empat kondisi: mutual exclusion, hold and wait, no preemption, dan **circular wait**. PostgreSQL mendeteksi siklus setelah `deadlock_timeout` (default 1 detik) dan membatalkan salah satu transaksi dengan error.',
        points: [
          '**Pencegahan utama: kunci dalam urutan yang konsisten.** Untuk transfer, selalu kunci akun dengan ID lebih kecil terlebih dahulu: `ORDER BY id FOR UPDATE`.',
          'Jaga transaksi tetap pendek; jangan menunggu input user atau network call di dalam transaksi.',
          'Deadlock tidak bisa dihilangkan 100%: aplikasi tetap harus bisa **retry** transaksi yang dibatalkan.',
          'Gunakan `lock_timeout` agar request tidak menunggu lock tanpa batas.',
        ],
      },
    ],
    diagram: {
      title: 'Deadlock pada dua transfer berlawanan arah',
      rows: [['💸 Tx1: A → B', '💸 Tx2: B → A'], [['🔒 Lock akun A', 'warn'], ['🔒 Lock akun B', 'warn']], [['💀 Deadlock terdeteksi\nsatu transaksi dibatalkan', 'bad']]],
      edges: [['💸 Tx1: A → B', '🔒 Lock akun A', 'pegang'], ['💸 Tx2: B → A', '🔒 Lock akun B', 'pegang'], ['🔒 Lock akun A', '🔒 Lock akun B', 'Tx1 tunggu B'], ['🔒 Lock akun B', '🔒 Lock akun A', 'Tx2 tunggu A', 'dashed'], ['🔒 Lock akun A', '💀 Deadlock terdeteksi\nsatu transaksi dibatalkan'], ['🔒 Lock akun B', '💀 Deadlock terdeteksi\nsatu transaksi dibatalkan']],
      caption: 'Solusi: selalu kunci akun dengan ID terkecil terlebih dahulu, sehingga siklus tidak mungkin terbentuk.',
    },
    experiment: {
      goal: 'Mereproduksi deadlock secara sengaja, memperbaikinya, dan membandingkan tiga strategi locking dengan benchmark.',
      steps: [
        'Buka dua sesi `psql`. Di sesi 1: `BEGIN; UPDATE accounts SET balance=balance-1 WHERE id=1;`. Di sesi 2: `BEGIN; UPDATE accounts SET balance=balance-1 WHERE id=2;`. Lalu sesi 1 update id=2, sesi 2 update id=1. Amati error deadlock.',
        'Implementasikan transfer dengan pessimistic lock yang mengunci berdasarkan urutan ID. Jalankan 1.000 transfer acak dua arah secara bersamaan; pastikan tidak ada deadlock.',
        'Implementasikan versi optimistic (kolom version + retry maksimal 3×) dan versi atomic update.',
        'Benchmark ketiganya dengan k6 pada dua skenario: (a) 10 akun saja (konflik tinggi), (b) 10.000 akun (konflik rendah). Catat throughput, P95, dan jumlah retry/gagal.',
        'Tulis tabel perbandingan dan rekomendasi kapan memakai masing-masing.',
      ],
      code: {
        lang: 'php',
        src: `DB::transaction(function () use ($fromId, $toId, $amount) {
    // Kunci dalam urutan ID yang konsisten → mencegah deadlock
    $accounts = Account::whereIn('id', [$fromId, $toId])
        ->orderBy('id')
        ->lockForUpdate()          // SELECT ... FOR UPDATE
        ->get()->keyBy('id');

    $from = $accounts[$fromId];
    if ($from->balance < $amount) throw new InsufficientBalance();

    $from->decrement('balance', $amount);
    $accounts[$toId]->increment('balance', $amount);
}, attempts: 3); // Laravel otomatis retry jika terjadi deadlock`,
      },
      expected: 'Tanpa pengurutan: muncul deadlock di beban tinggi. Dengan pengurutan: 0 deadlock. Pada konflik tinggi, optimistic banyak retry; pada konflik rendah, optimistic dan atomic unggul throughput-nya.',
    },
    pitfalls: [
      'Lupa bahwa `lockForUpdate()` hanya berarti jika dijalankan **di dalam transaksi**.',
      'Mengunci terlalu banyak baris (`FOR UPDATE` tanpa WHERE yang selektif) sehingga seluruh tabel efektif terkunci.',
      'Tidak menangani error deadlock/serialization dengan retry sehingga user langsung melihat error 500.',
    ],
    quiz: [
      { q: 'Cara paling efektif mencegah deadlock pada transfer dua arah adalah…', options: ['Menaikkan deadlock_timeout', 'Mengunci akun selalu dalam urutan yang konsisten (mis. ID terkecil dulu)', 'Tidak memakai transaksi', 'Memakai SELECT tanpa FOR UPDATE'], answer: 1, why: 'Urutan lock yang konsisten menghilangkan kemungkinan circular wait.' },
      { q: 'Optimistic locking paling cocok untuk…', options: ['Saldo akun yang diubah ribuan kali per detik', 'Data yang jarang diedit bersamaan, seperti profil merchant', 'Antrean job', 'Counter page view'], answer: 1, why: 'Optimistic murah saat konflik jarang; saat konflik sering, biaya retry membengkak.' },
      { q: 'Pada optimistic locking, `UPDATE ... WHERE id = 5 AND version = 3` mengembalikan 0 baris. Artinya…', options: ['Baris sudah dihapus atau diubah transaksi lain sejak dibaca', 'Database error', 'Update berhasil', 'Index rusak'], answer: 0, why: 'Versi sudah berubah, berarti ada penulis lain. Aplikasi harus retry atau melaporkan konflik.' },
      { q: 'Apa yang dilakukan PostgreSQL ketika mendeteksi deadlock?', options: ['Menunggu selamanya', 'Membatalkan salah satu transaksi dengan error', 'Restart server', 'Mengubah isolation level'], answer: 1, why: 'Deadlock detector memilih korban dan membatalkannya agar transaksi lain bisa lanjut.' },
      { q: 'Dalam MVCC PostgreSQL, apakah `SELECT` biasa terblokir oleh transaksi lain yang sedang `UPDATE` baris yang sama?', options: ['Ya, selalu', 'Tidak; SELECT biasa membaca versi yang sudah commit tanpa menunggu', 'Hanya di Read Committed', 'Hanya jika ada index'], answer: 1, why: 'Pembaca tidak memblokir penulis dan penulis tidak memblokir pembaca biasa; hanya SELECT ... FOR UPDATE/SHARE yang menunggu.' },
    ],
  },
]
