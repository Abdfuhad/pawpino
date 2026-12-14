import type { ReactNode } from 'react'
import { commonPetType } from '@/shared/pip/species'

// Custom 24x24 glyphs for the common "other" pets, in the same ink-on-white style as the dog and cat.
const eyes = (y: number, gap = 2.7) => (
  <>
    <circle cx={12 - gap} cy={y} r="1.1" fill="#fff" /><circle cx={12 + gap} cy={y} r="1.1" fill="#fff" />
  </>
)

const GLYPHS: Record<string, ReactNode> = {
  rabbit: (
    <>
      <ellipse cx="8.6" cy="6" rx="2" ry="5" /><ellipse cx="15.4" cy="6" rx="2" ry="5" />
      <circle cx="12" cy="14.5" r="6.5" />
      {eyes(13.5)}
      <path d="M11 16.6h2l-1 1.1z" fill="#fff" />
    </>
  ),
  hamster: (
    <>
      <circle cx="6.4" cy="7.4" r="2.6" /><circle cx="17.6" cy="7.4" r="2.6" />
      <ellipse cx="12" cy="14" rx="8.5" ry="7" />
      {eyes(12.5, 3.2)}
      <ellipse cx="12" cy="15.4" rx="1.3" ry="1" fill="#fff" />
    </>
  ),
  'guinea pig': (
    <>
      <path d="M3.5 12a8.5 7.5 0 0117 0v3.5a2.5 2.5 0 01-2.5 2.5H6a2.5 2.5 0 01-2.5-2.5z" />
      <ellipse cx="7" cy="8.5" rx="2" ry="1.6" /><ellipse cx="14" cy="7.6" rx="1.8" ry="1.4" />
      <circle cx="7.4" cy="12.3" r="1.1" fill="#fff" /><circle cx="5" cy="14.8" r="1" fill="#fff" />
    </>
  ),
  parrot: (
    <>
      <path d="M13 2.5c-4.2 0-7 3-7 7.2 0 3.2 1.3 5.2 2.6 6.6L7.5 21.5h6l1.6-5.2c2.3-1.4 3.4-3.6 3.4-6.4C18.5 5.5 16.6 2.5 13 2.5z" />
      <circle cx="12.6" cy="8" r="1.3" fill="#fff" />
      <path d="M5.2 8.4L1.8 10.8l3.8 1.4z" />
    </>
  ),
}

/** Glyph for a recognised common pet, from the type typed at sign-up. */
export function otherPetGlyph(breed: string | null | undefined): ReactNode | null {
  const t = commonPetType(breed)
  return t ? GLYPHS[t] : null
}
