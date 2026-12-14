import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from '../domain/jwt-payload';
import { UsuarioService } from './usuario.service';

jest.mock('bcrypt');

describe('UsuarioService', () => {
  const dono: JwtPayload = { sub: 2, tenantId: 10, schema: 'tenant_10', permissions: [], isOwner: true };
  const comPermissoes = (...permissions: string[]): JwtPayload => ({ ...dono, isOwner: false, permissions });
  const insuficientes = [comPermissoes(), comPermissoes('usuario:editar'), comPermissoes('papel:listar')];

  let repository: any;
  let papelRepository: any;
  let service: UsuarioService;

  beforeEach(() => {
    jest.clearAllMocks();
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-senha');
    repository = {
      findByEmailComPermissoes: jest.fn(),
      create: jest.fn(),
      setPapeis: jest.fn(),
      findByIdComPapeis: jest.fn(),
      findAllByTenantId: jest.fn(),
      findByIdAndTenantId: jest.fn(),
      delete: jest.fn(),
      existsByPapelId: jest.fn(),
    };
    papelRepository = { countByIdsAndTenantId: jest.fn(async (ids: number[]) => ids.length) };
    service = new UsuarioService(repository, papelRepository);
  });

  describe('create', () => {
    it('should throw ConflictException when e-mail is already in use', async () => {
      repository.findByEmailComPermissoes.mockResolvedValue({ id: 1 });
      const dto = { nome: 'A', email: 'a@a.com', senha: 'senha123', papelIds: [] } as any;
      await expect(service.create(dto, dono)).rejects.toThrow(ConflictException);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('should create usuario without papeis when papelIds is empty', async () => {
      repository.findByEmailComPermissoes.mockResolvedValue(null);
      const created = { id: 2, nome: 'A', email: 'a@a.com' };
      repository.create.mockResolvedValue(created);
      const dto = { nome: 'A', email: 'a@a.com', senha: 'senha123', papelIds: [] } as any;

      const result = await service.create(dto, dono);

      expect(bcrypt.hash).toHaveBeenCalledWith('senha123', 10);
      expect(repository.create).toHaveBeenCalledWith({
        nome: 'A',
        email: 'a@a.com',
        senhaHash: 'hashed-senha',
        tenantId: 10,
      });
      expect(repository.setPapeis).not.toHaveBeenCalled();
      expect(result).toEqual({ ...created, papeis: [] });
    });

    it('should attach papeis and return usuario with papeis when papelIds is not empty', async () => {
      repository.findByEmailComPermissoes.mockResolvedValue(null);
      const created = { id: 3, nome: 'B', email: 'b@b.com' };
      repository.create.mockResolvedValue(created);
      const comPapeis = { ...created, papeis: [{ id: 1, nome: 'Admin' }] };
      repository.findByIdComPapeis.mockResolvedValue(comPapeis);
      const dto = { nome: 'B', email: 'b@b.com', senha: 'senha123', papelIds: [1] } as any;

      const result = await service.create(dto, dono);

      expect(repository.setPapeis).toHaveBeenCalledWith(3, [1]);
      expect(result).toBe(comPapeis);
    });

    it('should not create the usuario when a papel belongs to another tenant', async () => {
      repository.findByEmailComPermissoes.mockResolvedValue(null);
      papelRepository.countByIdsAndTenantId.mockResolvedValue(1);
      const dto = { nome: 'B', email: 'b@b.com', senha: 'senha123', papelIds: [1, 2] } as any;

      await expect(service.create(dto, dono)).rejects.toThrow(BadRequestException);
      expect(papelRepository.countByIdsAndTenantId).toHaveBeenCalledWith([1, 2], 10);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it.each(insuficientes)('should ignore papelIds when the creator cannot assign papeis', async (criador) => {
      repository.findByEmailComPermissoes.mockResolvedValue(null);
      const created = { id: 4, nome: 'C', email: 'c@c.com' };
      repository.create.mockResolvedValue(created);
      const dto = { nome: 'C', email: 'c@c.com', senha: 'senha123', papelIds: [1] } as any;

      await expect(service.create(dto, criador)).resolves.toEqual({ ...created, papeis: [] });
      expect(repository.setPapeis).not.toHaveBeenCalled();
    });
  });

  it('should find all usuarios by tenant', async () => {
    const expected = [{ id: 1 }] as any;
    repository.findAllByTenantId.mockResolvedValue(expected);
    await expect(service.findAllByTenant(10)).resolves.toBe(expected);
    expect(repository.findAllByTenantId).toHaveBeenCalledWith(10);
  });

  describe('updatePapeis', () => {
    it('should throw NotFoundException when usuario does not exist in tenant', async () => {
      repository.findByIdAndTenantId.mockResolvedValue(null);
      await expect(service.updatePapeis(1, [1, 2], dono)).rejects.toThrow(NotFoundException);
      expect(repository.setPapeis).not.toHaveBeenCalled();
    });

    it('should update papeis when usuario exists', async () => {
      repository.findByIdAndTenantId.mockResolvedValue({ id: 1 });
      await service.updatePapeis(1, [1, 2], dono);
      expect(repository.setPapeis).toHaveBeenCalledWith(1, [1, 2]);
    });

    it('should update papeis with usuario:editar and papel:listar', async () => {
      repository.findByIdAndTenantId.mockResolvedValue({ id: 1 });
      await service.updatePapeis(1, [1], comPermissoes('usuario:editar', 'papel:listar'));
      expect(repository.findByIdAndTenantId).toHaveBeenCalledWith(1, 10);
      expect(repository.setPapeis).toHaveBeenCalledWith(1, [1]);
    });

    it.each(insuficientes)('should throw ForbiddenException without both permissions', async (usuario) => {
      await expect(service.updatePapeis(1, [1], usuario)).rejects.toThrow(ForbiddenException);
      expect(repository.setPapeis).not.toHaveBeenCalled();
    });

    it('should reject a papel of another tenant without changing anything', async () => {
      repository.findByIdAndTenantId.mockResolvedValue({ id: 1 });
      papelRepository.countByIdsAndTenantId.mockResolvedValue(0);
      await expect(service.updatePapeis(1, [7], dono)).rejects.toThrow(BadRequestException);
      expect(papelRepository.countByIdsAndTenantId).toHaveBeenCalledWith([7], 10);
      expect(repository.setPapeis).not.toHaveBeenCalled();
    });

    it('should accept repeated ids and an empty list', async () => {
      repository.findByIdAndTenantId.mockResolvedValue({ id: 1 });
      await service.updatePapeis(1, [3, 3], dono);
      expect(papelRepository.countByIdsAndTenantId).toHaveBeenCalledWith([3], 10);
      expect(repository.setPapeis).toHaveBeenLastCalledWith(1, [3]);
      await service.updatePapeis(1, [], dono);
      expect(papelRepository.countByIdsAndTenantId).toHaveBeenCalledTimes(1);
      expect(repository.setPapeis).toHaveBeenLastCalledWith(1, []);
    });

    it('should throw BadRequestException when the usuario targets themselves', async () => {
      repository.findByIdAndTenantId.mockResolvedValue({ id: 1 });
      await expect(service.updatePapeis(1, [1, 2], { ...dono, sub: 1 })).rejects.toThrow(BadRequestException);
      expect(repository.setPapeis).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should throw NotFoundException when usuario does not exist in tenant', async () => {
      repository.findByIdAndTenantId.mockResolvedValue(null);
      await expect(service.remove(1, 10, 2)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when trying to remove the owner', async () => {
      repository.findByIdAndTenantId.mockResolvedValue({ id: 1, isOwner: true });
      await expect(service.remove(1, 10, 2)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when user tries to remove themselves', async () => {
      repository.findByIdAndTenantId.mockResolvedValue({ id: 1, isOwner: false });
      await expect(service.remove(1, 10, 1)).rejects.toThrow(BadRequestException);
    });

    it('should delete usuario when none of the invariants are violated', async () => {
      repository.findByIdAndTenantId.mockResolvedValue({ id: 1, isOwner: false });
      await service.remove(1, 10, 2);
      expect(repository.delete).toHaveBeenCalledWith(1);
    });
  });

  it('should check if papel is referenced by any usuario', async () => {
    repository.existsByPapelId.mockResolvedValue(true);
    await expect(service.existsByPapelId(5)).resolves.toBe(true);
    expect(repository.existsByPapelId).toHaveBeenCalledWith(5);
  });
});
