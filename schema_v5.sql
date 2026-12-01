-- Run in Supabase > SQL Editor (after the earlier scripts).
-- 1) Expected cash (as per register) for the daily cash check.
alter table public.daily_entries add column if not exists cash_expected numeric(14,2);
-- 2) One entry per worker per date.
--    If this fails with "could not create unique index", delete the duplicate entries first, then run again.
create unique index if not exists daily_entries_one_per_day on public.daily_entries (created_by, business_date);
