import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const API_TARGET = globalThis.process?.env?.VITE_PROXY_TARGET || "http://localhost:8000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname || "", "./src") } },
  server: {
    port: 5173,
    // ws: true is required so the AI voice call WebSocket (/api/v1/ai/live) is proxied too.
    proxy: { "/api": { target: API_TARGET, changeOrigin: true, ws: true } },
  },
  preview: { port: 4173, proxy: { "/api": { target: API_TARGET, changeOrigin: true, ws: true } } },
  build: { chunkSizeWarningLimit: 700 },
});
