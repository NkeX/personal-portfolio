create table public.page_views (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  path text not null check (char_length(path) <= 200 and path ~ '^(/|/about|/works(/[a-z0-9]+(-[a-z0-9]+)*)?)$'),
  locale text not null check (locale in ('ru', 'en')),
  referrer_host text check (char_length(referrer_host) <= 253 and referrer_host ~ '^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$'),
  country text check (country ~ '^[A-Z]{2}$'),
  device text not null check (device in ('mobile', 'tablet', 'desktop')),
  browser text not null check (browser in ('Chrome', 'Safari', 'Firefox', 'Edge', 'Other')),
  os text not null check (os in ('Android', 'iOS', 'Windows', 'macOS', 'Linux', 'Other')),
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{16}$')
);

create index page_views_occurred_at_idx on public.page_views (occurred_at);
create index page_views_occurred_at_path_idx on public.page_views (occurred_at, path);
create index page_views_visitor_time_idx on public.page_views (visitor_hash, occurred_at desc);
alter table public.page_views enable row level security;
revoke all on table public.page_views from public, anon, authenticated;
grant select on table public.page_views to authenticated;

create policy page_views_owner_read on public.page_views for select to authenticated
using ((select portfolio_private.is_owner()));

create function public.record_page_view(
  p_path text, p_locale text, p_referrer_host text, p_country text,
  p_device text, p_browser text, p_os text, p_visitor_hash text
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  hit_time timestamptz := clock_timestamp();
begin
  if p_visitor_hash is null or p_visitor_hash !~ '^[0-9a-f]{16}$' then return; end if;
  -- Serialize writes per visitor so concurrent beacons cannot bypass deduplication.
  perform pg_advisory_xact_lock(hashtextextended('nkex.page_views:' || p_visitor_hash, 0));
  if exists (
    select 1 from public.page_views v where v.visitor_hash = p_visitor_hash
      and v.path = p_path and v.occurred_at > hit_time - interval '5 seconds'
  ) or (
    select count(*) from public.page_views v where v.visitor_hash = p_visitor_hash
      and v.occurred_at > hit_time - interval '1 minute'
  ) >= 60 then return; end if;
  insert into public.page_views (occurred_at, path, locale, referrer_host, country, device, browser, os, visitor_hash)
  values (hit_time, p_path, p_locale, p_referrer_host, p_country, p_device, p_browser, p_os, p_visitor_hash);
exception when check_violation or not_null_violation then
  return;
end;
$$;

create function public.analytics_overview(p_from timestamptz, p_to timestamptz)
returns table (visitors bigint, views bigint, mobile_views bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query select count(distinct visitor_hash), count(*), count(*) filter (where device = 'mobile')
  from public.page_views where occurred_at >= p_from and occurred_at < p_to;
end;
$$;

create function public.analytics_daily(p_from timestamptz, p_to timestamptz)
returns table (day date, visitors bigint, views bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query
    with totals as (
      select (occurred_at at time zone 'UTC')::date as utc_day, count(distinct visitor_hash) as total_visitors, count(*) as total_views
      from public.page_views where occurred_at >= p_from and occurred_at < p_to group by 1
    )
    select series.value::date, coalesce(t.total_visitors, 0), coalesce(t.total_views, 0)
    from generate_series((p_from at time zone 'UTC')::date::timestamp,
      least(((p_to - interval '1 microsecond') at time zone 'UTC')::date, (p_from at time zone 'UTC')::date + 179)::timestamp,
      interval '1 day') as series(value)
    left join totals t on t.utc_day = series.value::date order by 1;
end;
$$;

create function public.analytics_breakdown(p_dimension text, p_from timestamptz, p_to timestamptz, p_limit integer default 10)
returns table (label text, total bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  if p_dimension not in ('path', 'referrer', 'locale', 'device', 'browser', 'country') or p_dimension is null then return; end if;
  return query
    select case p_dimension when 'path' then v.path when 'referrer' then v.referrer_host
      when 'locale' then v.locale when 'device' then v.device when 'browser' then v.browser when 'country' then v.country end, count(*)
    from public.page_views v
    where v.occurred_at >= p_from and v.occurred_at < p_to and (p_dimension <> 'country' or v.country is not null)
    group by 1 order by 2 desc, 1 asc nulls last limit greatest(1, least(p_limit, 250));
end;
$$;

create function public.purge_old_page_views()
returns bigint language plpgsql set search_path = ''
as $$
declare removed bigint;
begin
  delete from public.page_views where occurred_at < now() - interval '180 days';
  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.record_page_view(text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_page_view(text, text, text, text, text, text, text, text) to anon, authenticated;
revoke all on function public.analytics_overview(timestamptz, timestamptz),
  public.analytics_daily(timestamptz, timestamptz),
  public.analytics_breakdown(text, timestamptz, timestamptz, integer),
  public.purge_old_page_views() from public, anon, authenticated;
grant execute on function public.analytics_overview(timestamptz, timestamptz),
  public.analytics_daily(timestamptz, timestamptz),
  public.analytics_breakdown(text, timestamptz, timestamptz, integer) to authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('nkex-purge-page-views', '17 3 * * *', 'select public.purge_old_page_views()');
  end if;
end;
$$;
