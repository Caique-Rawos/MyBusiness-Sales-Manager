import { ArgumentMetadata, ValidationPipe } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { JwtPayload } from '../../auth/domain/jwt-payload';
import { OwnerGuard } from '../../auth/presentation/guards/owner.guard';
import { UpdateMoedaDto } from '../application/dto/update-moeda.dto';
import { TenantController } from './tenant.controller';

describe('TenantController', () => {
  const user = { sub: 1, tenantId: 10, schema: 'tenant_10', permissions: [], isOwner: true } as JwtPayload;
  let service: { alterarMoeda: jest.Mock };
  let controller: TenantController;

  beforeEach(() => {
    service = { alterarMoeda: jest.fn() };
    controller = new TenantController(service as never);
  });

  it('should change the currency of the logged-in store', async () => {
    service.alterarMoeda.mockResolvedValue('USD');

    await expect(controller.alterarMoeda(user, { moeda: 'USD' })).resolves.toEqual({ moeda: 'USD' });
    expect(service.alterarMoeda).toHaveBeenCalledWith(10, 'USD');
  });

  it('should only allow the store owner', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, TenantController.prototype.alterarMoeda);
    expect(guards).toContain(OwnerGuard);
  });

  it('should reject an unsupported currency', async () => {
    const pipe = new ValidationPipe({ whitelist: true, transform: true });
    const metadata: ArgumentMetadata = { type: 'body', metatype: UpdateMoedaDto };

    await expect(pipe.transform({ moeda: 'JPY' }, metadata)).rejects.toBeDefined();
    await expect(pipe.transform({ moeda: 'EUR' }, metadata)).resolves.toEqual({ moeda: 'EUR' });
  });
});
