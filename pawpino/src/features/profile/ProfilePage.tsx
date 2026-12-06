import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { signOut } from '@/features/auth/authApi'
import { AGE_WORDS, SEX_LABEL } from '@/features/pets/labels'
import { PetAvatar } from '@/features/pets/PetAvatar'
import { useActivePet, useUpdatePet } from '@/features/pets/usePets'
import { ChevronRight } from '@/features/today/icons'
import { TabHeader } from '@/shared/layout/TabHeader'
import { clearLocalState } from '@/shared/lib/localState'

const GOAL_MIN = 10, GOAL_MAX = 120, GOAL_STEP = 5

export function ProfilePage() {
  const { pet } = useActivePet()
  const update = useUpdatePet()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [goalOpen, setGoalOpen] = useState(false)
  if (!pet) return null
  const goal = pet.walk_goal_min
  const setGoal = (n: number) => update.mutate({ id: pet.id, patch: { walk_goal_min: Math.min(GOAL_MAX, Math.max(GOAL_MIN, n)) } })
  // No push in v1: reminders are the in-app bell, so there is nothing to ask the browser for.
  const reminders = () => toast('Reminders live in the bell at the top of Today')
  const logOut = async () => {
    try { await signOut() } catch (e) { return toast.error(e instanceof Error ? e.message : 'Could not log out') }
    qc.clear()
    clearLocalState()
    navigate('/')
  }
  const row = 'flex min-h-16 w-full items-center gap-3 rounded-[20px] border-[2.5px] border-ink bg-white px-4 text-left'

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-6 pt-4">
      <TabHeader pet={pet} />
      <div className="flex items-center gap-3">
        <PetAvatar pet={pet} size={64} />
        <div className="flex flex-1 flex-col">
          <h1 className="text-[26px] font-semibold leading-tight">{pet.name}</h1>
          <p className="text-[15px] text-brown">{[pet.breed, SEX_LABEL[pet.sex].toLowerCase(), AGE_WORDS[pet.age_band]].filter(Boolean).join(', ')}</p>
        </div>
        <Link to={`/pets/${pet.id}/edit`} className="flex min-h-11 items-center rounded-3xl border-2 border-ink bg-white px-4 text-sm font-semibold">Edit</Link>
      </div>
      <div className="flex flex-col gap-2.5">
        <Link to={`/share/${pet.id}`} className={row}><Row title="Care card" hint={`Share ${pet.name}'s card`} /><ChevronRight /></Link>
        <div className={`${row} opacity-60`} aria-disabled="true"><Row title="Family sharing" hint="Coming soon" /></div>
        <button type="button" onClick={reminders} className={row}><Row title="Reminders" hint="Walks, meals, vaccines" /><ChevronRight /></button>
        <div className={`${row} flex-col items-stretch py-3`}>
          <button type="button" onClick={() => setGoalOpen((o) => !o)} aria-expanded={goalOpen} className="flex w-full items-center gap-3 text-left"><Row title="Walk goal" hint={`${goal} minutes a day`} /><ChevronRight /></button>
          {goalOpen && (
            <div className="mt-3 flex items-center justify-center gap-4" role="group" aria-label="Walk goal">
              <button type="button" aria-label="Less" onClick={() => setGoal(goal - GOAL_STEP)} disabled={goal <= GOAL_MIN} className="size-11 rounded-full border-2 border-ink bg-paleyellow text-xl font-semibold disabled:opacity-40">−</button>
              <span className="min-w-20 text-center text-xl font-semibold">{goal} min</span>
              <button type="button" aria-label="More" onClick={() => setGoal(goal + GOAL_STEP)} disabled={goal >= GOAL_MAX} className="size-11 rounded-full border-2 border-ink bg-paleyellow text-xl font-semibold disabled:opacity-40">+</button>
            </div>
          )}
        </div>
        <Link to="/profile/emergency" className={row}><Row title="Emergency card" hint="Vet, allergies and QR code" /><ChevronRight /></Link>
        <button type="button" onClick={logOut} className={`${row} justify-center text-coral`}><span className="font-semibold">Log out</span></button>
      </div>
    </div>
  )
}

function Row({ title, hint }: { title: string; hint: string }) {
  return <span className="flex flex-1 flex-col"><span className="text-base font-semibold">{title}</span><span className="text-[13px] text-brown">{hint}</span></span>
}
