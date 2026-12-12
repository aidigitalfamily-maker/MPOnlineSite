-- Run in Supabase > SQL Editor (after schema_v7.sql).
-- Lets the worker see owner money records (owner put in / took back), so the worker's
-- "Money in / out today" line can explain a jump in today's balances.
drop policy if exists "workers read owner money" on public.given_records;
create policy "workers read owner money" on public.given_records for select using (party = 'owner');
