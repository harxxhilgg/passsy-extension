import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],

  manifest: {
    permissions: ["storage"],
  },

  vite: () => ({
    plugins: [tailwindcss()],
  }),

  webExt: {
    disabled: true,
  },
});
