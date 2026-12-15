export type Tema = 'claro' | 'escuro' | 'sistema'
export type TemaAtivo = 'claro' | 'escuro'

export const TEMA_STORAGE_KEY = 'tema'

const TEMAS: Tema[] = ['claro', 'escuro', 'sistema']

export const TEMA_PADRAO: Tema = 'claro'

export function lerTema(): Tema {
  try {
    const salvo = localStorage.getItem(TEMA_STORAGE_KEY)
    return TEMAS.includes(salvo as Tema) ? (salvo as Tema) : TEMA_PADRAO
  } catch {
    return TEMA_PADRAO
  }
}

export function salvarTema(tema: Tema): void {
  try {
    localStorage.setItem(TEMA_STORAGE_KEY, tema)
  } catch {
    return
  }
}

export function sistemaPrefereEscuro(): boolean {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

export function resolverTema(tema: Tema, prefereEscuro: boolean): TemaAtivo {
  if (tema === 'sistema') return prefereEscuro ? 'escuro' : 'claro'
  return tema
}

export function aplicarTema(temaAtivo: TemaAtivo): void {
  document.documentElement.classList.toggle('dark', temaAtivo === 'escuro')
}
