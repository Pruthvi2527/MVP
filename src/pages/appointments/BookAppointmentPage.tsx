import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/providers/AuthProvider'
import { doctorService, appointmentService } from '@/services'
import { bookAppointmentSchema, type BookAppointmentFormData } from '@/utils/validation'

const TIME_SLOTS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00']

export function BookAppointmentPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedDoctor = searchParams.get('doctor')

  const { data: doctors, isLoading } = useQuery({
    queryKey: ['doctors-list'],
    queryFn: () => doctorService.getAll(),
  })

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BookAppointmentFormData>({
    resolver: zodResolver(bookAppointmentSchema),
    defaultValues: { doctor_id: preselectedDoctor ?? '' },
  })

  const selectedDoctor = watch('doctor_id')

  useEffect(() => {
    if (preselectedDoctor) setValue('doctor_id', preselectedDoctor)
  }, [preselectedDoctor, setValue])

  const mutation = useMutation({
    mutationFn: (data: BookAppointmentFormData) =>
      appointmentService.create({
        patient_id: user!.id,
        doctor_id: data.doctor_id,
        appointment_date: data.appointment_date,
        appointment_time: data.appointment_time,
        reason: data.reason,
      }),
    onSuccess: () => navigate('/appointments'),
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader title="Book Appointment" description="Schedule a consultation with a psychiatrist" />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Appointment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
            <div className="space-y-2">
              <Label>Select Doctor</Label>
              <Select value={selectedDoctor} onValueChange={(val) => setValue('doctor_id', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a doctor" />
                </SelectTrigger>
                <SelectContent>
                  {doctors?.map((doc) => (
                    <SelectItem key={doc.id} value={doc.id}>
                      Dr. {doc.profile?.full_name} — {doc.specialization}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.doctor_id && <p className="text-sm text-destructive">{errors.doctor_id.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="appointment_date">Date</Label>
              <Input
                id="appointment_date"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                {...register('appointment_date')}
              />
              {errors.appointment_date && (
                <p className="text-sm text-destructive">{errors.appointment_date.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <Select onValueChange={(val) => setValue('appointment_time', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select time slot" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.appointment_time && (
                <p className="text-sm text-destructive">{errors.appointment_time.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Visit (optional)</Label>
              <Textarea id="reason" {...register('reason')} placeholder="Brief description of your concerns..." />
            </div>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Booking...' : 'Book Appointment'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
