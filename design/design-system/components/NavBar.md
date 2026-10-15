# NavBar
The site header on every shopper page.

- Desktop: wordmark (display family, uppercase, 0.14em tracking) → Topwear / Bottomwear / Footwear with a chevron → pill search field on `surface-100` → Account, Wishlist, Bag icon buttons (44px). The current category gets a 2px `ink-900` underline (`aria-current`).
- Hovering or focusing a category opens a full-width mega menu: subcategory links ("All topwear" first) plus two editorial tiles. Subcategory links go to the product list with that subcategory pre-filtered and shown as a removable Chip.
- Bag count uses `accent-500` (`mk-count`); hide it at zero. Icon buttons need `aria-label`s that include the count ("Bag, 2 items").
- Above the bar, a `brand-600` promo strip carries one line ("Free shipping on orders over $50").
- Mobile: 60px sticky bar — menu + search left, wordmark centre, wishlist + bag right. Menu opens a full-screen sheet with search, accordion categories, account links and Log in / Create account.
