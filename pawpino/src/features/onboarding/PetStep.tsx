import { useState } from 'react'
import { Link } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { BigButton } from '@/shared/components/BigButton'
import { ChoiceChip } from '@/shared/components/ChoiceChip'
import { setPipSpecies } from '@/shared/pip/species'
import { Field } from '@/shared/components/Field'
import { PipSays } from '@/shared/components/PipSays'
import type { PetSex, Species } from '@/shared/lib/database.types'
import { SetupShell, useGo, type Go } from './SetupShell'
import { useDraft } from './draft'

const KINDS: { v: Species; label: string }[] = [{ v: 'dog', label: 'Dog' }, { v: 'cat', label: 'Cat' }, { v: 'other', label: 'Other' }]
const COMMON_OTHER = ['Rabbit', 'Hamster', 'Parrot', 'Guinea pig']
const SEXES: { v: PetSex; label: string }[] = [{ v: 'male', label: 'Male' }, { v: 'female', label: 'Female' }, { v: 'other', label: 'Other' }]

export function PetStep({ onNext = '/setup/age', back = '/intro' }: { onNext?: Go; back?: Go }) {
  const go = useGo()
  const { session } = useSession()
  const [draft, setDraft] = useDraft()
  const name = draft.name.trim()
  const [typeFocused, setTypeFocused] = useState(false)
  const isOther = draft.species === 'other'
  const valid = name.length > 0 && (!isOther || !!draft.petType?.trim())

  return (
    <SetupShell step={1} back={back}>
      <PipSays>Yay, a new friend! Who are we looking after?</PipSays>
      <h1 className="text-[28px] font-semibold leading-tight">Tell us about your pet</h1>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">What kind of pet?</legend>
        <div className="flex gap-2" role="radiogroup">
          {KINDS.map((k) => <ChoiceChip key={k.v} mode="radio" label={k.label} selected={draft.species === k.v} onSelect={() => { setDraft({ species: k.v }); setPipSpecies(k.v, draft.petType) }} />)}
        </div>
      </fieldset>
      {isOther && (
        <div className="flex flex-col gap-2">
          <Field
            label="What type of pet?"
            placeholder="e.g. Rabbit"
            value={draft.petType ?? ''}
            onChange={(e) => { setDraft({ petType: e.target.value }); setPipSpecies('other', e.target.value) }}
            onFocus={() => setTypeFocused(true)}
            onBlur={() => setTypeFocused(false)}
            autoComplete="off"
          />
          {typeFocused && (
            <div className="flex flex-wrap gap-2">
              {COMMON_OTHER.map((t) => (
                // mousedown keeps the input focused so the chips don't vanish before the click lands
                <button key={t} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setDraft({ petType: t }); setPipSpecies('other', t) }} className="min-h-9 rounded-full border-[2.5px] border-ink bg-white px-3 text-sm font-semibold">{t}</button>
              ))}
            </div>
          )}
        </div>
      )}
      <Field label="What's their name?" value={draft.name} onChange={(e) => setDraft({ name: e.target.value })} autoComplete="off" />
      <Field label="Breed" hint="(optional)" placeholder={isOther ? 'e.g. Holland Lop' : 'e.g. Labrador'} value={draft.breed ?? ''} onChange={(e) => setDraft({ breed: e.target.value })} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">Is {name || 'your pet'} male or female?</legend>
        <div className="flex gap-2" role="radiogroup">
          {SEXES.map((s) => <ChoiceChip key={s.v} mode="radio" label={s.label} selected={draft.sex === s.v} onSelect={() => setDraft({ sex: s.v })} />)}
        </div>
      </fieldset>
      {session && (
        <Link to="/pets/new" className="flex min-h-11 items-center justify-center gap-2 text-[15px] font-semibold underline">
          <span aria-hidden="true" className="text-lg leading-none">+</span>
          <span>Add another pet</span>
        </Link>
      )}
      <div className="flex-1" />
      <BigButton disabled={!valid} onClick={() => go(onNext)}>Next</BigButton>
    </SetupShell>
  )
}
