import { Body, Controller, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from '../application/auth.service';
import { LoginDto } from '../application/dto/login.dto';
import { Public } from './decorators/public.decorator';
import { clearRefreshCookie, REFRESH_COOKIE_NAME, setRefreshCookie } from './refresh-cookie';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @ApiOperation({ summary: 'Login (e-mail + senha)' })
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(dto.email, dto.senha);
    setRefreshCookie(res, result.refreshToken);
    return {
      accessToken: result.accessToken,
      usuario: result.usuario,
      tenant: result.tenant,
    };
  }

  @Public()
  @ApiOperation({ summary: 'Login como convidado (loja de demonstração, sem senha)' })
  @Post('convidado')
  async loginConvidado(@Res({ passthrough: true }) res: Response) {
    const result = await this.authService.loginConvidado();
    setRefreshCookie(res, result.refreshToken);
    return {
      accessToken: result.accessToken,
      usuario: result.usuario,
      tenant: result.tenant,
    };
  }

  @Public()
  @ApiOperation({ summary: 'Renovar access token via refresh token (cookie httpOnly)' })
  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) {
      throw new UnauthorizedException('Refresh token não informado');
    }

    const result = await this.authService.refresh(token);
    setRefreshCookie(res, result.refreshToken);
    return {
      accessToken: result.accessToken,
      usuario: result.usuario,
      tenant: result.tenant,
    };
  }

  @Public()
  @ApiOperation({ summary: 'Logout (revoga o refresh token atual)' })
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (token) {
      await this.authService.logout(token);
    }
    clearRefreshCookie(res);
    return { success: true };
  }
}
