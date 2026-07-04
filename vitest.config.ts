import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80
      }
    }
  },
  resolve: {
    alias: {
      "@enterprise-hooks/core": "/Users/dc/Desktop/Work/hooks-pratice/packages/core/src",
      "@enterprise-hooks/request": "/Users/dc/Desktop/Work/hooks-pratice/packages/request/src",
      "@enterprise-hooks/cache": "/Users/dc/Desktop/Work/hooks-pratice/packages/cache/src",
      "@enterprise-hooks/permission": "/Users/dc/Desktop/Work/hooks-pratice/packages/permission/src",
      "@enterprise-hooks/guide": "/Users/dc/Desktop/Work/hooks-pratice/packages/guide/src",
      "@enterprise-hooks/state": "/Users/dc/Desktop/Work/hooks-pratice/packages/state/src"
    }
  }
});
