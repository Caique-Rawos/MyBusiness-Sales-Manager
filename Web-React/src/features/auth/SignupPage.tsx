import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { Card } from '../../shared/components/ui/Card'
import { Logo } from '../../shared/components/ui/Logo'
import { PreferenciasRapidas } from '../../shared/components/layout/PreferenciasRapidas'
import { useSignup } from './hooks'
import { SignupForm } from './SignupForm'
import type { SignupFormData } from './schemas'

export function SignupPage() {
  const navigate = useNavigate()
  const { t } = useTranslation('auth')
  const signupMutation = useSignup()

  function handleSubmit(data: SignupFormData) {
    signupMutation.mutate(data, {
      onSuccess: () => navigate('/', { replace: true }),
      onError: () => toast.error(t('signup.error')),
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
          <h1 className="text-lg font-semibold text-fg">{t('signup.title')}</h1>
        </div>
        <Card>
          <SignupForm onSubmit={handleSubmit} isPending={signupMutation.isPending} />
        </Card>
        <p className="text-center text-sm text-fg-muted">
          {t('signup.hasAccount')}{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:underline">
            {t('signup.login')}
          </Link>
        </p>
      </div>
    </div>
  )
}
