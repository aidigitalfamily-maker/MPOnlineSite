-- Run in Supabase > SQL Editor AFTER schema_v7.sql.
-- Of the 10000 the owner put in on 4/12, 4627 covers the 27/11 shop expenses
-- (bijli 1127 + advocate 2000 + Indu salary 1500) and stays in the shop for good (not profit, not to be returned).
-- The shop has to return only 5373 to the owner.
begin;

do $$ begin
  if not exists (select 1 from public.given_records where note = 'Moved from daily entry: owner put in 10000 on 4/12') then
    raise exception 'The 4/12 owner record was not found - run schema_v7.sql first';
  end if;
end $$;

-- 1. Money tab: shop owes owner 5373 (not 10000)
alter table public.given_records disable trigger given_guard;
update public.given_records
set amount = 5373,
    note = 'Owner put in 10000 on 4/12. 4627 kept by shop to cover 27/11 expenses (bijli 1127, advocate 2000, Indu 1500); shop returns 5373'
where note = 'Moved from daily entry: owner put in 10000 on 4/12';
alter table public.given_records enable trigger given_guard;

-- 2. The kept 4627: owner added after the 1/12 closing (shows in 4/12 balances), not profit, not returned
alter table public.daily_entries disable trigger daily_entry_guard;
alter table public.daily_entries disable trigger daily_entry_history;
update public.daily_entries set owner_adjustment = 4627 where business_date = '2026-12-01';
alter table public.daily_entries enable trigger daily_entry_guard;
alter table public.daily_entries enable trigger daily_entry_history;

commit;

-- Check
select (created_at at time zone 'Asia/Kolkata')::date as day, amount, status, note
from public.given_records where party = 'owner' order by created_at;
select business_date, owner_adjustment from public.daily_entries where owner_adjustment <> 0;
