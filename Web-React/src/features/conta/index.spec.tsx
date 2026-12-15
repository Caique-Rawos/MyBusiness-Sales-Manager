import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from '../../shared/context/ThemeContext'
import MockAdapter from 'axios-mock-adapter'
import toast from 'react-hot-toast'
import http from '../../shared/api/http'
import { useAuth } from '../../shared/context/AuthContext'
import { createQueryWrapper } from '../../test/query-wrapper'
import { MinhaContaPage } from './index'

vi.mock('../../shared/context/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

function preencher(senhaAtual: string, novaSenha: string, confirmacao: string) {
  fireEvent.change(screen.getByLabelText('Senha atual'), { target: { value: senhaAtual } })
  fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: novaSenha } })
  fireEvent.change(screen.getByLabelText('Confirmar nova senha'), { target: { value: confirmacao } })
  fireEvent.click(screen.getByRole('button', { name: 'Alterar senha' }))
}

function renderPage(isConvidado: boolean, logout = vi.fn()) {
  vi.mocked(useAuth).mockReturnValue({
    user: { nome: 'Fulano', email: 'fulano@teste.com', isConvidado },
    logout,
  } as unknown as ReturnType<typeof useAuth>)
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/minha-conta']}>
        <Routes>
          <Route path="/minha-conta" element={<MinhaContaPage />} />
          <Route path="/login" element={<p>Tela de login</p>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
    { wrapper: createQueryWrapper().Wrapper },
  )
}

describe('MinhaContaPage', () => {
  let mock: MockAdapter
  const logout = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mock = new MockAdapter(http)
    renderPage(false, logout)
  })

  afterEach(() => mock.restore())

  it('should logout and redirect to /login', async () => {
    logout.mockResolvedValue(undefined)
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByText('Tela de login')).toBeInTheDocument()
    expect(logout).toHaveBeenCalledTimes(1)
  })

  it('should not offer the password form to the convidado', () => {
    cleanup()
    renderPage(true)
    expect(screen.queryByLabelText('Nova senha')).not.toBeInTheDocument()
    expect(screen.getByText(/A senha desta conta não pode ser alterada/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument()
  })

  it('should change the password and clear the form', async () => {
    mock.onPut('/usuarios/me/senha').reply(204)
    preencher('antiga', 'nova123', 'nova123')

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Senha alterada!'))
    expect(JSON.parse(mock.history.put[0].data)).toEqual({ senhaAtual: 'antiga', novaSenha: 'nova123' })
    await waitFor(() => expect(screen.getByLabelText('Senha atual')).toHaveValue(''))
  })

  it('should translate the backend error code and keep the form when the current password is wrong', async () => {
    mock.onPut('/usuarios/me/senha').reply(400, { code: 'CURRENT_PASSWORD_INCORRECT', message: 'Current password is incorrect' })
    preencher('errada', 'nova123', 'nova123')

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Senha atual incorreta'))
    expect(screen.getByLabelText('Nova senha')).toHaveValue('nova123')
  })

  it('should fall back to a generic message', async () => {
    mock.onPut('/usuarios/me/senha').networkError()
    preencher('antiga', 'nova123', 'nova123')
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Erro ao alterar a senha.'))
  })

  it('should validate before calling the api', async () => {
    preencher('', '123', '456')
    expect(await screen.findByText('Informe a senha atual')).toBeInTheDocument()
    expect(screen.getByText('A senha deve ter ao menos 6 caracteres')).toBeInTheDocument()

    preencher('antiga', 'nova123', 'outra123')
    expect(await screen.findByText('As senhas não coincidem')).toBeInTheDocument()
    expect(mock.history.put).toHaveLength(0)
  })
})
