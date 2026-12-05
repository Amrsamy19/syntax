import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    pool: "forks",
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/e2e.spec.ts", "node_modules/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "lcov"],
      include: ["src/lib/**/*.ts", "src/data/**/*.ts", "src/app/api/**/*.ts"],
      exclude: ["src/lib/docsService.ts"],
    },
  },
});
