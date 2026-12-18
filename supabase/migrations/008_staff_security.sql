-- 008: Staff account security
-- Run after 007_analytics.sql, then deploy the create-staff Edge Function.
--
-- 1. Sign-up can no longer choose a role. Until now the role was read from
--    raw_user_meta_data, which the visitor controls, so anyone could sign up
--    as admin with the public key. Roles now come only from
--    raw_app_meta_data, which only the service role (the create-staff Edge
--    Function or the Supabase dashboard) can set.
-- 2. Deactivated accounts lose access: the role helpers require is_active.
-- 3. Users can no longer change their own is_active flag.

create or replace function handle_new_user()
returns trigger as $$
declare
  r user_role := 'patient';
begin
  if new.raw_app_meta_data->>'role' in ('admin', 'receptionist', 'lab_personnel', 'accountant') then
    r := (new.raw_app_meta_data->>'role')::user_role;
  end if;
  insert into profiles (id, role, full_name, email, phone)
  values (
    new.id,
    r,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    new.raw_user_meta_data->>'phone'
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create or replace function is_staff()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and is_active
      and role in ('admin', 'receptionist', 'lab_personnel', 'accountant')
  );
$$ language sql security definer stable set search_path = public;

create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and is_active and role = 'admin'
  );
$$ language sql security definer stable set search_path = public;

-- get_user_role() feeds the payments and results policies; an inactive
-- account gets 'patient' so it matches no staff-only rule.
create or replace function get_user_role()
returns user_role as $$
  select case when is_active then role else 'patient'::user_role end
  from profiles where id = auth.uid();
$$ language sql security definer stable set search_path = public;

drop policy if exists "Users update own profile" on profiles;
create policy "Users update own profile" on profiles for update using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from profiles p where p.id = auth.uid())
    and is_active = (select p.is_active from profiles p where p.id = auth.uid())
  );

-- Keep staff.role / staff.is_active in step with the profile, whichever
-- one the admin page edits.
create or replace function sync_staff_from_profile()
returns trigger as $$
begin
  update staff set role = new.role, is_active = new.is_active, full_name = new.full_name
  where user_id = new.id
    and (role, is_active, full_name) is distinct from (new.role, new.is_active, new.full_name);
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_profiles_sync_staff on profiles;
create trigger trg_profiles_sync_staff after update of role, is_active, full_name on profiles
  for each row execute function sync_staff_from_profile();

-- Check: after running this, list every staff-level account and make sure
-- you recognise each one (anyone could have made themselves admin before).
-- select id, full_name, email, role, created_at from profiles
--   where role <> 'patient' order by created_at;
