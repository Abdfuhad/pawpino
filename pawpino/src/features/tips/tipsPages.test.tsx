import { fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { useNotifications } from '@/features/notifications/useNotifications'
import { useActivePet, usePets } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { TipDetailPage } from './TipDetailPage'
import { useSavedTips, useToggleSavedTip } from './tipsApi'
import { TipsPage } from './TipsPage'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn(), usePets: vi.fn() }))
vi.mock('@/features/notifications/useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('./tipsApi', () => ({ useSavedTips: vi.fn(), useToggleSavedTip: vi.fn() }))

const toggle = vi.fn()
beforeEach(() => {
  localStorage.clear()
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy', species: 'dog', age_band: '1_3', breed: 'Labrador' }, pets: [], isLoading: false, setActivePetId: vi.fn() } as never)
  vi.mocked(usePets).mockReturnValue({ data: [] } as never)
  vi.mocked(useNotifications).mockReturnValue({ data: [] } as never)
  vi.mocked(useSavedTips).mockReturnValue({ data: ['fresh-water-always'] } as never)
  vi.mocked(useToggleSavedTip).mockReturnValue({ mutate: toggle } as never)
})

it('lists tips for the pet, filters by category and opens a tip', () => {
  renderWithRouter(<Routes><Route path="/tips" element={<TipsPage />} /><Route path="/tips/:slug" element={<TipDetailPage />} /></Routes>, { route: '/tips' })
  expect(screen.getByText('Tips for Buddy')).toBeInTheDocument()
  expect(screen.getByText('Tip of the day')).toBeInTheDocument()
  expect(screen.queryByText('Litter tray basics')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('tab', { name: 'Training' }))
  expect(screen.getByText('Sit, stay, treat!')).toBeInTheDocument()
  fireEvent.click(screen.getByText('Sit, stay, treat!'))
  expect(screen.getByText('Training · 4 min read')).toBeInTheDocument()
})

it('detail page saves, logs and records helpfulness', () => {
  renderWithRouter(<Routes><Route path="/tips/:slug" element={<TipDetailPage />} /><Route path="/mood" element={<p>mood</p>} /></Routes>, { route: '/tips/why-dogs-scratch' })
  expect(screen.getByText('Buddy scratched today. Want to log it?')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Save tip' }))
  expect(toggle).toHaveBeenCalledWith({ slug: 'why-dogs-scratch', saved: false })
  fireEvent.click(screen.getByRole('button', { name: 'Yes' }))
  expect(localStorage.getItem('pawpino.tipHelpful.why-dogs-scratch')).toBe('yes')
  expect(screen.getByText('Thanks for letting Pip know!')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Log what I noticed' }))
  expect(screen.getByText('mood')).toBeInTheDocument()
})

it('detail page shows Saved for a saved tip and handles unknown slugs', () => {
  renderWithRouter(<Routes><Route path="/tips/:slug" element={<TipDetailPage />} /></Routes>, { route: '/tips/fresh-water-always' })
  expect(screen.getByRole('button', { name: 'Unsave tip' })).toHaveTextContent('Saved')
  renderWithRouter(<Routes><Route path="/tips/:slug" element={<TipDetailPage />} /></Routes>, { route: '/tips/nope' })
  expect(screen.getByText('That tip has wandered off.')).toBeInTheDocument()
})

it('Videos tab shows linked thumbnails that open in a new tab', () => {
  renderWithRouter(<Routes><Route path="/tips" element={<TipsPage />} /></Routes>, { route: '/tips' })
  fireEvent.click(screen.getByRole('tab', { name: 'Videos' }))
  const link = screen.getByRole('link', { name: /trim your cat's and dog's nails/i })
  expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=sqdHs-5XJ-8')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link.querySelector('img')).toHaveAttribute('src', 'https://img.youtube.com/vi/sqdHs-5XJ-8/hqdefault.jpg')
  expect(screen.queryByText('Tip of the day')).not.toBeInTheDocument()
})

it('Food tab mixes food videos and blogs in with the food tips', () => {
  renderWithRouter(<Routes><Route path="/tips" element={<TipsPage />} /></Routes>, { route: '/tips' })
  fireEvent.click(screen.getByRole('tab', { name: 'Food' }))
  expect(screen.getByRole('link', { name: /veterinarian's guide to dog nutrition/i })).toHaveAttribute('target', '_blank')
  expect(screen.getByRole('link', { name: /dog food ingredients/i })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /how much should i feed my cat/i })).not.toBeInTheDocument()
})

it('the Saved tab lists the tips you saved, or says how to save one', () => {
  renderWithRouter(<Routes><Route path="/tips" element={<TipsPage />} /></Routes>, { route: '/tips' })
  fireEvent.click(screen.getByRole('tab', { name: 'Saved' }))
  expect(screen.getByText('Fresh water, always')).toBeInTheDocument()
  vi.mocked(useSavedTips).mockReturnValue({ data: [] } as never)
  renderWithRouter(<Routes><Route path="/tips" element={<TipsPage />} /></Routes>, { route: '/tips' })
  fireEvent.click(screen.getAllByRole('tab', { name: 'Saved' })[1])
  expect(screen.getByText('Nothing saved yet. Tap Save on a tip to keep it here.')).toBeInTheDocument()
})
