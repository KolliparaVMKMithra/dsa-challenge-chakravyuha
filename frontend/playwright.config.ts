import { defineConfig } from '@playwright/test';

const port = process.env.TEST_PORT || '3000';
if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
  throw new Error('TEST_PORT must be a local TCP port');
}
for (const name of ['APP_ENV', 'ENVIRONMENT']) {
  const value = process.env[name]?.trim().toLowerCase();
  if (value && !['test', 'testing', 'local', 'development', 'dev'].includes(value)) {
    throw new Error('Browser fixtures require a local test environment');
  }
}

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:' + port,
    channel: process.env.TEST_BROWSER || undefined,
    reducedMotion: 'reduce',
  },
});
