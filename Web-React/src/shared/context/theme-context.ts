import { createContext, useContext } from 'react'
import type { Tema, TemaAtivo } from '../lib/theme'

export interface ThemeContextValue {
  tema: Tema
  temaAtivo: TemaAtivo
  setTema: (tema: Tema) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme deve ser usado dentro de ThemeProvider')
  }
  return ctx
}
