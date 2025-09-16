import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: fileURLToPath(
      new URL("./src/tests/setupTests.ts", import.meta.url)
    ),
    include: ["src/tests/**/*.test.ts?(x)"],
    css: false,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
