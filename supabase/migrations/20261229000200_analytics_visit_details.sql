-- Networks the owner signs in from. Their visits are left out; only a keyed hash of the network is stored.
create table portfolio_private.owner_networks (
  network_hash text primary key check (network_hash ~ '^[0-9a-f]{16}$'),
  seen_at timestamptz not null default now()
);
alter table portfolio_private.owner_networks enable row level security;
revoke all on table portfolio_private.owner_networks from public, anon, authenticated;

create function public.remember_owner_network(p_network_hash text)
returns void language sql security definer set search_path = ''
as $$
  delete from portfolio_private.owner_networks where seen_at < now() - interval '90 days';
  insert into portfolio_private.owner_networks (network_hash) values (p_network_hash)
  on conflict (network_hash) do update set seen_at = now();
$$;

-- The view that opened the visit; null for that first view itself.
alter table public.page_views add column visit_id bigint;
with counted as (
  select id, visitor_hash, count(*) filter (where starts_visit) over (partition by visitor_hash order by occurred_at, id) as visit
  from public.page_views
), opened as (
  select id, first_value(id) over (partition by visitor_hash, visit order by id) as first_id from counted
)
update public.page_views v set visit_id = o.first_id from opened o where o.id = v.id and o.first_id <> v.id;
create index page_views_visit_idx on public.page_views ((coalesce(visit_id, id)));

-- p_network_hash is null when the owner counts their own browser for a test.
create function public.record_page_view(
  p_event_id uuid, p_path text, p_locale text, p_referrer_host text, p_country text,
  p_device text, p_browser text, p_os text, p_visitor_hash text, p_previous_visitor_hash text, p_network_hash text
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  hit_time timestamptz;
  visit bigint;
begin
  if p_event_id is null or p_visitor_hash is null or p_visitor_hash !~ '^[0-9a-f]{16}$'
    or p_previous_visitor_hash is null or p_previous_visitor_hash !~ '^[0-9a-f]{16}$' then return; end if;
  if exists (
    select 1 from portfolio_private.owner_networks
    where network_hash = p_network_hash and seen_at > now() - interval '90 days'
  ) then return; end if;
  if p_path like '/works/%' and not exists (select 1 from public.projects where slug = substr(p_path, 8) and status = 'published') then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('nkex.page_views:' || least(p_visitor_hash, p_previous_visitor_hash), 0));
  perform pg_advisory_xact_lock(hashtextextended('nkex.page_views:' || greatest(p_visitor_hash, p_previous_visitor_hash), 0));
  hit_time := clock_timestamp();
  if (
    select count(*) from public.page_views v where v.visitor_hash in (p_visitor_hash, p_previous_visitor_hash)
      and v.occurred_at > hit_time - interval '1 minute'
  ) >= 60 then return; end if;

  select coalesce(v.visit_id, v.id) into visit from public.page_views v
  where v.visitor_hash in (p_visitor_hash, p_previous_visitor_hash) and v.occurred_at > hit_time - interval '30 minutes'
  order by v.occurred_at desc, v.id desc limit 1;

  insert into public.page_views (event_id, occurred_at, path, locale, referrer_host, country, device, browser, os, visitor_hash, starts_visit, visit_id)
  values (p_event_id, hit_time, p_path, p_locale, p_referrer_host, p_country, p_device, p_browser, p_os, p_visitor_hash, visit is null, visit)
  on conflict (event_id) do nothing;
exception when check_violation or not_null_violation then
  return;
end;
$$;

-- The previous version of the site keeps recording while the new one is being published.
create or replace function public.record_page_view(
  p_event_id uuid, p_path text, p_locale text, p_referrer_host text, p_country text,
  p_device text, p_browser text, p_os text, p_visitor_hash text, p_previous_visitor_hash text
)
returns void language sql security definer set search_path = ''
as $$
  select public.record_page_view(p_event_id, p_path, p_locale, p_referrer_host, p_country,
    p_device, p_browser, p_os, p_visitor_hash, p_previous_visitor_hash, null);
$$;

-- A visit belongs to the period it began in; views belong to the time they were made.
drop function public.analytics_overview(timestamptz, timestamptz);
create function public.analytics_overview(p_from timestamptz, p_to timestamptz)
returns table (visitors bigint, visits bigint, views bigint, single_page_visits bigint, average_seconds double precision)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query
    with started as (
      select v.id from public.page_views v where v.visit_id is null and v.occurred_at >= p_from and v.occurred_at < p_to
    ), measured as (
      select count(*) as pages, extract(epoch from max(v.occurred_at) - min(v.occurred_at))::double precision as seconds
      from started s join public.page_views v on coalesce(v.visit_id, v.id) = s.id group by s.id
    ), totals as (
      select count(distinct v.visitor_hash) as people, count(*) as total
      from public.page_views v where v.occurred_at >= p_from and v.occurred_at < p_to
    )
    select (select people from totals), count(*), (select total from totals),
      count(*) filter (where pages = 1), avg(seconds) filter (where pages > 1)
    from measured;
