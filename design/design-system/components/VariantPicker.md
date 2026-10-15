# VariantPicker
Colour and size selection on product detail (and the filter panel).

- Colour: 40px swatches, selected gets a 2px gap + 2px `ink-900` ring; the label reads "Colour: Bone". Changing colour swaps the gallery to that colour's images.
- Size: XS–XXL buttons, 48px tall, 6 across on desktop, 3 on mobile. Selected = `brand-600`. Out of stock = disabled, `ink-500`, struck through — still visible so shoppers know the size exists.
- Under the sizes: "Only N left in L" in `accent-600` when stock ≤ 2, otherwise "In stock — ships in 1–2 business days" in `success-600`.
- "Size guide" link (accent) opens a dialog with a cm/in toggle and the size table.
