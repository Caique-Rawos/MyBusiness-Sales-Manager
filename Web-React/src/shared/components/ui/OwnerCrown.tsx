import { Crown } from 'lucide-react'

interface OwnerCrownProps {
  title?: string
}

export function OwnerCrown({ title = 'Exclusivo do dono da loja' }: OwnerCrownProps) {
  return (
    <span title={title} aria-hidden="true" className="inline-flex shrink-0">
      <Crown size={14} className="text-amber-500" />
    </span>
  )
}
