// Bulan 5 — Application & Infrastructure Security
export default [
  {
    title: 'Authentication & Authorization',
    summary: 'Authentication, authorization, RBAC, ABAC, OAuth 2.0, OIDC, MFA, dan session: memastikan orang yang tepat hanya bisa mengakses data yang menjadi haknya.',
    brief: { case: 'User dapat mengakses data user lain', theory: 'Authentication, authorization, RBAC, ABAC, OAuth 2.0, OIDC, MFA, session', experiment: 'Implementasi access control dan uji IDOR pada lab lokal', assessment: 'Buat access control matrix' },
    analogy: {
      emoji: '🏨',
      title: 'Hotel, resepsionis, dan kartu kamar',
      story: [
        'Saat check-in, **resepsionis memeriksa KTP-mu**: "Apakah benar kamu Budi?" Itu **authentication** (siapa kamu). Setelah itu kamu diberi **kartu kamar 512**. Kartu itu hanya membuka kamar 512, gym, dan kolam renang, tidak membuka kamar 513 atau ruang server hotel. Itu **authorization** (apa yang boleh kamu lakukan).',
        'Bayangkan hotel yang lalai: pintu kamar 513 terbuka hanya karena kamu **mengetik nomor 513** di kartu. Itulah **IDOR** (Insecure Direct Object Reference): `GET /accounts/513` mengembalikan data orang lain hanya karena server percaya angka yang dikirim user.',
        'Petugas kebersihan bisa membuka semua kamar di lantainya, tapi hanya pukul 09.00–15.00. Itu kombinasi **RBAC** (berdasarkan peran) dan **ABAC** (berdasarkan atribut: lantai, jam). Dan kalau kamu menitipkan kunci ke tukang laundry hanya untuk mengambil pakaian, tanpa memberinya kartu master, itulah ide **OAuth**: memberi akses terbatas tanpa menyerahkan password.',
      ],
      map: [
        ['Cek KTP di resepsionis', '**Authentication** (login, MFA)'],
        ['Kartu kamar 512', '**Session / access token**'],
        ['Kartu hanya membuka kamar tertentu', '**Authorization** (policy)'],
        ['Mengetik nomor kamar lain dan pintunya terbuka', '**IDOR / Broken Object Level Authorization**'],
        ['Peran petugas kebersihan', '**RBAC**'],
        ['Hanya lantai 5, jam 09–15', '**ABAC**'],
        ['Titip akses terbatas ke tukang laundry', '**OAuth 2.0** (delegated authorization)'],
      ],
    },
    case: {
      story: 'Seorang peneliti keamanan melaporkan lewat program bug bounty: dengan login sebagai user biasa lalu mengubah URL dari `/api/accounts/10234/statement` menjadi `/api/accounts/10235/statement`, ia bisa melihat mutasi rekening orang lain. Ia juga menemukan endpoint `/api/admin/users` yang hanya "disembunyikan" dari menu, tanpa pengecekan role di server.',
      questions: [
        'Apa yang salah: authentication atau authorization?',
        'Kenapa menyembunyikan tombol/menu di frontend bukan kontrol keamanan?',
        'Di layer mana pengecekan kepemilikan data harus dilakukan, dan bagaimana memastikan tidak ada endpoint yang terlewat?',
        'Apakah mengganti ID numerik dengan UUID menyelesaikan masalah?',
      ],
    },
    theory: [
      {
        h: 'Authentication: membuktikan identitas',
        body: 'Faktor autentikasi: sesuatu yang kamu **tahu** (password, PIN), **punya** (HP, security key), dan **adalah** (biometrik). **MFA** menggabungkan minimal dua faktor berbeda. OTP via SMS lebih lemah (SIM swap); TOTP app dan **passkey/WebAuthn** jauh lebih kuat dan tahan phishing.',
        points: [
          '**Session (cookie)**: server menyimpan state, browser memegang ID acak. Mudah di-revoke. Set cookie `HttpOnly`, `Secure`, `SameSite`.',
          '**Token (JWT)**: berisi klaim yang ditandatangani, stateless. Sulit di-revoke sebelum kedaluwarsa, jadi buat masa berlaku pendek + refresh token.',
          'Lindungi login: rate limit, deteksi credential stuffing, pesan error yang tidak membocorkan apakah email terdaftar.',
        ],
      },
      {
        h: 'Authorization: RBAC, ABAC, dan object-level',
        body: '**RBAC** memberi izin berdasarkan peran (customer, teller, auditor, admin). **ABAC** memakai atribut subjek, objek, dan konteks (pemilik akun, cabang, jam, nominal). Sistem nyata biasanya kombinasi keduanya.',
        points: [
          '**Object-level authorization** (apakah user ini pemilik akun 10235?) adalah sumber kebocoran paling umum di API. OWASP API Top 10 menempatkannya di urutan pertama.',
          'Terapkan **deny by default**: semua endpoint butuh izin eksplisit.',
          'Di Laravel: `Policy` + `$this->authorize(\'view\', $account)`, atau scope query selalu dari user: `$request->user()->accounts()->findOrFail($id)`.',
          'UUID mempersulit menebak ID, tapi **bukan** pengganti pengecekan kepemilikan.',
        ],
      },
      {
        h: 'OAuth 2.0 dan OpenID Connect',
        body: '**OAuth 2.0** adalah protokol **delegasi otorisasi**: aplikasi pihak ketiga mendapat access token dengan scope terbatas tanpa mengetahui password user. **OIDC** menambahkan lapisan **identitas** di atas OAuth (ID token berisi siapa user-nya) sehingga bisa dipakai untuk SSO.\n\nUntuk aplikasi web/mobile modern gunakan **Authorization Code + PKCE**. Hindari implicit flow dan password grant.',
      },
      {
        h: 'Access control matrix',
        body: 'Tabel yang memetakan **peran × resource × aksi** (lihat, buat, ubah, hapus, approve), termasuk kondisi (hanya milik sendiri, hanya cabang sendiri, nominal < X). Matrix ini menjadi spesifikasi yang bisa diuji: setiap sel menjadi satu test case otomatis.',
      },
    ],
    diagram: {
      title: 'Alur request yang aman',
      rows: [['📱 Request + token'], [['🪪 Authentication\nsiapa kamu?', 'accent']], [['👮 Authorization (RBAC)\nperanmu boleh?', 'warn']], [['🔑 Object-level check\nini datamu?', 'warn']], [['✅ Akses data', 'good'], ['⛔ 401 / 403 / 404', 'bad']]],
      edges: [['📱 Request + token', '🪪 Authentication\nsiapa kamu?'], ['🪪 Authentication\nsiapa kamu?', '👮 Authorization (RBAC)\nperanmu boleh?', 'valid'], ['👮 Authorization (RBAC)\nperanmu boleh?', '🔑 Object-level check\nini datamu?', 'ya'], ['🔑 Object-level check\nini datamu?', '✅ Akses data', 'ya'], ['🔑 Object-level check\nini datamu?', '⛔ 401 / 403 / 404', 'tidak', 'dashed']],
    },
    experiment: {
      goal: 'Membuat lab IDOR di aplikasimu sendiri, membuktikan kerentanannya, lalu menutupnya dengan policy dan test otomatis.',
      steps: [
        'Di project lokal, buat 2 user dengan akun masing-masing. Buat endpoint statement yang hanya mengecek login (rentan).',
        'Login sebagai user A, panggil statement milik user B. Dokumentasikan request/response sebagai bukti.',
        'Buat `AccountPolicy` dan terapkan di controller. Tambahkan role `auditor` yang boleh melihat semua akun tapi tidak boleh transfer.',
        'Tulis access control matrix (role × endpoint × aksi) dan ubah setiap sel menjadi feature test.',
        'Tambahkan test "semua route di bawah /api harus memiliki middleware auth" yang memeriksa daftar route secara otomatis.',
      ],
      code: {
        lang: 'php',
        src: `// ❌ Rentan IDOR: hanya cek login
public function statement(int $id) {
    return Account::findOrFail($id)->transactions()->latest()->paginate();
}

// ✅ Object-level authorization
public function statement(Account $account) {
    $this->authorize('view', $account);
    return $account->transactions()->latest()->paginate();
}

class AccountPolicy {
    public function view(User $user, Account $account): bool {
        return $user->id === $account->user_id || $user->hasRole('auditor');
    }
}

// Test dari access control matrix
it('customer tidak bisa melihat akun orang lain', function () {
    [$a, $b] = User::factory(2)->hasAccounts(1)->create();
    $this->actingAs($a)->getJson("/api/accounts/{$b->accounts[0]->id}/statement")->assertForbidden();
});`,
      },
      expected: 'Sebelum perbaikan, data user lain bocor. Sesudahnya: 403 untuk non-pemilik, auditor bisa membaca tapi tidak bisa transfer, dan semua aturan matrix teruji otomatis.',
    },
    pitfalls: [
      'Mengandalkan frontend (menyembunyikan tombol) sebagai kontrol akses.',
      'Mengecek role tapi lupa mengecek **kepemilikan objek**.',
      'Menyimpan JWT berumur panjang di localStorage tanpa mekanisme revoke.',
    ],
    quiz: [
      { q: 'User login bisa membaca data user lain dengan mengganti ID di URL. Ini kegagalan…', options: ['Authentication', 'Object-level authorization (IDOR)', 'Enkripsi TLS', 'Rate limiting'], answer: 1, why: 'User sudah terautentikasi dengan benar; yang gagal adalah pengecekan apakah objek itu miliknya.' },
      { q: 'Mengganti ID numerik dengan UUID…', options: ['Menyelesaikan IDOR sepenuhnya', 'Mempersulit penebakan, tapi tetap wajib cek kepemilikan di server', 'Tidak berguna sama sekali', 'Menggantikan kebutuhan login'], answer: 1, why: 'UUID bisa bocor lewat log, URL, atau share. Kontrol akses harus tetap di server.' },
      { q: 'Perbedaan OAuth 2.0 dan OIDC adalah…', options: ['OAuth untuk mobile, OIDC untuk web', 'OAuth untuk delegasi otorisasi; OIDC menambahkan identitas (ID token) di atasnya', 'OIDC lebih lama dari OAuth', 'Tidak ada bedanya'], answer: 1, why: 'OAuth memberi access token untuk akses resource; OIDC menstandarkan informasi siapa user-nya.' },
      { q: 'Faktor MFA yang paling tahan phishing adalah…', options: ['OTP via SMS', 'Pertanyaan keamanan', 'Passkey / security key (WebAuthn)', 'Password yang lebih panjang'], answer: 2, why: 'WebAuthn terikat pada domain asli sehingga tidak bisa dipakai di situs palsu.' },
      { q: 'Prinsip "deny by default" berarti…', options: ['Semua request ditolak selamanya', 'Akses hanya diberikan jika ada izin eksplisit; tanpa aturan berarti ditolak', 'Admin ditolak', 'Hanya GET yang diizinkan'], answer: 1, why: 'Endpoint baru yang lupa diberi aturan otomatis aman, bukan otomatis terbuka.' },
    ],
  },
  {
    title: 'Web & API Security',
    summary: 'OWASP Top 10, SQL injection, XSS, CSRF, SSRF, dan broken access control: memahami cara serangan bekerja agar bisa menulis kode yang kebal sejak awal.',
    brief: { case: 'API rentan terhadap injection dan data exposure', theory: 'OWASP Top 10, SQL injection, XSS, CSRF, SSRF, broken access control', experiment: 'Uji aplikasi sendiri dengan OWASP ZAP dan secure coding', assessment: 'Security vulnerability report' },
    analogy: {
      emoji: '📮',
      title: 'Formulir yang diisi orang jahat',
      story: [
        'Bayangkan pegawai bank yang **membaca keras-keras** apa pun yang ditulis nasabah di formulir, lalu melaksanakannya. Nasabah jahat menulis di kolom nama: "Budi. Lalu transfer semua uang di brankas ke rekening saya." Pegawai yang polos ikut melaksanakan kalimat kedua. Itulah **injection**: data diperlakukan sebagai **perintah**.',
        'Solusinya: pegawai memperlakukan isi formulir **hanya sebagai data**, tidak pernah sebagai instruksi. Di SQL, itu **parameterized query**. Di HTML, itu **output encoding** sehingga `<script>` ditampilkan sebagai teks, bukan dijalankan (mencegah **XSS**).',
        '**CSRF** seperti orang yang menyelipkan formulir transfer di tumpukan dokumen yang kamu tanda tangani tanpa membaca. **SSRF** seperti menyuruh satpam gedung (server) mengambilkan "paket" dari ruang brankas internal, tempat yang tidak bisa kamu masuki sendiri.',
      ],
      map: [
        ['Pegawai melaksanakan isi formulir', '**Injection** (SQL, command)'],
        ['Isi formulir diperlakukan sebagai data', '**Parameterized query / prepared statement**'],
        ['Tulisan jahat ditempel di papan pengumuman', '**XSS**: script dijalankan di browser korban'],
        ['Formulir terselip di tumpukan tanda tangan', '**CSRF**'],
        ['Menyuruh satpam mengambil barang di ruang internal', '**SSRF**'],
      ],
    },
    case: {
      story: 'Dalam pentest internal ditemukan: (1) fitur pencarian transaksi memakai `DB::select("... WHERE description LIKE \'%$q%\'")`; (2) nama merchant ditampilkan dengan `{!! $merchant->name !!}` di dashboard admin; (3) fitur "import logo dari URL" mengambil URL apa pun, termasuk `http://169.254.169.254/latest/meta-data/` yang mengembalikan kredensial cloud; (4) response API user mengembalikan field `password_hash` dan `pin_hash`.',
      questions: [
        'Klasifikasikan keempat temuan menurut kategori OWASP.',
        'Mana yang paling kritis untuk diperbaiki terlebih dahulu dan kenapa?',
        'Bagaimana XSS di dashboard **admin** bisa menjadi lebih berbahaya daripada di halaman user?',
        'Kontrol apa yang mencegah kelas kerentanan ini muncul lagi, bukan hanya menambal satu kasus?',
      ],
    },
    theory: [
      {
        h: 'OWASP Top 10: peta risiko aplikasi web',
        body: 'OWASP Top 10 adalah **awareness baseline**: daftar kategori risiko paling umum dan berdampak. Versi terbaru adalah OWASP Top 10:2025. Kategori yang konsisten di puncak antara lain **Broken Access Control**, **Security Misconfiguration**, kegagalan **software supply chain**, **Cryptographic Failures**, dan **Injection**. Untuk kebutuhan verifikasi yang lebih terstruktur gunakan **OWASP ASVS 5.0**; untuk API, OWASP API Security Top 10.',
      },
      {
        h: 'Injection dan XSS',
        body: 'Akar masalah keduanya sama: **mencampur data dengan kode**.',
        points: [
          '**SQL injection**: selalu pakai parameter binding (`DB::select(\'... LIKE ?\', ["%$q%"])`, `$1` di Go). Jangan pernah interpolasi string, termasuk untuk nama kolom ORDER BY (gunakan allowlist).',
          '**XSS**: encode output sesuai konteks. Blade `{{ }}` aman; `{!! !!}` dan `v-html`/`dangerouslySetInnerHTML` berbahaya untuk input user. Tambahkan **Content-Security-Policy** sebagai lapisan kedua.',
          '**Command injection**: hindari memanggil shell dengan input user; jika harus, gunakan argumen terpisah, bukan string.',
        ],
      },
      {
        h: 'CSRF dan SSRF',
        body: '**CSRF**: situs jahat membuat browser korban mengirim request ke aplikasimu dengan cookie korban. Pertahanan: CSRF token (sudah default di Laravel untuk form), cookie `SameSite=Lax/Strict`, dan tidak memakai GET untuk aksi yang mengubah data.\n\n**SSRF**: server dibujuk mengambil URL yang dikendalikan penyerang ke jaringan internal (metadata cloud, admin panel, database). Pertahanan: allowlist domain, resolve DNS lalu tolak IP privat/link-local, nonaktifkan redirect, dan isolasi jaringan untuk komponen yang mengambil URL eksternal.',
      },
      {
        h: 'Data exposure dan mass assignment',
        body: 'Jangan pernah mengembalikan model mentah. Gunakan **API Resource/DTO** dengan allowlist field. Lindungi juga sisi input: **mass assignment** terjadi ketika request bisa mengisi field seperti `is_admin` atau `balance`. Di Laravel gunakan `$fillable` yang ketat atau `$request->validated()`.',
      },
    ],
    diagram: {
      title: 'Prinsip inti: data tidak boleh menjadi kode',
      rows: [['😈 Input user'], [['✅ Validasi (allowlist)', 'good']], [['🧷 Parameter binding', 'good'], ['🔤 Output encoding', 'good'], ['🌐 URL allowlist', 'good']], ['🗄️ SQL', '🖥️ HTML/Browser', '🔗 HTTP keluar']],
      edges: [['😈 Input user', '✅ Validasi (allowlist)'], ['✅ Validasi (allowlist)', '🧷 Parameter binding'], ['✅ Validasi (allowlist)', '🔤 Output encoding'], ['✅ Validasi (allowlist)', '🌐 URL allowlist'], ['🧷 Parameter binding', '🗄️ SQL', 'cegah SQLi'], ['🔤 Output encoding', '🖥️ HTML/Browser', 'cegah XSS'], ['🌐 URL allowlist', '🔗 HTTP keluar', 'cegah SSRF']],
    },
    experiment: {
      goal: 'Menyerang aplikasimu sendiri di lab lokal, menemukan kerentanan dengan OWASP ZAP, lalu memperbaikinya dengan secure coding.',
      steps: [
        'Hanya di lingkungan lokal milikmu: tambahkan sengaja endpoint pencarian dengan string interpolation, halaman yang memakai `{!! !!}`, dan fitur fetch URL tanpa validasi.',
        'Buktikan SQLi dengan input `\' OR \'1\'=\'1` dan XSS dengan payload `<img src=x onerror=alert(1)>`. Dokumentasikan.',
        'Jalankan OWASP ZAP (baseline + active scan) terhadap `http://localhost`. Catat temuan dan false positive.',
        'Perbaiki dengan parameter binding, output encoding, CSP header, validasi URL + blokir IP privat, dan API Resource.',
        'Tulis security vulnerability report: temuan, severity (CVSS sederhana), bukti, dampak, perbaikan, status verifikasi.',
      ],
      code: {
        lang: 'php',
        src: `// ❌ SQL injection
DB::select("SELECT * FROM transactions WHERE description LIKE '%$q%'");

// ✅ Parameter binding (+ batasi panjang input)
$q = Str::limit($request->string('q'), 50, '');
DB::select('SELECT id, amount, description FROM transactions WHERE description ILIKE ?', ["%{$q}%"]);

// ✅ Validasi URL untuk mencegah SSRF
$host = parse_url($url, PHP_URL_HOST);
$ip   = gethostbyname($host);
abort_unless(in_array($host, config('logo.allowed_hosts')), 422);
abort_if(! filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE), 422);

// ✅ Jangan kembalikan model mentah
return new UserResource($user); // hanya id, name, email`,
      },
      expected: 'Setiap kerentanan terbukti lalu tertutup, ZAP scan ulang bersih dari temuan high, dan ada laporan yang bisa dibaca orang lain.',
    },
    pitfalls: [
      'Menguji keamanan terhadap sistem yang bukan milikmu atau tanpa izin tertulis. Selalu gunakan lab sendiri.',
      'Blacklist karakter berbahaya alih-alih parameter binding/encoding.',
      'Validasi hanya di frontend.',
    ],
    quiz: [
      { q: 'Pertahanan utama terhadap SQL injection adalah…', options: ['Menghapus tanda kutip dari input', 'Parameterized query / prepared statement', 'Memakai HTTPS', 'Menyembunyikan pesan error'], answer: 1, why: 'Parameter binding memastikan input selalu diperlakukan sebagai data, tidak pernah sebagai bagian dari perintah SQL.' },
      { q: 'Server mengambil URL dari user dan ternyata bisa mengakses `169.254.169.254`. Ini…', options: ['CSRF', 'SSRF', 'XSS', 'IDOR'], answer: 1, why: 'Server-Side Request Forgery: server dibujuk membuat request ke alamat internal.' },
      { q: 'Di Blade, mana yang berpotensi XSS jika berisi input user?', options: ['{{ $name }}', '{!! $name !!}', '@json($name)', 'e($name)'], answer: 1, why: '{!! !!} menampilkan HTML mentah tanpa encoding.' },
      { q: 'Cookie `SameSite=Lax` membantu mencegah…', options: ['SQL injection', 'CSRF', 'SSRF', 'Brute force'], answer: 1, why: 'Browser tidak mengirim cookie pada sebagian besar request lintas situs, sehingga request palsu tidak membawa sesi korban.' },
      { q: 'Response API mengandung `password_hash`. Perbaikan yang tepat adalah…', options: ['Mengenkripsi response', 'Menggunakan API Resource/DTO dengan allowlist field', 'Mengganti nama field', 'Menambahkan rate limit'], answer: 1, why: 'Allowlist memastikan hanya field yang dimaksud yang keluar, termasuk ketika model menambah kolom baru.' },
    ],
  },
  {
    title: 'Cryptography & Secrets',
    summary: 'Hashing, encryption, digital signature, key management, TLS, dan secrets management: kapan memakai yang mana, dan bagaimana kunci tidak bocor.',
    brief: { case: 'Token dan data sensitif bocor', theory: 'Hashing, encryption, digital signature, key management, TLS, secrets management', experiment: 'Implementasi password hashing dan secret rotation', assessment: 'Evaluasi penyimpanan secret' },
    analogy: {
      emoji: '🔏',
      title: 'Blender, brankas, dan stempel lilin',
      story: [
        '**Hashing** seperti **blender**: masukkan buah, keluar jus. Dari jus kamu tidak bisa mengembalikan buahnya, tapi kalau buah yang sama diblender, jusnya identik. Cocok untuk password: server tidak perlu tahu password-mu, cukup membandingkan jusnya. Untuk password, gunakan **blender yang sengaja lambat** (bcrypt/argon2) agar penjahat tidak bisa mencoba miliaran tebakan per detik.',
        '**Encryption** seperti **brankas**: data dikunci dan bisa dibuka lagi oleh pemegang kunci. Cocok untuk data yang perlu dibaca kembali (nomor KTP, nomor rekening).',
        '**Digital signature** seperti **stempel lilin kerajaan**: siapa pun bisa memeriksa keasliannya, tapi hanya raja yang bisa membuatnya. Cocok untuk memastikan webhook benar-benar dari payment gateway dan isinya tidak diubah.',
        'Dan semua itu tidak berguna jika **kunci brankas ditempel di pintunya**, yaitu secret yang di-commit ke Git.',
      ],
      map: [
        ['Blender (satu arah)', '**Hash**: SHA-256, bcrypt, argon2id'],
        ['Blender lambat khusus password', '**Password hashing** dengan cost/work factor'],
        ['Brankas (dua arah)', '**Encryption**: AES-GCM (simetris), RSA/ECC (asimetris)'],
        ['Stempel lilin raja', '**Digital signature / HMAC**'],
        ['Kunci brankas', '**Key / secret**'],
        ['Penjaga kunci', '**KMS / Vault / secrets manager**'],
      ],
    },
    case: {
      story: 'Seorang developer tidak sengaja mem-push file `.env` ke repository publik selama 40 menit. Isinya: `APP_KEY`, password database produksi, API key payment gateway, dan secret webhook. Bot pemindai GitHub menemukannya dalam 3 menit. Investigasi lanjutan menemukan tabel `users` menyimpan PIN transaksi dalam MD5 tanpa salt, dan nomor KTP disimpan sebagai plaintext.',
      questions: [
        'Langkah apa yang harus dilakukan dalam satu jam pertama? Apakah menghapus commit cukup?',
        'Kenapa MD5 tanpa salt untuk PIN 6 digit sama saja dengan plaintext?',
        'Data mana yang perlu di-hash, mana yang perlu dienkripsi?',
        'Bagaimana desain penyimpanan secret supaya kejadian serupa berdampak minimal?',
      ],
    },
    theory: [
      {
        h: 'Hash vs encryption vs signature',
        body: 'Tiga alat dengan tujuan berbeda; salah pilih alat adalah kesalahan kriptografi paling umum.',
        points: [
          '**Hash** (SHA-256): integritas dan fingerprint. Cepat, sehingga **tidak cocok** untuk password.',
          '**Password hashing** (argon2id, bcrypt): sengaja lambat + **salt** unik per user. Laravel `Hash::make()` sudah melakukannya.',
          '**Symmetric encryption** (AES-256-GCM): satu kunci untuk enkripsi & dekripsi. Untuk data at rest (Laravel `encrypted` cast).',
          '**Asymmetric** (RSA, ECC): kunci publik & privat. Untuk pertukaran kunci dan signature.',
          '**HMAC**: signature dengan shared secret, umum untuk verifikasi webhook (`hash_hmac(\'sha256\', $payload, $secret)` + `hash_equals`).',
        ],
      },
      {
        h: 'Jangan membuat kriptografi sendiri',
        body: 'Gunakan library yang matang dan mode yang aman (AES-GCM, bukan ECB). Bandingkan signature dengan **constant-time comparison** (`hash_equals`) agar tidak bocor lewat timing. Untuk PIN pendek, hashing saja tidak cukup karena ruang tebakannya kecil (1 juta kombinasi): kombinasikan dengan rate limit/lockout dan simpan pepper di HSM/KMS bila memungkinkan.',
      },
      {
        h: 'TLS: enkripsi dalam perjalanan',
        body: 'TLS melindungi data in transit dengan sertifikat (identitas server), pertukaran kunci, dan enkripsi simetris. Praktik baik: hanya TLS 1.2/1.3, HSTS, perpanjangan sertifikat otomatis, dan TLS juga untuk koneksi **internal** (aplikasi ↔ database) jika jaringan tidak sepenuhnya tepercaya.',
      },
      {
        h: 'Secrets management dan rotasi',
        body: 'Secret tidak boleh ada di kode, image Docker, atau Git. Simpan di **secrets manager** (Vault, AWS Secrets Manager, GitLab CI variables yang di-mask), beri akses **least privilege**, dan rancang agar bisa **dirotasi** tanpa downtime (aplikasi menerima dua kunci selama masa transisi).',
        points: [
          'Pasang pre-commit hook + secret scanning di CI (gitleaks, trufflehog).',
          'Envelope encryption: data dienkripsi dengan data key; data key dienkripsi dengan master key di KMS.',
          'Jika secret bocor: **revoke & rotate dulu**, baru bersihkan history. Anggap secret yang pernah publik sudah dikompromikan.',
        ],
      },
    ],
    diagram: {
      title: 'Pilih alat kriptografi sesuai kebutuhan',
      rows: [['❓ Apa kebutuhanmu?'], ['Verifikasi password', 'Baca lagi data sensitif', 'Pastikan pesan asli'], [['argon2id / bcrypt\n+ salt', 'good'], ['AES-256-GCM\nkunci di KMS', 'good'], ['HMAC / signature\nhash_equals', 'good']]],
      edges: [['❓ Apa kebutuhanmu?', 'Verifikasi password'], ['❓ Apa kebutuhanmu?', 'Baca lagi data sensitif'], ['❓ Apa kebutuhanmu?', 'Pastikan pesan asli'], ['Verifikasi password', 'argon2id / bcrypt\n+ salt', 'hash lambat'], ['Baca lagi data sensitif', 'AES-256-GCM\nkunci di KMS', 'enkripsi'], ['Pastikan pesan asli', 'HMAC / signature\nhash_equals', 'tanda tangan']],
    },
    experiment: {
      goal: 'Membuktikan kenapa hash cepat berbahaya untuk password, lalu menerapkan hashing, enkripsi field, verifikasi webhook, dan rotasi secret.',
      steps: [
        'Buat 1.000 PIN 6 digit yang di-hash MD5. Tulis skrip brute force dan ukur waktu untuk memecah semuanya. Ulangi dengan bcrypt cost 12 untuk 10 PIN saja; ekstrapolasikan.',
        'Migrasikan password/PIN ke argon2id dengan strategi rehash saat login (`Hash::needsRehash`).',
        'Enkripsi kolom nomor KTP dengan cast `encrypted`, tambahkan kolom `ktp_hash` (HMAC) untuk pencarian exact match.',
        'Implementasikan verifikasi signature webhook HMAC dengan `hash_equals` dan toleransi timestamp (anti-replay).',
        'Simulasikan rotasi `APP_KEY` memakai `APP_PREVIOUS_KEYS` (Laravel 11+) dan pasang gitleaks di pre-commit.',
      ],
      code: {
        lang: 'php',
        src: `// Verifikasi webhook payment gateway
public function handle(Request $request)
{
    $ts  = (int) $request->header('X-Timestamp');
    $sig = (string) $request->header('X-Signature');
    abort_if(abs(time() - $ts) > 300, 401, 'stale');                 // anti-replay

    $expected = hash_hmac('sha256', $ts . '.' . $request->getContent(), config('services.pg.webhook_secret'));
    abort_unless(hash_equals($expected, $sig), 401, 'bad signature'); // constant-time

    // ... proses event secara idempotent (lihat Minggu 30)
}

// Model
protected function casts(): array
{
    return ['ktp_number' => 'encrypted', 'pin' => 'hashed'];
}`,
      },
      expected: 'MD5 6 digit pecah dalam hitungan detik; bcrypt membuatnya tidak praktis. Data sensitif terenkripsi, webhook palsu ditolak, dan secret bisa dirotasi tanpa downtime.',
    },
    pitfalls: [
      'Memakai SHA-256/MD5 biasa untuk password.',
      'Menyimpan kunci enkripsi di database yang sama dengan data terenkripsinya.',
      'Hanya menghapus file `.env` dari commit terbaru tanpa merotasi secret yang sudah bocor.',
    ],
    quiz: [
      { q: 'Algoritma yang tepat untuk menyimpan password adalah…', options: ['SHA-256', 'MD5 + salt', 'argon2id atau bcrypt', 'AES-256'], answer: 2, why: 'Password hashing harus lambat dan ber-salt untuk menahan brute force.' },
      { q: 'Nomor KTP perlu ditampilkan kembali ke petugas verifikasi. Simpan dengan…', options: ['Hashing', 'Encryption dengan kunci yang dikelola terpisah', 'Base64', 'Plaintext dengan akses terbatas'], answer: 1, why: 'Data yang harus dibaca ulang perlu enkripsi; base64 hanyalah encoding, bukan pengamanan.' },
      { q: 'Kenapa memakai `hash_equals` alih-alih `===` untuk membandingkan signature?', options: ['Lebih cepat', 'Mencegah timing attack', 'Mendukung unicode', 'Wajib di PHP 8'], answer: 1, why: 'Perbandingan biasa berhenti di karakter pertama yang berbeda, sehingga waktu responsnya membocorkan informasi.' },
      { q: 'API key produksi sempat ter-push ke repo publik. Langkah pertama yang benar adalah…', options: ['Force push untuk menghapus commit', 'Revoke dan rotasi key tersebut segera', 'Menjadikan repo private', 'Menunggu apakah ada penyalahgunaan'], answer: 1, why: 'Anggap secret sudah dikompromikan; menghapus history tidak membatalkan salinan yang sudah diambil.' },
      { q: 'Envelope encryption berarti…', options: ['Data dienkripsi dua kali dengan kunci yang sama', 'Data dienkripsi dengan data key, dan data key dienkripsi oleh master key di KMS', 'Mengenkripsi email', 'Mengompres sebelum enkripsi'], answer: 1, why: 'Master key tidak pernah meninggalkan KMS; rotasi dan kontrol akses menjadi lebih mudah.' },
    ],
  },
  {
    title: 'Threat Modeling',
    summary: 'STRIDE, data flow diagram, trust boundary, attack tree, least privilege, dan defense in depth: memikirkan serangan sebelum kode ditulis.',
    brief: { case: 'Sistem memiliki attack surface yang tidak diketahui', theory: 'STRIDE, DFD, trust boundary, attack tree, least privilege, defense in depth', experiment: 'Threat modeling terhadap financial transaction system', assessment: 'Threat model dan mitigation plan' },
    analogy: {
      emoji: '🏰',
      title: 'Merancang pertahanan istana',
      story: [
        'Arsitek istana tidak menunggu serangan datang untuk memikirkan pertahanan. Ia menggambar **denah**: di mana gerbang, jalur logistik, gudang emas. Lalu ia bertanya dari sudut pandang musuh: "Kalau saya penyerang, lewat mana saya masuk?" Itulah **threat modeling**.',
        'Ia menandai **garis batas kepercayaan**: di luar parit semua orang dicurigai, di dalam benteng hanya prajurit, di ruang harta hanya bendahara. Setiap kali sesuatu melewati garis itu (**trust boundary**), harus ada pemeriksaan.',
        'Dan ia tidak bergantung pada satu tembok. Ada parit, tembok, gerbang, penjaga, pintu brankas: **defense in depth**. Jika satu lapisan jebol, lapisan berikutnya masih menahan. Setiap penjaga juga hanya diberi kunci yang benar-benar ia butuhkan: **least privilege**.',
      ],
      map: [
        ['Denah istana', '**Data Flow Diagram (DFD)**'],
        ['Garis parit dan tembok', '**Trust boundary**'],
        ['Berpikir sebagai musuh', '**STRIDE** per elemen DFD'],
        ['Peta jalur serangan bercabang', '**Attack tree**'],
        ['Parit + tembok + penjaga + brankas', '**Defense in depth**'],
        ['Penjaga hanya pegang kunci tugasnya', '**Least privilege**'],
      ],
    },
    case: {
      story: 'Tim akan meluncurkan fitur "transfer terjadwal" dan "API untuk partner merchant" dalam 6 minggu. Security review biasanya dilakukan seminggu sebelum rilis dengan scan otomatis, dan sering menemukan masalah desain yang terlalu mahal untuk diperbaiki. CTO meminta pendekatan yang menemukan risiko di tahap desain.',
      questions: [
        'Komponen dan aliran data apa yang perlu digambar untuk dua fitur ini?',
        'Di mana trust boundary-nya?',
        'Ancaman apa yang mungkin muncul untuk setiap kategori STRIDE?',
        'Bagaimana memprioritaskan mitigasi jika waktunya terbatas?',
      ],
    },
    theory: [
      {
        h: 'Empat pertanyaan threat modeling',
        body: 'Kerangka sederhana yang dipopulerkan Adam Shostack: (1) **Apa yang sedang kita bangun?** (DFD), (2) **Apa yang bisa salah?** (STRIDE, attack tree), (3) **Apa yang akan kita lakukan?** (mitigasi, terima risiko, transfer risiko), (4) **Apakah kita sudah cukup baik?** (review, verifikasi). Lakukan saat desain, dan ulangi saat arsitektur berubah.',
      },
      {
        h: 'DFD dan trust boundary',
        body: 'DFD menggambarkan **external entity** (user, partner, payment gateway), **process** (API, worker), **data store** (DB, Redis, S3), dan **data flow** di antaranya. **Trust boundary** digambar di tempat tingkat kepercayaan berubah: internet → API gateway, API → database, sistem kita → pihak ketiga. Hampir semua ancaman menarik terjadi di aliran data yang **melintasi** trust boundary.',
      },
      {
        h: 'STRIDE',
        body: 'Gunakan STRIDE sebagai checklist untuk setiap elemen DFD.',
        points: [
          '**S**poofing (memalsukan identitas) → authentication, MFA, signature.',
          '**T**ampering (mengubah data) → integritas, signature, validasi server-side.',
          '**R**epudiation (menyangkal perbuatan) → audit log yang tidak bisa diubah.',
          '**I**nformation disclosure (kebocoran) → enkripsi, authorization, minimisasi data.',
          '**D**enial of service → rate limit, kuota, timeout, autoscaling.',
          '**E**levation of privilege → least privilege, authorization di setiap layer.',
        ],
      },
      {
        h: 'Prioritas: risiko = kemungkinan × dampak',
        body: 'Tidak semua ancaman dimitigasi. Nilai setiap ancaman berdasarkan **kemungkinan** dan **dampak**, lalu putuskan: mitigasi, terima (dengan alasan tertulis), atau transfer (asuransi, kontrak). **Attack tree** membantu melihat jalur termurah bagi penyerang: memblokir jalur termurah sering paling efektif. Hasil akhirnya adalah dokumen threat model + daftar tiket mitigasi yang bisa dilacak.',
      },
    ],
    diagram: {
      title: 'DFD sederhana dengan trust boundary',
      rows: [['👤 Customer', '🤝 Partner merchant'], [['🚪 API Gateway\n— trust boundary —', 'warn']], [['💸 Transfer service', 'accent'], ['⏰ Scheduler worker', 'accent']], ['🗄️ DB transaksi', ['🏦 Bank / PG\n— trust boundary —', 'warn']]],
      edges: [['👤 Customer', '🚪 API Gateway\n— trust boundary —', 'S, T, D'], ['🤝 Partner merchant', '🚪 API Gateway\n— trust boundary —', 'S, E'], ['🚪 API Gateway\n— trust boundary —', '💸 Transfer service'], ['⏰ Scheduler worker', '💸 Transfer service', 'E'], ['💸 Transfer service', '🗄️ DB transaksi', 'T, I'], ['💸 Transfer service', '🏦 Bank / PG\n— trust boundary —', 'S, R']],
      caption: 'Label pada panah = kategori STRIDE yang perlu dianalisis di aliran tersebut.',
    },
    experiment: {
      goal: 'Membuat threat model lengkap untuk Enterprise Financial Transaction System dan menerjemahkannya menjadi mitigation plan.',
      steps: [
        'Gambar DFD level 1 project utama (gunakan draw.io atau Threat Dragon): entity, process, store, flow, trust boundary.',
        'Untuk setiap flow yang melintasi trust boundary, isi tabel STRIDE: ancaman, skenario konkret, dampak, kemungkinan.',
        'Buat satu attack tree untuk tujuan "mencuri uang dari akun orang lain".',
        'Beri skor risiko (1–5 × 1–5), lalu tetapkan mitigasi dan pemilik untuk 10 risiko teratas.',
        'Verifikasi: pilih 3 mitigasi dan buat test atau bukti bahwa mitigasinya bekerja.',
      ],
      code: {
        lang: 'markdown',
        src: `| # | Elemen/Flow              | STRIDE | Ancaman                                            | L | I | Skor | Mitigasi                                  | Status |
|---|--------------------------|--------|----------------------------------------------------|---|---|------|-------------------------------------------|--------|
| 1 | Partner → API            | S      | API key partner dicuri dan dipakai transfer        | 3 | 5 | 15   | mTLS + IP allowlist + scope per key       | TODO   |
| 2 | Scheduler → Transfer     | E      | Job bisa transfer dari akun mana pun               | 2 | 5 | 10   | Job membawa user_id, policy dicek ulang   | DONE   |
| 3 | Customer → API /transfer | T      | Nominal diubah di client                           | 4 | 4 | 16   | Hitung ulang di server, signature payload | DONE   |
| 4 | Transfer → audit log     | R      | Admin menyangkal mengubah limit                    | 2 | 4 | 8    | Append-only audit log + hash chain        | TODO   |`,
      },
      expected: 'Dokumen threat model yang bisa dipresentasikan, berisi DFD, analisis STRIDE, attack tree, dan backlog mitigasi berprioritas dengan pemilik dan status.',
    },
    pitfalls: [
      'Threat modeling sekali lalu dilupakan. Ulangi setiap ada perubahan arsitektur besar.',
      'Berfokus pada serangan canggih dan melupakan yang paling murah (credential stuffing, IDOR, secret bocor).',
      'Daftar ancaman tanpa pemilik dan tenggat: tidak ada yang benar-benar dimitigasi.',
    ],
    quiz: [
      { q: 'Kategori STRIDE untuk "admin menyangkal telah mengubah limit transfer" adalah…', options: ['Spoofing', 'Tampering', 'Repudiation', 'Elevation of privilege'], answer: 2, why: 'Repudiation: pelaku menyangkal perbuatannya; mitigasinya audit log yang kuat.' },
      { q: 'Trust boundary sebaiknya digambar…', options: ['Di setiap fungsi', 'Di tempat tingkat kepercayaan data atau aktor berubah', 'Hanya di firewall', 'Di sekitar database saja'], answer: 1, why: 'Ancaman paling banyak muncul saat data melintasi batas kepercayaan.' },
      { q: 'Defense in depth berarti…', options: ['Satu kontrol keamanan yang sangat kuat', 'Beberapa lapisan kontrol sehingga kegagalan satu lapisan tidak langsung berakibat fatal', 'Menyembunyikan arsitektur', 'Mengenkripsi semua data dua kali'], answer: 1, why: 'Lapisan berlapis memberikan ketahanan terhadap kegagalan kontrol tunggal.' },
      { q: 'Waktu terbaik melakukan threat modeling adalah…', options: ['Setelah insiden', 'Seminggu sebelum rilis', 'Saat desain, dan diulang ketika arsitektur berubah', 'Setahun sekali'], answer: 2, why: 'Perbaikan desain paling murah dilakukan sebelum kode ditulis.' },
      { q: 'Worker penjadwal transfer memakai akun database dengan hak superuser. Prinsip yang dilanggar…', options: ['Defense in depth', 'Least privilege', 'Non-repudiation', 'Availability'], answer: 1, why: 'Setiap komponen seharusnya hanya punya hak minimum yang dibutuhkannya.' },
    ],
  },
]
