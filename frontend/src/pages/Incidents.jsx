import React, { useEffect, useState } from 'react'
import { CheckCircle, Filter } from 'lucide-react'
import { api } from '../utils/api'
import { SeverityBadge, ConfidenceBar, Spinner } from '../components/Shared'

const SEV_FILTERS = ['all', 'critical', 'high', 'medium', 'low']

export default function Incidents() {
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [resolving, setResolving] = useState(null)

  const load = (sev = 'all') => {
    setLoading(true)
    const params = sev !== 'all' ? { severity: sev, limit: 100 } : { limit: 100 }
    api.incidents(params).then(r => { setIncidents(r.incidents); setLoading(false) })
  }

  useEffect(() => { load(filter) }, [filter])

  const handleResolve = async (id) => {
    setResolving(id)
    const updated = await api.resolveIncident(id)
    setIncidents(prev => prev.map(i => i.id === id ? { ...i, resolved: true } : i))
    setResolving(null)
  }

  return (
    <div>
      <div className="flex items-center mb-4">
        <div>
          <div className="page-title" style={{ marginBottom: 2 }}>INCIDENT LOG</div>
          <div className="page-sub" style={{ marginBottom: 0 }}>All detected suspicious behavior events — filter by severity</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Filter size={13} style={{ color: 'var(--text-dim)' }} />
          {SEV_FILTERS.map(s => (
            <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : ''}`} onClick={() => setFilter(s)}>
              {s.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="flex items-center gap-3" style={{ padding: 40 }}><Spinner /><span className="text-dim">Loading…</span></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Timestamp</th><th>Behavior</th><th>Severity</th><th>Confidence</th><th>Zone</th><th>Camera</th><th>Frame</th><th>Action</th></tr>
            </thead>
            <tbody>
              {incidents.map((inc, idx) => (
                <tr key={inc.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)' }}>{idx + 1}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-dim)' }}>
                    {new Date(inc.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'medium' })}
                  </td>
                  <td style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, color: inc.severity === 'critical' ? 'var(--critical)' : 'var(--text-bright)' }}>
                    {inc.behavior}
                  </td>
                  <td><SeverityBadge sev={inc.severity} /></td>
                  <td style={{ minWidth: 130 }}><ConfidenceBar value={inc.confidence} /></td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-dim)' }}>{inc.zone || '—'}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--accent)' }}>{inc.camera_id || '—'}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)' }}>#{inc.frame_index}</td>
                  <td>
                    {inc.resolved ? (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--accent4)' }}>✓ Done</span>
                    ) : (
                      <button
                        className="btn btn-sm"
                        disabled={resolving === inc.id}
                        onClick={() => handleResolve(inc.id)}
                        style={{ borderColor: 'var(--accent4)', color: 'var(--accent4)' }}
                      >
                        {resolving === inc.id ? 'Wait…' : <><CheckCircle size={10} /> Resolve</>}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
