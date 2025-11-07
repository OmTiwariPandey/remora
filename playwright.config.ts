import { defineConfig } from '@playwright/test';

export default defineConfig({
  timeout: 60000,
  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: true,
  },
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
  },
  testDir: 'tests/e2e',
});


