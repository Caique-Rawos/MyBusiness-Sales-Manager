import type { HTMLAttributes, ThHTMLAttributes, TdHTMLAttributes } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/utils'

export function Table({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-line">
      <table className={cn('min-w-full text-sm text-left text-fg-soft', className)} {...props} />
    </div>
  )
}

export function Thead({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn('bg-surface-subtle text-xs text-fg-muted uppercase tracking-wider border-b border-line', className)}
      {...props}
    />
  )
}

export function Tbody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('divide-y divide-line-subtle bg-surface', className)} {...props} />
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th className={cn('px-4 py-3 font-medium', className)} {...props} />
}

export function Td({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('px-4 py-3', className)} {...props} />
}

export function EmptyRow({ cols, message }: { cols: number; message?: string }) {
  const { t } = useTranslation()
  return (
    <tr>
      <td colSpan={cols} className="px-4 py-8 text-center text-fg-faint">
        {message ?? t('table.empty')}
      </td>
    </tr>
  )
}
