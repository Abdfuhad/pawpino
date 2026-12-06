-- Public, read-only projection of a pet for the shareable care card (/share/:petId).
-- security_invoker = false: the view runs as its owner, so anon can read it while pets stays private.
create view public_cards with (security_invoker = false) as
  select id, name, breed, species, sex, age_band, photo_url from pets;
grant select on public_cards to anon, authenticated;
