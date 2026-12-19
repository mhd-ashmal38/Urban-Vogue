import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '@/lib/utils'

/** Accent link for secondary paths, e.g. "Create account". */
function TextLink({ className, ...props }: LinkProps) {
  return (
    <Link
      className={cn('font-semibold text-accent-600 no-underline hover:underline', className)}
      {...props}
    />
  )
}

export { TextLink }
