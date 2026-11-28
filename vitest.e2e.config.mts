import { defineConfig } from "vitest/config";

// Selenium tests in tests/e2e. They need the app running (docker compose up) and a seeded database.
export default defineConfig({
  test: {
    include: ["tests/e2e/**/*.test.ts"],
    testTimeout: 90_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
