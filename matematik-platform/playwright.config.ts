import { defineConfig, devices } from '@playwright/test';

const chromiumLaunchOptions = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
  : undefined;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000',
    // Public CI artifact'larına şifre/oturum bilgisi düşmemesi için trace yalnız yerelde açık.
    trace: process.env.CI ? 'off' : 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: chromiumLaunchOptions,
      },
    },
    // Mobil gerçekliği: kullanıcıların önemli kısmı telefonda. Spec'lerde
    // viewport sabiti yok, o yüzden tüm E2E mobilde de koşar.
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
        launchOptions: chromiumLaunchOptions,
      },
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        // WebKit'te PWA Service Worker, Playwright page.route() yakalayıcılarını
        // atlayabildiği için deterministik ağ mock'ları adına SW engellenir.
        serviceWorkers: 'block',
      },
    },
  ],
  webServer:
    process.env.CI && !process.env.PLAYWRIGHT_TEST_BASE_URL
      ? {
          command: 'npm run start',
          url: 'http://localhost:3000',
          reuseExistingServer: !process.env.CI,
          timeout: 120000,
        }
      : undefined,
});
