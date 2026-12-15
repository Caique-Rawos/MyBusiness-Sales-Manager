import { Test, TestingModule } from '@nestjs/testing';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { AuthService } from '../application/auth.service';
import { UsuarioService } from '../application/usuario.service';
import { UsuarioController } from './usuario.controller';
import { PERMISSION_KEY } from './decorators/require-permission.decorator';
import { OwnerGuard } from './guards/owner.guard';
import { JwtPayload } from '../domain/jwt-payload';

describe('UsuarioController', () => {
  let controller: UsuarioController;
  let usuarioService: jest.Mocked<UsuarioService>;
  let authService: jest.Mocked<AuthService>;

  const user = { sub: 99, tenantId: 10, schema: 'tenant_10', permissions: [], isOwner: false } as JwtPayload;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsuarioController],
      providers: [
        {
          provide: UsuarioService,
          useValue: { create: jest.fn(), findAllByTenant: jest.fn(), updatePapeis: jest.fn(), remove: jest.fn() },
        },
        { provide: AuthService, useValue: { alterarSenha: jest.fn(), redefinirSenha: jest.fn() } },
      ],
    }).compile();

    controller = module.get(UsuarioController);
    usuarioService = module.get(UsuarioService);
    authService = module.get(AuthService);
  });

  it('should create a usuario and strip senhaHash from the response', async () => {
    usuarioService.create.mockResolvedValue({
      id: 1,
      nome: 'Fulano',
      email: 'a@a.com',
      senhaHash: 'super-secret-hash',
      papeis: [],
    } as any);

    const result = await controller.create({} as any, user);

    expect(usuarioService.create).toHaveBeenCalledWith({}, user);
    expect(result).not.toHaveProperty('senhaHash');
    expect(result).toEqual({ id: 1, nome: 'Fulano', email: 'a@a.com', papeis: [] });
  });

  it('should list usuarios stripping senhaHash from every item', async () => {
    usuarioService.findAllByTenant.mockResolvedValue([
      { id: 1, nome: 'A', email: 'a@a.com', senhaHash: 'hash-1', papeis: [] },
      { id: 2, nome: 'B', email: 'b@b.com', senhaHash: 'hash-2', papeis: [] },
    ] as any);

    const result = await controller.findAll(user);

    expect(usuarioService.findAllByTenant).toHaveBeenCalledWith(10);
    expect(result.every((u: any) => !('senhaHash' in u))).toBe(true);
  });

  it('should update papeis on behalf of the current user', async () => {
    usuarioService.updatePapeis.mockResolvedValue(undefined);
    await controller.updatePapeis(1, { papelIds: [1, 2] }, user);
    expect(usuarioService.updatePapeis).toHaveBeenCalledWith(1, [1, 2], user);
  });

  it('should restrict the password reset to the owner', () => {
    expect(Reflect.getMetadata(GUARDS_METADATA, UsuarioController.prototype.redefinirSenha)).toContain(OwnerGuard);
  });

  it('should require usuario:editar to update papeis', () => {
    expect(Reflect.getMetadata(PERMISSION_KEY, UsuarioController.prototype.updatePapeis)).toBe('usuario:editar');
  });

  it('should change the password of the logged user and renew the session cookie', async () => {
    authService.alterarSenha.mockResolvedValue({ refreshToken: 'novo-refresh' } as any);
    const res: any = { cookie: jest.fn() };

    await expect(
      controller.alterarSenha({ senhaAtual: 'atual', novaSenha: 'nova123' }, user, res),
    ).resolves.toBeUndefined();

    expect(authService.alterarSenha).toHaveBeenCalledWith(99, 'atual', 'nova123');
    expect(res.cookie).toHaveBeenCalledWith(
      'refresh_token',
      'novo-refresh',
      expect.objectContaining({ httpOnly: true, path: '/auth' }),
    );
  });

  it('should reset a password scoped to the current tenant and user', async () => {
    await controller.redefinirSenha(1, { novaSenha: 'nova123' }, user);
    expect(authService.redefinirSenha).toHaveBeenCalledWith(1, 10, 99, 'nova123');
  });

  it('should remove a usuario scoped to the current tenant and user', async () => {
    usuarioService.remove.mockResolvedValue(undefined);
    await controller.remove(1, user);
    expect(usuarioService.remove).toHaveBeenCalledWith(1, 10, 99);
  });
});
