import { supabase } from '@/lib/supabase'
import type { Profile, UserRole } from '@/types'

export const profileService = {
  async getById(id: string) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single()
    if (error) throw error
    return data as Profile
  },

  async getByRole(role: UserRole) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', role)
      .order('full_name')
    if (error) throw error
    return data as Profile[]
  },

  async update(id: string, updates: Partial<Pick<Profile, 'full_name' | 'phone' | 'avatar_url'>>) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data as Profile
  },

  async create(profile: Omit<Profile, 'created_at'>) {
    const { data, error } = await supabase.from('profiles').insert(profile).select().single()
    if (error) throw error
    return data as Profile
  },
}
