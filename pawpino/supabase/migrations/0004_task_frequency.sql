-- Tasks repeat daily (meals, walks, most things) or weekly on one weekday (medicine, other).
-- weekday follows JS Date.getDay(): 0 = Sunday ... 6 = Saturday.
alter table tasks
  add column frequency text not null default 'daily' check (frequency in ('daily', 'weekly')),
  add column weekday smallint check (weekday between 0 and 6),
  add constraint tasks_weekly_needs_weekday check (frequency = 'daily' or weekday is not null);
