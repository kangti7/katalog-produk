import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

const chromeCandidates =
  process.platform === 'win32'
    ? [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      ]
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']

const requestedChannel = process.env.PW_CHANNEL
const channel =
  requestedChannel === 'bundled'
    ? undefined
    : requestedChannel || (chromeCandidates.some((path) => existsSync(path)) ? 'chrome' : undefined)

export default defineConfig({
  testDir: './tests',
  testMatch: '**/screenshot.spec.ts',
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:5173',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5173 --strictPort',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
