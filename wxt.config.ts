import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],

  manifest: {
    name: "Passsy",
    version: "0.10.0",
    description:
      "Fast, secure password manager and one-click autofill for Passsy.",
    permissions: ["storage", "activeTab", "scripting"],
    web_accessible_resources: [
      {
        resources: ["icon/*.png"],
        matches: ["http://*/*", "https://*/*"],
      },
    ],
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

  zip: {
    artifactTemplate: "Passsy-Extension-{{version}}-{{browser}}.zip",
  },
});
