export const IDIOMAS = ['pt-BR', 'en', 'es'] as const
export type Idioma = (typeof IDIOMAS)[number]

export const NOMES_IDIOMA: Record<Idioma, string> = {
  'pt-BR': 'Português',
  en: 'English',
  es: 'Español',
}

export const IDIOMA_PADRAO: Idioma = 'pt-BR'
export const IDIOMA_STORAGE_KEY = 'idioma'

export function isIdioma(valor: unknown): valor is Idioma {
  return IDIOMAS.includes(valor as Idioma)
}

export function lerIdioma(): Idioma | null {
  try {
    const salvo = localStorage.getItem(IDIOMA_STORAGE_KEY)
    return isIdioma(salvo) ? salvo : null
  } catch {
    return null
  }
}

export function salvarIdioma(idioma: Idioma): void {
  try {
    localStorage.setItem(IDIOMA_STORAGE_KEY, idioma)
  } catch {
    return
  }
}

export function detectarIdioma(): Idioma {
  return lerIdioma() ?? IDIOMA_PADRAO
}
