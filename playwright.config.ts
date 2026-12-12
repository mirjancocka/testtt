import { defineConfig } from "@playwright/test";

const chrome = process.env.PW_CHROME || "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "tests",
  timeout: 180_000,
  retries: 0,
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    trace: "off",
    launchOptions: { executablePath: chrome },
  },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
});
