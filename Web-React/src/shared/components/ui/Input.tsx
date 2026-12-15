import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const { t } = useTranslation()
    const generatedId = useId()
    const inputId = id ?? generatedId
    return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-fg-soft">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={cn(
          'w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder-fg-faint transition-colors',
          'focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
          'disabled:bg-surface-subtle disabled:text-fg-muted read-only:bg-surface-subtle',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          className,
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-600">{t(error, { defaultValue: error })}</span>}
    </div>
    )
  },
)

Input.displayName = 'Input'
export default Input
