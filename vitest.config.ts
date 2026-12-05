import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

// Las pruebas unitarias no necesitan el plugin de React Router.
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
});
