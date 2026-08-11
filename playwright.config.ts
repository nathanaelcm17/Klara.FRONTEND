import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  fullyParallel: true,
  use: {
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'pnpm --filter klara-pos exec vite --host 127.0.0.1 --port 4173',
      url: 'http://127.0.0.1:4173',
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: 'pnpm --filter klara-ops exec vite --host 127.0.0.1 --port 4174',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: 'pnpm --filter klara-admin exec vite --host 127.0.0.1 --port 4175',
      url: 'http://127.0.0.1:4175',
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
  projects: [
    {
      name: 'pos',
      grep: /@pos/,
      use: { baseURL: 'http://127.0.0.1:4173' },
    },
    {
      name: 'ops',
      grep: /@ops/,
      use: { baseURL: 'http://127.0.0.1:4174' },
    },
    {
      name: 'admin',
      grep: /@admin/,
      use: { baseURL: 'http://127.0.0.1:4175' },
    },
  ],
});
