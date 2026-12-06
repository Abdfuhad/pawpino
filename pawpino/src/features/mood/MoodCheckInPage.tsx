import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useActivePet } from '@/features/pets/usePets'
import { useEmergencyInfo } from '@/features/profile/useEmergencyInfo'
import { telHref } from '@/shared/lib/phone'
import { ChevronRight } from '@/features/today/icons'
import { BigButton } from '@/shared/components/BigButton'
import { BackArrow } from '@/shared/layout/PageHeader'
import type { SymptomDuration } from '@/shared/lib/database.types'
import { cn } from '@/shared/lib/utils'
import { Pip } from '@/shared/pip/Pip'
import { useLogMood } from './useLogMood'

export const SYMPTOMS = [
  { v: 'not_eating', label: 'Not eating' },
  { v: 'itching', label: 'Itching or scratching' },
  { v: 'tired', label: 'Tired' },
  { v: 'sick', label: 'Being sick' },
  { v: 'limping', label: 'Limping' },
  { v: 'other', label: 'Something else' },
]
const DURATIONS: { v: SymptomDuration; label: string }[] = [{ v: 'today', label: 'Today' }, { v: '2_3_days', label: '2 to 3 days' }, { v: 'week_plus', label: 'A week or more' }]

export function MoodCheckInPage() {
  const navigate = useNavigate()
  const { pet } = useActivePet()
  const { data: emergency } = useEmergencyInfo(pet?.id)
  const log = useLogMood(pet?.id)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [duration, setDuration] = useState<SymptomDuration | null>(null)
  const name = pet?.name ?? 'your pet'
  const toggle = (v: string) => setSymptoms((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]))
  const warning = 'Trouble breathing or collapsed? Call a vet now'

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-4">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Back" onClick={() => navigate('/today')} className="flex size-11 items-center justify-center rounded-full border-2 border-ink bg-white"><BackArrow /></button>
        <span className="text-base font-semibold">Mood check-in</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <h1 className="text-[26px] font-semibold leading-tight">What have you noticed?</h1>
          <p className="text-[15px] text-brown">Sorry {name} isn't feeling great. Pick all that apply.</p>
        </div>
        <span className="flex size-21 flex-none items-center justify-center overflow-hidden rounded-full bg-peach"><Pip pose="resting" size={76} /></span>
      </div>
      <div className="flex flex-wrap gap-2">
        {SYMPTOMS.map((s) => {
          const on = symptoms.includes(s.v)
          return (
            <button key={s.v} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(s.v)} className={cn('flex min-h-11 items-center gap-1.5 rounded-3xl border-[2.5px] border-ink px-4 text-[15px] font-semibold', on ? 'bg-yellow shadow-[0_3px_0_#111]' : 'bg-white')}>
              {on && <Check />}{s.label}
            </button>
          )
        })}
      </div>
      <section aria-label="How long" className="flex flex-col gap-2">
        <span className="text-base font-semibold">For how long?</span>
        <div className="flex gap-2" role="radiogroup">
          {DURATIONS.map((d) => (
            <button key={d.v} type="button" role="radio" aria-checked={duration === d.v} onClick={() => setDuration(d.v)} className={cn('min-h-11 flex-1 rounded-3xl border-[2.5px] border-ink px-2 text-sm font-semibold', duration === d.v ? 'bg-yellow shadow-[0_3px_0_#111]' : 'bg-white')}>
              {d.label}
            </button>
          ))}
        </div>
      </section>
      <div className="flex items-start gap-3 rounded-[20px] border-[2.5px] border-ink bg-paleyellow p-3.5">
        <Pip pose="hello" size={40} />
        <p className="text-sm leading-relaxed">Keep an eye on {name} and jot down anything new. If it lasts more than a day or two, a vet visit is a good idea.</p>
      </div>
      {emergency?.vet_phone ? (
        <a href={telHref(emergency.vet_phone)} className="flex min-h-14 items-center gap-3 rounded-[20px] border-[2.5px] border-ink bg-white px-3.5 py-1.5 text-left">
          <span className="flex size-9 flex-none items-center justify-center rounded-full bg-[#FFD6D0]" aria-hidden="true"><Phone /></span>
          <span className="flex-1 text-sm font-semibold leading-tight">{warning}</span>
          <ChevronRight />
        </a>
      ) : (
        <div className="flex min-h-14 items-center gap-3 rounded-[20px] border-[2.5px] border-ink bg-white px-3.5 py-1.5">
          <span className="flex size-9 flex-none items-center justify-center rounded-full bg-[#FFD6D0]" aria-hidden="true"><Phone /></span>
          <span className="flex-1 text-sm font-semibold leading-tight">{warning}</span>
        </div>
      )}
      <div className="flex-1" />
      <BigButton
        disabled={symptoms.length === 0 || !duration || log.isPending}
        onClick={() => log.mutate({ mood: 'not_great', symptoms, duration: duration! }, { onSuccess: () => navigate('/today') })}
      >
        Save check-in
      </BigButton>
      <button type="button" onClick={() => navigate('/today')} className="min-h-11 text-[15px] font-medium underline">Skip for now</button>
    </div>
  )
}

function Check() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg> }
function Phone() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></svg> }
