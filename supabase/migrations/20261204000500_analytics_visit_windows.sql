-- NULL preserves the counting method for historical events.
alter table public.page_views add column starts_visit boolean;

create function public.record_page_view(
  p_path text, p_locale text, p_referrer_host text, p_country text,
  p_device text, p_browser text, p_os text, p_visitor_hash text, p_previous_visitor_hash text
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  hit_time timestamptz;
  starts_visit boolean;
begin
  if p_visitor_hash is null or p_visitor_hash !~ '^[0-9a-f]{16}$'
    or p_previous_visitor_hash is null or p_previous_visitor_hash !~ '^[0-9a-f]{16}$' then return; end if;
  -- Requests on either side of midnight share a lock. Always take locks in the same order.
  perform pg_advisory_xact_lock(hashtextextended('nkex.page_views:' || least(p_visitor_hash, p_previous_visitor_hash), 0));
  perform pg_advisory_xact_lock(hashtextextended('nkex.page_views:' || greatest(p_visitor_hash, p_previous_visitor_hash), 0));
  hit_time := clock_timestamp();
  if exists (
    select 1 from public.page_views v where v.visitor_hash in (p_visitor_hash, p_previous_visitor_hash)
      and v.path = p_path and v.occurred_at > hit_time - interval '5 seconds'
  ) or (
    select count(*) from public.page_views v where v.visitor_hash in (p_visitor_hash, p_previous_visitor_hash)
      and v.occurred_at > hit_time - interval '1 minute'
  ) >= 60 then return; end if;

  select not exists (
    select 1 from public.page_views v
    where v.visitor_hash in (p_visitor_hash, p_previous_visitor_hash)
      and v.starts_visit and v.occurred_at > hit_time - interval '2 hours'
  ) into starts_visit;

  insert into public.page_views (occurred_at, path, locale, referrer_host, country, device, browser, os, visitor_hash, starts_visit)
  values (hit_time, p_path, p_locale, p_referrer_host, p_country, p_device, p_browser, p_os, p_visitor_hash, starts_visit);
exception when check_violation or not_null_violation then
  return;
end;
$$;

revoke all on function public.record_page_view(text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_page_view(text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- Keep the previous overload available during application rollout.

create or replace function public.analytics_overview(p_from timestamptz, p_to timestamptz)
returns table (visitors bigint, views bigint, mobile_views bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query select count(*) filter (where starts_visit)
      + count(distinct visitor_hash) filter (where starts_visit is null),
    count(*), count(*) filter (where device = 'mobile')
  from public.page_views where occurred_at >= p_from and occurred_at < p_to;
end;
$$;

create or replace function public.analytics_daily(p_from timestamptz, p_to timestamptz)
returns table (day date, visitors bigint, views bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query
    with totals as (
      select (occurred_at at time zone 'UTC')::date as utc_day,
        count(*) filter (where starts_visit) + count(distinct visitor_hash) filter (where starts_visit is null) as total_visitors,
        count(*) as total_views
      from public.page_views where occurred_at >= p_from and occurred_at < p_to group by 1
    )
    select series.value::date, coalesce(t.total_visitors, 0), coalesce(t.total_views, 0)
    from generate_series((p_from at time zone 'UTC')::date::timestamp,
      least(((p_to - interval '1 microsecond') at time zone 'UTC')::date, (p_from at time zone 'UTC')::date + 179)::timestamp,
      interval '1 day') as series(value)
    left join totals t on t.utc_day = series.value::date order by 1;
end;
$$;
