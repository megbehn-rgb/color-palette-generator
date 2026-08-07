# Palette — Color Palette Generator

A browser-based tool for building and testing accessible color systems. Add colors, lock and randomize, check WCAG 2.1 and APCA contrast for every foreground/background pair, and get harmony-based suggestions. No backend, no persistence beyond the URL hash — everything runs client-side.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Outputs a static site to `dist/`.

## Deploy to Vercel

This is a zero-config static Vite app — Vercel auto-detects the framework, build command (`npm run build`), and output directory (`dist`); `vercel.json` pins those explicitly.

- **Dashboard**: import the repo at [vercel.com/new](https://vercel.com/new) and deploy — no settings to change.
- **CLI**: run `vercel` from this directory for a preview deploy, or `vercel --prod` to deploy to production. Requires the [Vercel CLI](https://vercel.com/docs/cli) and a logged-in account.

The app has no server-side routes, so no rewrites are needed — palette state is shared via the URL hash fragment (`#RRGGBB-RRGGBB-...`), which never touches the server.
