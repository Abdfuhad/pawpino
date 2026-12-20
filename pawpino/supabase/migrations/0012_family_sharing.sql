-- Family sharing. The pet's creator (pets.owner_id) is its admin. Members join with an invite link/QR and can
-- read the pet, its reminders, medical info and emergency card, and log care (task logs, walks, mood).
-- They cannot edit anything else, see documents, or manage members. Documents stay owner-only.

create table pet_members (
  pet_id uuid not null references pets on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (pet_id, user_id)
);
create index pet_members_user_idx on pet_members (user_id);

-- One live invite per pet: making a new link replaces the old one, which revokes it.
create table pet_invites (
  pet_id uuid primary key references pets on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  expires_at timestamptz not null default now() + interval '7 days'
);

alter table pet_members enable row level security;
alter table pet_invites enable row level security;

create function public.is_pet_member(p uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from pet_members where pet_id = p and user_id = auth.uid())
$$;
create function public.can_access_pet(p uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select owns_pet(p) or is_pet_member(p)
$$;

-- Members are added only by join_pet(); nobody inserts a row directly.
create policy "see members" on pet_members for select using (user_id = auth.uid() or owns_pet(pet_id));
create policy "remove or leave" on pet_members for delete using (user_id = auth.uid() or owns_pet(pet_id));
create policy "owner manages invite" on pet_invites for all using (owns_pet(pet_id)) with check (owns_pet(pet_id));

-- pets: family reads, only the owner writes.
drop policy "own pets" on pets;
create policy "family reads pets" on pets for select using (owner_id = auth.uid() or is_pet_member(id));
create policy "owner adds pets" on pets for insert with check (owner_id = auth.uid());
create policy "owner edits pets" on pets for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owner deletes pets" on pets for delete using (owner_id = auth.uid());

-- Reminders, medical and emergency info: family reads, only the owner writes.
do $$ declare t text; begin
  foreach t in array array['tasks', 'vaccines', 'vet_visits', 'weights', 'emergency_info'] loop
    execute format('drop policy %I on %I', 'own pet ' || t, t);
    execute format('create policy %I on %I for select using (can_access_pet(pet_id))', 'family reads ' || t, t);
    execute format('create policy %I on %I for insert with check (owns_pet(pet_id))', 'owner adds ' || t, t);
    execute format('create policy %I on %I for update using (owns_pet(pet_id)) with check (owns_pet(pet_id))', 'owner edits ' || t, t);
    execute format('create policy %I on %I for delete using (owns_pet(pet_id))', 'owner deletes ' || t, t);
  end loop;
  -- Care actions: the whole family reads and writes.
  foreach t in array array['task_logs', 'walks', 'mood_logs'] loop
    execute format('drop policy %I on %I', 'own pet ' || t, t);
    execute format('create policy %I on %I for all using (can_access_pet(pet_id)) with check (can_access_pet(pet_id))', 'family ' || t, t);
  end loop;
end $$;

drop policy "own pet walk_moments" on walk_moments;
create policy "family walk_moments" on walk_moments for all
  using (exists (select 1 from walks w where w.id = walk_id and can_access_pet(w.pet_id)))
  with check (exists (select 1 from walks w where w.id = walk_id and can_access_pet(w.pet_id)));

-- What the join screen shows before someone accepts. The token is the capability.
create function public.preview_invite(p_token uuid)
returns table (pet_name text, species species, photo_url text, owner_name text)
language sql security definer stable set search_path = public as $$
  select p.name, p.species, p.photo_url, pr.display_name
  from pet_invites i join pets p on p.id = i.pet_id left join profiles pr on pr.id = p.owner_id
  where i.token = p_token and i.expires_at > now()
$$;

create function public.join_pet(p_token uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_pet uuid;
begin
  if auth.uid() is null then raise exception 'Log in to join a family'; end if;
  select pet_id into v_pet from pet_invites where token = p_token and expires_at > now();
  if v_pet is null then raise exception 'This invite link has expired or is no longer valid'; end if;
  if owns_pet(v_pet) then raise exception 'This is already your pet'; end if;
  insert into pet_members (pet_id, user_id) values (v_pet, auth.uid()) on conflict do nothing;
  return v_pet;
end $$;

-- Owner-only: members with their names (profiles are private, so this reads them on the owner's behalf).
create function public.list_pet_members(p_pet uuid)
returns table (user_id uuid, display_name text, joined_at timestamptz)
language sql security definer stable set search_path = public as $$
  select m.user_id, pr.display_name, m.joined_at
  from pet_members m left join profiles pr on pr.id = m.user_id
  where m.pet_id = p_pet and owns_pet(p_pet)
  order by m.joined_at
$$;

revoke all on function public.preview_invite(uuid), public.join_pet(uuid), public.list_pet_members(uuid) from public, anon;
grant execute on function public.preview_invite(uuid), public.join_pet(uuid), public.list_pet_members(uuid) to authenticated;
