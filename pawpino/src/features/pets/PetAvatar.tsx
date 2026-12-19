import { otherPetGlyph } from './otherPetGlyphs'
import type { Pet } from './petsApi'

// Any other pet: a friendly round critter with two small ears.
const GENERIC_GLYPH = (
  <>
    <circle cx="6.5" cy="7" r="3" /><circle cx="17.5" cy="7" r="3" />
    <circle cx="12" cy="13.5" r="7.5" />
    <circle cx="9.2" cy="12.5" r="1.2" fill="#fff" /><circle cx="14.8" cy="12.5" r="1.2" fill="#fff" />
    <ellipse cx="12" cy="15.8" rx="1.6" ry="1.1" fill="#fff" />
  </>
)

/** Photo if there is one, else a species glyph in a white box. */
export function PetAvatar({ pet, size = 40, className = '' }: { pet: Pick<Pet, 'name' | 'species' | 'photo_url'> & { breed?: string | null }; size?: number; className?: string }) {
  if (pet.photo_url) {
    return <img src={pet.photo_url} alt={pet.name} width={size} height={size} className={`rounded-xl border-2 border-ink object-cover ${className}`} style={{ width: size, height: size }} />
  }
  const other = pet.species === 'other' ? (otherPetGlyph(pet.breed) ?? GENERIC_GLYPH) : null
  return (
    <span className={`flex flex-none items-center justify-center rounded-xl border-2 border-ink bg-white ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="#111">
        {other ? other : pet.species === 'cat' ? (
          <>
            <path d="M4.5 3.5l5 3.2h5l5-3.2V13a7.5 7.5 0 01-15 0z" />
            <circle cx="9.3" cy="12" r="1.2" fill="#fff" /><circle cx="14.7" cy="12" r="1.2" fill="#fff" />
            <path d="M11 15h2l-1 1.2z" fill="#fff" />
          </>
        ) : (
          <>
            <ellipse cx="5.2" cy="11" rx="2.6" ry="5.2" transform="rotate(14 5.2 11)" />
            <ellipse cx="18.8" cy="11" rx="2.6" ry="5.2" transform="rotate(-14 18.8 11)" />
            <circle cx="12" cy="13" r="7" />
            <circle cx="9.3" cy="12" r="1.2" fill="#fff" /><circle cx="14.7" cy="12" r="1.2" fill="#fff" />
            <ellipse cx="12" cy="15.6" rx="1.9" ry="1.3" fill="#fff" />
          </>
        )}
      </svg>
    </span>
  )
}
