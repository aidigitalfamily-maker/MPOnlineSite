# Family Business – new design (`ui-rebuild/`) – backup

The **live app uses the original design** (root `index.html`). This folder holds the **new design**
(shadcn-admin style), kept as a backup and preview at `/ui-rebuild/`. It runs the **same engine**
(`../app.js`, `../i18n.js`, `../config.js`, unchanged), so every workflow, rule and profit calculation is
the original code, on the same Supabase project and with the same logins.

![before/after – worker](docs/before-after-worker.png)

## Open it

| What | URL |
|---|---|
| Live app (original design) | `https://aidigitalfamily-maker.github.io/MPOnlineSite/` |
| New design (backup) | `https://aidigitalfamily-maker.github.io/MPOnlineSite/ui-rebuild/` |
| On your computer | `npm run serve` in this folder, then open http://localhost:8080/ui-rebuild/ |

**To make the new design live again:** copy `index.html` from this folder to the root, then change its paths
(`src/` → `ui-rebuild/src/`, and `../config.js`, `../i18n.js`, `../app.js` and `../icon…` → without `../`).

## What changed for users
- **Design: shadcn-admin style** ([satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin), MIT), using its light theme colours (slate), Inter font, 10 px radius, white bordered cards with a light shadow, shadcn-style buttons, inputs, tabs, badges, tables and dialog, and a white sidebar on desktop.
- **Hindi** uses Hind's Devanagari letters next to Inter (both self-hosted, SIL OFL), so there are no Google Fonts calls.
- **Navigation:** the owner gets a sidebar on desktop (≥ 900 px) and a bottom tab bar on phones (kept for one-handed use). The worker gets shadcn tabs.
- **Accessibility:** a skip link, ARIA state on tabs and filters, keyboard access to cards and calendar days, linked labels, announced messages, the rent sheet as a real dialog (focus, Esc, focus return), and visible focus rings. Phones get 44 px touch targets.
- **Not copied from shadcn-admin:** dark mode (the engine writes some colours inline), the command search, and its React components. Only its look is matched, so `app.js` keeps running unchanged.

## Folder layout
```
index.html               new-design page – keeps every ID / data-* hook the engine uses
manifest.webmanifest     installable app, scope /ui-rebuild/
sw.js                    same no-cache service worker as the original
src/styles/              tokens · base · layout · components · screens
src/enhancers/           i18n-extra · a11y · dialog · shell (no data access)
src/assets/fonts/        Inter (Latin) + Hind (Devanagari) woff2, with licences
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
| Live `index.html` is the original again (byte-for-byte); `classic.html` an exact copy; no other original file changed | ✅ |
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

## What changed outside this folder
The root `index.html` is the original again, byte-for-byte (it was briefly replaced by the new design on
18 Dec 2026). `classic.html` is an exact copy of the original, and the root `README.md` was updated on request.
No other original file was modified, deleted or renamed. `npm run test:contract` checks all of this against
commit `c6c5d22`, the last commit before the rebuild.
