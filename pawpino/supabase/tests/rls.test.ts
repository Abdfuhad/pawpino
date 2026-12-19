// @vitest-environment node
vi.setConfig({ testTimeout: 30_000 })
import { ALICE, BOB, as, createUser, freshDb } from './pg'

describe('row level security', () => {
  it("bob cannot see alice's pet, alice can", async () => {
    const db = await freshDb()
    await createUser(db, ALICE, 'Alice')
    await createUser(db, BOB, 'Bob')
    await as(db, ALICE, (q) =>
      q(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3')`, [ALICE]),
    )
    const bob = await as(db, BOB, (q) => q<{ n: number }>(`select count(*)::int as n from pets`))
    const alice = await as(db, ALICE, (q) => q<{ n: number }>(`select count(*)::int as n from pets`))
    expect(bob.rows[0].n).toBe(0)
    expect(alice.rows[0].n).toBe(1)
  })

  it('creating an auth user creates a profile with the display name', async () => {
    const db = await freshDb()
    await createUser(db, ALICE, 'Asha')
    const r = await db.query<{ display_name: string }>(`select display_name from profiles where id = $1`, [ALICE])
    expect(r.rows[0]?.display_name).toBe('Asha')
  })

  it('child rows follow pet ownership', async () => {
    const db = await freshDb()
    await createUser(db, ALICE); await createUser(db, BOB)
    const pet = await as(db, ALICE, (q) =>
      q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3') returning id`, [ALICE]),
    )
    const petId = pet.rows[0].id
    await as(db, ALICE, (q) => q(`insert into tasks(pet_id, kind, title, scheduled_time) values ($1, 'meal', 'Breakfast', '08:00')`, [petId]))
    await expect(
      as(db, BOB, (q) => q(`insert into tasks(pet_id, kind, title, scheduled_time) values ($1, 'meal', 'Sneaky', '08:00')`, [petId])),
    ).rejects.toThrow(/row-level security/)
    const bob = await as(db, BOB, (q) => q<{ n: number }>(`select count(*)::int as n from tasks`))
    expect(bob.rows[0].n).toBe(0)
  })
})

it("a task log cannot point at another pet's task", async () => {
  const db = await freshDb()
  await createUser(db, ALICE); await createUser(db, BOB)
  const mk = (uid: string) =>
    as(db, uid, async (q) => {
      const pet = await q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'P', 'dog', '1_3') returning id`, [uid])
      const task = await q<{ id: string }>(`insert into tasks(pet_id, kind, title, scheduled_time) values ($1, 'meal', 'T', '08:00') returning id`, [pet.rows[0].id])
      return { petId: pet.rows[0].id, taskId: task.rows[0].id }
    })
  const alice = await mk(ALICE)
  const bob = await mk(BOB)
  await expect(
    as(db, BOB, (q) => q(`insert into task_logs(task_id, pet_id, done_on, status) values ($1, $2, current_date, 'done')`, [alice.taskId, bob.petId])),
  ).rejects.toThrow(/foreign key|row-level security/)
})

it('anon can fetch one public card by id but cannot list pets or cards', async () => {
  const db = await freshDb()
  await createUser(db, ALICE)
  const pet = await as(db, ALICE, (q) => q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3') returning id`, [ALICE]))
  const card = await as(db, null, (q) => q<{ name: string }>(`select name from get_public_card($1)`, [pet.rows[0].id]))
  const pets = await as(db, null, (q) => q<{ n: number }>(`select count(*)::int as n from pets`))
  expect(card.rows.map((r) => r.name)).toEqual(['Buddy'])
  expect(pets.rows[0].n).toBe(0)
  await expect(as(db, null, (q) => q(`select * from public_cards`))).rejects.toThrow(/does not exist/)
})

describe('pet documents', () => {
  it("only the pet's owner can read or add documents", async () => {
    const db = await freshDb()
    await createUser(db, ALICE); await createUser(db, BOB)
    const pet = await as(db, ALICE, (q) => q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3') returning id`, [ALICE]))
    const petId = pet.rows[0].id
    const insert = `insert into pet_documents(pet_id, kind, title, file_path, file_name, mime_type, size_bytes) values ($1, 'vaccination', 'Rabies', $2, 'r.pdf', 'application/pdf', 10)`
    await as(db, ALICE, (q) => q(insert, [petId, `${petId}/r.pdf`]))
    await expect(as(db, BOB, (q) => q(insert, [petId, `${petId}/x.pdf`]))).rejects.toThrow(/row-level security/)
    const bob = await as(db, BOB, (q) => q<{ n: number }>(`select count(*)::int as n from pet_documents`))
    expect(bob.rows[0].n).toBe(0)
  })

  it('rejects an unknown kind and a blank title', async () => {
    const db = await freshDb()
    await createUser(db, ALICE)
    const pet = await as(db, ALICE, (q) => q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3') returning id`, [ALICE]))
    const bad = (kind: string, title: string) => as(db, ALICE, (q) => q(`insert into pet_documents(pet_id, kind, title, file_path, file_name, mime_type, size_bytes) values ($1, $2, $3, 'p', 'f', 'application/pdf', 1)`, [pet.rows[0].id, kind, title]))
    await expect(bad('passport', 'x')).rejects.toThrow()
    await expect(bad('other', '  ')).rejects.toThrow()
  })
})
