import type { PetDraft } from '@/features/onboarding/draft'
import type { Database, PetRow } from '@/shared/lib/database.types'
import { toast } from 'sonner'
import { supabase } from '@/shared/lib/supabase'

export type Pet = PetRow
type PetUpdate = Database['public']['Tables']['pets']['Update']

// Starter routine so Today isn't empty. Daily, so they work before the repeat migrations; owners rename, retime or remove them.
const defaultTasks = (petId: string, species: string) => [
  { title: 'Breakfast', kind: 'meal', scheduled_time: '08:00' },
  { title: 'Dinner', kind: 'meal', scheduled_time: '19:00' },
  ...(species === 'dog' ? [{ title: 'Morning walk', kind: 'walk', scheduled_time: '07:00' }] : []),
].map((t) => ({ ...t, pet_id: petId })) as Database['public']['Tables']['tasks']['Insert'][]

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
        // no column for the type of an 'other' pet, so it rides in breed: "Rabbit · Holland Lop"
        breed: [d.species === 'other' ? d.petType : '', d.breed].map((x) => x?.trim()).filter(Boolean).join(' · ') || null,
        sex: d.sex,
        age_band: d.ageBand ?? '1_3',
        goals: d.goals,
      })
      .select()
      .single(),
  ) as Pet
  // The pet row is the thing that must not be lost or duplicated; the default vaccines are best-effort and editable later.
  try {
    check(await supabase.from('vaccines').insert(DEFAULT_VACCINES.map((name) => ({ pet_id: pet.id, name, interval_months: 12, last_dose: null }))))
  } catch (e) {
    toast.error(`${pet.name} was saved, but the default vaccines could not be added. You can add them from the Health tab.`)
    console.warn('seeding defaults failed', e)
  }
  try {
    check(await supabase.from('tasks').insert(defaultTasks(pet.id, pet.species)))
  } catch (e) {
    toast.error(`${pet.name} was saved, but the starter tasks could not be added. You can add them from Today.`)
    console.warn('seeding tasks failed', e)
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
