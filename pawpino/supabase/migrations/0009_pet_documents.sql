-- Pet paperwork: vaccination certificates, import/ID papers (microchip, pedigree, permits). The files live in the private pet-documents bucket.
create table pet_documents (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets on delete cascade,
  kind text not null check (kind in ('vaccination', 'import_id', 'other')),
  title text not null check (length(trim(title)) > 0),
  expires_on date,
  file_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes integer not null check (size_bytes > 0),
  created_at timestamptz not null default now()
);

create index pet_documents_pet_id_idx on pet_documents (pet_id);
alter table pet_documents enable row level security;
create policy "own pet documents" on pet_documents for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
