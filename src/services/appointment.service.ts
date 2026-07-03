import { supabase } from '@/lib/supabase'
import type { Appointment, AppointmentStatus } from '@/types'

const appointmentSelect = `
  *,
  patient:profiles!appointments_patient_id_fkey(*),
  doctor:doctors!appointments_doctor_id_fkey(
    *,
    profile:profiles!doctors_user_id_fkey(*)
  )
`

export const appointmentService = {
  async getAll() {
    const { data, error } = await supabase
      .from('appointments')
      .select(appointmentSelect)
      .order('appointment_date', { ascending: false })
    if (error) throw error
    return data as Appointment[]
  },

  async getByPatient(patientId: string) {
    const { data, error } = await supabase
      .from('appointments')
      .select(appointmentSelect)
      .eq('patient_id', patientId)
      .order('appointment_date', { ascending: false })
    if (error) throw error
    return data as Appointment[]
  },

  async getByDoctor(doctorId: string) {
    const { data, error } = await supabase
      .from('appointments')
      .select(appointmentSelect)
      .eq('doctor_id', doctorId)
      .order('appointment_date', { ascending: false })
    if (error) throw error
    return data as Appointment[]
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('appointments')
      .select(appointmentSelect)
      .eq('id', id)
      .single()
    if (error) throw error
    return data as Appointment
  },

  async create(appointment: {
    patient_id: string
    doctor_id: string
    appointment_date: string
    appointment_time: string
    reason?: string
  }) {
    const { data, error } = await supabase
      .from('appointments')
      .insert({ ...appointment, status: 'pending' })
      .select(appointmentSelect)
      .single()
    if (error) throw error
    return data as Appointment
  },

  async updateStatus(id: string, status: AppointmentStatus) {
    const { data, error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id)
      .select(appointmentSelect)
      .single()
    if (error) throw error
    return data as Appointment
  },

  async cancel(id: string) {
    return this.updateStatus(id, 'cancelled')
  },
}
