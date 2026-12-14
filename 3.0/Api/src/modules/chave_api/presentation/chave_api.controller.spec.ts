import { JwtPayload } from '../../auth/domain/jwt-payload';
import { ChaveApiController } from './chave_api.controller';

describe('ChaveApiController', () => {
  const user = {
    sub: 1,
    tenantId: 10,
    schema: 'tenant_10',
    permissions: [],
    isOwner: true,
  } as JwtPayload;
  let service: any;
  let controller: ChaveApiController;

  beforeEach(() => {
    service = { findByTenantId: jest.fn(), gerar: jest.fn() };
    controller = new ChaveApiController(service);
  });

  it('should return the current key without exposing its hash', async () => {
    const criadoEm = new Date();
    service.findByTenantId.mockResolvedValue({
      id: 1,
      tenantId: 10,
      chaveHash: 'hash',
      prefixo: 'mbk_12345678',
      criadoEm,
    });
    await expect(controller.find(user)).resolves.toEqual({
      prefixo: 'mbk_12345678',
      criadoEm,
    });
    expect(service.findByTenantId).toHaveBeenCalledWith(10);
  });

  it('should return null when the tenant has no key', async () => {
    service.findByTenantId.mockResolvedValue(null);
    await expect(controller.find(user)).resolves.toBeNull();
  });

  it('should generate a key scoped to the current tenant', async () => {
    const gerada = {
      chave: 'mbk_abc',
      prefixo: 'mbk_abc',
      criadoEm: new Date(),
    };
    service.gerar.mockResolvedValue(gerada);
    await expect(controller.gerar(user)).resolves.toBe(gerada);
    expect(service.gerar).toHaveBeenCalledWith(10);
  });
});
