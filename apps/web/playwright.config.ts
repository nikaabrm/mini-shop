import { defineConfig, devices } from '@playwright/test';

// Not the ports of `pnpm dev`, so both can run at the same time.
const API_PORT = 3100;
const WEB_PORT = 4300;

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    ...devices['Desktop Chrome'],
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      name: 'api',
      command: 'pnpm start:browser-test',
      cwd: '../api',
      env: { PORT: String(API_PORT) },
      url: `http://localhost:${API_PORT}/api/health`,
    },
    {
      name: 'web',
      command: `pnpm ng serve --port ${WEB_PORT} --proxy-config e2e/proxy.conf.json`,
      url: `http://localhost:${WEB_PORT}`,
      timeout: 120_000,
    },
  ],
});
