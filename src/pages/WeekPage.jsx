import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SESSIONS, WEEKS, getModule, getWeek, sessionId } from '../data/curriculum.js'
import { useProgress } from '../store/progress.jsx'
import RichText, { Inline } from '../components/RichText.jsx'
import Diagram from '../components/Diagram.jsx'
import Quiz from '../components/Quiz.jsx'
import StudyTimer from '../components/StudyTimer.jsx'
import { SIMS } from '../components/sims/index.js'
import Chapter, { hasChapter } from '../components/Chapter.jsx'

const DOCS = [
  ['problem.md', 'masalah yang ditemukan'],
  ['theory.md', 'teori dan mekanisme internal'],
  ['experiment.md', 'cara mereproduksi masalah'],
  ['solution.md', 'solusi dan alternatif'],
  ['benchmark.md', 'hasil pengujian'],
  ['lessons-learned.md', 'kesimpulan dan trade-off'],
]

export default function WeekPage() {
  const { id } = useParams()
  const w = getWeek(id)
  const { state, toggleSession, saveNote } = useProgress()
  const [tab, setTab] = useState('s1')
  const [note, setNote] = useState('')

  useEffect(() => {
    setTab(SESSIONS.find((s) => !state.sessions[sessionId(id, s.key)])?.key || 's1')
    setNote(state.notes[id] || '')
    // hanya saat pindah minggu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (!w) return <div className="page"><p>Minggu tidak ditemukan.</p></div>
  const m = getModule(w.module)
  const prev = WEEKS[w.id - 2]
  const next = WEEKS[w.id]
  const Sim = w.sim && SIMS[w.sim]
  const isDone = (k) => !!state.sessions[sessionId(w.id, k)]
  const session = SESSIONS.find((s) => s.key === tab)

  const go = (k) => {
    setTab(k)
    document.querySelector('.tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="page week" style={{ '--c': m.color }}>
      <Link to={`/module/${m.id}`} className="link small">← {m.icon} Bulan {m.id}: {m.short}</Link>
      <header className="week-hero">
        <p className="eyebrow">Minggu {w.id} dari 48</p>
        <h1>{w.title}</h1>
        <p className="lead">{w.summary}</p>
      </header>

      <StudyTimer weekId={w.id} session={tab} />

      <div className="tabs" role="tablist">
        {SESSIONS.map((s) => (
          <button key={s.key} role="tab" aria-selected={tab === s.key} className={`tab ${tab === s.key ? 'on' : ''} ${isDone(s.key) ? 'done' : ''}`} onClick={() => setTab(s.key)}>
            <span className="tab-icon">{isDone(s.key) ? '✅' : s.icon}</span>
            <span><b>{s.label}</b><small>{s.hours} jam</small></span>
          </button>
        ))}
      </div>

      <section className="session">
        <p className="session-desc muted">{session.icon} {session.desc}</p>

        {tab === 's1' && (
          <>
            <div className="analogy">
              <div className="analogy-emoji big">{w.analogy.emoji}</div>
              <div>
                <p className="eyebrow">Analogi: bayangkan seperti ini</p>
                <h3>{w.analogy.title}</h3>
                <RichText text={w.analogy.story} />
              </div>
            </div>
            <table className="map-table">
              <thead><tr><th>Dalam analogi</th><th>Dalam sistem</th></tr></thead>
              <tbody>{w.analogy.map.map(([a, b]) => <tr key={a}><td>{a}</td><td><Inline text={b} /></td></tr>)}</tbody>
            </table>
            <div className="case">
              <p className="eyebrow">🚨 Studi kasus produksi</p>
              <h3>{w.brief.case}</h3>
              <RichText text={w.case.story} />
              <h4>Pertanyaan pemandu (jawab dulu sebelum lanjut ke teori)</h4>
              <ol className="questions">{w.case.questions.map((q) => <li key={q}><Inline text={q} /></li>)}</ol>
            </div>
          </>
        )}

        {tab === 's2' && hasChapter(w.id) && <Chapter weekId={w.id} />}

        {tab === 's2' && !hasChapter(w.id) && (
          <>
            {w.theory.map((t, i) => (
              <article key={t.h} className="theory">
                <h3><span className="theory-num">{i + 1}</span>{t.h}</h3>
                <RichText text={t.body} />
                {t.points && <ul className="points">{t.points.map((p) => <li key={p}><Inline text={p} /></li>)}</ul>}
                {i === 0 && <Diagram diagram={w.diagram} />}
              </article>
            ))}
            {Sim && <Sim />}
          </>
        )}

        {tab === 's3' && (
          <>
            <div className="card">
              <h3>🎯 Tujuan eksperimen</h3>
              <RichText text={w.experiment.goal} />
              <ol className="steps">{w.experiment.steps.map((s) => <li key={s}><Inline text={s} /></li>)}</ol>
            </div>
            {w.experiment.code && (
              <div className="code-block">
                <div className="code-lang">{w.experiment.code.lang}</div>
                <pre><code>{w.experiment.code.src.trim()}</code></pre>
              </div>
            )}
            {w.experiment.expected && <div className="callout good"><b>Hasil yang diharapkan:</b> <Inline text={w.experiment.expected} /></div>}
            <div className="card">
              <h3>⚠️ Jebakan umum</h3>
              <ul className="points">{w.pitfalls.map((p) => <li key={p}><Inline text={p} /></li>)}</ul>
            </div>
            <div className="card">
              <h3>🗂️ Dokumentasikan eksperimen</h3>
              <p className="muted small">Simpan di repo <code>enterprise-engineering/{String(m.id).padStart(2, '0')}-…/experiments/minggu-{w.id}/</code></p>
              <ul className="docs-list">{DOCS.map(([f, d]) => <li key={f}><code>{f}</code> — {d}</li>)}</ul>
            </div>
          </>
        )}

        {tab === 's4' && (
          <>
            <div className="callout">
              <b>Standar lulus:</b> nilai ≥ 80, dan kamu bisa (1) menjelaskan <i>mengapa</i> masalah terjadi, (2) menunjukkan eksperimen yang membuktikan solusi bekerja, (3) menjelaskan trade-off solusi yang dipilih. Tugas assessment minggu ini: <b>{w.brief.assessment}</b>.
            </div>
            <Quiz key={w.id} week={w} />
          </>
        )}

        <div className="session-foot">
          {tab !== 's4' ? (
            <button className={`btn ${isDone(tab) ? '' : 'primary'}`} onClick={() => toggleSession(w.id, tab)}>
              {isDone(tab) ? '↩ Batalkan tanda selesai' : `✓ Tandai "${session.label}" selesai`}
            </button>
          ) : <span className="muted small">{isDone('s4') ? '✅ Assessment lulus' : 'Sesi ini selesai otomatis saat quiz lulus.'}</span>}
          {tab !== 's4' && <button className="btn ghost" onClick={() => go(SESSIONS[SESSIONS.indexOf(session) + 1].key)}>Sesi berikutnya →</button>}
        </div>
      </section>

      <section className="card">
        <h3>📝 Catatan saya — Minggu {w.id}</h3>
        <p className="muted small">Tulis dengan kata-katamu sendiri: apa masalahnya, kenapa terjadi, solusinya, dan trade-off-nya. Tersimpan otomatis.</p>
        <textarea className="notes" rows={7} value={note} placeholder="Contoh: Race condition terjadi karena…" onChange={(e) => { setNote(e.target.value); saveNote(w.id, e.target.value) }} />
      </section>

      <nav className="pager">
        {prev ? <Link to={`/week/${prev.id}`} className="btn ghost">← Minggu {prev.id}</Link> : <span />}
        {next && <Link to={`/week/${next.id}`} className="btn ghost">Minggu {next.id}: {next.title} →</Link>}
      </nav>
    </div>
  )
}
