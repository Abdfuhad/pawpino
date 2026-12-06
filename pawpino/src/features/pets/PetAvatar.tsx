import type { Pet } from './petsApi'

/** Photo if there is one, else a species glyph in a white box. */
export function PetAvatar({ pet, size = 40, className = '' }: { pet: Pick<Pet, 'name' | 'species' | 'photo_url'>; size?: number; className?: string }) {
  if (pet.photo_url) {
    return <img src={pet.photo_url} alt={pet.name} width={size} height={size} className={`rounded-xl border-2 border-ink object-cover ${className}`} style={{ width: size, height: size }} />
  }
  return (
    <span className={`flex flex-none items-center justify-center rounded-xl border-2 border-ink bg-white ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="#111">
        {pet.species === 'cat' ? (
          <path d="M5 4l4 3h6l4-3v9a7 7 0 01-14 0z" />
        ) : (
          <>
            <ellipse cx="12" cy="16" rx="5" ry="4" />
            <circle cx="6" cy="10" r="2.4" /><circle cx="18" cy="10" r="2.4" /><circle cx="9" cy="6" r="2.4" /><circle cx="15" cy="6" r="2.4" />
          </>
        )}
      </svg>
    </span>
  )
}
