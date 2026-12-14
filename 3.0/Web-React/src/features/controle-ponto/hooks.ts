import { skipToken, useQuery } from '@tanstack/react-query'
import { controlePontoApi } from './api'

export function useFuncionarios() {
  return useQuery({ queryKey: ['cracha-rfid'], queryFn: controlePontoApi.getFuncionarios })
}

export function usePontos(idCracha: number | undefined) {
  return useQuery({
    queryKey: ['controle-ponto', idCracha],
    queryFn: idCracha === undefined ? skipToken : () => controlePontoApi.getPontos(idCracha),
  })
}
