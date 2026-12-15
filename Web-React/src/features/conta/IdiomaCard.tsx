import { useTranslation } from 'react-i18next'
import { Card } from '../../shared/components/ui/Card'
import { cn } from '../../shared/lib/utils'
import { IDIOMAS, NOMES_IDIOMA, type Idioma } from '../../shared/i18n/idioma'

const OPCOES = IDIOMAS.map(value => ({ value, label: NOMES_IDIOMA[value] }))

interface IdiomaCardProps {
  idioma: Idioma
  onChange: (idioma: Idioma) => void
}

export function IdiomaCard({ idioma, onChange }: IdiomaCardProps) {
  const { t } = useTranslation('conta')
  return (
    <Card title={t('language.title')}>
      <div className="space-y-3">
        <p className="text-sm text-fg-muted">{t('language.description')}</p>
        <div className="inline-flex rounded-lg border border-line p-1">
          {OPCOES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              lang={value}
              aria-pressed={idioma === value}
              onClick={() => onChange(value)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                idioma === value ? 'bg-blue-600 text-white' : 'text-fg-secondary hover:bg-surface-muted',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}
