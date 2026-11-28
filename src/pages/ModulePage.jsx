import { Link, useParams } from 'react-router-dom'
import { MODULES, getModule } from '../data/curriculum.js'
import { moduleProgress, useProgress, weekProgress } from '../store/progress.jsx'

export default function ModulePage() {
  const { id } = useParams()
  const { state } = useProgress()
  const m = getModule(id)
  if (!m) return <div className="page"><p>Modul tidak ditemukan.</p></div>
  const pr = moduleProgress(state, m)
  const prev = MODULES[m.id - 2]
  const next = MODULES[m.id]

  return (
    <div className="page" style={{ '--c': m.color }}>
      <Link to="/roadmap" className="link small">← Kurikulum</Link>
      <header className="module-hero">
        <span className="module-icon lg">{m.icon}</span>
        <div>
          <p className="eyebrow">Bulan {m.id} · Fase {m.phase}</p>
          <h1>{m.title}</h1>
          <p><b>Learning objective:</b> {m.objective}</p>
          <div className="progress"><div style={{ width: `${pr * 100}%` }} /></div>
          <span className="small">{Math.round(pr * 100)}% selesai</span>
        </div>
      </header>

      <div className="week-cards">
        {m.weeks.map((w) => {
          const wp = weekProgress(state, w.id)
          const q = state.quiz[w.id]
          return (
            <Link key={w.id} to={`/week/${w.id}`} className="week-card">
              <div className="week-card-top">
                <span className="week-num">{wp === 1 ? '✓' : w.id}</span>
                <span className="analogy-emoji">{w.analogy.emoji}</span>
              </div>
              <strong>Minggu {w.id}: {w.title}</strong>
              <p className="muted small">{w.summary}</p>
              <dl className="brief">
                <dt>🔍 Kasus</dt><dd>{w.brief.case}</dd>
                <dt>📖 Teori</dt><dd>{w.brief.theory}</dd>
                <dt>🧪 Eksperimen</dt><dd>{w.brief.experiment}</dd>
                <dt>🎯 Assessment</dt><dd>{w.brief.assessment}</dd>
              </dl>
              <div className="progress"><div style={{ width: `${wp * 100}%` }} /></div>
              <span className="small">{Math.round(wp * 100)}%{q ? ` · quiz terbaik ${q.best}` : ''}</span>
            </Link>
          )
        })}
      </div>

      <div className="two-col">
        <section className="card">
          <h2>📦 Output bulan ini</h2>
          <ul className="check-list">{m.outputs.map((o) => <li key={o}>{o}</li>)}</ul>
          <p className="muted small">Simpan di repo belajarmu: <code>{String(m.id).padStart(2, '0')}-…/</code> dengan struktur case-studies, theory, experiments, assessments.</p>
        </section>
        <section className="card">
          <h2>📚 Referensi utama</h2>
          <ul className="ref-list">{m.refs.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>
      </div>

      <nav className="pager">
        {prev ? <Link to={`/module/${prev.id}`} className="btn ghost">← Bulan {prev.id}: {prev.short}</Link> : <span />}
        {next && <Link to={`/module/${next.id}`} className="btn ghost">Bulan {next.id}: {next.short} →</Link>}
      </nav>
    </div>
  )
}
