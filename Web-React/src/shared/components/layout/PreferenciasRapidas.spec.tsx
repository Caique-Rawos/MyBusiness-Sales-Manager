import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ThemeProvider } from '../../context/ThemeContext'
import i18n from '../../i18n'
import { PreferenciasRapidas } from './PreferenciasRapidas'

function renderPreferencias() {
  return render(
    <ThemeProvider>
      <PreferenciasRapidas />
    </ThemeProvider>,
  )
}

describe('PreferenciasRapidas', () => {
  afterEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('should start in Portuguese and light mode', () => {
    renderPreferencias()

    expect(screen.getByLabelText('Idioma')).toHaveValue('pt-BR')
    expect(screen.getByRole('button', { name: 'Claro' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('should change the language', () => {
    renderPreferencias()

    fireEvent.change(screen.getByLabelText('Idioma'), { target: { value: 'en' } })

    expect(i18n.language).toBe('en')
    expect(screen.getByLabelText('Language')).toHaveValue('en')
  })

  it('should change the theme', () => {
    renderPreferencias()

    fireEvent.click(screen.getByRole('button', { name: 'Escuro' }))

    expect(document.documentElement).toHaveClass('dark')
    expect(screen.getByRole('button', { name: 'Escuro' })).toHaveAttribute('aria-pressed', 'true')
  })
})
