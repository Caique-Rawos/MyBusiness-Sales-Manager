import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { RedefinirSenhaForm } from './RedefinirSenhaForm'

describe('RedefinirSenhaForm', () => {
  it('should submit the new password', async () => {
    const onSubmit = vi.fn()
    render(<RedefinirSenhaForm onSubmit={onSubmit} onCancel={vi.fn()} isPending={false} />)

    fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: 'nova123' } })
    fireEvent.change(screen.getByLabelText('Confirmar nova senha'), { target: { value: 'nova123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Redefinir senha' }))

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ novaSenha: 'nova123', confirmacao: 'nova123' }, expect.anything()),
    )
  })

  it('should call onCancel', () => {
    const onCancel = vi.fn()
    render(<RedefinirSenhaForm onSubmit={vi.fn()} onCancel={onCancel} isPending={false} />)
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('should disable both buttons when pending', () => {
    render(<RedefinirSenhaForm onSubmit={vi.fn()} onCancel={vi.fn()} isPending />)
    expect(screen.getByRole('button', { name: 'Salvando...' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  })
})
