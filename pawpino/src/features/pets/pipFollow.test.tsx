import { act, render } from '@testing-library/react'
import { Pip } from '@/shared/pip/Pip'
import { hookWrapper } from '@/test/render'
import { useActivePet, setActivePetId } from './usePets'
import { listPets } from './petsApi'

vi.mock('./petsApi', () => ({ listPets: vi.fn(), updatePet: vi.fn() }))

it('Pip follows the active pet when switching', async () => {
  localStorage.clear()
  vi.mocked(listPets).mockResolvedValue([
    { id: 'a', name: 'Rex', species: 'dog', breed: null },
    { id: 'b', name: 'Thumper', species: 'other', breed: 'Rabbit' },
  ] as never)
  const Wrapper = hookWrapper()
  function Probe() { useActivePet(); return <Pip pose="hello" /> }
  const { container, findByRole } = render(<Probe />, { wrapper: Wrapper as never })
  await findByRole('img')
  await act(async () => { await new Promise((r) => setTimeout(r, 50)) })
  expect(container.querySelector('ellipse[fill="#C97A2B"]')).not.toBeNull()
  act(() => setActivePetId('b'))
  expect(container.querySelector('ellipse[fill="#C97A2B"]')).toBeNull()
  expect(container.querySelector('svg')?.getAttribute('style')).toContain('216')
})
