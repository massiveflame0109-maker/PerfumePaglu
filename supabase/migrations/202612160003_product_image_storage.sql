insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "PerfumePaglu product image public reads"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');

create policy "PerfumePaglu admins upload product images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and public.has_role((select auth.uid()), 'admin')
  );

create policy "PerfumePaglu admins update product images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'product-images'
    and public.has_role((select auth.uid()), 'admin')
  )
  with check (
    bucket_id = 'product-images'
    and public.has_role((select auth.uid()), 'admin')
  );

create policy "PerfumePaglu admins delete product images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'product-images'
    and public.has_role((select auth.uid()), 'admin')
  );
