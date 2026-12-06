-- Demo account: demo@pawpino.app / pawpino123, with Buddy from the artboards.
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'demo@pawpino.app', crypt('pawpino123', gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{"name":"Asha"}', now(), now());

insert into pets (id, owner_id, name, species, breed, sex, age_band, goals, walk_goal_min, meals_per_day)
values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Buddy', 'dog', 'Golden retriever', 'male', '1_3',
  '{care_reminders,health_tracking}', 30, 2);

insert into tasks (pet_id, kind, title, scheduled_time, sort) values
  ('22222222-2222-2222-2222-222222222222', 'meal', 'Breakfast', '08:00', 0),
  ('22222222-2222-2222-2222-222222222222', 'walk', 'Morning walk', '08:30', 1),
  ('22222222-2222-2222-2222-222222222222', 'meal', 'Dinner', '18:30', 2);

insert into vaccines (pet_id, name, interval_months, last_dose) values
  ('22222222-2222-2222-2222-222222222222', 'Rabies', 12, '2025-12-02'),
  ('22222222-2222-2222-2222-222222222222', 'DHPP', 12, '2026-03-09'),
  ('22222222-2222-2222-2222-222222222222', 'Leptospirosis', 12, null),
  ('22222222-2222-2222-2222-222222222222', 'Kennel cough', 12, null);

insert into weights (pet_id, measured_on, kg) values
  ('22222222-2222-2222-2222-222222222222', current_date - 35, 24.2),
  ('22222222-2222-2222-2222-222222222222', current_date, 24.5);

insert into emergency_info (pet_id, vet_name, vet_phone, allergies, owner_name, owner_phone)
values ('22222222-2222-2222-2222-222222222222', 'Dr. Rao', '98765 43210', 'Chicken, dust', 'Asha', '91234 56789');

insert into vet_visits (pet_id, title, vet_name, clinic, at) values
  ('22222222-2222-2222-2222-222222222222', 'Rabies shot', 'Dr. Rao', 'Happy Paws Clinic', '2026-12-05 10:30+05:30'),
  ('22222222-2222-2222-2222-222222222222', 'Yearly check-up', 'Dr. Rao', 'Happy Paws Clinic', '2026-03-09 11:00+05:30'),
  ('22222222-2222-2222-2222-222222222222', 'Skin check', 'Dr. Shah', 'Happy Paws Clinic', '2025-08-14 16:00+05:30');
