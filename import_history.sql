-- One-time import of the old Google Sheet history (29 Oct – 28 Nov 2026).
-- Run in Supabase > SQL Editor AFTER all schema*.sql files (including schema_v6.sql).
-- Safe to run twice: existing dates / records are skipped.
-- Notes:
--  * One entry per date (the last row of that date). Test rows from 29/10 are skipped.
--  * Total = SBI + MP Online + Fino + Cash (17/11 and 28/11 differ from the sheet's own total).
--  * Long SBI / MP Online pastes are not imported; the Fino shorthand is kept in "Fino history".
--  * Owner money moves are logged on the day BEFORE they show up (they happen after that day's closing):
--    21/11: +10000 added (shows on 23/11), 26/11: -10000 moved to new bank (shows on 27/11). Not profit - please check.
--  * 28/11: "700 caish lena hai akash kushwaha" is added as Money given out (not returned).
--  * November expenses from the notes are added as expenses paid from shop money.
begin;

do $$ begin
  if not exists (select 1 from auth.users where email = 'ag624376@gmail.com') then
    raise exception 'Worker user ag624376@gmail.com not found - create it first in Authentication > Users';
  end if;
  if not exists (select 1 from auth.users where email = 'jayantgupta1999@gmail.com') then
    raise exception 'Owner user jayantgupta1999@gmail.com not found';
  end if;
end $$;

-- The history trigger needs a signed-in user, so switch it off for the import only.
alter table public.daily_entries disable trigger daily_entry_history;

with w as (select id from auth.users where email = 'ag624376@gmail.com'),
v(d, t, sbi, mp, fino, cash, adj, remarks, fino_tx) as (values
  ('2026-10-29','19:44:48', 1495,  42,   19, 8050,      0, null::text, null::text),
  ('2026-10-30','19:45:42',  211, 655,   21, 9260,      0, null, null),
  ('2026-10-31','20:52:12', 1505, 577,  522, 7710,      0, null, null),
  ('2026-11-02','22:37:49', 3799, 517, 3033, 3050,      0, null, null),
  ('2026-11-03','20:25:10', 2564, 517,   37, 7750,      0, null, null),
  ('2026-11-04','20:07:45', 6455, 517, 3044, 1200,      0, null, '3000'),
  ('2026-11-05','20:35:29', 3746, 723, 4045, 3400,      0, null, '1000+'),
  ('2026-11-06','20:12:53', 5142, 723,   54, 6440,      0, null, '7000+1500+1000+15000 -15000'),
  ('2026-11-07','20:04:29', 4153, 723,    5, 7870,      0, null, '2000+ 150+ 1000+ -3200'),
  ('2026-11-11','20:30:24', 1142, 448, 1510, 6920,      0, '255', '10000+ 500+ -9000'),
  ('2026-11-12','20:11:19', 2108, 448, 1507, 6180,      0, null, '1000+ 500+ -1500'),
  ('2026-11-13','19:50:09', 4460, 448, 1507, 3980,      0, null, null),
  ('2026-11-14','20:22:20', 4380, 448, 2667, 3140,      0, '50', '5000+1500+1000++800+500+500+1450 -9600'),
  ('2026-11-16','20:10:22', 4326, 318, 1573, 4350,      0, null, '1500+1500+1500+1800- 7400'),
  ('2026-11-17','20:14:30', 3936, 283, 2971, 3400,      0, '250', '900+ 500+ 1000+500+ -1500'),
  ('2026-11-18','20:14:32', 3559, 238, 2371, 4840,      0, null, '2000+300+800 -3700'),
  ('2026-11-19','19:02:51', 4121, 238, 4025, 2555,      0, '800 INDU SALRY ADVANCE', '150+1500'),
  ('2026-11-20','20:14:12', 8489, 238,   35, 1750,      0, null, '4500+2000+1500+1000+-13000'),
  ('2026-11-21','20:17:40', 7676, 238,  118, 2500,  10000, 'Imported: +10000 added by owner after this closing (balance jumps on 23/11) - not profit, please check', '100+5000+1000+500+3000+-5000-1400-118'),
  ('2026-11-23','19:54:49',16386, 238,   63, 4200,      0, null, '2000+150+800 -2100-900'),
  ('2026-11-24','19:43:12',11338, 238, 4722, 4800,      0, null, '200+3000+1450'),
  ('2026-11-25','20:16:36',15411, 238,   16, 1000,      0, null, '2000+-4700-2000'),
  ('2026-11-26','20:16:05',16446, 238,   16, 1140, -10000, 'Imported: -10000 moved to new bank after this closing (see 27/11 note) - not profit, please check', null),
  ('2026-11-27','21:16:25', 5201, 238,   16, 1100,      0, '10000 hold  balance 6446 --0> trasfar to new bank balance 5201........................1127  bijly bil    advocate 2000 advance salry indu 1500', null),
  ('2026-11-28','20:04:44', 3831, 238,   16, 1870,      0, '700 caish lena hai akash kushwaha', null)
)
insert into public.daily_entries
  (business_date, created_by, created_at, updated_at, sbi, mp_online, fino, cash, total_balance,
   owner_adjustment, profit_taken, remarks, fino_tx, status, approved_at)
select d::date, (select id from w), (d||' '||t||'+05:30')::timestamptz, (d||' '||t||'+05:30')::timestamptz,
       sbi, mp, fino, cash, sbi+mp+fino+cash, adj, 0, remarks, fino_tx, 'approved', (d||' '||t||'+05:30')::timestamptz
from v
on conflict (created_by, business_date) do nothing;

alter table public.daily_entries enable trigger daily_entry_history;

-- Money given out on 28/11 (still to be returned)
insert into public.given_records (created_by, created_at, person_name, amount, note, status)
select (select id from auth.users where email = 'ag624376@gmail.com'), '2026-11-28 20:04:44+05:30', 'Akash Kushwaha', 700,
       'Imported from sheet note: 700 caish lena hai', 'given'
where not exists (select 1 from public.given_records where person_name = 'Akash Kushwaha' and amount = 700 and created_at = '2026-11-28 20:04:44+05:30');

-- November expenses mentioned in the notes (paid from shop money)
insert into public.expenses (expense_date, amount, category, paid_from, note, created_by, created_at)
select '2026-11-01', x.amount, x.category, 'shop', x.note,
       (select id from auth.users where email = 'jayantgupta1999@gmail.com'), x.at::timestamptz
from (values
  (800,  'Salary',      'Indu salary advance (19/11) - imported', '2026-11-19 19:02:51+05:30'),
  (1127, 'Electricity', 'Bijli bill (27/11) - imported',          '2026-11-27 21:16:25+05:30'),
  (2000, 'Other',       'Advocate (27/11) - imported',            '2026-11-27 21:16:25+05:30'),
  (1500, 'Salary',      'Indu salary advance (27/11) - imported', '2026-11-27 21:16:25+05:30')
) as x(amount, category, note, at)
where not exists (select 1 from public.expenses e where e.note = x.note);

commit;
