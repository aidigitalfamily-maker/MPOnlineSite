-- Run in Supabase > SQL Editor (after schema_v8.sql).
-- Permanent monthly summaries. "Backup & reset" saves one row per month here BEFORE deleting
-- old daily data, so the Dashboard's "By month" view keeps every month.
create table if not exists public.monthly_summary (
  month text primary key check (month ~ '^\d{4}-\d{2}$'),
  gross_profit numeric(14,2) not null default 0,
  expenses numeric(14,2) not null default 0,
  expenses_from_shop numeric(14,2) not null default 0,
  expenses_from_owner numeric(14,2) not null default 0,
  net_profit numeric(14,2) not null default 0,
  day_profit_sum numeric(14,2) not null default 0,
  profit_taken numeric(14,2) not null default 0,
  days_logged int not null default 0,
  last_date date,          -- last daily entry of this month that was deleted
  carry_open numeric(14,2), -- start-of-day balance for the next day (last closing − profit taken ± owner money)
  saved_at timestamptz not null default now()
);
alter table public.monthly_summary enable row level security;
drop policy if exists "signed-in read monthly summary" on public.monthly_summary;
create policy "signed-in read monthly summary" on public.monthly_summary for select using (auth.uid() is not null);
drop policy if exists "owner writes monthly summary" on public.monthly_summary;
create policy "owner writes monthly summary" on public.monthly_summary for all using (public.is_owner()) with check (public.is_owner());
grant select, insert, update, delete on public.monthly_summary to authenticated;
