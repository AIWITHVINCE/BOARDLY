import { expect, test, type Route } from '@playwright/test'
import react from '@vitejs/plugin-react'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createServer, type ViteDevServer } from 'vite'

const root = process.cwd()
const apiOrigin = 'https://api.boardly.test'

type ModeServer = {
  baseUrl: string
  server: ViteDevServer
  close: () => Promise<void>
}

async function startModeServer(mode: string | undefined, apiBaseUrl: string | undefined): Promise<ModeServer> {
  const envDir = await mkdtemp(path.join(os.tmpdir(), 'boardly-mode-empty-env-'))
  const server = await createServer({
    configFile: false,
    root,
    envDir,
    envPrefix: 'BOARDLY_TEST_ONLY_',
    plugins: [react()],
    define: {
      'import.meta.env.VITE_BOARDLY_MODE': JSON.stringify(mode ?? ''),
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(apiBaseUrl ?? ''),
    },
    server: { host: '127.0.0.1', port: 0 },
  })

  try {
    await server.listen()
    const address = server.httpServer?.address()
    if (!address || typeof address === 'string') throw new Error('Vite did not expose a local test address.')
    return {
      baseUrl: `http://127.0.0.1:${address.port}`,
      server,
      close: async () => {
        await server.close()
        await rm(envDir, { recursive: true, force: true })
      },
    }
  } catch (error) {
    await server.close().catch(() => undefined)
    await rm(envDir, { recursive: true, force: true })
    throw error
  }
}

async function interceptRequests(
  page: import('@playwright/test').Page,
  handleApi: (route: Route) => Promise<void>,
) {
  const apiRequests: string[] = []
  const externalRequests: string[] = []
  const mockedExternalAssets: string[] = []

  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.hostname === '127.0.0.1') {
      await route.continue()
      return
    }
    if (url.origin === apiOrigin) {
      apiRequests.push(`${route.request().method()} ${url.pathname}`)
      await handleApi(route)
      return
    }
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
      mockedExternalAssets.push(url.origin)
      await route.fulfill({ status: 200, contentType: url.hostname.endsWith('googleapis.com') ? 'text/css' : 'font/woff2', body: '' })
      return
    }
    externalRequests.push(url.origin)
    await route.abort()
  })

  return { apiRequests, externalRequests, mockedExternalAssets }
}

async function mockApi(route: Route, authenticated: boolean) {
  const url = new URL(route.request().url())
  if (url.pathname === '/api/v1/auth/session') {
    await route.fulfill(authenticated
      ? { status: 200, contentType: 'application/json', body: JSON.stringify({ email: 'pilot-owner@example.test', csrf_token: 'synthetic-csrf-token' }) }
      : { status: 401, contentType: 'application/json', body: JSON.stringify({ detail: 'Authentication required.' }) })
    return
  }

  if (url.pathname === '/api/v1/dashboard/summary') {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        period: { from: '2026-01-01', to: '2026-01-31' },
        basis: 'cash', currency: 'PHP', rooms: { total: 0, occupied: 0 },
        rent_charges_due: '0.00', rent_received_net: '0.00', other_income_received: '0.00',
        expenses_paid: '0.00', outstanding_as_of_end: '0.00', overdue_as_of_end: '0.00', net_cash_result: '0.00',
      }),
    })
    return
  }

  if (url.pathname === '/api/v1/verification/me') {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'synthetic-verification-case',
        status: 'unverified',
        submitted_at: null,
        finalized_at: null,
        retention_until: null,
        reviewer_note: null,
        documents: [],
      }),
    })
    return
  }

  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) })
}

test('missing and invalid mode use the fictional demo without API requests', async ({ page }) => {
  for (const mode of [undefined, 'preview']) {
    const app = await startModeServer(mode, apiOrigin)
    try {
      const requests = await interceptRequests(page, (route) => mockApi(route, false))
      await page.goto(app.baseUrl)
      await expect(page.getByText('Prototype demo')).toBeVisible()
      await expect(page.getByRole('button', { name: 'Get started' }).first()).toBeVisible()
      await expect(page.getByRole('button', { name: 'Preview owner dashboard (mock data)' }).first()).toBeVisible()
      expect(requests.apiRequests).toEqual([])
      expect(requests.externalRequests).toEqual([])
      await page.unrouteAll({ behavior: 'wait' })
    } finally {
      await app.close()
    }
  }
})

