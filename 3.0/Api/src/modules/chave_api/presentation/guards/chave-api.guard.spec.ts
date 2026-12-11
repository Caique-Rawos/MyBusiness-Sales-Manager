import { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { TenantConnectionRegistryService } from '../../../../shared/tenant/tenant-connection-registry.service';
import { TenantContextService } from '../../../../shared/tenant/tenant-context.service';
import { JwtAuthGuard } from '../../../auth/presentation/guards/jwt-auth.guard';
import { PermissionGuard } from '../../../auth/presentation/guards/permission.guard';
import { ContagemClienteService } from '../../../contagem_cliente/application/contagem_cliente.service';
import { ContagemClienteController } from '../../../contagem_cliente/presentation/cliente.controller';
import { ControlePontoService } from '../../../controle_ponto/application/controle_ponto.service';
import { ControlePontoController } from '../../../controle_ponto/presentation/controle_ponto.controller';
import { CrachaRfidService } from '../../../cracha_rfid/application/cracha_rfid.service';
import { CrachaRfidController } from '../../../cracha_rfid/presentation/cracha_rfid.controller';
import { TENANT_REPOSITORY } from '../../../tenant/domain/tenant.repository';
import { ChaveApiService } from '../../application/chave_api.service';
import { CHAVE_API_REPOSITORY } from '../../domain/chave_api.repository';
import { ChaveApiController } from '../chave_api.controller';

const ROTAS_EXTERNAS = ['/cracha-rfid', '/controle-ponto', '/contagem-cliente'];

describe('ChaveApiGuard (HTTP)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let chaveApiService: ChaveApiService;
  let registros: Map<number, any>;
  let tenants: Record<number, any>;
  const tenantContext = { setTenant: jest.fn() };
  const registry = { ensureDataSource: jest.fn() };

  const tokenDe = (dados: object) =>
    jwtService.sign({
      sub: 1,
      tenantId: 1,
      schema: 'tenant_1',
      permissions: [],
      isOwner: false,
      ...dados,
    });

  beforeEach(async () => {
    jest.clearAllMocks();
    registros = new Map();
    tenants = {
      1: { id: 1, schemaName: 'tenant_1', ativo: true },
      2: { id: 2, schemaName: 'tenant_2', ativo: true },
    };

    const module = await Test.createTestingModule({
      imports: [JwtModule.register({ secret: 'segredo-de-teste' })],
      controllers: [
        ChaveApiController,
        CrachaRfidController,
        ControlePontoController,
        ContagemClienteController,
      ],
      providers: [
        ChaveApiService,
        {
          provide: CHAVE_API_REPOSITORY,
          useValue: {
            substituir: async (data: any) => registros.set(data.tenantId, data),
            findByTenantId: async (id: number) => registros.get(id) ?? null,
            findByHash: async (hash: string) =>
              [...registros.values()].find(
                (registro) => registro.chaveHash === hash,
              ) ?? null,
          },
        },
        {
          provide: TENANT_REPOSITORY,
          useValue: { findById: async (id: number) => tenants[id] ?? null },
        },
        { provide: TenantContextService, useValue: tenantContext },
        { provide: TenantConnectionRegistryService, useValue: registry },
        {
          provide: CrachaRfidService,
          useValue: {
            create: async () => ({ id: 1, nome: 'Maria' }),
            findAll: async () => [],
          },
        },
        {
          provide: ControlePontoService,
          useValue: {
            baterPonto: async () => ({
              id: 1,
              idCracha: 1,
              timestamp: new Date(),
            }),
          },
        },
        {
          provide: ContagemClienteService,
          useValue: { add: async () => true },
        },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: PermissionGuard },
      ],
    }).compile();

    app = module.createNestApplication();
    await app.init();
    jwtService = module.get(JwtService);
    chaveApiService = module.get(ChaveApiService);
  });

  afterEach(() => app.close());

  describe.each(ROTAS_EXTERNAS)('POST %s', (rota) => {
    it('should route to the tenant that owns the key, ignoring the payload', async () => {
      await chaveApiService.gerar(1);
      const { chave } = await chaveApiService.gerar(2);

      await request(app.getHttpServer())
        .post(rota)
        .set('X-API-Key', chave)
        .send({ tenantId: 1, schema: 'tenant_1' })
        .expect(201);

      expect(registry.ensureDataSource.mock.calls).toEqual([['tenant_2']]);
      expect(tenantContext.setTenant.mock.calls).toEqual([
        [{ schema: 'tenant_2', tenantId: 2 }],
      ]);
    });

    it('should reject requests without a key, even with an owner JWT', async () => {
      await request(app.getHttpServer())
        .post(rota)
        .set('Authorization', `Bearer ${tokenDe({ isOwner: true })}`)
        .expect(401);
      expect(tenantContext.setTenant).not.toHaveBeenCalled();
    });

    it('should reject an unknown key', async () => {
      await request(app.getHttpServer())
        .post(rota)
        .set('X-API-Key', 'mbk_invalida')
        .expect(401);
      expect(tenantContext.setTenant).not.toHaveBeenCalled();
    });

    it('should reject the previous key after a new one is generated', async () => {
      const antiga = await chaveApiService.gerar(1);
      const nova = await chaveApiService.gerar(1);
      await request(app.getHttpServer())
        .post(rota)
        .set('X-API-Key', antiga.chave)
        .expect(401);
      await request(app.getHttpServer())
        .post(rota)
        .set('X-API-Key', nova.chave)
        .send({})
        .expect(201);
    });

    it('should reject the key of an inactive tenant', async () => {
      const { chave } = await chaveApiService.gerar(1);
      tenants[1].ativo = false;
      await request(app.getHttpServer())
        .post(rota)
        .set('X-API-Key', chave)
        .expect(401);
    });
  });

  it.each([...ROTAS_EXTERNAS, '/chave-api'])(
    'should not accept the key on GET %s',
    async (rota) => {
      const { chave } = await chaveApiService.gerar(1);
      await request(app.getHttpServer())
        .get(rota)
        .set('X-API-Key', chave)
        .expect(401);
    },
  );

  it('should not let the key generate another key', async () => {
    const { chave } = await chaveApiService.gerar(1);
    await request(app.getHttpServer())
      .post('/chave-api')
      .set('X-API-Key', chave)
      .expect(401);
  });

  it('should keep JWT and permission validation on the internal GET', async () => {
    const get = (dados: object) =>
      request(app.getHttpServer())
        .get('/cracha-rfid')
        .set('Authorization', `Bearer ${tokenDe(dados)}`);
    await get({}).expect(403);
    await get({ permissions: ['cracha-rfid:listar'] }).expect(200);
  });

  it('should let only the owner manage the key', async () => {
    const naoDono = `Bearer ${tokenDe({ permissions: ['loja:editar', 'loja:criar'] })}`;
    await request(app.getHttpServer())
      .get('/chave-api')
      .set('Authorization', naoDono)
      .expect(403);
    await request(app.getHttpServer())
      .post('/chave-api')
      .set('Authorization', naoDono)
      .expect(403);
    expect(registros.size).toBe(0);

    const dono = `Bearer ${tokenDe({ isOwner: true })}`;
    const { body } = await request(app.getHttpServer())
      .post('/chave-api')
      .set('Authorization', dono)
      .expect(201)
      .expect('Cache-Control', 'no-store');
    expect(body.chave).toMatch(/^mbk_/);
    expect([...registros.keys()]).toEqual([1]);
  });
});
