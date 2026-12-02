import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright: controleert de gebouwde docs-site van begin tot eind.
 *
 *   npm run test:e2e:install   (eenmalig: Chromium voor Playwright)
 *   npm run test:e2e           (bouwt de site en draait alles)
 *   npm run test:e2e:snel      (zonder opnieuw te bouwen)
 *
 * Projecten: "desktop" (alle pagina's × varianten, thema's, navigatie) en "mobiel" (Pixel 7).
 * Het rapport staat daarna in playwright-report/ (npx playwright show-report).
 */
const PORT = Number(process.env.E2E_PORT ?? 3210);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    screenshot: "only-on-failure",
    locale: "nl-BE",
    // Elders geïnstalleerde Chromium gebruiken (bv. in CI): PW_CHROMIUM_PATH=/pad/naar/chrome
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testIgnore: /mobiel\.spec/ },
    { name: "mobiel", use: { ...devices["Pixel 7"] }, testMatch: /mobiel\.spec/ },
  ],
  webServer: {
    // Productiebuild van de docs; `npm run test:e2e` bouwt eerst.
    command: "node scripts/dev.mjs start",
    cwd: "apps/docs",
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
