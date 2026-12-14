import { ContagemClienteService } from './contagem_cliente.service';

let repository: any;
let service: ContagemClienteService;

describe('ContagemClienteService', () => {
  beforeEach(() => {
    repository = { incrementarHoje: jest.fn(), findToday: jest.fn() };
    service = new ContagemClienteService(repository as any);
  });

  it('should increment today when autorizado is true', async () => {
    await expect(service.add({ autorizado: true })).resolves.toBe(true);
    expect(repository.incrementarHoje).toHaveBeenCalledTimes(1);
  });

  it('should propagate a failure to persist', async () => {
    repository.incrementarHoje.mockRejectedValue(new Error('falhou'));
    await expect(service.add({ autorizado: true })).rejects.toThrow('falhou');
  });

  it('should return false when autorizado is false', async () => {
    await expect(service.add({ autorizado: false } as any)).resolves.toBe(
      false,
    );
    expect(repository.incrementarHoje).not.toHaveBeenCalled();
  });

  it('should find today entry', async () => {
    const expected = {} as any;
    repository.findToday.mockResolvedValue(expected);
    await expect(service.findToday()).resolves.toBe(expected);
    expect(repository.findToday).toHaveBeenCalled();
  });
});
