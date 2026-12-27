import { defineConfig } from '@playwright/test'

const baseURL = process.env.SITE_URL || 'http://127.0.0.1:4177'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.mjs',
  use: { baseURL, launchOptions: { chromiumSandbox: true }, trace: 'retain-on-failure' },
  webServer: process.env.SITE_URL ? undefined : {
    command: 'npm start', url: baseURL, reuseExistingServer: !process.env.CI
  }
})
