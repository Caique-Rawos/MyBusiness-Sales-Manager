import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ChaveApiCard } from './ChaveApiCard'

const props = {
  chaveApi: null,
  chaveGerada: undefined,
  isError: false,
  isPending: false,
  onGerar: vi.fn(),
  onCopiar: vi.fn(),
}

describe('ChaveApiCard', () => {
  it('should disable the button while the current key is unknown', () => {
    render(<ChaveApiCard {...props} chaveApi={undefined} />)
    expect(screen.getByRole('button', { name: 'Gerar chave' })).toBeDisabled()
  })

  it('should show the active key and call onGerar', () => {
    const onGerar = vi.fn()
    render(
      <ChaveApiCard
        {...props}
        chaveApi={{ prefixo: 'mbk_12345678', criadoEm: '2026-12-10T12:00:00.000Z' }}
        onGerar={onGerar}
      />,
    )
    expect(screen.getByText('mbk_12345678…')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Gerar nova chave' }))
    expect(onGerar).toHaveBeenCalledTimes(1)
  })

  it('should show the generated key, select it on focus and call onCopiar', () => {
    const onCopiar = vi.fn()
    render(<ChaveApiCard {...props} chaveGerada="mbk_segredo" onCopiar={onCopiar} />)
    const campo = screen.getByLabelText<HTMLInputElement>('Nova chave')
    fireEvent.focus(campo)
    expect(campo.selectionEnd).toBe('mbk_segredo'.length)
    fireEvent.click(screen.getByRole('button', { name: 'Copiar' }))
    expect(onCopiar).toHaveBeenCalledTimes(1)
  })

  it('should show "Gerando..." when pending', () => {
    render(<ChaveApiCard {...props} isPending />)
    expect(screen.getByRole('button', { name: 'Gerando...' })).toBeDisabled()
  })
})
