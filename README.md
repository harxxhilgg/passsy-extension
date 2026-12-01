# Passsy Extension

The official browser extension for [Passsy](https://passsy.vercel.app) — bringing your encrypted vault, host-matched credentials, one-click popup autofill, and inline input-focus autofill directly to your browser.

---

## Overview

Passsy Extension connects to your active Passsy web session (`withCredentials: true`) so you don't need to re-enter your master credentials in the extension. Open the popup on any site to see matching logins, generate quick passwords, or use the inline **P** button on login forms to autofill without leaving the page.

---

## Features

- **Session-Synced Auth**: Reuses your existing Passsy web session cookie with automatic session caching.
- **Current-Tab Domain Matching**: Automatically floats logins matching the active tab's hostname (including sibling subdomains and short names) under **For `<host>`**.
- **One-Click Popup Autofill**: Click **Fill** on any host-matched login to populate username/email and password fields using React-safe native setters.
- **Inline Input-Focus Autofill**: Focus any login input to reveal a Shadow DOM **P** button; click it to open an animated, keyboard-navigable (`↑`/`↓`, `Enter`, `Escape`) credential picker anchored beside or below the field.
- **Quick Password Generator**: Generate and copy strong passwords directly from the extension header.
- **Multi-Field Search & Reveal**: Filter vault records by site, email, or username, reveal passwords inline, and copy credentials with one click.

---

## Tech Stack

- **Framework**: [WXT](https://wxt.dev) (Manifest V3)
- **UI**: React 19, TypeScript, Tailwind CSS v4, Radix UI, Lucide Icons, Sonner
- **State & Caching**: Zustand + `browser.storage.session`
- **Networking**: Axios (`withCredentials: true`) & Fetch (background service worker)
- **Tooling**: Bun, ESLint, Prettier (`prettier-plugin-tailwindcss`)

---

## Security Architecture

- **No Master Password Stored Locally**: Authentication relies on your existing HTTP-only Passsy session cookies; decryption happens server-side.
- **Short-Lived Session Cache**: Vault and auth state are cached in `browser.storage.session` (cleared when the browser closes or on `401`).
- **Minimal Permissions**: Uses `storage`, `activeTab`, and `scripting` (on-demand injection for popup autofill), plus host permissions scoped to Passsy's API.
- **Shadow DOM Isolation**: Inline autofill UI renders inside an isolated Shadow DOM root so host page scripts and styles cannot interfere with Passsy's UI.

---

## Getting Started

> Looking to install the extension as a user? Follow the [Installation Guide](INSTALLATION.md).

### Prerequisites

- [Bun](https://bun.sh) (v1.0+)
- Chrome, Brave (Chromium), or Firefox
- A running Passsy web app (defaults to `http://localhost:3001`, configurable via `VITE_PASSSY_URL`)

### Installation

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/harxxhilgg/passsy-extension.git
   cd passsy-extension
   bun install
   ```

2. (Optional) Configure `.env` if pointing to a custom Passsy URL:

   ```env
   VITE_PASSSY_URL=https://passsy.vercel.app
   ```

3. Start the development server:

   ```bash
   bun dev
   ```

4. Load `.output/chrome-mv3-dev` as an unpacked extension in `chrome://extensions` (or `brave://extensions`) with **Developer mode** enabled.

---

## Scripts

| Command | Description |
| --- | --- |
| `bun dev` | Start WXT development server |
| `bun run build` | Build production Chrome MV3 bundle |
| `bun run build:firefox` | Build production Firefox bundle |
| `bun run zip` | Package Chrome extension into a `.zip` |
| `bun run compile` | Run TypeScript type checking (`tsc --noEmit`) |
| `bun run lint` | Run ESLint |
| `bun run lint:fix` | Run ESLint with auto-fix |
| `bun run format` | Format `.ts` and `.tsx` files with Prettier |
| `bun run format:check` | Check formatting without modifying files |

---

## License

MIT
