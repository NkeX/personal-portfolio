alter table public.page_views add column event_id uuid;
create unique index page_views_event_id_idx on public.page_views (event_id);

alter table public.page_views drop constraint page_views_browser_check;
alter table public.page_views add constraint page_views_browser_check check (
  browser in ('Chrome', 'Safari', 'Firefox', 'Edge', 'Opera', 'Samsung Internet', 'Instagram', 'Facebook', 'Telegram', 'Other')
);

create function public.record_page_view(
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
      and v.starts_visit and v.occurred_at > hit_time - interval '2 hours'
  ) into starts_visit;

  insert into public.page_views (event_id, occurred_at, path, locale, referrer_host, country, device, browser, os, visitor_hash, starts_visit)
  values (p_event_id, hit_time, p_path, p_locale, p_referrer_host, p_country, p_device, p_browser, p_os, p_visitor_hash, starts_visit)
  on conflict (event_id) do nothing;
exception when check_violation or not_null_violation then
  return;
end;
$$;

revoke all on function public.record_page_view(text, text, text, text, text, text, text, text),
  public.record_page_view(text, text, text, text, text, text, text, text, text),
  public.record_page_view(uuid, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_page_view(uuid, text, text, text, text, text, text, text, text, text) to anon, authenticated;

drop function public.analytics_overview(timestamptz, timestamptz);
create function public.analytics_overview(p_from timestamptz, p_to timestamptz)
returns table (visitors bigint, views bigint, mobile_visits bigint, measured_visits bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  return query select count(*) filter (where starts_visit)
      + count(distinct visitor_hash) filter (where starts_visit is null),
    count(*), count(*) filter (where starts_visit and device = 'mobile'), count(*) filter (where starts_visit)
  from public.page_views where occurred_at >= p_from and occurred_at < p_to;
end;
$$;
revoke all on function public.analytics_overview(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.analytics_overview(timestamptz, timestamptz) to authenticated;

create or replace function public.analytics_breakdown(p_dimension text, p_from timestamptz, p_to timestamptz, p_limit integer default 10)
returns table (label text, total bigint)
language plpgsql stable security invoker set search_path = ''
as $$
begin
  if not portfolio_private.is_owner() then raise insufficient_privilege; end if;
  if p_dimension not in ('path', 'referrer', 'locale', 'device', 'browser', 'country') or p_dimension is null then return; end if;
  return query
    select case p_dimension when 'path' then v.path
      when 'referrer' then case
        when v.referrer_host = 'instagram.com' or v.referrer_host like '%.instagram.com' then 'instagram.com'
        when v.referrer_host = 'facebook.com' or v.referrer_host like '%.facebook.com' then 'facebook.com'
        when v.referrer_host in ('t.me', 'telegram.me', 'telegram.org')
          or v.referrer_host like '%.t.me' or v.referrer_host like '%.telegram.me' or v.referrer_host like '%.telegram.org' then 't.me'
        else v.referrer_host
      end
      when 'locale' then v.locale when 'device' then v.device when 'browser' then v.browser when 'country' then v.country end, count(*)
    from public.page_views v
    where v.occurred_at >= p_from and v.occurred_at < p_to
      and (p_dimension in ('path', 'locale') or v.starts_visit)
      and (p_dimension <> 'country' or v.country is not null)
    group by 1 order by 2 desc, 1 asc nulls last limit greatest(1, least(p_limit, 250));
end;
$$;
