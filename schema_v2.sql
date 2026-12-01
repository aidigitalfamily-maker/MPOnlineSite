-- Run in Supabase > SQL Editor (after schema.sql and schema_given.sql).
-- Adds "profit taken from shop" to each daily entry.
alter table public.daily_entries
  add column if not exists profit_taken numeric(14,2) not null default 0 check (profit_taken >= 0);
