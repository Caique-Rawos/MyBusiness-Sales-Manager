import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AparenciaCard } from './AparenciaCard'

describe('AparenciaCard', () => {
  it('should mark the current theme as pressed', () => {
    render(<AparenciaCard tema="sistema" onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Sistema' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Escuro' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('should call onChange with the chosen theme', () => {
    const onChange = vi.fn()
    render(<AparenciaCard tema="claro" onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Escuro' }))

    expect(onChange).toHaveBeenCalledWith('escuro')
  })
})
