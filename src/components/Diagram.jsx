// Diagram berbasis data: rows = baris node (atas ke bawah), edges = [dari, ke, label?, 'dashed'?]
// Node bisa string "Label" atau [label, tone] dengan tone: accent | good | bad | warn
const W = 720
const ROW_H = 104
const NODE_H = 54

const norm = (n) => (Array.isArray(n) ? { label: n[0], tone: n[1] } : { label: n })

export default function Diagram({ diagram }) {
  if (!diagram) return null
  const { rows, edges = [], title, caption } = diagram
  const pos = {}
  rows.forEach((row, r) => {
    const nw = Math.min(170, W / row.length - 24)
    row.forEach((raw, c) => {
      const n = norm(raw)
      const cx = (W / row.length) * (c + 0.5)
      pos[n.label] = { ...n, x: cx - nw / 2, y: 20 + r * ROW_H, w: nw, cx, cy: 20 + r * ROW_H + NODE_H / 2 }
    })
  })
  const H = 20 + rows.length * ROW_H - (ROW_H - NODE_H) + 20

  const line = (a, b) => {
    if (Math.abs(a.cy - b.cy) < 2) {
      const dir = b.cx > a.cx ? 1 : -1
      return [a.cx + (dir * a.w) / 2, a.cy, b.cx - (dir * b.w) / 2, b.cy]
    }
    const down = b.cy > a.cy
    return [a.cx, down ? a.y + NODE_H : a.y, b.cx, down ? b.y : b.y + NODE_H]
  }

  return (
    <figure className="diagram">
      {title && <figcaption className="diagram-title">{title}</figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="arrow-head" />
          </marker>
        </defs>
        {edges.map(([from, to, label, style], i) => {
          const a = pos[from]
          const b = pos[to]
          if (!a || !b) return null
          const [x1, y1, x2, y2] = line(a, b)
          const mx = (x1 + x2) / 2
          const my = (y1 + y2) / 2
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} className={`edge ${style || ''}`} markerEnd="url(#arrow)" />
              {label && (
                <g>
                  <rect x={mx - label.length * 3.4 - 6} y={my - 10} width={label.length * 6.8 + 12} height={20} rx={6} className="edge-label-bg" />
                  <text x={mx} y={my + 4} textAnchor="middle" className="edge-label">{label}</text>
                </g>
              )}
            </g>
          )
        })}
        {Object.values(pos).map((n) => {
          const lines = n.label.split('\n')
          return (
            <g key={n.label}>
              <rect x={n.x} y={n.y} width={n.w} height={NODE_H} rx={12} className={`node ${n.tone || ''}`} />
              {lines.map((l, i) => (
                <text key={i} x={n.cx} y={n.cy + 5 + (i - (lines.length - 1) / 2) * 16} textAnchor="middle" className={`node-text ${i ? 'sub' : ''}`}>{l}</text>
              ))}
            </g>
          )
        })}
      </svg>
      {caption && <p className="diagram-caption">{caption}</p>}
    </figure>
  )
}
