import { Test, TestingModule } from '@nestjs/testing';
import { ClientService } from './client.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ClientService', () => {
  let service: ClientService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      client: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    prisma.client.findFirst.mockResolvedValue(null);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<ClientService>(ClientService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates clients for the authenticated user', async () => {
    prisma.client.create.mockResolvedValue({ id: 1 });

    await service.create(7, { name: 'Acme', createdById: 99 } as any);

    expect(prisma.client.create).toHaveBeenCalledWith({
      data: {
        name: 'Acme',
        createdBy: {
          connect: { id: 7 },
        },
      },
    });
  });

  it('only lists clients owned by the authenticated user', async () => {
    prisma.client.findMany.mockResolvedValue([]);

    await service.findAll(7);

    expect(prisma.client.findMany).toHaveBeenCalledWith({
      where: { createdById: 7 },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('scopes search to the authenticated user', async () => {
    prisma.client.findMany.mockResolvedValue([]);

    await service.search(7, 'acme');

    expect(prisma.client.findMany).toHaveBeenCalledWith({
      where: {
        createdById: 7,
        AND: [
          {
            OR: [
              { name: { contains: 'acme', mode: 'insensitive' } },
              { email: { contains: 'acme', mode: 'insensitive' } },
              { company: { contains: 'acme', mode: 'insensitive' } },
              { phone: { contains: 'acme', mode: 'insensitive' } },
              { gstin: { contains: 'acme', mode: 'insensitive' } },
            ],
          },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('checks ownership before updating a client', async () => {
    // First call is ownership check
    prisma.client.findFirst.mockResolvedValueOnce({ id: 1, createdById: 7 });
    // Second and third calls are duplicate check (returns null/no duplicate)
    prisma.client.findFirst.mockResolvedValueOnce(null);
    prisma.client.findFirst.mockResolvedValueOnce(null);
    prisma.client.update.mockResolvedValue({ id: 1 });

    await service.update(7, 1, { name: 'Updated', createdById: 99 } as any);

    expect(prisma.client.findFirst).toHaveBeenCalledWith({
      where: { id: 1, createdById: 7 },
    });
    expect(prisma.client.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { name: 'Updated' },
    });
  });

  it('throws BadRequestException if creating a client with duplicate email', async () => {
    prisma.client.findFirst.mockResolvedValue({ id: 2, email: 'duplicate@acme.com' });

    await expect(
      service.create(7, { name: 'Acme 2', email: 'duplicate@acme.com' } as any),
    ).rejects.toThrow('A client with this email already exists');
  });

  it('throws BadRequestException if creating a client with duplicate phone', async () => {
    prisma.client.findFirst.mockResolvedValue({ id: 2, phone: '9999999999' });

    await expect(
      service.create(7, { name: 'Acme 2', phone: '9999999999' } as any),
    ).rejects.toThrow('A client with this phone number already exists');
  });

  it('throws BadRequestException if updating a client with duplicate email', async () => {
    // Ownership check passes
    prisma.client.findFirst.mockResolvedValueOnce({ id: 1, createdById: 7 });
    // Email duplicate check finds another client
    prisma.client.findFirst.mockResolvedValueOnce({ id: 2, email: 'duplicate@acme.com' });

    await expect(
      service.update(7, 1, { email: 'duplicate@acme.com' } as any),
    ).rejects.toThrow('A client with this email already exists');
  });

  it('throws BadRequestException if updating a client with duplicate phone', async () => {
    // Ownership check passes
    prisma.client.findFirst.mockResolvedValueOnce({ id: 1, createdById: 7 });
    // Phone duplicate check finds another client
    prisma.client.findFirst.mockResolvedValueOnce({ id: 2, phone: '9999999999' });

    await expect(
      service.update(7, 1, { phone: '9999999999' } as any),
    ).rejects.toThrow('A client with this phone number already exists');
  });
});
