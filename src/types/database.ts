export type UserRole = 'admin' | 'doctor' | 'patient'

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  phone: string | null
  avatar_url: string | null
  created_at: string
}

export interface Doctor {
  id: string
  user_id: string
  specialization: string
  bio: string | null
  license_number: string | null
  created_at: string
  profile?: Profile
}

export interface DoctorAvailability {
  id: string
  doctor_id: string
  day_of_week: number
  start_time: string
  end_time: string
}

export interface Appointment {
  id: string
  patient_id: string
  doctor_id: string
  appointment_date: string
  appointment_time: string
  status: AppointmentStatus
  reason: string | null
  created_at: string
  patient?: Profile
  doctor?: Doctor & { profile?: Profile }
}

export interface Consultation {
  id: string
  appointment_id: string
  notes: string | null
  created_at: string
  updated_at: string
  appointment?: Appointment
}

export interface Prescription {
  id: string
  consultation_id: string
  medication: string
  dosage: string
  duration: string
  instructions: string | null
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at'> & { created_at?: string }
        Update: Partial<Omit<Profile, 'id'>>
      }
      doctors: {
        Row: Doctor
        Insert: Omit<Doctor, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<Doctor, 'id'>>
      }
      doctor_availability: {
        Row: DoctorAvailability
        Insert: Omit<DoctorAvailability, 'id'> & { id?: string }
        Update: Partial<Omit<DoctorAvailability, 'id'>>
      }
      appointments: {
        Row: Appointment
        Insert: Omit<Appointment, 'id' | 'created_at' | 'status'> & {
          id?: string
          created_at?: string
          status?: AppointmentStatus
        }
        Update: Partial<Omit<Appointment, 'id'>>
      }
      consultations: {
        Row: Consultation
        Insert: Omit<Consultation, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Omit<Consultation, 'id'>>
      }
      prescriptions: {
        Row: Prescription
        Insert: Omit<Prescription, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<Prescription, 'id'>>
      }
    }
  }
}
