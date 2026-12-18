# Implementation plan

## 1. Strategy
1. Read the repo without changing it and write down the DOM contract (every `$('id')`, `[data-*]` and behaviour class in `app.js`).
2. Build a new shell with the same contract, a design system that covers every engine class, and enhancers.
3. Check it with automated tests against a **mock Supabase** (no live data touched): contract, screens, navigation, forms, responsive layout, accessibility.

## 2. Folder structure

```
ui-rebuild/
├── docs/                    the five documents
├── index.html               redirect to the main address (the live shell is the root index.html;
│                            the old shell is kept as root classic.html)
├── src/
│   ├── styles/              tokens, base, layout, components, screens
│   ├── enhancers/           i18n-extra, a11y, dialog, shell
│   └── assets/fonts/        self-hosted Hind (Latin + Devanagari); icons are an inline SVG sprite in index.html
├── tests/
│   ├── contract.test.mjs    DOM contract and "original files unchanged" checks (Node, no deps)
│   ├── ui.test.mjs          browser tests with Playwright + mock Supabase + axe-core
│   ├── harness.mjs          local server + Chrome page wired to the mock
│   ├── mock-supabase.js     in-browser fake of supabase-js v2 (query builder, auth, rpc, storage)
│   └── fixtures.js          sample owner/worker data
├── package.json             dev tools only (playwright, axe-core); nothing at runtime
└── README.md
```

The suggested `pages/`, `hooks/`, `routes/` and `context/` folders are not used. Routing and state live in
the original engine, so empty folders would only mislead.

## 3. Phases
| Phase | Output | Status |
|---|---|---|
| 1 | Analysis and docs | done |
| 2 | Design tokens and base | done |
| 3 | Shell and navigation (bottom bar and side rail) | done |
| 4 | Component styles for every engine class | done |
| 5 | Screen styles (worker, owner, rent, growth, plan, backup) | done |
| 6 | Enhancers (a11y, dialog, i18n, shell) | done |
| 7 | Tests and validation report | done; see README "Validation report" |

## 4. Feature checklist (all run by the original engine; the rebuild must expose the DOM for each)

Worker: ☑ sign in ☑ Today's entry form and live total ☑ start-of-day table ☑ paste boxes ☑ submit and duplicate check ☑ submitted view and missed-day entry ☑ My entries calendar ☑ correction resubmit ☑ Money tab add and return ☑ open loans card ☑ month score card
Owner: ☑ Today and Needs you ☑ business switch ☑ shop strip ☑ calendar and off days ☑ Review (approve, correct, reopen, AI result, profit taken) ☑ entries filter ☑ edit, download, delete ☑ dashboard and downloads ☑ AI review and worker plan ☑ Money in/out and filters ☑ expenses ☑ ₹10k float ☑ small businesses ☑ rent and proof sheet ☑ growth (next, ideas) ☑ 3-year plan ☑ settings ☑ backup & reset ☑ worker preview (peek) ☑ alerts and badges ☑ Hindi

## 5. Testing strategy
- **Contract test (static):** each ID and `data-*` hook used in `../app.js` must exist in `ui-rebuild/index.html`; original files must match `git HEAD`.
- **Browser tests:** Playwright loads `ui-rebuild/` from a local server. The Supabase CDN script and `config.js` are swapped for a mock, so the real engine runs on fixture data. The tests check the worker and owner screens, every nav item, form validation messages, the live total, a submit round-trip, the sheet dialog (Esc and focus), Hindi, no console errors, layouts at 360/768/1280 px, and axe-core WCAG 2.1 AA checks.

## 6. Known limitations (cannot be fixed without editing `app.js`)
- `prompt()`, `confirm()` and `alert()` (28 places) stay as native browser dialogs.
- Some markup in the engine has inline colours (e.g. `style="background:#f2f6ff"`), so a dark theme is **not** offered.
- Emoji inside engine-generated text stay emoji (they are part of the strings `i18n.js` translates).
- Engine-generated `<input>`s without an `id` get `aria-label` from their label through the enhancer instead of `for`/`id`.
- If `app.js` later renames or adds IDs, rerun `npm run test:contract`. It lists anything missing from the new shell.

## 7. Go-live (18 Dec 2026)
At the owner's request the new shell became the root `index.html`, so the app keeps its usual address. The old shell was kept unchanged as `classic.html`. It uses the root `manifest.webmanifest` and `sw.js`, as before.

## 8. Back to backup (18 Dec 2026, evening)
At the owner's request the original `index.html` is live again, and the new design is served from `/ui-rebuild/` as a backup (its own `manifest.webmanifest` and `sw.js` are restored).
