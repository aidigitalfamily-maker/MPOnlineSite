-- Run in Supabase > SQL Editor (after the earlier scripts).
-- Lets owners delete old records (Backup & reset). entry_history rows are removed automatically with their entry.
drop policy if exists "owner deletes entries" on public.daily_entries;
create policy "owner deletes entries" on public.daily_entries for delete using (public.is_owner());
drop policy if exists "owner deletes given" on public.given_records;
create policy "owner deletes given" on public.given_records for delete using (public.is_owner());
