-- Suncare Medical Diagnostics: complete database schema
-- Run this migration in your Supabase SQL Editor to create all tables.

-- ══════════════════════════════════════════════════════════════
-- EXTENSIONS
-- ══════════════════════════════════════════════════════════════
create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ══════════════════════════════════════════════════════════════
-- ENUMS
-- ══════════════════════════════════════════════════════════════
create type user_role as enum ('patient', 'receptionist', 'lab_personnel', 'accountant', 'admin');
create type booking_status as enum ('pending', 'confirmed', 'processing', 'completed', 'cancelled', 'rejected');
create type payment_status as enum ('unpaid', 'pending_verification', 'verified', 'rejected');
create type collection_method as enum ('walk_in', 'home_collection');
create type home_collection_status as enum ('pending_review', 'approved', 'assigned', 'en_route', 'sample_collected', 'completed', 'rejected', 'cancelled');
create type result_status as enum ('draft', 'pending_approval', 'approved', 'published', 'rejected');
create type conversation_status as enum ('open', 'resolved', 'closed');
create type notification_type as enum (
  'booking_received', 'payment_approved', 'payment_rejected',
  'appointment_confirmed', 'appointment_rescheduled',
  'home_collection_approved', 'home_collection_rejected', 'sample_collected',
  'test_processing', 'result_available', 'result_corrected',
  'new_chat_message', 'staff_chat_message',
  'new_booking', 'new_payment', 'new_home_collection',
  'result_pending_approval', 'general'
);

-- ══════════════════════════════════════════════════════════════
-- PROFILES (extends Supabase auth.users)
-- ══════════════════════════════════════════════════════════════
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  role         user_role not null default 'patient',
  full_name    text not null,
  email        text,
  phone        text,
  avatar_url   text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index idx_profiles_role on profiles(role);
create index idx_profiles_email on profiles(email);

