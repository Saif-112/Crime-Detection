import React, { useEffect, useState } from 'react'
import { AlertTriangle, Camera, Activity, CheckCircle, Zap, Shield } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { api } from '../utils/api'
import { SeverityBadge, ConfidenceBar, Spinner } from '../components/Shared'

const SEV_COLORS = { critical: '#ff3d71', high: '#ff9100', medium: '#ffd600', low: '#00e676', none: '#2d4a5e' }

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
      <div style={{ color: 'var(--text-dim)' }}>{label}</div>
      <div style={{ color: 'var(--accent)' }}>{payload[0].value} incidents</div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.stats(), api.incidents({ limit: 8 })]).then(([s, i]) => {
      setStats(s)
      setIncidents(i.incidents)
      setLoading(false)
    })
  }, [])

  if (loading) return <div className="flex items-center gap-3" style={{ padding: 40 }}><Spinner /><span className="text-dim">Loading system data…</span></div>

  const sevData = Object.entries(stats.by_severity).map(([k, v]) => ({ name: k, value: v, color: SEV_COLORS[k] }))

  return (
    <div>
      <div className="page-title">SYSTEM OVERVIEW</div>
      <div className="page-sub">Patent 202531015187A · MediaPipe Holistic + LSTM/RNN · Real-time surveillance</div>

      <div className="stat-grid">
        <div className="stat-card red">
          <div className="flex items-center gap-2"><AlertTriangle size={14} style={{ color: 'var(--critical)' }} /><span className="stat-label">Active Incidents</span></div>
          <div className="stat-num" style={{ color: 'var(--critical)' }}>{stats.active}</div>
          <div className="stat-sub">{stats.total_incidents} total logged</div>
        </div>
        <div className="stat-card accent">
          <div className="flex items-center gap-2"><Camera size={14} style={{ color: 'var(--accent)' }} /><span className="stat-label">Cameras Online</span></div>
          <div className="stat-num">{stats.cameras_online}<span style={{ fontSize: '1rem', color: 'var(--text-dim)' }}>/{stats.cameras_total}</span></div>
          <div className="stat-sub">1 offline — Zone C</div>
        </div>
        <div className="stat-card yellow">
          <div className="flex items-center gap-2"><Activity size={14} style={{ color: 'var(--accent3)' }} /><span className="stat-label">Model Accuracy</span></div>
          <div className="stat-num" style={{ color: 'var(--accent3)' }}>{(stats.model_accuracy * 100).toFixed(1)}<span style={{ fontSize: '1rem' }}>%</span></div>
          <div className="stat-sub">Val acc: 91.87% · LSTM v2.3</div>
        </div>
        <div className="stat-card green">
          <div className="flex items-center gap-2"><CheckCircle size={14} style={{ color: 'var(--accent4)' }} /><span className="stat-label">Resolved</span></div>
          <div className="stat-num" style={{ color: 'var(--accent4)' }}>{stats.resolved}</div>
          <div className="stat-sub">{stats.fps} fps · avg conf {(stats.avg_confidence * 100).toFixed(0)}%</div>
        </div>
      </div>

      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header">
            <span className="card-title">24h Activity Timeline</span>
            <span className="tag">Hourly</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={stats.hourly_activity}>
              <defs>
                <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="hour" tick={{ fontFamily: 'var(--font-mono)', fontSize: 9, fill: '#5a7a8e' }} interval={3} />
              <YAxis tick={{ fontFamily: 'var(--font-mono)', fontSize: 9, fill: '#5a7a8e' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#00e5ff" strokeWidth={1.5} fill="url(#aGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Severity Distribution</span>
          </div>
          <div className="flex items-center gap-3" style={{ justifyContent: 'center' }}>
            <PieChart width={120} height={120}>
              <Pie data={sevData} cx={55} cy={55} innerRadius={35} outerRadius={55} dataKey="value" strokeWidth={0}>
                {sevData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
            </PieChart>
            <div>
              {sevData.map(d => (
                <div key={d.name} className="flex items-center gap-2" style={{ marginBottom: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'capitalize', width: 70 }}>{d.name}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-bright)' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Incidents</span>
          <span className="tag text-mono">{incidents.length} shown</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Timestamp</th><th>Behavior</th><th>Severity</th><th>Confidence</th><th>Zone</th><th>Camera</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map(inc => (
              <tr key={inc.id}>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                  {new Date(inc.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'medium' })}
                </td>
                <td style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, color: 'var(--text-bright)' }}>{inc.behavior}</td>
                <td><SeverityBadge sev={inc.severity} /></td>
                <td style={{ minWidth: 120 }}><ConfidenceBar value={inc.confidence} /></td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-dim)' }}>{inc.zone}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--accent)' }}>{inc.camera_id}</td>
                <td>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: inc.resolved ? 'var(--accent4)' : 'var(--critical)' }}>
                    {inc.resolved ? '✓ RESOLVED' : '● ACTIVE'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
