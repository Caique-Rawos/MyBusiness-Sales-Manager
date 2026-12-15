import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { aplicarTema, lerTema, resolverTema, salvarTema, sistemaPrefereEscuro, type Tema } from '../lib/theme'
import { ThemeContext, type ThemeContextValue } from './theme-context'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTemaState] = useState<Tema>(lerTema)
  const [prefereEscuro, setPrefereEscuro] = useState(sistemaPrefereEscuro)
  const temaAtivo = resolverTema(tema, prefereEscuro)

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!media) return
    const onChange = (event: MediaQueryListEvent) => setPrefereEscuro(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    aplicarTema(temaAtivo)
  }, [temaAtivo])

  function setTema(novoTema: Tema) {
    salvarTema(novoTema)
    setTemaState(novoTema)
  }

  const value: ThemeContextValue = { tema, temaAtivo, setTema }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
