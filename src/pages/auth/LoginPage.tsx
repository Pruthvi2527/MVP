import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Heart } from 'lucide-react'
import { authService } from '@/services/auth.service'
import { loginSchema, type LoginFormData } from '@/utils/validation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/providers/AuthProvider'
import { getErrorMessage, isEmailNotConfirmedError } from '@/utils/errors'

export function LoginPage() {
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()
  const [apiError, setApiError] = useState<string | null>(null)
  const [showResend, setShowResend] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  const mutation = useMutation({
    mutationFn: authService.signIn,
    onSuccess: async () => {
      setApiError(null)
      setShowResend(false)
      await refreshProfile()
      navigate('/dashboard')
    },
    onError: (error: unknown) => {
      setResendSuccess(false)
      setApiError(getErrorMessage(error))
      setShowResend(isEmailNotConfirmedError(error))
    },
  })

  const resendMutation = useMutation({
    mutationFn: () => authService.resendConfirmation(getValues('email')),
    onSuccess: () => {
      setResendSuccess(true)
      setApiError(null)
    },
    onError: (error: unknown) => {
      setApiError(getErrorMessage(error))
    },
  })

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-emerald-50 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Heart className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Welcome Back</CardTitle>
          <CardDescription>Sign in to MindCare Clinic Management</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((data) => {
              setApiError(null)
              setResendSuccess(false)
              mutation.mutate(data)
            })}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>
            {apiError && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                {apiError}
                {showResend && (
                  <p className="mt-2 text-muted-foreground">
                    Check your inbox for the confirmation link, or click below to resend it.
                  </p>
                )}
              </div>
            )}
            {resendSuccess && (
              <div className="rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
                Confirmation email sent! Check your inbox, then sign in.
              </div>
            )}
            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? 'Signing in...' : 'Sign In'}
            </Button>
            {showResend && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={resendMutation.isPending}
                onClick={() => resendMutation.mutate()}
              >
                {resendMutation.isPending ? 'Sending...' : 'Resend Confirmation Email'}
              </Button>
            )}
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-primary font-medium hover:underline">
              Register as Patient
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
