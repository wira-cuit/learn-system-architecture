import { useState } from 'react'

const FNS = [
  { name: 'O(1)', f: () => 1, ex: 'ambil dari hash map' },
  { name: 'O(log n)', f: (n) => Math.max(1, Math.log2(n)), ex: 'binary search / index B-Tree' },
  { name: 'O(n)', f: (n) => n, ex: 'loop satu kali' },
  { name: 'O(n log n)', f: (n) => n * Math.max(1, Math.log2(n)), ex: 'sorting yang baik' },
  { name: 'O(n²)', f: (n) => n * n, ex: 'loop di dalam loop' },
]
const fmt = (x) => (x >= 1e9 ? (x / 1e9).toFixed(1) + ' M' : x >= 1e6 ? (x / 1e6).toFixed(1) + ' jt' : x >= 1e3 ? (x / 1e3).toFixed(1) + ' rb' : Math.round(x))

export default function BigOSim() {
  const [exp, setExp] = useState(3)
  const n = Math.round(10 ** exp)
  const vals = FNS.map((x) => x.f(n))
  const max = Math.log10(Math.max(...vals) + 1)
  return (
    <div className="sim">
      <div className="sim-head">
        <strong>Simulasi: berapa langkah kerja saat data membesar?</strong>
        <label className="sim-control">
          Jumlah data (n): <b>{fmt(n)}</b>
          <input type="range" min="1" max="7" step="0.1" value={exp} onChange={(e) => setExp(Number(e.target.value))} />
        </label>
      </div>
      {FNS.map((x, i) => (
        <div key={x.name} className="bar-row">
          <span className="bar-label">{x.name}</span>
          <div className="bar-track"><div className={`bar-fill t${i}`} style={{ width: `${(Math.log10(vals[i] + 1) / max) * 100}%` }} /></div>
          <span className="bar-value">{fmt(vals[i])} langkah</span>
          <span className="muted small bar-ex">{x.ex}</span>
        </div>
      ))}
      <p className="muted small">Skala bar logaritmik. Andaikan 1 langkah = 1 mikrodetik: pada n = 1 juta, O(n²) butuh ±11,5 hari, sedangkan O(log n) selesai dalam 20 mikrodetik.</p>
    </div>
  )
}
