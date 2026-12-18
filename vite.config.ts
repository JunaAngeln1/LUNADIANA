import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import adventHandler from "./server/advent.mjs";
export default defineConfig({
  plugins: [react(), {
    name: "lunar-advent-api",
    configureServer(server) {
      server.middlewares.use("/api/advent", adventHandler);
    },
    configurePreviewServer(server) {
      server.middlewares.use("/api/advent", adventHandler);
    },
  }],
  base: "./",
});
