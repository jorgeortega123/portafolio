import { reactRouter } from "@react-router/dev/vite";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // En desarrollo, /api-local apunta al Worker local (wrangler dev) para evitar CORS.
  const localApi = env.LOCAL_API_URL || "http://127.0.0.1:8787";

  return {
    plugins: [reactRouter(), tsconfigPaths()],
    // Se mantienen las variables NEXT_PUBLIC_* existentes además de las VITE_*.
    envPrefix: ["VITE_", "NEXT_PUBLIC_"],
    server: {
      port: 3000,
      proxy: {
        "/api-local": {
          target: localApi,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api-local/, ""),
        },
      },
    },
    build: {
      // public/assets ya tiene imágenes propias: los bundles con hash van aparte
      // para poder cachearlos como inmutables (ver public/_headers).
      assetsDir: "_app",
    },
    ssr: {
      // Paquetes que se publican sin compilar para Node (antes: transpilePackages).
      noExternal: ["@llampukaq/icons", /^@heroui\//, "swiper"],
    },
  };
});
