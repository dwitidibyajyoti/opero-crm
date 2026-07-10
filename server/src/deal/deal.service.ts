import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

/**
 * Asserts that every element in `ids` is a safe integer.
 * Throws BadRequestException immediately if any value is not — this prevents
 * tainted data from ever reaching a database query.
 */
function assertIntegerIds(ids: unknown[], fieldName: string): asserts ids is number[] {
  for (const id of ids) {
    if (!Number.isInteger(id) || (id as number) <= 0) {
      throw new BadRequestException(
        `Invalid value in ${fieldName}: all IDs must be positive integers`,
      );
    }
  }
}

export type ReorderSameStagePayload = {
  stageId: number;
  dealIds: number[];
};

export type ReorderCrossStagePayload = {
  sourceStageId: number;
  sourceDealIds: number[];
  destinationStageId: number;
  destinationDealIds: number[];
};

export type ReorderPayload = ReorderSameStagePayload | ReorderCrossStagePayload;

function isCrossStage(payload: ReorderPayload): payload is ReorderCrossStagePayload {
  return 'sourceStageId' in payload;
}

/** A validated reorder job ready for the queue */
type ReorderJob =
  | { type: 'same'; stageId: number; dealIds: number[] }
  | {
      type: 'cross';
      sourceStageId: number;
      sourceDealIds: number[];
      destinationStageId: number;
      destinationDealIds: number[];
    };

@Injectable()
export class DealService {
  private readonly logger = new Logger(DealService.name);

  /** FIFO queue of validated reorder jobs */
  private readonly reorderQueue: ReorderJob[] = [];
  /** Whether the queue processor is currently running */
  private processing = false;

  constructor(private prisma: PrismaService) {}

  async create(userId: number, data: any) {
    const { clientId, stageId, ...dealData } = data;

    // Verify client belongs to user
    const client = await this.prisma.client.findFirst({
      where: { id: Number(clientId), createdById: userId },
    });
    if (!client) {
      throw new NotFoundException('Client not found');
    }

    // Assign position = count of existing deals in stage
    const existingCount = await this.prisma.deal.count({
      where: { stageId: Number(stageId), archivedAt: null },
    });

    return this.prisma.deal.create({
      data: {
        ...dealData,
        value: Number(dealData.value),
        position: existingCount,
        stage: {
          connect: { id: Number(stageId) },
        },
        startDate: dealData.startDate ? new Date(dealData.startDate) : null,
        dueDate: dealData.dueDate ? new Date(dealData.dueDate) : null,
        client: {
          connect: { id: Number(clientId) },
        },
      },
      include: {
        client: true,
        stage: true,
      },
    });
  }

  async findAll(userId: number, archived = false, limit?: number, skip?: number) {
    return this.prisma.deal.findMany({
      where: {
        client: {
          createdById: userId,
        },
        archivedAt: archived ? { not: null } : null,
      },
      include: {
        client: true,
        stage: true,
      },
      orderBy: { position: 'asc' },
      ...(limit !== undefined ? { take: limit } : {}),
      ...(skip !== undefined ? { skip } : {}),
    });
  }

