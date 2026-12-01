-- Run this entire script in Supabase > SQL Editor (after schema.sql).
-- Adds "money given out" tracking: given -> returned (worker) -> settled (owner).
create table if not exists public.given_records (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  person_name text not null check (length(trim(person_name)) > 0),
  amount numeric(14,2) not null check (amount > 0),
  note text,
  status text not null default 'given' check (status in ('given','returned','settled')),
  returned_at timestamptz,
  return_note text,
  settled_by uuid references auth.users(id),
  settled_at timestamptz
);

create or replace function public.guard_given_update() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if public.is_owner() then
    if new.status='settled' then
      new.settled_by=auth.uid(); new.settled_at=coalesce(new.settled_at,now());
    else
      new.settled_by=null; new.settled_at=null;
    end if;
    if new.status='given' then new.returned_at=null; end if;
    return new;
  end if;
  if old.created_by <> auth.uid() then raise exception 'You can only edit your own records'; end if;
  if old.status <> 'given' or new.status <> 'returned' then raise exception 'You can only mark a pending record as returned'; end if;
  if new.id<>old.id or new.created_by<>old.created_by or new.person_name<>old.person_name or new.amount<>old.amount or new.created_at<>old.created_at or new.note is distinct from old.note then
    raise exception 'Protected fields cannot be changed';
  end if;
  new.returned_at=now(); new.settled_by=null; new.settled_at=null;
  return new;
end; $$;
drop trigger if exists given_guard on public.given_records;
create trigger given_guard before update on public.given_records for each row execute function public.guard_given_update();

alter table public.given_records enable row level security;
drop policy if exists "workers create own given" on public.given_records;
create policy "workers create own given" on public.given_records for insert with check (created_by=auth.uid() and status='given' and returned_at is null and settled_by is null);
drop policy if exists "read own given or owner" on public.given_records;
create policy "read own given or owner" on public.given_records for select using (created_by=auth.uid() or public.is_owner());
drop policy if exists "owner or worker return given" on public.given_records;
create policy "owner or worker return given" on public.given_records for update using (public.is_owner() or (created_by=auth.uid() and status='given')) with check (public.is_owner() or (created_by=auth.uid() and status='returned'));
