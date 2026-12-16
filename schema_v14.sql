-- Run in Supabase > SQL Editor (after schema_v13.sql).
-- Shop loans (money the shop lent to / borrowed from other people) are visible to the worker,
-- even when the owner logged them, and the worker can mark them "returned" / "paid back".
-- The owner still confirms. Owner's own money keeps its existing rules.
drop policy if exists "workers read shop loans" on public.given_records;
create policy "workers read shop loans" on public.given_records for select using (party = 'other' and auth.uid() is not null);

drop policy if exists "worker marks shop loan returned" on public.given_records;
create policy "worker marks shop loan returned" on public.given_records for update
  using (party = 'other' and status = 'given' and auth.uid() is not null)
  with check (party = 'other' and status = 'returned');

create or replace function public.guard_given_update() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if public.is_owner() then
    if new.status='settled' then
      new.settled_by=coalesce(auth.uid(), new.settled_by); new.settled_at=coalesce(new.settled_at,now());
    else
      new.settled_by=null; new.settled_at=null;
    end if;
    if new.status='given' then new.returned_at=null; end if;
    if new.status<>'given' and new.returned_at is null then new.returned_at=now(); end if;
    return new;
  end if;
  if old.created_by <> auth.uid() and old.party <> 'other' then raise exception 'You can only edit your own records'; end if;
  if old.status <> 'given' or new.status <> 'returned' then raise exception 'You can only mark a pending record as returned'; end if;
  if new.id<>old.id or new.created_by<>old.created_by or new.person_name<>old.person_name or new.amount<>old.amount
     or new.created_at<>old.created_at or new.note is distinct from old.note
     or new.direction<>old.direction or new.party<>old.party then
    raise exception 'Protected fields cannot be changed';
  end if;
  new.returned_at=now(); new.settled_by=null; new.settled_at=null;
  return new;
end; $$;
