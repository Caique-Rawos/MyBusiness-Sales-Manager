import { z } from 'zod'

export const pagamentoSchema = z.object({
  descricao: z.string().min(1, 'financeiro:validation.descriptionRequired'),
})

export type PagamentoFormData = z.infer<typeof pagamentoSchema>
