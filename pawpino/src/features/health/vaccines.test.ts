import { vaccineStatus, vaccineSummary } from './vaccines'
import type { VaccineRow } from '@/shared/lib/database.types'

const rabies: VaccineRow = { id: 'v1', pet_id: 'p', name: 'Rabies', interval_months: 12, last_dose: '2025-12-02', remind_days_before: 7, created_at: '' }

it('returns unknown when there is no last dose', () => {
  expect(vaccineStatus({ ...rabies, last_dose: null }, '2026-12-06')).toEqual({ state: 'unknown', nextDose: null })
})

it('is due soon within remind_days_before', () => {
  expect(vaccineStatus({ ...rabies, last_dose: '2025-12-10', remind_days_before: 7 }, '2026-12-06')).toEqual({ state: 'due_soon', nextDose: '2026-12-10' })
  expect(vaccineStatus({ ...rabies, last_dose: '2025-12-06' }, '2026-12-06').state).toBe('due_soon') // due today
})

it('is overdue after the next dose date', () => {
  expect(vaccineStatus({ ...rabies, last_dose: '2025-11-01' }, '2026-12-06').state).toBe('overdue')
})

it('is up to date otherwise', () => {
  expect(vaccineStatus({ ...rabies, last_dose: '2026-03-09' }, '2026-12-06')).toEqual({ state: 'up_to_date', nextDose: '2027-03-09' })
})

it('summarises for the emergency card', () => {
  const dhpp = { ...rabies, id: 'v2', name: 'DHPP', last_dose: '2026-03-09' }
  expect(vaccineSummary([{ ...rabies, last_dose: '2025-12-10' }, dhpp, { ...rabies, id: 'v3', name: 'Lepto', last_dose: null }], '2026-12-06')).toBe('Rabies due 10 Dec, DHPP ok')
})
