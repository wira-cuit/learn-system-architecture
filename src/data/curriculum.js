import m01 from './weeks/m01.js'
import m02 from './weeks/m02.js'
import m03 from './weeks/m03.js'
import m04 from './weeks/m04.js'
import m05 from './weeks/m05.js'
import m06 from './weeks/m06.js'
import m07 from './weeks/m07.js'
import m08 from './weeks/m08.js'
import m09 from './weeks/m09.js'
import m10 from './weeks/m10.js'
import m11 from './weeks/m11.js'
import m12 from './weeks/m12.js'

export const SESSIONS = [
  { key: 's1', label: 'Studi Kasus', hours: 1.5, icon: '🔍', desc: 'Lihat masalah nyata dulu, sebelum teori.' },
  { key: 's2', label: 'Teori & Mekanisme', hours: 3, icon: '📖', desc: 'Pahami akar masalah dan cara kerjanya.' },
  { key: 's3', label: 'Eksperimen', hours: 4, icon: '🧪', desc: 'Reproduksi masalahnya, lalu buktikan solusinya.' },
  { key: 's4', label: 'Assessment', hours: 1.5, icon: '🎯', desc: 'Uji pemahaman. Lulus minimal 80.' },
]

export const PASS_SCORE = 80
export const TOTAL_HOURS = 480

export const PHASES = [
  { id: 1, title: 'Software Engineering Foundations', months: [1, 2, 3], intro: 'Memahami mekanisme fundamental komputer, database, concurrency, dan desain aplikasi. Fondasi sebelum masuk ke distributed systems.' },
  { id: 2, title: 'Performance, Security & Risk Engineering', months: [4, 5, 6], intro: 'Dari sekadar membuat aplikasi menjadi membangun aplikasi yang efisien, aman, dan tahan terhadap penyalahgunaan.' },
  { id: 3, title: 'Distributed Systems & Scalability', months: [7, 8], intro: 'Dari aplikasi di satu sistem menjadi sistem yang terdiri dari banyak komponen independen.' },
  { id: 4, title: 'Reliability & Operational Engineering', months: [9, 10], intro: 'Memastikan aplikasi tetap dapat diandalkan setelah masuk produksi.' },
  { id: 5, title: 'Enterprise Architecture & Governance', months: [11, 12], intro: 'Merancang keseluruhan sistem dengan mempertimbangkan bisnis, biaya, organisasi, dan keberlanjutan.' },
]

