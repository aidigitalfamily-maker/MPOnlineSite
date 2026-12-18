# Family Business – rebuilt UI (`ui-rebuild/`)

This is a new look for the shop ledger app. **The original app is not changed.** This folder adds a
new HTML shell, a design system and accessibility helpers, and runs the **same engine** (`../app.js`,
`../i18n.js`, `../config.js`) read-only. Every workflow, rule, validation and profit calculation is the
original code, on the same Supabase project.

![before/after – worker](docs/before-after-worker.png)

## Open it

| Where | URL |
|---|---|
| GitHub Pages (after this folder is pushed) | `https://<your-pages-site>/MPOnlineSite/ui-rebuild/` |
| On your computer | `npm run serve`, then open http://localhost:8080/ui-rebuild/ |

You sign in with the same email and password. The original app at `/` keeps working as before; both
use the same data, so you can switch between them while you try the new one.

To make the new UI the main app later, change the root `index.html` (a separate decision, not part of this rebuild).

## What changed for users
- **Design:** a ledger-inspired system. Ink-blue app bar, marigold marker for "you are here", the day's
  total closed with a double rule like a ledger total, and colours that mean money in, money out, waiting or correction.
- **Type:** Hind (Indian Type Foundry, SIL OFL), self-hosted, so English and Hindi share one typeface. It works offline and makes no Google Fonts calls.
- **Navigation:** the owner gets a bottom bar on phones and a labelled **side rail on desktop** (≥ 900 px). The worker gets a sticky 3-part tab bar. The app bar stays at the top.
- **Entry form:** 4 balances in one row on wide screens, a large live total, a sticky **Submit** button with its message next to it, and ruled paste boxes.
- **Accessibility:** a skip link; ARIA state on tabs and filters; keyboard access for cards and calendar days; labels linked to every field; announced status messages; the rent sheet works as a real dialog (focus, Esc, focus return); 44 px touch targets; visible focus; reduced motion respected.
- **Other:** an offline notice and a "busy" look on buttons while saving.

## Folder layout
```
index.html               shell – keeps every ID / data-* hook the engine uses
manifest.webmanifest     installable app, scope /ui-rebuild/
sw.js                    same no-cache service worker as the original
src/styles/              tokens · base · layout · components · screens
src/enhancers/           i18n-extra · a11y · dialog · shell (no data access)
src/assets/fonts/        Hind woff2 (Latin + Devanagari) + licence
tests/                   contract test, browser tests, mock Supabase, fixtures
docs/                    architecture, UI analysis, API, components, plan
```

## Tests
```bash
cd ui-rebuild
npm install                 # dev tools only: playwright, axe-core
npm run test:contract       # DOM contract + "original files unchanged"
npm run test:ui             # real engine on mock data in Chrome
```
`test:ui` uses Google Chrome at `/usr/bin/google-chrome` (or set `CHROME=/path`). It never contacts the
live database: the Supabase script is replaced by `tests/mock-supabase.js` with sample data.

## Validation report (18 Dec 2026)

| Check | Result |
|---|---|
| DOM contract: 87 engine IDs, 8 kinds of `data-*` hooks, panel counts, filter tabs, paste boxes, script order | ✅ all present |
| Hindi strings from `i18n.js` still matched | ✅ 74 kept; the 2 icon buttons are translated by `i18n-extra.js` |
| Original repository unchanged (`git diff HEAD` outside `ui-rebuild/`, no new files outside) | ✅ |
| Browser checks (sign-in, worker entry and submit, correction, Money tab, every owner screen, approve / correction / filters, expenses, rent dialog, worker preview, Hindi) | ✅ 106 / 106 |
| No console or page errors on any screen | ✅ |
| Responsive: 360 / 768 / 1280 px, owner and worker, no sideways scroll, nav switches bar ↔ rail, no button under 34 px | ✅ |
| axe-core WCAG 2.1 A/AA on 8 screens (login, worker form, worker money, owner today, entries + review, dashboard, settings, rent dialog) | ✅ 0 violations |

**Not checked here:**
- **Live Supabase.** The tests use sample data; your RLS policies and real data were not exercised. Please sign in once as the worker and once as the owner and try one entry.
- **Real phones.** The checks used desktop Chrome at phone sizes, not Safari on iPhone or older Android browsers.
- **Installing as an app** from `/ui-rebuild/` was not tested on a device.
- **Rent screenshot upload, AI copy and paste, backup delete:** the screens render and their buttons are wired by the engine, but these flows were not run end to end (they need clipboard, file or Storage access).

## Known limits (they live inside `app.js`, which must not be edited)
- Confirmations and short questions still use the browser's own `prompt` / `confirm` / `alert` boxes.
- No dark theme, because the engine writes some colours inline.
- Emoji inside engine text stay emoji.
- If `app.js` changes its element IDs later, `npm run test:contract` lists what the shell needs.

## Confirmation
No original file was modified, deleted, renamed or reformatted. All new files are inside `ui-rebuild/`.
`npm run test:contract` checks this against git.
