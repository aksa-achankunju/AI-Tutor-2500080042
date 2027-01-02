let activeRequests = 0

function publishRequestState(path, active) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('ai-tutor-request-state', { detail: { active, count: activeRequests, path } }))
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export function getToken() {
  return localStorage.getItem('ai_tutor_token')
}

export function getCurrentUser() {
  const value = localStorage.getItem('ai_tutor_user')
  if (!value) return null
  try { return JSON.parse(value) } catch { return null }
}

export function saveSession(payload) {
  localStorage.setItem('ai_tutor_token', payload.access_token)
  localStorage.setItem('ai_tutor_user', JSON.stringify(payload.user))
}

export function clearSession() {
  localStorage.removeItem('ai_tutor_token')
  localStorage.removeItem('ai_tutor_user')
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  activeRequests += 1
  publishRequestState(path, true)
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
    const contentType = response.headers.get('content-type') || ''
    const data = contentType.includes('application/json') ? await response.json() : await response.text()
    if (!response.ok) {
      const message = typeof data === 'object' ? (data.detail || data.message) : data
      throw new Error(message || `Request failed (${response.status})`)
    }
    return data
  } finally {
    activeRequests = Math.max(0, activeRequests - 1)
    publishRequestState(path, false)
  }
}

export function requireRole(role) {
  const user = getCurrentUser()
  if (!getToken() || !user || (role && user.role !== role)) {
    window.location.assign('/login')
    return null
  }
  return user
}
