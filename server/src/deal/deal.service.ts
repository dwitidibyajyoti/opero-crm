import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Stage } from '@prisma/client';

@Injectable()
export class DealService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, data: any) {
    const { clientId, ...dealData } = data;
    
    // Verify client belongs to user
    const client = await this.prisma.client.findFirst({
      where: { id: Number(clientId), createdById: userId },
    });
    if (!client) {
      throw new NotFoundException('Client not found');
    }

    return this.prisma.deal.create({
      data: {
        ...dealData,
        value: Number(dealData.value),
        startDate: dealData.startDate ? new Date(dealData.startDate) : null,
        dueDate: dealData.dueDate ? new Date(dealData.dueDate) : null,
        client: {
          connect: { id: Number(clientId) },
        },
      },
      include: {
        client: true,
      },
    });
  }

  async findAll(userId: number) {
    return this.prisma.deal.findMany({
      where: {
        client: {
          createdById: userId,
        },
      },
      include: {
        client: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async search(userId: number, query: string) {
    const q = query.trim();

    // Get all client IDs that belong to this user
    const userClients = await this.prisma.client.findMany({
      where: { createdById: userId },
      select: { id: true },
    });
    const clientIds = userClients.map((c) => c.id);

    if (clientIds.length === 0) {
      return [];
    }

    // Check if query looks like DL-id prefix (e.g. "DL-5", "dl-5", "DL5", "5")
    let matchesId: number | undefined;
    const idMatch = q.match(/^dl[- ]*(\d+)$/i);
    if (idMatch) {
      matchesId = parseInt(idMatch[1], 10);
    } else if (/^\d+$/.test(q)) {
      matchesId = parseInt(q, 10);
    }

    const orConditions: Prisma.DealWhereInput[] = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { notes: { contains: q, mode: 'insensitive' } },
      { client: { name: { contains: q, mode: 'insensitive' } } },
      { client: { email: { contains: q, mode: 'insensitive' } } },
      { client: { phone: { contains: q, mode: 'insensitive' } } },
      { client: { company: { contains: q, mode: 'insensitive' } } },
    ];

    if (matchesId !== undefined) {
      orConditions.push({ id: matchesId });
    }

    return this.prisma.deal.findMany({
      where: {
        clientId: { in: clientIds },
        OR: orConditions,
      },
      include: {
        client: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: number, id: number) {
    if (!id || isNaN(id)) {
      throw new NotFoundException('Deal not found');
    }
    const deal = await this.prisma.deal.findFirst({
      where: {
        id,
        client: {
          createdById: userId,
        },
      },
      include: {
        client: true,
      },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    return deal;
  }

  async update(userId: number, id: number, data: any) {
    await this.findOne(userId, id);

    const { clientId, ...dealData } = data;

    const updateData: any = {
      ...dealData,
    };

    if (dealData.value !== undefined) {
      updateData.value = Number(dealData.value);
    }
    if (dealData.startDate !== undefined) {
      updateData.startDate = dealData.startDate ? new Date(dealData.startDate) : null;
    }
    if (dealData.dueDate !== undefined) {
      updateData.dueDate = dealData.dueDate ? new Date(dealData.dueDate) : null;
    }

    if (clientId !== undefined) {
      // Verify client belongs to user
      const client = await this.prisma.client.findFirst({
        where: { id: Number(clientId), createdById: userId },
      });
      if (!client) {
        throw new NotFoundException('Client not found');
      }
      updateData.client = {
        connect: { id: Number(clientId) },
      };
    }

    return this.prisma.deal.update({
      where: { id },
      data: updateData,
      include: {
        client: true,
      },
    });
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);

    return this.prisma.deal.delete({
      where: { id },
    });
  }
}

