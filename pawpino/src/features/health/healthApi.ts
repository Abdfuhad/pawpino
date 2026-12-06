import type { Database, VaccineRow, VetVisitRow, WeightRow } from '@/shared/lib/database.types'
import { supabase } from '@/shared/lib/supabase'

type VaccineUpdate = Database['public']['Tables']['vaccines']['Update']
type VisitInsert = Database['public']['Tables']['vet_visits']['Insert']

function check<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data
}

export const fetchVaccines = async (petId: string) => (check(await supabase.from('vaccines').select().eq('pet_id', petId).order('created_at')) ?? []) as VaccineRow[]
export const updateVaccine = async (id: string, patch: VaccineUpdate) => { check(await supabase.from('vaccines').update(patch).eq('id', id)) }
export const fetchVisits = async (petId: string) => (check(await supabase.from('vet_visits').select().eq('pet_id', petId).order('at', { ascending: false })) ?? []) as VetVisitRow[]
export const insertVisit = async (v: VisitInsert) => { check(await supabase.from('vet_visits').insert(v)) }
export const updateVisit = async (id: string, patch: Partial<VisitInsert>) => { check(await supabase.from('vet_visits').update(patch).eq('id', id)) }
export const fetchWeights = async (petId: string) => (check(await supabase.from('weights').select().eq('pet_id', petId).order('measured_on', { ascending: false })) ?? []) as WeightRow[]
export const insertWeight = async (petId: string, kg: number, measured_on: string) => { check(await supabase.from('weights').insert({ pet_id: petId, kg, measured_on })) }
