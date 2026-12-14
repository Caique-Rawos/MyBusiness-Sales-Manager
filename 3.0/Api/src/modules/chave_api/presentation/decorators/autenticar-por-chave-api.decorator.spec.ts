import { GUARDS_METADATA } from '@nestjs/common/constants';
import { IS_PUBLIC_KEY } from '../../../auth/presentation/decorators/public.decorator';
import { ChaveApiGuard } from '../guards/chave-api.guard';
import { AutenticarPorChaveApi } from './autenticar-por-chave-api.decorator';

describe('AutenticarPorChaveApi', () => {
  class Controller {
    @AutenticarPorChaveApi()
    rota() {}
  }

  it('should skip the JWT only together with the ChaveApiGuard', () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, Controller.prototype.rota)).toBe(
      true,
    );
    expect(
      Reflect.getMetadata(GUARDS_METADATA, Controller.prototype.rota),
    ).toEqual([ChaveApiGuard]);
  });
});
