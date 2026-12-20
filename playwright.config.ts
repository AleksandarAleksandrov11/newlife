import { defineConfig } from '@playwright/test';

/**
 * Tests de comportamiento contra scripts/qa-server.mjs (build con `npm run build:qa`).
 * Nunca contra el calendario real: calendar.google.com se intercepta en los tests.
 * Navegadores: Chromium siempre. WebKit y Firefox con QA_BROWSERS=chromium,webkit,firefox
 * (requieren tenerlos instalados).
 */
const PORT = Number(process.env.QA_PORT ?? 4321);
const browsers = (process.env.QA_BROWSERS ?? 'chromium').split(',');

export default defineConfig({
  testDir: 'tests',
  outputDir: 'qa/.tmp/test-results',
  timeout: 120_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: 'es-ES',
    timezoneId: 'Europe/Madrid',
    trace: 'off',
  },
  projects: browsers.map((name) => ({
    name,
    use: { browserName: name as 'chromium' | 'webkit' | 'firefox' },
  })),
  webServer: {
    command: 'node scripts/qa-server.mjs',
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { PORT: String(PORT) },
  },
});
