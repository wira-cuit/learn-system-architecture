import { useState } from 'react'

const THRESHOLD = 3
const COOLDOWN = 3

// State machine circuit breaker: CLOSED → (gagal beruntun) → OPEN → (cooldown) → HALF-OPEN → sukses: CLOSED / gagal: OPEN
export default function CircuitSim() {
  const [healthy, setHealthy] = useState(true)
  const [cb, setCb] = useState({ state: 'CLOSED', fails: 0, wait: 0 })
  const [log, setLog] = useState([])

  const call = () => {
    let { state, fails, wait } = cb
    let msg
    if (state === 'OPEN') {
      wait -= 1
      msg = `⚡ Ditolak instan (fallback: “layanan sedang sibuk”). Cooldown sisa ${wait}`
      if (wait <= 0) state = 'HALF-OPEN'
    } else if (healthy) {
      msg = state === 'HALF-OPEN' ? '✅ Request percobaan sukses → kembali CLOSED' : '✅ Sukses (40 ms)'
      state = 'CLOSED'
      fails = 0
    } else {
      fails += 1
      msg = `❌ Timeout 5 detik… (gagal ${fails}x)`
      if (state === 'HALF-OPEN' || fails >= THRESHOLD) {
        state = 'OPEN'
        wait = COOLDOWN
        msg += ' → circuit OPEN'
      }
    }
    setCb({ state, fails, wait })
    setLog((l) => [msg, ...l].slice(0, 7))
  }
  return (
    <div className="sim">
      <div className="sim-head">
        <strong>Simulasi: circuit breaker ke Payment Service</strong>
        <label className="toggle">
          <input type="checkbox" checked={healthy} onChange={(e) => setHealthy(e.target.checked)} />
          Payment Service {healthy ? 'sehat 🟢' : 'mati 🔴'}
        </label>
      </div>
      <div className="cb-states">
        {['CLOSED', 'OPEN', 'HALF-OPEN'].map((s) => <div key={s} className={`cb-state ${cb.state === s ? 'on ' + s.toLowerCase() : ''}`}>{s}</div>)}
      </div>
      <div className="sim-actions">
        <button className="btn primary" onClick={call}>Kirim request</button>
        <span className="muted small">Gagal {THRESHOLD}× beruntun → OPEN selama {COOLDOWN} request</span>
      </div>
      <ul className="cache-log">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </div>
  )
}
