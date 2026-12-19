-- Pawpino schema: paste the whole file into Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Generated from supabase/migrations/*.sql (0001_init, 0002_public_cards, 0003_storage, 0004_task_frequency, 0005_task_custom_days, 0006_task_once, 0007_pet_weight_range, 0008_pet_size, 0009_pet_documents, 0010_documents_storage, 0011_document_issued_on).

-- ===== supabase/migrations/0001_init.sql =====
-- Pawpino schema. Every table has RLS; access flows from pet ownership.

create type species as enum ('dog', 'cat', 'other');
create type pet_sex as enum ('male', 'female', 'other');
create type age_band as enum ('under_1', '1_3', '4_7', '8_plus');
create type task_kind as enum ('meal', 'walk', 'medicine', 'custom');
create type log_status as enum ('done', 'skipped');
create type mood as enum ('happy', 'sleepy', 'itchy', 'not_great');
create type symptom_duration as enum ('today', '2_3_days', 'week_plus');
create type moment_kind as enum ('potty', 'water', 'photo');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  phone text,
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'name');
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  name text not null,
  species species not null,
  breed text,
  sex pet_sex not null default 'other',
  age_band age_band not null,
  goals text[] not null default '{}',
  photo_url text,
  walk_goal_min int not null default 30,
  meals_per_day int not null default 2,
  created_at timestamptz not null default now()
);
create index pets_owner_idx on pets (owner_id);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets on delete cascade,
  kind task_kind not null,
  title text not null,
  scheduled_time time not null,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  unique (id, pet_id)
);
create index tasks_pet_idx on tasks (pet_id);

create table task_logs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks on delete cascade,
  pet_id uuid not null references pets on delete cascade,
  done_on date not null,
  status log_status not null,
  done_at timestamptz not null default now(),
  unique (task_id, done_on),
  -- the log's pet must be the task's pet
  foreign key (task_id, pet_id) references tasks (id, pet_id) on delete cascade
);
create index task_logs_pet_day_idx on task_logs (pet_id, done_on);

create table walks (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_s int,
  distance_m int not null default 0,
  stops int not null default 0,
  note text,
  created_at timestamptz not null default now()
);
create index walks_pet_idx on walks (pet_id, started_at desc);

create table walk_moments (
  id uuid primary key default gen_random_uuid(),
  walk_id uuid not null references walks on delete cascade,
  kind moment_kind not null,
  at timestamptz not null default now()
);

create table mood_logs (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets on delete cascade,
  logged_on date not null,
  mood mood not null,
  symptoms text[] not null default '{}',
  duration symptom_duration,
  created_at timestamptz not null default now(),
  unique (pet_id, logged_on)
);

create table vaccines (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets on delete cascade,
  name text not null,
  interval_months int not null,
  last_dose date,
  remind_days_before int not null default 7,
  created_at timestamptz not null default now()
);

create table vet_visits (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets on delete cascade,
  title text not null,
  vet_name text,
  clinic text,
  at timestamptz not null,
  notes text,
  created_at timestamptz not null default now()
);

create table weights (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets on delete cascade,
  measured_on date not null,
  kg numeric(5,2) not null,
  created_at timestamptz not null default now()
);

create table emergency_info (
  pet_id uuid primary key references pets on delete cascade,
  vet_name text,
  vet_phone text,
  allergies text,
  owner_name text,
  owner_phone text,
  lost_mode boolean not null default false
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  body text,
  kind text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on notifications (user_id, created_at desc);

create table saved_tips (
  user_id uuid not null references auth.users on delete cascade,
  tip_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, tip_slug)
);

-- Ownership helper: security definer so child-table policies can check pets without recursing into pets' RLS.
create function public.owns_pet(p uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from pets where id = p and owner_id = auth.uid())
$$;

alter table profiles enable row level security;
alter table pets enable row level security;
alter table tasks enable row level security;
alter table task_logs enable row level security;
alter table walks enable row level security;
alter table walk_moments enable row level security;
alter table mood_logs enable row level security;
alter table vaccines enable row level security;
alter table vet_visits enable row level security;
alter table weights enable row level security;
alter table emergency_info enable row level security;
alter table notifications enable row level security;
alter table saved_tips enable row level security;

create policy "own profile" on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own pets" on pets for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own pet tasks" on tasks for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
create policy "own pet task_logs" on task_logs for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
create policy "own pet walks" on walks for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
create policy "own pet walk_moments" on walk_moments for all
  using (exists (select 1 from walks w where w.id = walk_id and owns_pet(w.pet_id)))
  with check (exists (select 1 from walks w where w.id = walk_id and owns_pet(w.pet_id)));
create policy "own pet mood_logs" on mood_logs for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
create policy "own pet vaccines" on vaccines for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
create policy "own pet vet_visits" on vet_visits for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
create policy "own pet weights" on weights for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
create policy "own pet emergency_info" on emergency_info for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));
create policy "own notifications" on notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own saved_tips" on saved_tips for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ===== supabase/migrations/0002_public_cards.sql =====
-- Public read of ONE pet's share card (/share/:petId). The pet's uuid is the capability:
-- no listing is possible, and pets itself stays private behind RLS.
create function public.get_public_card(p_id uuid)
returns table (id uuid, name text, breed text, species species, sex pet_sex, age_band age_band, photo_url text)
language sql security definer stable set search_path = public as $$
  select id, name, breed, species, sex, age_band, photo_url from pets where id = p_id
$$;
revoke all on function public.get_public_card(uuid) from public;
grant execute on function public.get_public_card(uuid) to anon, authenticated;

-- ===== supabase/migrations/0003_storage.sql =====
-- Pet photos: public read, owners write under <pet_id>/<file>. Skipped by the PGlite tests (no storage schema there).
insert into storage.buckets (id, name, public) values ('pet-photos', 'pet-photos', true)
on conflict (id) do nothing;

-- Public URLs work without a select policy; listing is limited to the pet's owner.
create policy "owners list pet photos" on storage.objects for select to authenticated
  using (bucket_id = 'pet-photos' and owns_pet((storage.foldername(name))[1]::uuid));
create policy "owners upload pet photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'pet-photos' and owns_pet((storage.foldername(name))[1]::uuid));
create policy "owners replace pet photos" on storage.objects for update to authenticated
  using (bucket_id = 'pet-photos' and owns_pet((storage.foldername(name))[1]::uuid));
create policy "owners delete pet photos" on storage.objects for delete to authenticated
  using (bucket_id = 'pet-photos' and owns_pet((storage.foldername(name))[1]::uuid));

-- ===== supabase/migrations/0004_task_frequency.sql =====
-- Tasks repeat daily (meals, walks, most things) or weekly on one weekday (medicine, other).
-- weekday follows JS Date.getDay(): 0 = Sunday ... 6 = Saturday.
alter table tasks
  add column frequency text not null default 'daily' check (frequency in ('daily', 'weekly')),
  add column weekday smallint check (weekday between 0 and 6),
  add constraint tasks_weekly_needs_weekday check (frequency = 'daily' or weekday is not null);

-- ===== supabase/migrations/0005_task_custom_days.sql =====
-- "custom" repeat: a task due on several chosen weekdays (0 = Sunday ... 6 = Saturday).
alter table tasks
  add column weekdays smallint[],
  drop constraint tasks_frequency_check,
  drop constraint tasks_weekly_needs_weekday,
  add constraint tasks_frequency_check check (frequency in ('daily', 'weekly', 'custom')),
  add constraint tasks_weekly_needs_weekday check (frequency <> 'weekly' or weekday is not null),
  add constraint tasks_custom_needs_weekdays check (
    frequency <> 'custom'
    or (weekdays is not null and cardinality(weekdays) > 0 and weekdays <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[])
  );

-- ===== supabase/migrations/0006_task_once.sql =====
-- "once" repeat: a one-off task shown only on on_date.
alter table tasks
  add column on_date date,
  drop constraint tasks_frequency_check,
  add constraint tasks_frequency_check check (frequency in ('daily', 'weekly', 'custom', 'once')),
  add constraint tasks_once_needs_date check (frequency <> 'once' or on_date is not null);

-- ===== supabase/migrations/0007_pet_weight_range.sql =====
-- The healthy weight range for a pet (kg), set by the owner from their vet's advice. Both or neither.
alter table pets
  add column ideal_kg_min numeric(5,2),
  add column ideal_kg_max numeric(5,2),
  add constraint pets_ideal_range check (
    (ideal_kg_min is null and ideal_kg_max is null)
    or (ideal_kg_min is not null and ideal_kg_max is not null and ideal_kg_min > 0 and ideal_kg_max >= ideal_kg_min)
  );

-- ===== supabase/migrations/0008_pet_size.sql =====
-- Dog size class (adult weight: small under 10 kg, medium 10-25 kg, large over 25 kg), used to pick a typical weight range.
alter table pets add column size_class text check (size_class in ('small', 'medium', 'large'));

-- ===== supabase/migrations/0009_pet_documents.sql =====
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

-- ===== supabase/migrations/0010_documents_storage.sql =====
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

-- ===== supabase/migrations/0011_document_issued_on.sql =====
-- When the document was issued; for a vaccination certificate this is the vaccination date.
alter table pet_documents add column issued_on date;
