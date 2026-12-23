import { handleMpaApi } from "./handlers.mjs";

/** Plugin Vite: expone /api/mpa/* en `astro dev`. */
export function mpaDevApiPlugin() {
  return {
    name: "mpa-dev-api",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith("/api/mpa/")) {
          next();
          return;
        }
        void handleMpaApi(req, res);
      });
    },
  };
}