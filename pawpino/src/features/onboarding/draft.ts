import { useCallback, useState } from 'react'
import { z } from 'zod'

const KEY = 'pawpino.petDraft'

export const petDraftSchema = z.object({
  name: z.string(),
  species: z.enum(['dog', 'cat', 'other']),
  petType: z.string().optional(), // only for species 'other', e.g. Rabbit
  breed: z.string().optional(),
  sex: z.enum(['male', 'female', 'other']),
  ageBand: z.enum(['under_1', '1_3', '4_7', '8_plus']).optional(),
  goals: z.array(z.string()),
})
export type PetDraft = z.infer<typeof petDraftSchema>

export const emptyDraft: PetDraft = { name: '', species: 'dog', sex: 'other', goals: [] }

export function readDraft(): PetDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const parsed = petDraftSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

export function writeDraft(d: PetDraft) {
  sessionStorage.setItem(KEY, JSON.stringify(d))
}

export function clearDraft() {
  sessionStorage.removeItem(KEY)
}

export function useDraft(): [PetDraft, (patch: Partial<PetDraft>) => void] {
  const [draft, setState] = useState<PetDraft>(() => readDraft() ?? emptyDraft)
  const setDraft = useCallback((patch: Partial<PetDraft>) => {
    setState((prev) => {
      const next = { ...prev, ...patch }
      writeDraft(next)
      return next
    })
  }, [])
  return [draft, setDraft]
}
