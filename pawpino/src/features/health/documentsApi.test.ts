import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import * as api from './documentsApi'

const storage = { upload: vi.fn(), remove: vi.fn(), createSignedUrl: vi.fn() }
vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn(), storage: { from: vi.fn() } } }))

const pdf = (name = 'rabies cert.pdf', size = 1000) => { const f = new File(['x'], name, { type: 'application/pdf' }); Object.defineProperty(f, 'size', { value: size }); return f }
const doc = (file = pdf()) => ({ kind: 'vaccination' as const, title: 'Rabies', issued_on: '2026-01-01', expires_on: '2027-01-01', file })
const use = (sb: ReturnType<typeof mockSupabase>) => {
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  vi.mocked(supabase.storage.from).mockReturnValue(storage as never)
}
beforeEach(() => { vi.clearAllMocks(); storage.upload.mockResolvedValue({ error: null }); storage.remove.mockResolvedValue({ error: null }) })

it('rejects unsupported and oversized files before uploading', async () => {
  expect(api.validateDocumentFile(new File(['x'], 'a.exe', { type: 'application/x-msdownload' }))).toMatch(/PDF or a photo/)
  expect(api.validateDocumentFile(pdf('big.pdf', api.MAX_DOCUMENT_BYTES + 1))).toMatch(/10 MB/)
  expect(api.validateDocumentFile(pdf())).toBeNull()
  use(mockSupabase())
  await expect(api.uploadDocument('p1', doc(pdf('big.pdf', api.MAX_DOCUMENT_BYTES + 1)))).rejects.toThrow(/10 MB/)
  expect(storage.upload).not.toHaveBeenCalled()
})

it('uploads under the pet folder then saves the row', async () => {
  const sb = mockSupabase()
  use(sb)
  await api.uploadDocument('p1', doc())
  const path = storage.upload.mock.calls[0][0] as string
  expect(path).toMatch(/^p1\/[\w-]+-rabies_cert\.pdf$/)
  expect(sb.argsOf('pet_documents', 'insert')?.[0]).toMatchObject({ pet_id: 'p1', kind: 'vaccination', title: 'Rabies', file_path: path, mime_type: 'application/pdf', issued_on: '2026-01-01', expires_on: '2027-01-01' })
})

it('removes the uploaded file when saving the row fails', async () => {
  use(mockSupabase({ pet_documents: { data: null, error: { message: 'rls' } } }))
  await expect(api.uploadDocument('p1', doc())).rejects.toThrow('rls')
  expect(storage.remove).toHaveBeenCalledWith([storage.upload.mock.calls[0][0]])
})

it('does not save a row when the upload fails', async () => {
  const sb = mockSupabase()
  use(sb)
  storage.upload.mockResolvedValue({ error: { message: 'bucket missing' } })
  await expect(api.uploadDocument('p1', doc())).rejects.toThrow('bucket missing')
  expect(sb.argsOf('pet_documents', 'insert')).toBeUndefined()
})

it('lists, deletes row then file, and signs a short-lived link', async () => {
  const sb = mockSupabase({ pet_documents: { data: [{ id: 'd1' }], error: null } })
  use(sb)
  expect(await api.fetchDocuments('p1')).toEqual([{ id: 'd1' }])
  expect(sb.argsOf('pet_documents', 'eq')).toEqual(['pet_id', 'p1'])
  await api.deleteDocument({ id: 'd1', file_path: 'p1/f.pdf' })
  expect(storage.remove).toHaveBeenCalledWith(['p1/f.pdf'])
  storage.createSignedUrl.mockResolvedValue({ data: { signedUrl: 'https://signed' }, error: null })
  expect(await api.getDocumentUrl('p1/f.pdf')).toBe('https://signed')
  expect(storage.createSignedUrl).toHaveBeenCalledWith('p1/f.pdf', api.SIGNED_URL_SECONDS)
  storage.createSignedUrl.mockResolvedValue({ data: null, error: { message: 'nope' } })
  await expect(api.getDocumentUrl('x')).rejects.toThrow('nope')
})
