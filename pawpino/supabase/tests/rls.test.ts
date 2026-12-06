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
