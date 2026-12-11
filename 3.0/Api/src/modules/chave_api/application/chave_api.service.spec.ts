import { UnauthorizedException } from '@nestjs/common';
import * as crypto from 'crypto';
import { ChaveApiService } from './chave_api.service';

const sha256 = (valor: string) =>
  crypto.createHash('sha256').update(valor).digest('hex');

describe('ChaveApiService', () => {
  let repository: any;
  let tenantRepository: any;
  let service: ChaveApiService;

  beforeEach(() => {
    repository = {
      substituir: jest.fn(),
      findByTenantId: jest.fn(),
      findByHash: jest.fn(),
    };
    tenantRepository = { findById: jest.fn() };
    service = new ChaveApiService(repository, tenantRepository);
  });

  it('should persist only the hash and return the raw key once', async () => {
    const gerada = await service.gerar(2);

    expect(gerada.chave).toMatch(/^mbk_[0-9a-f]{64}$/);
    expect(gerada.prefixo).toBe(gerada.chave.slice(0, 12));
    expect(repository.substituir).toHaveBeenCalledWith({
      tenantId: 2,
      chaveHash: sha256(gerada.chave),
      prefixo: gerada.prefixo,
      criadoEm: gerada.criadoEm,
    });
  });

  it('should generate a different key each time', async () => {
    const primeira = await service.gerar(2);
    const segunda = await service.gerar(2);
    expect(primeira.chave).not.toBe(segunda.chave);
  });

  it('should find the key of a tenant', async () => {
    const registro = { id: 1 };
    repository.findByTenantId.mockResolvedValue(registro);
    await expect(service.findByTenantId(2)).resolves.toBe(registro);
    expect(repository.findByTenantId).toHaveBeenCalledWith(2);
  });

  it('should resolve the tenant that owns the key', async () => {
    const tenant = { id: 2, schemaName: 'tenant_2', ativo: true };
    repository.findByHash.mockResolvedValue({ tenantId: 2 });
    tenantRepository.findById.mockResolvedValue(tenant);

    await expect(service.autenticar('mbk_abc')).resolves.toBe(tenant);
    expect(repository.findByHash).toHaveBeenCalledWith(sha256('mbk_abc'));
    expect(tenantRepository.findById).toHaveBeenCalledWith(2);
  });

  it('should reject an unknown key', async () => {
    repository.findByHash.mockResolvedValue(null);
    await expect(service.autenticar('mbk_abc')).rejects.toThrow(
      UnauthorizedException,
    );
    expect(tenantRepository.findById).not.toHaveBeenCalled();
  });

  it.each([null, { id: 2, schemaName: 'tenant_2', ativo: false }])(
    'should reject a key whose tenant is missing or inactive',
    async (tenant) => {
      repository.findByHash.mockResolvedValue({ tenantId: 2 });
      tenantRepository.findById.mockResolvedValue(tenant);
      await expect(service.autenticar('mbk_abc')).rejects.toThrow(
        UnauthorizedException,
      );
    },
  );
});
