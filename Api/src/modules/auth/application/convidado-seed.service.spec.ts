import { ConvidadoSeedService } from './convidado-seed.service';

describe('ConvidadoSeedService', () => {
  let usuarioRepository: any;
  let tenantProvisioningService: any;
  let service: ConvidadoSeedService;

  beforeEach(() => {
    usuarioRepository = { findConvidadoComPermissoes: jest.fn() };
    tenantProvisioningService = { provisionar: jest.fn().mockResolvedValue(undefined) };
    service = new ConvidadoSeedService(usuarioRepository, tenantProvisioningService);
  });

  it('should provision the convidado with a random password when missing', async () => {
    usuarioRepository.findConvidadoComPermissoes.mockResolvedValue(null);

    await service.onApplicationBootstrap();
    await service.onApplicationBootstrap();

    const [[primeiro, isConvidado], [segundo]] = tenantProvisioningService.provisionar.mock.calls;
    expect(isConvidado).toBe(true);
    expect(primeiro.senha).toHaveLength(64);
    expect(primeiro.senha).not.toBe(segundo.senha);
  });

  it('should do nothing when the convidado already exists', async () => {
    usuarioRepository.findConvidadoComPermissoes.mockResolvedValue({ id: 1 });
    await service.onApplicationBootstrap();
    expect(tenantProvisioningService.provisionar).not.toHaveBeenCalled();
  });
});
