import { ChaveApiTypeOrmRepository } from './chave_api.repository';

describe('ChaveApiTypeOrmRepository', () => {
  let typeOrmRepository: any;
  let repository: ChaveApiTypeOrmRepository;

  beforeEach(() => {
    typeOrmRepository = { upsert: jest.fn(), findOne: jest.fn() };
    repository = new ChaveApiTypeOrmRepository(typeOrmRepository);
  });

  it('should replace the key of the tenant', async () => {
    const data = {
      tenantId: 2,
      chaveHash: 'hash',
      prefixo: 'mbk_12345678',
      criadoEm: new Date(),
    };
    await expect(repository.substituir(data)).resolves.toBeUndefined();
    expect(typeOrmRepository.upsert).toHaveBeenCalledWith(data, ['tenantId']);
  });

  it('should find by tenant', async () => {
    const registro = { id: 1 };
    typeOrmRepository.findOne.mockResolvedValue(registro);
    await expect(repository.findByTenantId(2)).resolves.toBe(registro);
    expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
      where: { tenantId: 2 },
    });
  });

  it('should find by hash', async () => {
    const registro = { id: 1 };
    typeOrmRepository.findOne.mockResolvedValue(registro);
    await expect(repository.findByHash('hash')).resolves.toBe(registro);
    expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
      where: { chaveHash: 'hash' },
    });
  });
});
