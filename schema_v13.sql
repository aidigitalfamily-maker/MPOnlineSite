-- Run in Supabase > SQL Editor (after schema_v12.sql).
-- Private storage for rent payment screenshots (owners only).
insert into storage.buckets (id, name, public)
values ('proofs', 'proofs', false)
on conflict (id) do nothing;

drop policy if exists "owners read proofs" on storage.objects;
create policy "owners read proofs" on storage.objects for select using (bucket_id = 'proofs' and public.is_owner());
drop policy if exists "owners upload proofs" on storage.objects;
create policy "owners upload proofs" on storage.objects for insert with check (bucket_id = 'proofs' and public.is_owner());
drop policy if exists "owners delete proofs" on storage.objects;
create policy "owners delete proofs" on storage.objects for delete using (bucket_id = 'proofs' and public.is_owner());
