# Urban Vogue — rules for Claude Code

This repo is the Urban Vogue e-commerce app. All UI must follow the Urban Vogue design system in `design/design-system/`.

## Source of truth
- `design/design-system/tokens.json` — every color (light + dark), font, type style, spacing, radius, size and shadow. Never invent values.
- `design/design-system/tokens.css` — the same tokens as CSS variables (`--brand-600`, `--space-4`, `--radius-md` …). Import it once at the app root.
- `design/design-system/components.css` — reference CSS for Button, TextField, Checkbox, Alert, PasswordStrength, OTPInput.
- `design/design-system/README.md` and `design/design-system/components/*.md` — usage rules, voice and copy rules, accessibility.
- `design/screens/*.html` — pixel-exact reference mockups (open in a browser; add `#dark` to the URL for dark mode). Every built screen must match its mockup exactly: layout, spacing, sizes, copy, colors and states.
  - Auth: `*-login`, `*-register`, `*-forgot-password`, `*-verify-code`, `*-reset-password`
  - Browse: `*-home` (+ `desktop-home-menu-open`), `mobile-menu`, `*-product-list` (+ `-loading`, `-no-results`, `-empty-category`, `-error`), `mobile-filters`, `*-product-detail` (+ `-size-guide`)
  - `desktop-*` = 1440px layout, `mobile-*` = 390px layout of the same page (one responsive page, not two).

## Hard rules
- Use tokens only: no raw hex, px or font values in components; map any styling system (Tailwind theme, CSS modules, styled-components, etc.) to the tokens.
- Fonts: Bodoni Moda for `display-xl` / `display-lg` only; DM Sans for everything else. Inputs use 16px text.
- Controls are 48px tall (`--control-md`), `--radius-md` (12px) corners. One primary (Urban Black) button per screen; links use `--accent-600`.
- Dark mode works through the tokens; never hard-code light colors.
- Accessibility: visible `<label>` on every input, correct `autocomplete`, `aria-invalid` + `aria-describedby` on errors, `role="alert"` for error banners, 3px `--focus-ring` focus outline, 44px minimum touch targets.
- Copy: sentence case, buttons are verbs, errors explain the fix. Forgot-password never reveals whether an email is registered.
- Product images in mockups are tinted placeholders: render real product photos in the same 4:5 wells. Product names, prices and subcategories in mockups are sample data: use real data from the API.
- Text in [square brackets] in mockups is a placeholder for a fact not decided yet: render it from config/data, never ship the brackets.
- Every page needs its loading (Skeleton), empty (EmptyState) and error (Alert + "Try again") states as shown in the mockups. No toast notifications for errors.
- Reuse existing components before creating new ones. Keep the app's existing framework, routing, state and API code.
