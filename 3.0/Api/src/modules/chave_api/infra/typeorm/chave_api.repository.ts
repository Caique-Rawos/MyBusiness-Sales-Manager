import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChaveApi } from '../../domain/chave_api';
import {
  ChaveApiRepository,
  SalvarChaveApiData,
} from '../../domain/chave_api.repository';
import { ChaveApiOrmEntity } from './chave_api.entity';

@Injectable()
export class ChaveApiTypeOrmRepository implements ChaveApiRepository {
  constructor(
    @InjectRepository(ChaveApiOrmEntity)
    private readonly repository: Repository<ChaveApiOrmEntity>,
  ) {}

  async substituir(data: SalvarChaveApiData): Promise<void> {
    await this.repository.upsert(data, ['tenantId']);
  }

  async findByTenantId(tenantId: number): Promise<ChaveApi | null> {
    return this.repository.findOne({ where: { tenantId } });
  }

  async findByHash(chaveHash: string): Promise<ChaveApi | null> {
    return this.repository.findOne({ where: { chaveHash } });
  }
}
