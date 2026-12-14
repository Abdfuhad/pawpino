// @vitest-environment node
vi.setConfig({ testTimeout: 30_000 })
import { ALICE, as, createUser, freshDb } from './pg'

it('tasks default to daily, a weekly task needs a weekday, and the weekday must be 0-6', async () => {
  const db = await freshDb()
  await createUser(db, ALICE)
  const pet = await as(db, ALICE, (q) => q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3') returning id`, [ALICE]))
  const petId = pet.rows[0].id
  const add = (extra: string, vals: unknown[] = []) =>
    as(db, ALICE, (q) => q(`insert into tasks(pet_id, kind, title, scheduled_time${extra ? ', frequency, weekday' : ''}) values ($1, 'medicine', 'Tablet', '09:00'${extra}) returning frequency`, [petId, ...vals]))
  expect((await add('')).rows[0]).toEqual({ frequency: 'daily' })
  expect((await add(", 'weekly', 5")).rows[0]).toEqual({ frequency: 'weekly' })
  await expect(add(", 'weekly', null")).rejects.toThrow()
  await expect(add(", 'weekly', 7")).rejects.toThrow()
  await expect(add(", 'monthly', null")).rejects.toThrow()
})

it('a custom task needs a non-empty list of weekdays between 0 and 6', async () => {
  const db = await freshDb()
  await createUser(db, ALICE)
  const pet = await as(db, ALICE, (q) => q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3') returning id`, [ALICE]))
  const add = (days: string) =>
    as(db, ALICE, (q) => q(`insert into tasks(pet_id, kind, title, scheduled_time, frequency, weekdays) values ($1, 'custom', 'Bath', '10:00', 'custom', ${days}) returning frequency`, [pet.rows[0].id]))
  expect((await add("'{1,5}'")).rows[0]).toEqual({ frequency: 'custom' })
  await expect(add('null')).rejects.toThrow()
  await expect(add("'{}'")).rejects.toThrow()
  await expect(add("'{1,9}'")).rejects.toThrow()
})

it('a once task needs a date', async () => {
  const db = await freshDb()
  await createUser(db, ALICE)
  const pet = await as(db, ALICE, (q) => q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3') returning id`, [ALICE]))
  const add = (date: string) =>
    as(db, ALICE, (q) => q(`insert into tasks(pet_id, kind, title, scheduled_time, frequency, on_date) values ($1, 'custom', 'Vet pickup', '10:00', 'once', ${date}) returning frequency`, [pet.rows[0].id]))
  expect((await add("'2026-12-20'")).rows[0]).toEqual({ frequency: 'once' })
  await expect(add('null')).rejects.toThrow()
})

it('a pet healthy weight range is both numbers or neither, and not backwards', async () => {
  const db = await freshDb()
  await createUser(db, ALICE)
  const set = (vals: string) =>
    as(db, ALICE, (q) => q(`insert into pets(owner_id, name, species, age_band, ideal_kg_min, ideal_kg_max) values ($1, 'Buddy', 'dog', '1_3', ${vals}) returning id`, [ALICE]))
  await set('22, 28')
  await set('null, null')
  await expect(set('22, null')).rejects.toThrow()
  await expect(set('28, 22')).rejects.toThrow()
  await expect(set('0, 5')).rejects.toThrow()
})

it('a pet size class is small, medium or large', async () => {
  const db = await freshDb()
  await createUser(db, ALICE)
  const set = (size: string) =>
    as(db, ALICE, (q) => q(`insert into pets(owner_id, name, species, age_band, size_class) values ($1, 'Buddy', 'dog', '1_3', ${size}) returning id`, [ALICE]))
  await set("'large'")
  await set('null')
  await expect(set("'giant'")).rejects.toThrow()
})
