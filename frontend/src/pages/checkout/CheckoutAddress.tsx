import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { accountApi, type Address, type AddressInput } from '@/services/account'
import {
  EMPTY_ADDRESS,
  addressTitle,
  addressToInput,
  cityLine,
  cleanAddress,
  streetLine,
  validateAddress,
  type AddressErrors,
} from '@/lib/address'
import { useCheckoutStore } from '@/store/checkoutStore'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioCard } from '@/components/ui/radio-card'
import { Skeleton } from '@/components/ui/skeleton'
import { AddressFields } from '@/components/forms/AddressFields'
import { CheckoutStep } from './CheckoutStep'
import { useCheckoutGuard } from './useCheckoutGuard'

type Form = { mode: 'new' } | { mode: 'edit'; id: string }

export default function CheckoutAddress() {
  const navigate = useNavigate()
  const redirect = useCheckoutGuard(1)
  const { addressId, setAddress } = useCheckoutStore()
  const [addresses, setAddresses] = useState<Address[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [selected, setSelected] = useState<string | null>(addressId)
  const [form, setForm] = useState<Form | null>(null)
  const [values, setValues] = useState<AddressInput>(EMPTY_ADDRESS)
  const [errors, setErrors] = useState<AddressErrors>({})
  const [saveToBook, setSaveToBook] = useState(true)
  const [makeDefault, setMakeDefault] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    accountApi
      .listAddresses()
      .then((list) => {
        if (!live) return
        setAddresses(list)
        setLoadError(false)
        if (list.length === 0) setForm({ mode: 'new' })
        setSelected((s) => (s && list.some((a) => a.id === s) ? s : (list.find((a) => a.isPrimary) ?? list[0])?.id ?? null))
      })
      .catch(() => live && setLoadError(true))
    return () => {
      live = false
    }
  }, [retry])

  if (redirect) return <Navigate to={redirect} replace />

  const openForm = (next: Form) => {
    setForm(next)
    setErrors({})
    setSaveError(null)
    const editing = next.mode === 'edit' ? addresses?.find((a) => a.id === next.id) : undefined
    setValues(editing ? addressToInput(editing) : { ...EMPTY_ADDRESS, fullName: '' })
    setMakeDefault(editing?.isPrimary ?? false)
  }

  const errorCount = Object.keys(errors).length

  const onContinue = async () => {
    setSaveError(null)
    if (!form) {
      if (!selected) return setSaveError('Choose an address, or add a new one.')
      setAddress(selected)
      return navigate('/checkout/delivery')
    }
    const found = validateAddress(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    try {
      const input = { ...cleanAddress(values), isPrimary: makeDefault || undefined }
      const saved =
        form.mode === 'edit' ? await accountApi.updateAddress(form.id, input) : await accountApi.createAddress(input)
      setAddress(saved.id, form.mode === 'new' && !saveToBook)
      navigate('/checkout/delivery')
    } catch {
      setSaveError("We couldn't save this address. Check your connection and try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <CheckoutStep
      step={1}
      title="Where should we send it?"
      mobileTitle="Delivery address"
      description={form?.mode === 'edit' ? 'Update this address.' : addresses?.length === 0 ? 'Add where you want it delivered.' : 'Choose a saved address or add a new one.'}
      back={{ to: '/cart', label: 'Back to bag' }}
      next={{ label: 'Continue to delivery', onClick: onContinue, loading: saving, loadingText: 'Saving…' }}
    >
      {loadError ? (
        <Alert
          tone="error"
          title="We couldn't load your addresses"
          action={
            <Button variant="outline" size="control-sm" onClick={() => setRetry((n) => n + 1)}>
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </Alert>
      ) : addresses === null ? (
        <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading your addresses">
          <Skeleton className="h-32 rounded-md" />
          <Skeleton className="h-32 rounded-md" />
        </div>
      ) : form ? (
        <div className="flex flex-col gap-5">
          {errorCount > 0 && (
            <Alert tone="error" title="Check the highlighted fields">
              {errorCount === 1 ? '1 detail is' : `${errorCount} details are`} missing or don't look right.
            </Alert>
          )}
          {saveError && <Alert tone="error" title={saveError} />}
          <AddressFields idPrefix="checkout-address" value={values} onChange={setValues} errors={errors} />
          <div className="flex flex-col gap-3 pt-1">
            {form.mode === 'new' && (
              <Checkbox
                id="save-address"
                label="Save to my address book"
                checked={saveToBook}
                onChange={(e) => setSaveToBook(e.target.checked)}
              />
            )}
            {(form.mode === 'edit' || saveToBook) && (
              <Checkbox
                id="default-address"
                label="Make this my default address"
                checked={makeDefault}
                onChange={(e) => setMakeDefault(e.target.checked)}
              />
            )}
          </div>
          {addresses.length > 0 && (
            <button
              type="button"
              onClick={() => setForm(null)}
              className="cursor-pointer self-start border-0 bg-transparent p-0 text-sm font-semibold text-accent-600 hover:underline"
            >
              Use a saved address instead
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {saveError && <Alert tone="error" title={saveError} />}
          <div role="radiogroup" aria-label="Saved addresses" className="flex flex-col gap-3">
            {addresses.map((a) => (
              <RadioCard
                key={a.id}
                name="address"
                value={a.id}
                checked={selected === a.id}
                onChange={setSelected}
                aside={
                  <button
                    type="button"
                    onClick={() => openForm({ mode: 'edit', id: a.id })}
                    className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-accent-600 hover:underline"
                    aria-label={`Edit ${addressTitle(a)}`}
                  >
                    Edit
                  </button>
                }
              >
                <span className="flex items-center gap-2">
                  <span className="text-[15px] leading-[22px] font-bold">{addressTitle(a)}</span>
                  {a.isPrimary && (
                    <span className="h-[22px] rounded-sm bg-brand-100 px-2 text-[11px] leading-[22px] font-bold tracking-[0.06em] uppercase">
                      Default
                    </span>
                  )}
                </span>
                <span className="text-sm leading-[21px] text-ink-600">
                  {a.fullName} · {a.phone}
                  <br />
                  {streetLine(a)}
                  <br />
                  {cityLine(a)}, {a.country}
                </span>
              </RadioCard>
            ))}
          </div>
          <button
            type="button"
            onClick={() => openForm({ mode: 'new' })}
            className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-md border-[1.5px] border-dashed border-border-control bg-transparent text-[15px] font-semibold text-ink-900 hover:bg-surface-50"
          >
            <Plus aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
            Add a new address
          </button>
        </div>
      )}
    </CheckoutStep>
  )
}
