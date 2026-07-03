import { useAuth } from '@/providers/AuthProvider'
import { AdminDashboard } from './AdminDashboard'
import { DoctorDashboard } from './DoctorDashboard'
import { PatientDashboard } from './PatientDashboard'

export function DashboardPage() {
  const { user } = useAuth()

  if (user?.role === 'admin') return <AdminDashboard />
  if (user?.role === 'doctor') return <DoctorDashboard />
  return <PatientDashboard />
}
