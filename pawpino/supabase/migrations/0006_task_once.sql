-- "once" repeat: a one-off task shown only on on_date.
alter table tasks
  add column on_date date,
  drop constraint tasks_frequency_check,
  add constraint tasks_frequency_check check (frequency in ('daily', 'weekly', 'custom', 'once')),
  add constraint tasks_once_needs_date check (frequency <> 'once' or on_date is not null);
