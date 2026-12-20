import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e',
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5189 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:5189',
  },
  use: {
    baseURL: 'http://127.0.0.1:5189',
    channel: process.env.PW_CHANNEL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
})
