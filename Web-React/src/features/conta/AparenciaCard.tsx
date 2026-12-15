import { Monitor, Moon, Sun } from 'lucide-react'
import { Card } from '../../shared/components/ui/Card'
import { cn } from '../../shared/lib/utils'
import type { Tema } from '../../shared/lib/theme'

const OPCOES = [
  { value: 'claro', label: 'Claro', icon: Sun },
  { value: 'escuro', label: 'Escuro', icon: Moon },
  { value: 'sistema', label: 'Sistema', icon: Monitor },
] as const

interface AparenciaCardProps {
  tema: Tema
  onChange: (tema: Tema) => void
}

export function AparenciaCard({ tema, onChange }: AparenciaCardProps) {
  return (
    <Card title="Aparência">
      <div className="space-y-3">
        <p className="text-sm text-fg-muted">
          Em &quot;Sistema&quot;, o tema acompanha a configuração do seu computador ou celular.
        </p>
        <div className="inline-flex rounded-lg border border-line p-1">
          {OPCOES.map(({ value, label, icon: Icon }) => (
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
              {label}
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}
