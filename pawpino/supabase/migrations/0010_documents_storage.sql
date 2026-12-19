-- Private bucket for pet documents: no public URLs, owners read through signed links. Files live under <pet_id>/<file>.
-- Skipped by the PGlite tests (no storage schema there).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pet-documents', 'pet-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic'])
on conflict (id) do nothing;

create policy "owners read pet documents" on storage.objects for select to authenticated
  using (bucket_id = 'pet-documents' and owns_pet((storage.foldername(name))[1]::uuid));
create policy "owners upload pet documents" on storage.objects for insert to authenticated
  with check (bucket_id = 'pet-documents' and owns_pet((storage.foldername(name))[1]::uuid));
create policy "owners delete pet documents" on storage.objects for delete to authenticated
  using (bucket_id = 'pet-documents' and owns_pet((storage.foldername(name))[1]::uuid));
