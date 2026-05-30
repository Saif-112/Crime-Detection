import React from 'react'

export function SeverityBadge({ sev }) {
  const map = { critical: 'sev-critical', high: 'sev-high', medium: 'sev-medium', low: 'sev-low', none: 'sev-none' }
  return <span className={`sev ${map[sev] || 'sev-none'}`}>{sev}</span>
}

export function ConfidenceBar({ value }) {
  const pct = Math.round(value * 100)
  const color = pct > 90 ? 'var(--critical)' : pct > 75 ? 'var(--accent3)' : 'var(--accent4)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div className="conf-bar" style={{ flex: 1 }}>
        <div className="conf-fill" style={{ width: pct + '%', background: color }} />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-dim)', minWidth: 32 }}>
        {pct}%
      </span>
    </div>
  )
}

export function LiveIndicator({ on }) {
  return (
    <div className="flex items-center gap-2" style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: on ? 'var(--accent4)' : 'var(--text-dim)' }}>
      <div className={`status-dot ${on ? '' : 'red'}`} style={{ background: on ? 'var(--accent4)' : 'var(--text-dim)', boxShadow: on ? '0 0 8px var(--accent4)' : 'none' }} />
      {on ? 'LIVE' : 'OFFLINE'}
    </div>
  )
}

export function Spinner() {
  return <div className="loading-spinner" />
}

export function EmptyState({ msg = 'No data' }) {
  return (
    <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
      ── {msg} ──
    </div>
  )
}
