import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { UserRound } from 'lucide-react'
import { Card } from '../../shared/components/ui/Card'
import { Logo } from '../../shared/components/ui/Logo'
import { PreferenciasRapidas } from '../../shared/components/layout/PreferenciasRapidas'
import Button from '../../shared/components/ui/Button'
import { useLogin, useLoginConvidado } from './hooks'
import { LoginForm } from './LoginForm'
import type { LoginFormData } from './schemas'

export function LoginPage() {
  const navigate = useNavigate()
  const { t } = useTranslation('auth')
  const loginMutation = useLogin()
  const convidadoMutation = useLoginConvidado()
  const isPending = loginMutation.isPending || convidadoMutation.isPending

  function handleSubmit(data: LoginFormData) {
    loginMutation.mutate(data, {
      onSuccess: () => navigate('/', { replace: true }),
      onError: () => toast.error(t('login.invalidCredentials')),
    })
  }

  function handleConvidado() {
    convidadoMutation.mutate(undefined, {
      onSuccess: () => navigate('/', { replace: true }),
      onError: () => toast.error(t('login.guestError')),
    })
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-page px-4 pt-16 pb-10">
      <div className="absolute right-4 top-4">
        <PreferenciasRapidas />
      </div>
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <Logo className="h-10 w-10" />
          <h1 className="text-lg font-semibold text-fg">MyBusiness Sales Manager</h1>
        </div>
        <Card>
          <LoginForm onSubmit={handleSubmit} isPending={loginMutation.isPending} />
        </Card>
        <Button
          type="button"
          variant="secondary"
          className="w-full border border-line-strong bg-surface"
          disabled={isPending}
          onClick={handleConvidado}
        >
          <UserRound size={16} />
          {convidadoMutation.isPending ? t('login.guestPending') : t('login.guest')}
        </Button>
        <p className="text-center text-sm text-fg-muted">
          {t('login.noStore')}{' '}
          <Link to="/signup" className="font-medium text-blue-600 hover:underline">
            {t('login.createStore')}
          </Link>
        </p>
      </div>
    </div>
  )
}
