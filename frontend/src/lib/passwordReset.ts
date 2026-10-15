/**
 * Router state handed between the three password reset screens.
 * Kept out of the URL so the email and reset token never land in history or logs.
 */
export interface VerifyCodeState {
  email: string
}

export interface ResetPasswordState {
  resetToken: string
}

/** Must match RESET_CODE_TTL_MINUTES in backend/src/auth/auth.service.ts */
export const RESET_CODE_TTL_MINUTES = 10
export const RESEND_COOLDOWN_SECONDS = 30
