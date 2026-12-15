import { loadPackageDefinition, Server, ServerCredentials, status } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { ClientGrpcProxy } from '@nestjs/microservices';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { buildPrevisaoGrpcOptions } from './previsao_grpc.options';
import { PrevisaoVendaGrpcGateway } from './previsao_venda.gateway';

const PROTO = join(__dirname, 'previsao.proto');
const PROTO_PYTHON = join(__dirname, '../../../../../../Api-python/proto/previsao.proto');

describe('PrevisaoVendaGrpcGateway', () => {
  const urlOriginal = process.env.PREVISAO_GRPC_URL;
  const prever = jest.fn();
  let server: Server;
  let client: ClientGrpcProxy;
  let gateway: PrevisaoVendaGrpcGateway;

  beforeAll(async () => {
    const { previsao } = loadPackageDefinition(loadSync(PROTO, { defaults: true })) as any;
    server = new Server();
    server.addService(previsao.PrevisaoVendas.service, { Prever: prever });
    const porta = await new Promise<number>((resolve, reject) =>
      server.bindAsync('127.0.0.1:0', ServerCredentials.createInsecure(), (error, port) =>
        error ? reject(error) : resolve(port),
      ),
    );

    process.env.PREVISAO_GRPC_URL = `127.0.0.1:${porta}`;
    client = new ClientGrpcProxy(buildPrevisaoGrpcOptions().options);
    gateway = new PrevisaoVendaGrpcGateway(client);
    gateway.onModuleInit();
  });

  afterAll(() => {
    client.close();
    server.forceShutdown();
    if (urlOriginal === undefined) delete process.env.PREVISAO_GRPC_URL;
    else process.env.PREVISAO_GRPC_URL = urlOriginal;
  });

  it('should send the history and flag the returned months as previsao, keeping zeros', async () => {
    prever.mockImplementation((_call, callback) =>
      callback(null, { previsoes: [{ mes: '04-2026', valorTotal: 160.5, quantidadeVendas: 0 }] }),
    );

    await expect(
      gateway.prever([{ mes: '03-2026', valorTotal: '140.25', quantidadeVendas: 3, isPrevisao: false }]),
    ).resolves.toEqual([{ mes: '04-2026', valorTotal: 160.5, quantidadeVendas: 0, isPrevisao: true }]);

    const [call] = prever.mock.calls[0];
    expect(call.request).toEqual({ vendas: [{ mes: '03-2026', valorTotal: 140.25, quantidadeVendas: 3 }] });
    expect(call.getDeadline()).not.toBe(Infinity);
  });

  it('should propagate grpc errors', async () => {
    prever.mockImplementation((_call, callback) =>
      callback({ code: status.INVALID_ARGUMENT, details: 'mes inválido' }),
    );
    await expect(gateway.prever([])).rejects.toMatchObject({ code: status.INVALID_ARGUMENT });
  });

  it('should default to localhost when PREVISAO_GRPC_URL is not set', () => {
    const url = process.env.PREVISAO_GRPC_URL;
    delete process.env.PREVISAO_GRPC_URL;
    expect(buildPrevisaoGrpcOptions().options.url).toBe('localhost:50051');
    process.env.PREVISAO_GRPC_URL = url;
  });

  (existsSync(PROTO_PYTHON) ? it : it.skip)('should use the same contract as Api-python', () => {
    const ler = (arquivo: string) => readFileSync(arquivo, 'utf8').replace(/\r\n/g, '\n');
    expect(ler(PROTO)).toBe(ler(PROTO_PYTHON));
  });
});
