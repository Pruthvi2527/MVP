import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { doctorService, adminService } from '@/services'
import { doctorSchema, type DoctorFormData } from '@/utils/validation'
import { Plus } from 'lucide-react'

export function ManageDoctorsPage() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: doctors, isLoading } = useQuery({
    queryKey: ['doctors-list'],
    queryFn: () => doctorService.getAll(),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setError,
  } = useForm<DoctorFormData>({ resolver: zodResolver(doctorSchema) })

  const createMutation = useMutation({
    mutationFn: adminService.createDoctor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors-list'] })
      reset()
      setOpen(false)
    },
    onError: (error: Error) => setError('root', { message: error.message }),
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Manage Doctors"
        description="Add and view psychiatrist profiles"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Doctor
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Doctor</DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleSubmit((data) => createMutation.mutate(data))}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input {...register('full_name')} />
                  {errors.full_name && <p className="text-sm text-destructive">{errors.full_name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" {...register('email')} />
                  {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input type="password" {...register('password')} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input {...register('phone')} />
                </div>
                <div className="space-y-2">
                  <Label>Specialization</Label>
                  <Input {...register('specialization')} />
                </div>
                <div className="space-y-2">
                  <Label>License Number</Label>
                  <Input {...register('license_number')} />
                </div>
                <div className="space-y-2">
                  <Label>Bio</Label>
                  <Textarea {...register('bio')} />
                </div>
                {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating...' : 'Create Doctor'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>License</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {doctors?.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>Dr. {doc.profile?.full_name}</TableCell>
                  <TableCell>{doc.profile?.email}</TableCell>
                  <TableCell>{doc.specialization}</TableCell>
                  <TableCell>{doc.license_number ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
