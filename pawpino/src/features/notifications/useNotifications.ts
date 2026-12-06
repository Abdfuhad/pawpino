// Minimal until Task 16 replaces it with the Supabase query.
import type { NotificationRow } from '@/shared/lib/database.types'
export function useNotifications(): { data: NotificationRow[] | undefined } {
  return { data: [] }
}
