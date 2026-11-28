import { useState } from 'react'

// Client kirim pembayaran → server memproses → response hilang (timeout) → client retry.
export default function IdempotencySim() {
  const [useKey, setUseKey] = useState(false)
  const [charges, setCharges] = useState([])
  const [log, setLog] = useState([])
  const key = 'idem-7f3a'

  const send = (retry) => {
    const exists = useKey && charges.some((c) => c.key === key)
    const entry = []
    if (exists) {
      entry.push(`${retry ? 'Retry' : 'Request'} dengan Idempotency-Key ${key} → server: key sudah pernah diproses, kembalikan hasil lama ✅`)
    } else {
      setCharges((c) => [...c, { id: c.length + 1, key: useKey ? key : null }])
      entry.push(`${retry ? 'Retry' : 'Request'} bayar Rp100.000 → server MEMOTONG saldo (charge #${charges.length + 1})`)
      if (!retry) entry.push('…response hilang di jaringan. Client hanya melihat TIMEOUT ⌛')
    }
    setLog((l) => [...l, ...entry])
  }
  const reset = (k) => {
    setUseKey(k)
    setCharges([])
    setLog([])
  }
  const total = charges.length * 100000
  return (
    <div className="sim">
      <div className="sim-head">
        <strong>Simulasi: timeout lalu retry pembayaran</strong>
        <div className="seg">
          <button className={!useKey ? 'on' : ''} onClick={() => reset(false)}>Tanpa idempotency key</button>
          <button className={useKey ? 'on' : ''} onClick={() => reset(true)}>Dengan idempotency key</button>
        </div>
      </div>
      <div className="sim-actions">
        <button className="btn primary" disabled={log.length > 0} onClick={() => send(false)}>1. Kirim pembayaran</button>
        <button className="btn" disabled={!log.length} onClick={() => send(true)}>2. Retry (karena timeout)</button>
      </div>
      <ol className="race-steps">{log.map((l, i) => <li key={i} className="done">{l}</li>)}</ol>
      <div className={`sim-verdict ${charges.length > 1 ? 'bad' : charges.length ? 'good' : ''}`}>
        Saldo user terpotong: <b>Rp{total.toLocaleString('id-ID')}</b> ({charges.length}× charge)
        {charges.length > 1 && ' 💥 User membayar dua kali untuk satu pesanan!'}
      </div>
    </div>
  )
}
