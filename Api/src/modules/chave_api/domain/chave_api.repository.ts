import { ChaveApi } from './chave_api';

export const CHAVE_API_REPOSITORY = 'CHAVE_API_REPOSITORY';

export type SalvarChaveApiData = Omit<ChaveApi, 'id'>;

export interface ChaveApiRepository {
  substituir(data: SalvarChaveApiData): Promise<void>;
  findByTenantId(tenantId: number): Promise<ChaveApi | null>;
  findByHash(chaveHash: string): Promise<ChaveApi | null>;
}