const MODULE_META = [
  {
    title: 'Computer Science & Software Engineering Fundamentals', short: 'CS Fundamentals', icon: '🖥️', color: '#6366f1',
    objective: 'Memahami bagaimana program dieksekusi, bagaimana komputer mengelola resource, dan bagaimana kualitas kode dievaluasi.',
    outputs: ['Dokumentasi fundamental computer science', 'Diagram request lifecycle', 'Hasil benchmark algoritma', 'Analisis CPU dan memory bottleneck'],
    refs: ["Computer Systems: A Programmer's Perspective — Bryant & O'Hallaron", 'Operating Systems: Three Easy Pieces — Arpaci-Dusseau (gratis online)', "Beej's Guide to Network Concepts"],
    weeks: m01,
  },
  {
    title: 'Database Engineering & Transaction Management', short: 'Database & Concurrency', icon: '🗄️', color: '#0ea5e9',
    objective: 'Memahami database dari sisi internal dan menjamin integritas data ketika banyak transaksi terjadi.',
    outputs: ['Transaction engine sederhana', 'Simulasi race condition', 'Dokumentasi isolation level', 'Benchmark strategi locking', 'Deadlock reproduction dan resolution'],
    refs: ['Database Internals — Alex Petrov', 'Designing Data-Intensive Applications — Kleppmann (bab 7)', 'PostgreSQL Docs — Concurrency Control', 'PostgreSQL Docs — Transaction Isolation'],
    weeks: m02,
  },
  {
    title: 'Application Architecture & Design Principles', short: 'Application Architecture', icon: '🏛️', color: '#8b5cf6',
    objective: 'Membangun aplikasi yang mudah dikembangkan, diuji, dan dipelihara oleh banyak developer.',
    outputs: ['Modular monolith', 'Domain model', 'Clean Architecture implementation', 'Architecture Decision Records (ADR)', 'Dependency diagram'],
    refs: ['Clean Architecture — Robert C. Martin', 'Fundamentals of Software Architecture — Richards & Ford', 'Domain-Driven Design Distilled — Vaughn Vernon', 'martinfowler.com'],
    weeks: m03,
  },
  {
    title: 'Performance Engineering', short: 'Performance', icon: '⚡', color: '#f59e0b',
    objective: 'Mampu mengukur, menemukan, dan menyelesaikan bottleneck aplikasi.',
    outputs: ['Performance baseline', 'Profiling report', 'Optimized API', 'Redis caching strategy', 'Load testing report'],
    refs: ['Systems Performance — Brendan Gregg', 'k6 Documentation', 'Use The Index, Luke', 'Redis Documentation'],
    weeks: m04,
  },
  {
    title: 'Application & Infrastructure Security', short: 'Security', icon: '🛡️', color: '#ef4444',
    objective: 'Mampu merancang keamanan sistem sejak tahap desain.',
    outputs: ['Authentication & authorization architecture', 'Security test report', 'Threat model', 'Secrets management', 'Security checklist'],
    refs: ['OWASP Top 10:2025', 'OWASP ASVS 5.0', 'PortSwigger Web Security Academy', 'NIST Secure Software Development Framework'],
    weeks: m05,
  },
  {
    title: 'Fraud Prevention & Risk Engineering', short: 'Fraud & Risk', icon: '🕵️', color: '#ec4899',
    objective: 'Mampu membedakan security attack, business abuse, dan transaction fraud serta merancang sistem deteksi risiko.',
    outputs: ['Double-entry ledger', 'Fraud detection engine', 'Risk scoring', 'Audit trail', 'Reconciliation module'],
    refs: ['Fraud Analytics — Baesens, Van Vlasselaer, Verbeke', 'The Basics of Bitcoins and Blockchains — Antony Lewis', 'OWASP Logging Cheat Sheet'],
    weeks: m06,
  },
  {
    title: 'Distributed Systems Fundamentals', short: 'Distributed Systems', icon: '🌐', color: '#14b8a6',
    objective: 'Memahami masalah komunikasi, consistency, dan failure pada sistem terdistribusi.',
    outputs: ['Service-to-service communication', 'Message queue', 'Failure simulation', 'Consistency analysis'],
    refs: ['Designing Data-Intensive Applications — Kleppmann (bab 8–9)', 'RabbitMQ Tutorials', 'Martin Kleppmann — Distributed Systems (kuliah Cambridge)'],
    weeks: m07,
  },
  {
    title: 'Distributed Transactions & Scalability', short: 'Distributed Tx & Scale', icon: '📈', color: '#22c55e',
    objective: 'Merancang sistem multi-service yang tahan terhadap kegagalan dan dapat berkembang secara horizontal.',
    outputs: ['Distributed transaction workflow', 'Saga implementation', 'Transactional outbox', 'Idempotent message consumer', 'Horizontal scaling experiment', 'Database scaling architecture'],
    refs: ['Designing Data-Intensive Applications — Kleppmann', 'Microservices Patterns — Chris Richardson', 'microservices.io', 'Apache Kafka Documentation'],
    weeks: m08,
  },
  {
    title: 'Reliability Engineering & SRE', short: 'Reliability & SRE', icon: '🧯', color: '#f97316',
    objective: 'Memahami cara menjaga availability, mengendalikan kegagalan, dan merencanakan pemulihan sistem.',
    outputs: ['Reliability strategy', 'SLO document', 'Disaster recovery plan', 'Incident management procedure', 'Postmortem template'],
    refs: ['Site Reliability Engineering — Google', 'The Site Reliability Workbook — Google', 'sre.google/books'],
    weeks: m09,
  },
  {
    title: 'Observability & Production Engineering', short: 'Observability', icon: '🔭', color: '#06b6d4',
    objective: 'Mampu mengetahui apa yang terjadi di dalam sistem tanpa harus menebak-nebak berdasarkan error yang terlihat.',
    outputs: ['Centralized logging', 'Metrics dashboard', 'Distributed tracing', 'Alerting rules', 'Deployment strategy'],
    refs: ['OpenTelemetry Documentation', 'Prometheus Documentation', 'Grafana Documentation', 'Google SRE Workbook'],
    weeks: m10,
  },
  {
    title: 'Enterprise System Design', short: 'Enterprise Design', icon: '🧭', color: '#a855f7',
    objective: 'Mampu mengubah kebutuhan bisnis menjadi rancangan sistem yang dapat diimplementasikan.',
    outputs: ['Software requirement specification', 'Non-functional requirements', 'Capacity planning', 'Enterprise architecture diagram', 'Architecture Decision Records'],
    refs: ['Fundamentals of Software Architecture — Richards & Ford', 'Software Architecture: The Hard Parts — Ford, Richards, Sadalage, Dehghani', 'C4 Model (c4model.com)', 'Architecture Decision Records (adr.github.io)'],
    weeks: m11,
  },
  {
    title: 'Enterprise Engineering Governance & Capstone', short: 'Governance & Capstone', icon: '🏆', color: '#eab308',
    objective: 'Mengintegrasikan seluruh kompetensi menjadi satu sistem yang dapat dipertanggungjawabkan secara teknis dan operasional.',
    outputs: ['Enterprise engineering handbook', 'Secure CI/CD pipeline', 'Automated quality gates', 'Production readiness checklist', 'Final architecture documentation', 'Capstone presentation'],
    refs: ['Accelerate — Forsgren, Humble, Kim', 'NIST SSDF', 'OWASP SAMM', 'Google Engineering Practices'],
    weeks: m12,
  },
]

export const MODULES = MODULE_META.map((m, i) => ({
  ...m,
  id: i + 1,
  phase: PHASES.find((p) => p.months.includes(i + 1)).id,
  weeks: m.weeks.map((w, j) => ({ ...w, id: i * 4 + j + 1, module: i + 1 })),
}))

export const WEEKS = MODULES.flatMap((m) => m.weeks)

export const getWeek = (id) => WEEKS.find((w) => w.id === Number(id))
export const getModule = (id) => MODULES.find((m) => m.id === Number(id))
export const sessionId = (weekId, key) => `w${weekId}-${key}`
