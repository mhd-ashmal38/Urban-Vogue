import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Mail } from 'lucide-react'
import { authApi } from '../services/auth'
import { getApiErrorMessage } from '../services/api'
import type { VerifyCodeState } from '../lib/passwordReset'
import SplitLayout from '../components/layout/SplitLayout'
import LegalFooter from '../components/layout/LegalFooter'
import { PageHeading } from '../components/ui/page-heading'
import { Button } from '../components/ui/button'
import { TextLink } from '../components/ui/text-link'
import { Alert } from '../components/ui/alert'
import { TextField } from '../components/ui/text-field'

const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email, like name@example.com.'),
})

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>

export default function ForgotPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  // "Change email" on the next step comes back here with the email filled in
  const previousEmail = (location.state as Partial<VerifyCodeState> | null)?.email ?? ''
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: previousEmail },
  })

  const onSubmit = async ({ email }: ForgotPasswordForm) => {
    setSubmitError(null)

    try {
      await authApi.forgotPassword({ email })
      navigate('/verify-code', { state: { email } satisfies VerifyCodeState })
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "We couldn't send a code just now. Try again in a moment.")
      )
    }
  }

  return (
    <SplitLayout
      eyebrow="New season · Autumn / Winter"
      footer={<LegalFooter />}
      artwork="block"
      statement="It happens to the best dressed."
      lead="We'll have you back to browsing in a minute."
      mobileHeader={{ variant: 'back', to: '/login' }}
    >
      <PageHeading
        eyebrow="Account help"
        title="Forgot your password?"
        lead="Enter the email you shop with and we'll send a 6-digit code to reset it."
      />

      {submitError && (
        <Alert tone="error" title="Code not sent">
          {submitError}
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="contents">
        <TextField
          id="forgot-email"
          label="Email address"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" size="control" className="w-full" iconRight={ArrowRight} loading={isSubmitting} loadingText="Sending code…">
          Send reset code
        </Button>
      </form>

      <p className="m-0 text-center text-sm text-ink-600">
        Remembered it? <TextLink to="/login">Back to log in</TextLink>
      </p>
    </SplitLayout>
  )
}
