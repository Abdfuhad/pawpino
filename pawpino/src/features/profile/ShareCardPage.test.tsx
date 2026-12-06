import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithRouter } from '@/test/render'
import { fetchPublicCard } from './profileApi'
import { ShareCardPage } from './ShareCardPage'

vi.mock('./profileApi', () => ({ fetchPublicCard: vi.fn() }))

beforeEach(() => {
  vi.mocked(fetchPublicCard).mockResolvedValue({ id: 'p1', name: 'Buddy', breed: 'Golden retriever', species: 'dog', sex: 'male', age_band: '1_3', photo_url: null })
})

it('renders the public card from the view', async () => {
  renderWithRouter(<Routes><Route path="/share/:petId" element={<ShareCardPage />} /></Routes>, { route: '/share/p1' })
  expect(await screen.findByText('Buddy')).toBeInTheDocument()
  expect(screen.getByText('Golden retriever')).toBeInTheDocument()
  expect(screen.getByText('Dog')).toBeInTheDocument()
  expect(screen.getByText('Male')).toBeInTheDocument()
  expect(screen.getByText('1 to 3 yrs')).toBeInTheDocument()
  expect(screen.getByText('Made with Pawpino')).toBeInTheDocument()
  expect(fetchPublicCard).toHaveBeenCalledWith('p1')
})

it('copies the link when navigator.share is missing', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.assign(navigator, { clipboard: { writeText } })
  renderWithRouter(<Routes><Route path="/share/:petId" element={<ShareCardPage />} /></Routes>, { route: '/share/p1' })
  await screen.findByText('Buddy')
  fireEvent.click(screen.getByRole('button', { name: 'Share' }))
  await waitFor(() => expect(writeText).toHaveBeenCalledWith(expect.stringContaining('/share/p1')))
})
