/** Card checks for the simulated payment form. */

export type CardErrors = Partial<Record<'number' | 'expiry' | 'cvc' | 'name', string>>

/** "4242424242424242" -> "4242 4242 4242 4242" */
export function formatCardNumber(value: string): string {
  return value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** "0828" -> "08 / 28" */
export function formatExpiry(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d
}

function luhn(digits: string): boolean {
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return sum % 10 === 0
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
  if (digits.length < 12 || !luhn(digits)) e.number = 'Enter the 16-digit number on the front of your card.'
  const m = /^(\d{2}) \/ (\d{2})$/.exec(c.expiry)
  const month = m ? Number(m[1]) : 0
  const expired = m ? new Date(2000 + Number(m[2]), month, 1) <= new Date() : true
  if (!m || month < 1 || month > 12) e.expiry = 'Enter the expiry date as MM / YY.'
  else if (expired) e.expiry = 'This card has expired. Use another card.'
  if (!/^\d{3,4}$/.test(c.cvc)) e.cvc = 'Enter the 3 or 4 digits on the back of your card.'
  if (!c.name.trim()) e.name = 'Enter the name as it appears on the card.'
  return e
}
