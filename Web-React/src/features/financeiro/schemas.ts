import { z } from 'zod'

export const contaSchema = z.object({
  descricao: z.string().min(1, 'financeiro:validation.descriptionRequired'),
  valorTotal: z.string(),
  valorPago: z.string(),
  dataVencimento: z.string().min(1, 'financeiro:validation.dateRequired'),
  idPagamento: z.string().min(1, 'financeiro:validation.paymentMethodRequired'),
  idStatusPagamento: z.string().min(1, 'financeiro:validation.paymentStatusRequired'),
})

export const pagamentoSchema = z.object({
  descricao: z.string().min(1, 'financeiro:validation.descriptionRequired'),
})

export const statusPagamentoSchema = z.object({
  descricao: z.string().min(1, 'financeiro:validation.descriptionRequired'),
  cor: z.string().min(1),
})

export type ContaFormData = z.infer<typeof contaSchema>
export type PagamentoFormData = z.infer<typeof pagamentoSchema>
export type StatusPagamentoFormData = z.infer<typeof statusPagamentoSchema>