test('owner dashboard QR link opens the sample preview directly in demo mode', async ({ page }) => {
  const app = await startModeServer(undefined, undefined)
  try {
    const requests = await interceptRequests(page, (route) => mockApi(route, false))
    await page.goto(`${app.baseUrl}/?view=owner-dashboard`)
    await expect(page.getByText('Prototype demo')).toBeVisible()
    await expect(page.getByText('Owner portal preview · sample data only · not authenticated or verified. Do not enter real personal details.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Dashboard' })).toBeVisible()
    expect(requests.apiRequests).toEqual([])
    expect(requests.externalRequests).toEqual([])
  } finally {
    await app.close()
  }
})

test('owner dashboard QR link does not bypass connected-mode authentication', async ({ page }) => {
  const app = await startModeServer('connected', apiOrigin)
  try {
    const requests = await interceptRequests(page, (route) => mockApi(route, false))
    await page.goto(`${app.baseUrl}/?view=owner-dashboard`)
    await expect(page.getByText('Prototype demo')).toHaveCount(0)
    await expect(page.getByText('Boardly owner workspace')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Log in' }).first()).toBeVisible()
    expect(requests.apiRequests).toContain('GET /api/v1/auth/session')
    expect(requests.externalRequests).toEqual([])
  } finally {
    await app.close()
  }
})

test('demo registration cannot authenticate or claim success', async ({ page }) => {
  const app = await startModeServer(undefined, apiOrigin)
  try {
    const requests = await interceptRequests(page, (route) => mockApi(route, false))
    await page.goto(app.baseUrl)
    await page.getByRole('button', { name: 'Get started' }).first().click()
    await page.getByRole('button', { name: /Boarding-house Owner/ }).click()
    await page.getByLabel('Email').fill('synthetic-owner@example.test')
    await page.locator('input[name="password"]').fill('synthetic-password-123')
    await page.getByLabel('Confirm password').fill('synthetic-password-123')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByRole('alert')).toContainText('Nothing was sent, saved, or authenticated.')
    await expect(page.getByText('Boardly owner workspace')).toHaveCount(0)
    expect(requests.apiRequests).toEqual([])
    expect(requests.externalRequests).toEqual([])
  } finally {
    await app.close()
  }
})

test('connected configuration errors show unavailable and make no requests', async ({ page }) => {
  const app = await startModeServer('connected', undefined)
  try {
    const requests = await interceptRequests(page, (route) => mockApi(route, false))
    await page.goto(app.baseUrl)
    await expect(page.getByRole('alert')).toContainText('Connected mode is unavailable')
    await expect(page.getByText('Boardly owner workspace')).toHaveCount(0)
    expect(requests.apiRequests).toEqual([])
    expect(requests.externalRequests).toEqual([])
  } finally {
    await app.close()
  }
})

test('connected mode restores an authenticated session before showing the owner workspace', async ({ page }) => {
  const app = await startModeServer('connected', apiOrigin)
  try {
    const requests = await interceptRequests(page, (route) => mockApi(route, true))
    await page.goto(app.baseUrl)
    await expect(page.getByText('Boardly owner workspace')).toBeVisible()
    await expect(page.getByText('Signed in as pilot-owner@example.test.')).toBeVisible()
    expect(requests.apiRequests).toContain('GET /api/v1/auth/session')
    expect(requests.externalRequests).toEqual([])
  } finally {
    await app.close()
  }
})

test('reviewer logout revokes the backend session before returning to sign-in', async ({ page }) => {
  const app = await startModeServer('connected', apiOrigin)
  let sessionReads = 0
  const logoutRequests: string[] = []
  try {
    const requests = await interceptRequests(page, async (route) => {
      const url = new URL(route.request().url())
      if (url.pathname === '/api/v1/auth/session') {
        sessionReads += 1
        await route.fulfill(sessionReads === 1
          ? {
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              email: 'reviewer@example.test',
              csrf_token: 'synthetic-reviewer-csrf-token',
              platform_role: 'verification_reviewer',
              verification_status: 'staff',
              is_verified: false,
            }),
          }
          : { status: 401, contentType: 'application/json', body: JSON.stringify({ detail: 'Authentication required.' }) })
        return
      }
      if (url.pathname === '/api/v1/verification/reviewer/cases') {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) })
        return
      }
      if (url.pathname === '/api/v1/auth/logout' && route.request().method() === 'POST') {
        logoutRequests.push(route.request().method())
        await route.fulfill({ status: 204 })
        return
      }
      await mockApi(route, false)
    })

    await page.goto(app.baseUrl)
    await expect(page.getByText('Boardly verification dashboard')).toBeVisible()
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page.getByRole('button', { name: 'Log in' }).first()).toBeVisible()
    await expect(page.getByText('Boardly verification dashboard')).toHaveCount(0)
    expect(logoutRequests).toEqual(['POST'])
    expect(sessionReads).toBe(2)
    expect(requests.externalRequests).toEqual([])
  } finally {
    await app.close()
  }
})

