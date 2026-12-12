import { defineConfig } from "@playwright/test";

const PROXY_SECRET = "for-browser-tests-only-".repeat(2);

export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  workers: 1,
  reporter: "list",
  use: { baseURL: "http://localhost:3100", channel: "chrome", timezoneId: "Asia/Dhaka", actionTimeout: 10_000, trace: "off" },
  // The fresh-database check needs the empty database the API starts with, and empties it again
  // afterwards; the other files then share what they make, in name order.
  projects: [
    { name: "fresh", testMatch: /fresh-database\.spec\.js/ },
    { name: "campaign", testIgnore: /fresh-database\.spec\.js/, dependencies: ["fresh"] },
  ],
  webServer: [
    { command: "node scripts/e2e-server.js", cwd: "../salah40-server", url: "http://127.0.0.1:4100/api/health", timeout: 60_000, env: { PROXY_SECRET } },
    {
      command: "npm run build && npx next start -p 3100",
      url: "http://localhost:3100/manifest.webmanifest",
      timeout: 180_000,
      env: { API_URL: "http://127.0.0.1:4100", NEXT_DIST_DIR: ".next-e2e", PROXY_SECRET },
    },
  ],
});
