-- Privacy-friendly website analytics.
-- Stores no IP address, no cookies, no names: just the page, where the visit came from (site name only),
-- the device class and a random visitor id kept in the browser. Visitors with Do Not Track or
-- Global Privacy Control switched on are not recorded (see assets/js/site-live.js).

begin;

create table if not exists page_views (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  path        text not null check (char_length(path) between 1 and 200),
  referrer    text check (char_length(referrer) <= 120),
  device      text check (device in ('mobile', 'tablet', 'desktop')),
  visitor     text check (char_length(visitor) <= 40),
  session     text check (char_length(session) <= 40)
);
create index if not exists idx_page_views_created on page_views (created_at);

alter table page_views enable row level security;

drop policy if exists "Anyone records a page view" on page_views;
create policy "Anyone records a page view" on page_views for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');

drop policy if exists "Staff read page views" on page_views;
create policy "Staff read page views" on page_views for select using (is_staff());

drop policy if exists "Admin deletes page views" on page_views;
create policy "Admin deletes page views" on page_views for delete using (is_admin());

-- One call returns everything the admin Analytics page draws, bucketed by Lagos calendar day.
create or replace function analytics_summary(p_days int default 30)
returns jsonb
language plpgsql security definer stable
set search_path = public
as $$
declare
  n      int  := least(greatest(coalesce(p_days, 30), 1), 365);
  today  date := (now() at time zone 'Africa/Lagos')::date;
  first  date := today - (n - 1);
  since  timestamptz := (first::timestamp at time zone 'Africa/Lagos');
  result jsonb;
begin
  if not is_staff() then
    raise exception 'Only staff can read analytics' using errcode = '42501';
  end if;

  with v as (
    select * from page_views where created_at >= since
  ),
  days as (
    select d::date as day from generate_series(first, today, interval '1 day') d
  ),
  daily as (
    select days.day,
           count(v.id) as views,
           count(distinct v.visitor) as visitors
    from days
    left join v on (v.created_at at time zone 'Africa/Lagos')::date = days.day
    group by days.day
  ),
  bk as (
    select (created_at at time zone 'Africa/Lagos')::date as day, count(*) as bookings
    from bookings where created_at >= since group by 1
  )
  select jsonb_build_object(
    'from', first,
    'to', today,
    'totals', jsonb_build_object(
      'views',    (select count(*) from v),
      'visitors', (select count(distinct visitor) from v),
      'sessions', (select count(distinct session) from v),
      'bookings', (select count(*) from bookings where created_at >= since)
    ),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'day', daily.day, 'views', daily.views, 'visitors', daily.visitors,
        'bookings', coalesce(bk.bookings, 0)) order by daily.day), '[]'::jsonb)
      from daily left join bk on bk.day = daily.day
    ),
    'pages', (
      select coalesce(jsonb_agg(jsonb_build_object('label', path, 'value', c) order by c desc), '[]'::jsonb)
      from (select path, count(*) c from v group by path order by c desc limit 10) p
    ),
    'sources', (
      select coalesce(jsonb_agg(jsonb_build_object('label', src, 'value', c) order by c desc), '[]'::jsonb)
      from (select coalesce(nullif(referrer, ''), 'Direct / unknown') src, count(distinct session) c
            from v group by 1 order by c desc limit 8) s
    ),
    'devices', (
      select coalesce(jsonb_agg(jsonb_build_object('label', coalesce(device, 'unknown'), 'value', c) order by c desc), '[]'::jsonb)
      from (select device, count(distinct visitor) c from v group by device) d
    )
  ) into result;

  return result;
end;
$$;

revoke all on function analytics_summary(int) from public, anon;
grant execute on function analytics_summary(int) to authenticated;

commit;
