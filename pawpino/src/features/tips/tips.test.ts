import { ALL_TIPS, tipOfTheDay, tipsFor, tipsOfTheDay, weightTipsFor, type Tip } from './tips'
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

it('tipsOfTheDay returns the same distinct tips for a date, capped at the list size', () => {
  const t = (slug: string) => ({ slug }) as never
  const tips = [t('a'), t('b'), t('c'), t('d')]
  const day = tipsOfTheDay(tips, '2026-12-13', 3)
  expect(day).toHaveLength(3)
  expect(new Set(day.map((x) => x.slug)).size).toBe(3)
  expect(tipsOfTheDay(tips, '2026-12-13', 3)).toEqual(day)
  expect(tipsOfTheDay([t('a'), t('b')], '2026-12-13', 3)).toHaveLength(2)
  expect(tipsOfTheDay([], '2026-12-13')).toEqual([])
})

it('weight tips stay out of the general lists and are found by result and species', () => {
  const dogTips = tipsFor({ species: 'dog', age_band: '1_3' }, ALL_TIPS)
  expect(dogTips.some((t) => t.forWeight)).toBe(false)
  expect(weightTipsFor({ species: 'dog', age_band: '1_3' }, 'over', ALL_TIPS).map((t) => t.slug)).toEqual(['weight-over-dog'])
  expect(weightTipsFor({ species: 'cat', age_band: '1_3' }, 'under', ALL_TIPS).map((t) => t.slug)).toEqual(['weight-under-cat'])
  expect(weightTipsFor({ species: 'dog', age_band: '1_3' }, 'unknown', ALL_TIPS).map((t) => t.slug)).toEqual(['weigh-your-pet-monthly'])
})

it('weight tips for a senior list the senior one first, and puppies only get the general one', () => {
  expect(weightTipsFor({ species: 'dog', age_band: '8_plus' }, 'over', ALL_TIPS).map((t) => t.slug)).toEqual(['weight-over-senior', 'weight-over-dog'])
  expect(weightTipsFor({ species: 'cat', age_band: '8_plus' }, 'under', ALL_TIPS).map((t) => t.slug)).toEqual(['weight-under-senior', 'weight-under-cat'])
  expect(weightTipsFor({ species: 'dog', age_band: 'under_1' }, 'growing', ALL_TIPS).map((t) => t.slug)).toEqual(['weigh-your-pet-monthly'])
})

it('gives rabbits, hamsters, guinea pigs and parrots their own tips, and no dog or cat ones', () => {
  const ids = (breed: string) => tipsFor({ species: 'other', age_band: '1_3', breed }).map((t) => t.slug)
  expect(ids('Rabbit · Holland Lop')).toEqual(['rabbit-hay-first', 'rabbit-teeth-chew', 'rabbit-space-to-run'])
  expect(ids('Hamster')).toContain('hamster-night-owl')
  expect(ids('Guinea pig')).toContain('guinea-vitamin-c')
  expect(ids('Parrot')).toContain('parrot-air-safety')
  expect(ids('Parrot')).not.toContain('rabbit-hay-first')
  expect(ids('Axolotl')).toEqual([])
})
