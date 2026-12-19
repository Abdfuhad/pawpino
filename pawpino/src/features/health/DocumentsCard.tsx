import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { PetRow } from '@/shared/lib/database.types'
import { toLocalDate } from '@/shared/lib/dates'
import { AddDocumentDialog } from './AddDocumentDialog'
import { expiryNote } from './documentExpiry'
import { useAddDocument, useDocuments } from './useHealth'

/** Home-screen entry to a pet's documents, with a one-tap add (camera, gallery or file). */
export function DocumentsCard({ pet }: { pet: Pick<PetRow, 'id' | 'name'> }) {
  const navigate = useNavigate()
  const { data: documents = [] } = useDocuments(pet.id)
  const add = useAddDocument(pet.id)
  const [open, setOpen] = useState(false)
  const today = toLocalDate()
  const attention = documents.filter((d) => expiryNote(d.expires_on, today)?.warn).length
  const summary = documents.length === 0
    ? `Keep ${pet.name}'s certificates and ID papers here`
    : `${documents.length} saved${attention ? ` · ${attention} need${attention === 1 ? 's' : ''} attention` : ''}`

  return (
    <section aria-label="Documents" className="flex flex-col gap-3 rounded-[22px] border-[2.5px] border-ink bg-peach p-3.5">
      <button type="button" onClick={() => navigate('/health/documents')} className="flex items-center gap-3 text-left">
        <span className="flex size-11 flex-none items-center justify-center rounded-[14px] bg-white text-xl" aria-hidden="true">📄</span>
        <span className="flex flex-1 flex-col">
          <span className="text-base font-semibold">Documents</span>
          <span className={attention ? 'text-[13px] font-semibold text-coral' : 'text-[13px] text-brown'}>{summary}</span>
        </span>
      </button>
      <button type="button" onClick={() => setOpen(true)} className="flex h-12 items-center justify-center gap-2 rounded-3xl border-[2.5px] border-ink bg-ink text-[15px] font-semibold text-white shadow-[0_3px_0_#FFC531]">
        <span aria-hidden="true">+</span>Add a document
      </button>
      {open && <AddDocumentDialog open pending={add.isPending} onOpenChange={setOpen} onSave={(doc) => add.mutate(doc, { onSuccess: () => setOpen(false) })} />}
    </section>
  )
}
