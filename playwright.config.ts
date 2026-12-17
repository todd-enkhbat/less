import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 2,
  timeout: 45000,
  use: {
    baseURL: process.env.TEST_URL || "http://localhost:5197/",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    {
      name: "phone",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npm run dev -- --port 5197 --strictPort",
        url: "http://localhost:5197",
        reuseExistingServer: true,
      },
});
