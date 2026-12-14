import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { alterarSenhaSchema, type AlterarSenhaFormData } from './schemas'
import Input from '../../shared/components/ui/Input'
import Button from '../../shared/components/ui/Button'
import { Card } from '../../shared/components/ui/Card'

interface AlterarSenhaFormProps {
  onSubmit: (data: AlterarSenhaFormData, onSuccess: () => void) => void
  isPending: boolean
}

export function AlterarSenhaForm({ onSubmit, isPending }: AlterarSenhaFormProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AlterarSenhaFormData>({
    resolver: zodResolver(alterarSenhaSchema),
    defaultValues: { senhaAtual: '', novaSenha: '', confirmacao: '' },
  })

  return (
    <Card title="Alterar senha">
      <form onSubmit={handleSubmit(data => onSubmit(data, () => reset()))} className="max-w-sm space-y-4">
        <Input
          label="Senha atual"
          type="password"
          autoComplete="current-password"
          error={errors.senhaAtual?.message}
          {...register('senhaAtual')}
        />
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
        <p className="text-sm text-gray-500">Suas sessões em outros dispositivos serão encerradas.</p>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Salvando...' : 'Alterar senha'}
        </Button>
      </form>
    </Card>
  )
}
