import type { PetDraft } from '@/features/onboarding/draft'
import type { Database, PetRow } from '@/shared/lib/database.types'
import { toast } from 'sonner'
import { supabase } from '@/shared/lib/supabase'

export type Pet = PetRow
type PetUpdate = Database['public']['Tables']['pets']['Update']

const DEFAULT_TASKS = [
  { kind: 'meal', title: 'Breakfast', scheduled_time: '08:00', sort: 0 },
  { kind: 'walk', title: 'Morning walk', scheduled_time: '08:30', sort: 1 },
  { kind: 'meal', title: 'Dinner', scheduled_time: '18:30', sort: 2 },
] as const

const DEFAULT_VACCINES = ['Rabies', 'DHPP', 'Leptospirosis', 'Kennel cough']

function check<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data
}

export async function createPetFromDraft(d: PetDraft, ownerId: string): Promise<Pet> {
  const pet = check(
    await supabase
      .from('pets')
      .insert({
        owner_id: ownerId,
        name: d.name.trim(),
        species: d.species,
        breed: d.breed?.trim() || null,
        sex: d.sex,
        age_band: d.ageBand ?? '1_3',
        goals: d.goals,
      })
      .select()
      .single(),
  ) as Pet
  // The pet row is the thing that must not be lost or duplicated; defaults are best-effort and editable later.
  try {
    check(await supabase.from('tasks').insert(DEFAULT_TASKS.map((t) => ({ ...t, pet_id: pet.id }))))
    check(await supabase.from('vaccines').insert(DEFAULT_VACCINES.map((name) => ({ pet_id: pet.id, name, interval_months: 12, last_dose: null }))))
  } catch (e) {
    toast.error(`${pet.name} was saved, but the default tasks could not be added. You can add them from the profile.`)
    console.warn('seeding defaults failed', e)
  }
  return pet
}

export async function listPets(): Promise<Pet[]> {
  return (check(await supabase.from('pets').select().order('created_at')) as Pet[] | null) ?? []
}

export async function updatePet(id: string, patch: PetUpdate): Promise<Pet> {
  return check(await supabase.from('pets').update(patch).eq('id', id).select().single()) as Pet
}

export async function uploadPetPhoto(petId: string, file: File): Promise<string> {
  const path = `${petId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
  const { error } = await supabase.storage.from('pet-photos').upload(path, file, { upsert: true })
  if (error) throw new Error(error.message)
  const url = supabase.storage.from('pet-photos').getPublicUrl(path).data.publicUrl
  await updatePet(petId, { photo_url: url })
  return url
}
