import { useNavigate } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { BigButton } from '@/shared/components/BigButton'
import { ChoiceChip } from '@/shared/components/ChoiceChip'
import { PipSays } from '@/shared/components/PipSays'
import { SetupShell, type Go } from './SetupShell'
import { useDraft } from './draft'

export const GOALS = [
  { v: 'care_reminders', label: 'Care reminders', hint: 'Meals, medicine and vet visits' },
  { v: 'health_tracking', label: 'Health tracking', hint: 'Weight, vaccines and symptoms' },
  { v: 'tips', label: 'Care tips and guides', hint: 'Easy advice for every day' },
  { v: 'activity', label: 'Activity and wellbeing', hint: 'Walks, play and happy moods' },
]

export function GoalsStep({ onDone, back = '/setup/age' }: { onDone?: () => void; back?: Go }) {
  const navigate = useNavigate()
  const { session } = useSession()
  const [draft, setDraft] = useDraft()
  const name = draft.name.trim() || 'your pet'
  const toggle = (v: string) =>
    setDraft({ goals: draft.goals.includes(v) ? draft.goals.filter((g) => g !== v) : [...draft.goals, v] })

  return (
    <SetupShell step={3} back={back}>
      <PipSays>Last one! Then {name}'s card is ready.</PipSays>
      <div className="mt-1 flex flex-col gap-1.5">
        <h1 className="text-[28px] font-semibold leading-tight">How can we help {name}?</h1>
        <p className="text-[15px] text-brown">Pick as many as you like. You can change this later.</p>
      </div>
      <div className="flex flex-col gap-2.5">
        {GOALS.map((g) => (
          <ChoiceChip key={g.v} variant="card" mode="checkbox" label={g.label} hint={g.hint} selected={draft.goals.includes(g.v)} onSelect={() => toggle(g.v)} />
        ))}
      </div>
      <div className="flex-1" />
      <BigButton onClick={() => (onDone ? onDone() : navigate(session ? '/setup/card' : '/signup'))}>Make {name}'s card</BigButton>
    </SetupShell>
  )
}
