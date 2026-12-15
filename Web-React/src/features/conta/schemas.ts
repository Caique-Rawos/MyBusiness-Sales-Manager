import { z } from 'zod'

export const alterarSenhaSchema = z
  .object({
    senhaAtual: z.string().min(1, 'conta:validation.currentRequired'),
    novaSenha: z.string().min(6, 'conta:validation.newMin'),
    confirmacao: z.string(),
  })
  .refine(data => data.novaSenha === data.confirmacao, {
    message: 'conta:validation.mismatch',
    path: ['confirmacao'],
  })

export type AlterarSenhaFormData = z.infer<typeof alterarSenhaSchema>
