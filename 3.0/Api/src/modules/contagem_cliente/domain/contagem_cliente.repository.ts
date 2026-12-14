import { ContagemCliente } from './contagem_cliente';

export const CONTAGEM_CLIENTE_REPOSITORY = 'CONTAGEM_CLIENTE_REPOSITORY';

export interface ContagemClienteRepository {
  incrementarHoje(): Promise<void>;
  findToday(): Promise<ContagemCliente | null>;
}
