/** Card checks for the simulated payment form. */

export type CardErrors = Partial<Record<'number' | 'expiry' | 'cvc' | 'name', string>>

/** "4242424242424242" -> "4242 4242 4242 4242" */
export function formatCardNumber(value: string): string {
  return value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** "0828" -> "08 / 28" */
export function formatExpiry(value: string): string {
  // Autofill and paste often give a 4-digit year ("12/2028", "1/2028"): keep MM and YY.
  const full = /^\s*(\d{1,2})\s*\/\s*(?:20)?(\d{2})\s*$/.exec(value)
  if (full && /\/\s*20\d{2}\s*$/.test(value)) return `${full[1].padStart(2, '0')} / ${full[2]}`
  const d = value.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d
}

export function cardBrand(number: string): string {
  const d = number.replace(/\D/g, '')
  if (/^4/.test(d)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard'
  if (/^3[47]/.test(d)) return 'Amex'
  return 'Card'
}

export const last4 = (number: string) => number.replace(/\D/g, '').slice(-4)

export function validateCard(c: { number: string; expiry: string; cvc: string; name: string }): CardErrors {
  const e: CardErrors = {}
  const digits = c.number.replace(/\D/g, '')
  // Payment is simulated: any 13–19 digit number is accepted (no Luhn check).
  if (digits.length < 13 || digits.length > 19) e.number = 'Enter the 16-digit number on the front of your card.'
  const m = /^(\d{2}) \/ (\d{2})$/.exec(c.expiry)
  const month = m ? Number(m[1]) : 0
  const expired = m ? new Date(2000 + Number(m[2]), month, 1) <= new Date() : true
  if (!m || month < 1 || month > 12) e.expiry = 'Enter the expiry date as MM / YY.'
  else if (expired) e.expiry = 'This card has expired. Use another card.'
  if (!/^\d{3,4}$/.test(c.cvc)) e.cvc = 'Enter the 3 or 4 digits on the back of your card.'
  if (!c.name.trim()) e.name = 'Enter the name as it appears on the card.'
  return e
}
