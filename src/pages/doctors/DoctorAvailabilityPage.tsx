import { useEffect } from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/providers/AuthProvider'
import { doctorService } from '@/services'
import { DAYS_OF_WEEK } from '@/utils/format'
import { Plus, Trash2 } from 'lucide-react'

interface AvailabilityForm {
  slots: { day_of_week: number; start_time: string; end_time: string }[]
}

export function DoctorAvailabilityPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: doctor, isLoading } = useQuery({
    queryKey: ['doctor-profile', user?.id],
    queryFn: () => doctorService.getByUserId(user!.id),
    enabled: !!user,
  })

  const { data: availability, isLoading: loadingAvailability } = useQuery({
    queryKey: ['doctor-availability', doctor?.id],
    queryFn: () => doctorService.getAvailability(doctor!.id),
    enabled: !!doctor,
  })

  const { control, register, handleSubmit, reset } = useForm<AvailabilityForm>({
    defaultValues: { slots: [] },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'slots' })

  useEffect(() => {
    if (availability) {
      reset({
        slots: availability.map((s) => ({
          day_of_week: s.day_of_week,
          start_time: s.start_time.slice(0, 5),
          end_time: s.end_time.slice(0, 5),
        })),
      })
    }
  }, [availability, reset])

  const mutation = useMutation({
    mutationFn: (slots: AvailabilityForm['slots']) =>
      doctorService.setAvailability(doctor!.id, slots),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-availability', doctor?.id] })
    },
  })

  if (isLoading || loadingAvailability) return <LoadingSpinner />
  if (!doctor) return <div>Doctor profile not found. Contact admin.</div>

  return (
    <div>
      <PageHeader title="Availability Schedule" description="Set your weekly consultation hours" />
      <Card>
        <CardHeader>
          <CardTitle>Weekly Slots</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((data) => mutation.mutate(data.slots))} className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 space-y-2">
                  <Label>Day</Label>
                  <Controller
                    control={control}
                    name={`slots.${index}.day_of_week`}
                    render={({ field: dayField }) => (
                      <Select
                        value={String(dayField.value)}
                        onValueChange={(val) => dayField.onChange(Number(val))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DAYS_OF_WEEK.map((day, i) => (
                            <SelectItem key={day} value={String(i)}>
                              {day}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <Label>Start</Label>
                  <Input type="time" {...register(`slots.${index}.start_time`)} />
                </div>
                <div className="flex-1 space-y-2">
                  <Label>End</Label>
                  <Input type="time" {...register(`slots.${index}.end_time`)} />
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => append({ day_of_week: 1, start_time: '09:00', end_time: '17:00' })}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Slot
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? 'Saving...' : 'Save Schedule'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
