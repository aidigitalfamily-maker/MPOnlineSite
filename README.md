# Family Business – Daily Shop Ledger

A mobile-friendly web app for the shop's daily accounts. The worker enters each day's SBI, MP Online, Fino and Cash balances and pastes the transaction histories. The owner reviews and approves the entries and follows profit, the ₹10,000 float, owner money, loans, expenses, rent, small businesses and a growth plan.

**Live app (original design):** https://aidigitalfamily-maker.github.io/MPOnlineSite/
**New design (backup / preview):** https://aidigitalfamily-maker.github.io/MPOnlineSite/ui-rebuild/

## Free deployment stack
- **GitHub Pages:** static website hosting (free).
- **Supabase Free:** sign-in and database (free within current plan limits).
- No custom domain is needed; the app uses the free `*.github.io` address.
- No build step: plain HTML, CSS and JavaScript.

Free tiers have quotas and their terms can change. Supabase Free projects may pause after a period of inactivity, so check the current plan terms before relying on it for business-critical records, and keep regular backups (Settings → Backup & reset in the app).

## Design (UI)
The live app uses the **original design** (`index.html`). A **new design** in the style of [shadcn-admin](https://github.com/satnaing/shadcn-admin) (MIT) is kept as a backup at `/ui-rebuild/`. It was live from 18 Dec 2026 and moved back to backup the same evening. The new design has:
- slate colours, the Inter font, white cards with thin borders, and shadcn-style buttons, inputs, tabs, badges, tables and dialog
- **owner:** a sidebar on computers and a bottom menu on phones; **worker:** three tabs (Today's entry, My entries, Money)
- English / Hindi switch (Hindi uses the Hind font), kept from before
- accessibility: keyboard use on every screen, screen-reader labels and announcements, the rent pop-up closes with Esc, visible focus, large tap targets on phones

Both designs run the same `app.js` and use the same data and logins; only the look differs. Design details, documentation and tests are in [`ui-rebuild/`](ui-rebuild/README.md).

**To make the new design live again:** copy `ui-rebuild/index.html` to the root `index.html`, then change its paths: `src/` → `ui-rebuild/src/`, and `../config.js`, `../i18n.js`, `../app.js` and `../icon…` → without `../`. You can also just ask Claude to switch it.

## Project structure
| File / folder | What it is |
|---|---|
| `index.html` | The live app page (original design) |
| `classic.html` | An exact copy of the original page (kept so old links keep working) |
| `app.js` | All app logic: sign-in, entries, approvals, profit, money tab, rent, growth, backup |
| `i18n.js` | English → Hindi translations |
| `config.js` | Supabase URL and public key, plus shop rules (float, rates, required monthly costs, shop profile for AI prompts) |
| `sw.js`, `manifest.webmanifest`, icons | Let the site be installed as a phone app |
| `schema*.sql` | Database setup and updates (see below) |
| `ui-rebuild/` | New design (backup) at `/ui-rebuild/`: its page, design system (CSS), accessibility helpers, fonts, docs and automated tests |

## 1. Create the Supabase project
1. Create a free project at https://supabase.com/.
2. In **SQL Editor**, paste and run all of `schema.sql`.
3. In **Project Settings → API**, copy the Project URL and the `anon` / publishable key.
4. Put those values in `config.js` as `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
5. In **Authentication → Providers → Email**, keep email/password enabled. Turn off public sign-ups after creating the accounts you need.
6. Create the owner and worker users in **Authentication → Users → Add user**.
7. In **Table Editor → profiles**, add one row per user. Set `id` to the matching Auth user UUID, `display_name` to their name, and `role` to `owner` for you or `worker` for staff. Do not share the owner login.

The anon key is meant to be public in a browser app; Row Level Security restricts database access. Never put a Supabase `service_role` key in this website.

### Database scripts (run in this order in Supabase → SQL Editor)
1. `schema.sql` – base tables, roles, approval flow
2. `schema_given.sql` – money given out (given → returned → all done)
3. `schema_v2.sql` – profit taken field
4. `schema_v3.sql` – owner expenses (monthly)
5. `schema_v4.sql` – owner delete (per record, and backup & reset)
6. `schema_v5.sql` – one entry per worker per date
7. `schema_v6.sql` – owner money added/removed (not profit)
8. `schema_v7.sql` – Money tab: given / taken, owner / non-owner (moves old owner-money records into it)
9. `schema_v8.sql` – worker can see owner-money records (Money in / out today)
10. `schema_v9.sql` – permanent monthly summaries kept by Backup & reset
11. `schema_v10.sql` – daily AI result, missed customer requests, month plan
12. `schema_v11.sql` – Growth tab storage (goal, places, ideas, AI growth checks)
13. `schema_v12.sql` – off days (marked by the owner in the calendar, visible to the worker); marks 2–3 Dec 2026
14. `schema_v13.sql` – private storage for rent payment screenshots
15. `schema_v14.sql` – worker sees all shop loans (including ones the owner logged) and can mark them returned
16. `schema_v15.sql` – worker's day profit includes shop-money expenses (daily totals only; the worker still can't see expenses)
17. `import_history.sql` – one-time import of the old Google Sheet data (29 Oct – 28 Nov 2026)

## 2. Deploy free on GitHub Pages
1. Upload the whole repository to GitHub. The `ui-rebuild/` folder is needed only for the new-design backup. Never commit any secret apart from the public anon key, which is designed to be public.
2. In the repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. Wait for GitHub Pages to publish. The URL looks like `https://YOUR-USERNAME.github.io/REPOSITORY/`.
5. After an update, phones may need one refresh (or closing and reopening the installed app) to show the new version.

## 3. How it works
**Worker**
- Signs in and enters the day's closing balances. The total and the change since the start of the day update live.
- Pastes the SBI, MP Online and Fino transaction histories and submits for approval.
- Sees a month calendar (approved / pending / correction / missed / off days). When the owner sends an entry back, the worker edits and resubmits it.
- Logs money lent or borrowed and marks it returned ("Today" or the previous working day). Sees open loans and a monthly target card.

**Owner**
- **Today:** what needs attention (approvals, returned money to confirm, rent due, tasks), plus key numbers across all businesses.
- **Business:** calendar with off days, a review of each entry (comparison, profit estimate, pasted history, AI check, profit taken), approve / request correction / reopen, a dashboard, Money in / out, expenses, the ₹10k float, and small businesses.
- **Rent:** rentals, monthly payments, and payment screenshots.
- **Grow:** big goal, ideas with votes and tasks, and a 3-year plan.
- **Settings:** language, worker-screen preview, sign out, backup download and deletion of old data.
- `entry_history` records every status change.

## 4. Development and tests
The automated tests run the real `app.js` with the new design (`/ui-rebuild/`) against sample data in Chrome. They never touch the live database. They also check that the live `index.html` is still the original.
```bash
cd ui-rebuild
npm install          # test tools only (Playwright, axe-core)
npm run serve        # original: http://localhost:8080/   new design: http://localhost:8080/ui-rebuild/
npm test             # contract check + browser checks + accessibility scan
```
Last result (18 Dec 2026): every element `app.js` needs is present on the page, 106 of 106 browser checks passed at phone, tablet and desktop sizes, and the accessibility scan (WCAG 2.1 AA) found no problems. See `ui-rebuild/README.md` for the full report and `ui-rebuild/docs/` for the architecture, screen, API and component documentation.

## Changelog
- **18 Dec 2026 (evening):** Original design made live again at the main address. The new design is kept as a backup at `/ui-rebuild/`.
- **18 Dec 2026:** New design (shadcn-admin style) built and made live at the main address. The old page was kept as `classic.html`. Documentation and automated tests added in `ui-rebuild/`. `app.js` unchanged.
- **Earlier:** see the git history (Money tab, rent, growth, 3-year plan, AI checks, backup & reset, off days, and more).

## Important notes for live use
- This is not an audited accounting product. Compare its totals with your own records, especially after changes.
- The total is SBI + MP Online + Fino + Cash. Profit figures are estimates calculated from the daily balances (see Dashboard → "How it is calculated").
- Transaction histories are stored as pasted text; they are not parsed into individual transfers.
- Test the worker and owner accounts separately. Check that the worker cannot see other workers' entries or edit approved entries.
- Download a backup regularly (Settings → Backup & reset). Free plans do not offer unlimited storage or guaranteed uptime.
- The app needs internet access to sign in and save; offline entry and sync are not included.
