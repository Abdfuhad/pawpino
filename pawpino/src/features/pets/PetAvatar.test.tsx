import { render } from '@testing-library/react'
import { PetAvatar } from './PetAvatar'
import { otherPetGlyph } from './otherPetGlyphs'

const base = { name: 'Thumper', photo_url: null }

it('recognises common pets from the saved type, with or without a breed', () => {
  expect(otherPetGlyph('Rabbit')).not.toBeNull()
  expect(otherPetGlyph('rabbit · Holland Lop')).not.toBeNull()
  expect(otherPetGlyph('Guinea pigs')).not.toBeNull()
  expect(otherPetGlyph('Axolotl')).toBeNull()
  expect(otherPetGlyph(null)).toBeNull()
})

it('draws a different glyph for a rabbit than the dog fallback', () => {
  const rabbit = render(<PetAvatar pet={{ ...base, species: 'other', breed: 'Rabbit' }} />).container.innerHTML
  const unknown = render(<PetAvatar pet={{ ...base, species: 'other', breed: 'Axolotl' }} />).container.innerHTML
  expect(rabbit).not.toEqual(unknown)
})

it('gives an unrecognised other pet the generic critter, not the dog', () => {
  const dog = render(<PetAvatar pet={{ ...base, species: 'dog' }} />).container.innerHTML
  const axolotl = render(<PetAvatar pet={{ ...base, species: 'other', breed: 'Axolotl' }} />).container.innerHTML
  expect(axolotl).not.toEqual(dog)
})
