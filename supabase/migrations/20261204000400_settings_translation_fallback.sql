create or replace function public.get_localized_site_settings(p_locale text)
returns table (site_name text, description text, discord_url text, telegram_url text, github_url text, instagram_url text)
language sql stable security definer set search_path = ''
as $$
  select s.site_name,
    case when p_locale = 'en' and jsonb_typeof(row.translations #> '{en,entries,description,value}') = 'string'
        and s.description is not null
      and (row.translations #>> '{en,entries,description,manual}' = 'true' or s.description collate "C" ~ '[А-Яа-яЁё]')
      then coalesce(nullif(row.translations #>> '{en,entries,description,value}', ''), s.description)
      else s.description end,
    s.discord_url, s.telegram_url, s.github_url, s.instagram_url
  from public.get_public_site_settings() s
  join public.site_settings row on row.id = 1;
$$;

revoke all on function public.get_localized_site_settings(text) from public, anon, authenticated;
grant execute on function public.get_localized_site_settings(text) to anon, authenticated;
