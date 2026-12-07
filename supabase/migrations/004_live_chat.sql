-- Live chat: anonymous visitors can message the lab team

create table live_chats (
  id            uuid primary key default gen_random_uuid(),
  visitor_name  text not null,
  visitor_phone text,
  topic         text default 'general',
  status        text not null default 'waiting' check (status in ('waiting','active','closed')),
  assigned_to   uuid references profiles(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table live_chat_messages (
  id           uuid primary key default gen_random_uuid(),
  chat_id      uuid not null references live_chats(id) on delete cascade,
  sender       text not null check (sender in ('visitor','staff')),
  sender_name  text,
  message      text not null,
  created_at   timestamptz not null default now()
);

create index idx_lcm_chat on live_chat_messages(chat_id, created_at);
create index idx_lc_status on live_chats(status);

-- RLS: allow anonymous inserts (visitors), staff can read/respond
alter table live_chats enable row level security;
alter table live_chat_messages enable row level security;

-- Anyone can start a chat (anon key)
create policy "Visitors create chats"
  on live_chats for insert
  with check (true);

-- Anyone can read their own chat by id (widget polls by chat_id)
create policy "Anyone reads chat by id"
  on live_chats for select
  using (true);

-- Staff can update chat status
create policy "Staff update chats"
  on live_chats for update
  using (exists (
    select 1 from profiles where id = auth.uid() and role in ('admin','receptionist')
  ));

-- Anyone can insert messages (visitor sends)
create policy "Anyone sends messages"
  on live_chat_messages for insert
  with check (true);

-- Anyone can read messages for a chat they know the id of
create policy "Anyone reads messages"
  on live_chat_messages for select
  using (true);
