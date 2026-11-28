import { useEffect, useMemo, useState } from 'react'
import { Marked } from 'marked'
import Diagram from './Diagram.jsx'
import { SIMS } from './sims/index.js'

// Bab teori panjang per minggu: src/content/wNN.md (dimuat saat dibuka).
// Blok khusus di dalam Markdown:
//   ```diagram  { JSON diagram, format sama dengan Diagram.jsx }```
//   ```sim  race```
const FILES = import.meta.glob('../content/w*.md', { query: '?raw', import: 'default' })
const fileFor = (weekId) => `../content/w${String(weekId).padStart(2, '0')}.md`

export const hasChapter = (weekId) => fileFor(weekId) in FILES

const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')

const md = new Marked({
  renderer: {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens)
      return `<h${depth} id="${slug(html)}">${html}</h${depth}>`
    },
  },
})

const BLOCK = /```(diagram|sim)\s*\n([\s\S]*?)```/g

function parse(src) {
  const parts = []
  let last = 0
  for (const m of src.matchAll(BLOCK)) {
    parts.push({ type: 'md', html: md.parse(src.slice(last, m.index)) })
    parts.push(m[1] === 'sim' ? { type: 'sim', name: m[2].trim() } : { type: 'diagram', data: JSON.parse(m[2]) })
    last = m.index + m[0].length
  }
  parts.push({ type: 'md', html: md.parse(src.slice(last)) })
  const toc = [...src.matchAll(/^## (.+)$/gm)].map((h) => ({ id: slug(md.parseInline(h[1])), text: h[1].replace(/[*`]/g, '') }))
  const minutes = Math.round(src.split(/\s+/).length / 120) // bacaan teknis ±120 kata/menit
  return { parts, toc, minutes }
}

export default function Chapter({ weekId }) {
  const [src, setSrc] = useState(null)

  useEffect(() => {
    let alive = true
    FILES[fileFor(weekId)]().then((s) => alive && setSrc(s))
    return () => { alive = false }
  }, [weekId])

  const doc = useMemo(() => (src ? parse(src) : null), [src])
  if (!doc) return <p className="muted">Memuat bab…</p>

  return (
    <div className="chapter">
      <nav className="chapter-toc">
        <div className="muted small">📚 Daftar isi · ±{doc.minutes} menit membaca (belum termasuk latihan)</div>
        <ol>{doc.toc.map((t) => <li key={t.id}><a href={`#${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }) }}>{t.text}</a></li>)}</ol>
      </nav>
      {doc.parts.map((p, i) => {
        if (p.type === 'md') return <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
        if (p.type === 'diagram') return <Diagram key={i} diagram={p.data} />
        const Sim = SIMS[p.name]
        return Sim ? <Sim key={i} /> : null
      })}
    </div>
  )
}
