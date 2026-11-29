import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ProgressProvider } from './store/progress.jsx'
import App from './App.jsx'
import './index.css'
import { Analytics } from "@vercel/analytics/react"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <ProgressProvider>
        <Analytics />
        <App />
      </ProgressProvider>
    </HashRouter>
  </StrictMode>,
)
