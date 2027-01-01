# Playzet

Playzet is a multi-sport live streaming and sports hub built with React, TypeScript, and Vite. It brings football, cricket, and Formula 1 into one place with live streams, league tables, fixtures, and F1 race-weekend tools.

## What’s inside

- **Playzet home** — a redesigned sports hub with quick access to Football, Cricket, and Formula 1.
- **Football** — league pages for **Premier League, La Liga, Serie A, Bundesliga, MLS, Saudi Pro League, and UEFA Champions League** with:
  - auto-updating standings
  - auto-updating upcoming/live fixtures
  - league tables and match tables
  - quick watch/stream links
- **Cricket** — competition pages for **International Tests, ODIs, T20s, and IPL** with:
  - auto-updating fixtures (international-only + IPL)
  - IPL shown when fixtures are available/in season
  - IPL points table (auto-refresh with fallback)
  - cricket rankings reference section
- **Formula 1 (separate section)** — keeps the existing F1 features:
  - live streams
  - session dashboard/countdowns
  - calendar, standings, race/qualifying results, grid, schedule, drivers, highlights, news
- **Live stream player** — supports F1 sources by default and sport-specific/custom stream URLs via query params.
- **Changelog popup** — shows “What’s new” for major updates (dismissible, versioned).
- **Responsive UI** — mobile-friendly navigation, tables, and layouts.

## Routes

- `/home` — Playzet home
- `/football` — football leagues, standings, fixtures, streams
- `/cricket` — international cricket + IPL, fixtures, tables
- `/f1` — Formula 1 hub
- `/stream` — stream player
  - F1 default: `/stream`
  - Football: `/stream?sport=football&league=premier-league&title=...`
  - Cricket: `/stream?sport=cricket&competition=ipl&title=...`
  - Custom source: `/stream?src=<embed-url>&title=<name>`

## Data & live updates

- **Football standings/fixtures:** FotMob (primary, proxied through `/api/fotmob/*`) with ESPN fallback (`/api/espn/*` and `/api/espn-site/*`) for reliability.
- **Cricket fixtures:** Crex/goscorer (primary, proxied through `/api/crex/*` and `/api/crex-map/*`) with ESPN fallback (`/api/espn-site/*`) for reliability. Filtered to international fixtures + IPL.
- **F1 data:** OpenF1 and Jolpica (proxied through `/api/openf1/*` and `/api/jolpica/*`).
- **News/Highlights:** existing serverless/API handlers (`/api/news`, `/api/youtube`).

> Note: Some third-party stream embeds may block iframe playback depending on the source/browser. The player includes source switching and supports custom `src` URLs.

## Tech stack

- **React 19** + TypeScript
- **Vite 8**
- **Tailwind CSS v4**
- **React Router 7**
- **Framer Motion**
- **Lucide React**

## Getting started

```bash
npm install
npm run dev
```

Other commands:

```bash
npm run build    # typecheck + production build
npm run lint     # oxlint
npm run preview  # preview production build
```

## Environment

Only the YouTube highlights key is required for the F1 highlights API route:

```bash
YOUTUBE_API_KEY=your_key_here
```

Set the same variable in your deployment environment (e.g. Vercel project settings).

## Project structure (high level)

```text
api/                    # serverless handlers (news, youtube)
src/
  api/                  # API clients (F1, sports/standings/fixtures, news, youtube)
  components/           # UI/layout components (Header, Footer, ChangelogPopup, etc.)
  context/              # theme/timezone/session/notifications providers
  data/                 # sports config + F1 data registries
  pages/                # route pages (Home, Football, Cricket, F1Home, Stream, etc.)
  lib/                  # formatting/helpers
```

## Notes

- Football/cricket live fixtures and standings depend on upstream APIs and proxy availability.
- After changing Vite proxy config locally, restart `npm run dev`.
- After changing `vercel.json` rewrites/headers, redeploy.
- For major UI/feature updates, bump the changelog version key in `src/components/ChangelogPopup.tsx` and update the changelog items.
