import { useState } from 'react'
import { SESSIONS } from '../data/curriculum.js'
import Diagram from '../components/Diagram.jsx'

const TECH = [
  ['Backend utama', 'Laravel / PHP', 'Tempat implementasi awal, karena sudah familiar.'],
  ['Backend eksperimen', 'Go', 'Eksperimen concurrency & service terpisah.'],
  ['Database', 'PostgreSQL', 'Transaction, locking, isolation, index.'],
  ['Cache', 'Redis', 'Caching, rate limit, distributed lock.'],
  ['Message Broker', 'RabbitMQ → Kafka', 'Queue dulu, lalu event streaming.'],
  ['Container', 'Docker', 'Lab lokal yang bisa dibongkar-pasang.'],
  ['Load Testing', 'k6', 'Mengukur latency & throughput.'],
  ['Security Testing', 'OWASP ZAP', 'Uji aplikasi sendiri.'],
  ['Observability', 'OpenTelemetry', 'Trace lintas service.'],
  ['Metrics', 'Prometheus + Grafana', 'Dashboard & alert.'],
  ['CI/CD', 'GitLab CI / GitHub Actions', 'Quality gates otomatis.'],
]

const RUBRIC = [['Pemahaman teori', 20], ['Analisis studi kasus', 20], ['Eksperimen dan implementasi', 25], ['Testing dan evaluasi', 20], ['Dokumentasi dan technical defense', 15]]

const CRITERIA = [
  ['Concurrency', 'Tidak ada saldo negatif akibat race condition'],
  ['Transaction', 'Transfer bersifat atomic'],
  ['Idempotency', 'Request duplikat tidak menggandakan efek transaksi'],
  ['Financial integrity', 'Ledger dan saldo dapat direkonsiliasi'],
  ['Security', 'Tidak ada critical/high vulnerability tanpa justifikasi risiko'],
  ['Fraud', 'Dapat mendeteksi skenario fraud yang ditentukan'],
  ['Performance', 'Memiliki baseline dan target P95/P99 terukur'],
  ['Reliability', 'Memiliki SLO, backup, recovery procedure'],
  ['Observability', 'Request dapat dilacak lintas service'],
  ['Maintainability', 'Dependency dan domain boundaries terdokumentasi'],
  ['Scalability', 'Memiliki hasil pengujian horizontal scaling'],
  ['Governance', 'Memiliki ADR, CI quality gates, dan engineering standards'],
]

const CAPSTONE = {
  title: 'Target arsitektur capstone (konseptual)',
  rows: [
    ['📱 Client'],
    ['🚪 API Gateway + Auth'],
    ['👤 Account', '💸 Transfer', '💳 Payment'],
    [['📒 Transaction Ledger', 'accent']],
    [['📨 Message Broker', 'warn']],
    ['🕵️ Fraud', '🔔 Notification', '🧾 Audit'],
    [['🔭 Observability\nlogs · metrics · traces', 'good']],
  ],
  edges: [
    ['📱 Client', '🚪 API Gateway + Auth'],
    ['🚪 API Gateway + Auth', '👤 Account'], ['🚪 API Gateway + Auth', '💸 Transfer'], ['🚪 API Gateway + Auth', '💳 Payment'],
    ['👤 Account', '📒 Transaction Ledger'], ['💸 Transfer', '📒 Transaction Ledger'], ['💳 Payment', '📒 Transaction Ledger'],
    ['📒 Transaction Ledger', '📨 Message Broker', 'events'],
    ['📨 Message Broker', '🕵️ Fraud'], ['📨 Message Broker', '🔔 Notification'], ['📨 Message Broker', '🧾 Audit'],
    ['🕵️ Fraud', '🔭 Observability\nlogs · metrics · traces', '', 'dashed'], ['🔔 Notification', '🔭 Observability\nlogs · metrics · traces', '', 'dashed'], ['🧾 Audit', '🔭 Observability\nlogs · metrics · traces', '', 'dashed'],
  ],
  caption: 'Ini target konseptual, bukan kewajiban memecah semuanya jadi microservices. Pemisahan service harus didasarkan pada kebutuhan dan trade-off.',
}

const PROMPT = `Saya sedang mempelajari [TOPIK].

Bertindaklah sebagai Principal Software Engineer
dan instruktur Enterprise Software Engineering.

Mulai dengan sebuah kasus kegagalan sistem nyata
atau skenario realistis.

Jangan langsung memberikan solusinya.

Bimbing saya melalui:
1. Identifikasi masalah.
2. Analisis root cause.
3. Penjelasan internal mechanism.
4. Teori fundamental.
5. Alternatif solusi.
6. Trade-off masing-masing solusi.
7. Eksperimen untuk membuktikan solusi.
8. Assessment pemahaman.

Gunakan pertanyaan bertahap.
Koreksi jika pemahaman saya salah.
Jangan menganggap kode yang dihasilkan AI
otomatis benar.`

