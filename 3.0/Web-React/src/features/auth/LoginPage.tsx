import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ShoppingBag, UserRound } from 'lucide-react'
import { Card } from '../../shared/components/ui/Card'
import Button from '../../shared/components/ui/Button'
import { useLogin, useLoginConvidado } from './hooks'
import { LoginForm } from './LoginForm'
import type { LoginFormData } from './schemas'

export function LoginPage() {
  const navigate = useNavigate()
  const loginMutation = useLogin()
  const convidadoMutation = useLoginConvidado()
  const isPending = loginMutation.isPending || convidadoMutation.isPending

  function handleSubmit(data: LoginFormData) {
    loginMutation.mutate(data, {
      onSuccess: () => navigate('/', { replace: true }),
      onError: () => toast.error('E-mail ou senha inválidos.'),
    })
  }

  function handleConvidado() {
    convidadoMutation.mutate(undefined, {
      onSuccess: () => navigate('/', { replace: true }),
      onError: () => toast.error('Não foi possível entrar como convidado.'),
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
            <ShoppingBag size={20} className="text-white" />
          </div>
          <h1 className="text-lg font-semibold text-gray-900">MyBusiness Sales Manager</h1>
        </div>
        <Card>
          <LoginForm onSubmit={handleSubmit} isPending={loginMutation.isPending} />
        </Card>
        <Button
          type="button"
          variant="secondary"
          className="w-full border border-gray-300 bg-white"
          disabled={isPending}
          onClick={handleConvidado}
        >
          <UserRound size={16} />
          {convidadoMutation.isPending ? 'Entrando como convidado...' : 'Entrar como convidado'}
        </Button>
        <p className="text-center text-sm text-gray-500">
          Ainda não tem uma loja?{' '}
          <Link to="/signup" className="font-medium text-blue-600 hover:underline">
            Criar minha loja
          </Link>
        </p>
      </div>
    </div>
  )
}
