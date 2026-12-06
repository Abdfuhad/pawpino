import { generateNotifications } from './generate'

const pet = { id: 'p1', name: 'Buddy' } as never
const rabies = { id: 'v1', name: 'Rabies', interval_months: 12, last_dose: '2025-12-02', remind_days_before: 7 } as never
const input = { pet, vaccines: [rabies], streak: 0, today: '2026-11-28', existing: [] }

it('notices a due-soon vaccine', () => {
  const out = generateNotifications(input)
  expect(out).toEqual([expect.objectContaining({ kind: 'vaccine', title: 'Rabies shot due soon' })])
})

it('skips a notice that already exists with the same kind and body', () => {
  const [first] = generateNotifications(input)
  expect(generateNotifications({ ...input, existing: [{ ...first, id: 'n1', user_id: 'u', read: false, created_at: '' } as never] })).toEqual([])
})

it('celebrates a streak at 4, not 5', () => {
  expect(generateNotifications({ ...input, vaccines: [], streak: 4 })).toEqual([expect.objectContaining({ kind: 'streak', title: '4 day streak!' })])
  expect(generateNotifications({ ...input, vaccines: [], streak: 5 })).toEqual([])
})
