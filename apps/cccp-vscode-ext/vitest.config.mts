import { defineConfig } from "vitest/config";

// Coverage lands in ./coverage/lcov.info so Codecov can flag it under
// "cccp-vscode-ext" from .github/workflows/tests.yml.
//
// Keep the suite on Vitest's default node environment. A browser-like optional
// peer (resolved from the vitest worker, not this package) has been unreliable
// under the monorepo CI install and silently dropped the bridge tests.
export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.ts", "webview-ui/src/bridge.ts", "webview-ui/src/protocol.ts"],
      // The vscode-facing modules need the editor host to exercise; the pure
      // transport and session logic under test is what can break silently.
      exclude: ["src/extension.ts", "src/panel.ts", "src/config.ts", "src/auth.ts"],
    },
  },
});
