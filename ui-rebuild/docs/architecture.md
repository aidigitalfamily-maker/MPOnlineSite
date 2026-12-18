# Architecture – Family Business (Daily Shop Ledger)

Everything here was checked against the repository at commit `c6c5d22`
("Loan returns: worker picks Today or previous working day; profit uses that day").
Anything that could not be checked is marked **Assumption** or **Unknown**.

## 1. What the system is

This is a phone-first web app (an installable PWA) for a small photocopy and online-services shop
(SBI, MP Online, Fino, cash) and a few related family businesses. It has two kinds of user:

- **Worker**: enters each day's closing balances and pastes the transaction histories, logs money lent or borrowed, and sees a monthly scorecard.
- **Owner**: reviews and approves entries, follows profit, the ₹10k float, owner money, expenses, rent, small businesses and a growth plan, and makes backups.

## 2. Technology stack (verified)

| Layer | Technology | Where |
|---|---|---|
| Hosting | GitHub Pages (static files) | README.md §2 |
| Markup | One static `index.html` with hand-written CSS in a `<style>` block | `index.html` |
| Logic and rendering | Plain JavaScript in one IIFE, with no framework and no build step | `app.js` (~194 KB, 794 lines) |
| Translation | English → Hindi swap of exact strings in text nodes, with a MutationObserver for later text | `i18n.js` |
| Settings | `window.APP_CONFIG` (Supabase URL and public key, shop rules) | `config.js` |
| Backend | Supabase: Postgres with Row Level Security, Auth (email and password), Storage | `schema*.sql` |
| Client SDK | `@supabase/supabase-js@2` loaded from the jsDelivr CDN | `index.html` |
| PWA | `manifest.webmanifest` plus a no-cache service worker | `sw.js` |

There is no `package.json`, bundler, linter or test suite in the original repository.

## 3. How the frontend and backend fit together

```
Browser (GitHub Pages)                         Supabase (hosted)
┌───────────────────────────┐   HTTPS/REST   ┌──────────────────────────────┐
│ index.html  (DOM shell)   │◄──────────────►│ PostgREST  → tables (RLS)     │
│ config.js   (APP_CONFIG)  │  supabase-js   │ Auth       → email/password   │
│ i18n.js     (window.T)    │                │ Storage    → bucket "proofs"  │
│ app.js      (all logic)   │                │ RPC        → shop_expense_days│
└───────────────────────────┘                └──────────────────────────────┘
```

- There is **no custom backend code**. All business rules on the server are Postgres triggers and RLS policies (see `api-documentation.md`).
- All calculations (day profit, float, owner money, targets, monthly summaries) run **in the browser** inside `app.js`.

## 4. Main modules inside `app.js`

These come from the section comments and function names.

| Module | Main functions | Purpose |
|---|---|---|
| Boot / Auth | `init`, `enter`, `signIn` handler | Session restore, role lookup in `profiles`, switch between owner and worker views |
| Navigation | `showOTab`, `showWTab`, `VIEWS`, `OGRP`, `OALIAS` | Owner bottom bar plus sub-tabs; worker tabs |
| Worker entry | `loadToday`, `loadStart`, `total`, `submitEntry`, `edit`, `card` | Daily balance form, start-of-day comparison, resubmit after correction |
| Review and approval | `loadOwner`, `loadReview`, `review`, `editForm`, `ownerTools` | Approve, lock, request correction, edit, delete, download |
| Money tab | `mForm`, `gCard`, `askBackDay`, `mFlows`, `mOpen`, `ownerNet` | Loans given or taken, owner money in or out, return confirmation |
| Profit engine | `daily`, `monthly`, `overall`, `ownMoney`, `splitTxt`, `CARRY` | Day profit, monthly gross and net profit, carry-over after deletion |
| Dashboard | `loadDashboard`, `monthTarget`, `reviewDo` | "Where the money is", month tiles, all days, by month, AI review prompts |
| Float | `loadFloat`, `loadShopHead` | Whether the ₹10,000 working money is intact |
| Expenses | `x_add` handler, `loadExpenses`, `costAlerts` | Monthly costs and alerts for required costs |
| Calendar and alerts | `renderCal`, `loadCal`, `loadWCal`, `toggleOffDay` | Calendar of logged, missed and off days |
| Worker score | `loadScore`, `loadWLoans` | Month target, plan, best day, open loans |
| Rent | `loadRent`, `openRentSheet`, `paidInfo` | Rentals, monthly payments, screenshot proof upload |
| Small businesses | `loadOther`, `bizMonth`, `bizAvg` | Usual and real monthly profit (parlour and others) |
| Owner home | `loadHome`, `renderTodayList` | "Needs you" list and KPIs across all businesses |
| Growth | `loadGrowth`, `renderGrowth`, `saveGrowth` | Big goal, ideas with votes and scores, AI growth check |
| 3-year plan | `loadPlan`, `planCalc`, `planOf` | Milestones, expected vs actual, draft, agreement and lock |
| AI helpers | `aiText`, `parseLedger`, `reviewDo` | Build prompts to paste into ChatGPT or Claude; read back the `LEDGER:` line |
| Backup and reset | `backup`, `loadBackup`, `bk_delete` handler | JSON/CSV export; save monthly summaries, then delete old rows |
| Peek | `peekBtn`, `peekExit` handlers | Owner sees the worker screens read-only |

## 5. Data flow

1. **Sign in.** `supabase.auth.signInWithPassword`, then `profiles.select(role, display_name)`. The role decides which view is shown.
2. **Load.** `loadAll()` loads off days, then every loader for that role. Each loader queries Supabase and writes HTML into its container with `innerHTML`.
3. **Write.** Buttons call `sb.from(table).insert/update/upsert/delete` and then reload the parts of the screen they affect.
4. **Server checks.** Triggers (`guard_entry_update`, `guard_given_update`) and RLS decide what each role may change. Every status change is logged to `entry_history`.
5. **Settings data.** Rent, small businesses, growth and off days live as JSON in `app_data` (keys `biz`, `growth`, `offdays`).

## 6. Integration points

- **Supabase REST and Auth** through `supabase-js` v2 (CDN).
- **Supabase Storage**: private bucket `proofs` for rent screenshots (`upload`, `createSignedUrl`).
- **Clipboard API**: "Copy for AI" texts, with a fallback to a file download.
- **AI chat (manual)**: the owner pastes prompts into ChatGPT or Claude and pastes the answers back. There is no direct AI API call.
- **Browser dialogs**: `prompt()`, `confirm()` and `alert()` are used 28 times for confirmations and short inputs.

## 7. How the UI rebuild relates to this

The rebuild in `ui-rebuild/` keeps this architecture as it is. It loads the original
`../config.js`, `../i18n.js` and `../app.js` read-only and replaces only the **presentation layer**:
the HTML shell, the design system CSS, and small accessibility and UX helpers.
See `component-architecture.md` for why.

## 8. Unknowns

- **Unknown:** the live database may contain migrations that are not in the repo. Only `schema*.sql` files were read.
- **Unknown:** whether `adjust_owner_10k.sql` and `import_history.sql` were run. They are one-time data scripts.
- **Assumption:** there is one worker account. `peekBtn` previews the first profile with `role = 'worker'`.
