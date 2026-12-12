-- Run in Supabase > SQL Editor (after schema_v11.sql).
-- Off days (shop closed / worker on leave): the owner marks them in the calendar; the worker can see them.
drop policy if exists "owner manages app data" on public.app_data;
create policy "owner manages app data" on public.app_data for all using (public.is_owner()) with check (public.is_owner());
drop policy if exists "signed-in read off days" on public.app_data;
create policy "signed-in read off days" on public.app_data for select using (key = 'offdays' and auth.uid() is not null);

-- 2 and 3 December 2026: worker off
insert into public.app_data (key, value)
values ('offdays', '{"days": {"2026-12-02": "Worker off", "2026-12-03": "Worker off"}}'::jsonb)
on conflict (key) do update
set value = jsonb_set(coalesce(public.app_data.value, '{}'::jsonb), '{days}',
      coalesce(public.app_data.value->'days', '{}'::jsonb) || '{"2026-12-02": "Worker off", "2026-12-03": "Worker off"}'::jsonb),
    updated_at = now();
