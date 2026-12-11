import { Module } from '@nestjs/common';
import { ChaveApiModule } from '../chave_api/chave_api.module';
import { ContagemClienteService } from './application/contagem_cliente.service';
import { CONTAGEM_CLIENTE_REPOSITORY } from './domain/contagem_cliente.repository';
import { ClienteTypeOrmRepository } from './infra/typeorm/contagem_cliente.repository';
import { ContagemClienteController } from './presentation/cliente.controller';

@Module({
  imports: [ChaveApiModule],
  controllers: [ContagemClienteController],
  providers: [
    ContagemClienteService,
    {
      provide: CONTAGEM_CLIENTE_REPOSITORY,
      useClass: ClienteTypeOrmRepository,
    },
  ],
  exports: [ContagemClienteService],
})
export class ContagemClienteModule {}
