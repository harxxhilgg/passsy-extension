# Passsy Extension — Installation Guide

## Supported Browsers

- Google Chrome
- Brave
- Mozilla Firefox
- Other compatible Chromium-based browsers

---

## Installation

### Chrome & Brave (Chromium)

1. Visit the [Releases](https://github.com/harxxhilgg/passsy-extension/releases) page.
2. Download the Chrome `.zip` file from your preferred release.
3. Create a permanent folder named `Passsy_Extension` (e.g., `Documents/DONT_DELETE/Passsy_Extension`) and extract/paste the `.zip` contents into it so you won't delete it by accident.
4. Open your browser's extensions page:
   - **Chrome:** `chrome://extensions`
   - **Brave:** `brave://extensions`
5. Enable **Developer mode** (top-right toggle).
6. Click **Load unpacked**.
7. Select the extracted folder containing `manifest.json`.

> **Important:** Do not delete or move the extracted folder after installation—your browser loads the extension directly from this folder.

### Mozilla Firefox

1. Visit the [Releases](https://github.com/harxxhilgg/passsy-extension/releases) page and download the Firefox `.zip` file.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...** and select the downloaded `.zip` file (or `manifest.json` inside the extracted folder).

---

## Updating the Extension

1. Download the newer version `.zip` from the [Releases](https://github.com/harxxhilgg/passsy-extension/releases) page.
2. Extract the `.zip` file.
3. Replace the contents of your existing extension folder with the new files.
4. Navigate to your browser's extensions page.
5. Click the **Reload** button on the **Passsy** extension card.

---

## Getting Started

1. Sign in to [Passsy](https://passsy.vercel.app/) using the same browser in which the extension is installed.
2. Once signed in, open the extension on any site to view host-matched logins, generate passwords, or use the inline **P** button on login forms to autofill credentials.
