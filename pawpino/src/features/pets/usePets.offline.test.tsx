import { renderHook, waitFor } from '@testing-library/react'
import { onlineManager } from '@tanstack/react-query'
import { hookWrapper } from '@/test/render'
import { listPets } from './petsApi'
import { useActivePet } from './usePets'

vi.mock('./petsApi', () => ({ listPets: vi.fn(), updatePet: vi.fn() }))

afterEach(() => onlineManager.setOnline(true))

it('reports isOffline while the first pets fetch is paused with no network', async () => {
  onlineManager.setOnline(false)
  vi.mocked(listPets).mockResolvedValue([])
  const { result } = renderHook(() => useActivePet(), { wrapper: hookWrapper() })
  await waitFor(() => expect(result.current.isOffline).toBe(true))
  expect(result.current.isLoading).toBe(true)
  expect(result.current.pets).toEqual([])
})
