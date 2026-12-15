import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

export function buildPrevisaoGrpcOptions(): GrpcOptions {
  return {
    transport: Transport.GRPC,
    options: {
      package: 'previsao',
      protoPath: join(__dirname, 'previsao.proto'),
      url: process.env.PREVISAO_GRPC_URL || 'localhost:50051',
      // Sem isso, campos com valor zero chegam como undefined.
      loader: { defaults: true },
    },
  };
}
