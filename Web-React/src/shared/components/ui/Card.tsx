import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string
  titleIcon?: ReactNode
}

export function Card({ className, title, titleIcon, children, ...props }: CardProps) {
  return (
    <div className={cn('rounded-xl border border-gray-200 bg-white shadow-sm', className)} {...props}>
      {title && (
        <div className="border-b border-gray-100 px-6 py-4">
          <h2 className="flex items-center gap-1.5 text-base font-semibold text-gray-900">
            {title}
            {titleIcon}
          </h2>
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  )
}
