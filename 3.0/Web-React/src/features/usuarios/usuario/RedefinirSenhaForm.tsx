import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { redefinirSenhaSchema, type RedefinirSenhaFormData } from './schemas'
import Input from '../../../shared/components/ui/Input'
import Button from '../../../shared/components/ui/Button'

interface RedefinirSenhaFormProps {
  onSubmit: (data: RedefinirSenhaFormData) => void
  onCancel: () => void
  isPending: boolean
}

export function RedefinirSenhaForm({ onSubmit, onCancel, isPending }: RedefinirSenhaFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<RedefinirSenhaFormData>({
    resolver: zodResolver(redefinirSenhaSchema),
    defaultValues: { novaSenha: '', confirmacao: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <p className="text-sm text-gray-500">O usuário será desconectado e precisará entrar com a nova senha.</p>
      <Input
        label="Nova senha"
        type="password"
        autoComplete="new-password"
        placeholder="Mínimo 6 caracteres"
        error={errors.novaSenha?.message}
        {...register('novaSenha')}
      />
      <Input
        label="Confirmar nova senha"
        type="password"
        autoComplete="new-password"
        error={errors.confirmacao?.message}
        {...register('confirmacao')}
      />
      <div className="flex gap-3">
        <Button type="submit" className="flex-1" disabled={isPending}>
          {isPending ? 'Salvando...' : 'Redefinir senha'}
        </Button>
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel} disabled={isPending}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
