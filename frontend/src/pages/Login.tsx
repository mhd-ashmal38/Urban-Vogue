import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom'
import { ArrowRight, Lock, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../services/auth'
import { getApiErrorMessage } from '../services/api'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'
import AuthLayout from '../components/auth/AuthLayout'
import AuthHeading from '../components/auth/AuthHeading'
import TextLink from '../components/auth/TextLink'
import { Alert } from '../components/ui/alert'
import { Button } from '../components/ui/button'
import { Checkbox } from '../components/ui/checkbox'
import { TextField } from '../components/ui/text-field'

const loginSchema = z.object({
  email: z.email('Enter a valid email, like name@example.com.'),
  password: z.string().min(1, 'Enter your password.'),
  remember: z.boolean(),
})

type LoginForm = z.infer<typeof loginSchema>

interface LoginLocationState {
  from?: Location
  notice?: 'password-updated'
}

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { from, notice } = (location.state ?? {}) as LoginLocationState
  const setAuth = useAuthStore((state) => state.setAuth)
  const mergeGuestCart = useCartStore((state) => state.mergeGuestCart)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })

  const onSubmit = async ({ email, password, remember }: LoginForm) => {
    setSubmitError(null)

    try {
      const response = await authApi.login({ email, password })

      // Read the guest cart before setAuth starts loading the account's cart
      const guestItems = useCartStore.getState().items
      setAuth(response.user, response.accessToken, response.refreshToken, remember)

      if (guestItems.length > 0) {
        await mergeGuestCart(guestItems)
      }

      const fallback = response.user.role === 'ADMIN' ? '/admin/dashboard' : '/home'
      navigate(from ? `${from.pathname}${from.search}` : fallback, { replace: true })
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "We couldn't log you in. Try again in a moment.")
      )
    }
  }

  const showComingSoon = (provider: string) =>
    toast.info(`${provider} sign-in is coming soon. Log in with your email for now.`)

  return (
    <AuthLayout
      statement="Wear the city."
      lead="Sign in for early access to new drops and your saved sizes."
      mobileHeader={{ variant: 'banner' }}
      topAction={
        <>
          No account? <TextLink to="/register">Sign up</TextLink>
        </>
      }
    >
      <AuthHeading
        eyebrow="Members"
        title="Welcome back"
        lead="Log in to track orders, save favourites and check out faster."
        largeOnMobile
      />

      {notice === 'password-updated' && !submitError && (
        <Alert tone="success" title="Password updated">
          Log in with your new password.
        </Alert>
      )}
      {submitError && (
        <Alert tone="error" title="We couldn't log you in">
          {submitError}
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="contents">
        <div className="flex flex-col gap-4">
          <TextField
            id="login-email"
            label="Email address"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <TextField
            id="login-password"
            label="Password"
            type="password"
            icon={Lock}
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password?.message}
            labelAction={
              <Link
                to="/forgot-password"
                className="text-label-action font-semibold text-accent-600 no-underline hover:underline"
              >
                Forgot?
              </Link>
            }
            {...register('password')}
          />
          <Checkbox id="login-remember" label="Keep me signed in" {...register('remember')} />
        </div>

        <div className="flex flex-col gap-5">
          <Button
            type="submit"
            size="control"
            className="w-full"
            loading={isSubmitting}
            loadingText="Logging in…"
          >
            Log in
            <ArrowRight aria-hidden="true" strokeWidth={1.75} />
          </Button>
          <div className="flex items-center gap-3 text-xs font-medium text-ink-600">
            <span className="h-px flex-1 bg-border-200" />
            or continue with
            <span className="h-px flex-1 bg-border-200" />
          </div>
          <div className="flex gap-3">
            {['Google', 'Apple'].map((provider) => (
              <Button
                key={provider}
                type="button"
                variant="outline"
                size="control"
                className="flex-1"
                onClick={() => showComingSoon(provider)}
              >
                {provider}
              </Button>
            ))}
          </div>
        </div>
      </form>

      <p className="m-0 text-center text-sm text-ink-600">
        New to Urban Vogue? <TextLink to="/register">Create account</TextLink>
      </p>
    </AuthLayout>
  )
}
