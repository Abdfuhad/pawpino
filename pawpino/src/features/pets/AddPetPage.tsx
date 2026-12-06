import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useSession } from '@/features/auth/useSession'
import { AgeStep } from '@/features/onboarding/AgeStep'
import { GoalsStep } from '@/features/onboarding/GoalsStep'
import { PetStep } from '@/features/onboarding/PetStep'
import { clearDraft, readDraft } from '@/features/onboarding/draft'
import { queryKeys } from '@/shared/lib/queryKeys'
import { createPetFromDraft } from './petsApi'
import { setActivePetId } from './usePets'

/** The three setup steps again, writing straight to the database at the end. */
export function AddPetPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { session } = useSession()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const save = useMutation({
    mutationFn: async () => {
      const d = readDraft()
      if (!d || !session) throw new Error('Nothing to save')
      return createPetFromDraft(d, session.user.id)
    },
    onSuccess: (pet) => {
      clearDraft()
      setActivePetId(pet.id)
      qc.invalidateQueries({ queryKey: queryKeys.pets.all() })
      navigate('/today')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  if (step === 1) return <PetStep back="/today" onNext={() => setStep(2)} />
  if (step === 2) return <AgeStep back={() => setStep(1)} onNext={() => setStep(3)} />
  return <GoalsStep back={() => setStep(2)} onDone={() => save.mutate()} />
}
