create role nkex_runtime login nosuperuser nocreatedb nocreaterole noinherit nobypassrls;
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
      and v.starts_visit and v.occurred_at > hit_time - interval '2 hours'
  ) into starts_visit;

  insert into public.page_views (event_id, occurred_at, path, locale, referrer_host, country, device, browser, os, visitor_hash, starts_visit)
  values (p_event_id, hit_time, p_path, p_locale, p_referrer_host, p_country, p_device, p_browser, p_os, p_visitor_hash, starts_visit)
  on conflict (event_id) do nothing;
exception when check_violation or not_null_violation then
  return;
end;
$$;

revoke all on function public.record_page_view(uuid,text,text,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.record_page_view(uuid,text,text,text,text,text,text,text,text,text) to nkex_runtime;
