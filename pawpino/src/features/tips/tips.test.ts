import { tipOfTheDay, tipsFor, type Tip } from './tips'
import tipsJson from './tips.json'

const tip = (slug: string, species: Tip['species'], ageBands: Tip['ageBands'] = ['under_1', '1_3', '4_7', '8_plus']): Tip =>
  ({ slug, title: slug, teaser: '', category: 'health', readMin: 2, species, ageBands, sections: [] })

const dog = { species: 'dog', age_band: '1_3' } as const

it('tipsFor excludes cat tips and wrong age bands for a dog', () => {
  const all = [tip('a', ['dog']), tip('b', ['cat']), tip('c', ['dog', 'cat'], ['8_plus']), tip('d', ['dog', 'cat'])]
  expect(tipsFor(dog, all).map((t) => t.slug)).toEqual(['a', 'd'])
})

it('tipOfTheDay is stable for a date and changes the next day', () => {
  const all = [tip('a', ['dog']), tip('b', ['dog']), tip('c', ['dog'])]
  const t1 = tipOfTheDay(all, '2026-12-06')
  expect(tipOfTheDay(all, '2026-12-06')).toBe(t1)
  const days = ['2026-12-07', '2026-12-08', '2026-12-09'].map((d) => tipOfTheDay(all, d))
  expect(days.some((t) => t !== t1)).toBe(true)
})

it('ships the five tips from the artboard plus cat tips', () => {
  const titles = (tipsJson as Tip[]).map((t) => t.title)
  for (const t of ["Check your pet's paws after every walk", 'Walks for a young dog', 'Why dogs scratch', 'Fresh water, always', 'Sit, stay, treat!']) expect(titles).toContain(t)
  expect((tipsJson as Tip[]).filter((t) => t.species.includes('cat') && !t.species.includes('dog')).length).toBeGreaterThanOrEqual(3)
  const scratch = (tipsJson as Tip[]).find((t) => t.slug === 'why-dogs-scratch')!
  expect(scratch.logPrompt).toBeTruthy()
  expect(scratch.sections.map((s) => s.heading)).toEqual(['Common causes.', 'Try this first.', 'See a vet if'])
})
