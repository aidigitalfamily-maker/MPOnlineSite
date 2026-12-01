-- Run in Supabase > SQL Editor (after the earlier scripts).
-- Money the owner adds to / removes from the shop that is NOT profit
-- (e.g. +10000 top-up, -10000 moved to another bank). Positive = added, negative = removed.
alter table public.daily_entries add column if not exists owner_adjustment numeric(14,2) not null default 0;
