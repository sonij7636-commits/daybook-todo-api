import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  test: { globalSetup: "./test/server.js", hookTimeout: 120000 },
  server: {
    host: "127.0.0.1",
    port: 5500,
    strictPort: true,
  },
});
