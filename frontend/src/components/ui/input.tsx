import * as React from "react"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

const inputVariants = cva(
  "flex w-full min-w-[48px] rounded-md border border-border-control bg-surface-0 px-3 py-1 text-base text-ink-900 transition-[border-color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium hover:border-ink-600 focus:border-brand-600 focus:shadow-[0_0_0_3px_var(--brand-200)] focus-visible:outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 aria-invalid:border-error-600 aria-invalid:focus:shadow-[0_0_0_3px_var(--error-100)] md:text-sm",
  {
    variants: {
      size: {
        default: "h-10 py-2 px-3",
        sm: "h-8 py-1.5 px-2",
        md: "h-9 py-1.5 px-2.5",
        /** Design-system control: 48px with 16px text so mobile browsers never zoom */
        control: "h-control-md px-3.5 md:text-base",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants>

function Input({ className, type, size, ...props }: InputProps) {
  if (type === "search") {
    return (
      <div className="relative flex w-full items-center rounded-full border-2 border-border-control bg-surface-0 px-6 py-3 focus-within:border-brand-600">
        <Search aria-hidden="true" className="absolute left-3 size-5 text-ink-500" />
        <input
          type="search"
          className={cn(
            "w-full border-none bg-transparent pl-8 text-base outline-none",
            className
          )}
          placeholder="Search..."
          {...props}
        />
      </div>
    )
  }

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  )
}

export { Input }
