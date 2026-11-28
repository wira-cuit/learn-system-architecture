import { today } from '../store/progress.jsx'

// Kalender aktivitas ala GitHub: 20 minggu terakhir, warna = menit belajar per hari.
const WEEKS = 20
const level = (m) => (!m ? 0 : m < 30 ? 1 : m < 90 ? 2 : m < 180 ? 3 : 4)

export default function Heatmap({ byDay }) {
  const end = new Date()
  const start = new Date(end)
  start.setDate(end.getDate() - (WEEKS * 7 - 1) - end.getDay())
  const cols = []
  const d = new Date(start)
  for (let c = 0; c < WEEKS + 1; c++) {
    const col = []
    for (let r = 0; r < 7; r++) {
      const key = today(d)
      col.push(d > end ? null : { key, m: byDay[key] || 0 })
      d.setDate(d.getDate() + 1)
    }
    cols.push(col)
  }
  return (
    <div className="heatmap-wrap">
      <div className="heatmap">
        {cols.map((col, i) => (
          <div key={i} className="heatmap-col">
            {col.map((cell, j) => (cell ? <span key={j} className={`cell l${level(cell.m)}`} title={`${cell.key}: ${cell.m} menit`} /> : <span key={j} className="cell blank" />))}
          </div>
        ))}
      </div>
      <div className="heatmap-legend muted small">
        Sedikit {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`cell l${l}`} />)} Banyak
      </div>
    </div>
  )
}
