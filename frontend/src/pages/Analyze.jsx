import React, { useState, useRef } from 'react'
import { Upload, FileVideo, Zap, AlertTriangle } from 'lucide-react'
import { api } from '../utils/api'
import { SeverityBadge, ConfidenceBar, Spinner } from '../components/Shared'

export default function Analyze() {
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const inputRef = useRef()

  const handleFile = (f) => {
    setFile(f)
    setResult(null)
    setError(null)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const analyze = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const res = await api.analyzeUpload(file)
      setResult(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const kpGroups = result?.keypoints ? [
    { label: 'Face', kps: result.keypoints.filter(k => k.name === 'nose') },
    { label: 'Upper Body', kps: result.keypoints.filter(k => ['left_shoulder','right_shoulder','left_elbow','right_elbow','left_wrist','right_wrist'].includes(k.name)) },
    { label: 'Lower Body', kps: result.keypoints.filter(k => ['left_hip','right_hip','left_knee','right_knee','left_ankle','right_ankle'].includes(k.name)) },
  ] : []

  return (
    <div>
      <div className="page-title">VIDEO ANALYSIS</div>
      <div className="page-sub">Upload a video frame or clip for LSTM/RNN inference · MediaPipe pose extraction</div>

      <div className="grid-2 mb-6">
        <div>
          {/* Drop zone */}
          <div
            className={`dropzone mb-4 ${dragging ? 'drag-over' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" accept="video/*,image/*" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
            <div className="dropzone-icon">{file ? '🎬' : '📂'}</div>
            {file ? (
              <div>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: '0.95rem', color: 'var(--text-bright)', fontWeight: 600 }}>{file.name}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)', marginTop: 4 }}>
                  {(file.size / 1024).toFixed(1)} KB · {file.type}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: '0.95rem', color: 'var(--text-dim)' }}>Drop video or image here</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)', marginTop: 6 }}>Supports mp4, avi, jpg, png</div>
              </div>
            )}
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={analyze} disabled={!file || loading}>
            {loading ? <><Spinner /> Analyzing…</> : <><Zap size={14} /> Run Inference</>}
          </button>

          {error && (
            <div style={{ marginTop: 12, background: 'rgba(255,61,113,0.1)', border: '1px solid rgba(255,61,113,0.3)', padding: '10px 14px', borderRadius: 3, fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--critical)' }}>
              ⚠ {error}
            </div>
          )}
        </div>

        {/* Pipeline diagram */}
        <div className="card">
          <div className="card-title mb-4">Processing Pipeline</div>
          {['1. Frame Extraction (OpenCV)', '2. MediaPipe Holistic → 33 Keypoints', '3. Sequence Preprocessing (NumPy)', '4. LSTM Layer (128 units × 2)', '5. RNN Layer (64 units)', '6. Softmax → 8 Class Output', '7. Threshold → Alert / Log'].map((step, i) => (
            <div key={i} className="flex items-center gap-3" style={{ marginBottom: 10 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: i < 3 ? 'var(--accent)' : i < 6 ? 'var(--accent3)' : 'var(--accent4)', flexShrink: 0 }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>{step}</span>
            </div>
          ))}
        </div>
      </div>

      {result && (
        <div className="result-card">
          <div className="flex items-center gap-3 mb-4">
            {result.severity === 'none' ? (
              <span style={{ fontFamily: 'var(--font-ui)', fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent4)' }}>✓ Normal Activity Detected</span>
            ) : (
              <span style={{ fontFamily: 'var(--font-ui)', fontSize: '1.1rem', fontWeight: 700, color: 'var(--critical)', animation: 'alert-flash 1s infinite' }}>
                ⚠ {result.behavior}
              </span>
            )}
            <SeverityBadge sev={result.severity} />
            <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-dim)' }}>
              Inference: {result.inference_time_ms}ms
            </span>
          </div>

          <div className="result-grid mb-4">
            {[
              ['Behavior', result.behavior],
              ['Confidence', `${(result.confidence * 100).toFixed(1)}%`],
              ['Keypoints', result.keypoints_detected],
              ['Frames', result.frame_count],
              ['Model', result.model_version],
              ['Zone', result.zone || '—'],
            ].map(([k, v]) => (
              <div key={k} className="result-item">
                <div className="result-item-label">{k}</div>
                <div className="result-item-val">{v}</div>
              </div>
            ))}
          </div>

          <div className="card-title mb-3">Detected Keypoints ({result.keypoints_detected})</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {result.keypoints.map((kp, i) => (
              <div key={i} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', padding: '8px 10px', borderRadius: 3 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-dim)', marginBottom: 3 }}>{kp.name}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--accent)' }}>
                  x:{kp.x.toFixed(3)} y:{kp.y.toFixed(3)}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-dim)' }}>
                  vis:{(kp.visibility * 100).toFixed(0)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
