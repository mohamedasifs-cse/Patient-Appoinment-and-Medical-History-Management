export const API_BASE = import.meta.env.VITE_API_URL || ''

export async function apiFetch(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    let message = 'Request failed'
    try {
      const data = await res.json()
      message = data?.message || message
    } catch {}
    throw new Error(message)
  }
  try {
    return await res.json()
  } catch {
    return null
  }
}
