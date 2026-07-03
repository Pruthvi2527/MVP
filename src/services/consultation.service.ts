import { supabase } from '@/lib/supabase'
import type { Consultation, Prescription } from '@/types'

export const consultationService = {
  async getByAppointment(appointmentId: string) {
    const { data, error } = await supabase
      .from('consultations')
      .select('*')
      .eq('appointment_id', appointmentId)
      .maybeSingle()
    if (error) throw error
    return data as Consultation | null
  },

  async upsert(appointmentId: string, notes: string) {
    const existing = await this.getByAppointment(appointmentId)

    if (existing) {
      const { data, error } = await supabase
        .from('consultations')
        .update({ notes, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single()
      if (error) throw error
      return data as Consultation
    }

    const { data, error } = await supabase
      .from('consultations')
      .insert({ appointment_id: appointmentId, notes })
      .select()
      .single()
    if (error) throw error
    return data as Consultation
  },

  async getPrescriptions(consultationId: string) {
    const { data, error } = await supabase
      .from('prescriptions')
      .select('*')
      .eq('consultation_id', consultationId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data as Prescription[]
  },

  async addPrescription(
    consultationId: string,
    prescription: Omit<Prescription, 'id' | 'consultation_id' | 'created_at'>,
  ) {
    const { data, error } = await supabase
      .from('prescriptions')
      .insert({ ...prescription, consultation_id: consultationId })
      .select()
      .single()
    if (error) throw error
    return data as Prescription
  },
}
