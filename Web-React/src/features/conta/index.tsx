import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { isAxiosError } from 'axios'
import { useAuth } from '../../shared/context/AuthContext'
import { useTheme } from '../../shared/context/theme-context'
import Button from '../../shared/components/ui/Button'
import { Card } from '../../shared/components/ui/Card'
import { useAlterarSenha } from './hooks'
import { AlterarSenhaForm } from './AlterarSenhaForm'
import { AparenciaCard } from './AparenciaCard'
import type { AlterarSenhaFormData } from './schemas'

function extractErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message
  }
  return fallback
}

export function MinhaContaPage() {
  const { user, logout } = useAuth()
  const { tema, setTema } = useTheme()
  const navigate = useNavigate()
  const alterarSenhaMutation = useAlterarSenha()

  function handleSubmit({ senhaAtual, novaSenha }: AlterarSenhaFormData, onSuccess: () => void) {
    alterarSenhaMutation.mutate(
      { senhaAtual, novaSenha },
      {
        onSuccess: () => {
          toast.success('Senha alterada!')
          onSuccess()
        },
        onError: error => toast.error(extractErrorMessage(error, 'Erro ao alterar a senha.')),
      },
    )
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-fg">Minha conta</h1>
          <p className="truncate text-sm text-fg-muted">{user?.nome} · {user?.email}</p>
        </div>
        <Button variant="danger" className="shrink-0" onClick={handleLogout}>
          <LogOut size={16} />
          Sair
        </Button>
      </div>
      {user?.isConvidado ? (
        <Card>
          <p className="text-sm text-fg-muted">
            Você está usando a conta de convidado. A senha desta conta não pode ser alterada.
          </p>
        </Card>
      ) : (
        <AlterarSenhaForm onSubmit={handleSubmit} isPending={alterarSenhaMutation.isPending} />
      )}
      <AparenciaCard tema={tema} onChange={setTema} />
    </div>
  )
}
