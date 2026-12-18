# API documentation

The app has **no custom HTTP API**. It talks straight to Supabase through `supabase-js` v2:
PostgREST for the tables, Auth, Storage and one RPC function. This was checked against the `schema*.sql`
files and every `sb.*` call in `app.js`.

## 1. Authentication

| Call | Used for |
|---|---|
| `sb.auth.getSession()` | Restore the session on load |
| `sb.auth.signInWithPassword({email, password})` | Sign in |
| `sb.auth.onAuthStateChange(cb)` | Re-enter the app after sign-in, or show the login after sign-out |
| `sb.auth.signOut()` | Sign out |

- Users are created by hand in the Supabase dashboard (README §1.6). Public sign-ups should be off.
- **Role** comes from `public.profiles.role` (`owner` or `worker`). Server checks use `public.is_owner()` (security definer).
- The browser only holds the public anon key (`config.js`). RLS protects the data.

## 2. Tables

### `profiles`
`id uuid (auth.users)`, `display_name`, `role ('owner'|'worker')`, `created_at`
RLS: everyone reads their own row; the owner reads and manages all rows.

### `daily_entries`
`id`, `business_date`, `created_by`, `created_at`, `updated_at`, `sbi`, `mp_online`, `fino`, `cash`,
`total_balance`, `sbi_tx`, `mp_tx`, `fino_tx`, `remarks`, `status ('submitted'|'correction_required'|'approved')`,
`correction_note`, `approved_by`, `approved_at`, `profit_taken` (v2), `owner_adjustment` (v6), `ai_result jsonb`, `missed_requests` (v10).
Unique: `(created_by, business_date)` (v5). Error `23505` is shown as "already submitted".

| Who | Insert | Select | Update | Delete |
|---|---|---|---|---|
| Worker | own, `status='submitted'` | own | own rows only when `correction_required` → `submitted` (trigger clears `correction_note`) | – |
| Owner | – | all | all (trigger sets `approved_by` and `approved_at` when approving) | all |

Trigger `log_entry_history` writes each status change to `entry_history`.

### `entry_history`
`entry_id`, `changed_by`, `changed_at`, `old_status`, `new_status`, `change_note`. Owner reads all; a worker reads history for their own entries.

### `given_records` (Money tab)
`person_name`, `amount > 0`, `note`, `status ('given'|'returned'|'settled')`, `returned_at`, `return_note`
(`'day:YYYY-MM-DD'` records the real day the money came back), `settled_by`, `settled_at`, `direction ('given'|'taken')`, `party ('owner'|'other')`.
- Worker: inserts own rows with `status='given'`; reads own rows, `party='other'` (v14) and `party='owner'` (v8); can only change `given` → `returned`. The trigger protects all other fields.
- Owner: everything. Owner-party records count as owner money and are not loans.

### `expenses` (v3)
`expense_date`, `amount > 0`, `category`, `paid_from ('shop'|'owner')`, `note`, `created_by`. Owner only.

### `monthly_plan` (v10)
`month 'YYYY-MM' PK`, `plan`, `updated_at`. Everyone signed in reads; the owner writes (upsert on `month`).

### `monthly_summary` (v9)
`month PK`, `gross_profit`, `expenses`, `expenses_from_shop`, `expenses_from_owner`, `net_profit`, `day_profit_sum`,
`profit_taken`, `days_logged`, `last_date`, `carry_open`, `saved_at`. Written by Backup & reset before old rows are deleted.

### `app_data` (v11, v12)
`key PK`, `value jsonb`. Keys used by `app.js`:
- `biz`: `{list, months, rents, paid, v}` for small businesses and rent
- `growth`: goal, resources, assets, ideas, checks and plan
- `offdays`: `{days: {'YYYY-MM-DD': reason}}` (workers may read this key only)

## 3. RPC and Storage

| Call | Details |
|---|---|
| `sb.rpc('shop_expense_days')` | Returns `(expense_date, amount)` totals of shop-paid expenses, so the worker's day profit can include them without seeing the expenses (v15) |
| `sb.storage.from('proofs').upload(path, blob, {contentType})` | Rent payment screenshot (owner only) |
| `sb.storage.from('proofs').createSignedUrl(path, 600)` | 10-minute view link |

## 4. Request patterns used by the UI

| Screen | Requests |
|---|---|
| Worker Today | `daily_entries` today's row; the latest row before the entry date (start of day); all `given_records` (money in or out today) |
| Submit entry | duplicate check, then `insert` or `update` |
| Owner Review | the last 60 `daily_entries`; `given_records`; `expenses` for that date; `update` for status, `ai_result` and `profit_taken` |
| Dashboard / Float | full `daily_entries`, `given_records`, `expenses`, `monthly_summary` |
| Backup | all tables plus `entry_history` and `profiles`; `monthly_summary.upsert`; ranged `delete`s |

## 5. How the rebuilt UI uses the API

The rebuilt UI **does not add or change any request**. It runs the original `app.js`, so every call above
is the same, uses the same Supabase project (`../config.js`) and follows the same RLS rules. There is no
separate service layer to keep in sync and no copied credentials. The only network change is that the page
lives at `/ui-rebuild/`, so its service worker scope is `/ui-rebuild/`.
