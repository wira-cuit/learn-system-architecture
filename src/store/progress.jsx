import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { MODULES, SESSIONS, WEEKS, PASS_SCORE, sessionId } from '../data/curriculum.js'

const KEY = 'eea-progress-v1'
const EMPTY = { sessions: {}, quiz: {}, notes: {}, log: [], startedAt: null }

const load = () => {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return EMPTY
  }
}

export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}

const Ctx = createContext(null)

export function ProgressProvider({ children }) {
  const [state, setState] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage penuh / diblokir: progress tetap ada di memori */
    }
  }, [state])

  const update = useCallback((fn) => setState((s) => ({ ...fn(s), startedAt: s.startedAt || new Date().toISOString() })), [])

  const actions = useMemo(() => ({
    toggleSession: (weekId, key) => update((s) => {
      const id = sessionId(weekId, key)
      const sessions = { ...s.sessions }
      if (sessions[id]) delete sessions[id]
      else sessions[id] = new Date().toISOString()
      return { ...s, sessions }
    }),
    saveQuiz: (weekId, score) => update((s) => {
      const prev = s.quiz[weekId] || { best: 0, attempts: 0 }
      const quiz = { ...s.quiz, [weekId]: { best: Math.max(prev.best, score), attempts: prev.attempts + 1, last: score, at: new Date().toISOString() } }
      const sessions = { ...s.sessions }
      const id = sessionId(weekId, 's4')
      if (score >= PASS_SCORE && !sessions[id]) sessions[id] = new Date().toISOString()
      return { ...s, quiz, sessions }
    }),
    saveNote: (weekId, text) => update((s) => ({ ...s, notes: { ...s.notes, [weekId]: text } })),
    addLog: (entry) => update((s) => ({ ...s, log: [{ id: crypto.randomUUID(), at: new Date().toISOString(), ...entry }, ...s.log] })),
    removeLog: (id) => update((s) => ({ ...s, log: s.log.filter((l) => l.id !== id) })),
    importData: (data) => setState({ ...EMPTY, ...data }),
    reset: () => setState(EMPTY),
  }), [update])

  const value = useMemo(() => ({ state, ...actions, stats: computeStats(state) }), [state, actions])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useProgress = () => useContext(Ctx)

export const weekProgress = (state, weekId) => SESSIONS.filter((s) => state.sessions[sessionId(weekId, s.key)]).length / SESSIONS.length

export const moduleProgress = (state, mod) => mod.weeks.reduce((a, w) => a + weekProgress(state, w.id), 0) / mod.weeks.length

function computeStats(state) {
  const minutes = state.log.reduce((a, l) => a + l.minutes, 0)
  const byDay = {}
  for (const l of state.log) byDay[l.date] = (byDay[l.date] || 0) + l.minutes

  let streak = 0
  const d = new Date()
  if (!byDay[today(d)]) d.setDate(d.getDate() - 1)
  while (byDay[today(d)]) {
    streak++
    d.setDate(d.getDate() - 1)
  }

  const doneSessions = Object.keys(state.sessions).length
  const nextWeek = WEEKS.find((w) => weekProgress(state, w.id) < 1) || null
  const modulesDone = MODULES.filter((m) => moduleProgress(state, m) === 1).length

  return {
    minutes,
    byDay,
    streak,
    doneSessions,
    totalSessions: WEEKS.length * SESSIONS.length,
    percent: doneSessions / (WEEKS.length * SESSIONS.length),
    nextWeek,
    modulesDone,
    daysActive: Object.keys(byDay).length,
  }
}
