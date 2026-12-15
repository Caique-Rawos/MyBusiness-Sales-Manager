import { LogIn, LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../shared/lib/utils'
import type { DiaPonto, Marcacao } from './types'

const TIPO_CONFIG: Record<Marcacao['tipo'], { labelKey: string; icon: React.ElementType; className: string }> = {
  entrada: { labelKey: 'clockIn', icon: LogIn, className: 'text-green-700 dark:text-green-400' },
  saida: { labelKey: 'clockOut', icon: LogOut, className: 'text-blue-600 dark:text-blue-400' },
}

function formatDiaMes(data: Date, idioma: string) {
  const dia = String(data.getDate()).padStart(2, '0')
  const mes = data.toLocaleDateString(idioma, { month: 'short' }).replace('.', '')
  return `${dia}/${mes}`
}

interface PontoCalendarioProps {
  dias: DiaPonto[]
}

export function PontoCalendario({ dias }: PontoCalendarioProps) {
  const { t, i18n } = useTranslation('controle-ponto')
  return (
    <div className="relative overflow-x-auto contain-inline-size">
      <div className="grid min-h-96 min-w-[760px] grid-cols-7 divide-x divide-line rounded-lg border border-line">
        {dias.map(({ data, marcacoes }) => {
          const diaMes = formatDiaMes(data, i18n.language)
          return (
            <section key={data.getTime()} aria-label={diaMes} className="px-3 py-5 text-center">
              <p className="font-bold text-fg">{diaMes}</p>
              <p className="text-sm text-fg-muted first-letter:uppercase">
                {data.toLocaleDateString(i18n.language, { weekday: 'long' })}
              </p>
              <ul className="mt-3 space-y-2.5">
                {marcacoes.map(({ tipo, horario }, i) => {
                  const { labelKey, icon: Icon, className } = TIPO_CONFIG[tipo]
                  const label = t(labelKey)
                  return (
                    <li
                      key={i}
                      title={label}
                      className={cn('flex items-center justify-center gap-2 text-sm', className)}
                    >
                      <Icon size={16} aria-hidden="true" />
                      <span className="sr-only">{label}</span>
                      <span>{horario.toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' })}</span>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
