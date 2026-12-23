import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { signOut } from '@/features/auth/authApi'
import { useSession } from '@/features/auth/useSession'
import { AGE_WORDS, SEX_LABEL } from '@/features/pets/labels'
import { PetAvatar } from '@/features/pets/PetAvatar'
import { uploadPetPhoto } from '@/features/pets/petsApi'
import { useActivePet, useUpdatePet } from '@/features/pets/usePets'
import { ChevronRight } from '@/features/today/icons'
import { TabHeader } from '@/shared/layout/TabHeader'
import { CameraDialog } from './CameraDialog'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'
import { clearLocalState } from '@/shared/lib/localState'
import { queryKeys } from '@/shared/lib/queryKeys'

const GOAL_MIN = 10, GOAL_MAX = 120, GOAL_STEP = 5

export function ProfilePage() {
  const { pet } = useActivePet()
  const update = useUpdatePet()
  const navigate = useNavigate()
  const uid = useSession().session?.user.id
  const qc = useQueryClient()
  const [goalOpen, setGoalOpen] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const gallery = useRef<HTMLInputElement>(null)
  const upload = useMutation({
    mutationFn: (file: File) => uploadPetPhoto(pet!.id, file),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.pets.all() }); toast.success(`${pet?.name}’s new photo is set`) },
    onError: () => toast.error('Couldn’t save the photo. Check your connection and try again.'),
  })
  if (!pet) return null
  // A family member sees the pet but only its creator (the admin) edits it.
  const isMember = !!uid && !!pet.owner_id && pet.owner_id !== uid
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
        <button type="button" onClick={() => setMenuOpen(true)} aria-label={`Change ${pet.name}’s photo`} className="relative flex-none">
          <PetAvatar pet={pet} size={64} />
          <span aria-hidden="true" className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-ink bg-yellow text-xs">📷</span>
        </button>
        <div className="flex flex-1 flex-col">
          <h1 className="text-[26px] font-semibold leading-tight">{pet.name}</h1>
          <p className="text-[15px] text-brown">{[pet.breed, SEX_LABEL[pet.sex].toLowerCase(), AGE_WORDS[pet.age_band]].filter(Boolean).join(', ')}</p>
        </div>
        {!isMember && <Link to={`/pets/${pet.id}/edit`} className="flex min-h-11 items-center rounded-3xl border-2 border-ink bg-white px-4 text-sm font-semibold">Edit</Link>}
      </div>
      <div className="flex flex-col gap-2.5">
        <Link to={`/share/${pet.id}`} className={row}><Row title="Care card" hint={`Share ${pet.name}'s card`} /><ChevronRight /></Link>
        <Link to="/profile/family" className={row}><Row title="Family sharing" hint="Share reminders, health and emergency card" /><ChevronRight /></Link>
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
      <input ref={gallery} type="file" aria-label="Gallery file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload.mutate(f); e.target.value = '' }} />
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent className="w-[342px] gap-3 rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink">
          <DialogTitle className="text-[22px] font-semibold">{upload.isPending ? `Saving ${pet.name}’s photo…` : `Show off ${pet.name}!`}</DialogTitle>
          <DialogDescription className="text-[15px] text-brown">Take a fresh photo or pick a favourite from your gallery. It becomes {pet.name}’s picture across Pawpino.</DialogDescription>
          <button type="button" onClick={() => { setMenuOpen(false); setCameraOpen(true) }} className="h-12 rounded-3xl border-[2.5px] border-ink bg-yellow text-base font-semibold shadow-[0_3px_0_#111]">Take a new photo</button>
          <button type="button" onClick={() => { setMenuOpen(false); gallery.current?.click() }} className="h-12 rounded-3xl border-[2.5px] border-ink bg-white text-base font-semibold">Pick from my gallery</button>
          <button type="button" onClick={() => setMenuOpen(false)} className="min-h-11 text-[15px] font-medium underline">Not now</button>
        </DialogContent>
      </Dialog>
      <CameraDialog petName={pet.name} open={cameraOpen} onClose={() => setCameraOpen(false)} onCapture={(f) => { setCameraOpen(false); upload.mutate(f) }} />
    </div>
  )
}

function Row({ title, hint }: { title: string; hint: string }) {
  return <span className="flex flex-1 flex-col"><span className="text-base font-semibold">{title}</span><span className="text-[13px] text-brown">{hint}</span></span>
}
