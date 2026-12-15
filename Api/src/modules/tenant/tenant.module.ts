import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantService } from './application/tenant.service';
import { TENANT_REPOSITORY } from './domain/tenant.repository';
import { TenantOrmEntity } from './infra/typeorm/tenant.entity';
import { TenantTypeOrmRepository } from './infra/typeorm/tenant.repository';
import { TenantController } from './presentation/tenant.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TenantOrmEntity])],
  controllers: [TenantController],
  providers: [
    TenantService,
    {
      provide: TENANT_REPOSITORY,
      useClass: TenantTypeOrmRepository,
    },
  ],
  exports: [TENANT_REPOSITORY],
})
export class TenantModule {}