test('a rejected connected session never opens the owner workspace or public registration', async ({ page }) => {
  const app = await startModeServer('connected', apiOrigin)
  try {
    const requests = await interceptRequests(page, (route) => mockApi(route, false))
    await page.goto(app.baseUrl)
    await expect(page.getByRole('button', { name: 'Log in' }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Log in' }).first().click()
    await expect(page.getByRole('heading', { name: 'Log in to your account' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create an owner account' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Get started' })).toHaveCount(0)
    await expect(page.getByText('Boardly owner workspace')).toHaveCount(0)
    expect(requests.apiRequests).toContain('GET /api/v1/auth/session')
    expect(requests.externalRequests).toEqual([])
  } finally {
    await app.close()
  }
})

test('API origin validation accepts only absolute origins and permits HTTP localhost only in development', async () => {
  const app = await startModeServer('connected', apiOrigin)
  try {
    const api = await app.server.ssrLoadModule('/src/features/auth/api.ts') as {
      resolveFrontendMode: (mode: string | undefined, origin: string | undefined, isDevelopment: boolean) => { kind: string }
    }
    expect(api.resolveFrontendMode(undefined, apiOrigin, false)).toEqual({ kind: 'demo' })
    expect(api.resolveFrontendMode('not-connected', undefined, false)).toEqual({ kind: 'demo' })
    expect(api.resolveFrontendMode('connected', apiOrigin, false)).toEqual({ kind: 'connected', apiOrigin })
    expect(api.resolveFrontendMode('connected', 'http://localhost:8000', true)).toEqual({ kind: 'connected', apiOrigin: 'http://localhost:8000' })

    for (const invalidOrigin of [undefined, '/api', 'https://user:pass@api.boardly.test', 'https://api.boardly.test/v1', 'https://api.boardly.test/.', 'https://api.boardly.test?x=1', 'https://api.boardly.test?', 'https://api.boardly.test#fragment', 'https://api.boardly.test#', 'https://api.boardly.test\n', 'http://api.boardly.test', 'http://localhost:8000']) {
      expect(api.resolveFrontendMode('connected', invalidOrigin, false).kind).toBe('unavailable')
    }
    expect(api.resolveFrontendMode('connected', 'http://api.boardly.test', true).kind).toBe('unavailable')
  } finally {
    await app.close()
  }
})

test('API errors show actionable user details without exposing server or developer internals', async () => {
  const app = await startModeServer('connected', apiOrigin)
  try {
    const api = await app.server.ssrLoadModule('/src/features/auth/api.ts') as {
      createApiError: (status: number, detail: unknown) => Error
      formatUserError: (error: unknown, fallback?: string) => string
    }

    const validationError = api.createApiError(422, [
      { loc: ['body', 'monthly_rent'], msg: 'Input should be greater than 0' },
    ])
    expect(api.formatUserError(validationError)).toBe('Monthly rent: Input should be greater than 0')

    const serverError = api.createApiError(500, 'Database password leaked in a developer traceback')
    expect(api.formatUserError(serverError)).toBe('The server could not complete your request. Please try again later.')
    expect(api.formatUserError(new Error('SQLAlchemy connection failed with private details'))).toBe('Something went wrong. Please try again.')
    expect(api.formatUserError(new TypeError('Failed to fetch'))).toBe('We could not connect to the server. Check your connection and try again.')
  } finally {
    await app.close()
  }
})

test('connected frontend refuses registration requests but does not claim to secure the backend endpoint', async ({ page }) => {
  const app = await startModeServer('connected', apiOrigin)
  try {
    const requests = await interceptRequests(page, (route) => mockApi(route, false))
    const api = await app.server.ssrLoadModule('/src/features/auth/api.ts') as {
      establishSession: (endpoint: '/api/v1/auth/login' | '/api/v1/auth/register', email: string, password: string) => Promise<unknown>
    }
    await expect(api.establishSession('/api/v1/auth/register', 'synthetic-owner@example.test', 'synthetic-password-123'))
      .rejects.toThrow('invitation-only')
    expect(requests.apiRequests).toEqual([])
    expect(requests.externalRequests).toEqual([])
  } finally {
    await app.close()
  }
})