const REPO = `enterprise-engineering/
├── 00-learning-roadmap/
├── 01-fundamentals/
│   ├── case-studies/
│   ├── theory/
│   ├── experiments/
│   └── assessments/
├── 02-database-concurrency/
├── 03-software-architecture/
├── 04-performance/
├── 05-security/
├── 06-fraud-risk/
├── 07-distributed-systems/
├── 08-scalability/
├── 09-reliability/
├── 10-observability/
├── 11-enterprise-design/
├── capstone/
│   ├── source-code/  architecture/  adr/
│   ├── security/  performance/  testing/
│   └── operations/
└── engineering-handbook/`

const BOOKS = [
  ['Designing Data-Intensive Applications', 'Sangat tinggi'], ['Fundamentals of Software Architecture', 'Sangat tinggi'], ['Site Reliability Engineering', 'Sangat tinggi'],
  ['Clean Architecture', 'Tinggi'], ['Database Internals', 'Tinggi'], ['Software Architecture: The Hard Parts', 'Tinggi'], ['Systems Performance', 'Tinggi'], ['Microservices Patterns', 'Tinggi'],
  ['Accelerate', 'Menengah'], ['Fraud Analytics', 'Menengah'],
]

const MILESTONES = [
  ['Q1 — Engineering Foundation', 'Bulan 1–3', 'Memahami mekanisme program, menganalisis database concurrency, merancang struktur aplikasi maintainable.', 'Modular monolith dan transaction engine'],
  ['Q2 — System Protection', 'Bulan 4–6', 'Mengoptimalkan performa, merancang keamanan, serta mendeteksi dan mencegah penyalahgunaan.', 'Performance report, security audit, fraud engine'],
  ['Q3 — Distributed Engineering', 'Bulan 7–9', 'Merancang komunikasi antarservice, distributed transaction, dan reliability.', 'Distributed transaction system dan reliability plan'],
  ['Q4 — Enterprise Architecture', 'Bulan 10–12', 'Merancang, mengoperasikan, mengevaluasi, dan mempertanggungjawabkan arsitektur secara menyeluruh.', 'Enterprise capstone dan engineering handbook'],
]

