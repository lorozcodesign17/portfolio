import { defineConfig, devices } from '@playwright/test';

const channel = process.env.PLAYWRIGHT_CHANNEL;
const browser = channel ? { channel } : {};

export default defineConfig({
  testDir: './tests',
  globalSetup: './tests/preview.js',
  use: { baseURL: 'http://localhost:4174/portfolio/' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 960 }, ...browser } },
    { name: 'iphone-viewport', use: { ...devices['iPhone 15'], defaultBrowserType: 'chromium', ...browser } },
    { name: 'iphone-webkit', use: { ...devices['iPhone 15'] } },
  ],
});
