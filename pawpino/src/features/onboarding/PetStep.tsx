import { Link, useNavigate } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { BigButton } from '@/shared/components/BigButton'
import { ChoiceChip } from '@/shared/components/ChoiceChip'
import { Field } from '@/shared/components/Field'
import { PipSays } from '@/shared/components/PipSays'
import type { PetSex, Species } from '@/shared/lib/database.types'
import { SetupShell } from './SetupShell'
import { useDraft } from './draft'

const KINDS: { v: Species; label: string }[] = [{ v: 'dog', label: 'Dog' }, { v: 'cat', label: 'Cat' }, { v: 'other', label: 'Other' }]
const SEXES: { v: PetSex; label: string }[] = [{ v: 'boy', label: 'Boy' }, { v: 'girl', label: 'Girl' }, { v: 'unknown', label: 'Not sure' }]

export function PetStep({ onNext = '/setup/age', back = '/intro' }: { onNext?: string; back?: string }) {
  const navigate = useNavigate()
  const { session } = useSession()
  const [draft, setDraft] = useDraft()
  const name = draft.name.trim()
  const valid = name.length > 0

  return (
    <SetupShell step={1} back={back}>
      <PipSays>Yay, a new friend! Who are we looking after?</PipSays>
      <h1 className="text-[28px] font-semibold leading-tight">Tell us about your pet</h1>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">What kind of pet?</legend>
        <div className="flex gap-2" role="radiogroup">
          {KINDS.map((k) => <ChoiceChip key={k.v} mode="radio" label={k.label} selected={draft.species === k.v} onSelect={() => setDraft({ species: k.v })} />)}
        </div>
      </fieldset>
      <Field label="What's their name?" value={draft.name} onChange={(e) => setDraft({ name: e.target.value })} autoComplete="off" />
      <Field label="Breed" hint="(optional)" placeholder="e.g. Labrador" value={draft.breed ?? ''} onChange={(e) => setDraft({ breed: e.target.value })} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">Is {name || 'your pet'} a boy or a girl?</legend>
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
      <BigButton disabled={!valid} onClick={() => navigate(onNext)}>Next</BigButton>
    </SetupShell>
  )
}
