import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, render, renderHook, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ThemeProvider } from './ThemeContext'
import { useTheme } from './theme-context'
import { TEMA_STORAGE_KEY } from '../lib/theme'

function wrapper({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>
}

function mockSistemaEscuro(matches: boolean) {
  const listeners: ((event: MediaQueryListEvent) => void)[] = []
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      matches,
      addEventListener: (_: string, fn: (event: MediaQueryListEvent) => void) => listeners.push(fn),
      removeEventListener: vi.fn(),
    }),
  )
  return (novo: boolean) => listeners.forEach(fn => fn({ matches: novo } as MediaQueryListEvent))
}

describe('ThemeProvider', () => {
  afterEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
    vi.unstubAllGlobals()
  })

  it('should start in light mode by default, even when the system prefers dark', () => {
    mockSistemaEscuro(true)
    const { result } = renderHook(() => useTheme(), { wrapper })

    expect(result.current.tema).toBe('claro')
    expect(result.current.temaAtivo).toBe('claro')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('should follow the system preference when sistema is chosen', () => {
    localStorage.setItem(TEMA_STORAGE_KEY, 'sistema')
    const mudarSistema = mockSistemaEscuro(false)
    const { result } = renderHook(() => useTheme(), { wrapper })
    expect(result.current.temaAtivo).toBe('claro')

    act(() => mudarSistema(true))

    expect(result.current.temaAtivo).toBe('escuro')
  })

  it('should start from the saved theme', () => {
    localStorage.setItem(TEMA_STORAGE_KEY, 'escuro')
    const { result } = renderHook(() => useTheme(), { wrapper })

    expect(result.current.tema).toBe('escuro')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('should save and apply the theme set by the user', () => {
    const { result } = renderHook(() => useTheme(), { wrapper })

    act(() => result.current.setTema('escuro'))

    expect(localStorage.getItem(TEMA_STORAGE_KEY)).toBe('escuro')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('should render its children', () => {
    render(<ThemeProvider><p>Conteúdo</p></ThemeProvider>)
    expect(screen.getByText('Conteúdo')).toBeInTheDocument()
  })
})

describe('useTheme', () => {
  it('should throw outside ThemeProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useTheme())).toThrow('useTheme deve ser usado dentro de ThemeProvider')
  })
})
