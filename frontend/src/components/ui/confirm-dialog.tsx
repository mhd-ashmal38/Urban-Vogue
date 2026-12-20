import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Button } from './button'

interface ConfirmDialogProps {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
  /** Red confirm button for actions that can't be undone. */
  destructive?: boolean
  busy?: boolean
  /** Shown under the text, e.g. an error Alert. */
  footer?: ReactNode
}

/**
 * Modal question with two answers. Uses the native <dialog> for focus trapping
 * and Escape; focus starts on the safe (cancel) answer.
 */
function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  destructive,
  busy,
  footer,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const textId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      cancelRef.current?.focus()
    } else if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onCancel()
      }}
      className="m-auto box-border w-[calc(100%-32px)] max-w-[480px] rounded-[20px] border-0 bg-surface-0 p-7 text-ink-900 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.4)] backdrop:bg-[rgba(12,12,11,0.55)] max-md:p-6"
    >
      <div className="flex flex-col gap-4">
        <h2 id={titleId} className="m-0 font-display text-[28px] leading-[1.1] font-semibold">
          {title}
        </h2>
        <div id={textId} className="m-0 text-[15px] leading-[22px] text-ink-600">
          {children}
        </div>
        {footer}
        <div className="flex justify-end gap-3 max-md:flex-col-reverse">
          <Button ref={cancelRef} variant="outline" size="control" className="px-6" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button
            size="control"
            className={cn('px-6', destructive && 'bg-error-600 text-surface-0 hover:bg-error-600/90')}
            onClick={onConfirm}
            aria-busy={busy || undefined}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}

export { ConfirmDialog }
export type { ConfirmDialogProps }
