import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Next provides this one; outside it there is nothing to guard.
      "server-only": fileURLToPath(new URL("./tests/empty.ts", import.meta.url)),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/setup.ts"],
    env: {
      SKIP_ENV_VALIDATION: "true",
      BETTER_AUTH_URL: "http://localhost:3000",
      // Never a real database: tests/setup.ts swaps in one kept in memory.
      DATABASE_URL: "postgres://unused.invalid/none",
      RESEND_API_KEY: "",
    },
    hookTimeout: 60_000,
  },
});
