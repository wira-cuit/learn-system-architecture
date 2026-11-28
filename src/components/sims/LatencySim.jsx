import { useMemo, useState } from 'react'

// Membuat 1000 sampel latency: mayoritas cepat, sebagian kecil sangat lambat (tail latency).
function sample(slowPct, seed) {
  let x = seed
  const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: 1000 }, () => (rnd() < slowPct / 100 ? 800 + rnd() * 2200 : 40 + rnd() * rnd() * 160)).sort((a, b) => a - b)
}
const pct = (arr, p) => Math.round(arr[Math.min(arr.length - 1, Math.floor((p / 100) * arr.length))])

export default function LatencySim() {
  const [slow, setSlow] = useState(3)
  const data = useMemo(() => sample(slow, 42), [slow])
  const avg = Math.round(data.reduce((a, b) => a + b, 0) / data.length)
  const bins = Array.from({ length: 30 }, (_, i) => data.filter((v) => v >= i * 100 && v < (i + 1) * 100).length)
  const maxBin = Math.max(...bins)
  const marks = [['P50', pct(data, 50)], ['P95', pct(data, 95)], ['P99', pct(data, 99)]]
  return (
    <div className="sim">
      <div className="sim-head">
        <strong>Simulasi: 1.000 request, kenapa rata-rata menipu?</strong>
        <label className="sim-control">
          Request yang lambat: <b>{slow}%</b>
          <input type="range" min="0" max="15" step="0.5" value={slow} onChange={(e) => setSlow(Number(e.target.value))} />
        </label>
      </div>
      <div className="histo">
        {bins.map((b, i) => <div key={i} className={`histo-bar ${i >= 8 ? 'slow' : ''}`} style={{ height: `${(b / maxBin) * 100}%` }} title={`${i * 100}–${(i + 1) * 100} ms: ${b}`} />)}
      </div>
      <div className="histo-axis muted small"><span>0 ms</span><span>1.500 ms</span><span>3.000 ms</span></div>
      <div className="stat-row">
        <div className="stat-mini"><span>Rata-rata</span><b>{avg} ms</b></div>
        {marks.map(([k, v]) => <div key={k} className="stat-mini"><span>{k}</span><b>{v} ms</b></div>)}
      </div>
      <p className="muted small">P95 = 95% request lebih cepat dari angka ini. Satu halaman sering memanggil 20+ API: dengan P99 jelek, hampir setiap user akan merasakan request lambat.</p>
    </div>
  )
}
