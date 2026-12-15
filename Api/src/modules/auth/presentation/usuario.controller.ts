import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { AuthService } from '../application/auth.service';
import { AlterarSenhaDto } from '../application/dto/alterar-senha.dto';
import { RedefinirSenhaDto } from '../application/dto/redefinir-senha.dto';
import { UsuarioService } from '../application/usuario.service';
import { CreateUsuarioDto } from '../application/dto/create-usuario.dto';
import { UpdateUsuarioPapeisDto } from '../application/dto/update-usuario-papeis.dto';
import { PERMISSOES } from '../application/permission-catalog';
import { CurrentUser } from './decorators/current-user.decorator';
import { RequirePermission } from './decorators/require-permission.decorator';
import { OwnerGuard } from './guards/owner.guard';
import { setRefreshCookie } from './refresh-cookie';
import { JwtPayload } from '../domain/jwt-payload';
import { UsuarioComPapeis } from '../domain/usuario';

function toPublicUsuario(usuario: UsuarioComPapeis) {
  const { senhaHash, ...publico } = usuario;
  return publico;
}

@ApiTags('Usuarios')
@Controller('usuarios')
export class UsuarioController {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly authService: AuthService,
  ) {}

  @RequirePermission(PERMISSOES.USUARIO.criar)
  @Post()
  async create(@Body() dto: CreateUsuarioDto, @CurrentUser() user: JwtPayload) {
    return toPublicUsuario(await this.usuarioService.create(dto, user));
  }

  @RequirePermission(PERMISSOES.USUARIO.listar)
  @Get()
  async findAll(@CurrentUser() user: JwtPayload) {
    const usuarios = await this.usuarioService.findAllByTenant(user.tenantId);
    return usuarios.map(toPublicUsuario);
  }

  @ApiOperation({ summary: 'Alterar a própria senha (encerra as demais sessões)' })
  @HttpCode(204)
  @Put('me/senha')
  async alterarSenha(
    @Body() dto: AlterarSenhaDto,
    @CurrentUser() user: JwtPayload,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const result = await this.authService.alterarSenha(user.sub, dto.senhaAtual, dto.novaSenha);
    setRefreshCookie(res, result.refreshToken);
  }

  @ApiOperation({ summary: 'Redefinir a senha de um usuário da loja (somente o dono)' })
  @UseGuards(OwnerGuard)
  @HttpCode(204)
  @Put(':id/senha')
  redefinirSenha(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RedefinirSenhaDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.authService.redefinirSenha(id, user.tenantId, user.sub, dto.novaSenha);
  }

  @RequirePermission(PERMISSOES.USUARIO.editar)
  @Put(':id/papeis')
  updatePapeis(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUsuarioPapeisDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.usuarioService.updatePapeis(id, dto.papelIds, user);
  }

  @RequirePermission(PERMISSOES.USUARIO.deletar)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload) {
    return this.usuarioService.remove(id, user.tenantId, user.sub);
  }
}
