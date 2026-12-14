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
