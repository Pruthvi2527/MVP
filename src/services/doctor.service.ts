import { supabase } from '@/lib/supabase'
import type { Doctor, DoctorAvailability } from '@/types'

export const doctorService = {
  async getAll() {
    const { data, error } = await supabase
      .from('doctors')
      .select('*, profile:profiles!doctors_user_id_fkey(*)')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data as (Doctor & { profile: Doctor['profile'] })[]
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('doctors')
      .select('*, profile:profiles!doctors_user_id_fkey(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    return data as Doctor & { profile: NonNullable<Doctor['profile']> }
  },

  async getByUserId(userId: string) {
    const { data, error } = await supabase
      .from('doctors')
      .select('*, profile:profiles!doctors_user_id_fkey(*)')
      .eq('user_id', userId)
      .maybeSingle()
    if (error) throw error
    return data as (Doctor & { profile: Doctor['profile'] }) | null
  },

  async create(doctor: {
    user_id: string
    specialization: string
    bio?: string
    license_number?: string
  }) {
    const { data, error } = await supabase.from('doctors').insert(doctor).select().single()
    if (error) throw error
    return data as Doctor
  },

  async update(id: string, updates: Partial<Pick<Doctor, 'specialization' | 'bio' | 'license_number'>>) {
    const { data, error } = await supabase
      .from('doctors')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data as Doctor
  },

  async getAvailability(doctorId: string) {
    const { data, error } = await supabase
      .from('doctor_availability')
      .select('*')
      .eq('doctor_id', doctorId)
      .order('day_of_week')
    if (error) throw error
    return data as DoctorAvailability[]
  },

  async setAvailability(
    doctorId: string,
    slots: Omit<DoctorAvailability, 'id' | 'doctor_id'>[],
  ) {
    await supabase.from('doctor_availability').delete().eq('doctor_id', doctorId)

    if (slots.length === 0) return []

    const { data, error } = await supabase
      .from('doctor_availability')
      .insert(slots.map((slot) => ({ ...slot, doctor_id: doctorId })))
      .select()
    if (error) throw error
    return data as DoctorAvailability[]
  },
}
