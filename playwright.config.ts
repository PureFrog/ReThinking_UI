import { defineConfig, devices } from "@playwright/test";

// desktop 1400×1050 and phone 375×812
export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results/artifacts",
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  timeout: 60_000,
  // a 3D page's first paint can take more than the default 5 s with four workers on the dev server
  expect: { timeout: 15_000 },
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Headless Chromium falls back to software WebGL on macOS, which slows every frame; Metal fixes it.
    launchOptions: { args: process.platform === "darwin" ? ["--use-angle=metal"] : [] },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1400, height: 1050 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } } },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
