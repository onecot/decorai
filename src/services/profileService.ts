import type { User } from '@supabase/supabase-js'
import { supabase } from '../config/supabase'
import type { Profile } from '../types/database'

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
} as const

export const createProfileForUser = async (
  user: User,
  displayName?: string,
): Promise<Profile> => {
  const payload = {
    id: user.id,
    email: user.email || '',
    display_name: displayName || user.user_metadata?.display_name || null,
    role: ROLES.USER,
  }

  const { data, error } = await supabase
    .from('profiles')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single()

  if (error) throw error
  return data as Profile
}

export const getProfile = async (id: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data as Profile | null
}

export const getAllProfiles = async (): Promise<Profile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data || []) as Profile[]
}

export const updateProfileRole = async (
  id: string,
  role: (typeof ROLES)[keyof typeof ROLES],
): Promise<Profile> => {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Profile
}
