import { z } from 'zod'

export const vendaSchema = z.object({
  selecionarCliente: z.string().min(1, 'vendas:venda.validation.customerRequired'),
  dataVenda: z.string().min(1, 'vendas:venda.validation.dateRequired'),
})

export type VendaFormData = z.infer<typeof vendaSchema>
