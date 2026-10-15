import { z } from 'zod'

/** Mirrors the backend rules in backend/src/auth/dto/password.rules.ts */
export const newPasswordSchema = z
  .string()
  .min(8, 'Use at least 8 characters for your password.')
  .max(72, 'Use 72 characters or fewer for your password.')
  .regex(/(?=.*[A-Za-z])(?=.*\d)/, 'Use at least one letter and one number in your password.')

export type StrengthLevel = 0 | 1 | 2 | 3 | 4

export interface PasswordStrength {
  level: StrengthLevel
  label: 'Weak' | 'Fair' | 'Good' | 'Excellent' | ''
  tip?: string
}

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Excellent'] as const

/**
 * Score a password from 1 (weak) to 4 (excellent); 0 when empty.
 * Anything that fails the minimum rules is always Weak.
 */
export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return { level: 0, label: '' }

  if (!newPasswordSchema.safeParse(password).success) {
    return { level: 1, label: 'Weak', tip: 'use 8+ characters with a letter and a number' }
  }

  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password)
  const hasSymbol = /[^A-Za-z0-9]/.test(password)
  const isLong = password.length >= 12
  const extras = [hasMixedCase, hasSymbol, isLong].filter(Boolean).length
  const level = Math.min(4, 2 + extras) as StrengthLevel

  let tip: string | undefined
  if (level < 4) {
    if (!hasSymbol) tip = 'add a symbol to make it stronger'
    else if (!hasMixedCase) tip = 'mix upper and lower case to make it stronger'
    else tip = 'make it longer to make it stronger'
  }

  return { level, label: LABELS[level], tip }
}
