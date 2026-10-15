# OTPInput
Six single-digit cells for the email or SMS code in the Forgot password flow.

- Cells are 48×56, `radius-sm`, `border-control`; the focused cell gets the `brand-600` border and `brand-200` halo.
- Auto-advance on input, step back on Backspace, accept a full paste into any cell. Use `inputmode="numeric"` and `autocomplete="one-time-code"` on the first cell.
- Pair with a "Resend code" small secondary button showing a 30-second countdown.
