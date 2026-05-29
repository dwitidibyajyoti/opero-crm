import { Test, TestingModule } from '@nestjs/testing';
import { ClientController } from './client.controller';
import { ClientService } from './client.service';

describe('ClientController', () => {
  let controller: ClientController;
  const clientService = {
    create: jest.fn(),
    findAll: jest.fn(),
    search: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClientController],
      providers: [
        {
          provide: ClientService,
          useValue: clientService,
        },
      ],
    }).compile();

    controller = module.get<ClientController>(ClientController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes the authenticated user id when creating a client', async () => {
    clientService.create.mockResolvedValue({ id: 1 });

    await controller.create({ user: { id: 7 } }, { name: 'Acme' });

    expect(clientService.create).toHaveBeenCalledWith(7, { name: 'Acme' });
  });

  it('passes the authenticated user id when listing clients', async () => {
    clientService.findAll.mockResolvedValue([]);

    await controller.findAll({ user: { id: 7 } });

    expect(clientService.findAll).toHaveBeenCalledWith(7);
  });

  it('passes the authenticated user id when searching clients', async () => {
    clientService.search.mockResolvedValue([]);

    await controller.search({ user: { id: 7 } }, 'acme');

    expect(clientService.search).toHaveBeenCalledWith(7, 'acme');
  });
});
