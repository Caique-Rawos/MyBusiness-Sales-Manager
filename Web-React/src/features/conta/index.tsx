import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../shared/context/AuthContext'
import { useTheme } from '../../shared/context/theme-context'
import Button from '../../shared/components/ui/Button'
import { Card } from '../../shared/components/ui/Card'
import { getApiErrorMessage } from '../../shared/lib/api-error'
import { traduzirTextoSistema } from '../../shared/lib/system-text'
import { mudarIdioma } from '../../shared/i18n'
import { isIdioma, IDIOMA_PADRAO } from '../../shared/i18n/idioma'
import { useAlterarSenha } from './hooks'
import { AlterarSenhaForm } from './AlterarSenhaForm'
import { AparenciaCard } from './AparenciaCard'
import { IdiomaCard } from './IdiomaCard'
import type { AlterarSenhaFormData } from './schemas'

export function MinhaContaPage() {
  const { user, logout } = useAuth()
  const { tema, setTema } = useTheme()
  const { t, i18n } = useTranslation('conta')
  const navigate = useNavigate()
  const alterarSenhaMutation = useAlterarSenha()
  const idioma = isIdioma(i18n.language) ? i18n.language : IDIOMA_PADRAO

  function handleSubmit({ senhaAtual, novaSenha }: AlterarSenhaFormData, onSuccess: () => void) {
    alterarSenhaMutation.mutate(
      { senhaAtual, novaSenha },
      {
        onSuccess: () => {
          toast.success(t('changePassword.success'))
          onSuccess()
        },
        onError: error => toast.error(getApiErrorMessage(error, t('changePassword.error'))),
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
          <h1 className="text-2xl font-bold text-fg">{t('title')}</h1>
          <p className="truncate text-sm text-fg-muted">{traduzirTextoSistema(user?.nome)} · {user?.email}</p>
        </div>
        <Button variant="danger" className="shrink-0" onClick={handleLogout}>
          <LogOut size={16} />
          {t('logout')}
        </Button>
      </div>
      {user?.isConvidado ? (
        <Card>
          <p className="text-sm text-fg-muted">{t('guestNotice')}</p>
        </Card>
      ) : (
        <AlterarSenhaForm onSubmit={handleSubmit} isPending={alterarSenhaMutation.isPending} />
      )}
      <AparenciaCard tema={tema} onChange={setTema} />
      <IdiomaCard idioma={idioma} onChange={mudarIdioma} />
    </div>
  )
}
