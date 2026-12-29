import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const exe = 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe'
const brave = existsSync(exe)
const edge = existsSync(
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
)
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 120000,
  expect: { timeout: 12000 },
  use: {
    baseURL: 'http://127.0.0.1:4188',
    launchOptions: brave ? { executablePath: exe } : {},
    channel: !brave && edge ? 'msedge' : undefined,
    viewport: { width: 1366, height: 768 },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command:
      'npm run build && npm run preview -- --host 127.0.0.1 --bypass-lock --port 4188 --strictPort',
    url: 'http://127.0.0.1:4188',
    reuseExistingServer: false,
  },
})
