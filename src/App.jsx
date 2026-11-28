import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { useProgress } from './store/progress.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Roadmap from './pages/Roadmap.jsx'
import ModulePage from './pages/ModulePage.jsx'
import WeekPage from './pages/WeekPage.jsx'
import Journal from './pages/Journal.jsx'
import Guide from './pages/Guide.jsx'

const NAV = [
  ['/', '🏠', 'Dashboard'],
  ['/roadmap', '🗺️', 'Kurikulum'],
  ['/journal', '📓', 'Jurnal Belajar'],
  ['/guide', '🧭', 'Panduan & Capstone'],
]

export default function App() {
  const { stats } = useProgress()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="shell">
      <header className="topbar">
        <button className="icon-btn" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <span className="brand-sm">EEA</span>
        <span className="pill">🔥 {stats.streak} hari</span>
      </header>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-logo">EE</span>
          <div>
            <strong>Enterprise Engineering</strong>
            <small>Academy · 48 minggu</small>
          </div>
        </div>
        <nav>
          {NAV.map(([to, icon, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className="nav-link">
              <span>{icon}</span>{label}
            </NavLink>
          ))}
        </nav>
        <div className="side-progress">
          <div className="muted small">Progress keseluruhan</div>
          <div className="progress"><div style={{ width: `${stats.percent * 100}%` }} /></div>
          <div className="small">{Math.round(stats.percent * 100)}% · {stats.modulesDone}/12 modul · 🔥 {stats.streak} hari</div>
        </div>
      </aside>
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/module/:id" element={<ModulePage />} />
          <Route path="/week/:id" element={<WeekPage />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  )
}
