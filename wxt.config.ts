import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],

  manifest: {
    name: "Passsy",
    version: "0.9.0",
    description:
      "Fast, secure password manager and one-click autofill for Passsy.",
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
