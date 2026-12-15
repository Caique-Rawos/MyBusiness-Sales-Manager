import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import Input from './Input'

describe('Input', () => {
  it('should translate an error that is a translation key', () => {
    render(<Input label="E-mail" error="auth:validation.emailInvalid" />)
    expect(screen.getByText('E-mail inválido')).toBeInTheDocument()
  })

  it('should show a plain error message as is', () => {
    render(<Input label="Nome" error="Nome é obrigatório" />)
    expect(screen.getByText('Nome é obrigatório')).toBeInTheDocument()
  })
})
