import { act, renderHook } from '@testing-library/react'
import { hookWrapper } from '@/test/render'
import { upsertMood } from './moodApi'
import { useLogMood } from './useLogMood'

vi.mock('./moodApi', () => ({ upsertMood: vi.fn().mockResolvedValue(undefined) }))

it('logs the mood for the active pet', async () => {
  const { result } = renderHook(() => useLogMood('p1'), { wrapper: hookWrapper() })
  await act(() => result.current.mutateAsync({ mood: 'happy' }))
  expect(upsertMood).toHaveBeenCalledWith('p1', { mood: 'happy' })
})
