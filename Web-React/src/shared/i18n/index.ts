import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { detectarIdioma, IDIOMA_PADRAO, salvarIdioma, type Idioma } from './idioma'

type Traducoes = Record<string, unknown>

const arquivos = import.meta.glob<Traducoes>(['./locales/*.json', '../../features/*/locales/*.json'], {
  eager: true,
  import: 'default',
})

export function montarRecursos(lista: Record<string, Traducoes>) {
  const recursos: Record<string, Record<string, Traducoes>> = {}
  for (const [caminho, traducoes] of Object.entries(lista)) {
    const match = caminho.match(/(?:features\/([^/]+)\/)?locales\/([^/]+)\.json$/)
    if (!match) continue
    const [, feature, idioma] = match
    recursos[idioma] ??= {}
    recursos[idioma][feature ?? 'common'] = traducoes
  }
  return recursos
}

i18n.on('languageChanged', idioma => {
  document.documentElement.lang = idioma
})

void i18n.use(initReactI18next).init({
  resources: montarRecursos(arquivos),
  lng: detectarIdioma(),
  fallbackLng: IDIOMA_PADRAO,
  defaultNS: 'common',
  interpolation: { escapeValue: false },
  initAsync: false,
})

export function mudarIdioma(idioma: Idioma) {
  salvarIdioma(idioma)
  void i18n.changeLanguage(idioma)
}

export default i18n
