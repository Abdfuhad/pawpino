import type { DocumentKind, PetDocumentRow } from '@/shared/lib/database.types'
import { supabase } from '@/shared/lib/supabase'

const BUCKET = 'pet-documents'
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024
export const DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic']
export const SIGNED_URL_SECONDS = 60

export type NewDocument = { kind: DocumentKind; title: string; issued_on: string | null; expires_on: string | null; file: File }

/** Returns a user-facing reason the file can't be stored, or null if it's fine. */
export function validateDocumentFile(file: File): string | null {
  if (!DOCUMENT_TYPES.includes(file.type)) return 'Choose a PDF or a photo (JPG, PNG, WebP, HEIC).'
  if (file.size > MAX_DOCUMENT_BYTES) return 'That file is over 10 MB.'
  return null
}

export async function fetchDocuments(petId: string): Promise<PetDocumentRow[]> {
  const { data, error } = await supabase.from('pet_documents').select().eq('pet_id', petId).order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as PetDocumentRow[]
}

export async function uploadDocument(petId: string, doc: NewDocument): Promise<void> {
  const problem = validateDocumentFile(doc.file)
  if (problem) throw new Error(problem)
  const path = `${petId}/${crypto.randomUUID()}-${doc.file.name.replace(/[^\w.-]/g, '_')}`
  const up = await supabase.storage.from(BUCKET).upload(path, doc.file, { contentType: doc.file.type })
  if (up.error) throw new Error(up.error.message)
  const row = await supabase.from('pet_documents').insert({
    pet_id: petId, kind: doc.kind, title: doc.title, issued_on: doc.issued_on, expires_on: doc.expires_on,
    file_path: path, file_name: doc.file.name, mime_type: doc.file.type, size_bytes: doc.file.size,
  })
  if (row.error) {
    await supabase.storage.from(BUCKET).remove([path]) // don't leave an orphan file behind
    throw new Error(row.error.message)
  }
}

export async function deleteDocument(doc: Pick<PetDocumentRow, 'id' | 'file_path'>): Promise<void> {
  const { error } = await supabase.from('pet_documents').delete().eq('id', doc.id)
  if (error) throw new Error(error.message)
  await supabase.storage.from(BUCKET).remove([doc.file_path]) // row is gone; a stray file is harmless and unreachable
}

export async function getDocumentUrl(filePath: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(filePath, SIGNED_URL_SECONDS)
  if (error || !data) throw new Error(error?.message ?? 'Could not open the document.')
  return data.signedUrl
}
