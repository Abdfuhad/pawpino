import { useNavigate } from 'react-router'
import { BigButton } from '@/shared/components/BigButton'
import { ChoiceChip } from '@/shared/components/ChoiceChip'
import { PipSays } from '@/shared/components/PipSays'
import type { AgeBand } from '@/shared/lib/database.types'
import { SetupShell } from './SetupShell'
import { useDraft } from './draft'

export const AGE_BANDS: { v: AgeBand; label: string; hint: string }[] = [
  { v: 'under_1', label: 'Under 1 year', hint: 'A little bundle of energy' },
  { v: '1_3', label: '1 to 3 years', hint: 'Young and playful' },
  { v: '4_7', label: '4 to 7 years', hint: 'In their prime' },
  { v: '8_plus', label: '8 years and up', hint: 'Wise and wonderful' },
]

export function AgeStep({ onNext = '/setup/goals', back = '/setup/pet' }: { onNext?: string; back?: string }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useDraft()
  const name = draft.name.trim() || 'your pet'
  return (
    <SetupShell step={2} back={back}>
      <PipSays>Nice to meet you, {name}! Just a couple more questions.</PipSays>
      <div className="mt-1 flex flex-col gap-1.5">
        <h1 className="text-[28px] font-semibold leading-tight">How old is {name}?</h1>
        <p className="text-[15px] text-brown">This helps us share tips that suit their age.</p>
      </div>
      <div className="flex flex-col gap-2.5" role="radiogroup">
        {AGE_BANDS.map((a) => (
          <ChoiceChip key={a.v} variant="card" mode="radio" label={a.label} hint={a.hint} selected={draft.ageBand === a.v} onSelect={() => setDraft({ ageBand: a.v })} />
        ))}
      </div>
      <div className="flex-1" />
      <BigButton disabled={!draft.ageBand} onClick={() => navigate(onNext)}>Next</BigButton>
    </SetupShell>
  )
}
