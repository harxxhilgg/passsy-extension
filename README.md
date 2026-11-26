# WXT + React + Tailwind Starter

A minimal browser extension starter template built with [WXT](https://wxt.dev), React, TypeScript, and Tailwind CSS v4.

## Stack

- **Framework:** WXT (Manifest V3)
- **UI:** React 19, Tailwind CSS v4 (with automatic light/dark theme support)
- **Language:** TypeScript
- **Linting & Formatting:** ESLint, Prettier, `prettier-plugin-tailwindcss`

## Project Structure

```text
src/
  assets/              # Static assets (images, SVGs)
  entrypoints/
    background.ts      # Service worker (event-driven background script)
    content.ts         # Content script injected into matching web pages
    popup/             # Extension popup UI (React + Tailwind)
public/
  icon/                # Extension icons
wxt.config.ts          # WXT & Vite configuration
```

## Getting Started

1. Install dependencies:

   ```bash
   bun install
   ```

2. Start the development server:

   ```bash
   bun dev
   ```

3. Load `.output/chrome-mv3-dev` as an unpacked extension in `chrome://extensions` (with Developer Mode enabled).

## Scripts

| Command                | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| `bun dev`              | Start WXT dev server                                 |
| `bun run build`        | Build production extension bundle                    |
| `bun run zip`          | Package extension into a `.zip` for store submission |
| `bun run compile`      | Run TypeScript type checking (`tsc --noEmit`)        |
| `bun run lint`         | Run ESLint                                           |
| `bun run lint:fix`     | Run ESLint with auto-fix                             |
| `bun run format`       | Format `.ts` and `.tsx` files with Prettier          |
| `bun run format:check` | Check formatting without modifying files             |
