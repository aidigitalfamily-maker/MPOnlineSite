# Daily Shop Ledger (free-tier deployment)

A mobile-friendly daily balance and approval website based on the sheet screenshots. It captures SBI, MP Online, Fino and Cash balances, calculates the total, stores transaction notes, and supports owner review / correction / approval.

## Free deployment stack
- GitHub Pages: static website hosting (free).
- Supabase Free: authentication and database (free within current plan limits).
- No custom domain required; use the free `*.github.io` address.

Free tiers have quotas and can change. Supabase Free projects may pause after inactivity; check the current plan terms before relying on it for business-critical records. Keep periodic exports/backups of your data.

## 1. Create Supabase project
1. Create a free project at https://supabase.com/.
2. In **SQL Editor**, paste and run all of `schema.sql`.
3. In **Project Settings → API**, copy the Project URL and `anon` / publishable key.
4. Put those values in `config.js` as `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
5. In **Authentication → Providers → Email**, keep email/password enabled. Turn off public sign-ups after creating the accounts you need.
6. Create your owner and worker users in **Authentication → Users → Add user**.
7. In **Table Editor → profiles**, add one row for each user. Set `id` to the matching Auth user UUID, `display_name` to their name, and `role` to `owner` for you or `worker` for staff. Do not share the owner login.

The anon key is intended to be public in a browser app; database access is restricted by Row Level Security. Never put a Supabase `service_role` key in this website.

### Database scripts (run in this order in Supabase > SQL Editor)
1. `schema.sql` – base tables, roles, approval flow
2. `schema_given.sql` – money given out (given → returned → all done)
3. `schema_v2.sql` – profit taken field
4. `schema_v3.sql` – owner expenses (monthly)
5. `schema_v4.sql` – owner delete (per record and backup & reset)
6. `schema_v5.sql` – one entry per worker per date
7. `schema_v6.sql` – owner money added/removed (not profit)
8. `schema_v7.sql` – Money tab: given / taken, owner / non-owner (moves old owner money records into it)
9. `schema_v8.sql` – worker can see owner money records (Money in / out today)
10. `schema_v9.sql` – permanent monthly summaries kept by Backup & reset
11. `schema_v10.sql` – daily AI result, missed customer requests, month plan
12. `schema_v11.sql` – Growth tab storage (goal, places, ideas, AI growth checks)
13. `schema_v12.sql` – off days (marked by owner in the calendar, visible to worker); marks 2-3 Dec 2026
14. `schema_v13.sql` – private storage for rent payment screenshots
15. `schema_v14.sql` – worker sees all shop loans (also ones the owner logged) and can mark them returned
16. `schema_v15.sql` – worker's day profit includes shop-money expenses (daily totals only; he still can't see expenses)
15. `import_history.sql` – one-time import of the old Google Sheet data (29 Oct – 28 Nov 2026)

## 2. Deploy free on GitHub Pages
1. Create a GitHub repository, e.g. `daily-shop-ledger`.
2. Upload `index.html`, `app.js`, and `config.js` (do not upload secrets other than the public anon key; it is designed to be public). Keep `schema.sql` and this README for your records.
3. In the repository, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish. Your URL will look like `https://YOUR-USERNAME.github.io/daily-shop-ledger/`.

## 3. How it works
- Worker signs in, enters account balances and optional transaction details, then submits.
- Owner sees submitted entries and can approve (locks the entry) or request correction with a remark.
- Worker sees the remark and can edit/resubmit the same entry.
- Owner can reopen an approved entry for correction.
- `entry_history` records status transitions.

## Important notes before live use
- The UI is a starter implementation, not an audited accounting product. Test it with sample data and compare totals against your current sheet before relying on it.
- The total is the sum of SBI + MP Online + Fino + Cash. Confirm this matches your accounting method.
- The screenshots show transaction text/details but do not fully establish the exact meaning of every transaction field. The website stores transaction details as notes rather than attempting to parse individual transfers.
- Test worker and owner accounts separately. Verify that workers cannot see another worker's entries and cannot edit approved entries.
- Keep a regular CSV export from Supabase as a backup. Free plans do not mean unlimited storage or guaranteed uptime.
- The website requires internet access to sign in and save; offline entry/sync is not included in this first version.
