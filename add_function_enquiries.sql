-- Run this migration if the original EventSphere schema was already installed.
create table if not exists public.function_enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  function_type text not null,
  event_date date not null,
  alternate_date date,
  city text not null,
  venue_status text not null,
  venue_budget_range text check (venue_budget_range is null or venue_budget_range in ('25000-50000','50000-100000','above-100000')),
  guest_count integer not null check (guest_count > 0),
  budget numeric(12,2) check (budget is null or budget >= 0),
  services text[] not null check (cardinality(services) > 0),
  customer_name text not null,
  email text not null,
  phone text not null check (phone ~ '^\d{10}$'),
  notes text not null default '',
  status text not null default 'New' check (status in ('New','Contacted','Quotation Sent','Confirmed','Cancelled')),
  created_at timestamptz not null default now()
);
alter table public.function_enquiries enable row level security;
create policy "customers create function enquiries" on public.function_enquiries for insert with check (user_id is null or user_id = auth.uid());
create policy "customers read own function enquiries" on public.function_enquiries for select using (user_id = auth.uid() or public.is_admin());
create policy "admins update function enquiries" on public.function_enquiries for update using (public.is_admin());

alter table public.function_enquiries add column if not exists venue_budget_range text
  check (venue_budget_range is null or venue_budget_range in ('25000-50000','50000-100000','above-100000'));
