import type { AgeBand, PetSex, Species } from '@/shared/lib/database.types'

export const AGE_LABEL: Record<AgeBand, string> = { under_1: 'Under 1 yr', '1_3': '1 to 3 yrs', '4_7': '4 to 7 yrs', '8_plus': '8+ yrs' }
export const AGE_WORDS: Record<AgeBand, string> = { under_1: 'under 1 year', '1_3': '1 to 3 years', '4_7': '4 to 7 years', '8_plus': '8 years and up' }
export const SPECIES_LABEL: Record<Species, string> = { dog: 'Dog', cat: 'Cat', other: 'Other' }
export const SEX_LABEL: Record<PetSex, string> = { male: 'Male', female: 'Female', other: 'Other' }
