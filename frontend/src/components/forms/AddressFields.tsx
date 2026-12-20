import type { AddressInput } from '@/services/account'
import { COUNTRIES, US_STATES, type AddressErrors } from '@/lib/address'
import { TextField } from '@/components/ui/text-field'
import { SelectField } from '@/components/ui/select-field'

interface AddressFieldsProps {
  idPrefix: string
  value: AddressInput
  onChange: (value: AddressInput) => void
  errors?: AddressErrors
  /** Show the "Label" field (address book). */
  withLabel?: boolean
}

/** Delivery address fields in a 2-column grid (1 column on mobile). */
export function AddressFields({ idPrefix, value, onChange, errors = {}, withLabel }: AddressFieldsProps) {
  const set = (field: keyof AddressInput) => (e: { target: { value: string } }) => onChange({ ...value, [field]: e.target.value })
  const id = (f: string) => `${idPrefix}-${f}`

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {withLabel && (
        <TextField
          id={id('label')}
          label="Label"
          placeholder="Home, Work…"
          hint="Helps you pick it at checkout."
          className="md:col-span-2"
          value={value.label ?? ''}
          onChange={set('label')}
          maxLength={40}
        />
      )}
      <TextField
        id={id('name')}
        label="Full name"
        autoComplete="shipping name"
        className="md:col-span-2"
        value={value.fullName}
        onChange={set('fullName')}
        error={errors.fullName}
      />
      <TextField
        id={id('phone')}
        label="Phone"
        type="tel"
        autoComplete="shipping tel"
        placeholder="+1 212 555 0148"
        hint={withLabel ? 'For delivery updates only.' : undefined}
        value={value.phone}
        onChange={set('phone')}
        error={errors.phone}
      />
      <SelectField
        id={id('country')}
        label="Country"
        autoComplete="shipping country-name"
        options={COUNTRIES.map((c) => ({ value: c, label: c }))}
        value={value.country}
        onChange={set('country')}
      />
      <TextField
        id={id('line1')}
        label="Address line 1"
        autoComplete="shipping address-line1"
        placeholder="Street and number"
        className="md:col-span-2"
        value={value.streetAddress}
        onChange={set('streetAddress')}
        error={errors.streetAddress}
      />
      <TextField
        id={id('line2')}
        label="Address line 2"
        optional
        autoComplete="shipping address-line2"
        placeholder="Apartment, suite, floor"
        className="md:col-span-2"
        value={value.apartment ?? ''}
        onChange={set('apartment')}
      />
      <TextField
        id={id('city')}
        label="City"
        autoComplete="shipping address-level2"
        value={value.city}
        onChange={set('city')}
        error={errors.city}
      />
      <SelectField
        id={id('state')}
        label="State / Province"
        autoComplete="shipping address-level1"
        options={US_STATES.map(([code, name]) => ({ value: code, label: name }))}
        value={value.state}
        onChange={set('state')}
      />
      <TextField
        id={id('zip')}
        label="Postal code"
        inputMode="numeric"
        autoComplete="shipping postal-code"
        value={value.zipCode}
        onChange={set('zipCode')}
        error={errors.zipCode}
      />
    </div>
  )
}
