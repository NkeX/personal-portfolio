-- Localized text is attached to existing rows and inherits their RLS.
alter table public.projects
  add column translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object'),
  add column seo_title text check (char_length(seo_title) <= 100),
  add column seo_description text check (char_length(seo_description) <= 240);
alter table public.about_profile add column translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object');
alter table public.about_skills add column translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object');
alter table public.work_experience add column translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object');
alter table public.site_settings add column translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object');

create function public.get_localized_site_settings(p_locale text)
returns table (site_name text, description text, discord_url text, telegram_url text, github_url text, instagram_url text)
language sql stable security definer set search_path = ''
as $$
  select s.site_name,
    case when p_locale = 'en' and jsonb_typeof(row.translations #> '{en,entries,description,value}') = 'string'
      then coalesce(nullif(row.translations #>> '{en,entries,description,value}', ''), s.description)
      else s.description end,
    s.discord_url, s.telegram_url, s.github_url, s.instagram_url
  from public.get_public_site_settings() s
  join public.site_settings row on row.id = 1;
$$;

revoke all on function public.get_localized_site_settings(text) from public, anon, authenticated;
grant execute on function public.get_localized_site_settings(text) to anon, authenticated;
