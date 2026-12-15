import { useEffect, useId, useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DayPicker } from 'react-day-picker'
import { enUS, es, ptBR } from 'react-day-picker/locale'
import { format, isValid, parse } from 'date-fns'
import 'react-day-picker/style.css'
import { IDIOMA_PADRAO, isIdioma, type Idioma } from '../../i18n/idioma'
import { cn } from '../../lib/utils'

const FORMATO_ISO = 'yyyy-MM-dd'

const FORMATO_EXIBICAO: Record<Idioma, string> = {
  'pt-BR': 'dd/MM/yyyy',
  en: 'MM/dd/yyyy',
  es: 'dd/MM/yyyy',
}

const LOCALE_CALENDARIO = { 'pt-BR': ptBR, en: enUS, es }

function paraData(iso: string): Date | undefined {
  if (!iso) return undefined
  const data = parse(iso, FORMATO_ISO, new Date())
  return isValid(data) ? data : undefined
}

function aplicarMascara(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8)
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4)].filter(Boolean).join('/')
}

interface DateInputProps {
  label?: string
  error?: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  name?: string
  id?: string
}

export function DateInput({ label, error, value, onChange, onBlur, name, id }: DateInputProps) {
  const { t, i18n } = useTranslation()
  const idioma = isIdioma(i18n.language) ? i18n.language : IDIOMA_PADRAO
  const padrao = FORMATO_EXIBICAO[idioma]
  const generatedId = useId()
  const inputId = id ?? generatedId
  const containerRef = useRef<HTMLDivElement>(null)
  const [aberto, setAberto] = useState(false)

  const formatar = (iso: string) => {
    const data = paraData(iso)
    return data ? format(data, padrao) : ''
  }

  const [texto, setTexto] = useState(() => formatar(value))
  const [origem, setOrigem] = useState({ value, padrao })
  if (origem.value !== value || origem.padrao !== padrao) {
    setOrigem({ value, padrao })
    setTexto(formatar(value))
  }

  useEffect(() => {
    if (!aberto) return
    function fecharFora(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setAberto(false)
    }
    function fecharEsc(event: KeyboardEvent) {
      if (event.key === 'Escape') setAberto(false)
    }
    document.addEventListener('mousedown', fecharFora)
    document.addEventListener('keydown', fecharEsc)
    return () => {
      document.removeEventListener('mousedown', fecharFora)
      document.removeEventListener('keydown', fecharEsc)
    }
  }, [aberto])

  function handleTexto(novo: string) {
    const mascarado = aplicarMascara(novo)
    setTexto(mascarado)
    if (!mascarado) {
      onChange('')
      return
    }
    if (mascarado.length === padrao.length) {
      const data = parse(mascarado, padrao, new Date())
      if (isValid(data)) onChange(format(data, FORMATO_ISO))
    }
  }

  function handleBlur() {
    setTexto(formatar(value))
    onBlur?.()
  }

  const selecionada = paraData(value)

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-fg-soft">
          {label}
        </label>
      )}
      <div ref={containerRef} className="relative">
        <input
          id={inputId}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={t('datePicker.placeholder')}
          value={texto}
          onChange={event => handleTexto(event.target.value)}
          onBlur={handleBlur}
          className={cn(
            'w-full rounded-lg border border-line-strong bg-surface py-2 pl-3 pr-10 text-sm text-fg placeholder-fg-faint transition-colors',
            'focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          )}
        />
        <button
          type="button"
          aria-label={t('datePicker.open')}
          aria-expanded={aberto}
          onClick={() => setAberto(v => !v)}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-fg-muted hover:text-fg"
        >
          <CalendarDays size={16} />
        </button>
        {aberto && (
          <div className="absolute left-0 top-full z-30 mt-1 rounded-lg border border-line bg-surface p-2 text-fg shadow-lg">
            <DayPicker
              mode="single"
              selected={selecionada}
              defaultMonth={selecionada}
              locale={LOCALE_CALENDARIO[idioma]}
              autoFocus
              onSelect={data => {
                if (data) onChange(format(data, FORMATO_ISO))
                setAberto(false)
              }}
            />
          </div>
        )}
      </div>
      {error && <span className="text-xs text-red-600">{t(error, { defaultValue: error })}</span>}
    </div>
  )
}
