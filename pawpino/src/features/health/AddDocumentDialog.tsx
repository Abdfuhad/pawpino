import { useState } from 'react'
import { BigButton } from '@/shared/components/BigButton'
import { Field } from '@/shared/components/Field'
import type { DocumentKind } from '@/shared/lib/database.types'
import { cn } from '@/shared/lib/utils'
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog'
import { toLocalDate } from '@/shared/lib/dates'
import { DOCUMENT_TYPES, validateDocumentFile, type NewDocument } from './documentsApi'

export const KIND_LABEL: Record<DocumentKind, string> = { vaccination: 'Vaccination', import_id: 'Import / ID', other: 'Other' }
const KINDS = Object.keys(KIND_LABEL) as DocumentKind[]

/** A big tap target wrapping a hidden file input; `capture` opens the phone camera directly. */
function Source({ label, icon, accept, capture, onPick }: { label: string; icon: string; accept: string; capture?: 'environment'; onPick: (f: File | null) => void }) {
  return (
    <label className="relative flex min-h-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-ink bg-white px-1 text-center text-[13px] font-semibold focus-within:ring-4 focus-within:ring-yellow/60">
      <span aria-hidden="true" className="text-xl">{icon}</span>
      {label}
      <input type="file" aria-label={label} accept={accept} capture={capture} className="sr-only" onChange={(e) => { onPick(e.target.files?.[0] ?? null); e.target.value = '' }} />
    </label>
  )
}

export type DocumentPrefill = { kind: DocumentKind; title: string; issued_on: string }
type Props = { open: boolean; onOpenChange: (o: boolean) => void; onSave: (d: NewDocument) => void; pending?: boolean; initial?: DocumentPrefill }

export function AddDocumentDialog({ open, onOpenChange, onSave, pending, initial }: Props) {
  const [kind, setKind] = useState<DocumentKind>(initial?.kind ?? 'vaccination')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [issued, setIssued] = useState(initial?.issued_on ?? '')
  const [expires, setExpires] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const problem = file ? validateDocumentFile(file) : null
  const ready = !!file && !problem && title.trim().length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[342px] gap-3 rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink">
        <DialogTitle className="text-[22px] font-semibold">Add a document</DialogTitle>
        <div role="radiogroup" aria-label="Type" className="flex gap-2">
          {KINDS.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
              className={cn('min-h-11 flex-1 rounded-2xl border-2 border-ink px-2 text-sm font-semibold', kind === k ? 'bg-yellow' : 'bg-white')}>
              {KIND_LABEL[k]}
            </button>
          ))}
        </div>
        <Field label="Title" placeholder={kind === 'vaccination' ? 'e.g. Rabies certificate' : 'e.g. Microchip certificate'} value={title} onChange={(e) => setTitle(e.target.value)} />
        <Field label={kind === 'vaccination' ? 'Vaccination date' : 'Date issued'} hint="(optional)" type="date" max={toLocalDate()} value={issued} onChange={(e) => setIssued(e.target.value)} />
        <Field label="Expires" hint="(optional)" type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Add the file</span>
          <div className="grid grid-cols-3 gap-2">
            <Source label="Take photo" icon="📷" accept="image/*" capture="environment" onPick={setFile} />
            <Source label="Gallery" icon="🖼️" accept="image/*" onPick={setFile} />
            <Source label="PDF / file" icon="📄" accept={DOCUMENT_TYPES.join(',')} onPick={setFile} />
          </div>
          {file && !problem && <span className="truncate text-[13px] text-brown">Selected: {file.name}</span>}
          {problem && <p className="text-[13px] text-coral">{problem}</p>}
        </div>
        <BigButton disabled={!ready || pending} onClick={() => file && onSave({ kind, title: title.trim(), issued_on: issued || null, expires_on: expires || null, file })}>
          {pending ? 'Uploading…' : 'Save document'}
        </BigButton>
      </DialogContent>
    </Dialog>
  )
}
