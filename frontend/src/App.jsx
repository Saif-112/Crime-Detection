import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Radio, AlertTriangle, Upload, Cpu, Shield } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import LiveStream from './pages/LiveStream'
import Incidents from './pages/Incidents'
import Analyze from './pages/Analyze'
import ModelInfo from './pages/ModelInfo'

const NAV = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, section: 'MONITOR' },
  { path: '/live', label: 'Live Stream', icon: Radio, section: null },
  { path: '/incidents', label: 'Incidents', icon: AlertTriangle, badge: true, section: 'ANALYZE' },
  { path: '/analyze', label: 'Video Upload', icon: Upload, section: null },
  { path: '/model', label: 'Model Info', icon: Cpu, section: 'SYSTEM' },
]

function Shell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [time, setTime] = useState('')
  const [activeCount, setActiveCount] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString('en-IN', { hour12: false })), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(s => setActiveCount(s.active)).catch(() => {})
    const interval = setInterval(() => {
      fetch('/api/stats').then(r => r.json()).then(s => setActiveCount(s.active)).catch(() => {})
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  let lastSection = null

  return (
    <div className="app-shell">
      {/* Topbar */}
      <header className="topbar">
        <Shield size={18} style={{ color: 'var(--accent)' }} />
        <div className="topbar-brand">SentinelAI</div>
        <div className="topbar-patent">Patent 202531015187A</div>
        <div className="topbar-status">
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)' }}>
            LSTM+RNN · MediaPipe Holistic
          </div>
          <div className="flex items-center gap-2" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: activeCount > 0 ? 'var(--critical)' : 'var(--text-dim)' }}>
            <div className={`status-dot ${activeCount > 0 ? 'red' : ''}`} />
            {activeCount} active alerts
          </div>
          <div className="topbar-time">{time}</div>
        </div>
      </header>

      {/* Sidebar */}
      <nav className="sidebar">
        {NAV.map((item) => {
          const showSection = item.section && item.section !== lastSection
          if (showSection) lastSection = item.section
          const Icon = item.icon
          const active = location.pathname === item.path
          return (
            <React.Fragment key={item.path}>
              {showSection && <div className="nav-section">{item.section}</div>}
              <div className={`nav-item ${active ? 'active' : ''}`} onClick={() => navigate(item.path)}>
                <Icon size={15} />
                {item.label}
                {item.badge && activeCount > 0 && <span className="nav-badge">{activeCount}</span>}
              </div>
            </React.Fragment>
          )
        })}
        <div style={{ marginTop: 'auto', padding: '20px 20px 0', borderTop: '1px solid var(--border)', marginTop: 40 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-dim)', lineHeight: 1.8 }}>
            <div>FastAPI · React · Vite</div>
            <div>TensorFlow/Keras</div>
            <div style={{ color: 'rgba(0,229,255,0.4)', marginTop: 6 }}>v1.0.0-demo</div>
          </div>
        </div>
      </nav>

      {/* Main */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/live" element={<LiveStream />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/analyze" element={<Analyze />} />
          <Route path="/model" element={<ModelInfo />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
