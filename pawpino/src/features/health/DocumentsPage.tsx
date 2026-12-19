import { useState } from 'react'
import { toast } from 'sonner'
import { useActivePet } from '@/features/pets/usePets'
import { PageHeader } from '@/shared/layout/PageHeader'
import { formatDate, toLocalDate } from '@/shared/lib/dates'
import type { PetDocumentRow } from '@/shared/lib/database.types'
import { Pip } from '@/shared/pip/Pip'
import { AddDocumentDialog, KIND_LABEL } from './AddDocumentDialog'
import { expiryNote } from './documentExpiry'
import { getDocumentUrl } from './documentsApi'
import { useAddDocument, useDeleteDocument, useDocuments } from './useHealth'

export function DocumentsPage() {
  const { pet } = useActivePet()
  const { data: documents = [] } = useDocuments(pet?.id)
  const add = useAddDocument(pet?.id)
  const remove = useDeleteDocument(pet?.id)
  const [open, setOpen] = useState(false)
  const today = toLocalDate()
  const name = pet?.name ?? 'your pet'

  const view = async (d: PetDocumentRow) => {
    try { window.open(await getDocumentUrl(d.file_path), '_blank', 'noopener') } catch (e) { toast.error((e as Error).message) }
  }
  const confirmDelete = (d: PetDocumentRow) => { if (window.confirm(`Delete "${d.title}"? This can't be undone.`)) remove.mutate(d) }

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7">
      <PageHeader title="Documents" back="/health" />
      <h1 className="text-[26px] font-semibold leading-tight">{name}'s documents</h1>
      {documents.length === 0 && (
        <div className="flex items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-sky p-4">
          <Pip pose="ding" size={56} />
          <div className="flex flex-col"><span className="font-semibold">No documents yet</span><span className="text-sm text-brown">Keep vaccination certificates and import papers here.</span></div>
        </div>
      )}
      {documents.map((d) => {
        const note = expiryNote(d.expires_on, today)
        return (
          <div key={d.id} className="flex flex-col gap-2 rounded-[18px] border-[2.5px] border-ink bg-white p-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-card text-lg" aria-hidden="true">{d.mime_type === 'application/pdf' ? '📄' : '🖼️'}</span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-base font-semibold">{d.title}</span>
                <span className="text-[13px] text-brown">{KIND_LABEL[d.kind]}{d.issued_on ? ` · ${d.kind === 'vaccination' ? 'Vaccinated' : 'Issued'} ${formatDate(d.issued_on)}` : ''}</span>
                {note && <span className={note.warn ? 'text-[13px] font-semibold text-coral' : 'text-[13px] text-brown'}>{note.text}</span>}
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => view(d)} className="h-11 flex-1 rounded-3xl border-[2.5px] border-ink bg-ink text-sm font-semibold text-white">View</button>
              <button type="button" aria-label={`Delete ${d.title}`} onClick={() => confirmDelete(d)} className="h-11 flex-1 rounded-3xl border-[2.5px] border-ink bg-white text-sm font-semibold">Delete</button>
            </div>
          </div>
        )
      })}
      <div className="flex-1" />
      <button type="button" onClick={() => setOpen(true)} className="flex h-14 items-center justify-center gap-2 rounded-[28px] border-[2.5px] border-ink bg-ink text-[17px] font-semibold text-white shadow-[0_4px_0_#FFC531]">
        <span aria-hidden="true">+</span>Add a document
      </button>
      {open && <AddDocumentDialog open pending={add.isPending} onOpenChange={setOpen} onSave={(doc) => add.mutate(doc, { onSuccess: () => setOpen(false) })} />}
    </div>
  )
}
