-- Run in Supabase > SQL Editor (after the earlier scripts).
-- One entry per worker per date.
-- If this fails with "could not create unique index", delete the duplicate entries first, then run again.
create unique index if not exists daily_entries_one_per_day on public.daily_entries (created_by, business_date);
-- Cleanup: the expected-cash check was removed (safe to run even if the column never existed).
alter table public.daily_entries drop column if exists cash_expected;
