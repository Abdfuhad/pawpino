import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { writeDraft } from '@/features/onboarding/draft'
import { renderWithRouter } from '@/test/render'
import { AddPetPage } from './AddPetPage'
import { EditPetPage } from './EditPetPage'
import { createPetFromDraft, listPets, updatePet } from './petsApi'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
vi.mock('./petsApi', () => ({ createPetFromDraft: vi.fn(), updatePet: vi.fn(), listPets: vi.fn() }))

const pet = { id: 'p1', name: 'Buddy', species: 'dog', sex: 'male', age_band: '1_3', breed: 'Labrador', photo_url: null, meals_per_day: 2, walk_goal_min: 30, goals: [] }

beforeEach(() => { localStorage.clear(); vi.mocked(useSession).mockReturnValue({ session: { user: { id: 'u1' } }, loading: false } as never) })

it('edit page saves the trimmed form and returns to profile', async () => {
  vi.mocked(listPets).mockResolvedValue([pet] as never)
  vi.mocked(updatePet).mockResolvedValue(pet as never)
  renderWithRouter(<Routes><Route path="/pets/:petId/edit" element={<EditPetPage />} /><Route path="/profile" element={<p>profile</p>} /></Routes>, { route: '/pets/p1/edit' })
  fireEvent.change(await screen.findByLabelText('Name'), { target: { value: '  Buddy Boy ' } })
  fireEvent.change(screen.getByLabelText(/Breed/), { target: { value: '' } })
  fireEvent.click(screen.getByRole('radio', { name: 'Female' }))
  fireEvent.click(screen.getByRole('button', { name: /Save/ }))
  await screen.findByText('profile')
  expect(updatePet).toHaveBeenCalledWith('p1', expect.objectContaining({ name: 'Buddy Boy', breed: null, sex: 'female' }))
})

it('add page walks pet → age → goals then creates the pet', async () => {
  writeDraft({ name: 'Mochi', species: 'cat', sex: 'female', ageBand: '4_7', goals: [] })
  vi.mocked(createPetFromDraft).mockResolvedValue({ ...pet, id: 'p2' } as never)
  renderWithRouter(<Routes><Route path="/pets/new" element={<AddPetPage />} /><Route path="/today" element={<p>today</p>} /></Routes>, { route: '/pets/new' })
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  fireEvent.click(screen.getByRole('button', { name: "Make Mochi's card" }))
  await waitFor(() => expect(screen.getByText('today')).toBeInTheDocument())
  expect(createPetFromDraft).toHaveBeenCalledWith(expect.objectContaining({ name: 'Mochi' }), 'u1')
  expect(localStorage.getItem('pawpino.activePetId')).toBe('p2')
})
