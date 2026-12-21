import { useEffect, useRef, useState, type FormEvent } from 'react'
import { MapPin, Plus, X } from 'lucide-react'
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
import { AccountHeading } from '@/components/layout/AccountLayout'
import { AddressFields } from '@/components/forms/AddressFields'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

type Editing = { mode: 'new' } | { mode: 'edit'; address: Address }

const textButton =
  'cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-ink-900 underline underline-offset-3 hover:text-accent-600 disabled:opacity-45'

export default function AddressBook() {
  const [addresses, setAddresses] = useState<Address[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [removing, setRemoving] = useState<Address | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    accountApi
      .listAddresses()
      .then((a) => live && setAddresses(a))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [attempt])

  const setDefault = async (a: Address) => {
    setActionError(null)
    setBusy(true)
    try {
      setAddresses(await accountApi.setDefaultAddress(a.id))
      setStatus(`${addressTitle(a)} is now your default address.`)
    } catch {
      setActionError("We couldn't change your default address. Check your connection and try again.")
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!removing) return
    setBusy(true)
    setActionError(null)
    try {
      setAddresses(await accountApi.removeAddress(removing.id))
      setStatus(`${addressTitle(removing)} removed.`)
      setRemoving(null)
    } catch {
      setActionError("We couldn't remove that address. Check your connection and try again.")
      setRemoving(null)
    } finally {
      setBusy(false)
    }
  }

  const onSaved = (list: Address[], message: string) => {
    setAddresses(list)
    setEditing(null)
    setStatus(message)
  }

  return (
    <>
      <AccountHeading title="Address book" lead="Your saved delivery addresses. The default is picked first at checkout." />
      {failed ? (
        <Alert
          tone="error"
          title="We couldn't load your addresses"
          action={
            <Button
              variant="outline"
              size="control-sm"
              onClick={() => {
                setFailed(false)
                setAttempt((n) => n + 1)
              }}
            >
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </Alert>
      ) : !addresses ? (
        <div aria-busy="true" aria-label="Loading your addresses" className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-50 rounded-[16px]" />
          ))}
        </div>
      ) : editing ? (
        <AddressEditor editing={editing} isFirst={addresses.length === 0} onCancel={() => setEditing(null)} onSaved={onSaved} />
      ) : addresses.length === 0 ? (
        <EmptyState
          className="rounded-[20px] py-18"
          icon={MapPin}
          title="No saved addresses yet"
          description="Save an address to check out faster. You can also save one during checkout."
          action={
            <Button size="control" className="px-6" onClick={() => setEditing({ mode: 'new' })}>
              Add an address
            </Button>
          }
        />
      ) : (
        <>
          {actionError && (
            <Alert tone="error" title="Something went wrong">
              {actionError}
            </Alert>
          )}
          <p role="status" className="sr-only">
            {status}
          </p>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4 p-0">
            {addresses.map((a) => (
              <li
                key={a.id}
                className={cn(
                  'flex min-w-0 flex-col gap-3 rounded-[16px] p-[22px]',
                  a.isPrimary ? 'border-2 border-brand-600' : 'border border-border-200'
                )}
              >
                <div className="flex items-center gap-2">
                  <h2 className="m-0 text-base leading-[22px] font-bold">{addressTitle(a)}</h2>
                  {a.isPrimary && (
                    <span className="h-[22px] rounded-[6px] bg-brand-600 px-2 text-[11px] leading-[22px] font-bold tracking-[0.06em] text-on-brand uppercase">
                      Default
                    </span>
                  )}
                </div>
                <address className="text-sm leading-[21px] text-ink-600 not-italic">
                  {a.fullName} · {a.phone}
                  <br />
                  {streetLine(a)}
                  <br />
                  {cityLine(a)}
                  <br />
                  {a.country}
                </address>
                <div className="mt-auto flex flex-wrap gap-4 pt-1">
                  <button type="button" className={textButton} onClick={() => setEditing({ mode: 'edit', address: a })}>
                    Edit<span className="sr-only"> {addressTitle(a)}</span>
                  </button>
                  <button type="button" className={textButton} onClick={() => setRemoving(a)} disabled={busy}>
                    Remove<span className="sr-only"> {addressTitle(a)}</span>
                  </button>
                  {!a.isPrimary && (
                    <button type="button" className={textButton} onClick={() => setDefault(a)} disabled={busy}>
                      Set as default<span className="sr-only">: {addressTitle(a)}</span>
                    </button>
                  )}
                </div>
              </li>
            ))}
            <li className="flex">
              <button
                type="button"
                onClick={() => setEditing({ mode: 'new' })}
                className="flex min-h-50 w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[16px] border-[1.5px] border-dashed border-border-control bg-transparent text-[15px] leading-none font-semibold text-ink-900 hover:bg-surface-50"
              >
                <Plus aria-hidden="true" strokeWidth={1.75} className="size-5" />
                Add a new address
              </button>
            </li>
          </ul>
        </>
      )}

      <ConfirmDialog
        open={removing !== null}
        title="Remove this address?"
        confirmLabel="Remove address"
        cancelLabel="Keep it"
        destructive
        busy={busy}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      >
        {removing && (
          <>
            {addressTitle(removing)} ({streetLine(removing)}) will be removed from your address book. Past orders keep their delivery details.
          </>
        )}
      </ConfirmDialog>
    </>
  )
}

