// Hand-written to match supabase/migrations/0001_init.sql.
// Regenerate with `npm run types` once a local or hosted database is reachable.

export type DogSize = 'small' | 'medium' | 'large'
export type Species = 'dog' | 'cat' | 'other'
export type PetSex = 'male' | 'female' | 'other'
export type AgeBand = 'under_1' | '1_3' | '4_7' | '8_plus'
export type TaskKind = 'meal' | 'walk' | 'medicine' | 'custom'
export type LogStatus = 'done' | 'skipped'
export type Mood = 'happy' | 'sleepy' | 'itchy' | 'not_great'
export type SymptomDuration = 'today' | '2_3_days' | 'week_plus'
export type MomentKind = 'potty' | 'water' | 'photo'

type Table<Row, Required extends keyof Row, Generated extends keyof Row = never> = {
  Row: Row
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required | Generated>>
  Update: Partial<Omit<Row, Generated>>
  Relationships: []
}

export type ProfileRow = { id: string; display_name: string | null; phone: string | null; created_at: string }
export type PetRow = {
  id: string; owner_id: string; name: string; species: Species; breed: string | null; sex: PetSex; age_band: AgeBand
  goals: string[]; photo_url: string | null; walk_goal_min: number; meals_per_day: number; created_at: string
  ideal_kg_min: number | null; ideal_kg_max: number | null // healthy weight range, both or neither
  size_class: DogSize | null
}
export type TaskFrequency = 'daily' | 'weekly' | 'custom' | 'once'
export type TaskRow = {
  id: string; pet_id: string; kind: TaskKind; title: string; scheduled_time: string; sort: number; created_at: string
  frequency: TaskFrequency
  weekday: number | null // 0 = Sunday; set for weekly
  weekdays: number[] | null // set for custom
  on_date: string | null // YYYY-MM-DD; set for once
}
export type TaskLogRow = { id: string; task_id: string; pet_id: string; done_on: string; status: LogStatus; done_at: string }
export type WalkRow = {
  id: string; pet_id: string; started_at: string; ended_at: string | null; duration_s: number | null
  distance_m: number; stops: number; note: string | null; created_at: string
}
export type WalkMomentRow = { id: string; walk_id: string; kind: MomentKind; at: string }
export type MoodLogRow = { id: string; pet_id: string; logged_on: string; mood: Mood; symptoms: string[]; duration: SymptomDuration | null; created_at: string }
export type VaccineRow = { id: string; pet_id: string; name: string; interval_months: number; last_dose: string | null; remind_days_before: number; created_at: string }
export type VetVisitRow = { id: string; pet_id: string; title: string; vet_name: string | null; clinic: string | null; at: string; notes: string | null; created_at: string }
export type DocumentKind = 'vaccination' | 'import_id' | 'other'
export type PetDocumentRow = {
  id: string; pet_id: string; kind: DocumentKind; title: string; issued_on: string | null; expires_on: string | null
  file_path: string; file_name: string; mime_type: string; size_bytes: number; created_at: string
}
export type WeightRow = { id: string; pet_id: string; measured_on: string; kg: number; created_at: string }
export type EmergencyInfoRow = {
  pet_id: string; vet_name: string | null; vet_phone: string | null; allergies: string | null
  owner_name: string | null; owner_phone: string | null; lost_mode: boolean
}
export type NotificationRow = { id: string; user_id: string; title: string; body: string | null; kind: string; read: boolean; created_at: string }
export type PetMemberRow = { pet_id: string; user_id: string; joined_at: string }
export type PetInviteRow = { pet_id: string; token: string; expires_at: string }
export type SavedTipRow = { user_id: string; tip_slug: string; created_at: string }

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, 'id', 'created_at'>
      pets: Table<PetRow, 'owner_id' | 'name' | 'species' | 'age_band', 'created_at'>
      tasks: Table<TaskRow, 'pet_id' | 'kind' | 'title' | 'scheduled_time', 'created_at'>
      task_logs: Table<TaskLogRow, 'task_id' | 'pet_id' | 'done_on' | 'status'>
      walks: Table<WalkRow, 'pet_id' | 'started_at', 'created_at'>
      walk_moments: Table<WalkMomentRow, 'walk_id' | 'kind'>
      mood_logs: Table<MoodLogRow, 'pet_id' | 'logged_on' | 'mood', 'created_at'>
      vaccines: Table<VaccineRow, 'pet_id' | 'name' | 'interval_months', 'created_at'>
      vet_visits: Table<VetVisitRow, 'pet_id' | 'title' | 'at', 'created_at'>
      pet_documents: Table<PetDocumentRow, 'pet_id' | 'kind' | 'title' | 'file_path' | 'file_name' | 'mime_type' | 'size_bytes', 'created_at'>
      weights: Table<WeightRow, 'pet_id' | 'measured_on' | 'kg', 'created_at'>
      emergency_info: Table<EmergencyInfoRow, 'pet_id'>
      notifications: Table<NotificationRow, 'user_id' | 'title' | 'kind', 'created_at'>
      saved_tips: Table<SavedTipRow, 'user_id' | 'tip_slug', 'created_at'>
      pet_members: Table<PetMemberRow, 'pet_id' | 'user_id', 'joined_at'>
      pet_invites: Table<PetInviteRow, 'pet_id' | 'token' | 'expires_at'>
    }
    Views: Record<string, never>
    Functions: {
      owns_pet: { Args: { p: string }; Returns: boolean }
      preview_invite: { Args: { p_token: string }; Returns: { pet_name: string; species: Species; photo_url: string | null; owner_name: string | null }[] }
      join_pet: { Args: { p_token: string }; Returns: string }
      list_pet_members: { Args: { p_pet: string }; Returns: { user_id: string; display_name: string | null; joined_at: string }[] }
      get_public_card: { Args: { p_id: string }; Returns: Pick<PetRow, 'id' | 'name' | 'breed' | 'species' | 'sex' | 'age_band' | 'photo_url'>[] }
    }
    Enums: {
      species: Species; pet_sex: PetSex; age_band: AgeBand; task_kind: TaskKind; log_status: LogStatus
      mood: Mood; symptom_duration: SymptomDuration; moment_kind: MomentKind
    }
    CompositeTypes: Record<string, never>
  }
}
