import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/providers/AuthProvider'
import { appointmentService, consultationService } from '@/services'
import { consultationNotesSchema, prescriptionSchema, type ConsultationNotesFormData, type PrescriptionFormData } from '@/utils/validation'
import { formatDate, formatTime } from '@/utils/format'
import { StatusBadge } from '@/components/shared/StatusBadge'

export function ConsultationPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const isDoctor = user?.role === 'doctor'

  const { data: appointment, isLoading: loadingApt } = useQuery({
    queryKey: ['appointment', id],
    queryFn: () => appointmentService.getById(id!),
    enabled: !!id,
  })

  const { data: consultation, isLoading: loadingConsultation } = useQuery({
    queryKey: ['consultation', id],
    queryFn: () => consultationService.getByAppointment(id!),
    enabled: !!id,
  })

  const { data: prescriptions, isLoading: loadingPrescriptions } = useQuery({
    queryKey: ['prescriptions', consultation?.id],
    queryFn: () => consultationService.getPrescriptions(consultation!.id),
    enabled: !!consultation,
  })

  const notesForm = useForm<ConsultationNotesFormData>({
    resolver: zodResolver(consultationNotesSchema),
    defaultValues: { notes: '' },
  })

  const prescriptionForm = useForm<PrescriptionFormData>({
    resolver: zodResolver(prescriptionSchema),
  })

  const notesMutation = useMutation({
    mutationFn: (data: ConsultationNotesFormData) =>
      consultationService.upsert(id!, data.notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultation', id] })
    },
  })

  const prescriptionMutation = useMutation({
    mutationFn: async (data: PrescriptionFormData) => {
      let consult = consultation
      if (!consult) {
        consult = await consultationService.upsert(id!, 'Consultation in progress.')
        queryClient.invalidateQueries({ queryKey: ['consultation', id] })
      }
      return consultationService.addPrescription(consult!.id, {
        ...data,
        instructions: data.instructions ?? null,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
      prescriptionForm.reset()
    },
  })

  if (loadingApt || loadingConsultation) return <LoadingSpinner />

  if (consultation?.notes) {
    notesForm.reset({ notes: consultation.notes })
  }

  return (
    <div>
      <PageHeader
        title="Consultation"
        description={`${formatDate(appointment!.appointment_date)} at ${formatTime(appointment!.appointment_time)}`}
      />
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Patient</p>
              <p className="font-medium">{appointment?.patient?.full_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Doctor</p>
              <p className="font-medium">Dr. {appointment?.doctor?.profile?.full_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <StatusBadge status={appointment!.status} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="notes">
        <TabsList>
          <TabsTrigger value="notes">Consultation Notes</TabsTrigger>
          <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
        </TabsList>

        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle>Session Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {isDoctor ? (
                <form
                  onSubmit={notesForm.handleSubmit((data) => notesMutation.mutate(data))}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      rows={8}
                      placeholder="Document session observations, diagnosis, and recommendations..."
                      {...notesForm.register('notes')}
                    />
                    {notesForm.formState.errors.notes && (
                      <p className="text-sm text-destructive">{notesForm.formState.errors.notes.message}</p>
                    )}
                  </div>
                  <Button type="submit" disabled={notesMutation.isPending}>
                    {notesMutation.isPending ? 'Saving...' : 'Save Notes'}
                  </Button>
                </form>
              ) : consultation?.notes ? (
                <p className="whitespace-pre-wrap text-muted-foreground">{consultation.notes}</p>
              ) : (
                <p className="text-muted-foreground">No consultation notes available yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prescriptions">
          <div className="space-y-6">
            {isDoctor && (
              <Card>
                <CardHeader>
                  <CardTitle>Add Prescription</CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={prescriptionForm.handleSubmit((data) => prescriptionMutation.mutate(data))}
                    className="grid gap-4 sm:grid-cols-2"
                  >
                    <div className="space-y-2">
                      <Label>Medication</Label>
                      <Input {...prescriptionForm.register('medication')} />
                    </div>
                    <div className="space-y-2">
                      <Label>Dosage</Label>
                      <Input {...prescriptionForm.register('dosage')} placeholder="e.g. 10mg" />
                    </div>
                    <div className="space-y-2">
                      <Label>Duration</Label>
                      <Input {...prescriptionForm.register('duration')} placeholder="e.g. 30 days" />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Instructions</Label>
                      <Textarea {...prescriptionForm.register('instructions')} />
                    </div>
                    <Button type="submit" disabled={prescriptionMutation.isPending}>
                      Add Prescription
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
            <Card>
              <CardHeader>
                <CardTitle>Prescriptions</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingPrescriptions ? (
                  <LoadingSpinner />
                ) : !prescriptions?.length ? (
                  <p className="text-muted-foreground">No prescriptions recorded.</p>
                ) : (
                  <div className="space-y-4">
                    {prescriptions.map((rx) => (
                      <div key={rx.id} className="rounded-lg border border-border p-4">
                        <h4 className="font-semibold">{rx.medication}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {rx.dosage} · {rx.duration}
                        </p>
                        {rx.instructions && (
                          <p className="text-sm mt-2">{rx.instructions}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
