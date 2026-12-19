import { fireEvent, screen } from '@testing-library/react'
import { renderWithRouter } from '@/test/render'
import { DocumentsCard } from './DocumentsCard'
import { useAddDocument, useDocuments } from './useHealth'

vi.mock('./useHealth', () => ({ useDocuments: vi.fn(), useAddDocument: vi.fn() }))
const pet = { id: 'p1', name: 'Buddy' }
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 11, 18, 12))
  vi.mocked(useAddDocument).mockReturnValue({ mutate: vi.fn(), isPending: false } as never)
})
afterEach(() => vi.useRealTimers())

it('invites the first upload and opens the add dialog straight from home', () => {
  vi.mocked(useDocuments).mockReturnValue({ data: [] } as never)
  renderWithRouter(<DocumentsCard pet={pet} />)
  expect(screen.getByText("Keep Buddy's certificates and ID papers here")).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Add a document/ }))
  expect(screen.getByText('Take photo')).toBeInTheDocument()
})

it('counts documents and flags the ones that need attention', () => {
  vi.mocked(useDocuments).mockReturnValue({ data: [{ id: 'a', expires_on: '2026-12-01' }, { id: 'b', expires_on: null }] } as never)
  renderWithRouter(<DocumentsCard pet={pet} />)
  expect(screen.getByText('2 saved · 1 needs attention')).toHaveClass('text-coral')
})
