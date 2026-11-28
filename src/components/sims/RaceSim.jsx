import { useState } from 'react'

// Dua pembeli membeli 1 barang terakhir. Tanpa lock: read-read-write-write → oversell.
const PLANS = {
  none: [
    { who: 'A', act: 'read', text: 'A membaca stok' },
    { who: 'B', act: 'read', text: 'B membaca stok' },
    { who: 'A', act: 'write', text: 'A: stok > 0, tulis stok = baca − 1' },
    { who: 'B', act: 'write', text: 'B: stok > 0, tulis stok = baca − 1' },
  ],
  lock: [
    { who: 'A', act: 'lock', text: 'A: SELECT … FOR UPDATE (kunci baris)' },
    { who: 'B', act: 'wait', text: 'B: SELECT … FOR UPDATE → menunggu kunci A' },
    { who: 'A', act: 'write', text: 'A: stok > 0, tulis stok − 1, COMMIT (kunci lepas)' },
    { who: 'B', act: 'read', text: 'B: dapat kunci, membaca stok terbaru' },
    { who: 'B', act: 'reject', text: 'B: stok = 0 → transaksi ditolak' },
  ],
  atomic: [
    { who: 'A', act: 'atomic', text: 'A: UPDATE stok = stok − 1 WHERE stok > 0 → 1 baris' },
    { who: 'B', act: 'atomic', text: 'B: UPDATE stok = stok − 1 WHERE stok > 0 → 0 baris' },
    { who: 'B', act: 'reject', text: 'B: 0 baris berubah → ditolak' },
  ],
}

function run(plan, steps) {
  let stock = 1
  const seen = {}
  const sold = []
  plan.slice(0, steps).forEach((s) => {
    if (s.act === 'read' || s.act === 'lock') seen[s.who] = stock
    if (s.act === 'write' && seen[s.who] > 0) {
      stock = seen[s.who] - 1
      sold.push(s.who)
    }
    if (s.act === 'atomic' && stock > 0) {
      stock -= 1
      sold.push(s.who)
    }
  })
  return { stock, seen, sold }
}

export default function RaceSim() {
  const [mode, setMode] = useState('none')
  const [steps, setSteps] = useState(0)
  const plan = PLANS[mode]
  const { stock, seen, sold } = run(plan, steps)
  const done = steps === plan.length
  const pick = (m) => {
    setMode(m)
    setSteps(0)
  }
  return (
    <div className="sim">
      <div className="sim-head">
        <strong>Simulasi: 2 pembeli, 1 stok terakhir</strong>
        <div className="seg">
          {[['none', 'Tanpa proteksi'], ['lock', 'Pessimistic lock'], ['atomic', 'Atomic update']].map(([k, l]) => (
            <button key={k} className={mode === k ? 'on' : ''} onClick={() => pick(k)}>{l}</button>
          ))}
        </div>
      </div>
      <div className="race">
        <div className="race-actor">🧑 A<small>{seen.A !== undefined ? `melihat stok ${seen.A}` : '—'}</small></div>
        <div className={`race-db ${stock < 0 || sold.length > 1 ? 'bad' : ''}`}>🗄️ stok = <b>{stock}</b><small>terjual: {sold.length ? sold.join(', ') : '—'}</small></div>
        <div className="race-actor">👩 B<small>{seen.B !== undefined ? `melihat stok ${seen.B}` : '—'}</small></div>
      </div>
      <ol className="race-steps">
        {plan.map((s, i) => (
          <li key={i} className={i < steps ? 'done' : i === steps ? 'next' : ''}>{s.text}</li>
        ))}
      </ol>
      <div className="sim-actions">
        <button className="btn primary" disabled={done} onClick={() => setSteps(steps + 1)}>Langkah berikutnya ▸</button>
        <button className="btn ghost" onClick={() => setSteps(0)}>Ulang</button>
      </div>
      {done && (
        <p className={`sim-verdict ${sold.length > 1 ? 'bad' : 'good'}`}>
          {sold.length > 1 ? '💥 Oversell! Dua orang membeli 1 barang. Keduanya membaca stok = 1 sebelum ada yang menulis (lost update).' : '✅ Aman. Hanya satu pembeli yang berhasil, yang lain ditolak dengan benar.'}
        </p>
      )}
    </div>
  )
}
