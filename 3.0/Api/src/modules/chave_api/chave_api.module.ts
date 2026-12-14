import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantModule } from '../tenant/tenant.module';
import { ChaveApiService } from './application/chave_api.service';
import { CHAVE_API_REPOSITORY } from './domain/chave_api.repository';
import { ChaveApiOrmEntity } from './infra/typeorm/chave_api.entity';
import { ChaveApiTypeOrmRepository } from './infra/typeorm/chave_api.repository';
import { ChaveApiController } from './presentation/chave_api.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ChaveApiOrmEntity]), TenantModule],
  controllers: [ChaveApiController],
  providers: [
    ChaveApiService,
    {
      provide: CHAVE_API_REPOSITORY,
      useClass: ChaveApiTypeOrmRepository,
    },
  ],
  exports: [ChaveApiService],
})
export class ChaveApiModule {}
