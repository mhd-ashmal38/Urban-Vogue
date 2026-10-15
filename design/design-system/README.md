# Urban Vogue

Urban Vogue is the design system for a fashion e-commerce store: city-sharp, editorial and confident, with the clothes as the hero. Gallery-white surfaces, **Urban Black** for every main action, one signature **Vogue Oxblood** accent, a high-contrast Bodoni serif for headlines and a clean geometric sans for everything you read and tap.

> Wear the city. — the brand line, used on the auth side panel, hero banners and empty states.

## Content fundamentals

- **Voice:** a stylist friend, not a bank. Short, sure, warm. Sentence case everywhere, including buttons.
- **Buttons are verbs:** "Log in", "Create account", "Send reset link", "Update password". Never "Submit" or "OK".
- **Errors explain the fix:** "Enter a valid email, like name@example.com", not "Invalid input".
- **No blame, no exclamation marks** in errors. One is allowed in success ("You're in!").
- **Security copy is honest:** "If an account exists for that email, we'll send a link" — never confirm which emails are registered.

## Visual foundations

**Colour.** `surface-50` is the page, `surface-0` the card or form. Text is `ink-900`, secondary `ink-600`, placeholders `ink-500`. `brand-600` (Urban Black, ivory in dark mode) is the single primary action on a screen. `accent-500` / `accent-600` (Vogue Oxblood) is the signature: links, sale and new-in badges, editorial blocks, the cart count — used sparingly so it stays special. Status colours (`success-600`, `error-600`, `warning-600`) appear as icon and text colour on their `-100` tints; `error-600` is deliberately brighter than oxblood so the two are told apart by lightness. Every text pair meets 4.5:1 in light and dark; `border-control` and `focus-ring` meet 3:1.

**Type.** Bodoni Moda (display family) for `display-xl` and `display-lg` only — page titles, campaign headlines. DM Sans (sans family) for everything else. Form text is `body-lg` (16px) so mobile browsers never zoom. `overline` eyebrows in uppercase add the magazine feel.

**Space & shape.** A 4px base: `space-4` between fields, `space-6` between groups, `space-8` from title block to form. Controls are `control-md` (48px) with `radius-md`; cards and panels `radius-lg`; pills and counts `radius-full`. Depth is quiet — `shadow-md` for cards, `shadow-lg` for drawers and modals — and hairlines (`border-200`) do most of the separating.

**Dark mode.** Every colour token has a dark value. Urban Black inverts to ivory, so primary buttons stay the strongest element on the page.

## Iconography

Outline icons on a 24px grid, 1.75px stroke, rounded caps and joins, drawn in `currentColor` (`ink-500` inside inputs, `ink-900` in navigation). 18px inside inputs and buttons. No filled or duotone icons, no emoji in UI.

## Logo

No logo file yet: the wordmark is "URBAN VOGUE" set in Bodoni Moda 600, uppercase, letter-spacing 0.12em, in `ink-900`. Replace with the real mark when it exists.

## Authentication pattern

All four auth screens share one layout. Desktop: a split screen with an editorial panel on the left (`accent-500` oxblood ground, Bodoni statement in `on-brand`, a campaign photo slot) and a 400px form column on the right on `surface-0`. Mobile: the form alone with `space-6` padding and the wordmark on top. Each screen runs: wordmark → `overline` eyebrow → `display-lg` title → `body-md` lead in `ink-600` → `Alert` (when needed) → fields → one block primary `Button` → a secondary path with an accent link.

- **Log in:** email, password (with "Forgot?" link), "Keep me signed in", Log in, "or" divider, social buttons, "New to Urban Vogue? Create account".
- **Register:** full name, email, password with `PasswordStrength`, terms `Checkbox`, Create account, "Already have an account? Log in".
- **Forgot password:** email, Send reset link; then a check-your-inbox state with a success `Alert` and an `OTPInput`.
- **Reset password:** new password with strength meter, confirm password, Update password; success returns to Log in.

## Accessibility

Visible labels on every field; `autocomplete` attributes set; errors announced with `role="alert"`; focus always visible as the 3px `focus-ring`; touch targets at least 44px.

## Browse pattern (Home, Product list, Product detail)

- **Every shopper page:** `brand-600` promo strip → NavBar → content → footer (Shop, Help, Account columns; Privacy, Terms, Help links).
- **Home:** split hero (Bodoni headline + one primary button, oxblood campaign block) → three category tiles → "New this week" ProductCards → four reassurance tiles (free shipping over $50, secure checkout, easy returns, made to last) → oxblood members band.
- **Product list:** Breadcrumbs → `display-lg` title → 280px filter sidebar (Category, Price, Size, Colour, Availability; mobile: bottom sheet behind a "Filters" button with a count) → result count, removable Chips and Sort → ProductCard grid → "Load more" with progress. States: Skeleton grid while loading, EmptyState for no results or an empty category, error Alert with "Try again".
- **Product detail:** Breadcrumbs → gallery (thumbnails + 4:5 main) beside the buy box: category, `display-lg` name, price, VariantPicker, QuantityStepper + "Add to bag" (primary) + wishlist, shipping and returns tiles, Accordion (Description, Size & fit, Delivery & returns) → "You may also like". On mobile the buy row (selection, price, Add to bag) is sticky at the bottom.
