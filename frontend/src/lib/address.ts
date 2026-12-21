import type { Address, AddressInput } from '@/services/account'

/** Countries we deliver to. */
export const COUNTRIES = ['United States']

export const US_STATES: [code: string, name: string][] = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
  ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'],
  ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'],
  ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'],
  ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'],
  ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
  ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'],
  ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'],
  ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'],
  ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'],
  ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
]

export type AddressErrors = Partial<Record<keyof AddressInput, string>>

export const EMPTY_ADDRESS: AddressInput = {
  label: '',
  fullName: '',
  phone: '',
  country: COUNTRIES[0],
  streetAddress: '',
  apartment: '',
  city: '',
  state: 'NY',
  zipCode: '',
}

export function addressToInput(a: Address): AddressInput {
  return {
    label: a.label ?? '',
    fullName: a.fullName,
    phone: a.phone,
    country: a.country,
    streetAddress: a.streetAddress,
    apartment: a.apartment ?? '',
    city: a.city,
    state: a.state,
    zipCode: a.zipCode,
  }
}

/** Errors say how to fix each field. Empty object when valid. */
export function validateAddress(a: AddressInput): AddressErrors {
  const e: AddressErrors = {}
  if (!a.fullName.trim()) e.fullName = 'Enter the name of the person receiving the order.'
  if (a.phone.replace(/\D/g, '').length < 7) e.phone = 'Enter a phone number so the courier can reach you.'
  if (!a.streetAddress.trim()) e.streetAddress = 'Enter the street and number.'
  if (!a.city.trim()) e.city = 'Enter the town or city.'
  if (!/^\d{5}(-\d{4})?$/.test(a.zipCode.trim())) e.zipCode = 'Enter a 5-digit ZIP code, like 10013.'
  return e
}

/** Trimmed copy for the API; empty optional fields are dropped. */
export function cleanAddress(a: AddressInput): AddressInput {
  const t = (v?: string) => v?.trim() || undefined
  return {
    ...a,
    label: t(a.label),
    apartment: t(a.apartment),
    fullName: a.fullName.trim(),
    phone: a.phone.trim(),
    streetAddress: a.streetAddress.trim(),
    city: a.city.trim(),
    zipCode: a.zipCode.trim(),
  }
}

type AddressLike = Pick<Address, 'fullName' | 'streetAddress' | 'apartment' | 'city' | 'state' | 'zipCode' | 'country'>

/** "48 Mercer Street, Apt 3" */
export const streetLine = (a: AddressLike) => (a.apartment ? `${a.streetAddress}, ${a.apartment}` : a.streetAddress)

/** "New York, NY 10013" */
export const cityLine = (a: AddressLike) => `${a.city}, ${a.state} ${a.zipCode}`

/** "Jane Cooper · 48 Mercer Street, Apt 3, New York, NY 10013, United States" */
export const oneLineAddress = (a: AddressLike) => `${a.fullName} · ${streetLine(a)}, ${cityLine(a)}, ${a.country}`

/** Address label, or the street when it has none. */
export const addressTitle = (a: Pick<Address, 'label' | 'streetAddress'>) => a.label || a.streetAddress
