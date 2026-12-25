import { defineConfig, devices } from '@playwright/test';

const PORT = 4175;
// The published build is tested before every release; locally the dev server always has the latest code.
const server = process.env.CI ? 'preview' : 'dev';

export default defineConfig({
  testDir: 'e2e',
  // Vitest picks up *.test.ts, so these have their own ending.
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  // Machines without a graphics card, like those of GitHub, draw the sites very slowly.
  timeout: process.env.CI ? 150_000 : 60_000,
  expect: { timeout: process.env.CI ? 45_000 : 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    contextOptions: { reducedMotion: 'reduce' },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npm run ${server} -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
  // iPhones and iPads run on WebKit, the engine of Safari.
  projects: [
    { name: 'small iPhone', use: devices['iPhone SE'] },
    { name: 'iPhone', use: devices['iPhone 15'] },
    { name: 'iPhone sideways', use: devices['iPhone 15 landscape'] },
    { name: 'iPad', use: devices['iPad Mini'] },
    { name: 'Android', use: devices['Pixel 7'] },
    { name: 'Android sideways', use: devices['Pixel 7 landscape'] },
    { name: 'computer', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
});
