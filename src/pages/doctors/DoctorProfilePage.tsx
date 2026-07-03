import { useQuery } from '@tanstack/react-query'
import { useParams, Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { doctorService } from '@/services'
import { DAYS_OF_WEEK, formatTime } from '@/utils/format'
import { useAuth } from '@/providers/AuthProvider'

export function DoctorProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { data: doctor, isLoading } = useQuery({
    queryKey: ['doctor', id],
    queryFn: () => doctorService.getById(id!),
    enabled: !!id,
  })
  const { data: availability } = useQuery({
    queryKey: ['doctor-availability', id],
    queryFn: () => doctorService.getAvailability(id!),
    enabled: !!id,
  })

  if (isLoading) return <LoadingSpinner />
  if (!doctor) return <div>Doctor not found</div>

  const initials = doctor.profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div>
      <PageHeader title={`Dr. ${doctor.profile?.full_name}`} description={doctor.specialization} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="pt-6 text-center">
            <Avatar className="h-24 w-24 mx-auto">
              <AvatarImage src={doctor.profile?.avatar_url ?? undefined} />
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>
            <h2 className="mt-4 text-xl font-semibold">Dr. {doctor.profile?.full_name}</h2>
            <p className="text-primary">{doctor.specialization}</p>
            {doctor.license_number && (
              <p className="text-sm text-muted-foreground mt-1">License: {doctor.license_number}</p>
            )}
            {user?.role === 'patient' && (
              <Button className="mt-4 w-full" asChild>
                <Link to={`/appointments/book?doctor=${doctor.id}`}>Book Appointment</Link>
              </Button>
            )}
          </CardContent>
        </Card>
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{doctor.bio ?? 'No bio available.'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Availability Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              {!availability?.length ? (
                <p className="text-muted-foreground">No availability set.</p>
              ) : (
                <div className="space-y-2">
                  {availability.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex justify-between items-center rounded-lg bg-muted px-4 py-2"
                    >
                      <span className="font-medium">{DAYS_OF_WEEK[slot.day_of_week]}</span>
                      <span className="text-muted-foreground">
                        {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
