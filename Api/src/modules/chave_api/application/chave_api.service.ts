import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'crypto';
import { Tenant } from '../../tenant/domain/tenant';
import {
  TENANT_REPOSITORY,
  TenantRepository,
} from '../../tenant/domain/tenant.repository';
import { ChaveApi } from '../domain/chave_api';
import {
  CHAVE_API_REPOSITORY,
  ChaveApiRepository,
} from '../domain/chave_api.repository';

const PREFIXO_CHAVE = 'mbk_';
const TAMANHO_PREFIXO_VISIVEL = PREFIXO_CHAVE.length + 8;

export interface ChaveApiGerada {
  chave: string;
  prefixo: string;
  criadoEm: Date;
}

@Injectable()
export class ChaveApiService {
  constructor(
    @Inject(CHAVE_API_REPOSITORY)
    private readonly repository: ChaveApiRepository,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async gerar(tenantId: number): Promise<ChaveApiGerada> {
    const chave = PREFIXO_CHAVE + crypto.randomBytes(32).toString('hex');
    const prefixo = chave.slice(0, TAMANHO_PREFIXO_VISIVEL);
    const criadoEm = new Date();
    await this.repository.substituir({
      tenantId,
      chaveHash: this.hashChave(chave),
      prefixo,
      criadoEm,
    });
    return { chave, prefixo, criadoEm };
  }

  findByTenantId(tenantId: number): Promise<ChaveApi | null> {
    return this.repository.findByTenantId(tenantId);
  }

  async autenticar(chave: string): Promise<Tenant> {
    const registro = await this.repository.findByHash(this.hashChave(chave));
    if (!registro) {
      throw new UnauthorizedException('Chave de API inválida');
    }

    const tenant = await this.tenantRepository.findById(registro.tenantId);
    if (!tenant || !tenant.ativo) {
      throw new UnauthorizedException('Loja inativa');
    }
    return tenant;
  }

  private hashChave(chave: string): string {
    return crypto.createHash('sha256').update(chave).digest('hex');
  }
}
