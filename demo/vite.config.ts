import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import wasm from "vite-plugin-wasm";
import path from "path";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  base: "/seonbi-rs/",
  plugins: [solid(), tailwindcss(), wasm()],
  optimizeDeps: {
    exclude: ["@seonbi/wasm"],
  },
  server: {
    fs: {
      allow: [import.meta.dirname, path.resolve(import.meta.dirname, "../crates/wasm/pkg")],
    },
  },
});
