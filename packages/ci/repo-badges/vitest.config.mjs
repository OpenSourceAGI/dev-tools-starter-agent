/// <reference types="vitest/config" />
import { defineConfig } from "vitest/config";

// Per-package Vitest setup. Coverage is written to this package's own
// ./coverage/lcov.info so Codecov can flag it under "repo-badges".
export default defineConfig({
  test: {
    environment: "node",
    include: ["{test,tests,src}/**/*.{test,spec}.{js,mjs,ts,tsx}"],
    exclude: ["**/node_modules/**", "**/dist/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "lcov"],
      reportsDirectory: "./coverage",
      reportOnFailure: true,
      include: ["src/**/*.js", "bin/**/*.mjs"],
      exclude: [
        "**/node_modules/**",
        "**/dist/**",
        "**/coverage/**",
        "**/examples/**",
        "**/*.d.ts",
        "**/*.config.*",
        "**/*.{test,spec}.*",
      ],
    },
  },
});
