create extension if not exists pgcrypto;

create type public.user_role as enum ('customer', 'organizer', 'admin');
create type public.event_status as enum ('draft', 'published', 'cancelled');
create type public.booking_status as enum ('Confirmed', 'Cancelled');
create type public.payment_status as enum ('not_required', 'pending', 'paid', 'refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  phone text not null check (phone ~ '^\d{10}$'),
  role public.user_role not null default 'customer',
  preferences text[] not null default '{}',
  notification_channels text[] not null default '{}' check (notification_channels <@ array['email','sms']::text[]),
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid references public.profiles(id) on delete set null,
  title text not null,
  category text not null,
  date date not null,
  time text not null default 'TBD',
  location text not null,
  price numeric(12,2) not null default 0 check (price >= 0),
  capacity integer not null check (capacity > 0),
  booked_count integer not null default 0 check (booked_count >= 0 and booked_count <= capacity),
  emoji text not null default '🎉',
  badge text not null default 'badge-violet',
  description text not null default '',
  organizer text not null default 'Organizer',
  status public.event_status not null default 'published',
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete restrict,
  name text not null,
  email text not null,
  ticket_count integer not null check (ticket_count between 1 and 5),
  total_amount numeric(12,2) not null default 0,
  booking_status public.booking_status not null default 'Confirmed',
  payment_status public.payment_status not null default 'not_required',
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

create table public.function_enquiries (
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

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email, phone, preferences, notification_channels)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'EventSphere user'),
    new.email,
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(array(select jsonb_array_elements_text(new.raw_user_meta_data->'preferences')), '{}'),
    coalesce(array(select jsonb_array_elements_text(new.raw_user_meta_data->'notification_channels')), '{}')
  );
  return new;
end;
$$;

create or replace function public.get_marketing_contacts()
returns table (id uuid, name text, email text, phone text, notification_channels text[], preferences text[], created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_organizer() then raise exception 'Host access is required'; end if;
  return query select p.id, p.name,
    case when 'email'=any(p.notification_channels) then p.email else null end,
    case when 'sms'=any(p.notification_channels) then p.phone else null end,
    p.notification_channels, p.preferences, p.created_at
  from public.profiles p where cardinality(p.notification_channels)>0 order by p.created_at desc;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_organizer()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role in ('organizer', 'admin'));
$$;

create or replace function public.book_free_event(p_event_id uuid, p_ticket_count integer)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare selected_event public.events; profile public.profiles; created public.bookings;
begin
  if auth.uid() is null or p_ticket_count not between 1 and 5 then raise exception 'Invalid booking request'; end if;
  select * into selected_event from public.events where id = p_event_id and status = 'published' for update;
  if not found then raise exception 'Event not found'; end if;
  if selected_event.price <> 0 then raise exception 'Paid events require verified payment'; end if;
  if selected_event.booked_count + p_ticket_count > selected_event.capacity then raise exception 'Not enough seats available'; end if;
  select * into profile from public.profiles where id = auth.uid();
  update public.events set booked_count = booked_count + p_ticket_count where id = p_event_id;
  insert into public.bookings(user_id,event_id,name,email,ticket_count,total_amount)
  values(auth.uid(),p_event_id,profile.name,profile.email,p_ticket_count,0) returning * into created;
  return created;
end;
$$;

create or replace function public.cancel_booking(p_booking_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare selected_booking public.bookings;
begin
  select * into selected_booking from public.bookings where id = p_booking_id and (user_id = auth.uid() or public.is_admin()) for update;
  if not found or selected_booking.booking_status = 'Cancelled' then raise exception 'Booking cannot be cancelled'; end if;
  update public.bookings set booking_status = 'Cancelled' where id = p_booking_id;
  update public.events set booked_count = greatest(0, booked_count - selected_booking.ticket_count) where id = selected_booking.event_id;
end;
$$;

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.bookings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.function_enquiries enable row level security;

create policy "profile owner reads self" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profile owner updates safe fields" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "published events are public" on public.events for select using (status = 'published' or organizer_id = auth.uid() or public.is_admin());
create policy "organizers create events" on public.events for insert with check (public.is_organizer() and organizer_id = auth.uid());
create policy "organizers update own events" on public.events for update using (organizer_id = auth.uid() or public.is_admin());
create policy "users read own bookings" on public.bookings for select using (user_id = auth.uid() or public.is_admin());
create policy "anyone sends contact message" on public.contact_messages for insert with check (user_id is null or user_id = auth.uid());
create policy "admins read contact messages" on public.contact_messages for select using (public.is_admin());
create policy "customers create function enquiries" on public.function_enquiries for insert with check (user_id is null or user_id = auth.uid());
create policy "customers read own function enquiries" on public.function_enquiries for select using (user_id = auth.uid() or public.is_admin());
create policy "admins update function enquiries" on public.function_enquiries for update using (public.is_admin());

revoke insert, update, delete on public.bookings from anon, authenticated;
revoke update on public.profiles from authenticated;
grant update (name, phone, preferences) on public.profiles to authenticated;
grant execute on function public.book_free_event(uuid, integer) to authenticated;
grant execute on function public.cancel_booking(uuid) to authenticated;
revoke all on function public.get_marketing_contacts() from public, anon;
grant execute on function public.get_marketing_contacts() to authenticated;

-- After creating your own account, promote it from the Supabase SQL editor:
-- update public.profiles set role = 'admin' where email = 'you@example.com';
