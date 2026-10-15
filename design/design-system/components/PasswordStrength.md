# PasswordStrength
A four-segment meter shown under a new-password field on Register and Reset password.

- Levels: 1 `error-600`, 2 `warning-600`, 3 `success-600`, 4 `brand-600`; empty segments are `border-200`.
- Always pair the bar with a word (Weak, Fair, Good, Excellent) so colour is never the only signal, and a tip at level 1.
- Update on input, debounced; never block typing.
