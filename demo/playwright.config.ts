import { defineConfig } from "@playwright/test";

const PORT = 6007;

export default defineConfig({
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 0,
    },
  },
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  outputDir: "node_modules/.tmp/visual-results",
  projects: [
    { name: "desktop", use: { viewport: { height: 900, width: 1280 } } },
    { name: "mobile", grep: /@mobile/, use: { viewport: { height: 844, width: 390 } } },
  ],
  reporter: "list",
  snapshotPathTemplate: "{testDir}/baselines/{projectName}/{arg}-{platform}{ext}",
  testDir: "visual",
  use: {
    baseURL: `http://127.0.0.1:${PORT}/seonbi-rs/`,
    browserName: "chromium",
    colorScheme: "light",
    contextOptions: { reducedMotion: "reduce" },
    deviceScaleFactor: 1,
    locale: "ko-KR",
  },
  webServer: {
    command: `yarn vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    reuseExistingServer: !process.env.CI,
    url: `http://127.0.0.1:${PORT}/seonbi-rs/`,
  },
});
