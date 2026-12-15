import { Metadata } from '@grpc/grpc-js';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import { PrevisaoVendaGateway } from '../../domain/previsao_venda.gateway';
import { IVendaPrevisao } from '../../domain/venda_previsao';

export const PREVISAO_GRPC_CLIENT = 'PREVISAO_GRPC_CLIENT';

const TIMEOUT_MS = 30_000;

interface VendaMensal {
  mes: string;
  valorTotal: number;
  quantidadeVendas: number;
}

interface PrevisaoVendasClient {
  prever(
    request: { vendas: VendaMensal[] },
    metadata: Metadata,
    options: { deadline: number },
  ): Observable<{ previsoes: VendaMensal[] }>;
}

@Injectable()
export class PrevisaoVendaGrpcGateway implements PrevisaoVendaGateway, OnModuleInit {
  private client: PrevisaoVendasClient;

  constructor(@Inject(PREVISAO_GRPC_CLIENT) private readonly grpc: ClientGrpc) {}

  onModuleInit(): void {
    this.client = this.grpc.getService<PrevisaoVendasClient>('PrevisaoVendas');
  }

  async prever(historico: IVendaPrevisao[]): Promise<IVendaPrevisao[]> {
    const vendas = historico.map(({ mes, valorTotal, quantidadeVendas }) => ({
      mes,
      valorTotal: Number(valorTotal),
      quantidadeVendas,
    }));

    const { previsoes } = await firstValueFrom(
      this.client.prever({ vendas }, new Metadata(), { deadline: Date.now() + TIMEOUT_MS }),
    );

    return previsoes.map((previsao) => ({ ...previsao, isPrevisao: true }));
  }
}
