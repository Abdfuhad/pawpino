import { screen, within } from '@testing-library/react'
import { renderWithRouter } from '@/test/render'
import { useMoodSummary } from '@/features/mood/useMoodSummary'
import { useNotifications } from '@/features/notifications/useNotifications'
import { useActivePet, usePets } from '@/features/pets/usePets'
import { HealthPage } from './HealthPage'
import { useDocuments, useVaccines, useVisits, useWeights } from './useHealth'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn() }))
vi.mock('@/features/mood/useMoodSummary', () => ({ useMoodSummary: vi.fn() }))
vi.mock('@/features/notifications/useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('./useHealth', () => ({ useDocuments: vi.fn(), useVaccines: vi.fn(), useVisits: vi.fn(), useWeights: vi.fn() }))

beforeEach(() => {
  vi.setSystemTime(new Date(2026, 11, 6))
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy' }, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(usePets).mockReturnValue({ data: [] } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  vi.mocked(useMoodSummary).mockReturnValue({ summary: { label: 'Mostly happy', detail: '4 happy, 1 sleepy' }, data: [] } as never)
  vi.mocked(useWeights).mockReturnValue({ data: [{ measured_on: '2026-12-06', kg: 24.5 }, { measured_on: '2026-11-01', kg: 24.2 }] } as never)
  vi.mocked(useVaccines).mockReturnValue({ data: [
    { id: 'v1', name: 'Rabies', interval_months: 12, last_dose: '2025-12-10', remind_days_before: 7 },
    { id: 'v2', name: 'DHPP', interval_months: 12, last_dose: '2026-03-09', remind_days_before: 7 },
    { id: 'v3', name: 'Leptospirosis', interval_months: 12, last_dose: null, remind_days_before: 7 },
  ] } as never)
  vi.mocked(useVisits).mockReturnValue({ data: [] } as never)
  vi.mocked(useDocuments).mockReturnValue({ data: [{ id: 'd1' }] } as never)
})
afterEach(() => vi.useRealTimers())

it('renders weight delta, mood, vaccine statuses and the empty next-visit card', () => {
  renderWithRouter(<HealthPage />)
  const weight = screen.getByRole('region', { name: 'Weight' })
  expect(within(weight).getByText('24.5 kg')).toBeInTheDocument()
  expect(within(weight).getByText('+0.3 kg this month')).toBeInTheDocument()
  expect(screen.getByText('Mostly happy')).toBeInTheDocument()
  const vac = screen.getByRole('region', { name: 'Vaccines' })
  expect(within(vac).getByText('Due soon')).toBeInTheDocument()
  expect(within(vac).getByText('Up to date')).toBeInTheDocument()
  expect(within(vac).getByText('Next dose 10 Dec 2026')).toBeInTheDocument()
  expect(within(vac).getByRole('link', { name: /Add missing dates/ })).toBeInTheDocument()
  expect(screen.getByText('Nothing booked yet')).toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Documents' })).getByText('1 saved')).toBeInTheDocument()
})
