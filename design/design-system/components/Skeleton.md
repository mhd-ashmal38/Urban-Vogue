# Skeleton
Placeholder shapes while content loads.

- Match the real layout's shapes and sizes (a product card skeleton = image well + three text bars) so nothing jumps when data arrives.
- `surface-100` fill with a slow 1.4s pulse; respect `prefers-reduced-motion` by turning the pulse off.
- Show at most one row more than fits on screen. After 10 seconds without data, switch to the error Alert.