-- ══════════════════════════════════════════════════════════════
-- PATIENTS
-- ══════════════════════════════════════════════════════════════
create table patients (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid unique references profiles(id) on delete set null,
  patient_number   text unique not null,
  full_name        text not null,
  email            text,
  phone            text not null,
  date_of_birth    date,
  gender           text check (gender in ('male', 'female', 'other') or gender is null),
  address          text,
  emergency_contact text,
  is_active        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index idx_patients_number on patients(patient_number);
create index idx_patients_user on patients(user_id);
create index idx_patients_phone on patients(phone);

-- ══════════════════════════════════════════════════════════════
-- STAFF
-- ══════════════════════════════════════════════════════════════
create table staff (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid unique not null references profiles(id) on delete cascade,
  full_name   text not null,
  email       text,
  phone       text,
  role        user_role not null,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index idx_staff_user on staff(user_id);
create index idx_staff_role on staff(role);

-- ══════════════════════════════════════════════════════════════
-- TEST CATEGORIES
-- ══════════════════════════════════════════════════════════════
create table test_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text unique not null,
  slug        text unique not null,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ══════════════════════════════════════════════════════════════
-- TESTS
-- ══════════════════════════════════════════════════════════════
create table tests (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null,
  slug                  text unique not null,
  category_id           uuid not null references test_categories(id),
  description           text,
  price                 numeric(10,2) not null check (price >= 0),
  preparation           text,
  turnaround            text,
  home_collection_ok    boolean not null default false,
  is_active             boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index idx_tests_category on tests(category_id);
create index idx_tests_active on tests(is_active);
create index idx_tests_name on tests(name);

-- ══════════════════════════════════════════════════════════════
-- PACKAGES
-- ══════════════════════════════════════════════════════════════
create table packages (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  slug            text unique not null,
  description     text,
  price           numeric(10,2) not null check (price >= 0),
  audience        text,
  preparation     text,
  turnaround      text,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table package_tests (
  package_id  uuid not null references packages(id) on delete cascade,
  test_id     uuid not null references tests(id) on delete cascade,
  primary key (package_id, test_id)
);

-- ══════════════════════════════════════════════════════════════
-- SERVICE AREAS (for home collection)
-- ══════════════════════════════════════════════════════════════
create table service_areas (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  landmarks       text[],
  extra_fee       numeric(10,2) not null default 0,
  notes           text,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now()
);

-- ══════════════════════════════════════════════════════════════
-- APPOINTMENT SLOTS
-- ══════════════════════════════════════════════════════════════
create table appointment_config (
  id              uuid primary key default gen_random_uuid(),
  day_of_week     int check (day_of_week between 0 and 6),
  start_time      time not null,
  end_time        time not null,
  slot_minutes    int not null default 30,
  max_per_slot    int not null default 5,
  is_active       boolean not null default true
);

create table blocked_dates (
  id      uuid primary key default gen_random_uuid(),
  date    date unique not null,
  reason  text
);

-- ══════════════════════════════════════════════════════════════
-- BOOKINGS
-- ══════════════════════════════════════════════════════════════
create table bookings (
  id                  uuid primary key default gen_random_uuid(),
  booking_ref         text unique not null,
  patient_id          uuid not null references patients(id),
  booking_date        timestamptz not null default now(),
  appointment_date    date,
  appointment_time    time,
  collection_method   collection_method not null default 'walk_in',
  total_amount        numeric(10,2) not null check (total_amount >= 0),
  status              booking_status not null default 'pending',
  payment_status      payment_status not null default 'unpaid',
  patient_notes       text,
  admin_notes         text,
  assigned_staff_id   uuid references staff(id),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index idx_bookings_ref on bookings(booking_ref);
create index idx_bookings_patient on bookings(patient_id);
create index idx_bookings_status on bookings(status);
create index idx_bookings_payment on bookings(payment_status);
create index idx_bookings_date on bookings(appointment_date);

-- ══════════════════════════════════════════════════════════════
-- BOOKING ITEMS (snapshot of price at booking time)
-- ══════════════════════════════════════════════════════════════
create table booking_items (
  id            uuid primary key default gen_random_uuid(),
  booking_id    uuid not null references bookings(id) on delete cascade,
  test_id       uuid references tests(id),
  package_id    uuid references packages(id),
  item_name     text not null,
  item_price    numeric(10,2) not null,
  constraint chk_item_type check (test_id is not null or package_id is not null)
);

create index idx_booking_items_booking on booking_items(booking_id);

-- ══════════════════════════════════════════════════════════════
-- HOME COLLECTIONS
-- ══════════════════════════════════════════════════════════════
create table home_collections (
  id                uuid primary key default gen_random_uuid(),
  booking_id        uuid unique not null references bookings(id) on delete cascade,
  address           text not null,
  landmark          text,
  phone             text not null,
  directions        text,
  service_area_id   uuid references service_areas(id),
  extra_fee         numeric(10,2) not null default 0,
  status            home_collection_status not null default 'pending_review',
  assigned_to       uuid references staff(id),
  admin_notes       text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ══════════════════════════════════════════════════════════════
-- PAYMENTS
-- ══════════════════════════════════════════════════════════════
create table payments (
  id                  uuid primary key default gen_random_uuid(),
  booking_id          uuid not null references bookings(id),
  expected_amount     numeric(10,2) not null,
  payment_ref         text,
  receipt_path        text,
  receipt_filename    text,
  submitted_at        timestamptz,
  status              payment_status not null default 'unpaid',
  verified_by         uuid references staff(id),
  verified_at         timestamptz,
  rejection_reason    text,
  notes               text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index idx_payments_booking on payments(booking_id);
create index idx_payments_status on payments(status);

-- ══════════════════════════════════════════════════════════════
-- RESULTS
-- ══════════════════════════════════════════════════════════════
create table results (
  id                uuid primary key default gen_random_uuid(),
  patient_id        uuid not null references patients(id),
  booking_id        uuid references bookings(id),
  test_id           uuid references tests(id),
  test_name         text not null,
  file_path         text not null,
  file_type         text not null check (file_type in ('pdf', 'jpeg', 'png')),
  original_filename text,
  uploaded_by       uuid references staff(id),
  status            result_status not null default 'draft',
  approved_by       uuid references staff(id),
  approved_at       timestamptz,
  published_at      timestamptz,
  version           int not null default 1,
  patient_notes     text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index idx_results_patient on results(patient_id);
create index idx_results_booking on results(booking_id);
create index idx_results_status on results(status);

-- ══════════════════════════════════════════════════════════════
-- CONVERSATIONS & MESSAGES
-- ══════════════════════════════════════════════════════════════
create table conversations (
  id              uuid primary key default gen_random_uuid(),
  patient_id      uuid not null references patients(id),
  assigned_staff  uuid references staff(id),
  status          conversation_status not null default 'open',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_conversations_patient on conversations(patient_id);
create index idx_conversations_status on conversations(status);

create table messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references conversations(id) on delete cascade,
  sender_id        uuid not null references profiles(id),
  sender_role      user_role not null,
  content          text not null check (char_length(content) <= 4000),
  attachment_path  text,
  is_read          boolean not null default false,
  created_at       timestamptz not null default now()
);

create index idx_messages_conversation on messages(conversation_id);
create index idx_messages_sender on messages(sender_id);

-- ══════════════════════════════════════════════════════════════
-- NOTIFICATIONS
-- ══════════════════════════════════════════════════════════════
create table notifications (
  id              uuid primary key default gen_random_uuid(),
  recipient_id    uuid not null references profiles(id) on delete cascade,
  type            notification_type not null default 'general',
  title           text not null,
  message         text not null,
  related_id      uuid,
  related_type    text,
  is_read         boolean not null default false,
  created_at      timestamptz not null default now()
);

create index idx_notifications_recipient on notifications(recipient_id);
create index idx_notifications_unread on notifications(recipient_id) where is_read = false;

-- ══════════════════════════════════════════════════════════════
-- PUSH SUBSCRIPTIONS
-- ══════════════════════════════════════════════════════════════
create table push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  endpoint    text not null,
  keys_json   jsonb not null,
  created_at  timestamptz not null default now(),
  unique(user_id, endpoint)
);

-- ══════════════════════════════════════════════════════════════
-- AUDIT LOG
-- ══════════════════════════════════════════════════════════════
create table audit_log (
  id            bigint generated always as identity primary key,
  actor_id      uuid references profiles(id),
  action        text not null,
  entity_type   text not null,
  entity_id     uuid,
  metadata      jsonb,
  ip_address    inet,
  created_at    timestamptz not null default now()
);

create index idx_audit_actor on audit_log(actor_id);
create index idx_audit_entity on audit_log(entity_type, entity_id);
create index idx_audit_time on audit_log(created_at desc);

-- ══════════════════════════════════════════════════════════════
-- SETTINGS (key-value store for lab configuration)
-- ══════════════════════════════════════════════════════════════
create table settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references profiles(id)
);

-- ══════════════════════════════════════════════════════════════
-- AI CHAT SESSIONS
-- ══════════════════════════════════════════════════════════════
create table ai_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references profiles(id),
  session_key text unique not null,
  messages    jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ══════════════════════════════════════════════════════════════
-- HELPER FUNCTIONS
-- ══════════════════════════════════════════════════════════════

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated before update on profiles for each row execute function update_updated_at();
create trigger trg_patients_updated before update on patients for each row execute function update_updated_at();
create trigger trg_staff_updated before update on staff for each row execute function update_updated_at();
create trigger trg_tests_updated before update on tests for each row execute function update_updated_at();
create trigger trg_packages_updated before update on packages for each row execute function update_updated_at();
create trigger trg_bookings_updated before update on bookings for each row execute function update_updated_at();
create trigger trg_home_collections_updated before update on home_collections for each row execute function update_updated_at();
create trigger trg_payments_updated before update on payments for each row execute function update_updated_at();
create trigger trg_results_updated before update on results for each row execute function update_updated_at();
create trigger trg_conversations_updated before update on conversations for each row execute function update_updated_at();
create trigger trg_settings_updated before update on settings for each row execute function update_updated_at();
create trigger trg_ai_sessions_updated before update on ai_sessions for each row execute function update_updated_at();

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, role, full_name, email, phone)
  values (
    new.id,
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'patient'),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    new.raw_user_meta_data->>'phone'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
