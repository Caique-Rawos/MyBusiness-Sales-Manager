import { LogIn, LogOut } from 'lucide-react'
import { cn } from '../../shared/lib/utils'
import type { DiaPonto, Marcacao } from './types'

const TIPO_CONFIG: Record<Marcacao['tipo'], { label: string; icon: React.ElementType; className: string }> = {
  entrada: { label: 'Entrada', icon: LogIn, className: 'text-green-700 dark:text-green-400' },
  saida: { label: 'Saída', icon: LogOut, className: 'text-blue-600 dark:text-blue-400' },
}

function formatDiaMes(data: Date) {
  const dia = String(data.getDate()).padStart(2, '0')
  const mes = data.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
  return `${dia}/${mes}`
}

interface PontoCalendarioProps {
  dias: DiaPonto[]
}

export function PontoCalendario({ dias }: PontoCalendarioProps) {
  return (
    <div className="relative overflow-x-auto contain-inline-size">
      <div className="grid min-h-96 min-w-[760px] grid-cols-7 divide-x divide-line rounded-lg border border-line">
        {dias.map(({ data, marcacoes }) => {
          const diaMes = formatDiaMes(data)
          return (
            <section key={data.getTime()} aria-label={diaMes} className="px-3 py-5 text-center">
              <p className="font-bold text-fg">{diaMes}</p>
              <p className="text-sm text-fg-muted first-letter:uppercase">
                {data.toLocaleDateString('pt-BR', { weekday: 'long' })}
              </p>
              <ul className="mt-3 space-y-2.5">
                {marcacoes.map(({ tipo, horario }, i) => {
                  const { label, icon: Icon, className } = TIPO_CONFIG[tipo]
                  return (
                    <li
                      key={i}
                      title={label}
                      className={cn('flex items-center justify-center gap-2 text-sm', className)}
                    >
                      <Icon size={16} aria-hidden="true" />
                      <span className="sr-only">{label}</span>
                      <span>{horario.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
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
