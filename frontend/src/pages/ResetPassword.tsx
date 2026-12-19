import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock } from 'lucide-react'
import { authApi } from '../services/auth'
import { getApiErrorMessage } from '../services/api'
import { newPasswordSchema } from '../lib/password'
import type { ResetPasswordState } from '../lib/passwordReset'
import SplitLayout from '../components/layout/SplitLayout'
import LegalFooter from '../components/layout/LegalFooter'
import { PageHeading } from '../components/ui/page-heading'
import { Button } from '../components/ui/button'
import { TextLink } from '../components/ui/text-link'
import { Alert } from '../components/ui/alert'
import { PasswordStrength } from '../components/ui/password-strength'
import { TextField } from '../components/ui/text-field'

const resetPasswordSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, 'Re-enter your new password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "These passwords don't match. Re-enter the same password.",
    path: ['confirmPassword'],
  })

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>

export default function ResetPassword() {
  const navigate = useNavigate()
  const resetToken = (useLocation().state as Partial<ResetPasswordState> | null)?.resetToken
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const [password, confirmPassword] = useWatch({
    control,
    name: ['password', 'confirmPassword'],
  })
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword

  // Reached without a verified code (e.g. a bookmarked URL)
  if (!resetToken) {
    return <Navigate to="/forgot-password" replace />
  }

  const onSubmit = async ({ password }: ResetPasswordForm) => {
    setSubmitError(null)

    try {
      await authApi.resetPassword({ token: resetToken, password })
      navigate('/login', { replace: true, state: { notice: 'password-updated' } })
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "We couldn't update your password. Try again in a moment.")
      )
    }
  }

  return (
    <SplitLayout
      eyebrow="New season · Autumn / Winter"
      footer={<LegalFooter />}
      statement="A fresh start, in style."
      lead="One last step and you're back in."
      mobileHeader={{ variant: 'back', to: '/forgot-password' }}
    >
      <PageHeading
        eyebrow="Step 3 of 3"
        title="Set a new password"
        lead="Choose something you haven't used here before."
      />

      {submitError ? (
        <Alert tone="error" title="Password not updated">
          {submitError}
        </Alert>
      ) : (
        <Alert tone="success" title="Code verified">
          You can now choose a new password.
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="contents">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2.5">
            <TextField
              id="reset-password"
              label="New password"
              type="password"
              icon={Lock}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <PasswordStrength password={password} />
          </div>
          <TextField
            id="reset-confirm-password"
            label="Confirm new password"
            type="password"
            icon={Lock}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            hint={passwordsMatch ? 'Both passwords match.' : undefined}
            hintTone="success"
            {...register('confirmPassword')}
          />
        </div>

        <Button type="submit" size="control" className="w-full" iconRight={ArrowRight} loading={isSubmitting} loadingText="Updating password…">
          Update password
        </Button>
      </form>

      <p className="m-0 text-center text-sm text-ink-600">
        <TextLink to="/login">Back to log in</TextLink>
      </p>
    </SplitLayout>
  )
}
