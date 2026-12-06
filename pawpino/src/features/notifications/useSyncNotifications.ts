import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useSession } from '@/features/auth/useSession'
import { useVaccines } from '@/features/health/useHealth'
import { useActivePet } from '@/features/pets/usePets'
import { useStreak } from '@/features/streak/useStreak'
import { toLocalDate } from '@/shared/lib/dates'
import { queryKeys } from '@/shared/lib/queryKeys'
import { generateNotifications } from './generate'
import { insertNotifications } from './notificationsApi'
import { useNotifications } from './useNotifications'

const synced = new Set<string>()

/** Once per pet per session: write today's generated reminders into the inbox. */
export function useSyncNotifications(petId: string | undefined) {
  const { session } = useSession()
  const { pets } = useActivePet()
  const pet = pets.find((p) => p.id === petId)
  const { data: vaccines } = useVaccines(petId)
  const { current, ready: streakReady } = useStreak(petId)
  const { data: existing } = useNotifications()
  const qc = useQueryClient()
  const running = useRef(false)

  useEffect(() => {
    const userId = session?.user.id
    if (!pet || !vaccines || !existing || !streakReady || !userId || synced.has(pet.id) || running.current) return
    const rows = generateNotifications({ pet, vaccines, streak: current, today: toLocalDate(), existing })
    synced.add(pet.id)
    if (rows.length === 0) return
    running.current = true
    insertNotifications(userId, rows)
      .then(() => qc.invalidateQueries({ queryKey: queryKeys.notifications.all() }))
      .catch(() => synced.delete(pet.id))
      .finally(() => { running.current = false })
  }, [pet, vaccines, existing, current, streakReady, session, qc])
}
