import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { redefinirSenhaSchema, type RedefinirSenhaFormData } from './schemas'
import Input from '../../../shared/components/ui/Input'
import Button from '../../../shared/components/ui/Button'

interface RedefinirSenhaFormProps {
  onSubmit: (data: RedefinirSenhaFormData) => void
  onCancel: () => void
  isPending: boolean
}

export function RedefinirSenhaForm({ onSubmit, onCancel, isPending }: RedefinirSenhaFormProps) {
  const { t } = useTranslation('usuarios')
  const { register, handleSubmit, formState: { errors } } = useForm<RedefinirSenhaFormData>({
    resolver: zodResolver(redefinirSenhaSchema),
    defaultValues: { novaSenha: '', confirmacao: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <p className="text-sm text-fg-muted">{t('usuario.resetPasswordNotice')}</p>
      <Input
        label={t('usuario.newPassword')}
        type="password"
        autoComplete="new-password"
        placeholder={t('usuario.passwordPlaceholder')}
        error={errors.novaSenha?.message}
        {...register('novaSenha')}
      />
      <Input
        label={t('usuario.confirmNewPassword')}
        type="password"
        autoComplete="new-password"
        error={errors.confirmacao?.message}
        {...register('confirmacao')}
      />
      <div className="flex gap-3">
        <Button type="submit" className="flex-1" disabled={isPending}>
          {isPending ? t('actions.saving') : t('usuario.resetPassword')}
        </Button>
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel} disabled={isPending}>
          {t('actions.cancel')}
        </Button>
      </div>
    </form>
  )
}
