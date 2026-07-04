
create schema if not exists private;

-- Move has_role
create or replace function private.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke all on function private.has_role(uuid, public.app_role) from public;

-- Recreate policies to use private.has_role
drop policy if exists "admin manage categories" on public.categories;
create policy "admin manage categories" on public.categories for all to authenticated
  using (private.has_role(auth.uid(), 'admin')) with check (private.has_role(auth.uid(), 'admin'));

drop policy if exists "admin read all products" on public.products;
create policy "admin read all products" on public.products for select to authenticated
  using (private.has_role(auth.uid(), 'admin'));
drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products for all to authenticated
  using (private.has_role(auth.uid(), 'admin')) with check (private.has_role(auth.uid(), 'admin'));

-- Grant EXECUTE to authenticated so RLS policies can call it
grant execute on function private.has_role(uuid, public.app_role) to authenticated;

-- Drop the old public has_role now that policies no longer reference it
drop function if exists public.has_role(uuid, public.app_role);

-- Move handle_new_user + set_updated_at to private and rewire triggers
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name, phone)
    values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone')
    on conflict do nothing;
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  else
    insert into public.user_roles(user_id, role) values (new.id, 'customer') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();
drop function if exists public.handle_new_user();

create or replace function private.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;
revoke all on function private.set_updated_at() from public;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function private.set_updated_at();
drop function if exists public.set_updated_at();
