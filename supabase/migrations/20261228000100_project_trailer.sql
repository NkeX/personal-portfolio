alter table public.projects
  add column trailer_url text,
  add constraint projects_trailer_url check (
    trailer_url is null or trailer_url ~ '^https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}$'
  );
