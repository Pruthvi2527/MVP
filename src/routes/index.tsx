import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute, RoleRoute, GuestRoute } from './guards'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { DashboardPage } from '@/pages/dashboard/DashboardPage'
import { DoctorsListPage } from '@/pages/doctors/DoctorsListPage'
import { DoctorProfilePage } from '@/pages/doctors/DoctorProfilePage'
import { DoctorAvailabilityPage } from '@/pages/doctors/DoctorAvailabilityPage'
import { PatientProfilePage } from '@/pages/patients/PatientProfilePage'
import { BookAppointmentPage } from '@/pages/appointments/BookAppointmentPage'
import { AppointmentsPage } from '@/pages/appointments/AppointmentsPage'
import { ConsultationPage } from '@/pages/consultations/ConsultationPage'
import { ManageDoctorsPage } from '@/pages/admin/ManageDoctorsPage'
import { ManagePatientsPage } from '@/pages/admin/ManagePatientsPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/consultations/:id" element={<ConsultationPage />} />

          <Route element={<RoleRoute allowedRoles={['admin', 'patient']} />}>
            <Route path="/doctors" element={<DoctorsListPage />} />
            <Route path="/doctors/:id" element={<DoctorProfilePage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['doctor']} />}>
            <Route path="/availability" element={<DoctorAvailabilityPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['patient']} />}>
            <Route path="/appointments/book" element={<BookAppointmentPage />} />
            <Route path="/profile" element={<PatientProfilePage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={['admin']} />}>
            <Route path="/admin/doctors" element={<ManageDoctorsPage />} />
            <Route path="/admin/patients" element={<ManagePatientsPage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
