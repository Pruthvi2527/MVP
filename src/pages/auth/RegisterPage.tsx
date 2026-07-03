import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Heart } from 'lucide-react'
import { authService } from '@/services/auth.service'
import { registerSchema, type RegisterFormData } from '@/utils/validation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/providers/AuthProvider'
import { getErrorMessage, formatFieldError } from '@/utils/errors'

export function RegisterPage() {
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) })

  const mutation = useMutation({
    mutationFn: authService.signUp,
    onSuccess: async (data) => {
      setApiError(null)
      if (!data.session) {
        setSuccessMessage(
          'Account created! Check your email and click the confirmation link, then sign in here.',
        )
        return
      }
      await refreshProfile()
      navigate('/dashboard')
    },
    onError: (error: unknown) => {
      setSuccessMessage(null)
      setApiError(getErrorMessage(error))
    },
  })

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-emerald-50 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
            <Heart className="h-6 w-6 text-secondary-foreground" />
          </div>
          <CardTitle className="text-2xl">Patient Registration</CardTitle>
          <CardDescription>Create your patient account to book appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((data) => {
              setApiError(null)
              setSuccessMessage(null)
              mutation.mutate({
                email: data.email,
                password: data.password,
                fullName: data.fullName,
                phone: data.phone,
              })
            })}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" {...register('fullName')} />
              {errors.fullName && (
                <p className="text-sm text-destructive">{formatFieldError(errors.fullName.message)}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && (
                <p className="text-sm text-destructive">{formatFieldError(errors.email.message)}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input id="phone" {...register('phone')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && (
                <p className="text-sm text-destructive">{formatFieldError(errors.password.message)}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{formatFieldError(errors.confirmPassword.message)}</p>
              )}
            </div>
            {apiError && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                {apiError}
              </div>
            )}
            {successMessage && (
              <div className="rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">{successMessage}</div>
            )}
            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating account...' : 'Register'}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Sign In
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
