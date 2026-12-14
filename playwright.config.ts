import { defineConfig, devices } from "@playwright/test";

/* Browser tests. The viewport is the one the site is designed for first,
   390 by 844, because over ninety percent of readers arrive on a phone. Pixel 5 is the
   Chromium phone profile; only Chromium is installed. */
/* One dev server per checkout: PW_BASE_URL points the tests at one already running on
   another port. */
const BASE = process.env.PW_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  retries: 0,
  use: {
    baseURL: BASE,
    ...devices["Pixel 5"],
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command: "npm run dev",
    url: BASE,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
