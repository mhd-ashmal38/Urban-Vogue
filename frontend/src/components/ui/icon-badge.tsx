import type { LucideIcon } from "lucide-react"

/** Rounded accent tile holding one icon, e.g. the inbox on Verify code. */
function IconBadge({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-14 place-items-center rounded-2xl bg-accent-100 text-accent-600">
      <Icon aria-hidden="true" strokeWidth={1.75} className="size-7" />
    </span>
  )
}

export { IconBadge }
