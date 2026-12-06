import { act, renderHook, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { hookWrapper } from '@/test/render'
import * as api from './healthApi'
import { useAddWeight, useSaveVisit, useSetVaccine, useVaccines } from './useHealth'

vi.mock('./healthApi')
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

it('queries vaccines and runs the three mutations', async () => {
  vi.mocked(api.fetchVaccines).mockResolvedValue([{ id: 'v1' }] as never)
  vi.mocked(api.updateVaccine).mockResolvedValue()
  vi.mocked(api.insertVisit).mockResolvedValue()
  vi.mocked(api.updateVisit).mockResolvedValue()
  vi.mocked(api.insertWeight).mockResolvedValue()
  const wrapper = hookWrapper()
  const q = renderHook(() => useVaccines('p1'), { wrapper })
  await waitFor(() => expect(q.result.current.data).toEqual([{ id: 'v1' }]))
  const set = renderHook(() => useSetVaccine('p1'), { wrapper })
  await act(() => set.result.current.mutateAsync({ id: 'v1', patch: { last_dose: '2026-01-01' } }))
  expect(api.updateVaccine).toHaveBeenCalledWith('v1', { last_dose: '2026-01-01' })
  const visit = renderHook(() => useSaveVisit('p1'), { wrapper })
  await act(() => visit.result.current.mutateAsync({ visit: { title: 'Shot', at: 'x' } }))
  await act(() => visit.result.current.mutateAsync({ id: 'vis1', visit: { title: 'Moved', at: 'y' } }))
  expect(api.insertVisit).toHaveBeenCalledWith({ title: 'Shot', at: 'x', pet_id: 'p1' })
  expect(api.updateVisit).toHaveBeenCalledWith('vis1', { title: 'Moved', at: 'y' })
  const w = renderHook(() => useAddWeight('p1'), { wrapper })
  await act(() => w.result.current.mutateAsync(25))
  expect(api.insertWeight).toHaveBeenCalledWith('p1', 25, expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/))
})

it('toasts mutation errors', async () => {
  vi.mocked(api.insertWeight).mockRejectedValue(new Error('offline'))
  const w = renderHook(() => useAddWeight('p1'), { wrapper: hookWrapper() })
  await act(() => w.result.current.mutateAsync(25).catch(() => undefined))
  expect(toast.error).toHaveBeenCalledWith('offline')
})
