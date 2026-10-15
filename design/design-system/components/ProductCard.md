# ProductCard
One product in a grid: product list, Home "New this week", related products, wishlist.

- Image well 4:5, `radius-lg`, `surface-100` while the photo loads; on hover the photo scales to 1.02.
- Optional Badge top-left (New, Sale, "Only 2 left"); wishlist heart button top-right (40px, `surface-0`, `aria-label` with the product name).
- Text: category (`caption`, `ink-600`) → name (15px semibold, the link) → price. Sale price shows the old price struck in `ink-600` and the discount in `accent-600`.
- Colour dots (14px) for available colours, max 4 then "+2".
- Grid: `repeat(auto-fill, minmax(240px, 1fr))` with `space-6` gaps on desktop; 2 columns with 12px gaps on mobile.
