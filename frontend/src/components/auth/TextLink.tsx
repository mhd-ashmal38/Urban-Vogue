import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '@/lib/utils'

/** Accent link used for secondary paths ("Create account", "Back to log in"). */
export default function TextLink({ className, ...props }: LinkProps) {
  return (
    <Link
      className={cn('font-semibold text-accent-600 no-underline hover:underline', className)}
      {...props}
    />
  )
}
