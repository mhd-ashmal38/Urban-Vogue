# Alert
An inline banner at the top of a form that reports the result of a submit.

- Tinted ground (`brand-100`, `error-100`, `warning-100`) with `ink-900` text; only the icon carries the signal colour (`success-600`, `error-600`, `warning-600`). No coloured side borders.
- Title states what happened in a few words; the body says what to do next.
- Errors use `role="alert"`; success and warnings use `role="status"`.
- Field-level problems belong in the TextField hint, not here.
