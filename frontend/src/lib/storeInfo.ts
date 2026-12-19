/**
 * Store facts shown across the shop. Change them here, not in pages.
 */
export const SHIPPING = {
  title: 'Free shipping over $50',
  body: '$5 on smaller orders',
}

export const RETURNS = {
  title: 'Easy returns',
  body: 'Send it back, no questions',
}

/**
 * Size guide for topwear, in centimetres.
 * Default measurements: replace with the real garment specs.
 */
export const SIZE_GUIDE: { size: string; chest: number; length: number }[] = [
  { size: 'XS', chest: 96, length: 68 },
  { size: 'S', chest: 102, length: 70 },
  { size: 'M', chest: 108, length: 72 },
  { size: 'L', chest: 114, length: 74 },
  { size: 'XL', chest: 120, length: 76 },
  { size: 'XXL', chest: 126, length: 78 },
]

export const SIZE_GUIDE_NOTE = 'Measure around the fullest part of your chest. Between sizes? Size down for this oversized fit.'
