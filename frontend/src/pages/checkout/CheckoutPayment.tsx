import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CreditCard, Lock } from 'lucide-react'
import type { AddressInput } from '@/services/account'
import { EMPTY_ADDRESS, oneLineAddress, validateAddress, type AddressErrors } from '@/lib/address'
import { formatCardNumber, formatExpiry, validateCard, type CardErrors } from '@/lib/card'
import { PAYMENT_NOTE } from '@/lib/storeInfo'
import { useAuthStore } from '@/store/authStore'
import { useCheckoutStore } from '@/store/checkoutStore'
import { Alert } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { TextField } from '@/components/ui/text-field'
import { AddressFields } from '@/components/forms/AddressFields'
import { CheckoutStep } from './CheckoutStep'
import { useCheckoutGuard } from './useCheckoutGuard'
import { useSelectedAddress } from './useSelectedAddress'

const BRANDS = ['Visa', 'MC', 'Amex']

export default function CheckoutPayment() {
  const navigate = useNavigate()
  const location = useLocation()
  const declined = (location.state as { declined?: boolean } | null)?.declined ?? false
  const redirect = useCheckoutGuard(3)
  const address = useSelectedAddress()
  const userName = useAuthStore((s) => s.user?.name) ?? ''
  const { card, billingSameAsDelivery, setCard } = useCheckoutStore()
  const [number, setNumber] = useState(card?.number ?? '')
  const [expiry, setExpiry] = useState(card?.expiry ?? '')
  const [cvc, setCvc] = useState(card?.cvc ?? '')
  const [name, setName] = useState(card?.name ?? userName)
  const [errors, setErrors] = useState<CardErrors>({})
  const [sameAsDelivery, setSameAsDelivery] = useState(billingSameAsDelivery)
  const [billing, setBilling] = useState<AddressInput>(EMPTY_ADDRESS)
  const [billingErrors, setBillingErrors] = useState<AddressErrors>({})

  if (redirect) return <Navigate to={redirect} replace />

  const onContinue = () => {
    const found = validateCard({ number, expiry, cvc, name })
    const foundBilling = sameAsDelivery ? {} : validateAddress(billing)
    setErrors(found)
    setBillingErrors(foundBilling)
    if (Object.keys(found).length || Object.keys(foundBilling).length) return
    setCard({ number, expiry, cvc, name: name.trim() }, sameAsDelivery)
    navigate('/checkout/review')
  }

  return (
    <CheckoutStep
      step={3}
      title="How would you like to pay?"
      mobileTitle="Payment"
      back={{ to: '/checkout/delivery', label: 'Back to delivery' }}
      next={{ label: 'Review order', onClick: onContinue }}
      mobileNextLabel="Continue to review"
    >
      {declined && (
        <Alert tone="error" title="Your card was declined">
          Nothing was charged. Check the details or use a different card.
        </Alert>
      )}

      <div className="flex flex-col gap-5 rounded-md border-2 border-brand-600 p-6 max-md:p-[18px]">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-3.5 text-base font-bold">
            <span aria-hidden="true" className="box-border size-5 rounded-full border-[6px] border-brand-600" />
            Credit or debit card
          </span>
          <span className="flex gap-1.5" aria-label="Accepted cards: Visa, Mastercard, American Express">
            {BRANDS.map((b) => (
              <span
                key={b}
                aria-hidden="true"
                className="h-[26px] rounded-[6px] border border-border-200 px-2 text-[10px] leading-6 font-bold tracking-[0.04em] text-ink-600 uppercase"
              >
                {b}
              </span>
            ))}
          </span>
        </div>
        <TextField
          id="card-number"
          label="Card number"
          icon={CreditCard}
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="1234 5678 9012 3456"
          value={number}
          onChange={(e) => setNumber(formatCardNumber(e.target.value))}
          error={errors.number}
        />
        <div className="grid grid-cols-2 gap-4">
          <TextField
            id="card-expiry"
            label="Expiry date"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM / YY"
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            error={errors.expiry}
          />
          <TextField
            id="card-cvc"
            label="Security code"
            type="password"
            revealToggle={false}
            inputMode="numeric"
            autoComplete="cc-csc"
            maxLength={4}
            hint="On the back of your card."
            value={cvc}
            onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
            error={errors.cvc}
          />
        </div>
        <TextField
          id="card-name"
          label="Name on card"
          autoComplete="cc-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <p className="m-0 flex items-start gap-2 text-[13px] leading-[18px] text-ink-600">
          <Lock aria-hidden="true" strokeWidth={1.75} className="mt-px size-4 flex-none" />
          {PAYMENT_NOTE}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="m-0 font-display text-[22px] leading-[1.15] font-semibold">Billing address</h2>
        <Checkbox
          id="billing-same"
          label="Same as delivery address"
          checked={sameAsDelivery}
          onChange={(e) => setSameAsDelivery(e.target.checked)}
        />
        {sameAsDelivery ? (
          address && <p className="m-0 pl-8 text-sm text-ink-600">{oneLineAddress(address)}</p>
        ) : (
          <AddressFields idPrefix="billing" value={billing} onChange={setBilling} errors={billingErrors} />
        )}
      </div>

      <p className="m-0 text-[13px] leading-[18px] text-ink-600">You won't be charged until you place your order on the next step.</p>
    </CheckoutStep>
  )
}