export default function Guide() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(PROMPT)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Cara belajar di program ini</p>
        <h1>Panduan & Capstone</h1>
        <p className="muted">Pendekatan: <b>Case Study → Theory → Experiment → Implementation → Assessment</b>. Target kita bukan hafal banyak pattern, tetapi mampu mengambil keputusan engineering yang tepat, bahkan di sistem yang belum pernah kamu temui.</p>
      </header>

      <section className="card">
        <h2>🗓️ Ritme mingguan (10 jam)</h2>
        <div className="session-grid">
          {SESSIONS.map((s) => <div key={s.key} className="session-card"><span className="tab-icon">{s.icon}</span><b>{s.label}</b><span className="pill">{s.hours} jam</span><p className="muted small">{s.desc}</p></div>)}
        </div>
        <div className="callout">
          <b>Contoh minggu race condition:</b> Sesi 1 analisis kasus overselling e-commerce → Sesi 2 concurrency, isolation level, locking, atomicity → Sesi 3 simulasi 100 request mengakses stok bersamaan → Sesi 4 uji solusi dan jelaskan trade-off-nya. Jadi kamu tidak sekadar hafal <code>SELECT FOR UPDATE</code>, tapi paham kapan harus dipakai dan kapan justru tidak tepat.
        </div>
      </section>

      <section className="card">
        <h2>🏦 Project utama: Enterprise Financial Transaction System</h2>
        <p>Satu project yang terus berkembang selama 12 bulan. Hampir semua masalah enterprise engineering muncul di sini: dua transfer bersamaan, payment gateway timeout, service mati setelah transaksi sukses, atau orang yang mencoba memanipulasi nominal.</p>
        <div className="chips">{['Multi-user & multi-account', 'Transfer antar rekening', 'Transaction ledger', 'Payment processing', 'Fraud detection', 'Audit trail', 'RBAC', 'Reporting & reconciliation', 'Notification service', 'Monitoring & incident management'].map((c) => <span key={c} className="chip">{c}</span>)}</div>
        <p className="muted small">⚠️ Hanya simulasi. Gunakan data dummy, bukan data atau kredensial rekening sungguhan.</p>
        <Diagram diagram={CAPSTONE} />
      </section>

      <section className="card">
        <h2>🧰 Teknologi</h2>
        <table className="map-table"><thead><tr><th>Komponen</th><th>Teknologi</th><th>Untuk apa</th></tr></thead>
          <tbody>{TECH.map(([a, b, c]) => <tr key={a}><td>{a}</td><td><b>{b}</b></td><td className="muted">{c}</td></tr>)}</tbody></table>
        <p className="muted small">Fokusnya konsep lintas bahasa. Tidak perlu mempelajari Laravel dan Go bersamaan di semua modul.</p>
      </section>

      <div className="two-col">
        <section className="card">
          <h2>🎯 Standar penilaian modul</h2>
          {RUBRIC.map(([k, v]) => <div key={k} className="bar-row"><span className="bar-label wide">{k}</span><div className="bar-track"><div className="bar-fill t1" style={{ width: `${v * 4}%` }} /></div><span className="bar-value">{v}%</span></div>)}
          <div className="callout"><b>Lulus modul: 80/100</b>, plus 3 syarat: bisa menjelaskan mengapa masalah terjadi, menunjukkan eksperimen yang membuktikan solusi, dan menjelaskan trade-off.</div>
        </section>
        <section className="card">
          <h2>🧠 Contoh kedalaman jawaban</h2>
          <p><i>“Payment gateway timeout setelah menerima transaksi. Bagaimana sistem tahu pembayaran benar-benar berhasil?”</i></p>
          <p className="muted small">Jawaban “gunakan retry” tidak cukup. Kamu harus bisa menjelaskan:</p>
          <ul className="check-list">{['Beda timeout vs transaction failure', 'Payment bisa sukses tapi response hilang', 'Risiko duplicate payment', 'Idempotency key', 'Payment status reconciliation', 'Webhook & signature verification', 'Recovery jika webhook terlambat'].map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      </div>

      <section className="card">
        <h2>🏁 Final acceptance criteria capstone</h2>
        <table className="map-table"><thead><tr><th>Area</th><th>Kriteria keberhasilan</th></tr></thead>
          <tbody>{CRITERIA.map(([a, b]) => <tr key={a}><td><b>{a}</b></td><td>{b}</td></tr>)}</tbody></table>
        <p className="muted small">Angka target performa & availability ditentukan dari workload dan kebutuhan bisnis, bukan angka sembarang.</p>
      </section>

      <section className="card">
        <h2>🏔️ Milestone per kuartal</h2>
        <div className="milestones">{MILESTONES.map(([t, b, d, del]) => <div key={t} className="milestone"><span className="muted small">{b}</span><b>{t}</b><p className="small">{d}</p><p className="small"><b>Deliverable:</b> {del}</p></div>)}</div>
      </section>

      <section className="card">
        <div className="card-head"><h2>🤖 AI sebagai partner, bukan pengganti berpikir</h2><button className="btn" onClick={copy}>{copied ? '✓ Tersalin' : 'Salin prompt'}</button></div>
        <div className="chips">{['Tutor', 'Adversarial reviewer', 'Security auditor', 'Performance analyst', 'Examiner'].map((c, i) => <span key={c} className="chip">{i + 1}. {c}</span>)}</div>
        <div className="code-block"><div className="code-lang">prompt mingguan</div><pre><code>{PROMPT}</code></pre></div>
      </section>

      <div className="two-col">
        <section className="card">
          <h2>🗂️ Repo dokumentasi belajar</h2>
          <div className="code-block"><pre><code>{REPO}</code></pre></div>
          <p className="muted small">Setiap eksperimen wajib punya: problem.md, theory.md, experiment.md, solution.md, benchmark.md, lessons-learned.md. Setelah setahun, ini jadi knowledge base & portfolio milikmu.</p>
        </section>
        <section className="card">
          <h2>📚 Master reference library</h2>
          <table className="map-table"><tbody>{BOOKS.map(([b, p]) => <tr key={b}><td>{b}</td><td><span className={`pill ${p === 'Sangat tinggi' ? 'hot' : ''}`}>{p}</span></td></tr>)}</tbody></table>
          <p className="muted small">Mulailah dari <b>Designing Data-Intensive Applications</b>: referensi berulang untuk database, concurrency, consistency, replication, dan distributed systems.</p>
        </section>
      </div>

      <section className="card">
        <h2>💬 Tiga pesan sebelum mulai</h2>
        <ol className="steps">
          <li><b>Jangan terburu-buru ke microservices.</b> Engineer yang paham transaction, locking, dan modular monolith lebih siap merancang distributed systems.</li>
          <li><b>Jangan hanya mengandalkan AI.</b> Baca dokumentasi primer & buku, lalu eksperimen sendiri. AI bisa salah menjelaskan mekanisme internal.</li>
          <li><b>Kedalaman di atas kecepatan.</b> Lima minggu untuk benar-benar paham concurrency lebih baik daripada lanjut tanpa fondasi.</li>
        </ol>
      </section>
    </div>
  )
}
