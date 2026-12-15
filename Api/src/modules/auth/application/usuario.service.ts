import { userError } from '../../../shared/errors/user-error';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from '../domain/jwt-payload';
import { PAPEL_REPOSITORY, PapelRepository } from '../domain/papel.repository';
import { USUARIO_REPOSITORY, UsuarioRepository } from '../domain/usuario.repository';
import { UsuarioComPapeis } from '../domain/usuario';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { PERMISSOES } from './permission-catalog';

@Injectable()
export class UsuarioService {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepository,
    @Inject(PAPEL_REPOSITORY)
    private readonly papelRepository: PapelRepository,
  ) {}

  async create(dto: CreateUsuarioDto, currentUser: JwtPayload): Promise<UsuarioComPapeis> {
    const { tenantId } = currentUser;
    const existing = await this.usuarioRepository.findByEmailComPermissoes(dto.email);
    if (existing) {
      throw new ConflictException('Email is already in use');
    }

    const papelIds = this.podeAtribuirPapeis(currentUser)
      ? await this.validarPapeisDoTenant(dto.papelIds, tenantId)
      : [];

    const senhaHash = await bcrypt.hash(dto.senha, 10);
    const usuario = await this.usuarioRepository.create({
      nome: dto.nome,
      email: dto.email,
      senhaHash,
      tenantId,
    });

    if (papelIds.length > 0) {
      await this.usuarioRepository.setPapeis(usuario.id, papelIds);
      return (await this.usuarioRepository.findByIdComPapeis(usuario.id))!;
    }

    return { ...usuario, papeis: [] };
  }

  async findAllByTenant(tenantId: number): Promise<UsuarioComPapeis[]> {
    return this.usuarioRepository.findAllByTenantId(tenantId);
  }

  async updatePapeis(id: number, papelIds: number[], currentUser: JwtPayload): Promise<void> {
    if (!this.podeAtribuirPapeis(currentUser)) {
      throw new ForbiddenException(userError('INSUFFICIENT_PERMISSION'));
    }

    const usuario = await this.usuarioRepository.findByIdAndTenantId(id, currentUser.tenantId);
    if (!usuario) {
      throw new NotFoundException(userError('USER_NOT_FOUND'));
    }

    if (usuario.id === currentUser.sub) {
      throw new BadRequestException(userError('CANNOT_CHANGE_OWN_ROLES'));
    }

    const idsValidos = await this.validarPapeisDoTenant(papelIds, currentUser.tenantId);
    await this.usuarioRepository.setPapeis(id, idsValidos);
  }

  async remove(id: number, tenantId: number, currentUserId: number): Promise<void> {
    const usuario = await this.usuarioRepository.findByIdAndTenantId(id, tenantId);
    if (!usuario) {
      throw new NotFoundException(userError('USER_NOT_FOUND'));
    }

    if (usuario.isOwner) {
      throw new BadRequestException('The store owner cannot be deleted');
    }

    if (usuario.id === currentUserId) {
      throw new BadRequestException('You cannot delete your own user');
    }

    await this.usuarioRepository.delete(id);
  }

  async existsByPapelId(papelId: number): Promise<boolean> {
    return this.usuarioRepository.existsByPapelId(papelId);
  }

  private podeAtribuirPapeis({ isOwner, permissions }: JwtPayload): boolean {
    return (
      isOwner ||
      (permissions.includes(PERMISSOES.USUARIO.editar) &&
        permissions.includes(PERMISSOES.PAPEL.listar))
    );
  }

  private async validarPapeisDoTenant(papelIds: number[], tenantId: number): Promise<number[]> {
    const ids = [...new Set(papelIds)];
    if (ids.length === 0) {
      return ids;
    }

    const encontrados = await this.papelRepository.countByIdsAndTenantId(ids, tenantId);
    if (encontrados !== ids.length) {
      throw new BadRequestException(userError('INVALID_ROLE'));
    }
    return ids;
  }
}
