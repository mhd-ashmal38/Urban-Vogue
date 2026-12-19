import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Inbox } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../services/auth'
import { getApiErrorMessage } from '../services/api'
import {
  RESEND_COOLDOWN_SECONDS,
  RESET_CODE_TTL_MINUTES,
  type ResetPasswordState,
  type VerifyCodeState,
} from '../lib/passwordReset'
import AuthLayout from '../components/auth/AuthLayout'
import AuthHeading from '../components/auth/AuthHeading'
import TextLink from '../components/auth/TextLink'
import { Button } from '../components/ui/button'
import { OTPInput } from '../components/ui/otp-input'

const CODE_LENGTH = 6

const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export default function VerifyCode() {
  const navigate = useNavigate()
  const email = (useLocation().state as Partial<VerifyCodeState> | null)?.email
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [resendIn, setResendIn] = useState(RESEND_COOLDOWN_SECONDS)

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = window.setTimeout(() => setResendIn((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  // Reached without going through step 1 (e.g. a bookmarked URL)
  if (!email) {
    return <Navigate to="/forgot-password" replace />
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    if (code.length !== CODE_LENGTH) {
      setError('Enter all 6 digits from the email.')
      return
    }

    setError(undefined)
    setIsVerifying(true)

    try {
      const { resetToken } = await authApi.verifyResetCode({ email, code })
      navigate('/reset-password', {
        replace: true,
        state: { resetToken } satisfies ResetPasswordState,
      })
    } catch (err) {
      setError(getApiErrorMessage(err, "We couldn't check that code. Try again in a moment."))
      setIsVerifying(false)
    }
  }

  const handleResend = async () => {
    setIsResending(true)

    try {
      await authApi.forgotPassword({ email })
      setCode('')
      setError(undefined)
      setResendIn(RESEND_COOLDOWN_SECONDS)
      toast.success('New code sent. Check your inbox.')
    } catch (err) {
      toast.error(getApiErrorMessage(err, "We couldn't send a new code. Try again in a moment."))
    } finally {
      setIsResending(false)
    }
  }

  return (
    <AuthLayout
      artwork="block"
      statement="It happens to the best dressed."
      lead="We'll have you back to browsing in a minute."
      mobileHeader={{ variant: 'back', to: '/forgot-password' }}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-accent-100 text-accent-600">
        <Inbox aria-hidden="true" strokeWidth={1.75} className="size-7" />
      </span>

      <AuthHeading
        eyebrow="Step 2 of 3"
        title="Check your inbox"
        lead={`If an account exists for ${email}, you'll get a 6-digit code. It expires in ${RESET_CODE_TTL_MINUTES} minutes.`}
      />

      <form noValidate onSubmit={handleSubmit} className="contents">
        <OTPInput
          id="reset-code"
          label="Verification code"
          length={CODE_LENGTH}
          value={code}
          onChange={setCode}
          error={error}
          autoFocus
        />

        <Button
          type="submit"
          size="control"
          className="w-full"
          loading={isVerifying}
          loadingText="Checking code…"
        >
          Verify code
          <ArrowRight aria-hidden="true" strokeWidth={1.75} />
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-600">
        {resendIn > 0 ? (
          <span>Didn't get it? Resend in {formatCountdown(resendIn)}</span>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="control-sm"
            className="max-md:h-11"
            onClick={handleResend}
            loading={isResending}
            loadingText="Sending…"
          >
            Resend code
          </Button>
        )}
        <TextLink to="/forgot-password" state={{ email } satisfies VerifyCodeState}>
          Change email
        </TextLink>
      </div>
    </AuthLayout>
  )
}
