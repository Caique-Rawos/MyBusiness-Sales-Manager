import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { lojaApi } from './api'
import type { Loja } from './types'
import type { Moeda } from '../../shared/lib/moeda'

const QUERY_KEY = ['loja']
const CHAVE_API_QUERY_KEY = ['chave-api']

export function useLoja() {
  return useQuery({ queryKey: QUERY_KEY, queryFn: lojaApi.getAll })
}

export function useSaveLoja() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ loja, data }: { loja: Loja | undefined; data: Partial<Loja> }) =>
      loja ? lojaApi.update(loja.id, data) : lojaApi.create(data as Omit<Loja, 'id'>),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  })
}

export function useChaveApi(enabled: boolean) {
  return useQuery({ queryKey: CHAVE_API_QUERY_KEY, queryFn: lojaApi.getChaveApi, enabled })
}

export function useGerarChaveApi() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => lojaApi.gerarChaveApi(),
    gcTime: 0,
    onSuccess: ({ prefixo, criadoEm }) => qc.setQueryData(CHAVE_API_QUERY_KEY, { prefixo, criadoEm }),
  })
}

export function useAlterarMoeda() {
  return useMutation({ mutationFn: (moeda: Moeda) => lojaApi.alterarMoeda(moeda) })
}
