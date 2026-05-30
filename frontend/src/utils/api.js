const BASE = '/api'

export async function apiFetch(path, opts = {}) {
  const res = await fetch(BASE + path, opts)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

export const api = {
  health: () => apiFetch('/health'),
  stats: () => apiFetch('/stats'),
  incidents: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return apiFetch(`/incidents${q ? '?' + q : ''}`)
  },
  resolveIncident: (id) => apiFetch(`/incidents/${id}/resolve`, { method: 'PATCH' }),
  modelInfo: () => apiFetch('/model/info'),
  analyzeUpload: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiFetch('/analyze/upload', { method: 'POST', body: fd })
  },
}
