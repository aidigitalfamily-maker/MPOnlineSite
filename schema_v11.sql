-- Run in Supabase > SQL Editor (after schema_v10.sql).
-- Owner-only storage for the Growth tab (goal, resources, places, ideas, saved AI growth checks).
create table if not exists public.app_data (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_data enable row level security;
drop policy if exists "owner manages app data" on public.app_data;
create policy "owner manages app data" on public.app_data for all using (public.is_owner()) with check (public.is_owner());
grant select, insert, update, delete on public.app_data to authenticated;
