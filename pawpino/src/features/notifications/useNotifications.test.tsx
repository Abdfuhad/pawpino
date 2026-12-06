import { act, renderHook, waitFor } from '@testing-library/react'
import { hookWrapper } from '@/test/render'
import { fetchNotifications, markAllRead } from './notificationsApi'
import { useMarkAllRead, useNotifications } from './useNotifications'

vi.mock('./notificationsApi', () => ({ fetchNotifications: vi.fn(), markAllRead: vi.fn().mockResolvedValue(undefined) }))

it('reads the inbox and marks all read', async () => {
  vi.mocked(fetchNotifications).mockResolvedValue([{ id: 'n1' }] as never)
  const wrapper = hookWrapper()
  const q = renderHook(() => useNotifications(), { wrapper })
  await waitFor(() => expect(q.result.current.data).toEqual([{ id: 'n1' }]))
  const m = renderHook(() => useMarkAllRead(), { wrapper })
  await act(() => m.result.current.mutateAsync())
  expect(markAllRead).toHaveBeenCalled()
})
