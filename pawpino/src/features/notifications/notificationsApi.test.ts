import { supabase } from '@/shared/lib/supabase'
import { mockSupabase } from '@/test/supabaseMock'
import { fetchNotifications, insertNotifications, markAllRead } from './notificationsApi'

vi.mock('@/shared/lib/supabase', () => ({ supabase: { from: vi.fn() } }))

it('fetches newest first, inserts with the user id, marks unread as read', async () => {
  const sb = mockSupabase({ notifications: { data: [{ id: 'n1' }], error: null } })
  vi.mocked(supabase.from).mockImplementation(sb.from as never)
  expect(await fetchNotifications()).toEqual([{ id: 'n1' }])
  expect(sb.argsOf('notifications', 'order')).toEqual(['created_at', { ascending: false }])
  await insertNotifications('u1', [])
  await insertNotifications('u1', [{ kind: 'streak', title: '4 day streak!' }])
  expect(sb.allArgsOf('notifications', 'insert')).toEqual([[[{ kind: 'streak', title: '4 day streak!', user_id: 'u1' }]]])
  await markAllRead()
  expect(sb.argsOf('notifications', 'update')).toEqual([{ read: true }])
})

it('throws supabase errors', async () => {
  vi.mocked(supabase.from).mockImplementation(mockSupabase({ notifications: { data: null, error: { message: 'x' } } }).from as never)
  await expect(fetchNotifications()).rejects.toThrow('x')
  await expect(markAllRead()).rejects.toThrow('x')
  await expect(insertNotifications('u', [{ kind: 'k', title: 't' }])).rejects.toThrow('x')
})
