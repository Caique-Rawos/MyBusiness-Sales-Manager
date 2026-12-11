import { Injectable } from '@nestjs/common';
import { Between, Repository } from 'typeorm';
import { TenantContextService } from '../../../../shared/tenant/tenant-context.service';
import { ContagemCliente } from '../../domain/contagem_cliente';
import { ContagemClienteRepository } from '../../domain/contagem_cliente.repository';
import { ContagemClienteOrmEntity } from './contagem_cliente.entity';

@Injectable()
export class ClienteTypeOrmRepository implements ContagemClienteRepository {
  constructor(private readonly tenantContext: TenantContextService) {}

  private get repository(): Repository<ContagemClienteOrmEntity> {
    return this.tenantContext.getRepository(ContagemClienteOrmEntity);
  }

  async findToday(): Promise<ContagemCliente | null> {
    const { inicio, fim } = this.intervaloDeHoje();
    return this.repository.findOne({ where: { data: Between(inicio, fim) } });
  }

  async incrementarHoje(): Promise<void> {
    const { inicio, fim } = this.intervaloDeHoje();

    await this.repository.manager.transaction(async (manager) => {
      await manager.query(
        `SELECT pg_advisory_xact_lock(hashtext(current_schema() || '.contagem_cliente'))`,
      );
      const { affected } = await manager.increment(
        ContagemClienteOrmEntity,
        { data: Between(inicio, fim) },
        'contagem',
        1,
      );
      if (!affected) {
        await manager.insert(ContagemClienteOrmEntity, { contagem: 1, data: inicio });
      }
    });
  }

  private intervaloDeHoje(): { inicio: Date; fim: Date } {
    const inicio = new Date();
    inicio.setHours(0, 0, 0, 0);

    const fim = new Date();
    fim.setHours(23, 59, 59, 999);

    return { inicio, fim };
  }
}
