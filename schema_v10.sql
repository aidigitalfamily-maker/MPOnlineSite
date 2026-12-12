-- Run in Supabase > SQL Editor (after schema_v9.sql).
-- 1. Daily AI result (the LEDGER line from Copy for AI) saved on each daily entry.
-- 2. "Customer asked, we didn't have it" - missed requests noted by the worker.
-- 3. Month plan - the 3 actions from the monthly Business review.
alter table public.daily_entries add column if not exists ai_result jsonb;
alter table public.daily_entries add column if not exists missed_requests text;

create table if not exists public.monthly_plan (
  month text primary key check (month ~ '^\d{4}-\d{2}$'),
  plan text not null,
  updated_at timestamptz not null default now()
);
alter table public.monthly_plan enable row level security;
drop policy if exists "signed-in read monthly plan" on public.monthly_plan;
create policy "signed-in read monthly plan" on public.monthly_plan for select using (auth.uid() is not null);
drop policy if exists "owner writes monthly plan" on public.monthly_plan;
create policy "owner writes monthly plan" on public.monthly_plan for all using (public.is_owner()) with check (public.is_owner());
grant select, insert, update, delete on public.monthly_plan to authenticated;
