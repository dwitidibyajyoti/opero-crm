import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';

@Injectable()
export class ClientService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, data: CreateClientDto) {
    if (data.email) {
      const emailStr = typeof data.email === 'string' ? data.email.trim() : '';
      if (emailStr) {
        const existingEmail = await this.prisma.client.findFirst({
          where: {
            createdById: userId,
            email: { equals: emailStr, mode: 'insensitive' },
          },
        });
        if (existingEmail) {
          throw new BadRequestException('A client with this email already exists');
        }
      }
    }

    if (data.phone) {
      const phoneStr = typeof data.phone === 'string' ? data.phone.trim() : '';
      if (phoneStr) {
        const existingPhone = await this.prisma.client.findFirst({
          where: {
            createdById: userId,
            phone: { equals: phoneStr, mode: 'insensitive' },
          },
        });
        if (existingPhone) {
          throw new BadRequestException('A client with this phone number already exists');
        }
      }
    }

    return this.prisma.client.create({
      data: {
        ...this.withoutOwnerFields(data),
        createdBy: {
          connect: { id: userId },
        },
      },
    });
  }

  async findAll(userId: number, limit?: number, skip?: number) {
    return this.prisma.client.findMany({
      where: { createdById: userId },
      orderBy: { createdAt: 'desc' },
      ...(limit !== undefined ? { take: limit } : {}),
      ...(skip !== undefined ? { skip } : {}),
    });
  }

  async findOne(userId: number, id: number) {
    const client = await this.prisma.client.findFirst({
      where: { id, createdById: userId },
    });

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    return client;
  }

  async search(userId: number, query: string, limit?: number, skip?: number) {
    return this.prisma.client.findMany({
      where: {
        createdById: userId,
        AND: [
          {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
              { company: { contains: query, mode: 'insensitive' } },
              { phone: { contains: query, mode: 'insensitive' } },
              { gstin: { contains: query, mode: 'insensitive' } },
            ],
          },
        ],
      },
      orderBy: { createdAt: 'desc' },
      ...(limit !== undefined ? { take: limit } : {}),
      ...(skip !== undefined ? { skip } : {}),
    });
  }

  async update(userId: number, id: number, data: UpdateClientDto) {
    await this.findOne(userId, id);

    if (data.email) {
      const emailStr = typeof data.email === 'string' ? data.email.trim() : '';
      if (emailStr) {
        const existingEmail = await this.prisma.client.findFirst({
          where: {
            createdById: userId,
            email: { equals: emailStr, mode: 'insensitive' },
            NOT: { id },
          },
        });
        if (existingEmail) {
          throw new BadRequestException('A client with this email already exists');
        }
      }
    }

    if (data.phone) {
      const phoneStr = typeof data.phone === 'string' ? data.phone.trim() : '';
      if (phoneStr) {
        const existingPhone = await this.prisma.client.findFirst({
          where: {
            createdById: userId,
            phone: { equals: phoneStr, mode: 'insensitive' },
            NOT: { id },
          },
        });
        if (existingPhone) {
          throw new BadRequestException('A client with this phone number already exists');
        }
      }
    }

    return this.prisma.client.update({
      where: { id },
      data: this.withoutOwnerFields(data),
    });
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);

    return this.prisma.client.delete({
      where: { id },
    });
  }

  private withoutOwnerFields<T extends object>(
    data: T,
  ): Omit<T, 'createdBy' | 'createdById'> {
    const { createdBy, createdById, ...clientData } = data as T & {
      createdBy?: unknown;
      createdById?: unknown;
    };

    return clientData as Omit<T, 'createdBy' | 'createdById'>;
  }
}
