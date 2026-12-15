import { useId } from 'react'
import { Languages, Monitor, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../context/theme-context'
import { mudarIdioma } from '../../i18n'
import { IDIOMA_PADRAO, IDIOMAS, isIdioma, NOMES_IDIOMA } from '../../i18n/idioma'
import { cn } from '../../lib/utils'

const TEMAS = [
  { value: 'claro', labelKey: 'preferences.light', icon: Sun },
  { value: 'escuro', labelKey: 'preferences.dark', icon: Moon },
  { value: 'sistema', labelKey: 'preferences.system', icon: Monitor },
] as const

export function PreferenciasRapidas() {
  const { t, i18n } = useTranslation()
  const { tema, setTema } = useTheme()
  const selectId = useId()
  const idioma = isIdioma(i18n.language) ? i18n.language : IDIOMA_PADRAO

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2 py-1">
        <Languages size={16} className="text-fg-muted" aria-hidden="true" />
        <label htmlFor={selectId} className="sr-only">
          {t('preferences.language')}
        </label>
        <select
          id={selectId}
          value={idioma}
          onChange={event => isIdioma(event.target.value) && mudarIdioma(event.target.value)}
          className="bg-transparent text-sm text-fg-soft focus:outline-none"
        >
          {IDIOMAS.map(opcao => (
            <option key={opcao} value={opcao} lang={opcao} className="bg-surface text-fg">
              {NOMES_IDIOMA[opcao]}
            </option>
          ))}
        </select>
      </div>
      <div role="group" aria-label={t('preferences.theme')} className="flex rounded-lg border border-line bg-surface p-0.5">
        {TEMAS.map(({ value, labelKey, icon: Icon }) => (
          <button
            key={value}
            type="button"
            title={t(labelKey)}
            aria-label={t(labelKey)}
            aria-pressed={tema === value}
            onClick={() => setTema(value)}
            className={cn(
              'rounded-md p-1.5 transition-colors',
              tema === value ? 'bg-blue-600 text-white' : 'text-fg-muted hover:bg-surface-muted hover:text-fg',
            )}
          >
            <Icon size={16} />
          </button>
        ))}
      </div>
    </div>
  )
}
