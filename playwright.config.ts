import { defineConfig, devices } from "@playwright/test";

/** Runs against a production build with its own data folder and its own login, never the real ones. */
const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e", workers: 4, timeout: 45_000, expect: { timeout: 8_000 }, reporter: [["list"]],
  use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${PORT}`, channel: "chrome", screenshot: "only-on-failure" },
  projects: [{ name: "setup", testMatch: /setup\.ts/ }, { name: "site", testMatch: /\.spec\.ts/, testIgnore: /(password|courses)\.spec\.ts/, dependencies: ["setup"] },
    // Alone: a course added here would appear in the forms and lists that other tests measure.
    { name: "courses", testMatch: /courses\.spec\.ts/, dependencies: ["site"] },
    // Last and alone: changing the password signs out every other test.
    { name: "password", testMatch: /password\.spec\.ts/, dependencies: ["courses"] }],
  webServer: {
    command: `node tests/e2e/prepare.mjs && npx next start --port ${PORT}`, url: `http://localhost:${PORT}/robots.txt`, timeout: 240_000, reuseExistingServer: false,
    env: {
      DATA_DIR: ".data-test", BLOB_READ_WRITE_TOKEN: "", BLOB_STORE_ID: "", ADMIN_USERNAME: "tester", SESSION_SECRET: "browser-test-secret-that-is-long-enough-1",
      ADMIN_PASSWORD_HASH: "scrypt:32768:bmV3LXRlY2gtdGVzdHMtMQ:Lf9gfgzbfHvvRa8U43MYHjXGx2uyb4oRWK8JyDMordI", // browser-test-password
      GOOGLE_SHEET_ID: "not-a-real-sheet", GOOGLE_SHEET_NAME: "Test",
    },
  },
});
