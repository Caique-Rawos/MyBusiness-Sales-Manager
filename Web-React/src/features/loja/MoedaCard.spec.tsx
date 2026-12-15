import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MoedaCard } from './MoedaCard'

describe('MoedaCard', () => {
  it('should start with the current currency and keep save disabled until it changes', () => {
    render(<MoedaCard moeda="BRL" isPending={false} onSalvar={vi.fn()} />)

    expect(screen.getByLabelText('Moeda da loja')).toHaveValue('BRL')
    expect(screen.getByRole('button', { name: 'Salvar moeda' })).toBeDisabled()
  })

  it('should save the chosen currency', () => {
    const onSalvar = vi.fn()
    render(<MoedaCard moeda="BRL" isPending={false} onSalvar={onSalvar} />)

    fireEvent.change(screen.getByLabelText('Moeda da loja'), { target: { value: 'EUR' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar moeda' }))

    expect(onSalvar).toHaveBeenCalledWith('EUR')
  })

  it('should warn that amounts are not converted', () => {
    render(<MoedaCard moeda="USD" isPending={false} onSalvar={vi.fn()} />)

    expect(screen.getByText(/não são convertidos/)).toBeInTheDocument()
    expect(screen.getByTitle('Exclusivo do dono da loja')).toBeInTheDocument()
  })
})
