import { fireEvent, screen, waitFor } from '@testing-library/react'
import { useActivePet } from '@/features/pets/usePets'
import { renderWithRouter } from '@/test/render'
import { getDocumentUrl } from './documentsApi'
import { DocumentsPage } from './DocumentsPage'
import { useAddDocument, useDeleteDocument, useDocuments } from './useHealth'

vi.mock('@/features/pets/usePets', () => ({ useActivePet: vi.fn() }))
vi.mock('./useHealth', () => ({ useDocuments: vi.fn(), useAddDocument: vi.fn(), useDeleteDocument: vi.fn() }))
vi.mock('./documentsApi', async (orig) => ({ ...(await orig<typeof import('./documentsApi')>()), getDocumentUrl: vi.fn() }))

const add = vi.fn(); const del = vi.fn()
const row = (o = {}) => ({ id: 'd1', title: 'Rabies certificate', kind: 'vaccination', expires_on: null, file_path: 'p1/a.pdf', mime_type: 'application/pdf', ...o })
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 11, 18, 12))
  vi.mocked(useActivePet).mockReturnValue({ pet: { id: 'p1', name: 'Buddy' } } as never)
  vi.mocked(useAddDocument).mockReturnValue({ mutate: add, isPending: false } as never)
  vi.mocked(useDeleteDocument).mockReturnValue({ mutate: del } as never)
})
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

it('shows the empty state', () => {
  vi.mocked(useDocuments).mockReturnValue({ data: [] } as never)
  renderWithRouter(<DocumentsPage />)
  expect(screen.getByText('No documents yet')).toBeInTheDocument()
})

it('flags expired and soon-to-expire documents', () => {
  vi.mocked(useDocuments).mockReturnValue({ data: [row({ id: 'a', title: 'Old', expires_on: '2026-12-01' }), row({ id: 'b', title: 'Soon', expires_on: '2027-01-10' }), row({ id: 'c', title: 'Fine', expires_on: '2027-06-01' })] } as never)
  renderWithRouter(<DocumentsPage />)
  expect(screen.getByText(/Expired 1 Dec 2026/)).toHaveClass('text-coral')
  expect(screen.getByText(/Expires 10 Jan 2027/)).toHaveClass('text-coral')
  expect(screen.getByText(/Expires 1 Jun 2027/)).not.toHaveClass('text-coral')
})

it('opens a signed link, and deletes only after confirming', async () => {
  vi.mocked(useDocuments).mockReturnValue({ data: [row()] } as never)
  vi.mocked(getDocumentUrl).mockResolvedValue('https://signed')
  const open = vi.spyOn(window, 'open').mockReturnValue(null)
  renderWithRouter(<DocumentsPage />)
  fireEvent.click(screen.getByRole('button', { name: 'View' }))
  await waitFor(() => expect(open).toHaveBeenCalledWith('https://signed', '_blank', 'noopener'))
  vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  fireEvent.click(screen.getByRole('button', { name: 'Delete Rabies certificate' }))
  expect(del).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Delete Rabies certificate' }))
  expect(del).toHaveBeenCalledWith(expect.objectContaining({ id: 'd1' }))
})

it('adds a document only once title and a valid file are given', () => {
  vi.mocked(useDocuments).mockReturnValue({ data: [] } as never)
  renderWithRouter(<DocumentsPage />)
  fireEvent.click(screen.getByRole('button', { name: /Add a document/ }))
  const save = screen.getByRole('button', { name: 'Save document' })
  expect(save).toBeDisabled()
  fireEvent.click(screen.getByRole('radio', { name: 'Import / ID' }))
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Microchip' } })
  fireEvent.change(screen.getByLabelText('PDF / file'), { target: { files: [new File(['x'], 'bad.exe', { type: 'application/x-msdownload' })] } })
  expect(screen.getByText(/PDF or a photo/)).toBeInTheDocument()
  expect(save).toBeDisabled()
  const file = new File(['x'], 'chip.pdf', { type: 'application/pdf' })
  fireEvent.change(screen.getByLabelText('PDF / file'), { target: { files: [file] } })
  fireEvent.click(save)
  expect(add).toHaveBeenCalledWith({ kind: 'import_id', title: 'Microchip', issued_on: null, expires_on: null, file }, expect.anything())
})

it('offers the camera and the gallery as photo sources', () => {
  vi.mocked(useDocuments).mockReturnValue({ data: [] } as never)
  renderWithRouter(<DocumentsPage />)
  fireEvent.click(screen.getByRole('button', { name: /Add a document/ }))
  expect(screen.getByLabelText('Take photo')).toHaveAttribute('capture', 'environment')
  expect(screen.getByLabelText('Gallery')).not.toHaveAttribute('capture')
  expect(screen.getByLabelText('Gallery')).toHaveAttribute('accept', 'image/*')
  const photo = new File(['x'], 'cert.jpg', { type: 'image/jpeg' })
  fireEvent.change(screen.getByLabelText('Take photo'), { target: { files: [photo] } })
  expect(screen.getByText('Selected: cert.jpg')).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Rabies' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save document' }))
  expect(add).toHaveBeenCalledWith(expect.objectContaining({ file: photo, title: 'Rabies' }), expect.anything())
})

it('shows the vaccination date on vaccination certificates', () => {
  vi.mocked(useDocuments).mockReturnValue({ data: [row({ issued_on: '2026-03-04' })] } as never)
  renderWithRouter(<DocumentsPage />)
  expect(screen.getByText('Vaccination · Vaccinated 4 Mar 2026')).toBeInTheDocument()
})
