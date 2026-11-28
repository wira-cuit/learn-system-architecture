import { Link } from 'react-router-dom'
import { MODULES, PHASES } from '../data/curriculum.js'
import { moduleProgress, useProgress, weekProgress } from '../store/progress.jsx'

export default function Roadmap() {
  const { state } = useProgress()
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Kurikulum 12 bulan · 48 minggu · 480 jam</p>
        <h1>Peta Perjalanan Belajar</h1>
        <p className="muted">Setiap minggu punya 4 sesi: <b>Studi Kasus → Teori → Eksperimen → Assessment</b>. Kamu melihat masalah produksi dulu, baru mempelajari teori untuk memahami akar masalahnya.</p>
      </header>
      {PHASES.map((p) => (
        <section key={p.id} className="timeline-phase">
          <div className="timeline-phase-head">
            <span className="phase-badge">Fase {p.id}</span>
            <div>
              <h2>{p.title}</h2>
              <p className="muted small">{p.intro}</p>
            </div>
          </div>
          {p.months.map((mid) => {
            const m = MODULES[mid - 1]
            return (
              <div key={m.id} className="timeline-module" style={{ '--c': m.color }}>
                <Link to={`/module/${m.id}`} className="timeline-module-head">
                  <span className="module-icon">{m.icon}</span>
                  <div>
                    <span className="muted small">Bulan {m.id}</span>
                    <strong>{m.title}</strong>
                  </div>
                  <span className="pct">{Math.round(moduleProgress(state, m) * 100)}%</span>
                </Link>
                <ul className="week-list">
                  {m.weeks.map((w) => {
                    const pr = weekProgress(state, w.id)
                    return (
                      <li key={w.id}>
                        <Link to={`/week/${w.id}`} className={`week-row ${pr === 1 ? 'done' : pr > 0 ? 'started' : ''}`}>
                          <span className="week-num">{pr === 1 ? '✓' : w.id}</span>
                          <span className="week-title">{w.title}<small className="muted">{w.brief.case}</small></span>
                          <span className="week-dots">{[0, 1, 2, 3].map((i) => <i key={i} className={i < pr * 4 ? 'on' : ''} />)}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
