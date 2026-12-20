// @vitest-environment node
vi.setConfig({ testTimeout: 30_000 })
import { ALICE, BOB, as, createUser, freshDb } from './pg'

const CAROL = '00000000-0000-0000-0000-00000000000c'

/** Alice owns Buddy (with a task, a vaccine and emergency info) and has an invite out for him. */
async function setup() {
  const db = await freshDb()
  await createUser(db, ALICE, 'Alice'); await createUser(db, BOB, 'Bob'); await createUser(db, CAROL, 'Carol')
  const seed = await as(db, ALICE, async (q) => {
    const pet = await q<{ id: string }>(`insert into pets(owner_id, name, species, age_band) values ($1, 'Buddy', 'dog', '1_3') returning id`, [ALICE])
    const petId = pet.rows[0].id
    const task = await q<{ id: string }>(`insert into tasks(pet_id, kind, title, scheduled_time) values ($1, 'meal', 'Breakfast', '08:00') returning id`, [petId])
    await q(`insert into vaccines(pet_id, name, interval_months) values ($1, 'Rabies', 12)`, [petId])
    await q(`insert into emergency_info(pet_id, vet_name) values ($1, 'Dr Vet')`, [petId])
    await q(`insert into pet_documents(pet_id, kind, title, file_path, file_name, mime_type, size_bytes) values ($1, 'other', 'Secret', 'x', 'x.pdf', 'application/pdf', 1)`, [petId])
    const invite = await q<{ token: string }>(`insert into pet_invites(pet_id) values ($1) returning token`, [petId])
    return { petId, taskId: task.rows[0].id, token: invite.rows[0].token }
  })
  return { db, ...seed }
}
const count = (db: Awaited<ReturnType<typeof freshDb>>, uid: string, table: string) =>
  as(db, uid, (q) => q<{ n: number }>(`select count(*)::int as n from ${table}`)).then((r) => r.rows[0].n)

describe('family sharing', () => {
  it('a member can read the pet, reminders, medical info and emergency card', async () => {
    const { db, token } = await setup()
    await as(db, BOB, (q) => q(`select join_pet($1)`, [token]))
    for (const t of ['pets', 'tasks', 'vaccines', 'emergency_info']) expect(await count(db, BOB, t)).toBe(1)
  })

  it('a member can log care actions but cannot edit the pet, reminders, medical info or documents', async () => {
    const { db, token, petId, taskId } = await setup()
    await as(db, BOB, (q) => q(`select join_pet($1)`, [token]))
    await as(db, BOB, (q) => q(`insert into task_logs(task_id, pet_id, done_on, status) values ($1, $2, current_date, 'done')`, [taskId, petId]))
    await as(db, BOB, (q) => q(`insert into walks(pet_id, started_at) values ($1, now())`, [petId]))
    await expect(as(db, BOB, (q) => q(`insert into tasks(pet_id, kind, title, scheduled_time) values ($1, 'meal', 'Sneaky', '09:00')`, [petId]))).rejects.toThrow(/row-level security/)
    await expect(as(db, BOB, (q) => q(`insert into vaccines(pet_id, name, interval_months) values ($1, 'Nope', 12)`, [petId]))).rejects.toThrow(/row-level security/)
    await as(db, BOB, (q) => q(`update pets set name = 'Hacked' where id = $1`, [petId]))
    await as(db, BOB, (q) => q(`delete from pets where id = $1`, [petId]))
    const pet = await db.query<{ name: string }>(`select name from pets where id = $1`, [petId])
    expect(pet.rows[0].name).toBe('Buddy')
    expect(await count(db, BOB, 'pet_documents')).toBe(0)
    expect(await count(db, BOB, 'pet_invites')).toBe(0)
  })

  it('a stranger sees nothing and cannot join with a bad or expired token', async () => {
    const { db, token, petId } = await setup()
    expect(await count(db, CAROL, 'pets')).toBe(0)
    await expect(as(db, CAROL, (q) => q(`select join_pet($1)`, ['00000000-0000-0000-0000-000000000001']))).rejects.toThrow(/no longer valid/)
    await db.query(`update pet_invites set expires_at = now() - interval '1 minute' where pet_id = $1`, [petId])
    await expect(as(db, CAROL, (q) => q(`select join_pet($1)`, [token]))).rejects.toThrow(/no longer valid/)
  })

  it('the owner cannot join their own pet, and nobody can add themselves directly', async () => {
    const { db, token, petId } = await setup()
    await expect(as(db, ALICE, (q) => q(`select join_pet($1)`, [token]))).rejects.toThrow(/already your pet/)
    await expect(as(db, CAROL, (q) => q(`insert into pet_members(pet_id, user_id) values ($1, $2)`, [petId, CAROL]))).rejects.toThrow(/row-level security/)
  })

  it('previews an invite without listing anything', async () => {
    const { db, token } = await setup()
    const r = await as(db, BOB, (q) => q<{ pet_name: string; owner_name: string }>(`select * from preview_invite($1)`, [token]))
    expect(r.rows[0]).toMatchObject({ pet_name: 'Buddy', owner_name: 'Alice' })
  })

  it('the owner lists members by name and can remove one; a member can leave', async () => {
    const { db, token, petId } = await setup()
    await as(db, BOB, (q) => q(`select join_pet($1)`, [token]))
    await as(db, CAROL, (q) => q(`select join_pet($1)`, [token]))
    const list = await as(db, ALICE, (q) => q<{ display_name: string }>(`select * from list_pet_members($1)`, [petId]))
    expect(list.rows.map((m) => m.display_name).sort()).toEqual(['Bob', 'Carol'])
    expect((await as(db, BOB, (q) => q(`select * from list_pet_members($1)`, [petId]))).rows).toHaveLength(0)
    await as(db, ALICE, (q) => q(`delete from pet_members where pet_id = $1 and user_id = $2`, [petId, BOB]))
    expect(await count(db, BOB, 'pets')).toBe(0)
    await as(db, CAROL, (q) => q(`delete from pet_members where pet_id = $1 and user_id = $2`, [petId, CAROL]))
    expect(await count(db, CAROL, 'pets')).toBe(0)
  })

  it("a member cannot remove another member", async () => {
    const { db, token, petId } = await setup()
    await as(db, BOB, (q) => q(`select join_pet($1)`, [token]))
    await as(db, CAROL, (q) => q(`select join_pet($1)`, [token]))
    await as(db, BOB, (q) => q(`delete from pet_members where user_id = $1`, [CAROL]))
    expect((await as(db, ALICE, (q) => q(`select * from list_pet_members($1)`, [petId]))).rows).toHaveLength(2)
  })
})
