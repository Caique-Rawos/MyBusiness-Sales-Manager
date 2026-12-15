import { systemText } from '../../../shared/i18n/system-text';
import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import * as crypto from 'crypto';
import { USUARIO_REPOSITORY, UsuarioRepository } from '../domain/usuario.repository';
import { TenantProvisioningService } from './tenant-provisioning.service';

@Injectable()
export class ConvidadoSeedService implements OnApplicationBootstrap {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepository,
    private readonly tenantProvisioningService: TenantProvisioningService,
  ) {}

  // Depois do onModuleInit: o papel do convidado depende das permissões já seedadas.
  async onApplicationBootstrap(): Promise<void> {
    if (await this.usuarioRepository.findConvidadoComPermissoes()) {
      return;
    }

    await this.tenantProvisioningService.provisionar(
      {
        nome: systemText('GUEST_NAME'),
        email: 'convidado@mybusiness.local',
        senha: crypto.randomBytes(32).toString('hex'),
        nomeFantasia: 'Loja de Demonstração',
        cpfCnpj: '00.000.000/0000-00',
        endereco: 'Rua de Exemplo, 123 - Centro',
      },
      true,
    );
  }
}
