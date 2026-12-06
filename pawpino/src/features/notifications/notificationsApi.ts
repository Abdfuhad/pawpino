import type { NotificationRow } from '@/shared/lib/database.types'
import { supabase } from '@/shared/lib/supabase'
import type { NotificationInsert } from './generate'

export async function fetchNotifications(): Promise<NotificationRow[]> {
  const { data, error } = await supabase.from('notifications').select().order('created_at', { ascending: false }).limit(50)
  if (error) throw new Error(error.message)
  return (data ?? []) as NotificationRow[]
}

export async function insertNotifications(userId: string, rows: NotificationInsert[]) {
  if (rows.length === 0) return
  const { error } = await supabase.from('notifications').insert(rows.map((r) => ({ ...r, user_id: userId })))
  if (error) throw new Error(error.message)
}

export async function markAllRead() {
  const { error } = await supabase.from('notifications').update({ read: true }).eq('read', false)
  if (error) throw new Error(error.message)
}
