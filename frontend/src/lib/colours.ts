/**
 * Swatch fills for product colour names. Product data stores only the name,
 * so the swatch colour lives here. Unknown names fall back to a neutral grey
 * and keep their text label, so nothing breaks when a new colour is added.
 */
const SWATCHES: Record<string, string> = {
  black: '#1f1f1f',
  white: '#f5f3ef',
  cream: '#efe6d2',
  sand: '#cbb896',
  bone: '#e6dfd1',
  grey: '#8c8a86',
  gray: '#8c8a86',
  'fade gray': '#a7a49f',
  navy: '#27324a',
  blue: '#3a5a8c',
  indigo: '#33416b',
  teal: '#2f6f6a',
  olive: '#5d6142',
  green: '#3f6b46',
  brown: '#6b4a32',
  red: '#b3261e',
  oxblood: '#6e1f33',
  pink: '#e7a6b6',
}

export function swatchFor(colour: string): string {
  return SWATCHES[colour.trim().toLowerCase()] ?? '#9a9a9a'
}
