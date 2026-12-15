import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { IdiomaCard } from './IdiomaCard'

describe('IdiomaCard', () => {
  it('should mark the current language as pressed', () => {
    render(<IdiomaCard idioma="pt-BR" onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Português' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('should call onChange with the chosen language', () => {
    const onChange = vi.fn()
    render(<IdiomaCard idioma="pt-BR" onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Español' }))

    expect(onChange).toHaveBeenCalledWith('es')
  })
})
