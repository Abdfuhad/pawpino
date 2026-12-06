import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSession } from '@/features/auth/useSession'
import { createPetFromDraft } from '@/features/pets/petsApi'
import { setActivePetId } from '@/features/pets/usePets'
import { queryKeys } from '@/shared/lib/queryKeys'
import { clearDraft, readDraft } from './draft'

/** After sign-up, turn the sessionStorage draft into a real pet exactly once. */
export function useMaterializeDraft() {
  const { session } = useSession()
  const qc = useQueryClient()
  const started = useRef(false)
  const [state, setState] = useState<{ status: 'idle' | 'saving' | 'done' | 'error'; error?: string }>({ status: 'idle' })
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  useEffect(() => {
    if (!session || started.current) return
    const draft = readDraft()
    if (!draft) return
    started.current = true
    setState({ status: 'saving' })
    createPetFromDraft(draft, session.user.id)
      .then((pet) => {
        clearDraft()
        setActivePetId(pet.id)
        qc.invalidateQueries({ queryKey: queryKeys.pets.all() })
        setState({ status: 'done' })
      })
      .catch((e: unknown) => {
        started.current = false // leave the draft so a retry can work
        setState({ status: 'error', error: e instanceof Error ? e.message : 'Something went wrong' })
      })
  }, [session, qc, attempt])

  return { ...state, retry }
}