  async search(userId: number, query: string, archived = false, limit?: number, skip?: number) {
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
        archivedAt: archived ? { not: null } : null,
        OR: orConditions,
      },
      include: {
        client: true,
        stage: true,
      },
      orderBy: { position: 'asc' },
      ...(limit !== undefined ? { take: limit } : {}),
      ...(skip !== undefined ? { skip } : {}),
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
        stage: true,
      },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    return deal;
  }

  async update(userId: number, id: number, data: any) {
    const existingDeal = await this.findOne(userId, id);

    const { clientId, stageId, archived, ...dealData } = data;

    const updateData: any = {
      ...dealData,
    };

    if (archived !== undefined) {
      updateData.archivedAt = archived ? new Date() : null;

      // When RESTORING a deal (archived → active), reset its position to the
      // end of active deals in its stage so it doesn't conflict with existing positions.
      if (!archived) {
        const targetStageId = stageId !== undefined ? Number(stageId) : existingDeal.stageId;
        const activeCount = await this.prisma.deal.count({
          where: { stageId: targetStageId, archivedAt: null, id: { not: id } },
        });
        updateData.position = activeCount;
      }
    }

    if (dealData.value !== undefined) {
      updateData.value = Number(dealData.value);
    }
    if (stageId !== undefined) {
      updateData.stage = {
        connect: { id: Number(stageId) },
      };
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
        stage: true,
      },
    });
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);

    return this.prisma.deal.delete({
      where: { id },
    });
  }

  // ─── Reorder ───────────────────────────────────────────────────────────

  /**
   * Validates the reorder payload synchronously, then enqueues the DB write.
   * Returns immediately with `{ queued: true }` so the API response is near-instant.
   * The actual position updates run in a sequential background queue.
   */
  async reorderDeals(userId: number, payload: ReorderPayload) {
    if (isCrossStage(payload)) {
      return this._validateAndEnqueueCrossStage(userId, payload);
    } else {
      return this._validateAndEnqueueSameStage(userId, payload);
    }
  }

  // ─── Validation + Enqueue ──────────────────────────────────────────────

  private async _validateAndEnqueueSameStage(userId: number, payload: ReorderSameStagePayload) {
    const { stageId, dealIds } = payload;

    if (!Array.isArray(dealIds) || dealIds.length === 0) {
      throw new BadRequestException('dealIds must be a non-empty array');
    }

    // Validate all IDs are safe positive integers before any DB or queue usage
    assertIntegerIds(dealIds, 'dealIds');
    if (!Number.isInteger(stageId) || stageId <= 0) {
      throw new BadRequestException('stageId must be a positive integer');
    }

    // Verify all deals belong to this user's clients (skip stageId check —
    // with async queue processing, the DB stageId may be stale from a pending job)
    const deals = await this.prisma.deal.findMany({
      where: {
        id: { in: dealIds },
        client: { createdById: userId },
      },
      select: { id: true },
    });

    if (deals.length !== dealIds.length) {
      throw new BadRequestException('One or more deals not found or do not belong to this user');
    }

    // Enqueue the validated job
    this.reorderQueue.push({ type: 'same', stageId, dealIds });
    this._processQueue(); // fire-and-forget
    return { queued: true };
  }

  private async _validateAndEnqueueCrossStage(userId: number, payload: ReorderCrossStagePayload) {
    const { sourceStageId, sourceDealIds, destinationStageId, destinationDealIds } = payload;

    if (sourceStageId === destinationStageId) {
      throw new BadRequestException('Use same-stage reorder for deals within the same stage');
    }

    // Validate all IDs are safe positive integers before any DB or queue usage
    assertIntegerIds(sourceDealIds, 'sourceDealIds');
    assertIntegerIds(destinationDealIds, 'destinationDealIds');
    if (!Number.isInteger(sourceStageId) || sourceStageId <= 0) {
      throw new BadRequestException('sourceStageId must be a positive integer');
    }
    if (!Number.isInteger(destinationStageId) || destinationStageId <= 0) {
      throw new BadRequestException('destinationStageId must be a positive integer');
    }

    // Validate source deals — only check ownership, not stageId
    // (with async queue, stageId in DB may lag behind the frontend's optimistic state)
    if (sourceDealIds.length > 0) {
      const sourceDeals = await this.prisma.deal.findMany({
        where: {
          id: { in: sourceDealIds },
          client: { createdById: userId },
        },
        select: { id: true },
      });
      if (sourceDeals.length !== sourceDealIds.length) {
        throw new BadRequestException('One or more source deals not found or invalid');
      }
    }

    // Validate destination deals (all must belong to user's clients)
    if (destinationDealIds.length > 0) {
      const destDeals = await this.prisma.deal.findMany({
        where: {
          id: { in: destinationDealIds },
          client: { createdById: userId },
        },
        select: { id: true },
      });
      if (destDeals.length !== destinationDealIds.length) {
        throw new BadRequestException('One or more destination deals not found or invalid');
      }
    }

    // Enqueue the validated job
    this.reorderQueue.push({
      type: 'cross',
      sourceStageId,
      sourceDealIds,
      destinationStageId,
      destinationDealIds,
    });
    this._processQueue(); // fire-and-forget
    return { queued: true };
  }

  // ─── Queue Processor ──────────────────────────────────────────────────

  /**
   * Drains the reorder queue sequentially. If already running, the current
   * invocation is a no-op (the running processor will pick up new jobs).
   */
  private async _processQueue(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    try {
      while (this.reorderQueue.length > 0) {
        const job = this.reorderQueue.shift()!;
        try {
          if (job.type === 'same') {
            await this._executeSameStageReorder(job.stageId, job.dealIds);
          } else {
            await this._executeCrossStageReorder(
              job.sourceStageId,
              job.sourceDealIds,
              job.destinationStageId,
              job.destinationDealIds,
            );
          }
        } catch (err) {
          this.logger.error('Reorder queue job failed', err);
        }
      }
    } finally {
      this.processing = false;
    }
  }

  // ─── Raw SQL Batch Updates ─────────────────────────────────────────────

  /**
   * Same-stage reorder: parameterized UPDATE using Prisma.sql fragments.
   *
   * SECURITY: We use Prisma.sql tagged template literals + Prisma.join so that
   * ALL values are passed as bind parameters — never interpolated as strings.
   * The `assertIntegerIds` guard upstream ensures only positive integers reach here.
   */
  private async _executeSameStageReorder(stageId: number, dealIds: number[]): Promise<void> {
    if (dealIds.length === 0) return;

    // Build parameterized CASE fragments: WHEN $1 THEN $2 WHEN $3 THEN $4 ...
    // Each id and its position index are bound parameters.
    const caseParts = dealIds.map(
      (id, idx) => Prisma.sql`WHEN ${id} THEN ${idx}`,
    );

    await this.prisma.$executeRaw(
      Prisma.sql`
        UPDATE "Deal"
        SET "position" = CASE "id"
          ${Prisma.join(caseParts, ' ')}
        END
        WHERE "id" IN (${Prisma.join(dealIds.map((id) => Prisma.sql`${id}`))})
      `,
    );
  }

  /**
   * Cross-stage reorder: parameterized UPDATE for both position and stageId.
   *
   * SECURITY: Same as above — all IDs and positions are bound parameters.
   */
  private async _executeCrossStageReorder(
    sourceStageId: number,
    sourceDealIds: number[],
    destinationStageId: number,
    destinationDealIds: number[],
  ): Promise<void> {
    const allIds: number[] = [...sourceDealIds, ...destinationDealIds];
    if (allIds.length === 0) return;

    // Position CASE fragments — each array's deals start at position 0
    const positionCaseParts: Prisma.Sql[] = [
      ...sourceDealIds.map((id, idx) => Prisma.sql`WHEN ${id} THEN ${idx}`),
      ...destinationDealIds.map((id, idx) => Prisma.sql`WHEN ${id} THEN ${idx}`),
    ];

    // StageId CASE fragments
    const stageCaseParts: Prisma.Sql[] = [
      ...sourceDealIds.map((id) => Prisma.sql`WHEN ${id} THEN ${sourceStageId}`),
      ...destinationDealIds.map((id) => Prisma.sql`WHEN ${id} THEN ${destinationStageId}`),
    ];

    await this.prisma.$executeRaw(
      Prisma.sql`
        UPDATE "Deal"
        SET
          "position" = CASE "id" ${Prisma.join(positionCaseParts, ' ')} END,
          "stageId"  = CASE "id" ${Prisma.join(stageCaseParts,    ' ')} END
        WHERE "id" IN (${Prisma.join(allIds.map((id) => Prisma.sql`${id}`))})
      `,
    );
  }
}
