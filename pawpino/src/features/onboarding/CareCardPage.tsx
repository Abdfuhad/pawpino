import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AGE_LABEL, SEX_LABEL, SPECIES_LABEL } from '@/features/pets/labels'
import { uploadPetPhoto } from '@/features/pets/petsApi'
import { useActivePet } from '@/features/pets/usePets'
import { BigButton } from '@/shared/components/BigButton'
import { queryKeys } from '@/shared/lib/queryKeys'
import { Pip } from '@/shared/pip/Pip'
import { Switch } from '@/shared/ui/switch'
import { useMaterializeDraft } from './useMaterializeDraft'

export function CareCardPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const draftState = useMaterializeDraft()
  const retryDraft = draftState.retry
  const { pet, isLoading } = useActivePet()
  const [reminders, setReminders] = useState(true)
  const fileRef = useRef<HTMLInputElement>(null)
  const upload = useMutation({
    mutationFn: (file: File) => uploadPetPhoto(pet!.id, file),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.pets.all() }),
    onError: (e: Error) => toast.error(e.message),
  })

  if (draftState.status === 'error') {
    return (
      <div className="flex flex-col gap-3 p-6">
        <p role="alert" className="text-coral">{draftState.error}</p>
        <BigButton onClick={retryDraft}>Try again</BigButton>
      </div>
    )
  }
  if (!pet) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-brown">
        <Pip pose="resting" size={120} />
        <p className="text-sm">{isLoading || draftState.status === 'saving' ? 'Making the card…' : 'No pet yet.'}</p>
      </div>
    )
  }
  const name = pet.name

  // No push in v1: the switch is a preference for the in-app bell only.
  function askReminders(on: boolean) {
    setReminders(on)
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-6 pb-7 pt-4">
      <div className="flex flex-col items-center gap-1 text-center">
        <Pip pose="done" size={96} />
        <h1 className="text-[29px] font-semibold leading-tight">Meet {name}'s care card</h1>
        <p className="text-[15px] text-brown">All set! Here's what we'll do together.</p>
      </div>

      <div className="overflow-hidden rounded-[28px] border-[2.5px] border-ink bg-white shadow-[0_5px_0_#111]">
        <div className="flex items-center gap-4 bg-yellow p-4.5">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload.mutate(e.target.files[0])} />
          <button
            type="button"
            aria-label={`Add ${name}'s photo`}
            onClick={() => fileRef.current?.click()}
            className="flex size-25 flex-none flex-col items-center justify-center gap-0.5 overflow-hidden rounded-full border-[2.5px] border-dashed border-ink bg-white text-xs font-medium"
          >
            {pet.photo_url ? <img src={pet.photo_url} alt="" className="size-full object-cover" /> : <><CameraIcon />{upload.isPending ? 'Uploading…' : 'Add photo'}</>}
          </button>
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-col">
              <span className="text-[32px] font-semibold leading-none">{name}</span>
              {pet.breed && <span className="text-sm font-medium">{pet.breed}</span>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[SPECIES_LABEL[pet.species], SEX_LABEL[pet.sex], AGE_LABEL[pet.age_band]].map((c) => (
                <span key={c} className="rounded-[14px] border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-medium">{c}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5 border-t-[2.5px] border-dashed border-ink px-4 pb-4 pt-3.5">
          <Stat label="Meals" value={`${pet.meals_per_day}x a day`} />
          <Stat label="Walks" value={`${pet.walk_goal_min} min`} />
          <Stat label="Vaccines" value="Add dates" />
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-[22px] border-[2.5px] border-ink bg-white px-3.5 py-3">
        <span className="flex size-11 flex-none items-center justify-center rounded-[14px] bg-peach" aria-hidden="true"><BellIcon /></span>
        <div className="flex flex-1 flex-col">
          <span className="text-base font-semibold">Gentle reminders</span>
          <span className="text-[13px] leading-tight text-brown">Meals, medicine and vet visits for {name}</span>
        </div>
        <Switch checked={reminders} onCheckedChange={askReminders} aria-label="Gentle reminders" className="h-7.5 w-13 border-2 border-ink data-[state=checked]:bg-ink data-[state=unchecked]:bg-white [&>span]:bg-yellow [&>span]:border-2 [&>span]:border-ink" />
      </div>

      <div className="flex-1" />
      <BigButton onClick={() => navigate('/today')}>Go to {name}'s day <span aria-hidden="true">→</span></BigButton>
      <button type="button" onClick={() => navigate(`/share/${pet.id}`)} className="min-h-12 text-base font-medium underline">Save and share card</button>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-2xl border-2 border-ink bg-[#FFF4CC] px-2 py-2.5 text-center">
      <span className="text-xs text-brown">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  )
}

const stroke = { fill: 'none', stroke: '#111', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
function CameraIcon() { return <svg width="26" height="26" viewBox="0 0 24 24" {...stroke}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg> }
function BellIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}><path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0" /></svg> }
