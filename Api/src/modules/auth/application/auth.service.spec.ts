import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

jest.mock('bcrypt');

describe('AuthService', () => {
  let usuarioRepository: any;
  let refreshTokenRepository: any;
  let tenantRepository: any;
  let jwtService: any;
  let service: AuthService;

  const usuario = {
    id: 1,
    nome: 'Fulano',
    email: 'fulano@teste.com',
    senhaHash: 'hash',
    tenantId: 10,
    ativo: true,
    isOwner: false,
    isConvidado: false,
    permissions: ['venda:listar'],
  } as any;

  const tenant = { id: 10, schemaName: 'tenant_10', ativo: true, moeda: 'USD' } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    usuarioRepository = {
      findByEmailComPermissoes: jest.fn(),
      findByIdComPermissoes: jest.fn(),
      findConvidadoComPermissoes: jest.fn(),
      findByIdAndTenantId: jest.fn(),
      updateSenhaHash: jest.fn(),
    };
    refreshTokenRepository = {
      create: jest.fn().mockResolvedValue({ id: 1 }),
      findByTokenHash: jest.fn(),
      revogar: jest.fn().mockResolvedValue(undefined),
      revogarTodosDoUsuario: jest.fn(),
    };
    tenantRepository = { findById: jest.fn() };
    jwtService = { signAsync: jest.fn().mockResolvedValue('signed.jwt') };
    service = new AuthService(usuarioRepository, refreshTokenRepository, tenantRepository, jwtService);
  });

  describe('login', () => {
    it('should issue tokens when credentials are valid', async () => {
      usuarioRepository.findByEmailComPermissoes.mockResolvedValue(usuario);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      tenantRepository.findById.mockResolvedValue(tenant);

      const result = await service.login('fulano@teste.com', 'senha123');

      expect(result.accessToken).toBe('signed.jwt');
      expect(result.refreshToken).toEqual(expect.any(String));
      expect(result.usuario).toEqual({
        id: 1,
        nome: 'Fulano',
        email: 'fulano@teste.com',
        permissions: ['venda:listar'],
        isOwner: false,
        isConvidado: false,
      });
      expect(result.tenant).toEqual({ id: 10, schema: 'tenant_10', moeda: 'USD' });
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 1,
        tenantId: 10,
        schema: 'tenant_10',
        permissions: ['venda:listar'],
        isOwner: false,
      });
      expect(refreshTokenRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ usuarioId: 1 }),
      );
    });

    it('should throw when usuario is not found', async () => {
      usuarioRepository.findByEmailComPermissoes.mockResolvedValue(null);
      await expect(service.login('x@x.com', 'senha')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw when usuario is inactive', async () => {
      usuarioRepository.findByEmailComPermissoes.mockResolvedValue({ ...usuario, ativo: false });
      await expect(service.login('fulano@teste.com', 'senha')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw when senha is invalid', async () => {
      usuarioRepository.findByEmailComPermissoes.mockResolvedValue(usuario);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      await expect(service.login('fulano@teste.com', 'errada')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw when tenant is not found', async () => {
      usuarioRepository.findByEmailComPermissoes.mockResolvedValue(usuario);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      tenantRepository.findById.mockResolvedValue(null);
      await expect(service.login('fulano@teste.com', 'senha123')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw when tenant is inactive', async () => {
      usuarioRepository.findByEmailComPermissoes.mockResolvedValue(usuario);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      tenantRepository.findById.mockResolvedValue({ ...tenant, ativo: false });
      await expect(service.login('fulano@teste.com', 'senha123')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('loginConvidado', () => {
    const convidado = { ...usuario, isOwner: true, isConvidado: true };

    it('should issue tokens without a password', async () => {
      usuarioRepository.findConvidadoComPermissoes.mockResolvedValue(convidado);
      tenantRepository.findById.mockResolvedValue(tenant);

      const result = await service.loginConvidado();

      expect(result.accessToken).toBe('signed.jwt');
      expect(result.usuario.isConvidado).toBe(true);
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it.each([null, { ...convidado, ativo: false }])('should reject a missing or inactive convidado', async (valor) => {
      usuarioRepository.findConvidadoComPermissoes.mockResolvedValue(valor);
      await expect(service.loginConvidado()).rejects.toThrow(UnauthorizedException);
    });

    it.each([null, { ...tenant, ativo: false }])('should reject a missing or inactive tenant', async (valor) => {
      usuarioRepository.findConvidadoComPermissoes.mockResolvedValue(convidado);
      tenantRepository.findById.mockResolvedValue(valor);
      await expect(service.loginConvidado()).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refresh', () => {
    const stored = {
      id: 5,
      usuarioId: 1,
      tokenHash: 'hash',
      expiraEm: new Date(Date.now() + 60_000),
      revogadoEm: null,
    };

    it('should rotate tokens when refresh token is valid', async () => {
      refreshTokenRepository.findByTokenHash.mockResolvedValue(stored);
      usuarioRepository.findByIdComPermissoes.mockResolvedValue(usuario);
      tenantRepository.findById.mockResolvedValue(tenant);

      const result = await service.refresh('raw-token');

      expect(refreshTokenRepository.revogar).toHaveBeenCalledWith(5);
      expect(result.accessToken).toBe('signed.jwt');
    });

    it('should throw when stored token is not found', async () => {
      refreshTokenRepository.findByTokenHash.mockResolvedValue(null);
      await expect(service.refresh('raw-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw when stored token was already revoked', async () => {
      refreshTokenRepository.findByTokenHash.mockResolvedValue({ ...stored, revogadoEm: new Date() });
      await expect(service.refresh('raw-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw when stored token is expired', async () => {
      refreshTokenRepository.findByTokenHash.mockResolvedValue({
        ...stored,
        expiraEm: new Date(Date.now() - 60_000),
      });
      await expect(service.refresh('raw-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw when usuario no longer exists or is inactive', async () => {
      refreshTokenRepository.findByTokenHash.mockResolvedValue(stored);
      usuarioRepository.findByIdComPermissoes.mockResolvedValue(null);
      await expect(service.refresh('raw-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw when tenant is inactive on refresh', async () => {
      refreshTokenRepository.findByTokenHash.mockResolvedValue(stored);
      usuarioRepository.findByIdComPermissoes.mockResolvedValue(usuario);
      tenantRepository.findById.mockResolvedValue({ ...tenant, ativo: false });
      await expect(service.refresh('raw-token')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('alterarSenha', () => {
    beforeEach(() => {
      usuarioRepository.findByIdComPermissoes.mockResolvedValue(usuario);
      tenantRepository.findById.mockResolvedValue(tenant);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (bcrypt.hash as jest.Mock).mockResolvedValue('novo-hash');
    });

    it('should change the password, revoke old sessions and only then issue a new one', async () => {
      const result = await service.alterarSenha(1, 'atual', 'nova123');

      expect(bcrypt.compare).toHaveBeenCalledWith('atual', 'hash');
      expect(usuarioRepository.updateSenhaHash).toHaveBeenCalledWith(1, 'novo-hash');
      expect(refreshTokenRepository.revogarTodosDoUsuario).toHaveBeenCalledWith(1);
      expect(refreshTokenRepository.revogarTodosDoUsuario.mock.invocationCallOrder[0]).toBeLessThan(
        refreshTokenRepository.create.mock.invocationCallOrder[0],
      );
      expect(result.refreshToken).toEqual(expect.any(String));
    });

    it('should never change the password of the convidado', async () => {
      usuarioRepository.findByIdComPermissoes.mockResolvedValue({ ...usuario, isConvidado: true });
      await expect(service.alterarSenha(1, 'atual', 'nova123')).rejects.toThrow(ForbiddenException);
      expect(usuarioRepository.updateSenhaHash).not.toHaveBeenCalled();
      expect(refreshTokenRepository.revogarTodosDoUsuario).not.toHaveBeenCalled();
    });

    it('should reject a wrong current password without changing anything', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      await expect(service.alterarSenha(1, 'errada', 'nova123')).rejects.toThrow(BadRequestException);
      expect(usuarioRepository.updateSenhaHash).not.toHaveBeenCalled();
      expect(refreshTokenRepository.revogarTodosDoUsuario).not.toHaveBeenCalled();
    });

    it.each([null, { ...usuario, ativo: false }])('should reject a missing or inactive usuario', async (valor) => {
      usuarioRepository.findByIdComPermissoes.mockResolvedValue(valor);
      await expect(service.alterarSenha(1, 'atual', 'nova123')).rejects.toThrow(UnauthorizedException);
    });

    it.each([null, { ...tenant, ativo: false }])('should reject a missing or inactive tenant', async (valor) => {
      tenantRepository.findById.mockResolvedValue(valor);
      await expect(service.alterarSenha(1, 'atual', 'nova123')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('redefinirSenha', () => {
    it('should change the password and revoke every session of the target', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('novo-hash');
      usuarioRepository.findByIdAndTenantId.mockResolvedValue({ id: 2 });
      await service.redefinirSenha(2, 10, 1, 'nova123');
      expect(usuarioRepository.findByIdAndTenantId).toHaveBeenCalledWith(2, 10);
      expect(usuarioRepository.updateSenhaHash).toHaveBeenCalledWith(2, 'novo-hash');
      expect(refreshTokenRepository.revogarTodosDoUsuario).toHaveBeenCalledWith(2);
    });

    it('should never reset the password of the convidado', async () => {
      usuarioRepository.findByIdAndTenantId.mockResolvedValue({ id: 2, isConvidado: true });
      await expect(service.redefinirSenha(2, 10, 1, 'nova123')).rejects.toThrow(ForbiddenException);
      expect(usuarioRepository.updateSenhaHash).not.toHaveBeenCalled();
    });

    it('should not reach a usuario of another tenant', async () => {
      usuarioRepository.findByIdAndTenantId.mockResolvedValue(null);
      await expect(service.redefinirSenha(2, 10, 1, 'nova123')).rejects.toThrow(NotFoundException);
      expect(usuarioRepository.updateSenhaHash).not.toHaveBeenCalled();
    });

    it('should not let the owner skip the current password for themselves', async () => {
      usuarioRepository.findByIdAndTenantId.mockResolvedValue({ id: 1 });
      await expect(service.redefinirSenha(1, 10, 1, 'nova123')).rejects.toThrow(BadRequestException);
      expect(usuarioRepository.updateSenhaHash).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should revoke the stored refresh token when found', async () => {
      refreshTokenRepository.findByTokenHash.mockResolvedValue({ id: 9 });
      await expect(service.logout('raw-token')).resolves.toBeUndefined();
      expect(refreshTokenRepository.revogar).toHaveBeenCalledWith(9);
    });

    it('should do nothing when no stored token is found', async () => {
      refreshTokenRepository.findByTokenHash.mockResolvedValue(null);
      await expect(service.logout('raw-token')).resolves.toBeUndefined();
      expect(refreshTokenRepository.revogar).not.toHaveBeenCalled();
    });
  });
});
