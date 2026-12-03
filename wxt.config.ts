import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],

  manifest: {
    name: "Passsy",
    version: "0.11.0",
    description:
      "Fast, secure password manager and one-click autofill for Passsy.",
    permissions: ["storage", "activeTab", "scripting"],
    web_accessible_resources: [
      {
        resources: ["icon/*.png"],
        matches: ["http://*/*", "https://*/*"],
      },
    ],
    browser_specific_settings: {
      gecko: {
        id: "passsy@harxxhilgg.dev",
        data_collection_permissions: {
          required: ["none"],
        },
      },
    },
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
