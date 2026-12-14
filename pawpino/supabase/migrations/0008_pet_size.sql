-- Dog size class (adult weight: small under 10 kg, medium 10-25 kg, large over 25 kg), used to pick a typical weight range.
alter table pets add column size_class text check (size_class in ('small', 'medium', 'large'));
