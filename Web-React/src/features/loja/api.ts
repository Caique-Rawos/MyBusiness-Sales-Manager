import http from '../../shared/api/http'
import type { ChaveApi, ChaveApiGerada, Loja } from './types'
import type { Moeda } from '../../shared/lib/moeda'

export const lojaApi = {
  getAll: () => http.get<Loja[]>('/loja').then(r => r.data),
  create: (data: Omit<Loja, 'id'>) => http.post<Loja>('/loja', data).then(r => r.data),
  update: (id: number, data: Partial<Loja>) => http.put<Loja>(`/loja/${id}`, data).then(r => r.data),
  getChaveApi: () => http.get<ChaveApi | ''>('/chave-api').then(r => r.data || null),
  gerarChaveApi: () => http.post<ChaveApiGerada>('/chave-api').then(r => r.data),
  alterarMoeda: (moeda: Moeda) => http.put<{ moeda: Moeda }>('/tenants/moeda', { moeda }).then(r => r.data),
}
