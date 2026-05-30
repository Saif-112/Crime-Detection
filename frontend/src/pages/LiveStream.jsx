import React, { useState, useEffect } from 'react'
import { Play, Square, Wifi, WifiOff, AlertTriangle } from 'lucide-react'
import { useStream } from '../hooks/useStream'
import KeypointCanvas from '../components/KeypointCanvas'
import { SeverityBadge, ConfidenceBar, LiveIndicator } from '../components/Shared'

const BEHAVIORS = ["Normal Activity","Suspicious Loitering","Physical Altercation","Unauthorized Access","Abnormal Running","Weapon Detection","Crowd Aggression","Vandalism"]

export default function LiveStream() {
  const [active, setActive] = useState(false)
  const { frame, connected, alerts } = useStream(active)
  const [time, setTime] = useState('')

  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString('en-IN', { hour12: false })), 1000)
    return () => clearInterval(t)
  }, [])

  const isAlert = frame?.alert && frame.behavior !== 'Normal Activity'
  const probs = frame?.probabilities ? Object.entries(frame.probabilities).sort((a, b) => b[1] - a[1]) : []

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div>
          <div className="page-title" style={{ marginBottom: 2 }}>LIVE SURVEILLANCE STREAM</div>
          <div className="page-sub" style={{ marginBottom: 0 }}>WebSocket · MediaPipe Holistic · 33 body keypoints · LSTM inference</div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <LiveIndicator on={connected} />
          <button className={`btn btn-primary ${active ? 'btn-danger' : ''}`} onClick={() => setActive(v => !v)}>
            {active ? <><Square size={13} /> Stop</> : <><Play size={13} /> Start Stream</>}
          </button>
        </div>
      </div>

      <div className="stream-container mb-6">
        {/* Video panel */}
        <div className="video-panel" style={{ minHeight: 320 }}>
          {active && <div className="scan-line" />}
          <div className="corner corner-tl" />
          <div className="corner corner-tr" />
          <div className="corner corner-bl" />
          <div className="corner corner-br" />
          <span className="cam-label">CAM-01 · ENTRANCE · {time}</span>

          {active && frame ? (
            <KeypointCanvas keypoints={frame.keypoints} alert={isAlert} width={640} height={360} />
          ) : (
            <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
              <div style={{ fontSize: '2rem', marginBottom: 12, opacity: 0.3 }}>⬛</div>
              <div style={{ fontSize: '0.7rem', letterSpacing: 2 }}>{active ? 'CONNECTING…' : 'STREAM OFFLINE'}</div>
            </div>
          )}

          {isAlert && (
            <div className="alert-banner">
              <AlertTriangle size={16} />
              ALERT: {frame.behavior?.toUpperCase()} · {Math.round((frame.confidence || 0) * 100)}% CONFIDENCE
            </div>
          )}
        </div>

        {/* Side panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Frame info */}
          <div className="card" style={{ padding: 16 }}>
            <div className="card-title" style={{ marginBottom: 12 }}>Frame Metadata</div>
            {frame ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  ['Frame', `#${frame.frame_index}`],
                  ['FPS', `${frame.fps}`],
                  ['Behavior', frame.behavior],
                  ['Keypoints', '33 tracked'],
                  ['Model', 'LSTM+RNN v2.3'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center" style={{ justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)' }}>{k}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-bright)' }}>{v}</span>
                  </div>
                ))}
                <div style={{ marginTop: 4 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)', marginBottom: 6 }}>Confidence</div>
                  <ConfidenceBar value={frame.confidence || 0} />
                </div>
                <div style={{ marginTop: 4 }}>
                  <SeverityBadge sev={frame.severity || 'none'} />
                </div>
              </div>
            ) : (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-dim)' }}>— Awaiting stream —</div>
            )}
          </div>

          {/* Probability output */}
          <div className="card" style={{ padding: 16, flex: 1 }}>
            <div className="card-title" style={{ marginBottom: 12 }}>LSTM Class Probabilities</div>
            {probs.length > 0 ? probs.map(([label, prob]) => {
              const isTop = probs[0][0] === label
              const color = isTop && isAlert ? 'var(--critical)' : isTop ? 'var(--accent)' : 'var(--accent4)'
              return (
                <div key={label} className="prob-bar-row">
                  <div className="prob-label" title={label}>{label}</div>
                  <div className="prob-track">
                    <div className="prob-fill" style={{ width: `${prob * 100}%`, background: color }} />
                  </div>
                  <div className="prob-val">{(prob * 100).toFixed(0)}%</div>
                </div>
              )
            }) : (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-dim)' }}>— No inference —</div>
            )}
          </div>
        </div>
      </div>

      {/* Alert log */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Live Alert Log</span>
          <span className="tag text-mono">{alerts.length} events</span>
        </div>
        {alerts.length === 0 ? (
          <div style={{ padding: '20px 0', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-dim)', textAlign: 'center' }}>
            — No alerts detected yet —
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Frame</th><th>Behavior</th><th>Severity</th><th>Confidence</th><th>Timestamp</th></tr>
            </thead>
            <tbody>
              {alerts.map((a, i) => (
                <tr key={i}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--accent)' }}>#{a.frame_index}</td>
                  <td style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, color: 'var(--critical)' }}>{a.behavior}</td>
                  <td><SeverityBadge sev={a.severity} /></td>
                  <td style={{ minWidth: 120 }}><ConfidenceBar value={a.confidence} /></td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)' }}>
                    {new Date(a.timestamp).toLocaleTimeString('en-IN', { hour12: false })}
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
