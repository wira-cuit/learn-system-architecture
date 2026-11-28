import { useMemo, useState } from 'react'
import { PASS_SCORE } from '../data/curriculum.js'
import { useProgress } from '../store/progress.jsx'
import { Inline } from './RichText.jsx'

// Acak urutan opsi secara deterministik (seed = minggu + nomor soal) agar posisi jawaban benar bervariasi.
function shuffle(q, seed) {
  let x = seed
  const order = q.options.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    x = (x * 16807) % 2147483647
    const j = x % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) }
}

export default function Quiz({ week }) {
  const { state, saveQuiz } = useProgress()
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const quiz = useMemo(() => week.quiz.map((q, i) => shuffle(q, week.id * 97 + i * 13 + 7)), [week])
  const record = state.quiz[week.id]
  const total = quiz.length
  const score = Math.round((quiz.filter((q, i) => answers[i] === q.answer).length / total) * 100)

  const submit = () => {
    setSubmitted(true)
    saveQuiz(week.id, score)
  }
  const retry = () => {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <div className="quiz">
      {record && (
        <div className={`quiz-record ${record.best >= PASS_SCORE ? 'pass' : ''}`}>
          Nilai terbaik: <strong>{record.best}</strong> · {record.attempts}× percobaan {record.best >= PASS_SCORE ? '· ✅ Lulus' : `· butuh ${PASS_SCORE} untuk lulus`}
        </div>
      )}
      {quiz.map((q, i) => (
        <fieldset key={i} className="quiz-q">
          <legend><span className="quiz-num">{i + 1}</span><Inline text={q.q} /></legend>
          {q.options.map((opt, j) => {
            const chosen = answers[i] === j
            const cls = submitted ? (j === q.answer ? 'correct' : chosen ? 'wrong' : '') : chosen ? 'chosen' : ''
            return (
              <label key={j} className={`quiz-opt ${cls}`}>
                <input type="radio" name={`q${i}`} checked={chosen} disabled={submitted} onChange={() => setAnswers({ ...answers, [i]: j })} />
                <Inline text={opt} />
              </label>
            )
          })}
          {submitted && <p className="quiz-why">💡 <Inline text={q.why} /></p>}
        </fieldset>
      ))}
      {submitted ? (
        <div className={`quiz-result ${score >= PASS_SCORE ? 'pass' : 'fail'}`}>
          <div className="quiz-score">{score}</div>
          <div>
            <strong>{score >= PASS_SCORE ? 'Lulus! Sesi Assessment otomatis ditandai selesai.' : 'Belum lulus.'}</strong>
            <p>{score >= PASS_SCORE ? 'Sekarang coba jelaskan jawabanmu dengan kata-katamu sendiri di catatan minggu ini.' : 'Baca penjelasan di tiap soal, ulangi bagian teori yang terkait, lalu coba lagi.'}</p>
          </div>
          <button className="btn" onClick={retry}>Ulangi</button>
        </div>
      ) : (
        <button className="btn primary" disabled={Object.keys(answers).length < total} onClick={submit}>
          Kirim jawaban ({Object.keys(answers).length}/{total})
        </button>
      )}
    </div>
  )
}
