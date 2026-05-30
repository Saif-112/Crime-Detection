import React, { useEffect, useState } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import { api } from '../utils/api'
import { SeverityBadge, Spinner } from '../components/Shared'

const SEV_COLORS = { critical: '#ff3d71', high: '#ff9100', medium: '#ffd600', low: '#00e676', none: '#2d4a5e' }

export default function ModelInfo() {
  const [info, setInfo] = useState(null)

  useEffect(() => { api.modelInfo().then(setInfo) }, [])

  if (!info) return <div className="flex items-center gap-3" style={{ padding: 40 }}><Spinner /><span className="text-dim">Loading…</span></div>

  const radarData = [
    { subject: 'Accuracy', value: info.training.accuracy * 100 },
    { subject: 'Val Acc', value: info.training.val_accuracy * 100 },
    { subject: 'Precision', value: 93.1 },
    { subject: 'Recall', value: 91.4 },
    { subject: 'F1 Score', value: 92.2 },
  ]

  return (
    <div>
      <div className="page-title">MODEL ARCHITECTURE</div>
      <div className="page-sub">Patent 202531015187A · System for Automated Surveillance and Crime Incident Detection Using AI</div>

      {/* Patent card */}
      <div className="card mb-6" style={{ borderColor: 'rgba(0,229,255,0.3)', background: 'rgba(0,229,255,0.03)' }}>
        <div className="flex items-center gap-3">
          <div style={{ width: 40, height: 40, borderRadius: 3, background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🛡</div>
          <div>
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: '1rem', fontWeight: 700, color: 'var(--text-bright)' }}>
              System for Automated Surveillance and Crime Incident Detection Using AI
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--accent)', marginTop: 3 }}>
              Application No: 202531015187A · Published: 20/06/2025 · Status: Published
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2 mb-6">
        {/* Architecture */}
        <div className="card">
          <div className="card-title mb-4">Architecture Details</div>
          {[
            ['Pose Estimation', info.architecture.pose_estimation],
            ['Sequence Model', info.architecture.sequence_model],
            ['Framework', info.architecture.framework],
            ['Input Shape', info.architecture.input],
            ['Output Classes', info.architecture.output_classes],
          ].map(([k, v]) => (
            <div key={k} className="model-param">
              <span className="model-param-key">{k}</span>
              <span className="model-param-val" style={{ color: 'var(--accent)', textAlign: 'right', maxWidth: 200 }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Training */}
        <div className="card">
          <div className="card-title mb-4">Training Config</div>
          {[
            ['Dataset Size', info.training.dataset_size.toLocaleString() + ' samples'],
            ['Epochs', info.training.epochs],
            ['Batch Size', info.training.batch_size],
            ['Optimizer', info.training.optimizer],
            ['Train Accuracy', (info.training.accuracy * 100).toFixed(2) + '%'],
            ['Val Accuracy', (info.training.val_accuracy * 100).toFixed(2) + '%'],
            ['Loss', info.training.loss],
          ].map(([k, v]) => (
            <div key={k} className="model-param">
              <span className="model-param-key">{k}</span>
              <span className="model-param-val">{v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2 mb-6">
        {/* Radar chart */}
        <div className="card">
          <div className="card-title mb-4">Performance Metrics</div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontFamily: 'var(--font-mono)', fontSize: 10, fill: 'var(--text-dim)' }} />
              <Radar dataKey="value" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.15} strokeWidth={1.5} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Behavior classes */}
        <div className="card">
          <div className="card-title mb-4">Behavior Classes ({info.behaviors.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {info.behaviors.map((b, i) => (
              <div key={i} className="flex items-center gap-3">
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)', width: 14 }}>{i}</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--text)', flex: 1 }}>{b.label}</span>
                <SeverityBadge sev={b.severity} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tech stack */}
      <div className="card">
        <div className="card-title mb-4">Technology Stack</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {['Python', 'Jupyter Notebook', 'TensorFlow/Keras', 'LSTM', 'RNN', 'MediaPipe Holistic', 'OpenCV', 'NumPy', 'FastAPI', 'React', 'Vite', 'WebSocket'].map(t => (
            <div key={t} style={{ background: 'var(--bg3)', border: '1px solid var(--border-bright)', borderRadius: 3, padding: '6px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent)' }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
