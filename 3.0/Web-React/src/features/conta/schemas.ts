import { z } from 'zod'

export const alterarSenhaSchema = z
  .object({
    senhaAtual: z.string().min(1, 'Informe a senha atual'),
    novaSenha: z.string().min(6, 'A senha deve ter ao menos 6 caracteres'),
    confirmacao: z.string(),
  })
  .refine(data => data.novaSenha === data.confirmacao, {
    message: 'As senhas não coincidem',
    path: ['confirmacao'],
  })

export type AlterarSenhaFormData = z.infer<typeof alterarSenhaSchema>
