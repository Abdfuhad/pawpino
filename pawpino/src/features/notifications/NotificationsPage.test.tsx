import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithRouter } from '@/test/render'
import { NotificationsPage } from './NotificationsPage'
import { useMarkAllRead, useNotifications } from './useNotifications'

vi.mock('./useNotifications', () => ({ useNotifications: vi.fn(), useMarkAllRead: vi.fn() }))
const markAll = vi.fn()
beforeEach(() => {
  vi.mocked(useMarkAllRead).mockReturnValue({ mutate: markAll } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [
    { id: 'n1', title: 'Rabies shot due soon', body: 'Due 2 Dec', kind: 'vaccine', read: false, created_at: '2026-11-28T09:00:00Z' },
    { id: 'n2', title: '4 day streak!', body: null, kind: 'streak', read: true, created_at: '2026-11-20T09:00:00Z' },
  ] } as never)
})

it('groups into New and Earlier and marks all read', () => {
  renderWithRouter(<NotificationsPage />)
  expect(within(screen.getByRole('region', { name: 'New' })).getByText('Rabies shot due soon')).toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Earlier' })).getByText('4 day streak!')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Mark all as read' }))
  expect(markAll).toHaveBeenCalled()
})
