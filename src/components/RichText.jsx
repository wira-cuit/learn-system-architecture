// Render teks sederhana: **tebal**, `kode`, dan paragraf dipisah baris kosong.
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`)/g

export function Inline({ text }) {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    return part
  })
}

export default function RichText({ text }) {
  const blocks = Array.isArray(text) ? text : String(text).split(/\n\s*\n/)
  return blocks.map((b, i) => <p key={i}><Inline text={b} /></p>)
}
