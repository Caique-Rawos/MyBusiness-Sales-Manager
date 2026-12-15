import { IVendaPrevisao } from './venda_previsao';

export const PREVISAO_VENDA_GATEWAY = 'PREVISAO_VENDA_GATEWAY';

export interface PrevisaoVendaGateway {
  prever(historico: IVendaPrevisao[]): Promise<IVendaPrevisao[]>;
}
