import type { Species } from '@/shared/lib/database.types'
import { supabase } from '@/shared/lib/supabase'

export type Member = { user_id: string; display_name: string | null; joined_at: string }
export type InvitePreview = { pet_name: string; species: Species; photo_url: string | null; owner_name: string | null }
export type Invite = { token: string; expires_at: string }

const INVITE_DAYS = 7
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

export const inviteUrl = (token: string) => `${window.location.origin}/join/${token}`

/** The invite token inside a scanned QR, a pasted link or a bare token. */
export function tokenFromLink(text: string): string | null {
  return UUID.exec(text)?.[0].toLowerCase() ?? null
}

function check<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data
}

/** One live invite per pet: a new link replaces (revokes) the old one. */
export async function createInvite(petId: string): Promise<Invite> {
  const row = { pet_id: petId, token: crypto.randomUUID(), expires_at: new Date(Date.now() + INVITE_DAYS * 864e5).toISOString() }
  return check(await supabase.from('pet_invites').upsert(row, { onConflict: 'pet_id' }).select('token, expires_at').single()) as Invite
}

export async function getInvite(petId: string): Promise<Invite | null> {
  const row = check(await supabase.from('pet_invites').select('token, expires_at').eq('pet_id', petId).maybeSingle()) as Invite | null
  return row && new Date(row.expires_at) > new Date() ? row : null
}

export async function previewInvite(token: string): Promise<InvitePreview | null> {
  return (check(await supabase.rpc('preview_invite', { p_token: token })) as InvitePreview[])[0] ?? null
}

export async function joinPet(token: string): Promise<string> {
  return check(await supabase.rpc('join_pet', { p_token: token })) as string
}

export async function listMembers(petId: string): Promise<Member[]> {
  return (check(await supabase.rpc('list_pet_members', { p_pet: petId })) as Member[]) ?? []
}

/** The admin removes a member, or a member removes themselves (leaves). */
export async function removeMember(petId: string, userId: string): Promise<void> {
  check(await supabase.from('pet_members').delete().eq('pet_id', petId).eq('user_id', userId))
}
