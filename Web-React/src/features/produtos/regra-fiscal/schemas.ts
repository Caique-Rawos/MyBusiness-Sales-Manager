import { z } from 'zod'

export const regraFiscalSchema = z.object({
  descricao: z.string().min(1, 'produtos:validation.descriptionRequired'),
  ncm: z.string().min(1, 'produtos:regraFiscal.validation.ncmRequired'),
  icms: z.string().min(1, 'produtos:regraFiscal.validation.icmsRequired'),
  pis: z.string().min(1, 'produtos:regraFiscal.validation.pisRequired'),
  cofins: z.string().min(1, 'produtos:regraFiscal.validation.cofinsRequired'),
  ipi: z.string().min(1, 'produtos:regraFiscal.validation.ipiRequired'),
})

export type RegraFiscalFormData = z.infer<typeof regraFiscalSchema>
