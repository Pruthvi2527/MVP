import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { doctorService } from '@/services'

export function DoctorsListPage() {
  const { data: doctors, isLoading } = useQuery({
    queryKey: ['doctors-list'],
    queryFn: () => doctorService.getAll(),
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader title="Our Psychiatrists" description="Browse available doctors and their profiles" />
      {!doctors?.length ? (
        <EmptyState title="No doctors available" description="Check back later for available psychiatrists." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => {
            const initials = doctor.profile?.full_name
              ?.split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()
            return (
              <Card key={doctor.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-14 w-14">
                      <AvatarImage src={doctor.profile?.avatar_url ?? undefined} />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">Dr. {doctor.profile?.full_name}</h3>
                      <p className="text-sm text-primary">{doctor.specialization}</p>
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                        {doctor.bio ?? 'Experienced mental health professional.'}
                      </p>
                      <Button variant="outline" size="sm" className="mt-4" asChild>
                        <Link to={`/doctors/${doctor.id}`}>View Profile</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
