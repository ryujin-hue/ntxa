# RaesyaCode Dashboard

A modern, static React dashboard for managing the [RaesyaCode](https://github.com/agusrev17/raesyacode) WhatsApp Bot platform.

Built for **Cloudflare Pages** (static frontend) and wired to a RaesyaCode backend
(Node.js 22.13+, Baileys, `node:sqlite`, Socket.IO, FFmpeg) exposed through a Cloudflare Tunnel.

---

## Features

| Module | What it does |
| --- | --- |
| **Dashboard & Monitor** | Metric cards (total bots, active/offline, messages in/out, stickers generated today), realtime log terminal with bot + level filters, per-bot status panel. |
| **Create & Manage Bot** | Create bots with **QR Code** or **Pairing Code** pairing, live connection panel, full lifecycle controls (Start, Stop, Restart, Reconnect, Delete), uptime and message counters. |
| **Sticker Studio** | **Sound Sticker** tab (MP4/GIF/WebP animation + MP3/OGG/WAV audio track, pack name & author, 512×512 preview, automatic **1.0 MB** limit check before hitting the FFmpeg API) and **Non-Audio** tab (image/GIF → WebP with Full/Crop/Circle modes, quality slider, auto remove background). |
| **Group & Management** | WhatsApp group table with quick toggles (Anti-Link, Welcome Message, Bot Stiker, Blocklist), Broadcast / Tag All modal, operational-hours editor with days, timezone and closed message. |
| **Bot Builder & Settings** | No-code editor for Auto Reply, Keyword Reply, numbered interactive Menu and Custom Commands (`!sound`, `!stiker`, `!menu`), custom `.js` code upload with test runner, bot `.zip` upload, backend API status, and backup/restore. |

## Design

- Dark-first professional palette: `#09090B` canvas, `#111113` surfaces, 1px `#27272A` borders, emerald `#10B981` reserved for active status and primary CTAs.
- Full **light theme** support, persisted in `localStorage`.
- Inter for UI text, JetBrains Mono for bot IDs, connection status, file sizes and terminal logs.
- Icons are vector-only from `lucide-react` — no emoji, no neon gradients.
- Responsive: mobile drawer sidebar on small screens, fixed sidebar on desktop.

## Stack

React 18 · Vite 5 · Tailwind CSS 3 · React Router 6 · Socket.IO Client 4 · lucide-react

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # -> dist/
npm run preview  # serve the production build locally
```

### Dev proxy

`npm run dev` proxies `/api` and `/socket.io` to `http://localhost:3000`, so the dashboard
works against a locally running RaesyaCode server with no extra configuration.

## Connecting to a backend

Set the API base URL as an environment variable. On Cloudflare Pages, add it under
**Settings → Environment variables** (and redeploy):

```bash
VITE_API_BASE_URL=https://your-tunnel.trycloudflare.com
```

Do **not** include a trailing slash. Without this variable the dashboard starts in
**demo mode**: a built-in mock backend serves realistic bots, groups, rules, logs and
sticker jobs, so every interaction remains testable offline.

### Backend endpoints used

The client mirrors the RaesyaCode route structure (`backend/routes`):

| Area | Endpoints |
| --- | --- |
| `system` | `GET /api/health`, `GET /api/stats`, `GET /api/logs`, `DELETE /api/logs`, `GET /api/system/info`, `PUT /api/system/settings`, `GET /api/system/backup`, `POST /api/system/restore`, `POST /api/system/restart` |
| `bots` | `GET/POST /api/bots`, `GET/PUT/DELETE /api/bots/:id`, `POST /api/bots/:id/{start,stop,restart,reconnect}`, `GET/PUT /api/bots/:id/settings`, `GET/POST /api/bots/:id/rules`, `PUT/DELETE /api/bots/:id/rules/:ruleId`, `POST /api/bots/:id/rules/:ruleId/toggle`, `GET/PUT /api/bots/:id/code`, `POST /api/bots/:id/code/test` |
| `external` | `GET/POST /api/external`, `POST /api/external/:id/{install,start,stop,restart}`, `DELETE /api/external/:id` |
| extensions | `GET /api/groups`, `PATCH /api/groups/:id`, `POST /api/broadcast`, `GET/POST /api/stickers` — group, broadcast and sticker routes are frontend-facing extensions; they fall back to mock data until the backend exposes them. |

### Realtime

The dashboard subscribes to the RaesyaCode Socket.IO events:

- `log` — `{ id, scope, level, message, created_at }` (`level`: `info`, `success`, `warn`, `error`, `in`, `out`)
- `bot:state` — `{ id, status, qr, pairingCode, connectedAt, uptimeSec, lastError, linkedNumber }`
- `ext:state` — external bot state snapshots

## Live deployment

- Production URL: **https://raesyacode-dashboard.pages.dev**
- Cloudflare Pages project: `raesyacode-dashboard` (source: GitHub repo `ryujin-hue/raesyacode-dashboard`, branch `main`)
- Build command `npm run build`, output directory `dist`
- Every push to `main` triggers an automatic production deployment.

## Deploying to Cloudflare Pages

1. Push this repository to GitHub.
2. In Cloudflare Pages: **Create project → Connect to Git** and pick the repo.
3. Build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node version:** 18 or newer (`NODE_VERSION` env var)
4. Add `VITE_API_BASE_URL` under **Settings → Environment variables**.
5. Deploy. Pushes to the `main` branch trigger automatic redeploys.

`public/_redirects` ships the SPA fallback so client-side routes resolve on refresh.

## Project structure

```
src/
  components/      Brand, Layout, Sidebar, Topbar, Toast, ui primitives,
                   BotCard, ConnectionPanel, RuleEditor, CodeEditor,
                   LogTerminal, MetricCard
  lib/             format helpers, theme hook, toast store
  pages/           Dashboard, Bots, StickerStudio, Groups, Builder
  services/        api.js (REST + mock fallback), socket.js (Socket.IO), mock.js (demo backend)
```

## Notes

- `node_modules/`, `dist/`, `.env`, session files and local database files are git-ignored.
- Never commit `.env` or WhatsApp session credentials.
- The backend reference implementation lives at [agusrev17/raesyacode](https://github.com/agusrev17/raesyacode).

## License

MIT
