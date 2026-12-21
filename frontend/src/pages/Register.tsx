import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Mail, User } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../services/auth'
import { getApiErrorMessage } from '../services/api'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'
import { newPasswordSchema } from '../lib/password'
import SplitLayout from '../components/layout/SplitLayout'
import LegalFooter from '../components/layout/LegalFooter'
import { LEGAL_LINKS } from '../lib/legalLinks'
import { PageHeading } from '../components/ui/page-heading'
import { Button } from '../components/ui/button'
import { TextLink } from '../components/ui/text-link'
import { Alert } from '../components/ui/alert'
import { Checkbox } from '../components/ui/checkbox'
import { PasswordStrength } from '../components/ui/password-strength'
import { TextField } from '../components/ui/text-field'

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Enter your full name.').max(100, 'Use 100 characters or fewer.'),
  email: z.email('Enter a valid email, like name@example.com.'),
  password: newPasswordSchema,
  acceptTerms: z
    .boolean()
    .refine(Boolean, 'Agree to the Terms and Privacy Policy to create an account.'),
  marketingOptIn: z.boolean(),
})

type RegisterForm = z.infer<typeof registerSchema>

export default function Register() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const mergeGuestCart = useCartStore((state) => state.mergeGuestCart)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      acceptTerms: false,
      marketingOptIn: false,
    },
  })

  const password = useWatch({ control, name: 'password' })

  const onSubmit = async ({ name, email, password, marketingOptIn }: RegisterForm) => {
    setSubmitError(null)

    try {
      const response = await authApi.register({ name, email, password, marketingOptIn })

      // Read the guest cart before setAuth starts loading the account's cart
      const guestItems = useCartStore.getState().items
      setAuth(response.user, response.accessToken, response.refreshToken)

      if (guestItems.length > 0) {
        await mergeGuestCart(guestItems)
      }

      toast.success("You're in! Welcome to Urban Vogue.")
      navigate('/products', { replace: true })
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "We couldn't create your account. Try again in a moment.")
      )
    }
  }

  return (
    <SplitLayout
      eyebrow="New season · Autumn / Winter"
      footer={<LegalFooter />}
      artwork="block"
      statement="Your wardrobe, curated."
      lead="Members shop first and check out in seconds."
      benefits={[
        'Early access to new drops',
        'Save your sizes and wishlist',
        'Track every order in one place',
      ]}
      mobileHeader={{ variant: 'back', to: '/login' }}
      topAction={
        <>
          Have an account? <TextLink to="/login">Log in</TextLink>
        </>
      }
    >
      <PageHeading
        eyebrow="Join Urban Vogue"
        title="Create your account"
        lead="Save your sizes, build a wishlist and get first look at every drop."
      />

      {submitError && (
        <Alert tone="error" title="We couldn't create your account">
          {submitError}
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="contents">
        <div className="flex flex-col gap-4">
          <TextField
            id="register-name"
            label="Full name"
            icon={User}
            placeholder="Jane Cooper"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />
          <TextField
            id="register-email"
            label="Email address"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <div className="flex flex-col gap-2.5">
            <TextField
              id="register-password"
              label="Password"
              type="password"
              icon={Lock}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <PasswordStrength password={password} />
          </div>
          <Checkbox
            id="register-terms"
            label={
              <>
                I agree to the <a href={LEGAL_LINKS.terms}>Terms</a> and{' '}
                <a href={LEGAL_LINKS.privacy}>Privacy Policy</a>
              </>
            }
            error={errors.acceptTerms?.message}
            {...register('acceptTerms')}
          />
          <Checkbox
            id="register-marketing"
            label="Email me about new drops and offers"
            {...register('marketingOptIn')}
          />
        </div>

        <Button type="submit" size="control" className="w-full" iconRight={ArrowRight} loading={isSubmitting} loadingText="Creating account…">
          Create account
        </Button>
      </form>

      <p className="m-0 text-center text-sm text-ink-600">
        Already have an account? <TextLink to="/login">Log in</TextLink>
      </p>
    </SplitLayout>
  )
}
