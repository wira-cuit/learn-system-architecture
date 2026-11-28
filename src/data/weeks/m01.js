// Bulan 1 — Computer Science & Software Engineering Fundamentals
export default [
  {
    title: 'Computer Architecture',
    summary: 'Apa yang sebenarnya terjadi di CPU, RAM, dan disk ketika satu baris kodemu dijalankan, dan kenapa kode sederhana bisa tetap lambat.',
    brief: { case: 'API lambat meski kode sederhana', theory: 'CPU, RAM, cache, instruction cycle, I/O', experiment: 'Profiling program CPU-bound dan I/O-bound', assessment: 'Jelaskan sumber bottleneck' },
    analogy: {
      emoji: '👨‍🍳',
      title: 'Dapur restoran dan seorang koki',
      story: [
        'Bayangkan sebuah dapur restoran. **Koki** (CPU) sangat cepat memotong dan memasak, tapi ia hanya bisa mengerjakan bahan yang ada di dekatnya. Di **talenan** tepat di depannya (register & cache L1) ada bahan yang sedang dipakai. Di **meja dapur** (RAM) ada bahan untuk pesanan hari ini. Di **gudang belakang** (disk/SSD) ada stok bulanan.',
        'Mengambil bahan dari talenan butuh 1 detik. Dari meja dapur 1–2 menit. Dari gudang? Bisa 1 hari! Dan kalau bahan harus dipesan dari **supplier luar kota** (network/database lain), lebih lama lagi. Koki yang sangat cepat pun akan terlihat lambat kalau sebagian besar waktunya dihabiskan **menunggu bahan datang**.',
        'Inilah kunci minggu ini: kode lambat jarang karena CPU-nya kurang cepat. Lebih sering karena CPU **menunggu**: menunggu data dari RAM, disk, atau jaringan.',
      ],
      map: [
        ['Koki', '**CPU core**: mengeksekusi instruksi'],
        ['Talenan di depan koki', '**Register & L1/L2/L3 cache**: super cepat, super kecil'],
        ['Meja dapur', '**RAM**: cepat, tapi ±100× lebih lambat dari cache'],
        ['Gudang belakang', '**SSD/Disk**: besar, tapi ribuan kali lebih lambat'],
        ['Supplier luar kota', '**Network I/O**: database, API pihak ketiga'],
        ['Resep langkah demi langkah', '**Instruction cycle**: fetch → decode → execute'],
      ],
    },
    case: {
      story: 'Tim kamu punya endpoint `GET /reports/daily` yang kodenya hanya 30 baris: ambil data transaksi, jumlahkan, kembalikan JSON. Di laptop developer responsnya 80 ms. Di produksi, saat data sudah 2 juta baris, respons jadi 9 detik dan CPU server hanya terpakai 15%. Developer junior mengusulkan: **upgrade server ke CPU yang lebih banyak**. Manajer bertanya: apakah itu akan menyelesaikan masalah?',
      questions: [
        'Kalau CPU hanya 15%, apa yang sebenarnya dilakukan server selama 9 detik itu?',
        'Bagaimana cara membedakan program yang **CPU-bound** dengan program yang **I/O-bound**?',
        'Apakah upgrade CPU akan membantu? Kapan iya, kapan tidak?',
        'Data apa yang perlu kamu kumpulkan sebelum mengambil keputusan?',
      ],
    },
    theory: [
      {
        h: 'Hierarki memori: semakin dekat, semakin cepat (dan semakin kecil)',
        body: 'CPU modern bisa mengeksekusi miliaran instruksi per detik, tapi data harus diangkut ke CPU dulu. Karena memori cepat itu mahal, komputer memakai **hierarki**: register → L1 → L2 → L3 cache → RAM → SSD → network. Setiap turun satu tingkat, kapasitas naik tapi latensi naik drastis.',
        points: [
          'Akses L1 cache ≈ **1 ns**, RAM ≈ **100 ns**, baca SSD acak ≈ **100 µs** (100.000 ns), round-trip ke datacenter lain ≈ **50–150 ms**.',
          'Jika 1 ns kita perbesar jadi 1 detik: RAM = 1,5 menit, SSD = 1 hari, network antar-benua = 4 tahun.',
          '**Locality**: data yang berdekatan di memori (array) jauh lebih cepat diproses daripada data yang tersebar (linked list, pointer chasing), karena cache memuat data per blok (cache line ±64 byte).',
        ],
      },
      {
        h: 'Instruction cycle: cara CPU membaca resep',
        body: 'Setiap instruksi melewati siklus **fetch** (ambil instruksi dari memori) → **decode** (pahami maksudnya) → **execute** (kerjakan di ALU) → **write back** (simpan hasil). CPU modern menjalankan banyak instruksi secara bertumpuk (**pipelining**) dan menebak cabang `if` (**branch prediction**) agar tidak menganggur.\n\nKetika data yang dibutuhkan tidak ada di cache (**cache miss**), pipeline harus berhenti menunggu RAM. Inilah sebabnya dua program dengan jumlah instruksi sama bisa punya kecepatan sangat berbeda.',
      },
      {
        h: 'CPU-bound vs I/O-bound',
        body: 'Program **CPU-bound** lambat karena perhitungannya berat (enkripsi, kompresi, resize gambar, loop besar). Ciri: CPU mendekati 100%. Solusinya: algoritma lebih efisien, paralelisme, CPU lebih cepat.\n\nProgram **I/O-bound** lambat karena menunggu (query database, baca file, panggil API). Ciri: CPU rendah tapi respons lambat. Upgrade CPU hampir tidak membantu. Solusinya: kurangi jumlah/ukuran I/O, gunakan index, cache, batching, atau I/O asinkron.',
        points: [
          'Mayoritas aplikasi web bisnis adalah **I/O-bound**.',
          'Gunakan `time` di Linux: jika `real` jauh lebih besar dari `user + sys`, program banyak menunggu I/O.',
        ],
      },
      {
        h: 'Perjalanan satu HTTP request',
        body: 'Ketika request masuk: kartu jaringan (NIC) menerima paket → kernel menyusunnya → web server (Nginx/PHP-FPM) membaca dari socket → kode aplikasi berjalan di CPU → query dikirim ke database via network → database membaca dari buffer di RAM atau dari disk → hasil kembali → JSON diserialisasi → dikirim balik. Setiap panah adalah tempat waktu bisa hilang. Engineer yang baik bisa menunjuk **di panah mana** waktu itu habis.',
      },
    ],
    diagram: {
      title: 'Hierarki memori (latensi kira-kira)',
      rows: [[['⚙️ CPU Register\n< 1 ns', 'accent']], ['L1 Cache\n~1 ns', 'L2 Cache\n~4 ns', 'L3 Cache\n~15 ns'], ['🧠 RAM\n~100 ns'], ['💾 SSD\n~100 µs', '🌐 Network\n~1–100 ms']],
      edges: [['⚙️ CPU Register\n< 1 ns', 'L2 Cache\n~4 ns'], ['L2 Cache\n~4 ns', '🧠 RAM\n~100 ns', 'cache miss'], ['🧠 RAM\n~100 ns', '💾 SSD\n~100 µs', 'page fault'], ['🧠 RAM\n~100 ns', '🌐 Network\n~1–100 ms', 'I/O call']],
      caption: 'Setiap turun satu tingkat, kapasitas membesar tapi waktu tunggu melonjak berlipat-lipat.',
    },
    experiment: {
      goal: 'Buktikan sendiri perbedaan CPU-bound dan I/O-bound, lalu belajar membaca hasil profiling.',
      steps: [
        'Buat dua script: (A) menghitung bilangan prima sampai 5 juta, (B) memanggil `sleep`/HTTP request 50× berurutan.',
        'Jalankan masing-masing dengan `time` dan catat `real`, `user`, `sys`.',
        'Buka `htop` di terminal lain saat script berjalan. Amati penggunaan CPU.',
        'Ubah script B agar request dikirim secara paralel (goroutine di Go atau `Http::pool` di Laravel). Bandingkan waktunya.',
        'Cache locality: buat matriks `[4096][4096]int64`, jumlahkan baris-demi-baris vs kolom-demi-kolom dengan `go test -bench`. Catat rasionya.',
        'Branch prediction: jumlahkan elemen ≥ 128 dari 10 juta angka acak, lalu ulangi setelah array diurutkan (`slices.Sort`). Jangan hitung waktu sorting-nya.',
        'Jika memakai Linux, jalankan `perf stat -e cache-misses,branch-misses` untuk tiap versi dan hubungkan angkanya dengan hasil benchmark.',
      ],
      code: {
        lang: 'go',
        src: `package main

import (
	"fmt"
	"net/http"
	"time"
)

func cpuBound() int { // A: hitung prima
	count := 0
	for n := 2; n < 5_000_000; n++ {
		prime := true
		for d := 2; d*d <= n; d++ {
			if n%d == 0 { prime = false; break }
		}
		if prime { count++ }
	}
	return count
}

func ioBound() { // B: 20 request berurutan
	for i := 0; i < 20; i++ {
		resp, err := http.Get("https://httpbin.org/delay/0")
		if err == nil { resp.Body.Close() }
	}
}

func main() {
	t := time.Now(); fmt.Println("prima:", cpuBound(), time.Since(t))
	t = time.Now(); ioBound(); fmt.Println("io:", time.Since(t))
}`,
      },
      expected: 'Script A: CPU mendekati 100% dan `user` ≈ `real`. Script B: CPU hampir 0%, `real` jauh lebih besar dari `user`. Versi paralel B jauh lebih cepat tanpa mengubah CPU.',
    },
    pitfalls: [
      'Langsung **upgrade server** tanpa mengukur. Seringkali masalahnya I/O, bukan CPU.',
      'Mengira **rata-rata CPU rendah** berarti sistem sehat. Bisa saja satu core 100% sementara core lain menganggur.',
      'Mengoptimasi kode yang hanya makan 2% waktu, sementara query yang makan 90% waktu tidak disentuh. **Ukur dulu, baru optimasi.**',
    ],
    quiz: [
      { q: 'Server API memiliki CPU 15% tapi respons 9 detik. Kemungkinan terbesar penyebabnya adalah…', options: ['CPU terlalu lambat', 'Program menunggu I/O (database/network/disk)', 'RAM terlalu besar', 'Bahasa pemrograman yang dipakai lambat'], answer: 1, why: 'CPU rendah + respons lambat adalah ciri khas I/O-bound: CPU menganggur karena menunggu data.' },
      { q: 'Urutan dari tercepat ke paling lambat yang benar adalah…', options: ['RAM → L1 cache → SSD → Network', 'L1 cache → RAM → SSD → Network antar-benua', 'SSD → RAM → L1 cache → Network', 'Network → SSD → RAM → L1'], answer: 1, why: 'Semakin dekat ke CPU semakin cepat: L1 (~1 ns), RAM (~100 ns), SSD (~100 µs), network (ms).' },
      { q: 'Mengapa iterasi array berurutan biasanya lebih cepat dari linked list dengan jumlah elemen sama?', options: ['Array memakai lebih sedikit instruksi CPU', 'Array memanfaatkan cache locality: elemen berdekatan ikut termuat dalam satu cache line', 'Linked list selalu disimpan di disk', 'Compiler tidak bisa mengoptimasi linked list'], answer: 1, why: 'Cache memuat blok memori (±64 byte). Elemen array yang bersebelahan ikut terbawa, sedangkan node linked list tersebar dan sering menyebabkan cache miss.' },
      { q: 'Hasil `time`: real 12s, user 0.4s, sys 0.1s. Kesimpulannya?', options: ['Program CPU-bound berat', 'Program sebagian besar waktunya menunggu (I/O-bound)', 'Program mengalami memory leak', 'Program berjalan paralel di banyak core'], answer: 1, why: 'Waktu CPU (user+sys) hanya 0,5 detik dari 12 detik. Sisanya dihabiskan menunggu.' },
      { q: 'Untuk API yang I/O-bound karena 200 query berurutan, solusi paling tepat pertama kali adalah…', options: ['Menambah core CPU', 'Mengurangi jumlah query (batching/join/index) atau menjalankannya paralel bila independen', 'Menulis ulang dalam bahasa assembly', 'Menambah RAM'], answer: 1, why: 'Bottleneck-nya waktu tunggu I/O, jadi kurangi jumlah/biaya I/O. CPU lebih banyak tidak mengurangi waktu tunggu.' },
    ],
  },
  {
    title: 'Operating System',
    summary: 'Process, thread, scheduling, stack dan heap: bagaimana OS membagi satu komputer untuk ribuan pekerjaan sekaligus, dan bagaimana memory leak membuat server hang.',
    brief: { case: 'Server mengalami memory leak dan hang', theory: 'Process, thread, scheduling, context switching, stack, heap', experiment: 'Simulasi thread dan penggunaan memori', assessment: 'Analisis process vs thread' },
    analogy: {
      emoji: '🏢',
      title: 'Gedung kantor dan para karyawannya',
      story: [
        'Bayangkan OS sebagai **pengelola gedung kantor**. Setiap **process** adalah satu perusahaan penyewa: punya ruangan sendiri, berkas sendiri, kunci sendiri. Perusahaan A tidak bisa masuk ke ruangan perusahaan B. Ini yang disebut **isolasi memori**.',
        'Di dalam satu perusahaan ada beberapa **karyawan** (thread). Mereka berbagi ruangan dan lemari arsip yang sama (heap), tapi masing-masing punya **buku catatan pribadi** di mejanya (stack). Karena berbagi lemari, mereka bisa bekerja sama dengan cepat, tapi juga bisa saling mengacak berkas kalau tidak berkoordinasi.',
        'Hanya ada beberapa **ruang rapat** (core CPU). Pengelola gedung (**scheduler**) bergiliran memberi jatah waktu. Setiap ganti orang, ruang rapat harus dibereskan dan berkas orang berikutnya disiapkan: itu **context switch**, dan itu tidak gratis.',
        'Lalu **memory leak**? Seperti karyawan yang terus mengambil lemari arsip baru tapi tidak pernah mengembalikannya. Lama-lama gedung penuh, dan semua orang tidak bisa bekerja.',
      ],
      map: [
        ['Perusahaan penyewa', '**Process**: ruang memori terisolasi'],
        ['Karyawan', '**Thread**: unit eksekusi di dalam process'],
        ['Lemari arsip bersama', '**Heap**: memori dinamis, dipakai bersama antar thread'],
        ['Buku catatan pribadi', '**Stack**: variabel lokal & call frame per thread'],
        ['Ruang rapat', '**CPU core**'],
        ['Pengelola jadwal ruang', '**Scheduler** OS'],
        ['Lemari yang tak pernah dikembalikan', '**Memory leak**'],
      ],
    },
    case: {
      story: 'Setiap Senin pagi, server worker yang memproses notifikasi harus di-restart manual karena hang. Grafik memori menunjukkan pola **gergaji naik**: dari 300 MB setelah restart, naik perlahan sampai 7,8 GB dalam 5 hari, lalu server mulai swapping dan akhirnya OOM killer mematikan proses. Tidak ada error di log aplikasi.',
      questions: [
        'Mengapa memori bisa terus naik padahal tidak ada error?',
        'Apa itu **swapping** dan kenapa membuat server terasa hang, bukan langsung mati?',
        'Di bagian kode mana biasanya leak bersembunyi pada worker jangka panjang?',
        'Restart berkala itu solusi atau hanya mitigasi? Apa risikonya?',
      ],
    },
    theory: [
      {
        h: 'Process vs Thread',
        body: '**Process** adalah program yang sedang berjalan, lengkap dengan ruang memori virtual sendiri, file descriptor, dan minimal satu thread. **Thread** adalah jalur eksekusi di dalam process. Thread dalam satu process berbagi heap dan kode, tapi punya stack dan register sendiri.',
        points: [
          'Process: terisolasi (satu crash tidak menjatuhkan yang lain), tapi lebih berat dibuat dan komunikasi antar-process lebih mahal (IPC).',
          'Thread: ringan dan bisa berbagi data langsung, tapi rawan **race condition** dan satu thread crash bisa menjatuhkan seluruh process.',
          'PHP-FPM memakai model **multi-process** (tiap worker satu process). Go memakai **goroutine**: thread super ringan (±2 KB stack awal) yang dijadwalkan runtime Go di atas beberapa thread OS.',
        ],
      },
      {
        h: 'Stack vs Heap',
        body: '**Stack** menyimpan variabel lokal dan alamat kembali fungsi. Dialokasikan dan dibersihkan otomatis saat fungsi masuk/keluar: sangat cepat, tapi ukurannya terbatas (rekursi terlalu dalam → **stack overflow**).\n\n**Heap** menyimpan objek yang umurnya lebih panjang dari satu fungsi (objek, array dinamis, cache). Dialokasikan saat dibutuhkan dan dibersihkan oleh programmer (C) atau **garbage collector** (Go, PHP, Java). Memory leak terjadi di heap: objek masih **direferensikan** sehingga GC tidak boleh membuangnya, padahal sudah tidak dipakai.',
        points: [
          'Penyebab leak klasik: array/map global yang terus ditambah, cache tanpa batas ukuran/TTL, event listener yang tidak dilepas, goroutine yang macet selamanya.',
          'Di Laravel queue worker (proses jangka panjang), static property dan singleton yang menumpuk data adalah tersangka utama.',
        ],
      },
      {
        h: 'Scheduling dan context switching',
        body: 'Karena thread jauh lebih banyak dari core, scheduler memberi tiap thread **time slice** (beberapa milidetik), lalu menggantinya. Saat berganti, register dan state disimpan lalu dimuat untuk thread berikutnya: **context switch** (±1–5 µs, plus cache jadi dingin).\n\nThread yang menunggu I/O masuk status **blocked** dan tidak memakai CPU. Terlalu banyak thread aktif → waktu habis untuk berganti-ganti, bukan bekerja (**thrashing**).',
      },
      {
        h: 'Virtual memory dan swapping',
        body: 'Setiap process melihat ruang alamat virtual yang seolah-olah besar dan miliknya sendiri. OS memetakan halaman (page, ±4 KB) virtual ke RAM fisik. Kalau RAM habis, halaman yang jarang dipakai dipindah ke disk (**swap**). Karena disk ribuan kali lebih lambat, sistem yang swapping terasa **hang**. Jika swap pun habis, Linux menjalankan **OOM killer** yang membunuh process pemakai memori terbesar.',
      },
    ],
    diagram: {
      title: 'Satu process, banyak thread',
      rows: [[['📦 Process (ruang memori terisolasi)', 'accent']], ['🧵 Thread 1\nstack sendiri', '🧵 Thread 2\nstack sendiri', '🧵 Thread 3\nstack sendiri'], [['🗃️ Heap bersama\nobjek, cache, koneksi', 'warn']], ['⚙️ Core 1', '⚙️ Core 2']],
      edges: [['📦 Process (ruang memori terisolasi)', '🧵 Thread 1\nstack sendiri'], ['📦 Process (ruang memori terisolasi)', '🧵 Thread 2\nstack sendiri'], ['📦 Process (ruang memori terisolasi)', '🧵 Thread 3\nstack sendiri'], ['🧵 Thread 1\nstack sendiri', '🗃️ Heap bersama\nobjek, cache, koneksi'], ['🧵 Thread 2\nstack sendiri', '🗃️ Heap bersama\nobjek, cache, koneksi'], ['🧵 Thread 3\nstack sendiri', '🗃️ Heap bersama\nobjek, cache, koneksi'], ['🗃️ Heap bersama\nobjek, cache, koneksi', '⚙️ Core 1', 'scheduler', 'dashed'], ['🗃️ Heap bersama\nobjek, cache, koneksi', '⚙️ Core 2', '', 'dashed']],
      caption: 'Thread berbagi heap: cepat untuk berbagi data, tapi butuh koordinasi agar tidak saling menimpa.',
    },
    experiment: {
      goal: 'Melihat langsung biaya process vs thread, dan mereproduksi memory leak lalu menemukannya dengan profiler.',
      steps: [
        'Di Go, jalankan 100.000 goroutine yang masing-masing `time.Sleep(10 * time.Second)`. Catat memori (`runtime.ReadMemStats`). Bandingkan dengan membuat 1.000 process (`exec.Command`).',
        'Buat worker yang setiap memproses job menambahkan payload ke `map` global tanpa pernah menghapus. Jalankan 1 juta job.',
        'Pantau RSS dengan `ps -o rss,cmd -p <pid>` setiap 5 detik. Gambar grafiknya.',
        'Aktifkan `net/http/pprof`, ambil dua snapshot heap berjarak beberapa menit, bandingkan dengan `go tool pprof -base heap1.pb.gz heap2.pb.gz`, dan temukan baris kode penyebab leak (`top`, `list`).',
        'Cek dari sisi OS: bandingkan VSZ, RSS, dan PSS (`/proc/<pid>/smaps_rollup`) proses tersebut, lalu jalankan di container dengan `--memory=256m` dan amati exit code 137 + log kernel saat OOM.',
        'Perbaiki dengan cache berbatas (LRU/TTL) dan ukur ulang.',
      ],
      code: {
        lang: 'go',
        src: `var seen = map[string][]byte{} // ❌ tumbuh selamanya

func handle(jobID string, payload []byte) {
	seen[jobID] = payload // tidak pernah dihapus → leak
	// ... proses job
}

// ✅ Perbaikan sederhana: simpan hanya yang perlu, beri batas
// gunakan LRU (mis. hashicorp/golang-lru) dengan kapasitas 10_000`,
      },
      expected: 'Goroutine jauh lebih hemat dari process. Versi leak menunjukkan RSS naik linear; pprof menunjuk ke baris `seen[jobID] = payload`. Setelah diperbaiki, memori naik lalu stabil (plateau).',
    },
    pitfalls: [
      'Menganggap bahasa dengan garbage collector **tidak bisa** memory leak. Bisa, selama objek masih direferensikan.',
      'Menambah thread/worker sebanyak-banyaknya. Lewat titik tertentu, context switching dan kontensi justru menurunkan throughput.',
      'Hanya mengandalkan restart berkala tanpa mencari akar masalah. Leak yang lebih cepat suatu hari akan menjatuhkan produksi di jam sibuk.',
    ],
    quiz: [
      { q: 'Apa yang dimiliki **sendiri** oleh setiap thread (tidak dibagi)?', options: ['Heap', 'Kode program', 'Stack dan register', 'File descriptor'], answer: 2, why: 'Thread berbagi heap, kode, dan file descriptor process-nya, tapi masing-masing punya stack dan register sendiri.' },
      { q: 'Grafik memori naik terus seperti gergaji dan turun hanya saat restart. Diagnosis paling mungkin?', options: ['CPU overheating', 'Memory leak di heap', 'Stack overflow', 'Disk penuh'], answer: 1, why: 'Pola naik terus tanpa turun menandakan objek tidak pernah dibebaskan: memory leak.' },
      { q: 'Mengapa server yang mulai swapping terasa hang?', options: ['CPU dimatikan oleh OS', 'Halaman memori dipindah ke disk yang ribuan kali lebih lambat dari RAM', 'Jaringan terputus', 'Garbage collector berhenti'], answer: 1, why: 'Setiap akses ke halaman yang di-swap harus menunggu disk, sehingga semua operasi melambat drastis.' },
      { q: 'Kelebihan model multi-**process** (seperti PHP-FPM) dibanding multi-thread adalah…', options: ['Lebih hemat memori', 'Komunikasi antar worker lebih cepat', 'Isolasi: satu worker crash atau leak tidak merusak worker lain', 'Tidak perlu scheduler'], answer: 2, why: 'Process punya ruang memori terpisah, jadi kegagalan terisolasi. Harganya: lebih berat dan berbagi data lebih mahal.' },
      { q: 'Di Go, kamu menemukan jumlah goroutine terus naik. Penyebab paling umum adalah…', options: ['Goroutine yang terblokir selamanya (mis. menunggu channel yang tak pernah diisi)', 'Terlalu banyak core CPU', 'Stack goroutine terlalu kecil', 'Garbage collector terlalu agresif'], answer: 0, why: 'Goroutine leak terjadi ketika goroutine menunggu sesuatu yang tidak akan pernah datang, sehingga tidak pernah selesai dan memorinya tidak dibebaskan.' },
    ],
  },
  {
    title: 'Networking',
    summary: 'TCP/IP, DNS, HTTP, TLS, dan connection lifecycle: perjalanan request dari browser ke server, dan semua titik di mana ia bisa gagal atau timeout.',
    brief: { case: 'Request gagal atau timeout', theory: 'TCP/IP, DNS, HTTP, TLS, connection lifecycle', experiment: 'curl, Wireshark, dan simulasi HTTP timeout', assessment: 'Analisis alur request' },
    analogy: {
      emoji: '📦',
      title: 'Mengirim paket lewat kurir',
      story: [
        'Kamu ingin mengirim dokumen ke "Kantor Pusat PT Maju". Pertama kamu perlu **alamat lengkapnya**: kamu buka buku alamat (DNS) yang menerjemahkan nama itu menjadi alamat jalan (IP address).',
        'Sebelum kirim dokumen penting, kamu **telepon dulu**: "Halo, siap terima?" — "Siap!" — "Oke, saya kirim." Itu **TCP 3-way handshake** (SYN, SYN-ACK, ACK). Dokumen dipecah jadi beberapa amplop bernomor; kalau ada amplop hilang, penerima minta dikirim ulang. Itu jaminan TCP: **urut dan lengkap**.',
        'Dokumen rahasia dimasukkan ke **brankas berkunci** yang hanya bisa dibuka penerima, dan penerima menunjukkan **KTP resmi** agar kamu yakin itu benar kantornya. Itu **TLS**: enkripsi + sertifikat.',
        'Isi dokumen ditulis dengan format surat resmi yang disepakati: "Perihal: GET /saldo". Itu **HTTP**. Dan kalau balasan tak kunjung datang? Kamu tidak menunggu selamanya; setelah batas waktu tertentu kamu menganggap gagal. Itu **timeout**.',
      ],
      map: [
        ['Buku alamat', '**DNS**: nama domain → IP address'],
        ['Alamat jalan', '**IP**: mengantar paket ke mesin yang tepat'],
        ['Nomor ruangan', '**Port**: aplikasi mana di mesin itu (443, 5432)'],
        ['Telepon konfirmasi + amplop bernomor', '**TCP**: koneksi andal, urut, ada retransmisi'],
        ['Brankas + KTP penerima', '**TLS**: enkripsi + verifikasi identitas server'],
        ['Format surat resmi', '**HTTP**: method, path, header, body, status code'],
        ['Batas waktu menunggu balasan', '**Timeout**: connect, read, total'],
      ],
    },
    case: {
      story: 'Setiap hari pukul 12.00–13.00, sekitar 3% request dari aplikasi mobile ke API pembayaran gagal dengan pesan "timeout". Tim backend bilang server sehat: CPU 40%, tidak ada error di log Laravel. Tim mobile bilang mereka sudah pasang timeout 30 detik. Yang menarik: request yang gagal **tidak pernah muncul** di access log Nginx.',
      questions: [
        'Kalau request tidak sampai di log Nginx, di tahap mana saja ia mungkin gagal?',
        'Apa beda **connect timeout** dan **read timeout**? Mana yang lebih mungkin di sini?',
        'Bagaimana DNS, TLS handshake, atau batas koneksi (connection limit) bisa menjadi penyebab?',
        'Data apa yang akan kamu ambil untuk membuktikan hipotesismu?',
      ],
    },
    theory: [
      {
        h: 'Lapisan jaringan (model TCP/IP)',
        body: 'Jaringan dibangun berlapis; tiap lapisan hanya peduli tugasnya sendiri.',
        points: [
          '**Link** (Ethernet/Wi-Fi): kirim frame ke perangkat tetangga.',
          '**Internet** (IP): kirim paket dari satu IP ke IP lain lewat banyak router. Tidak menjamin sampai atau urut.',
          '**Transport** (TCP/UDP): TCP menjamin data urut dan lengkap (dengan ACK & retransmisi). UDP cepat tanpa jaminan (DNS, video call).',
          '**Application** (HTTP, DNS, TLS, protokol PostgreSQL): bahasa yang dipakai aplikasi.',
        ],
      },
      {
        h: 'Connection lifecycle: biaya sebelum byte pertama',
        body: 'Request HTTPS ke server baru membutuhkan: **DNS lookup** (0–100+ ms) → **TCP handshake** (1 round-trip) → **TLS handshake** (1–2 round-trip) → baru **HTTP request/response**. Dengan RTT 50 ms, kamu bisa kehilangan 150–200 ms sebelum server mulai bekerja.\n\nItulah kenapa **keep-alive** dan **connection pooling** penting: koneksi dipakai ulang sehingga handshake tidak diulang. Koneksi yang ditutup masuk status `TIME_WAIT` beberapa saat; terlalu banyak koneksi baru bisa menghabiskan port.',
      },
      {
        h: 'HTTP dalam satu napas',
        body: 'Request = **method** (GET, POST, PUT, PATCH, DELETE) + **path** + **header** + **body**. Response = **status code** + header + body.',
        points: [
          '`2xx` sukses, `3xx` redirect, `4xx` kesalahan client (400 validasi, 401 belum login, 403 dilarang, 404 tidak ada, 429 terlalu banyak request), `5xx` kesalahan server (500, 502 bad gateway, 503 unavailable, 504 gateway timeout).',
          '**502/504** biasanya muncul di load balancer/reverse proxy ketika upstream (aplikasimu) tidak menjawab dengan benar atau tepat waktu.',
          'GET, PUT, DELETE semestinya **idempotent**; POST tidak. Ini penting saat retry (lihat Minggu 30).',
        ],
      },
      {
        h: 'Jenis timeout dan kenapa wajib ada',
        body: '**Connect timeout**: batas waktu membuat koneksi TCP (biasanya 1–5 detik). **Read timeout**: batas waktu menunggu data setelah terhubung. **Total/deadline**: batas keseluruhan operasi.\n\nTanpa timeout, satu dependency yang lambat membuat thread/worker menunggu selamanya, worker habis, dan seluruh aplikasi ikut mati. Aturan emas: **setiap panggilan network harus punya timeout**, dan timeout di lapisan luar harus lebih besar dari lapisan dalam.',
      },
    ],
    diagram: {
      title: 'Lifecycle satu request HTTPS',
      rows: [['📱 Client'], ['📖 DNS lookup', '🤝 TCP handshake', '🔐 TLS handshake'], ['⚖️ Load Balancer / Nginx'], [['🐘 App (Laravel)', 'accent'], '🗄️ Database']],
      edges: [['📱 Client', '📖 DNS lookup', '1. nama → IP'], ['📖 DNS lookup', '🤝 TCP handshake', '2'], ['🤝 TCP handshake', '🔐 TLS handshake', '3'], ['🔐 TLS handshake', '⚖️ Load Balancer / Nginx', '4. HTTP request'], ['⚖️ Load Balancer / Nginx', '🐘 App (Laravel)', 'proxy'], ['🐘 App (Laravel)', '🗄️ Database', 'query']],
      caption: 'Request yang gagal di langkah 1–3 tidak akan pernah muncul di log aplikasi. Itulah petunjuk penting dari studi kasus.',
    },
    experiment: {
      goal: 'Mengukur setiap fase request dan mensimulasikan timeout dengan sengaja.',
      steps: [
        'Ukur fase-fase request dengan `curl -w` (lihat kode). Bandingkan request pertama vs request kedua yang memakai koneksi ulang.',
        'Jalankan `dig api.github.com` dan perhatikan TTL record DNS.',
        'Buka Wireshark (filter `tcp.port == 443`), lakukan satu request, dan temukan paket SYN, SYN-ACK, ACK, serta TLS Client Hello.',
        'Buat endpoint lokal yang `sleep(10)`. Panggil dengan client ber-timeout 2 detik. Catat error yang muncul di client dan apa yang terjadi di server (apakah tetap selesai?).',
        'Tulis diagram request lifecycle lengkap di repo belajarmu.',
      ],
      code: {
        lang: 'bash',
        src: `curl -o /dev/null -s -w '
dns:        %{time_namelookup}s
tcp:        %{time_connect}s
tls:        %{time_appconnect}s
ttfb:       %{time_starttransfer}s
total:      %{time_total}s
' https://api.github.com

# Simulasi timeout: server lambat, client sabar 2 detik
curl --max-time 2 http://localhost:8000/slow`,
      },
      expected: 'Kamu bisa menunjuk berapa milidetik habis di DNS, TCP, TLS, dan server. Pada simulasi timeout, client menyerah di detik ke-2, tetapi server **tetap menyelesaikan** pekerjaannya. Ini bibit masalah duplicate payment nanti.',
    },
    pitfalls: [
      'Tidak memasang timeout pada HTTP client dan koneksi database. Default banyak library adalah **tak terbatas**.',
      'Menganggap timeout = gagal. Timeout artinya **tidak tahu**: server mungkin sudah memproses permintaanmu.',
      'Membuat koneksi baru untuk setiap request ke service lain alih-alih memakai connection pool / keep-alive.',
    ],
    quiz: [
      { q: 'Request timeout di client tapi tidak tercatat di access log Nginx. Kemungkinan gagal di tahap…', options: ['Query database', 'Serialisasi JSON di Laravel', 'DNS, TCP connect, atau TLS handshake (sebelum HTTP request diterima)', 'Rendering di sisi mobile'], answer: 2, why: 'Access log hanya mencatat request HTTP yang berhasil diterima. Kegagalan sebelum itu (DNS/TCP/TLS) tidak akan tercatat.' },
      { q: 'Mengapa memakai ulang koneksi (keep-alive/pooling) mempercepat request?', options: ['Data dikompresi lebih baik', 'Menghindari DNS lookup, TCP handshake, dan TLS handshake yang berulang', 'Server memberi prioritas lebih tinggi', 'Mengurangi ukuran header'], answer: 1, why: 'Handshake membutuhkan beberapa round-trip. Koneksi yang dipakai ulang langsung bisa mengirim HTTP request.' },
      { q: 'Client mendapat timeout setelah mengirim POST /payments. Apa kesimpulan yang **benar**?', options: ['Pembayaran pasti gagal', 'Pembayaran pasti berhasil', 'Status pembayaran tidak diketahui; server mungkin sudah memprosesnya', 'Server pasti mati'], answer: 2, why: 'Timeout hanya berarti client berhenti menunggu. Server bisa saja sudah selesai memproses dan response-nya hilang di jalan.' },
      { q: 'Status code yang tepat ketika user mengirim terlalu banyak request dalam waktu singkat adalah…', options: ['400', '403', '429', '503'], answer: 2, why: '429 Too Many Requests menandakan rate limit terlampaui.' },
      { q: 'Aturan yang baik untuk timeout berlapis (client → API → database) adalah…', options: ['Semua timeout disamakan', 'Timeout lapisan dalam lebih kecil dari lapisan luar', 'Timeout lapisan dalam lebih besar dari lapisan luar', 'Hanya lapisan terluar yang perlu timeout'], answer: 1, why: 'Jika lapisan dalam lebih lama, lapisan luar menyerah duluan sementara pekerjaan di dalam tetap berjalan sia-sia.' },
    ],
  },
  {
    title: 'Algorithm & Complexity',
    summary: 'Big O dan struktur data inti (array, hash map, tree, graph, queue): kenapa API yang cepat dengan 100 data bisa runtuh dengan 1 juta data.',
    brief: { case: 'API lambat ketika data bertambah', theory: 'Big O, array, hash map, tree, graph, queue', experiment: 'Bandingkan algoritma O(n), O(n log n), O(n²)', assessment: 'Benchmark dan justifikasi algoritma' },
    sim: 'bigo',
    analogy: {
      emoji: '📚',
      title: 'Mencari buku di perpustakaan',
      story: [
        'Kamu mencari buku "Database Internals". Cara pertama: periksa **rak satu per satu** dari ujung. Kalau ada 100 buku, mungkin 100 langkah. Kalau 1 juta buku, 1 juta langkah. Waktunya tumbuh sebanding jumlah buku: **O(n)**.',
        'Cara kedua: buku disusun **urut abjad**. Buka di tengah, "D" ada di sebelah kiri, buang separuh kanan, ulangi. 1 juta buku cukup ±20 langkah: **O(log n)**. Itulah cara kerja index database (B-Tree).',
        'Cara ketiga: pustakawan punya **katalog nomor rak**. Sebut judul, langsung tahu raknya: **O(1)**. Itulah hash map.',
        'Cara terburuk: untuk tiap buku, kamu bandingkan dengan **semua buku lain** untuk mencari duplikat. 1.000 buku = 1 juta perbandingan. 1 juta buku = 1 triliun: **O(n²)**. Kode seperti ini sering tersembunyi di dalam loop bersarang yang terlihat polos.',
      ],
      map: [
        ['Periksa rak satu per satu', '**O(n)**: linear scan / sequential scan'],
        ['Buku urut abjad, belah tengah', '**O(log n)**: binary search, index B-Tree'],
        ['Katalog nomor rak', '**O(1)**: hash map lookup'],
        ['Bandingkan tiap buku dengan semua buku', '**O(n²)**: nested loop'],
        ['Mengurutkan semua buku dulu', '**O(n log n)**: sorting yang efisien'],
      ],
    },
    case: {
      story: 'Fitur "rekonsiliasi transaksi" mencocokkan transaksi dari bank dengan transaksi internal. Saat launching, setiap hari ada 1.000 transaksi dan proses selesai dalam 0,5 detik. Setahun kemudian ada 200.000 transaksi per hari, dan proses yang sama berjalan **5,5 jam** sampai melewati jadwal batch berikutnya. Kodenya: `foreach ($bankTx as $b) { foreach ($internalTx as $i) { if ($b->ref === $i->ref) ... } }`.',
      questions: [
        'Data naik 200×, waktu naik ±40.000×. Kenapa tidak sebanding?',
        'Apa kompleksitas waktu kode di atas?',
        'Struktur data apa yang bisa mengubahnya menjadi mendekati linear?',
        'Apa harga (trade-off) yang harus dibayar dari solusi itu?',
      ],
    },
    theory: [
      {
        h: 'Big O: bahasa untuk pertumbuhan',
        body: 'Big O menjelaskan **bagaimana waktu atau memori tumbuh** ketika ukuran input (n) membesar, dengan mengabaikan konstanta. Big O tidak memberi tahu "berapa detik", tapi memberi tahu "apa yang terjadi kalau data 100× lebih banyak".',
        points: [
          '**O(1)** konstan: lookup hash map, akses array dengan index.',
          '**O(log n)** logaritmik: binary search, B-Tree index. Data 1.000× lebih banyak hanya butuh ±10 langkah tambahan.',
          '**O(n)** linear: satu loop. **O(n log n)**: sorting yang baik (merge sort, quick sort rata-rata).',
          '**O(n²)** kuadratik: nested loop. Data 10× → waktu 100×. Musuh utama skalabilitas.',
          'Jangan lupa **space complexity**: menyimpan hash map berisi 1 juta item juga memakan memori.',
        ],
      },
      {
        h: 'Struktur data inti dan kapan memakainya',
        body: 'Memilih struktur data yang tepat sering lebih berdampak daripada optimasi apa pun.',
        points: [
          '**Array/list**: akses index O(1), cari elemen O(n), sisip di tengah O(n). Bagus untuk iterasi berurutan (cache friendly).',
          '**Hash map** (PHP associative array, Go map): cari/sisip/hapus rata-rata O(1). Tidak terurut. Butuh memori ekstra.',
          '**Tree** (BST seimbang, B-Tree): cari O(log n) dan **tetap terurut**, sehingga bisa range query (`WHERE tanggal BETWEEN ...`).',
          '**Queue** (FIFO): pemrosesan berurutan, antrean job. **Stack** (LIFO): undo, call stack.',
          '**Graph**: relasi bebas (jaringan transfer antar akun, rute). Penting nanti untuk mendeteksi pola fraud (Minggu 22).',
        ],
      },
      {
        h: 'Mengubah O(n²) menjadi O(n) dengan hash map',
        body: 'Kasus rekonsiliasi: alih-alih membandingkan setiap pasangan, **bangun index** dulu. Masukkan transaksi internal ke hash map dengan key `ref` (O(n)), lalu untuk setiap transaksi bank cukup lookup (O(1) × n). Total O(n + m). Dengan 200.000 data: dari 40 miliar perbandingan menjadi ±400.000 operasi.\n\nTrade-off-nya: butuh memori untuk hash map. Jika data terlalu besar untuk memori, solusinya berpindah ke database (JOIN dengan index) atau sort-merge.',
      },
      {
        h: 'Big O bukan segalanya',
        body: 'Untuk n kecil, algoritma O(n²) dengan konstanta kecil bisa lebih cepat dari O(n log n) yang rumit. Big O menjelaskan **kecenderungan pada skala besar**. Karena itu: tebak dengan Big O, **buktikan dengan benchmark** menggunakan ukuran data yang realistis.',
      },
    ],
    diagram: {
      title: 'Rekonsiliasi: nested loop vs hash map',
      rows: [[['❌ Nested loop\nbank × internal = O(n·m)', 'bad'], ['✅ Bangun index dulu\nmap[ref] = tx', 'good']], ['200rb × 200rb\n= 40 miliar cek', 'Loop bank sekali\nlookup O(1)'], [['⏱ ±5,5 jam', 'bad'], ['⏱ < 1 detik', 'good']]],
      edges: [['❌ Nested loop\nbank × internal = O(n·m)', '200rb × 200rb\n= 40 miliar cek'], ['200rb × 200rb\n= 40 miliar cek', '⏱ ±5,5 jam'], ['✅ Bangun index dulu\nmap[ref] = tx', 'Loop bank sekali\nlookup O(1)'], ['Loop bank sekali\nlookup O(1)', '⏱ < 1 detik']],
    },
    experiment: {
      goal: 'Benchmark tiga pendekatan pada ukuran data yang berbeda dan buktikan kurva pertumbuhannya.',
      steps: [
        'Generate data dummy: n transaksi internal dan n transaksi bank dengan `ref` acak (90% cocok).',
        'Implementasikan 3 versi: (A) nested loop O(n²), (B) sort kedua list lalu two-pointer O(n log n), (C) hash map O(n).',
        'Lakukan doubling test: ukur waktu untuk n = 25.000, 50.000, 100.000, 200.000 dan hitung rasio T(2n)/T(n) setiap versi. Hentikan versi A jika lebih dari 60 detik.',
        'Plot hasilnya (spreadsheet cukup). Bandingkan dengan kurva teori.',
        'Catat juga penggunaan memori tiap versi, lalu tulis justifikasi: versi mana yang kamu pilih dan kenapa.',
      ],
      code: {
        lang: 'php',
        src: `// ❌ O(n·m)
foreach ($bankTx as $b) {
    foreach ($internalTx as $i) {
        if ($b['ref'] === $i['ref']) { $matched[] = [$b, $i]; break; }
    }
}

// ✅ O(n + m): bangun index sekali
$index = [];
foreach ($internalTx as $i) { $index[$i['ref']] = $i; }

foreach ($bankTx as $b) {
    if (isset($index[$b['ref']])) { $matched[] = [$b, $index[$b['ref']]]; }
    else { $unmatched[] = $b; }
}`,
      },
      expected: 'Versi A melonjak kuadratik (10× data ≈ 100× waktu). Versi C tumbuh hampir linear dan selesai dalam milidetik bahkan pada 100.000 data, dengan biaya memori tambahan untuk index.',
    },
    pitfalls: [
      'Menguji performa hanya dengan 10 data di laptop. Masalah kompleksitas baru terlihat di skala produksi.',
      'Nested loop tersembunyi: `in_array()` atau `array_search()` di dalam `foreach` juga O(n²).',
      'Memuat jutaan baris ke memori aplikasi untuk diproses, padahal database dengan index bisa melakukannya jauh lebih efisien.',
    ],
    quiz: [
      { q: 'Data naik 10×, waktu proses naik ±100×. Kompleksitas yang paling mungkin adalah…', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 3, why: 'Pada O(n²), (10n)² = 100n²: waktu naik kuadrat dari kenaikan data.' },
      { q: 'Mengapa index B-Tree di database membuat pencarian sangat cepat?', options: ['Menyimpan data di RAM', 'Data terurut sehingga pencarian membagi ruang pencarian berulang kali: O(log n)', 'Menggunakan hash sehingga selalu O(1)', 'Menghapus data duplikat'], answer: 1, why: 'B-Tree menjaga data tetap terurut dan seimbang, sehingga setiap langkah membuang sebagian besar kandidat.' },
      { q: '`foreach ($users as $u) { if (in_array($u->id, $bannedIds)) ... }` dengan 100 rb user dan 50 rb banned id. Cara terbaik memperbaikinya?', options: ['Ganti foreach dengan for', 'Ubah $bannedIds menjadi hash set (array_flip) lalu pakai isset()', 'Tambah RAM server', 'Jalankan di malam hari'], answer: 1, why: 'in_array adalah O(m) di dalam loop O(n). Dengan array_flip + isset, lookup menjadi O(1) sehingga total O(n + m).' },
      { q: 'Kapan **tree** lebih tepat daripada hash map?', options: ['Saat butuh lookup satu key dengan kecepatan maksimum', 'Saat butuh data terurut atau range query (mis. transaksi antara tanggal A dan B)', 'Saat data sangat sedikit', 'Saat key berupa angka'], answer: 1, why: 'Hash map tidak menjaga urutan. Tree (B-Tree) mendukung range dan pengurutan dalam O(log n).' },
      { q: 'Pernyataan yang **benar** tentang Big O:', options: ['Big O memberi tahu waktu eksekusi dalam detik', 'Algoritma O(n log n) selalu lebih cepat dari O(n²) untuk semua ukuran data', 'Big O menggambarkan pertumbuhan biaya saat input membesar; untuk keputusan nyata tetap perlu benchmark', 'Big O hanya berlaku untuk bahasa compiled'], answer: 2, why: 'Big O mengabaikan konstanta. Untuk n kecil hasilnya bisa terbalik, sehingga benchmark dengan data realistis tetap wajib.' },
    ],
  },
]
