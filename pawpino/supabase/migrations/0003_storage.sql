-- Pet photos: public read, owners write under <pet_id>/<file>. Skipped by the PGlite tests (no storage schema there).
insert into storage.buckets (id, name, public) values ('pet-photos', 'pet-photos', true)
on conflict (id) do nothing;

create policy "pet photos are public" on storage.objects for select using (bucket_id = 'pet-photos');
create policy "owners upload pet photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'pet-photos' and owns_pet((storage.foldername(name))[1]::uuid));
create policy "owners replace pet photos" on storage.objects for update to authenticated
  using (bucket_id = 'pet-photos' and owns_pet((storage.foldername(name))[1]::uuid));
create policy "owners delete pet photos" on storage.objects for delete to authenticated
  using (bucket_id = 'pet-photos' and owns_pet((storage.foldername(name))[1]::uuid));
