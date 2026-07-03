import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
})

export const bookAppointmentSchema = z.object({
  doctor_id: z.string().min(1, 'Please select a doctor'),
  appointment_date: z.string().min(1, 'Please select a date'),
  appointment_time: z.string().min(1, 'Please select a time'),
  reason: z.string().optional(),
})

export const consultationNotesSchema = z.object({
  notes: z.string().min(10, 'Notes must be at least 10 characters'),
})

export const prescriptionSchema = z.object({
  medication: z.string().min(2, 'Medication name is required'),
  dosage: z.string().min(1, 'Dosage is required'),
  duration: z.string().min(1, 'Duration is required'),
  instructions: z.string().optional(),
})

export const doctorSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  full_name: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
  specialization: z.string().min(2, 'Specialization is required'),
  license_number: z.string().optional(),
  bio: z.string().optional(),
})

export const availabilitySlotSchema = z.object({
  day_of_week: z.number().min(0).max(6),
  start_time: z.string().min(1),
  end_time: z.string().min(1),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type ProfileFormData = z.infer<typeof profileSchema>
export type BookAppointmentFormData = z.infer<typeof bookAppointmentSchema>
export type ConsultationNotesFormData = z.infer<typeof consultationNotesSchema>
export type PrescriptionFormData = z.infer<typeof prescriptionSchema>
export type DoctorFormData = z.infer<typeof doctorSchema>
