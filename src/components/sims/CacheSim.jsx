import { useState } from 'react'

const KEYS = ['produk:1', 'produk:2', 'produk:3']
const TTL = 5

// Cache-aside: cek cache → miss → baca DB (lambat) → simpan ke cache dengan TTL.
export default function CacheSim() {
  const [tick, setTick] = useState(0)
  const [cache, setCache] = useState({})
  const [log, setLog] = useState([])
  const [stats, setStats] = useState({ hit: 0, miss: 0 })

  const request = (key) => {
    const t = tick + 1
    const entry = cache[key]
    const hit = entry && entry.exp > t
    setTick(t)
    setStats((s) => ({ ...s, [hit ? 'hit' : 'miss']: s[hit ? 'hit' : 'miss'] + 1 }))
    if (!hit) setCache((c) => ({ ...c, [key]: { exp: t + TTL } }))
    setLog((l) => [{ t, key, hit, ms: hit ? 2 : 120 }, ...l].slice(0, 6))
  }
  const invalidate = () => {
    setCache({})
    setLog((l) => [{ t: tick, key: 'semua key', inv: true }, ...l].slice(0, 6))
  }
  const total = stats.hit + stats.miss
  return (
    <div className="sim">
      <div className="sim-head">
        <strong>Simulasi: cache-aside dengan TTL {TTL} detik</strong>
        <span className="muted small">detik ke-{tick} · hit ratio {total ? Math.round((stats.hit / total) * 100) : 0}%</span>
      </div>
      <div className="cache-grid">
        {KEYS.map((k) => {
          const e = cache[k]
          const alive = e && e.exp > tick
          return (
            <button key={k} className={`cache-key ${alive ? 'warm' : ''}`} onClick={() => request(k)}>
              GET {k}
              <small>{alive ? `di cache, sisa ${e.exp - tick}s` : 'tidak ada di cache'}</small>
            </button>
          )
        })}
      </div>
      <div className="sim-actions">
        <button className="btn ghost" onClick={() => setTick(tick + 1)}>⏱ Majukan waktu 1s</button>
        <button className="btn ghost" onClick={invalidate}>🧹 Invalidate (data berubah)</button>
      </div>
      <ul className="cache-log">
        {log.map((l, i) => (
          <li key={i} className={l.inv ? 'inv' : l.hit ? 'hit' : 'miss'}>
            t={l.t} · {l.key} · {l.inv ? 'cache dikosongkan' : l.hit ? `HIT ⚡ ${l.ms} ms` : `MISS → query DB 🐢 ${l.ms} ms, simpan ke cache`}
          </li>
        ))}
      </ul>
    </div>
  )
}
