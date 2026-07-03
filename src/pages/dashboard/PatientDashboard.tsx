import { useQuery } from '@tanstack/react-query'
import { Calendar, Clock, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { useAuth } from '@/providers/AuthProvider'
import { appointmentService } from '@/services'
import { formatDate, formatTime } from '@/utils/format'

export function PatientDashboard() {
  const { user } = useAuth()
  const { data: appointments, isLoading } = useQuery({
    queryKey: ['patient-appointments', user?.id],
    queryFn: () => appointmentService.getByPatient(user!.id),
    enabled: !!user,
  })

  if (isLoading) return <LoadingSpinner />

  const upcoming = appointments?.filter((a) => a.status === 'pending' || a.status === 'confirmed') ?? []
  const completed = appointments?.filter((a) => a.status === 'completed') ?? []
  const recent = appointments?.slice(0, 5) ?? []

  return (
    <div>
      <PageHeader
        title={`Hello, ${user?.full_name?.split(' ')[0]}`}
        description="Manage your mental health appointments"
        action={
          <Button asChild>
            <Link to="/appointments/book">Book Appointment</Link>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <StatCard title="Upcoming" value={upcoming.length} icon={Calendar} />
        <StatCard title="Completed" value={completed.length} icon={FileText} />
        <StatCard title="Pending" value={appointments?.filter((a) => a.status === 'pending').length ?? 0} icon={Clock} />
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Appointment History</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link to="/appointments">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Doctor</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((apt) => (
                <TableRow key={apt.id}>
                  <TableCell>Dr. {apt.doctor?.profile?.full_name}</TableCell>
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
