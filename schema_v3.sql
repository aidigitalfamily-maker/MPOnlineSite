-- Run in Supabase > SQL Editor (after the earlier scripts).
-- Owner-only expenses.
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  expense_date date not null default current_date,
  amount numeric(14,2) not null check (amount > 0),
  category text not null default 'Other',
  paid_from text not null default 'shop' check (paid_from in ('shop','owner')),
  note text,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.expenses enable row level security;
drop policy if exists "owner manages expenses" on public.expenses;
create policy "owner manages expenses" on public.expenses for all using (public.is_owner()) with check (public.is_owner());
