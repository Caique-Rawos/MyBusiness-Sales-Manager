import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../../shared/context/ThemeContext'
import toast from 'react-hot-toast'
import { QueryClientProvider } from '@tanstack/react-query'
import { createQueryWrapper } from '../../test/query-wrapper'
import { LoginPage } from './LoginPage'
import { useAuth } from '../../shared/context/AuthContext'

vi.mock('../../shared/context/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

const navigateMock = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => navigateMock }
})

function renderPage(login: (email: string, senha: string) => Promise<void>, loginConvidado = vi.fn()) {
  vi.mocked(useAuth).mockReturnValue({ login, loginConvidado } as unknown as ReturnType<typeof useAuth>)
  const { queryClient } = createQueryWrapper()
  return render(
    <ThemeProvider>
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <LoginPage />
        </QueryClientProvider>
      </MemoryRouter>
    </ThemeProvider>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('should login and navigate to / on success', async () => {
    const login = vi.fn().mockResolvedValue(undefined)
    renderPage(login)

    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'a@a.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => expect(login).toHaveBeenCalledWith('a@a.com', '123456'))
    expect(navigateMock).toHaveBeenCalledWith('/', { replace: true })
  })

  it('should show an error toast on invalid credentials', async () => {
    const login = vi.fn().mockRejectedValue(new Error('401'))
    renderPage(login)

    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'a@a.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('E-mail ou senha inválidos.'))
    expect(navigateMock).not.toHaveBeenCalled()
  })

  it('should login as convidado and navigate to / on success', async () => {
    const loginConvidado = vi.fn().mockResolvedValue(undefined)
    renderPage(vi.fn(), loginConvidado)

    fireEvent.click(screen.getByRole('button', { name: 'Entrar como convidado' }))

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith('/', { replace: true }))
    expect(loginConvidado).toHaveBeenCalledTimes(1)
  })

  it('should show an error toast when the convidado login fails', async () => {
    renderPage(vi.fn(), vi.fn().mockRejectedValue(new Error('401')))

    fireEvent.click(screen.getByRole('button', { name: 'Entrar como convidado' }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Não foi possível entrar como convidado.'))
    expect(navigateMock).not.toHaveBeenCalled()
  })

  it('should disable the convidado button while logging in', async () => {
    renderPage(vi.fn(), vi.fn().mockReturnValue(new Promise(() => {})))

    fireEvent.click(screen.getByRole('button', { name: 'Entrar como convidado' }))

    expect(await screen.findByRole('button', { name: 'Entrando como convidado...' })).toBeDisabled()
  })

  it('should link to the signup page', () => {
    renderPage(vi.fn())
    expect(screen.getByRole('link', { name: 'Criar minha loja' })).toHaveAttribute('href', '/signup')
  })
})
