import { useQuery } from '@tanstack/react-query'
import { Calendar, Clock, CheckCircle, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { useAuth } from '@/providers/AuthProvider'
import { doctorService, appointmentService } from '@/services'
import { formatDate, formatTime } from '@/utils/format'

export function DoctorDashboard() {
  const { user } = useAuth()
  const { data: doctor, isLoading: loadingDoctor } = useQuery({
    queryKey: ['doctor-profile', user?.id],
    queryFn: () => doctorService.getByUserId(user!.id),
    enabled: !!user,
  })
  const { data: appointments, isLoading: loadingAppointments } = useQuery({
    queryKey: ['doctor-appointments', doctor?.id],
    queryFn: () => appointmentService.getByDoctor(doctor!.id),
    enabled: !!doctor,
  })

  if (loadingDoctor || loadingAppointments) return <LoadingSpinner />

  const today = new Date().toISOString().split('T')[0]
  const todayAppts = appointments?.filter((a) => a.appointment_date === today && a.status !== 'cancelled') ?? []
  const pending = appointments?.filter((a) => a.status === 'pending').length ?? 0
  const completed = appointments?.filter((a) => a.status === 'completed').length ?? 0
  const upcoming = appointments?.filter((a) => a.status !== 'cancelled' && a.status !== 'completed').slice(0, 5) ?? []

  return (
    <div>
      <PageHeader
        title={`Welcome, Dr. ${user?.full_name?.split(' ').pop()}`}
        description={doctor?.specialization ?? 'Psychiatrist'}
        action={
          <Button asChild>
            <Link to="/availability">Manage Availability</Link>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard title="Today's Appointments" value={todayAppts.length} icon={Calendar} />
        <StatCard title="Pending" value={pending} icon={Clock} />
        <StatCard title="Completed" value={completed} icon={CheckCircle} />
        <StatCard title="Total Patients" value={new Set(appointments?.map((a) => a.patient_id)).size} icon={Users} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {upcoming.map((apt) => (
                <TableRow key={apt.id}>
                  <TableCell>{apt.patient?.full_name}</TableCell>
                  <TableCell>{formatDate(apt.appointment_date)}</TableCell>
                  <TableCell>{formatTime(apt.appointment_time)}</TableCell>
                  <TableCell>
                    <StatusBadge status={apt.status} />
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/consultations/${apt.id}`}>Consult</Link>
                    </Button>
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
