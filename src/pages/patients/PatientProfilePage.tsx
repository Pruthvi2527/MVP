import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuth } from '@/providers/AuthProvider'
import { profileService, storageService } from '@/services'
import { profileSchema, type ProfileFormData } from '@/utils/validation'

export function PatientProfilePage() {
  const { user, refreshProfile } = useAuth()
  const fileRef = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.full_name ?? '',
      phone: user?.phone ?? '',
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: ProfileFormData) => profileService.update(user!.id, data),
    onSuccess: async () => {
      await refreshProfile()
      queryClient.invalidateQueries()
    },
  })

  const avatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const url = await storageService.uploadAvatar(user!.id, file)
      return profileService.update(user!.id, { avatar_url: url })
    },
    onSuccess: async () => {
      await refreshProfile()
    },
  })

  const initials = user?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div>
      <PageHeader title="My Profile" description="Manage your personal information" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardContent className="pt-6 text-center">
            <Avatar className="h-24 w-24 mx-auto">
              <AvatarImage src={user?.avatar_url ?? undefined} />
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) avatarMutation.mutate(file)
              }}
            />
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => fileRef.current?.click()}
              disabled={avatarMutation.isPending}
            >
              {avatarMutation.isPending ? 'Uploading...' : 'Change Photo'}
            </Button>
            <p className="text-sm text-muted-foreground mt-2 capitalize">{user?.role}</p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Personal Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit((data) => updateMutation.mutate(data))} className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user?.email ?? ''} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input id="full_name" {...register('full_name')} />
                {errors.full_name && <p className="text-sm text-destructive">{errors.full_name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...register('phone')} />
              </div>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
