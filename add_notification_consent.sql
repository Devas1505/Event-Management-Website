alter table public.profiles
  add column if not exists notification_channels text[] not null default '{}'
  check (notification_channels <@ array['email','sms']::text[]);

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
returns table (
  id uuid, name text, email text, phone text, notification_channels text[],
  preferences text[], created_at timestamptz
)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_organizer() then raise exception 'Host access is required'; end if;
  return query
    select p.id, p.name,
      case when 'email' = any(p.notification_channels) then p.email else null end,
      case when 'sms' = any(p.notification_channels) then p.phone else null end,
      p.notification_channels, p.preferences, p.created_at
    from public.profiles p
    where cardinality(p.notification_channels) > 0
    order by p.created_at desc;
end;
$$;

revoke all on function public.get_marketing_contacts() from public, anon;
grant execute on function public.get_marketing_contacts() to authenticated;
