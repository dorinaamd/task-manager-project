import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: 'html', 
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
});