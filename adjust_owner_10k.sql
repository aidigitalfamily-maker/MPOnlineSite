-- Run in Supabase > SQL Editor AFTER schema_v7.sql. Safe to run even if the older version of this file was run.
-- 27/11: the owner took 4627 from the shop (used for bijli 1127 + advocate 2000 + Indu salary 1500).
--   -> Money tab: "Owner took money" 4627 on 27/11, open (owner owes shop 4627).
--   -> Those three November expenses become "paid from owner's pocket" (owner paid them from what he took).
-- 4/12: owner put in 10000 stays 10000. Net: shop owes owner 10000 - 4627 = 5373.
begin;

do $$ begin
  if not exists (select 1 from public.given_records where note like '%owner put in 10000 on 4/12%' or note like 'Owner put in 10000 on 4/12%') then
    raise exception 'The 4/12 owner record was not found - run schema_v7.sql first';
  end if;
end $$;

alter table public.given_records disable trigger given_guard;
-- Undo the earlier split, if it was run: 4/12 record back to 10000
update public.given_records
set amount = 10000, note = 'Moved from daily entry: owner put in 10000 on 4/12'
where note like 'Owner put in 10000 on 4/12%';
alter table public.given_records enable trigger given_guard;

alter table public.daily_entries disable trigger daily_entry_guard;
alter table public.daily_entries disable trigger daily_entry_history;
update public.daily_entries set owner_adjustment = 0 where business_date = '2026-12-01' and owner_adjustment = 4627;
alter table public.daily_entries enable trigger daily_entry_guard;
alter table public.daily_entries enable trigger daily_entry_history;

-- Owner took 4627 on 27/11 (counts in the 27/11 closing)
insert into public.given_records (created_by, created_at, person_name, amount, note, status, direction, party)
select id, '2026-11-27 12:00+05:30', 'Owner', 4627,
       'Owner took 4627 on 27/11 for bijli 1127, advocate 2000, Indu salary 1500 - set off against the 4/12 10000', 'given', 'given', 'owner'
from auth.users where email = 'jayantgupta1999@gmail.com'
and not exists (select 1 from public.given_records where note like 'Owner took 4627 on 27/11%');

-- Those expenses were paid from the owner's money
update public.expenses set paid_from = 'owner'
where note in ('Bijli bill (27/11) - imported', 'Advocate (27/11) - imported', 'Indu salary advance (27/11) - imported');

commit;

-- Check
select (created_at at time zone 'Asia/Kolkata')::date as day, direction, amount, status, note
from public.given_records where party = 'owner' order by created_at;
select note, amount, paid_from from public.expenses where note like '%(27/11)%';
