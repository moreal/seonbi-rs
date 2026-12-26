import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import wasm from "vite-plugin-wasm";
import path from "path";

export default defineConfig({
  base: "/seonbi-rs/",
  plugins: [solid(), wasm()],
  optimizeDeps: {
    exclude: ["@seonbi/wasm"],
  },
  server: {
    fs: {
      allow: [import.meta.dirname, path.resolve(import.meta.dirname, "../crates/wasm/pkg")],
    },
  },
});
