import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Moeda } from '../domain/moeda';
import { TENANT_REPOSITORY, TenantRepository } from '../domain/tenant.repository';

@Injectable()
export class TenantService {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly repository: TenantRepository,
  ) {}

  async alterarMoeda(tenantId: number, moeda: Moeda): Promise<Moeda> {
    const tenant = await this.repository.findById(tenantId);
    if (!tenant) {
      throw new NotFoundException('Store not found');
    }
    const atualizado = await this.repository.update(tenantId, { moeda });
    return atualizado.moeda;
  }
}
