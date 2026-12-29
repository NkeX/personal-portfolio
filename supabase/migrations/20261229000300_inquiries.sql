-- Messages and orders for the owner. The form comes with the new home page and writes through submit_inquiry.
create table public.inquiries (
  id uuid primary key,
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  kind text not null check (kind in ('question', 'order')),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 80),
  contact text not null check (contact = btrim(contact) and char_length(contact) between 3 and 200),
  message text not null check (message = btrim(message) and char_length(message) between 1 and 3000),
  locale text not null check (locale in ('ru', 'en')),
  status text not null default 'new' check (status in ('new', 'in_progress', 'done')),
  note text check (char_length(note) <= 2000)
);
create index inquiries_created_at_idx on public.inquiries (created_at desc);
alter table public.inquiries enable row level security;
revoke all on table public.inquiries from public, anon, authenticated;
grant select, delete, update (status, note) on table public.inquiries to authenticated;
create policy inquiries_owner_manage on public.inquiries for all to authenticated
using ((select portfolio_private.is_owner()))
with check ((select portfolio_private.is_owner()));

-- The form makes the id, so a repeated send is stored once. Returns false when nothing was accepted.
create function public.submit_inquiry(p_id uuid, p_kind text, p_name text, p_contact text, p_message text, p_locale text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('nkex.inquiries', 0));
  if exists (select 1 from public.inquiries where id = p_id) then return true; end if;
  if (select count(*) from public.inquiries where created_at > now() - interval '1 hour') >= 30 then return false; end if;
  insert into public.inquiries (id, kind, name, contact, message, locale)
  values (p_id, p_kind, btrim(p_name), btrim(p_contact), btrim(p_message), p_locale);
  return true;
exception when check_violation or not_null_violation then
  return false;
end;
$$;

-- A message that could not be sent stays pending and goes out with the next inquiry.
create function public.pending_inquiries()
returns table (id uuid, kind text, name text, contact text, message text, locale text)
language sql stable security definer set search_path = ''
as $$
  select i.id, i.kind, i.name, i.contact, i.message, i.locale from public.inquiries i
  where i.notified_at is null order by i.created_at limit 10;
$$;

create function public.mark_inquiry_notified(p_id uuid)
returns void language sql security definer set search_path = ''
as $$
  update public.inquiries set notified_at = now() where id = p_id and notified_at is null;
$$;

revoke all on function public.submit_inquiry(uuid, text, text, text, text, text), public.pending_inquiries(),
  public.mark_inquiry_notified(uuid) from public, anon, authenticated;
grant execute on function public.submit_inquiry(uuid, text, text, text, text, text), public.pending_inquiries(),
  public.mark_inquiry_notified(uuid) to nkex_runtime;
