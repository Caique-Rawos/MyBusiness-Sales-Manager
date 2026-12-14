import { ContagemClienteOrmEntity } from './contagem_cliente.entity';
import { ClienteTypeOrmRepository } from './contagem_cliente.repository';

describe('ClienteTypeOrmRepository', () => {
  let typeOrmRepository: any;
  let manager: any;
  let repository: ClienteTypeOrmRepository;

  beforeEach(() => {
    manager = { query: jest.fn(), increment: jest.fn(), insert: jest.fn() };
    typeOrmRepository = {
      findOne: jest.fn(),
      manager: { transaction: jest.fn((fn: any) => fn(manager)) },
    };
    const tenantContext: any = { getRepository: jest.fn().mockReturnValue(typeOrmRepository) };
    repository = new ClienteTypeOrmRepository(tenantContext);
  });

  it('should lock and increment the entry of today', async () => {
    manager.increment.mockResolvedValue({ affected: 1 });
    await repository.incrementarHoje();
    expect(manager.query).toHaveBeenCalledWith(expect.stringContaining('pg_advisory_xact_lock'));
    expect(manager.increment).toHaveBeenCalledWith(
      ContagemClienteOrmEntity,
      { data: expect.anything() },
      'contagem',
      1,
    );
    expect(manager.insert).not.toHaveBeenCalled();
  });

  it('should create the entry when it is the first of the day', async () => {
    manager.increment.mockResolvedValue({ affected: 0 });
    await repository.incrementarHoje();
    expect(manager.insert).toHaveBeenCalledWith(ContagemClienteOrmEntity, {
      contagem: 1,
      data: expect.any(Date),
    });
  });

  it('should findToday entity', async () => {
    const data = { id: 1, contagem: 2, data: new Date() };
    typeOrmRepository.findOne.mockResolvedValue(data);
    await expect(repository.findToday()).resolves.toEqual(data);
  });
});
