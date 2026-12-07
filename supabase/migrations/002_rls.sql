-- Row Level Security policies for Suncare Medical Diagnostics
-- Run after 001_schema.sql

-- Helper: check if the current user has a staff role
create or replace function is_staff()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('admin', 'receptionist', 'lab_personnel', 'accountant')
  );
$$ language sql security definer stable;

create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

create or replace function get_user_role()
returns user_role as $$
  select role from profiles where id = auth.uid();
$$ language sql security definer stable;

create or replace function patient_id_for_user()
returns uuid as $$
  select id from patients where user_id = auth.uid();
$$ language sql security definer stable;

-- ═══════════ Enable RLS ═══════════
alter table profiles enable row level security;
alter table patients enable row level security;
alter table staff enable row level security;
alter table test_categories enable row level security;
alter table tests enable row level security;
alter table packages enable row level security;
alter table package_tests enable row level security;
alter table service_areas enable row level security;
alter table appointment_config enable row level security;
alter table blocked_dates enable row level security;
alter table bookings enable row level security;
alter table booking_items enable row level security;
alter table home_collections enable row level security;
alter table payments enable row level security;
alter table results enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table notifications enable row level security;
alter table push_subscriptions enable row level security;
alter table audit_log enable row level security;
alter table settings enable row level security;
alter table ai_sessions enable row level security;

-- ═══════════ PROFILES ═══════════
create policy "Users read own profile" on profiles for select using (id = auth.uid());
create policy "Staff read all profiles" on profiles for select using (is_staff());
create policy "Users update own profile" on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));
create policy "Admin update profiles" on profiles for update using (is_admin());

-- ═══════════ PATIENTS ═══════════
create policy "Patients read own record" on patients for select using (user_id = auth.uid());
create policy "Staff read patients" on patients for select using (is_staff());
create policy "Staff insert patients" on patients for insert with check (is_staff() or true);
create policy "Staff update patients" on patients for update using (is_staff());
create policy "Patients update own record" on patients for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ═══════════ STAFF ═══════════
create policy "Staff read staff" on staff for select using (is_staff());
create policy "Admin manage staff" on staff for all using (is_admin());

-- ═══════════ TEST CATALOGUE (public read) ═══════════
create policy "Anyone reads categories" on test_categories for select using (true);
create policy "Admin manages categories" on test_categories for all using (is_admin());

create policy "Anyone reads active tests" on tests for select using (true);
create policy "Admin manages tests" on tests for insert with check (is_admin());
create policy "Admin updates tests" on tests for update using (is_admin());
create policy "Admin deletes tests" on tests for delete using (is_admin());

create policy "Anyone reads active packages" on packages for select using (true);
create policy "Admin manages packages" on packages for all using (is_admin());

create policy "Anyone reads package_tests" on package_tests for select using (true);
create policy "Admin manages package_tests" on package_tests for all using (is_admin());

-- ═══════════ SERVICE AREAS (public read) ═══════════
create policy "Anyone reads service areas" on service_areas for select using (true);
create policy "Admin manages service areas" on service_areas for all using (is_admin());

-- ═══════════ APPOINTMENT CONFIG ═══════════
create policy "Anyone reads appointment config" on appointment_config for select using (true);
create policy "Admin manages appointment config" on appointment_config for all using (is_admin());

create policy "Anyone reads blocked dates" on blocked_dates for select using (true);
create policy "Admin manages blocked dates" on blocked_dates for all using (is_admin());

-- ═══════════ BOOKINGS ═══════════
create policy "Patients read own bookings" on bookings for select
  using (patient_id = patient_id_for_user());
create policy "Staff read all bookings" on bookings for select using (is_staff());
create policy "Patients create bookings" on bookings for insert
  with check (patient_id = patient_id_for_user() or true);
create policy "Staff update bookings" on bookings for update using (is_staff());
create policy "Patients cancel own pending" on bookings for update
  using (patient_id = patient_id_for_user() and status = 'pending')
  with check (status = 'cancelled');

-- ═══════════ BOOKING ITEMS ═══════════
create policy "Patients read own items" on booking_items for select
  using (booking_id in (select id from bookings where patient_id = patient_id_for_user()));
create policy "Staff read items" on booking_items for select using (is_staff());
create policy "Insert booking items" on booking_items for insert with check (true);

-- ═══════════ HOME COLLECTIONS ═══════════
create policy "Patients read own home collection" on home_collections for select
  using (booking_id in (select id from bookings where patient_id = patient_id_for_user()));
create policy "Staff read home collections" on home_collections for select using (is_staff());
create policy "Insert home collections" on home_collections for insert with check (true);
create policy "Staff update home collections" on home_collections for update using (is_staff());

-- ═══════════ PAYMENTS ═══════════
create policy "Patients read own payments" on payments for select
  using (booking_id in (select id from bookings where patient_id = patient_id_for_user()));
create policy "Staff read payments" on payments for select using (is_staff());
create policy "Insert payments" on payments for insert with check (true);
create policy "Patients upload receipt" on payments for update
  using (booking_id in (select id from bookings where patient_id = patient_id_for_user())
    and status in ('unpaid', 'rejected'));
create policy "Staff verify payments" on payments for update
  using (is_staff() and get_user_role() in ('admin', 'accountant', 'receptionist'));

-- ═══════════ RESULTS ═══════════
create policy "Patients read published results" on results for select
  using (patient_id = patient_id_for_user() and status = 'published');
create policy "Staff read all results" on results for select using (is_staff());
create policy "Lab uploads results" on results for insert
  with check (is_staff() and get_user_role() in ('admin', 'lab_personnel'));
create policy "Staff update results" on results for update using (is_staff());

-- ═══════════ CONVERSATIONS ═══════════
create policy "Patients read own conversations" on conversations for select
  using (patient_id = patient_id_for_user());
create policy "Staff read conversations" on conversations for select using (is_staff());
create policy "Patients create conversations" on conversations for insert
  with check (patient_id = patient_id_for_user());
create policy "Staff update conversations" on conversations for update using (is_staff());

-- ═══════════ MESSAGES ═══════════
create policy "Participants read messages" on messages for select
  using (
    conversation_id in (select id from conversations where patient_id = patient_id_for_user())
    or is_staff()
  );
create policy "Users send messages" on messages for insert
  with check (sender_id = auth.uid());
create policy "Staff mark read" on messages for update using (is_staff());

-- ═══════════ NOTIFICATIONS ═══════════
create policy "Users read own notifications" on notifications for select
  using (recipient_id = auth.uid());
create policy "Users update own notifications" on notifications for update
  using (recipient_id = auth.uid());
create policy "System inserts notifications" on notifications for insert with check (true);

-- ═══════════ PUSH SUBSCRIPTIONS ═══════════
create policy "Users manage own subs" on push_subscriptions for all using (user_id = auth.uid());

-- ═══════════ AUDIT LOG ═══════════
create policy "Admin reads audit" on audit_log for select using (is_admin());
create policy "System writes audit" on audit_log for insert with check (true);

-- ═══════════ SETTINGS ═══════════
create policy "Anyone reads settings" on settings for select using (true);
create policy "Admin manages settings" on settings for all using (is_admin());

-- ═══════════ AI SESSIONS ═══════════
create policy "Users manage own AI sessions" on ai_sessions for all
  using (user_id = auth.uid() or user_id is null);
