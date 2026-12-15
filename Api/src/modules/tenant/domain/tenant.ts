import { Moeda } from './moeda';

export interface Tenant {
  id: number;
  schemaName: string;
  ativo: boolean;
  moeda: Moeda;
  criadoEm: Date;
}