end;
$$;

drop function public.analytics_daily(timestamptz, timestamptz);
create function public.analytics_timeline(p_from timestamptz, p_to timestamptz, p_hourly boolean)
returns table (slot text, visitors bigint, visits bigint, views bigint)
language plpgsql stable security invoker set search_path = ''
as $$
declare
  unit text := case when p_hourly then 'hour' else 'day' end;
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query
    with totals as (
      select date_trunc(unit, v.occurred_at at time zone 'Europe/Tallinn') as moment, count(distinct v.visitor_hash) as people,
        count(*) filter (where v.visit_id is null) as opened, count(*) as total
      from public.page_views v where v.occurred_at >= p_from and v.occurred_at < p_to group by 1
    )
    select to_char(series.moment, 'YYYY-MM-DD"T"HH24:MI'), coalesce(t.people, 0), coalesce(t.opened, 0), coalesce(t.total, 0)
    from generate_series(p_from at time zone 'Europe/Tallinn', p_to at time zone 'Europe/Tallinn' - interval '1 microsecond',
      ('1 ' || unit)::interval) as series(moment)
    left join totals t on t.moment = series.moment order by series.moment limit 200;
end;
$$;

-- Pages are counted by views, everything else by visits and the way they began.
create or replace function public.analytics_breakdown(p_dimension text, p_from timestamptz, p_to timestamptz, p_limit integer default 10)
returns table (label text, total bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  if p_dimension not in ('path', 'entry', 'referrer', 'locale', 'device', 'browser', 'os', 'country') or p_dimension is null then return; end if;
  return query
    select case p_dimension when 'path' then v.path when 'entry' then v.path
      when 'referrer' then case
        when v.referrer_host = 'instagram.com' or v.referrer_host like '%.instagram.com' then 'instagram.com'
        when v.referrer_host = 'facebook.com' or v.referrer_host like '%.facebook.com' then 'facebook.com'
        when v.referrer_host in ('t.me', 'telegram.me', 'telegram.org')
          or v.referrer_host like '%.t.me' or v.referrer_host like '%.telegram.me' or v.referrer_host like '%.telegram.org' then 't.me'
        else regexp_replace(v.referrer_host, '^www\.', '')
      end
      when 'locale' then v.locale when 'device' then v.device when 'browser' then v.browser when 'os' then v.os when 'country' then v.country end, count(*)
    from public.page_views v
    where v.occurred_at >= p_from and v.occurred_at < p_to
      and (p_dimension = 'path' or v.visit_id is null)
      and (p_dimension <> 'country' or v.country is not null)
    group by 1 order by 2 desc, 1 asc nulls last limit greatest(1, least(p_limit, 250));
end;
$$;

create function public.analytics_visits(p_from timestamptz, p_to timestamptz, p_limit integer default 20)
returns table (id bigint, started_at timestamptz, seconds double precision, paths text[], locale text,
  referrer_host text, country text, device text, browser text, os text)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query
    select s.id, s.occurred_at, pages.seconds, pages.paths, s.locale, s.referrer_host, s.country, s.device, s.browser, s.os
    from (
      select * from public.page_views v where v.visit_id is null and v.occurred_at >= p_from and v.occurred_at < p_to
      order by v.occurred_at desc, v.id desc limit greatest(1, least(p_limit, 100))
    ) s
    cross join lateral (
      select extract(epoch from max(v.occurred_at) - min(v.occurred_at))::double precision as seconds,
        array_agg(v.path order by v.occurred_at, v.id) as paths
      from public.page_views v where coalesce(v.visit_id, v.id) = s.id
    ) pages
    order by s.occurred_at desc, s.id desc;
end;
$$;

revoke all on function public.remember_owner_network(text),
  public.record_page_view(uuid, text, text, text, text, text, text, text, text, text, text),
  public.analytics_overview(timestamptz, timestamptz),
  public.analytics_timeline(timestamptz, timestamptz, boolean),
  public.analytics_visits(timestamptz, timestamptz, integer) from public, anon, authenticated;
grant execute on function public.remember_owner_network(text),
  public.record_page_view(uuid, text, text, text, text, text, text, text, text, text, text) to nkex_runtime;
grant execute on function public.analytics_overview(timestamptz, timestamptz),
  public.analytics_timeline(timestamptz, timestamptz, boolean),
  public.analytics_visits(timestamptz, timestamptz, integer) to authenticated;
