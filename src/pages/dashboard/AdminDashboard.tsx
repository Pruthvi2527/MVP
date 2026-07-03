import { useQuery } from '@tanstack/react-query'
import { Users, Stethoscope, Calendar, CheckCircle } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { profileService, appointmentService } from '@/services'
import { formatDate, formatTime } from '@/utils/format'

export function AdminDashboard() {
  const { data: patients, isLoading: loadingPatients } = useQuery({
    queryKey: ['patients'],
    queryFn: () => profileService.getByRole('patient'),
  })
  const { data: doctors, isLoading: loadingDoctors } = useQuery({
    queryKey: ['doctors'],
    queryFn: () => profileService.getByRole('doctor'),
  })
  const { data: appointments, isLoading: loadingAppointments } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => appointmentService.getAll(),
  })

  if (loadingPatients || loadingDoctors || loadingAppointments) return <LoadingSpinner />

  const pending = appointments?.filter((a) => a.status === 'pending').length ?? 0
  const recent = appointments?.slice(0, 5) ?? []

  return (
    <div>
      <PageHeader title="Admin Dashboard" description="Overview of clinic operations" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard title="Total Patients" value={patients?.length ?? 0} icon={Users} />
        <StatCard title="Total Doctors" value={doctors?.length ?? 0} icon={Stethoscope} />
        <StatCard title="Total Appointments" value={appointments?.length ?? 0} icon={Calendar} />
        <StatCard title="Pending Approvals" value={pending} icon={CheckCircle} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((apt) => (
                <TableRow key={apt.id}>
                  <TableCell>{apt.patient?.full_name}</TableCell>
                  <TableCell>{apt.doctor?.profile?.full_name}</TableCell>
                  <TableCell>
                    {formatDate(apt.appointment_date)} at {formatTime(apt.appointment_time)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={apt.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
