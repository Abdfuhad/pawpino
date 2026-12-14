import type { AgeBand, DogSize, Species } from '@/shared/lib/database.types'
import { monthlyChangeNote, typicalRange, weightNote, weightStatus } from './weight'

type P = { species: Species; age_band: AgeBand; ideal_kg_min: number | null; ideal_kg_max: number | null; size_class: DogSize | null }
const dog = (o: Partial<P> = {}): P => ({ species: 'dog', age_band: '1_3', ideal_kg_min: null, ideal_kg_max: null, size_class: null, ...o })
const cat = (o: Partial<P> = {}): P => dog({ species: 'cat', ...o })

it("the owner's saved range wins over the typical one", () => {
  const r = weightStatus(30, dog({ ideal_kg_min: 22, ideal_kg_max: 28, size_class: 'small' }))
  expect(r).toMatchObject({ status: 'over', offBy: 2, source: 'saved', range: { min: 22, max: 28 } })
  expect(weightStatus(20, dog({ ideal_kg_min: 22, ideal_kg_max: 28 })).status).toBe('under')
  expect(weightStatus(22, dog({ ideal_kg_min: 22, ideal_kg_max: 28 })).status).toBe('healthy')
})

it('without a saved range, a dog uses its size and a cat the typical cat range', () => {
  expect(weightStatus(31, dog({ size_class: 'large' }))).toMatchObject({ status: 'healthy', source: 'typical', range: { min: 25, max: 40 } })
  expect(weightStatus(45, dog({ size_class: 'large' })).status).toBe('over')
  expect(weightStatus(8, dog({ size_class: 'medium' })).status).toBe('under')
  expect(weightStatus(7, cat()).status).toBe('over')
  expect(weightStatus(4.5, cat())).toMatchObject({ status: 'healthy', source: 'typical' })
})

it('a dog with no size, and other species, cannot be judged', () => {
  expect(weightStatus(30, dog()).status).toBe('unknown')
  expect(typicalRange({ species: 'other', size_class: null })).toBeNull()
  expect(weightStatus(undefined, cat()).status).toBe('unknown')
})

it('under one year old is growing, whatever the weight and range', () => {
  expect(weightStatus(30, dog({ age_band: 'under_1', ideal_kg_min: 22, ideal_kg_max: 28 })).status).toBe('growing')
  expect(weightStatus(9, cat({ age_band: 'under_1' })).status).toBe('growing')
})

const note = (status: Parameters<typeof weightNote>[0]['status'], ageBand: AgeBand, extra: Partial<Parameters<typeof weightNote>[0]> = {}) =>
  weightNote({ status, name: 'Buddy', offBy: 2, hasWeight: true, ageBand, species: 'dog', ...extra })

it('the advice changes with age', () => {
  expect(note('over', '4_7')).toMatch(/Measure meals/)
  expect(note('over', '8_plus')).toMatch(/stiff joints/)
  expect(note('under', '4_7')).toMatch(/Check the food amount/)
  expect(note('under', '8_plus')).toMatch(/book a vet check soon/)
  expect(note('healthy', '1_3')).toMatch(/filling out/)
  expect(note('healthy', '8_plus')).toMatch(/month or two/)
  expect(note('growing', 'under_1')).toMatch(/still growing/)
})

it('prompts for a size (dogs) or a range (others) when there is a weight but no verdict', () => {
  expect(note('unknown', '1_3')).toMatch(/size/)
  expect(note('unknown', '1_3', { species: 'other' })).toMatch(/Set a healthy range/)
  expect(note('unknown', '1_3', { hasWeight: false })).toMatch(/Add Buddy's weight/)
})

it('flags a 10% change in a month, either way', () => {
  expect(monthlyChangeNote(11, 10)).toMatch(/up 10%/)
  expect(monthlyChangeNote(9, 10)).toMatch(/down 10%/)
  expect(monthlyChangeNote(10.5, 10)).toBeNull()
})
