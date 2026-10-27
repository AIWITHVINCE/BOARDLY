export type FrontendMode =
  | { kind: 'demo' }
  | { kind: 'connected'; apiOrigin: string }
  | { kind: 'unavailable'; message: string }

const DEMO_BACKEND_MESSAGE = 'Backend unavailable in this frontend-only demo. Nothing was sent, saved, or authenticated.'
const CONNECTED_CONFIG_MESSAGE = 'Connected mode is unavailable because its API origin is missing or invalid. No request was sent.'
const INVITATION_ONLY_MESSAGE = 'Owner registration is invitation-only during the pilot. Contact the Boardly team for an invitation.'

function validateApiOrigin(value: string | undefined, isDevelopment: boolean): string | null {
  if (!value
    || value.trim() !== value
    || [...value].some((character) => character.charCodeAt(0) <= 0x20 || character.charCodeAt(0) === 0x7f)
    || !/^https?:\/\/[^/?#]+\/?$/i.test(value)) return null

  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }

  if (!['https:', 'http:'].includes(url.protocol)
    || !url.hostname
    || url.username
    || url.password
    || url.pathname !== '/'
    || url.search
    || url.hash) {
    return null
  }

  const localHosts = new Set(['localhost', '127.0.0.1', '[::1]'])
  const isLocalHttp = url.protocol === 'http:' && localHosts.has(url.hostname)
  if (url.protocol !== 'https:' && !(isDevelopment && isLocalHttp)) return null

  return url.origin
}

export function resolveFrontendMode(
  configuredMode: string | undefined,
  configuredApiOrigin: string | undefined,
  isDevelopment: boolean,
): FrontendMode {
  if (configuredMode?.trim().toLowerCase() !== 'connected') return { kind: 'demo' }

  const apiOrigin = validateApiOrigin(configuredApiOrigin, isDevelopment)
  return apiOrigin
    ? { kind: 'connected', apiOrigin }
    : { kind: 'unavailable', message: CONNECTED_CONFIG_MESSAGE }
}

const frontendMode = resolveFrontendMode(
  import.meta.env.VITE_BOARDLY_MODE,
  import.meta.env.VITE_API_BASE_URL,
  import.meta.env.DEV,
)

export function getFrontendMode(): FrontendMode {
  return frontendMode
}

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
  if (frontendMode.kind === 'demo') throw new Error(DEMO_BACKEND_MESSAGE)
  if (frontendMode.kind === 'unavailable') throw new Error(frontendMode.message)

  const method = (options.method ?? 'GET').toUpperCase()
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && csrfToken) {
    headers.set('X-CSRF-Token', csrfToken)
  }
  const response = await fetch(`${frontendMode.apiOrigin}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  })
  return responseData<T>(response)
}

export async function establishSession(path: '/api/v1/auth/login' | '/api/v1/auth/register', email: string, password: string) {
  // This client guard is a UI boundary only; the backend must enforce invitations before deployment.
  if (frontendMode.kind === 'connected' && path === '/api/v1/auth/register') {
    throw new Error(INVITATION_ONLY_MESSAGE)
  }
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
