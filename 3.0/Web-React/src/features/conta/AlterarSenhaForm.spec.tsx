import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AlterarSenhaForm } from './AlterarSenhaForm'

describe('AlterarSenhaForm', () => {
  it('should submit the data and reset only when the success callback runs', async () => {
    const onSubmit = vi.fn()
    render(<AlterarSenhaForm onSubmit={onSubmit} isPending={false} />)

    fireEvent.change(screen.getByLabelText('Senha atual'), { target: { value: 'antiga' } })
    fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: 'nova123' } })
    fireEvent.change(screen.getByLabelText('Confirmar nova senha'), { target: { value: 'nova123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Alterar senha' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit.mock.calls[0][0]).toEqual({ senhaAtual: 'antiga', novaSenha: 'nova123', confirmacao: 'nova123' })
    expect(screen.getByLabelText('Senha atual')).toHaveValue('antiga')

    onSubmit.mock.calls[0][1]()
    await waitFor(() => expect(screen.getByLabelText('Senha atual')).toHaveValue(''))
  })

  it('should show "Salvando..." when pending', () => {
    render(<AlterarSenhaForm onSubmit={vi.fn()} isPending />)
    expect(screen.getByRole('button', { name: 'Salvando...' })).toBeDisabled()
  })
})
