import { NotFoundException } from '@nestjs/common';
import { TenantRepository } from '../domain/tenant.repository';
import { TenantService } from './tenant.service';

describe('TenantService', () => {
  let repository: jest.Mocked<TenantRepository>;
  let service: TenantService;

  beforeEach(() => {
    repository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAllAtivos: jest.fn(),
    };
    service = new TenantService(repository);
  });

  it('should change the store currency', async () => {
    repository.findById.mockResolvedValue({ id: 10, moeda: 'BRL' } as never);
    repository.update.mockResolvedValue({ id: 10, moeda: 'EUR' } as never);

    await expect(service.alterarMoeda(10, 'EUR')).resolves.toBe('EUR');
    expect(repository.update).toHaveBeenCalledWith(10, { moeda: 'EUR' });
  });

  it('should throw NotFoundException when the store does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.alterarMoeda(99, 'USD')).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });
});
