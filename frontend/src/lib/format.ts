const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const usdWhole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

/** $38 for whole amounts, $38.50 otherwise (matches the mockups). */
export function formatPrice(value: number | string): string {
  const n = Number(value)
  return Number.isInteger(n) ? usdWhole.format(n) : usd.format(n)
}

/** Whole-percent discount from the original price: (110, 84) -> 24. */
export function discountPercent(compareAt: number | string, price: number | string): number {
  const was = Number(compareAt)
  return was > 0 ? Math.round((1 - Number(price) / was) * 100) : 0
}

/** Always two decimals, for bag and order totals: $38.00. */
export function formatMoney(value: number | string): string {
  return usd.format(Number(value))
}