function AddressEditor({
  editing,
  isFirst,
  onCancel,
  onSaved,
}: {
  editing: Editing
  isFirst: boolean
  onCancel: () => void
  onSaved: (list: Address[], message: string) => void
}) {
  const existing = editing.mode === 'edit' ? editing.address : null
  const [values, setValues] = useState<AddressInput>(existing ? addressToInput(existing) : { ...EMPTY_ADDRESS })
  const [makeDefault, setMakeDefault] = useState(existing?.isPrimary ?? isFirst)
  const [errors, setErrors] = useState<AddressErrors>({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => titleRef.current?.focus(), [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validateAddress(values)
    setErrors(found)
    if (Object.keys(found).length) {
      // Wait for the errors to render, then move focus to the first one.
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setSaving(true)
    setFailed(false)
    try {
      const input = { ...cleanAddress(values), isPrimary: makeDefault }
      const saved = existing ? await accountApi.updateAddress(existing.id, input) : await accountApi.createAddress(input)
      const list = makeDefault ? await accountApi.setDefaultAddress(saved.id) : await accountApi.listAddresses()
      onSaved(list, existing ? `${addressTitle(saved)} updated.` : `${addressTitle(saved)} saved.`)
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  const title = existing ? `Edit address · ${addressTitle(existing)}` : 'Add a new address'

  return (
    <section
      aria-labelledby="address-editor-title"
      className="flex flex-col gap-5 rounded-[20px] border border-border-200 bg-surface-0 p-7 max-md:p-5"
    >
      <div className="flex items-center justify-between gap-4">
        <h2
          id="address-editor-title"
          ref={titleRef}
          tabIndex={-1}
          className="m-0 font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.01em] outline-none"
        >
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onCancel}
          className="grid size-11 flex-none cursor-pointer place-items-center rounded-md border-0 bg-surface-100 text-ink-900 hover:bg-brand-100"
        >
          <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
        </button>
      </div>
      {failed && (
        <Alert tone="error" title="We couldn't save this address">
          Check your connection and try again. Your changes are still here.
        </Alert>
      )}
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <AddressFields idPrefix="address-book" value={values} onChange={setValues} errors={errors} withLabel />
        <Checkbox
          id="address-default"
          label="Make this my default address"
          checked={makeDefault}
          disabled={existing?.isPrimary}
          onChange={(e) => setMakeDefault(e.target.checked)}
        />
        <div className="flex flex-wrap justify-end gap-3 max-md:flex-col-reverse">
          <Button type="button" variant="outline" size="control" className="px-6" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="control" className="px-6" loading={saving} loadingText="Saving…">
            Save address
          </Button>
        </div>
      </form>
    </section>
  )
}
