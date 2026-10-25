const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? 'http://localhost:8000' : '')
const STATIC_DEMO_BACKEND_MESSAGE = 'Backend unavailable in this frontend-only demo. Nothing was sent, saved, or authenticated.'

let csrfToken: string | null = null

type AuthResponse = {
  email: string
  csrf_token: string
}

async function responseData<T>(response: Response): Promise<T> {
  let data: unknown = null
  try {
    data = await response.json()
  } catch {
    // Empty responses are expected for logout and password changes.
  }
  if (!response.ok) {
    const detail = typeof data === 'object' && data !== null && 'detail' in data
      ? data.detail
      : null
    if (typeof detail === 'string') throw new Error(detail)
    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => typeof item === 'object' && item !== null && 'msg' in item && typeof item.msg === 'string' ? item.msg : '')
        .filter(Boolean)
        .slice(0, 3)
      if (messages.length) throw new Error(messages.join(' '))
    }
    throw new Error(`Request failed (${response.status}).`)
  }
  return data as T
}

export async function authRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (import.meta.env.PROD) {
    throw new Error(STATIC_DEMO_BACKEND_MESSAGE)
  }
  const method = (options.method ?? 'GET').toUpperCase()
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && csrfToken) {
    headers.set('X-CSRF-Token', csrfToken)
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  })
  return responseData<T>(response)
}

export async function establishSession(path: '/api/v1/auth/login' | '/api/v1/auth/register', email: string, password: string) {
  const result = await authRequest<AuthResponse>(path, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  csrfToken = result.csrf_token
  return result
}

export async function restoreSession() {
  const result = await authRequest<AuthResponse>('/api/v1/auth/session')
  csrfToken = result.csrf_token
  return result
}

export async function logoutSession() {
  try {
    await authRequest<void>('/api/v1/auth/logout', { method: 'POST' })
  } finally {
    csrfToken = null
  }
}

export function clearCsrfToken() {
  csrfToken = null
}
