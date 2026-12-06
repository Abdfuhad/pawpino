import type { AgeBand, PetSex, Species } from '@/shared/lib/database.types'
import { supabase } from '@/shared/lib/supabase'

export type PublicCard = { id: string; name: string; breed: string | null; species: Species; sex: PetSex; age_band: AgeBand; photo_url: string | null }

export async function fetchPublicCard(petId: string): Promise<PublicCard> {
  const { data, error } = await supabase.from('public_cards').select().eq('id', petId).single()
  if (error) throw new Error(error.message)
  return data as PublicCard
}
