-- Run in Supabase > SQL Editor (after schema_v14.sql).
-- Worker's "My month" (target, best day) needs day profit including shop-money expenses,
-- WITHOUT seeing the expenses. This returns only the total per day (no category, no note,
-- nothing paid from the owner's pocket). The expenses table itself stays owner-only.
create or replace function public.shop_expense_days()
returns table(expense_date date, amount numeric)
language sql security definer stable set search_path = public as $$
  select e.expense_date, sum(e.amount) from public.expenses e
  where e.paid_from = 'shop' and auth.uid() is not null
  group by e.expense_date
$$;
revoke all on function public.shop_expense_days() from public;
grant execute on function public.shop_expense_days() to authenticated;
