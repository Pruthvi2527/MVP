import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { useAuth } from '@/providers/AuthProvider'
import { appointmentService, doctorService } from '@/services'
import { formatDate, formatTime } from '@/utils/format'
import type { AppointmentStatus } from '@/types'

export function AppointmentsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: doctorProfile } = useQuery({
    queryKey: ['doctor-profile', user?.id],
    queryFn: () => doctorService.getByUserId(user!.id),
    enabled: user?.role === 'doctor',
  })

  const queryKey =
    user?.role === 'admin'
      ? ['appointments']
      : user?.role === 'doctor'
        ? ['doctor-appointments', doctorProfile?.id]
        : ['patient-appointments', user?.id]

  const { data: appointments, isLoading } = useQuery({
    queryKey,
    queryFn: () => {
      if (user?.role === 'admin') return appointmentService.getAll()
      if (user?.role === 'doctor' && doctorProfile) return appointmentService.getByDoctor(doctorProfile.id)
      return appointmentService.getByPatient(user!.id)
    },
    enabled: !!user && (user.role !== 'doctor' || !!doctorProfile),
  })

  const cancelMutation = useMutation({
    mutationFn: appointmentService.cancel,
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentService.updateStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="View and manage appointments"
        action={
          user?.role === 'patient' ? (
            <Button asChild>
              <Link to="/appointments/book">Book New</Link>
            </Button>
          ) : undefined
        }
      />
      {!appointments?.length ? (
        <EmptyState title="No appointments found" description="Book your first appointment to get started." />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {user?.role !== 'patient' && <TableHead>Patient</TableHead>}
                    {user?.role !== 'doctor' && <TableHead>Doctor</TableHead>}
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.map((apt) => (
                    <TableRow key={apt.id}>
                      {user?.role !== 'patient' && <TableCell>{apt.patient?.full_name}</TableCell>}
                      {user?.role !== 'doctor' && (
                        <TableCell>Dr. {apt.doctor?.profile?.full_name}</TableCell>
                      )}
                      <TableCell>{formatDate(apt.appointment_date)}</TableCell>
                      <TableCell>{formatTime(apt.appointment_time)}</TableCell>
                      <TableCell>
                        <StatusBadge status={apt.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          {user?.role === 'patient' &&
                            (apt.status === 'pending' || apt.status === 'confirmed') && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => cancelMutation.mutate(apt.id)}
                                disabled={cancelMutation.isPending}
                              >
                                Cancel
                              </Button>
                            )}
                          {user?.role === 'doctor' && apt.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => statusMutation.mutate({ id: apt.id, status: 'confirmed' })}
                            >
                              Confirm
                            </Button>
                          )}
                          {user?.role === 'doctor' && apt.status === 'confirmed' && (
                            <>
                              <Button variant="outline" size="sm" asChild>
                                <Link to={`/consultations/${apt.id}`}>Consult</Link>
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => statusMutation.mutate({ id: apt.id, status: 'completed' })}
                              >
                                Complete
                              </Button>
                            </>
                          )}
                          {user?.role === 'patient' && apt.status === 'completed' && (
                            <Button variant="outline" size="sm" asChild>
                              <Link to={`/consultations/${apt.id}`}>View Notes</Link>
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
