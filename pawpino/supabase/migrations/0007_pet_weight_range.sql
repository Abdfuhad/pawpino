-- The healthy weight range for a pet (kg), set by the owner from their vet's advice. Both or neither.
alter table pets
  add column ideal_kg_min numeric(5,2),
  add column ideal_kg_max numeric(5,2),
  add constraint pets_ideal_range check (
    (ideal_kg_min is null and ideal_kg_max is null)
    or (ideal_kg_min is not null and ideal_kg_max is not null and ideal_kg_min > 0 and ideal_kg_max >= ideal_kg_min)
  );
