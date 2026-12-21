import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { Lock, Mail } from 'lucide-react'
import { accountApi, type Profile } from '@/services/account'
import { useAuthStore } from '@/store/authStore'
import { newPasswordSchema } from '@/lib/password'
import { AccountHeading, AccountSection } from '@/components/layout/AccountLayout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { PasswordStrength } from '@/components/ui/password-strength'
import { Skeleton } from '@/components/ui/skeleton'
import { TextField } from '@/components/ui/text-field'

const PREFS: { key: 'newDropsOptIn' | 'marketingOptIn' | 'wishlistAlerts'; label: string }[] = [
  { key: 'newDropsOptIn', label: 'New drops and restocks' },
  { key: 'marketingOptIn', label: 'Offers and members-only sales' },
  { key: 'wishlistAlerts', label: 'Wishlist alerts: price drops and back in stock' },
]

export default function AccountProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    accountApi
      .getProfile()
      .then((p) => live && setProfile(p))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [attempt])

  const retry = () => {
    setFailed(false)
    setAttempt((n) => n + 1)
  }

  return (
    <>
      <AccountHeading title="Profile & settings" lead="Keep your details up to date." />
      {failed ? (
        <Alert
          tone="error"
          title="We couldn't load your details"
          action={
            <Button variant="outline" size="control-sm" onClick={retry}>
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </Alert>
      ) : !profile ? (
        <div aria-busy="true" aria-label="Loading your details" className="flex flex-col gap-7">
          <Skeleton className="h-[386px] rounded-[20px]" />
          <Skeleton className="h-[400px] rounded-[20px]" />
        </div>
      ) : (
        <>
          <PersonalDetails profile={profile} onSaved={setProfile} />
          <PasswordSection />
          <EmailPreferences profile={profile} onSaved={setProfile} />
        </>
      )}
    </>
  )
}

function PersonalDetails({ profile, onSaved }: { profile: Profile; onSaved: (p: Profile) => void }) {
  const setUser = useAuthStore((s) => s.setUser)
  const user = useAuthStore((s) => s.user)
  const [name, setName] = useState(profile.name ?? '')
  const [phone, setPhone] = useState(profile.phone ?? '')
  const [error, setError] = useState<string>()
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const dirty = name !== (profile.name ?? '') || phone !== (profile.phone ?? '')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Enter your full name.')
      return
    }
    setError(undefined)
    setState('saving')
    try {
      const saved = await accountApi.updateProfile({ name: name.trim(), phone: phone.trim() || null })
      onSaved(saved)
      if (user) setUser({ ...user, name: saved.name })
      setState('saved')
    } catch {
      setState('failed')
    }
  }

  const cancel = () => {
    setName(profile.name ?? '')
    setPhone(profile.phone ?? '')
    setError(undefined)
    setState('idle')
  }

  return (
    <AccountSection title="Personal details" lead="Used for your orders and delivery updates.">
      {state === 'saved' && (
        <Alert tone="success" title="Details saved">
          Your name and phone number are updated.
        </Alert>
      )}
      {state === 'failed' && (
        <Alert tone="error" title="We couldn't save your details">
          Check your connection and try again.
        </Alert>
      )}
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField
            id="profile-name"
            label="Full name"
            autoComplete="name"
            className="md:col-span-2"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (state === 'saved') setState('idle')
            }}
            error={error}
          />
          <TextField
            id="profile-email"
            label="Email address"
            type="email"
            icon={Mail}
            autoComplete="email"
            value={profile.email}
            readOnly
            hint="To change your email address, contact us."
          />
          <TextField
            id="profile-phone"
            label="Phone"
            optional
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value)
              if (state === 'saved') setState('idle')
            }}
          />
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" size="control" className="px-6" onClick={cancel} disabled={!dirty}>
            Cancel
          </Button>
          <Button type="submit" size="control" className="px-6" loading={state === 'saving'} loadingText="Saving…">
            Save changes
          </Button>
        </div>
      </form>
    </AccountSection>
  )
}

type PasswordErrors = Partial<Record<'current' | 'next' | 'confirm', string>>

function PasswordSection() {
  const setToken = useAuthStore((s) => s.setToken)
  const accessToken = useAuthStore((s) => s.token)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const found: PasswordErrors = {}
    if (!current) found.current = 'Enter your current password.'
    const rule = newPasswordSchema.safeParse(next)
    if (!rule.success) found.next = rule.error.issues[0].message
    if (!found.next && confirm !== next) found.confirm = "Passwords don't match. Type the new password again."
    setErrors(found)
    if (Object.keys(found).length) return

    setState('saving')
    try {
      const { refreshToken } = await accountApi.changePassword(current, next)
      if (accessToken) setToken(accessToken, refreshToken)
      setCurrent('')
      setNext('')
      setConfirm('')
      setState('saved')
    } catch (err) {
      const data = isAxiosError(err) ? (err.response?.data as { field?: string } | undefined) : undefined
      if (data?.field === 'currentPassword') {
        setErrors({ current: "That's not your current password. Try again or reset it." })
        setState('idle')
      } else setState('failed')
    }
  }

  return (
    <AccountSection title="Password" lead="Changing it logs you out on your other devices.">
      {state === 'saved' && (
        <Alert tone="success" title="Password updated">
          You're still logged in here. Other devices will need the new password.
        </Alert>
      )}
      {state === 'failed' && (
        <Alert tone="error" title="We couldn't update your password">
          Check your connection and try again.
        </Alert>
      )}
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField
            id="password-current"
            label="Current password"
            type="password"
            icon={Lock}
            revealToggle={false}
            autoComplete="current-password"
            className="md:col-span-2"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            error={errors.current}
          />
          <div className="flex flex-col gap-2">
            <TextField
              id="password-new"
              label="New password"
              type="password"
              icon={Lock}
              revealToggle={false}
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              error={errors.next}
            />
            <PasswordStrength password={next} />
          </div>
          <TextField
            id="password-confirm"
            label="Confirm new password"
            type="password"
            icon={Lock}
            revealToggle={false}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={errors.confirm}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:items-start">
          <Link to="/forgot-password" className="text-sm font-semibold text-accent-600 no-underline hover:underline">
            Forgot your password?
          </Link>
          <Button type="submit" variant="outline" size="control" className="px-6" loading={state === 'saving'} loadingText="Updating…">
            Update password
          </Button>
        </div>
      </form>
    </AccountSection>
  )
}

function EmailPreferences({ profile, onSaved }: { profile: Profile; onSaved: (p: Profile) => void }) {
  const [failed, setFailed] = useState(false)

  const toggle = async (key: (typeof PREFS)[number]['key'], value: boolean) => {
    setFailed(false)
    onSaved({ ...profile, [key]: value })
    try {
      onSaved(await accountApi.updateProfile({ [key]: value }))
    } catch {
      onSaved(profile)
      setFailed(true)
    }
  }

  return (
    <AccountSection title="Email preferences" lead="Order and account emails are always on, so you never miss a delivery.">
      {failed && (
        <Alert tone="error" title="We couldn't save that change">
          Check your connection and tick the box again.
        </Alert>
      )}
      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="sr-only">Emails you'd like</legend>
        {PREFS.map(({ key, label }) => (
          <Checkbox
            key={key}
            id={`pref-${key}`}
            label={label}
            checked={profile[key]}
            onChange={(e) => toggle(key, e.target.checked)}
          />
        ))}
      </fieldset>
      <p className="m-0 text-[13px] leading-[18px] text-ink-600">
        Changes save as soon as you tick a box. Unsubscribe anytime from any email.
      </p>
    </AccountSection>
  )
}
