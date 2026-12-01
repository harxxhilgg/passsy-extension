import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],

  manifest: {
    permissions: ["storage", "activeTab", "scripting"],
    host_permissions: [
      "http://localhost:3001/*",
      "https://passsy.vercel.app/*",
    ],
  },

  vite: () => ({
    plugins: [tailwindcss()],
  }),

  webExt: {
    disabled: true,
  },
});
