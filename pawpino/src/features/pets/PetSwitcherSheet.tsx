import { useState } from 'react'
import { useNavigate } from 'react-router'
import { BigButton } from '@/shared/components/BigButton'
import { cn } from '@/shared/lib/utils'
import { Sheet, SheetContent, SheetTitle } from '@/shared/ui/sheet'
import { AGE_WORDS, SPECIES_LABEL } from './labels'
import { PetAvatar } from './PetAvatar'
import { useActivePet, usePets } from './usePets'

export function PetSwitcherSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const { data: pets = [] } = usePets()
  const { pet: active, setActivePetId } = useActivePet()
  const [picked, setPicked] = useState<string | null>(null)
  const chosen = pets.find((p) => p.id === (picked ?? active?.id))

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showCloseButton={false} className="mx-auto max-w-[390px] gap-3 rounded-t-[32px] border-[2.5px] border-ink bg-cream px-6 pb-7 pt-3 font-display text-ink">
        <span className="h-1.5 w-11 self-center rounded-full bg-ink" aria-hidden="true" />
        <SheetTitle className="text-[22px] font-semibold">Who are we caring for?</SheetTitle>
        <div role="radiogroup" className="flex flex-col gap-3">
          {pets.map((p) => {
            const selected = p.id === chosen?.id
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setPicked(p.id)}
                className={cn('flex min-h-16 items-center gap-3 rounded-[20px] border-[2.5px] border-ink px-3.5 py-2 text-left', selected ? 'bg-mint' : 'bg-white')}
              >
                <PetAvatar pet={p} />
                <span className="flex flex-1 flex-col">
                  <span className="text-base font-semibold">{p.name}</span>
                  <span className="text-[13px] text-brown">{SPECIES_LABEL[p.species]}, {AGE_WORDS[p.age_band]}</span>
                </span>
                {p.id === active?.id && <span className="rounded-xl border-2 border-ink bg-yellow px-2.5 py-0.5 text-xs font-semibold">Selected</span>}
              </button>
            )
          })}
          <button
            type="button"
            onClick={() => { onOpenChange(false); navigate('/pets/new') }}
            className="flex min-h-15 items-center justify-center gap-2 rounded-[20px] border-[2.5px] border-dashed border-ink text-base font-semibold"
          >
            <span aria-hidden="true" className="text-xl leading-none">+</span>Add another pet
          </button>
        </div>
        <BigButton
          disabled={!chosen}
          onClick={() => { if (chosen) { setActivePetId(chosen.id); onOpenChange(false) } }}
        >
          Switch to {chosen?.name ?? '…'}
        </BigButton>
      </SheetContent>
    </Sheet>
  )
}
