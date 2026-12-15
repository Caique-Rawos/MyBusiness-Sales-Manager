import { Monitor, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '../../shared/components/ui/Card'
import { cn } from '../../shared/lib/utils'
import type { Tema } from '../../shared/lib/theme'

const OPCOES = [
  { value: 'claro', labelKey: 'appearance.light', icon: Sun },
  { value: 'escuro', labelKey: 'appearance.dark', icon: Moon },
  { value: 'sistema', labelKey: 'appearance.system', icon: Monitor },
] as const

interface AparenciaCardProps {
  tema: Tema
  onChange: (tema: Tema) => void
}

export function AparenciaCard({ tema, onChange }: AparenciaCardProps) {
  const { t } = useTranslation('conta')
  return (
    <Card title={t('appearance.title')}>
      <div className="space-y-3">
        <p className="text-sm text-fg-muted">{t('appearance.description')}</p>
        <div className="inline-flex rounded-lg border border-line p-1">
          {OPCOES.map(({ value, labelKey, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={tema === value}
              onClick={() => onChange(value)}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                tema === value ? 'bg-blue-600 text-white' : 'text-fg-secondary hover:bg-surface-muted',
              )}
            >
              <Icon size={16} />
              {t(labelKey)}
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}
