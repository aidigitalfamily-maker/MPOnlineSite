-- Run this entire script in Supabase > SQL Editor (after schema_v6.sql).
-- Money tab: money can be GIVEN by the shop (to be returned) or TAKEN by the shop (to be paid back),
-- and the other side is the OWNER or a NON-OWNER. A record counts in that day's closing balances.
-- Also moves the old "owner added / removed money" values from daily entries into the Money tab.
begin;

alter table public.given_records add column if not exists direction text not null default 'given';
alter table public.given_records add column if not exists party text not null default 'other';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'given_records_direction_chk') then
    alter table public.given_records add constraint given_records_direction_chk check (direction in ('given','taken'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'given_records_party_chk') then
    alter table public.given_records add constraint given_records_party_chk check (party in ('owner','other'));
  end if;
end $$;

-- Same rules as before; workers also cannot change direction / party after saving.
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
  if old.created_by <> auth.uid() then raise exception 'You can only edit your own records'; end if;
  if old.status <> 'given' or new.status <> 'returned' then raise exception 'You can only mark a pending record as returned'; end if;
  if new.id<>old.id or new.created_by<>old.created_by or new.person_name<>old.person_name or new.amount<>old.amount
     or new.created_at<>old.created_at or new.note is distinct from old.note
     or new.direction<>old.direction or new.party<>old.party then
    raise exception 'Protected fields cannot be changed';
  end if;
  new.returned_at=now(); new.settled_by=null; new.settled_at=null;
  return new;
end; $$;

-- Move owner money from daily entries into the Money tab (dated on the first closing that includes it).
-- +10000 after 21/11 closing (in 23/11 balances), moved back out after 26/11 closing (27/11) -> one settled record.
-- +10000 added 4/12 (in 4/12 balances, was logged on 1/12) -> open: shop owes owner 10000.
insert into public.given_records (created_by, created_at, person_name, amount, note, status, returned_at, settled_at, direction, party)
select o.id, x.c::timestamptz, 'Owner', 10000, x.note, x.st, x.r::timestamptz, x.s::timestamptz, 'taken', 'owner'
from (select id from auth.users where email = 'jayantgupta1999@gmail.com') o,
(values
  ('2026-11-23 12:00+05:30', 'Moved from daily entry: owner put in 10000 after 21/11 closing; taken back to new bank after 26/11 closing', 'settled', '2026-11-27 12:00+05:30', '2026-11-27 12:00+05:30'),
  ('2026-12-04 12:00+05:30', 'Moved from daily entry: owner put in 10000 on 4/12', 'given', null, null)
) as x(c, note, st, r, s)
where not exists (select 1 from public.given_records g where g.note = x.note);

alter table public.daily_entries disable trigger daily_entry_guard;
alter table public.daily_entries disable trigger daily_entry_history;
update public.daily_entries set owner_adjustment = 0
where (business_date, owner_adjustment) in (('2026-11-21'::date, 10000), ('2026-11-26'::date, -10000), ('2026-12-01'::date, 10000));
alter table public.daily_entries enable trigger daily_entry_guard;
alter table public.daily_entries enable trigger daily_entry_history;

commit;

-- Check: should return no rows. If it does, those owner moves were not moved - tell Claude.
select business_date, owner_adjustment from public.daily_entries where owner_adjustment <> 0;
