import { useState } from 'react'
import { toast } from 'sonner'
import { useUpdatePet } from '@/features/pets/usePets'
import type { Pet } from '@/features/pets/petsApi'
import { BigButton } from '@/shared/components/BigButton'
import { Field } from '@/shared/components/Field'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'
import { useAddWeight } from './useHealth'
import { cn } from '@/shared/lib/utils'
import type { DogSize } from '@/shared/lib/database.types'
import { DOG_SIZES, savedRange, typicalRange } from './weight'

const MAX_KG = 120
const num = (v: string) => (v.trim() === '' ? NaN : Number(v))

/** Log today's weight, and set the healthy range the weight check compares against. */
export function AddWeightDialog({ pet, onClose }: { pet: Pet; onClose: () => void }) {
  const range = savedRange(pet)
  const [kg, setKg] = useState('')
  const [size, setSize] = useState<DogSize | null>(pet.size_class ?? null)
  const [min, setMin] = useState(range ? String(range.min) : '')
  const [max, setMax] = useState(range ? String(range.max) : '')
  const typical = typicalRange({ species: pet.species, size_class: size })
  const addWeight = useAddWeight(pet.id)
  const updatePet = useUpdatePet()

  const w = num(kg)
  const lo = num(min)
  const hi = num(max)
  const hasRange = !Number.isNaN(lo) && !Number.isNaN(hi)
  const halfRange = Number.isNaN(lo) !== Number.isNaN(hi)
  const badWeight = !(w > 0 && w <= MAX_KG)
  const badRange = halfRange || (hasRange && !(lo > 0 && hi >= lo))

  const save = async () => {
    try {
      await addWeight.mutateAsync(w)
      const patch: Parameters<typeof updatePet.mutateAsync>[0]['patch'] = {}
      if (size !== (pet.size_class ?? null)) patch.size_class = size
      if (hasRange && (range?.min !== lo || range?.max !== hi)) Object.assign(patch, { ideal_kg_min: lo, ideal_kg_max: hi })
      if (!hasRange && range) Object.assign(patch, { ideal_kg_min: null, ideal_kg_max: null }) // cleared: back to the typical range
      if (Object.keys(patch).length > 0) await updatePet.mutateAsync({ id: pet.id, patch })
      onClose()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save the weight')
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] w-[342px] gap-3 overflow-y-auto rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink">
        <DialogTitle className="text-[22px] font-semibold">Add {pet.name}'s weight</DialogTitle>
        <DialogDescription className="sr-only">Log a weight and set the healthy range</DialogDescription>
        <Field label="Weight today" hint="(kg)" type="number" inputMode="decimal" step="0.1" min="0" placeholder="e.g. 12.4" value={kg} onChange={(e) => setKg(e.target.value)} />
        {pet.species === 'dog' && (
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold">How big will {pet.name} be when grown?</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Size">
              {DOG_SIZES.map((d) => (
                <button key={d.v} type="button" role="radio" aria-checked={size === d.v} onClick={() => setSize(d.v)}
                  className={cn('flex min-h-14 flex-col items-center justify-center rounded-2xl border-[2.5px] border-ink px-1 text-[13px] font-semibold', size === d.v ? 'bg-yellow' : 'bg-white')}>
                  {d.label}<span className="text-[11px] font-normal text-brown">{d.hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Your vet's range <span className="font-normal text-brown/70">(kg, optional)</span></span>
          <div className="grid grid-cols-2 gap-2">
            <Field label="From" type="number" inputMode="decimal" step="0.1" min="0" placeholder={typical ? String(typical.min) : ''} value={min} onChange={(e) => setMin(e.target.value)} />
            <Field label="To" type="number" inputMode="decimal" step="0.1" min="0" placeholder={typical ? String(typical.max) : ''} value={max} onChange={(e) => setMax(e.target.value)} />
          </div>
          <span className="text-[13px] text-brown">
            Leave empty to use a typical range{typical ? ` (${typical.min}–${typical.max} kg)` : pet.species === 'dog' ? ' once you pick a size' : ''}. If your vet gave {pet.name} a range, enter it here.
          </span>
          {badRange && <span className="text-[13px] text-coral">Enter both numbers, with "To" at least as big as "From".</span>}
        </div>
        <BigButton disabled={badWeight || badRange || addWeight.isPending || updatePet.isPending} onClick={save}>Save weight</BigButton>
      </DialogContent>
    </Dialog>
  )
}
