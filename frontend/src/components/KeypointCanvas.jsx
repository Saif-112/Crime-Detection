import React, { useRef, useEffect } from 'react'

// MediaPipe Holistic body connections (subset of pose landmarks)
const CONNECTIONS = [
  [11,12],[11,13],[13,15],[12,14],[14,16],
  [11,23],[12,24],[23,24],[23,25],[24,26],
  [25,27],[26,28],[27,29],[28,30],[29,31],[30,32],
]

export default function KeypointCanvas({ keypoints, alert, width = 400, height = 280 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current || !keypoints?.length) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height

    ctx.clearRect(0, 0, W, H)

    // Grid background
    ctx.strokeStyle = 'rgba(30,48,64,0.4)'
    ctx.lineWidth = 0.5
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

    const pts = keypoints.map(kp => ({
      px: kp.x * W,
      py: kp.y * H,
      vis: kp.visibility || 0.8,
    }))

    const color = alert ? '#ff3d71' : '#00e5ff'
    const glowColor = alert ? 'rgba(255,61,113,0.4)' : 'rgba(0,229,255,0.3)'

    // Connections
    ctx.lineWidth = 1.5
    CONNECTIONS.forEach(([a, b]) => {
      if (!pts[a] || !pts[b]) return
      const alpha = Math.min(pts[a].vis, pts[b].vis) * 0.7
      ctx.strokeStyle = color
      ctx.globalAlpha = alpha
      ctx.shadowColor = color
      ctx.shadowBlur = 6
      ctx.beginPath()
      ctx.moveTo(pts[a].px, pts[a].py)
      ctx.lineTo(pts[b].px, pts[b].py)
      ctx.stroke()
    })

    ctx.globalAlpha = 1
    ctx.shadowBlur = 0

    // Keypoints
    pts.forEach((pt, i) => {
      if (pt.vis < 0.3) return
      ctx.shadowColor = color
      ctx.shadowBlur = 12
      ctx.fillStyle = color
      ctx.globalAlpha = pt.vis
      ctx.beginPath()
      ctx.arc(pt.px, pt.py, i < 11 ? 3 : 2.5, 0, Math.PI * 2)
      ctx.fill()
    })

    ctx.globalAlpha = 1
    ctx.shadowBlur = 0
  }, [keypoints, alert])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="keypoint-canvas"
      style={{ opacity: keypoints?.length ? 1 : 0.3 }}
    />
  )
}
