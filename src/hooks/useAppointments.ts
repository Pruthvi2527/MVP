import { useQuery } from '@tanstack/react-query'
import { appointmentService } from '@/services'
import { useAuth } from '@/providers/AuthProvider'
import { doctorService } from '@/services/doctor.service'

export function useAppointments() {
  const { user } = useAuth()

  const { data: doctorProfile } = useQuery({
    queryKey: ['doctor-profile', user?.id],
    queryFn: () => doctorService.getByUserId(user!.id),
    enabled: user?.role === 'doctor',
  })

  return useQuery({
    queryKey:
      user?.role === 'admin'
        ? ['appointments']
        : user?.role === 'doctor'
          ? ['doctor-appointments', doctorProfile?.id]
          : ['patient-appointments', user?.id],
    queryFn: () => {
      if (user?.role === 'admin') return appointmentService.getAll()
      if (user?.role === 'doctor' && doctorProfile) {
        return appointmentService.getByDoctor(doctorProfile.id)
      }
      return appointmentService.getByPatient(user!.id)
    },
    enabled: !!user && (user.role !== 'doctor' || !!doctorProfile),
  })
}
