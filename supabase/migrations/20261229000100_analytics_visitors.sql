-- The visitor hash now covers the address and the browser and changes with the day in Tallinn.
-- A visit lasts until the visitor opens nothing for 30 minutes.
create or replace function public.record_page_view(
  p_event_id uuid, p_path text, p_locale text, p_referrer_host text, p_country text,
  p_device text, p_browser text, p_os text, p_visitor_hash text, p_previous_visitor_hash text
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  hit_time timestamptz;
  starts_visit boolean;
begin
  if p_event_id is null or p_visitor_hash is null or p_visitor_hash !~ '^[0-9a-f]{16}$'
    or p_previous_visitor_hash is null or p_previous_visitor_hash !~ '^[0-9a-f]{16}$' then return; end if;
  if p_path like '/works/%' and not exists (select 1 from public.projects where slug = substr(p_path, 8) and status = 'published') then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('nkex.page_views:' || least(p_visitor_hash, p_previous_visitor_hash), 0));
  perform pg_advisory_xact_lock(hashtextextended('nkex.page_views:' || greatest(p_visitor_hash, p_previous_visitor_hash), 0));
  hit_time := clock_timestamp();
  if (
    select count(*) from public.page_views v where v.visitor_hash in (p_visitor_hash, p_previous_visitor_hash)
      and v.occurred_at > hit_time - interval '1 minute'
  ) >= 60 then return; end if;

  select not exists (
    select 1 from public.page_views v
    where v.visitor_hash in (p_visitor_hash, p_previous_visitor_hash)
      and v.occurred_at > hit_time - interval '30 minutes'
  ) into starts_visit;

  insert into public.page_views (event_id, occurred_at, path, locale, referrer_host, country, device, browser, os, visitor_hash, starts_visit)
  values (p_event_id, hit_time, p_path, p_locale, p_referrer_host, p_country, p_device, p_browser, p_os, p_visitor_hash, starts_visit)
  on conflict (event_id) do nothing;
exception when check_violation or not_null_violation then
  return;
end;
$$;

-- "visitors" used to hold visits. Both numbers are reported now, so the result types change.
drop function public.analytics_overview(timestamptz, timestamptz);
create function public.analytics_overview(p_from timestamptz, p_to timestamptz)
returns table (visitors bigint, visits bigint, views bigint, mobile_visits bigint, measured_visits bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query select count(distinct visitor_hash),
    count(*) filter (where starts_visit) + count(distinct visitor_hash) filter (where starts_visit is null),
    count(*), count(*) filter (where starts_visit and device = 'mobile'), count(*) filter (where starts_visit)
  from public.page_views where occurred_at >= p_from and occurred_at < p_to;
end;
$$;

drop function public.analytics_daily(timestamptz, timestamptz);
create function public.analytics_daily(p_from timestamptz, p_to timestamptz)
returns table (day date, visitors bigint, visits bigint, views bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query
    with totals as (
      select (occurred_at at time zone 'Europe/Tallinn')::date as local_day,
        count(distinct visitor_hash) as total_visitors,
        count(*) filter (where starts_visit) + count(distinct visitor_hash) filter (where starts_visit is null) as total_visits,
        count(*) as total_views
      from public.page_views where occurred_at >= p_from and occurred_at < p_to group by 1
    )
    select series.value::date, coalesce(t.total_visitors, 0), coalesce(t.total_visits, 0), coalesce(t.total_views, 0)
    from generate_series((p_from at time zone 'Europe/Tallinn')::date::timestamp,
      least(((p_to - interval '1 microsecond') at time zone 'Europe/Tallinn')::date, (p_from at time zone 'Europe/Tallinn')::date + 179)::timestamp,
      interval '1 day') as series(value)
    left join totals t on t.local_day = series.value::date order by 1;
end;
$$;

revoke all on function public.analytics_overview(timestamptz, timestamptz),
  public.analytics_daily(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.analytics_overview(timestamptz, timestamptz),
  public.analytics_daily(timestamptz, timestamptz) to authenticated;
