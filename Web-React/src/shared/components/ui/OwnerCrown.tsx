import { Crown } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface OwnerCrownProps {
  title?: string
}

export function OwnerCrown({ title }: OwnerCrownProps) {
  const { t } = useTranslation()
  return (
    <span title={title ?? t('ownerOnly')} aria-hidden="true" className="inline-flex shrink-0">
      <Crown size={14} className="text-amber-500" />
    </span>
  )
}
