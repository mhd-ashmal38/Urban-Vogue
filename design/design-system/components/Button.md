# Button
Buttons trigger one action; every screen has at most one primary button.

- **primary** (`brand-600` Urban Black fill, `on-brand` text): the screen's main action — Log in, Create account, Send reset link, Update password. Full width (`mk-btn--block`) inside auth forms.
- **secondary** (`surface-0` fill, `border-control` edge): equal-weight alternatives such as social sign-in.
- **ghost** (`ink-900` text): low-emphasis navigation — Forgot password?, Back to log in.
- Height is `control-md` (48px); `mk-btn--sm` uses `control-sm` and is desktop only.
- Loading: swap the label for a spinner plus a present-tense verb ("Signing in…") and keep the width. Disabled sits at 45% opacity; prefer validating on submit over disabling.
- Focus: 3px `focus-ring` outline, 2px offset. Labels are verbs in sentence case.
