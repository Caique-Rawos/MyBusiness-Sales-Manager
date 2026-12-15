import { Moeda } from '../../tenant/domain/moeda';
import { userError } from '../../../shared/errors/user-error';
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { REFRESH_TOKEN_REPOSITORY, RefreshTokenRepository } from '../domain/refresh-token.repository';
import { USUARIO_REPOSITORY, UsuarioRepository } from '../domain/usuario.repository';
import { Usuario, UsuarioComPermissoes } from '../domain/usuario';
import { JwtPayload } from '../domain/jwt-payload';
import { TENANT_REPOSITORY, TenantRepository } from '../../tenant/domain/tenant.repository';
import { Tenant } from '../../tenant/domain/tenant';

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  usuario: {
    id: number;
    nome: string;
    email: string;
    permissions: string[];
    isOwner: boolean;
    isConvidado: boolean;
  };
  tenant: { id: number; schema: string; moeda: Moeda };
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: RefreshTokenRepository,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, senha: string): Promise<AuthResult> {
    const usuario = await this.usuarioRepository.findByEmailComPermissoes(email);
    if (!usuario || !usuario.ativo) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tenant = await this.tenantRepository.findById(usuario.tenantId);
    if (!tenant || !tenant.ativo) {
      throw new UnauthorizedException('Store is inactive');
    }

    return this.issueTokens(usuario, tenant);
  }

  async loginConvidado(): Promise<AuthResult> {
    const usuario = await this.usuarioRepository.findConvidadoComPermissoes();
    if (!usuario || !usuario.ativo) {
      throw new UnauthorizedException('Guest access is unavailable');
    }

    const tenant = await this.tenantRepository.findById(usuario.tenantId);
    if (!tenant || !tenant.ativo) {
      throw new UnauthorizedException('Store is inactive');
    }

    return this.issueTokens(usuario, tenant);
  }

  async refresh(rawToken: string): Promise<AuthResult> {
    const tokenHash = this.hashToken(rawToken);
    const stored = await this.refreshTokenRepository.findByTokenHash(tokenHash);
    if (!stored || stored.revogadoEm || stored.expiraEm < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.refreshTokenRepository.revogar(stored.id);

    const usuario = await this.usuarioRepository.findByIdComPermissoes(stored.usuarioId);
    if (!usuario || !usuario.ativo) {
      throw new UnauthorizedException('Invalid user');
    }

    const tenant = await this.tenantRepository.findById(usuario.tenantId);
    if (!tenant || !tenant.ativo) {
      throw new UnauthorizedException('Store is inactive');
    }

    return this.issueTokens(usuario, tenant);
  }

  async logout(rawToken: string): Promise<void> {
    const tokenHash = this.hashToken(rawToken);
    const stored = await this.refreshTokenRepository.findByTokenHash(tokenHash);
    if (stored) {
      await this.refreshTokenRepository.revogar(stored.id);
    }
  }

  async alterarSenha(usuarioId: number, senhaAtual: string, novaSenha: string): Promise<AuthResult> {
    const usuario = await this.usuarioRepository.findByIdComPermissoes(usuarioId);
    if (!usuario || !usuario.ativo) {
      throw new UnauthorizedException('Invalid user');
    }

    const tenant = await this.tenantRepository.findById(usuario.tenantId);
    if (!tenant || !tenant.ativo) {
      throw new UnauthorizedException('Store is inactive');
    }

    const senhaValida = await bcrypt.compare(senhaAtual, usuario.senhaHash);
    if (!senhaValida) {
      throw new BadRequestException(userError('CURRENT_PASSWORD_INCORRECT'));
    }

    await this.trocarSenha(usuario, novaSenha);
    return this.issueTokens(usuario, tenant);
  }

  async redefinirSenha(
    id: number,
    tenantId: number,
    currentUserId: number,
    novaSenha: string,
  ): Promise<void> {
    const usuario = await this.usuarioRepository.findByIdAndTenantId(id, tenantId);
    if (!usuario) {
      throw new NotFoundException(userError('USER_NOT_FOUND'));
    }

    if (usuario.id === currentUserId) {
      throw new BadRequestException(userError('CURRENT_PASSWORD_REQUIRED'));
    }

    await this.trocarSenha(usuario, novaSenha);
  }

  private async trocarSenha({ id, isConvidado }: Usuario, novaSenha: string): Promise<void> {
    if (isConvidado) {
      throw new ForbiddenException(userError('GUEST_PASSWORD_LOCKED'));
    }

    await this.usuarioRepository.updateSenhaHash(id, await bcrypt.hash(novaSenha, 10));
    await this.refreshTokenRepository.revogarTodosDoUsuario(id);
  }

  private async issueTokens(usuario: UsuarioComPermissoes, tenant: Tenant): Promise<AuthResult> {
    const payload: JwtPayload = {
      sub: usuario.id,
      tenantId: tenant.id,
      schema: tenant.schemaName,
      permissions: usuario.permissions,
      isOwner: usuario.isOwner,
    };
    const accessToken = await this.jwtService.signAsync(payload);

    const rawRefreshToken = crypto.randomBytes(48).toString('hex');
    await this.refreshTokenRepository.create({
      usuarioId: usuario.id,
      tokenHash: this.hashToken(rawRefreshToken),
      expiraEm: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        permissions: usuario.permissions,
        isOwner: usuario.isOwner,
        isConvidado: usuario.isConvidado,
      },
      tenant: { id: tenant.id, schema: tenant.schemaName, moeda: tenant.moeda },
    };
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}
