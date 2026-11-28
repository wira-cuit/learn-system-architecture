import { Link } from 'react-router-dom'
import { MODULES, PHASES, TOTAL_HOURS, getModule } from '../data/curriculum.js'
import { moduleProgress, today, useProgress, weekProgress } from '../store/progress.jsx'
import Heatmap from '../components/Heatmap.jsx'

const QUOTE = 'Jangan hanya belajar bagaimana membuat sistem bekerja. Pelajari juga bagaimana sistem bisa gagal, bagaimana kegagalan tersebut ditemukan, dan bagaimana mencegahnya terulang.'

export default function Dashboard() {
  const { state, stats } = useProgress()
  const hours = stats.minutes / 60
  const next = stats.nextWeek
  const nextMod = next && getModule(next.module)
  const todayMin = stats.byDay[today()] || 0

  return (
    <div className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">From Software Developer to Enterprise Software Architect</p>
          <h1>Halo! Siap belajar hari ini? 👋</h1>
          <p className="hero-quote">“{QUOTE}”</p>
        </div>
        {next && (
          <Link to={`/week/${next.id}`} className="continue-card" style={{ '--c': nextMod.color }}>
            <span className="muted small">{stats.doneSessions ? 'Lanjutkan belajar' : 'Mulai dari sini'}</span>
            <strong>Minggu {next.id}: {next.title}</strong>
            <span className="small">{nextMod.icon} Bulan {nextMod.id} — {nextMod.short}</span>
            <div className="progress"><div style={{ width: `${weekProgress(state, next.id) * 100}%` }} /></div>
            <span className="btn primary">Buka materi →</span>
          </Link>
        )}
      </section>

      <section className="stats">
        <div className="stat"><span>⏱️ Jam belajar</span><b>{hours.toFixed(1)}<small> / {TOTAL_HOURS}</small></b><div className="progress"><div style={{ width: `${Math.min(100, (hours / TOTAL_HOURS) * 100)}%` }} /></div></div>
        <div className="stat"><span>🔥 Streak</span><b>{stats.streak}<small> hari</small></b><span className="muted small">Hari ini: {todayMin} menit</span></div>
        <div className="stat"><span>✅ Sesi selesai</span><b>{stats.doneSessions}<small> / {stats.totalSessions}</small></b><span className="muted small">{Math.round(stats.percent * 100)}% kurikulum</span></div>
        <div className="stat"><span>🏅 Modul lulus</span><b>{stats.modulesDone}<small> / 12</small></b><span className="muted small">{stats.daysActive} hari aktif</span></div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Aktivitas belajar</h2>
          <Link to="/journal" className="link">Lihat jurnal →</Link>
        </div>
        <Heatmap byDay={stats.byDay} />
        <p className="muted small">Target ideal: 10 jam/minggu (±1,5 jam/hari). Konsistensi lebih penting dari durasi: 45 menit setiap hari lebih baik dari 7 jam sekali seminggu.</p>
      </section>

      {PHASES.map((p) => (
        <section key={p.id} className="phase">
          <h2>Fase {p.id} — {p.title}</h2>
          <div className="module-grid">
            {p.months.map((mid) => {
              const m = MODULES[mid - 1]
              const pr = moduleProgress(state, m)
              return (
                <Link key={m.id} to={`/module/${m.id}`} className="module-card" style={{ '--c': m.color }}>
                  <span className="module-icon">{m.icon}</span>
                  <span className="muted small">Bulan {m.id} · Minggu {m.weeks[0].id}–{m.weeks[3].id}</span>
                  <strong>{m.short}</strong>
                  <div className="progress"><div style={{ width: `${pr * 100}%` }} /></div>
                  <span className="small">{pr === 1 ? '🏅 Selesai' : `${Math.round(pr * 100)}%`}</span>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
