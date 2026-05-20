import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(process.cwd(), "src") },
  },
  ssr: {
    noExternal: ["h3-v2", "rou3", "srvx", "@tanstack/router-core"],
  },
  plugins: [
    tailwindcss(),
    tanstackStart({ target: "cloudflare-module" }),
    react(),
  ],
});
