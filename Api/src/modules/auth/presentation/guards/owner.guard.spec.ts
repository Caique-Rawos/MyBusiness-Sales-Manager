import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { OwnerGuard } from './owner.guard';

function buildContext(user?: any): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('OwnerGuard', () => {
  const guard = new OwnerGuard();

  it('should allow the owner', () => {
    expect(guard.canActivate(buildContext({ isOwner: true }))).toBe(true);
  });

  it.each([undefined, {}, { isOwner: false, permissions: ['loja:editar'] }])(
    'should reject anyone else',
    (user) => {
      expect(() => guard.canActivate(buildContext(user))).toThrow(
        ForbiddenException,
      );
    },
  );
});
