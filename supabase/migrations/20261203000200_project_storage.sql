insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-projects', 'portfolio-projects', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
);

-- Storage owns its schema and enables RLS on storage.objects.
do $$
begin
  if not (select relrowsecurity from pg_catalog.pg_class where oid = 'storage.objects'::regclass) then
    raise exception 'Storage object RLS must be enabled';
  end if;
end;
$$;
create policy portfolio_read_published_assets on storage.objects
for select to anon, authenticated
using (
  bucket_id = 'portfolio-projects'
  and storage.allow_only_operation('object.get_authenticated')
  and exists (
    select 1 from public.projects as project
    where project.id = (regexp_match(storage.objects.name, '^projects/([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})/'))[1]::uuid
      and project.status = 'published'
      and (
        project.cover_image = storage.objects.name
        or project.gallery @> jsonb_build_array(jsonb_build_object('path', storage.objects.name))
      )
  )
);

create policy portfolio_owner_read_assets on storage.objects
for select to authenticated
using (
  bucket_id = 'portfolio-projects'
  and (select portfolio_private.is_owner())
  and storage.allow_any_operation(array['object.get_authenticated', 'object.get_authenticated_info', 'object.head_authenticated_info', 'object.list', 'object.list_v2', 'object.upload', 'object.upload_update', 'object.delete', 'object.delete_many', 'object.move'])
);

create policy portfolio_owner_upload_assets on storage.objects
for insert to authenticated
with check (
  bucket_id = 'portfolio-projects'
  and (select portfolio_private.is_owner())
  and name ~ '^projects/[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}/(cover|gallery)/[a-z0-9][a-z0-9_-]{0,95}\.(jpg|jpeg|png|webp|avif)$'
);

create policy portfolio_owner_update_assets on storage.objects
for update to authenticated
using (bucket_id = 'portfolio-projects' and (select portfolio_private.is_owner()))
with check (
  bucket_id = 'portfolio-projects'
  and (select portfolio_private.is_owner())
  and name ~ '^projects/[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}/(cover|gallery)/[a-z0-9][a-z0-9_-]{0,95}\.(jpg|jpeg|png|webp|avif)$'
);

create policy portfolio_owner_delete_assets on storage.objects
for delete to authenticated
using (bucket_id = 'portfolio-projects' and (select portfolio_private.is_owner()));
