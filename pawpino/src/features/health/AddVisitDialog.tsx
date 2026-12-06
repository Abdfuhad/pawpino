import { useState } from 'react'
import { BigButton } from '@/shared/components/BigButton'
import { Field } from '@/shared/components/Field'
import type { VetVisitRow } from '@/shared/lib/database.types'
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog'

type Values = { title: string; vet_name: string; clinic: string; at: string }
type Props = { open: boolean; onOpenChange: (o: boolean) => void; initial?: VetVisitRow | null; onSave: (v: Values) => void; pending?: boolean }

const toLocalInput = (iso: string) => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) }

export function AddVisitDialog({ open, onOpenChange, initial, onSave, pending }: Props) {
  const [v, setV] = useState<Values>({ title: initial?.title ?? '', vet_name: initial?.vet_name ?? '', clinic: initial?.clinic ?? '', at: initial ? toLocalInput(initial.at) : '' })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[342px] gap-3 rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink">
        <DialogTitle className="text-[22px] font-semibold">{initial ? 'Reschedule visit' : 'Add a visit'}</DialogTitle>
        <Field label="What for?" placeholder="e.g. Rabies shot" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
        <Field label="Vet" placeholder="Dr. Rao" value={v.vet_name} onChange={(e) => setV({ ...v, vet_name: e.target.value })} />
        <Field label="Clinic" placeholder="Happy Paws Clinic" value={v.clinic} onChange={(e) => setV({ ...v, clinic: e.target.value })} />
        <Field label="When" type="datetime-local" value={v.at} onChange={(e) => setV({ ...v, at: e.target.value })} />
        <BigButton disabled={!v.title.trim() || !v.at || pending} onClick={() => onSave(v)}>{initial ? 'Save changes' : 'Add visit'}</BigButton>
      </DialogContent>
    </Dialog>
  )
}
