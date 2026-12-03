create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  site_name text not null check (char_length(btrim(site_name)) between 1 and 32),
  description text check (char_length(description) <= 240),
  discord_url text check (discord_url ~* '^https://[^[:space:]]+$'),
  discord_visible boolean not null default false check (not discord_visible or discord_url is not null),
  telegram_url text check (telegram_url ~* '^https://[^[:space:]]+$'),
  telegram_visible boolean not null default false check (not telegram_visible or telegram_url is not null),
  github_url text check (github_url ~* '^https://[^[:space:]]+$'),
  github_visible boolean not null default false check (not github_visible or github_url is not null),
  instagram_url text check (instagram_url ~* '^https://[^[:space:]]+$'),
  instagram_visible boolean not null default false check (not instagram_visible or instagram_url is not null),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger site_settings_set_dates
before insert or update on public.site_settings
for each row execute function portfolio_private.set_about_dates();

alter table public.site_settings enable row level security;
revoke all on table public.site_settings from public, anon, authenticated;
grant select, insert, update on table public.site_settings to authenticated;

create policy site_settings_owner_manage on public.site_settings
for all to authenticated
using ((select portfolio_private.is_owner()))
with check ((select portfolio_private.is_owner()));

create function public.get_public_site_settings()
returns table (
  site_name text, description text, discord_url text, telegram_url text,
  github_url text, instagram_url text
)
language sql
stable
security definer
set search_path = ''
as $$
  select site_name, description,
    case when discord_visible then discord_url end,
    case when telegram_visible then telegram_url end,
    case when github_visible then github_url end,
    case when instagram_visible then instagram_url end
  from public.site_settings where id = 1;
$$;

revoke all on function public.get_public_site_settings() from public, anon, authenticated;
grant execute on function public.get_public_site_settings() to anon, authenticated;
