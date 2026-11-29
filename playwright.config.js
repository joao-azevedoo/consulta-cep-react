import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: 'interface.spec.js',
  use: { baseURL: 'http://127.0.0.1:4396', locale: 'pt-BR' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4396 --strictPort',
    url: 'http://127.0.0.1:4396',
  },
});
