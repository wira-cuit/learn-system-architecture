import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { SESSIONS, getWeek } from '../data/curriculum.js'
import { useProgress } from '../store/progress.jsx'
import Heatmap from '../components/Heatmap.jsx'

const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function Journal() {
  const { state, stats, removeLog, importData, reset } = useProgress()
  const file = useRef(null)

  const groups = {}
  for (const l of state.log) (groups[l.date] ||= []).push(l)
  const days = Object.keys(groups).sort().reverse()

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `progress-belajar-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const onImport = async (e) => {
    const f = e.target.files[0]
    if (!f) return
    try {
      const data = JSON.parse(await f.text())
      if (window.confirm('Ganti progress saat ini dengan isi file backup?')) importData(data)
    } catch {
      window.alert('File tidak valid.')
    }
    e.target.value = ''
  }

  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Rekam jejak belajar</p>
        <h1>Jurnal Belajar</h1>
        <p className="muted">Setiap sesi yang kamu catat lewat timer (atau manual) di halaman materi muncul di sini.</p>
      </header>

      <section className="stats">
        <div className="stat"><span>Total waktu</span><b>{Math.floor(stats.minutes / 60)}<small> jam {stats.minutes % 60} mnt</small></b></div>
        <div className="stat"><span>Hari aktif</span><b>{stats.daysActive}</b></div>
        <div className="stat"><span>Streak</span><b>{stats.streak}<small> hari</small></b></div>
        <div className="stat"><span>Rata-rata/hari aktif</span><b>{stats.daysActive ? Math.round(stats.minutes / stats.daysActive) : 0}<small> mnt</small></b></div>
      </section>

      <section className="card"><Heatmap byDay={stats.byDay} /></section>

      {days.length === 0 && <div className="empty">Belum ada catatan. Buka <Link to="/roadmap" className="link">materi minggu 1</Link>, tekan ▶ Mulai belajar, dan jurnal ini akan mulai terisi.</div>}

      {days.map((d) => (
        <section key={d} className="journal-day">
          <h3>{fmtDate(d)} <span className="muted small">· {groups[d].reduce((a, l) => a + l.minutes, 0)} menit</span></h3>
          <ul>
            {groups[d].map((l) => {
              const w = getWeek(l.weekId)
              return (
                <li key={l.id} className="journal-item">
                  <span className="pill">{l.minutes} mnt</span>
                  <span>
                    <Link to={`/week/${l.weekId}`} className="link">Minggu {l.weekId}: {w?.title}</Link>
                    <small className="muted"> · {SESSIONS.find((s) => s.key === l.session)?.label}{l.note ? ` · ${l.note}` : ''}</small>
                  </span>
                  <button className="icon-btn" title="Hapus" onClick={() => window.confirm('Hapus catatan ini?') && removeLog(l.id)}>✕</button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <section className="card">
        <h3>💾 Backup progress</h3>
        <p className="muted small">Progress tersimpan di browser ini (localStorage). Export rutin agar tidak hilang saat ganti browser/perangkat.</p>
        <div className="sim-actions">
          <button className="btn" onClick={exportData}>⬇ Export JSON</button>
          <button className="btn" onClick={() => file.current.click()}>⬆ Import JSON</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={onImport} />
          <button className="btn danger" onClick={() => window.confirm('Hapus SEMUA progress? Tidak bisa dibatalkan.') && reset()}>Reset semua</button>
        </div>
      </section>
    </div>
  )
}
