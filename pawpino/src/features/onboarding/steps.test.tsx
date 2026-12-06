import { fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { renderWithRouter } from '@/test/render'
import { AgeStep } from './AgeStep'
import { readDraft, writeDraft } from './draft'
import { GoalsStep } from './GoalsStep'
import { IntroPage } from './IntroPage'

vi.mock('@/features/auth/useSession', () => ({ useSession: vi.fn() }))
beforeEach(() => { localStorage.clear(); vi.mocked(useSession).mockReturnValue({ session: null, loading: false } as never) })

it('intro leads to pet setup', () => {
  renderWithRouter(<Routes><Route path="/intro" element={<IntroPage />} /><Route path="/setup/pet" element={<p>pet step</p>} /></Routes>, { route: '/intro' })
  fireEvent.click(screen.getByRole('button', { name: 'Set up my pet' }))
  expect(screen.getByText('pet step')).toBeInTheDocument()
})

it('age step stores the band and moves on', () => {
  writeDraft({ name: 'Buddy', species: 'dog', sex: 'male', goals: [] })
  renderWithRouter(<Routes><Route path="/setup/age" element={<AgeStep />} /><Route path="/setup/goals" element={<p>goals</p>} /></Routes>, { route: '/setup/age' })
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  fireEvent.click(screen.getByRole('radio', { name: /1 to 3 years/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(readDraft()?.ageBand).toBe('1_3')
  expect(screen.getByText('goals')).toBeInTheDocument()
})

it('goals step toggles goals and sends a signed-out user to sign up', () => {
  writeDraft({ name: 'Buddy', species: 'dog', sex: 'male', ageBand: '1_3', goals: [] })
  renderWithRouter(<Routes><Route path="/setup/goals" element={<GoalsStep />} /><Route path="/signup" element={<p>signup</p>} /></Routes>, { route: '/setup/goals' })
  fireEvent.click(screen.getByRole('checkbox', { name: /Care reminders/ }))
  fireEvent.click(screen.getByRole('checkbox', { name: /Health tracking/ }))
  fireEvent.click(screen.getByRole('checkbox', { name: /Care reminders/ }))
  expect(readDraft()?.goals).toEqual(['health_tracking'])
  fireEvent.click(screen.getByRole('button', { name: "Make Buddy's card" }))
  expect(screen.getByText('signup')).toBeInTheDocument()
})

it('goals step calls onDone when embedded', () => {
  const onDone = vi.fn()
  renderWithRouter(<GoalsStep onDone={onDone} back={() => undefined} />)
  fireEvent.click(screen.getByRole('button', { name: /card$/ }))
  expect(onDone).toHaveBeenCalled()
})
