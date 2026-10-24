import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const isolatedEnvDir = await mkdtemp(path.join(os.tmpdir(), 'boardly-build-empty-env-'))
for (const key of Object.keys(process.env)) {
  if (key.startsWith('VITE_')) delete process.env[key]
}
process.env.VITE_API_BASE_URL = 'http://127.0.0.1:8000'

try {
  const { build } = await import('vite')
  const { default: react } = await import('@vitejs/plugin-react')
  await build({
    configFile: false,
    root: process.cwd(),
    envDir: isolatedEnvDir,
    plugins: [react()],
    define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify(process.env.VITE_API_BASE_URL) },
    build: { outDir: 'dist', emptyOutDir: true },
  })
} finally {
  await rm(isolatedEnvDir, { recursive: true, force: true })
}
