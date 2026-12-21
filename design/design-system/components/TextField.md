# TextField
A labelled single-line input with an optional leading icon, hint and error message.

- Always show a visible label (`label-md`) above the control; placeholders are examples, never labels.
- Control: `control-md` tall, `radius-md`, `border-control` edge on `surface-0`. Input text is 16px so iOS never zooms.
- Focus: border becomes `brand-600` with a 3px `brand-200` halo.
- Error: border and hint turn `error-600`; the hint says how to fix it ("Enter a valid email, like name@example.com"), not just what failed. Set `aria-invalid` and link the hint with `aria-describedby`.
- Password fields carry a show/hide toggle (`mk-eye`) with an `aria-label` that flips between Show and Hide.
- A trailing link in the label row ("Forgot?") is allowed only on the login password field.
- The consumer provides: `autocomplete` values (`email`, `current-password`, `new-password`, `name`).
