import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * Custom font sizes from index.css. Without this, tailwind-merge reads
 * `text-lead` as a colour and drops a real colour such as `text-ink-600`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "overline",
            "button",
            "label-action",
            "lead",
            "otp",
            "auth-title",
            "auth-title-mobile",
            "auth-title-mobile-lg",
            "wordmark",
            "wordmark-mobile",
            "statement",
            "statement-mobile",
          ],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
