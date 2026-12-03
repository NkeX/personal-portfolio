create schema if not exists portfolio_private;

revoke all on schema portfolio_private from public, anon, authenticated;
grant usage on schema portfolio_private to authenticated;

create table portfolio_private.owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null references auth.users (id) on delete cascade
);

alter table portfolio_private.owner enable row level security;
revoke all on table portfolio_private.owner from public, anon, authenticated;

create function portfolio_private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from portfolio_private.owner where user_id = (select auth.uid())
  );
$$;

revoke all on function portfolio_private.is_owner() from public, anon, authenticated;
grant execute on function portfolio_private.is_owner() to authenticated;

create type public.project_status as enum ('draft', 'published');

create function portfolio_private.valid_asset_path(asset_path text, project_id uuid, asset_kind text)
returns boolean
language sql
immutable
strict
set search_path = ''
as $$
  select asset_path ~ (
    '^projects/' || project_id::text || '/' || asset_kind ||
    '/[a-z0-9][a-z0-9_-]{0,95}\.(jpg|jpeg|png|webp|avif)$'
  );
$$;

create function portfolio_private.valid_gallery(items jsonb, project_id uuid)
returns boolean
language sql
immutable
strict
set search_path = ''
as $$
  select case when jsonb_typeof(items) <> 'array' then false else
    not exists (
      select 1 from jsonb_array_elements(items) as entry(item)
      where jsonb_typeof(item) is distinct from 'object'
         or jsonb_typeof(item -> 'path') is distinct from 'string'
         or jsonb_typeof(item -> 'alt') is distinct from 'string'
         or not portfolio_private.valid_asset_path(item ->> 'path', project_id, 'gallery')
    )
    and (
      select count(*) = count(distinct item ->> 'path')
      from jsonb_array_elements(items) as entry(item)
    )
  end;
$$;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 100),
  slug text not null unique check (char_length(slug) <= 120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text not null check (char_length(btrim(short_description)) between 10 and 240),
  description text,
  cover_image text,
  gallery jsonb not null default '[]'::jsonb,
  category text check (category is null or (category = btrim(category) and char_length(category) between 1 and 80)),
  technologies text[] not null default '{}',
  project_url text check (project_url is null or project_url ~* '^https?://[^[:space:]]+$'),
  is_featured boolean not null default false,
  status public.project_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_cover_path check (
    cover_image is null or portfolio_private.valid_asset_path(cover_image, id, 'cover')
  ),
  constraint projects_gallery_paths check (portfolio_private.valid_gallery(gallery, id)),
  constraint projects_technology_items check (array_position(technologies, null) is null),
  constraint projects_publication_date check ((status = 'published') = (published_at is not null))
);

create function portfolio_private.set_project_dates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := statement_timestamp();

  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
  else
    new.created_at := new.updated_at;
  end if;

  if new.status = 'draft' then
    new.published_at := null;
  elsif tg_op = 'UPDATE' and old.status = 'published' then
    new.published_at := old.published_at;
  else
    new.published_at := new.updated_at;
  end if;

  return new;
end;
$$;

create trigger projects_set_dates
before insert or update on public.projects
for each row execute function portfolio_private.set_project_dates();

create index projects_published_order_idx on public.projects (published_at desc, id)
where status = 'published';

alter table public.projects enable row level security;

revoke all on table public.projects from public, anon, authenticated;
grant select on table public.projects to anon, authenticated;
grant insert, update, delete on table public.projects to authenticated;

create policy projects_read_published on public.projects
for select to anon, authenticated using (status = 'published');

create policy projects_owner_manage on public.projects
for all to authenticated
using ((select portfolio_private.is_owner()))
with check ((select portfolio_private.is_owner()));
