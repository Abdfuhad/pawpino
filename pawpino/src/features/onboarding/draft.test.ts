import { clearDraft, readDraft, writeDraft } from './draft'

beforeEach(() => sessionStorage.clear())

it('round-trips a draft through sessionStorage', () => {
  writeDraft({ name: 'Buddy', species: 'dog', sex: 'boy', goals: [] })
  expect(readDraft()).toEqual({ name: 'Buddy', species: 'dog', sex: 'boy', goals: [] })
})

it('returns null for corrupt storage', () => {
  sessionStorage.setItem('pawpino.petDraft', '{nope')
  expect(readDraft()).toBeNull()
})

it('clearDraft removes it', () => {
  writeDraft({ name: 'Buddy', species: 'dog', sex: 'boy', goals: [] })
  clearDraft()
  expect(readDraft()).toBeNull()
})
