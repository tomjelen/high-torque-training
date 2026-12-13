import { defineConfig } from '@playwright/test'

// Two projects:
//  - dev:  every spec except *.prod.spec.ts, against the Vite dev server.
//  - prod: only *.prod.spec.ts, against `vite preview` serving dist/ (the built,
//          prerendered site). dist/ must exist: run `npm run build` first.
//
// Reporting: dots on the console (failures print in full), and every failure
// appended to playwright-report/failures.log by e2e/failure-log-reporter.ts,
// so an intermittent failure is never lost. Traces and screenshots are kept
// for failed tests only, in test-results/ (until the next run).
export default defineConfig({
  testDir: './e2e',
  reporter: [['dot'], ['./e2e/failure-log-reporter.ts']],
  use: { trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    {
      name: 'dev',
      testIgnore: /\.prod\.spec\.ts$/,
      use: { baseURL: 'http://localhost:5173' },
    },
    {
      name: 'prod',
      testMatch: /\.prod\.spec\.ts$/,
      use: { baseURL: 'http://localhost:4173' },
    },
  ],
  webServer: [
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      // Vite echoes the browser console (goatcounter's localhost warning on
      // every page) to stderr; it is noise in the test output.
      stderr: 'ignore',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npx vite preview --port 4173 --strictPort',
      url: 'http://localhost:4173',
      reuseExistingServer: !process.env.CI,
    },
  ],
})
