-- Public read of ONE pet's share card (/share/:petId). The pet's uuid is the capability:
-- no listing is possible, and pets itself stays private behind RLS.
create function public.get_public_card(p_id uuid)
returns table (id uuid, name text, breed text, species species, sex pet_sex, age_band age_band, photo_url text)
language sql security definer stable set search_path = public as $$
  select id, name, breed, species, sex, age_band, photo_url from pets where id = p_id
$$;
revoke all on function public.get_public_card(uuid) from public;
grant execute on function public.get_public_card(uuid) to anon, authenticated;
