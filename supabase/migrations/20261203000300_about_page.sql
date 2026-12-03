create type public.about_skill_category as enum (
  'primary_language', 'other_language', 'frontend', 'backend', 'framework', 'library',
  'database', 'infrastructure', 'design', 'development_tool', 'operating_system',
  'environment', 'other'
);
create type public.about_work_type as enum (
  'remote', 'office', 'hybrid', 'freelance', 'independent', 'other'
);

create table public.about_profile (
  id smallint primary key default 1 check (id = 1),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  professional_title text,
  subtitle text,
  description text,
  focus_areas text[] not null default '{}' check (array_position(focus_areas, null) is null),
  status public.project_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.about_skills (
  id uuid primary key default gen_random_uuid(),
  profile_id smallint not null default 1 references public.about_profile (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  category public.about_skill_category not null,
  icon_key text check (icon_key is null or icon_key ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  description text,
  sort_order integer not null default 0 check (sort_order >= 0),
  is_visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.work_experience (
  id uuid primary key default gen_random_uuid(),
  position text not null check (char_length(btrim(position)) between 1 and 160),
  company text,
  location text,
  work_type public.about_work_type,
  start_date date not null check (start_date between date '0001-01-01' and date '9999-12-31'),
  end_date date,
  is_current boolean not null default false,
  description text,
  achievements text[] not null default '{}' check (array_position(achievements, null) is null),
  technologies text[] not null default '{}' check (array_position(technologies, null) is null),
  company_url text check (company_url is null or company_url ~* '^https?://[^[:space:]]+$'),
  sort_order integer check (sort_order >= 0),
  status public.project_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date between start_date and date '9999-12-31'),
  check (not is_current or end_date is null),
  check (status = 'draft' or is_current or end_date is not null)
);

create index about_skills_profile_idx on public.about_skills (profile_id);
create index about_skills_visible_order_idx on public.about_skills (sort_order, name, id) where is_visible;
create index work_experience_published_order_idx
  on public.work_experience (sort_order asc nulls last, start_date desc, id)
  where status = 'published';

create function portfolio_private.set_about_dates()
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
  return new;
end;
$$;

create trigger about_profile_set_dates
before insert or update on public.about_profile
for each row execute function portfolio_private.set_about_dates();

create trigger about_skills_set_dates
before insert or update on public.about_skills
for each row execute function portfolio_private.set_about_dates();

create trigger work_experience_set_dates
before insert or update on public.work_experience
for each row execute function portfolio_private.set_about_dates();

alter table public.about_profile enable row level security;
alter table public.about_skills enable row level security;
alter table public.work_experience enable row level security;

revoke all on table public.about_profile, public.about_skills, public.work_experience from public, anon, authenticated;
grant select on table public.about_profile, public.about_skills, public.work_experience to anon, authenticated;
grant insert, update, delete on table public.about_profile, public.about_skills, public.work_experience to authenticated;

create policy about_profile_read_published on public.about_profile
for select to anon, authenticated using (status = 'published');

create policy about_skills_read_visible on public.about_skills
for select to anon, authenticated using (
  is_visible and exists (
    select 1 from public.about_profile as profile
    where profile.id = about_skills.profile_id and profile.status = 'published'
  )
);

create policy work_experience_read_published on public.work_experience
for select to anon, authenticated using (status = 'published');

create policy about_profile_owner_manage on public.about_profile
for all to authenticated
using ((select portfolio_private.is_owner()))
with check ((select portfolio_private.is_owner()));

create policy about_skills_owner_manage on public.about_skills
for all to authenticated
using ((select portfolio_private.is_owner()))
with check ((select portfolio_private.is_owner()));

create policy work_experience_owner_manage on public.work_experience
for all to authenticated
using ((select portfolio_private.is_owner()))
with check ((select portfolio_private.is_owner()));
