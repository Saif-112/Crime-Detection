import { useEffect, useRef, useState, useCallback } from 'react'

export function useStream(enabled = false) {
  const ws = useRef(null)
  const [frame, setFrame] = useState(null)
  const [connected, setConnected] = useState(false)
  const [alerts, setAlerts] = useState([])

  const connect = useCallback(() => {
    if (ws.current) return
    const protocol = location.protocol === 'https:' ? 'wss' : 'ws'
    ws.current = new WebSocket(`${protocol}://${location.host}/ws/stream`)
    ws.current.onopen = () => setConnected(true)
    ws.current.onclose = () => { setConnected(false); ws.current = null }
    ws.current.onmessage = (e) => {
      const data = JSON.parse(e.data)
      setFrame(data)
      if (data.alert) {
        setAlerts(prev => [data, ...prev].slice(0, 20))
      }
    }
  }, [])

  const disconnect = useCallback(() => {
    ws.current?.close()
    ws.current = null
  }, [])

  useEffect(() => {
    if (enabled) connect()
    else disconnect()
    return disconnect
  }, [enabled])

  return { frame, connected, alerts, connect, disconnect }
}
