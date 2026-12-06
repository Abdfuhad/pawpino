import { screen } from '@testing-library/react'
import { renderWithRouter } from '@/test/render'
import { useActivePet } from '@/features/pets/usePets'
import { StreakPage } from './StreakPage'
import { useStreak } from './useStreak'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn() }))
vi.mock('./useStreak', () => ({ useStreak: vi.fn() }))

it('shows the streak, best, and the month grid with green days', () => {
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy' }, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(useStreak).mockReturnValue({ current: 4, best: 9, week: [], month: new Set(['2026-12-01', '2026-12-02']), today: '2026-12-06' } as never)
  renderWithRouter(<StreakPage />)
  expect(screen.getByRole('heading', { name: '4 days in a row!' })).toBeInTheDocument()
  expect(screen.getByText('Your best is 9. Keep walking with Buddy.')).toBeInTheDocument()
  expect(screen.getByText('December')).toBeInTheDocument()
  expect(screen.getByLabelText('1 December, all done')).toBeInTheDocument()
  expect(screen.getAllByRole('gridcell')).toHaveLength(31)
})
