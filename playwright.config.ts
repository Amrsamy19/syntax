import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  timeout: 60_000,
  use: {
    baseURL: "http://localhost:8443",
    headless: true,
  },
  webServer: {
    command: process.env.CI ? "npm run start" : "npx next dev -p 8443",
    url: "http://localhost:8443/en",
    reuseExistingServer: true,
    timeout: 90_000,
  },
});
