import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Stage } from '@prisma/client';

const ACTIVE_STAGES: Stage[] = [Stage.LEAD, Stage.CONTACTED, Stage.PROPOSAL_SENT];

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  // ─────────────────────────────────────────────────────────────────────────────
  // Helper — build a Prisma date-range filter for a `DateTime` field
  // ─────────────────────────────────────────────────────────────────────────────
  private dateRange(from?: string, to?: string) {
    if (!from && !to) return undefined;
    const filter: { gte?: Date; lte?: Date } = {};
    if (from) filter.gte = new Date(from);
    if (to) filter.lte = new Date(to);
    return filter;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Helper — get all deal IDs and client IDs belonging to this user
  // (matches the same ownership pattern used in deal.service.ts)
  // ─────────────────────────────────────────────────────────────────────────────
  private async getUserClientIds(userId: number): Promise<number[]> {
    const clients = await this.prisma.client.findMany({
      where: { createdById: userId },
      select: { id: true },
    });
    return clients.map((c) => c.id);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Summary cards
  // ─────────────────────────────────────────────────────────────────────────────
  async getSummaryCards(userId: number, from?: string, to?: string) {
    const createdRange = this.dateRange(from, to);
    const clientIds = await this.getUserClientIds(userId);

    if (clientIds.length === 0) {
      return {
        totalClients: 0,
        activeDeals: 0,
        wonDeals: 0,
        lostDeals: 0,
        totalRevenue: 0,
        avgDealSize: 0,
        conversionRate: 0,
      };
    }

    const [totalClients, allDeals] = await Promise.all([
      this.prisma.client.count({
        where: {
          createdById: userId,
          ...(createdRange ? { createdAt: createdRange } : {}),
        },
      }),
      this.prisma.deal.findMany({
        where: {
          clientId: { in: clientIds },
          ...(createdRange ? { createdAt: createdRange } : {}),
        },
        select: { value: true, stage: true },
      }),
    ]);

    const wonDeals = allDeals.filter((d) => d.stage === Stage.WON);
    const lostDeals = allDeals.filter((d) => d.stage === Stage.LOST);
    const activeDeals = allDeals.filter((d) => ACTIVE_STAGES.includes(d.stage));

    const totalRevenue = wonDeals.reduce((sum, d) => sum + d.value, 0);
    const avgDealSize =
      allDeals.length > 0
        ? allDeals.reduce((sum, d) => sum + d.value, 0) / allDeals.length
        : 0;
    const conversionRate =
      allDeals.length > 0
        ? Math.round((wonDeals.length / allDeals.length) * 10000) / 100
        : 0;

    return {
      totalClients,
      activeDeals: activeDeals.length,
      wonDeals: wonDeals.length,
      lostDeals: lostDeals.length,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      avgDealSize: Math.round(avgDealSize * 100) / 100,
      conversionRate,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Monthly deal growth
  // ─────────────────────────────────────────────────────────────────────────────
  async getMonthlyDealGrowth(userId: number, from?: string, to?: string) {
    const createdRange = this.dateRange(from, to);
    const clientIds = await this.getUserClientIds(userId);

    if (clientIds.length === 0) return [];

    const deals = await this.prisma.deal.findMany({
      where: {
        clientId: { in: clientIds },
        ...(createdRange ? { createdAt: createdRange } : {}),
      },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    return this.groupByMonth(deals, 'count');
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Revenue growth (won deals per month)
  // ─────────────────────────────────────────────────────────────────────────────
  async getRevenueGrowth(userId: number, from?: string, to?: string) {
    const createdRange = this.dateRange(from, to);
    const clientIds = await this.getUserClientIds(userId);

    if (clientIds.length === 0) return [];

    const deals = await this.prisma.deal.findMany({
      where: {
        stage: Stage.WON,
        clientId: { in: clientIds },
        ...(createdRange ? { createdAt: createdRange } : {}),
      },
      select: { createdAt: true, value: true },
      orderBy: { createdAt: 'asc' },
    });

    return this.groupByMonth(deals, 'revenue');
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Deal stage distribution
  // ─────────────────────────────────────────────────────────────────────────────
  async getDealStageDistribution(userId: number, from?: string, to?: string) {
    const createdRange = this.dateRange(from, to);
    const clientIds = await this.getUserClientIds(userId);

    if (clientIds.length === 0) {
      return Object.values(Stage).map((stage) => ({ stage, count: 0 }));
    }

    const stages = Object.values(Stage);
    const counts = await Promise.all(
      stages.map((stage) =>
        this.prisma.deal.count({
          where: {
            stage,
            clientId: { in: clientIds },
            ...(createdRange ? { createdAt: createdRange } : {}),
          },
        }),
      ),
    );

    return stages.map((stage, i) => ({ stage, count: counts[i] }));
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Recent activities (last 10 for this user's entities)
  // ─────────────────────────────────────────────────────────────────────────────
  async getRecentActivities(userId: number) {
    const clientIds = await this.getUserClientIds(userId);

    const dealIds =
      clientIds.length > 0
        ? (
            await this.prisma.deal.findMany({
              where: { clientId: { in: clientIds } },
              select: { id: true },
            })
          ).map((d) => String(d.id))
        : [];

    const clientIdStrs = clientIds.map(String);

    if (clientIdStrs.length === 0 && dealIds.length === 0) return [];

    const orConditions: any[] = [];
    if (clientIdStrs.length > 0) {
      orConditions.push({ entityType: 'client', entityId: { in: clientIdStrs } });
    }
    if (dealIds.length > 0) {
      orConditions.push({ entityType: 'deal', entityId: { in: dealIds } });
    }

    const activities = await this.prisma.activity.findMany({
      where: { OR: orConditions },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        entityType: true,
        entityId: true,
        message: true,
        createdBy: true,
        createdAt: true,
      },
    });

    if (activities.length === 0) return [];

    // Enrich with creator name
    const creatorIds = [
      ...new Set(
        activities
          .map((a) => Number(a.createdBy))
          .filter((n) => !isNaN(n) && n > 0),
      ),
    ];

    const creators =
      creatorIds.length > 0
        ? await this.prisma.user.findMany({
            where: { id: { in: creatorIds } },
            select: { id: true, name: true, email: true },
          })
        : [];

    const creatorMap = new Map(creators.map((c) => [c.id, c]));

    return activities.map((a) => ({
      ...a,
      creator: creatorMap.get(Number(a.createdBy)) ?? null,
    }));
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Recent clients (last 5)
  // ─────────────────────────────────────────────────────────────────────────────
  async getRecentClients(userId: number, from?: string, to?: string) {
    const createdRange = this.dateRange(from, to);

    return this.prisma.client.findMany({
      where: {
        createdById: userId,
        ...(createdRange ? { createdAt: createdRange } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        name: true,
        company: true,
        email: true,
        createdAt: true,
      },
    });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Recent deals (last 5 by updatedAt)
  // ─────────────────────────────────────────────────────────────────────────────
  async getRecentDeals(userId: number, from?: string, to?: string) {
    const createdRange = this.dateRange(from, to);
    const clientIds = await this.getUserClientIds(userId);

    if (clientIds.length === 0) return [];

    const deals = await this.prisma.deal.findMany({
      where: {
        clientId: { in: clientIds },
        ...(createdRange ? { createdAt: createdRange } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        value: true,
        stage: true,
        updatedAt: true,
        client: { select: { name: true } },
      },
    });

    return deals.map((d) => ({
      id: d.id,
      title: d.title,
      clientName: d.client.name,
      value: d.value,
      stage: d.stage,
      updatedAt: d.updatedAt,
    }));
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Top deals by value (top 5)
  // ─────────────────────────────────────────────────────────────────────────────
  async getTopDeals(userId: number, from?: string, to?: string) {
    const createdRange = this.dateRange(from, to);
    const clientIds = await this.getUserClientIds(userId);

    if (clientIds.length === 0) return [];

    const deals = await this.prisma.deal.findMany({
      where: {
        clientId: { in: clientIds },
        ...(createdRange ? { createdAt: createdRange } : {}),
      },
      orderBy: { value: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        value: true,
        stage: true,
        client: { select: { name: true } },
      },
    });

    return deals.map((d) => ({
      id: d.id,
      title: d.title,
      clientName: d.client.name,
      value: d.value,
      stage: d.stage,
    }));
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Internal — group records by year-month
  // ─────────────────────────────────────────────────────────────────────────────
  private groupByMonth(
    records: Array<{ createdAt: Date; value?: number }>,
    mode: 'count' | 'revenue',
  ) {
    const map = new Map<string, number>();

    for (const record of records) {
      const d = new Date(record.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const prev = map.get(key) ?? 0;
      map.set(key, prev + (mode === 'revenue' ? (record.value ?? 0) : 1));
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, value]) => ({
        month,
        [mode]: Math.round(value * 100) / 100,
      }));
  }
}
