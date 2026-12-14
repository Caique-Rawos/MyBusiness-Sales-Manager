import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { VendaItemModule } from 'src/modules/venda_item/venda_item.module';
import { QUEUE_NAMES } from 'src/shared/queue-names';
import { VendaProcessor } from './application/venda.processor';
import { VendaService } from './application/venda.service';
import { PREVISAO_VENDA_GATEWAY } from './domain/previsao_venda.gateway';
import { VENDA_REPOSITORY } from './domain/venda.repository';
import { buildPrevisaoGrpcOptions } from './infra/grpc/previsao_grpc.options';
import { PREVISAO_GRPC_CLIENT, PrevisaoVendaGrpcGateway } from './infra/grpc/previsao_venda.gateway';
import { VendaTypeOrmRepository } from './infra/typeorm/venda.repository';
import { VendaController } from './presentation/venda.controller';

@Module({
  imports: [
    BullModule.registerQueue({ name: QUEUE_NAMES.VENDA }),
    BullModule.registerQueue({ name: QUEUE_NAMES.ESTOQUE }),
    BullModule.registerQueue({ name: QUEUE_NAMES.CONTAS_RECEBER }),
    ClientsModule.registerAsync([{ name: PREVISAO_GRPC_CLIENT, useFactory: buildPrevisaoGrpcOptions }]),
    VendaItemModule,
  ],
  controllers: [VendaController],
  providers: [
    VendaService,
    VendaProcessor,
    {
      provide: VENDA_REPOSITORY,
      useClass: VendaTypeOrmRepository,
    },
    {
      provide: PREVISAO_VENDA_GATEWAY,
      useClass: PrevisaoVendaGrpcGateway,
    },
  ],
  exports: [VendaService],
})
export class VendaModule {}
