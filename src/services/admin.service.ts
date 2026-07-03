import { supabase } from '@/lib/supabase'
import { doctorService } from './doctor.service'
import type { DoctorFormData } from '@/utils/validation'

export const adminService = {
  async createDoctor(data: DoctorFormData) {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: { data: { full_name: data.full_name, role: 'doctor' } },
    })
    if (authError) throw authError
    if (!authData.user) throw new Error('Failed to create user')

    return doctorService.create({
      user_id: authData.user.id,
      specialization: data.specialization,
      bio: data.bio,
      license_number: data.license_number,
    })
  },
}
