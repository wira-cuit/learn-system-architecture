import { useEffect, useState } from 'react'
import { SESSIONS } from '../data/curriculum.js'
import { today, useProgress } from '../store/progress.jsx'

const TIMER_KEY = 'eea-timer'
const fmt = (s) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':')

const readTimer = () => {
  try {
    return JSON.parse(localStorage.getItem(TIMER_KEY))
  } catch {
    return null
  }
}
const writeTimer = (v) => {
  try {
    v ? localStorage.setItem(TIMER_KEY, JSON.stringify(v)) : localStorage.removeItem(TIMER_KEY)
  } catch {
    /* abaikan */
  }
}

// Timer belajar: tetap jalan walau pindah halaman (start time disimpan), lalu dicatat ke jurnal.
export default function StudyTimer({ weekId, session }) {
  const { addLog } = useProgress()
  const [timer, setTimer] = useState(readTimer)
  const [now, setNow] = useState(Date.now())
  const [manual, setManual] = useState(false)
  const [form, setForm] = useState({ minutes: 60, note: '' })

  useEffect(() => {
    if (!timer) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [timer])

  const running = timer && timer.weekId === weekId
  const elsewhere = timer && timer.weekId !== weekId
  const elapsed = timer ? Math.floor((now - timer.start) / 1000) : 0

  const start = () => {
    const t = { weekId, session, start: Date.now() }
    writeTimer(t)
    setTimer(t)
    setNow(Date.now())
  }
  const stop = () => {
    const minutes = Math.max(1, Math.round(elapsed / 60))
    addLog({ date: today(), minutes, weekId: timer.weekId, session: timer.session, note: '' })
    writeTimer(null)
    setTimer(null)
  }
  const saveManual = (e) => {
    e.preventDefault()
    addLog({ date: today(), minutes: Number(form.minutes), weekId, session, note: form.note })
    setManual(false)
    setForm({ minutes: 60, note: '' })
  }

  const label = SESSIONS.find((s) => s.key === session)?.label

  return (
    <div className="timer">
      <div className="timer-face">
        <span className={`dot ${running ? 'live' : ''}`} />
        <span className="timer-time">{running ? fmt(elapsed) : '00:00:00'}</span>
        <span className="muted small">{running ? `Belajar: ${label}` : elsewhere ? `Timer berjalan di Minggu ${timer.weekId}` : 'Timer belajar'}</span>
      </div>
      <div className="timer-actions">
        {running ? <button className="btn primary" onClick={stop}>⏹ Selesai & catat</button> : <button className="btn primary" disabled={elsewhere} onClick={start}>▶ Mulai belajar</button>}
        <button className="btn ghost" onClick={() => setManual(!manual)}>+ Catat manual</button>
      </div>
      {manual && (
        <form className="timer-manual" onSubmit={saveManual}>
          <label>Durasi (menit)<input type="number" min="5" max="600" step="5" value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })} /></label>
          <label>Catatan singkat<input value={form.note} placeholder="mis. baca bab 7 DDIA" onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
          <button className="btn">Simpan</button>
        </form>
      )}
    </div>
  )
}
