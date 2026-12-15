import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { alterarSenhaSchema, type AlterarSenhaFormData } from './schemas'
import Input from '../../shared/components/ui/Input'
import Button from '../../shared/components/ui/Button'
import { Card } from '../../shared/components/ui/Card'

interface AlterarSenhaFormProps {
  onSubmit: (data: AlterarSenhaFormData, onSuccess: () => void) => void
  isPending: boolean
}

export function AlterarSenhaForm({ onSubmit, isPending }: AlterarSenhaFormProps) {
  const { t } = useTranslation('conta')
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AlterarSenhaFormData>({
    resolver: zodResolver(alterarSenhaSchema),
    defaultValues: { senhaAtual: '', novaSenha: '', confirmacao: '' },
  })

  return (
    <Card title={t('changePassword.title')}>
      <form onSubmit={handleSubmit(data => onSubmit(data, () => reset()))} className="max-w-sm space-y-4">
        <Input
          label={t('changePassword.current')}
          type="password"
          autoComplete="current-password"
          error={errors.senhaAtual?.message}
          {...register('senhaAtual')}
        />
        <Input
          label={t('changePassword.new')}
          type="password"
          autoComplete="new-password"
          placeholder={t('changePassword.newPlaceholder')}
          error={errors.novaSenha?.message}
          {...register('novaSenha')}
        />
        <Input
          label={t('changePassword.confirm')}
          type="password"
          autoComplete="new-password"
          error={errors.confirmacao?.message}
          {...register('confirmacao')}
        />
        <p className="text-sm text-fg-muted">{t('changePassword.sessionsNotice')}</p>
        <Button type="submit" disabled={isPending}>
          {isPending ? t('changePassword.submitting') : t('changePassword.submit')}
        </Button>
      </form>
    </Card>
  )
}
