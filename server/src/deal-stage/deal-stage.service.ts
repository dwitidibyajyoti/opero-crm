import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export const LOCKED_CATEGORIES = ['WON', 'LOST'] as const;
export const MAX_STAGES = 10;

@Injectable()
export class DealStageService {
  constructor(private prisma: PrismaService) {}

  /** Return all stages ordered by position */
  async findAll(userId: number) {
    return this.prisma.dealStage.findMany({
      where: { createdById: userId },
      orderBy: { position: 'asc' },
      include: {
        _count: {
          select: { deals: true },
        },
      },
    });
  }

  /** Create a new OPEN stage. Enforces max 10 limit. */
  async create(userId: number, data: { name: string }) {
    const count = await this.prisma.dealStage.count({
      where: { createdById: userId },
    });
    if (count >= MAX_STAGES) {
      throw new BadRequestException(
        `You have reached the maximum of ${MAX_STAGES} pipeline stages. Keeping your pipeline focused ensures a more efficient sales process.`,
      );
    }

    // Find the position just before WON (always second-to-last before WON/LOST)
    const wonStage = await this.prisma.dealStage.findFirst({
      where: { createdById: userId, category: 'WON' },
      orderBy: { position: 'asc' },
    });

    const insertPosition = wonStage ? wonStage.position : count;

    // Shift WON and LOST positions up by 1
    await this.prisma.dealStage.updateMany({
      where: { createdById: userId, position: { gte: insertPosition } },
      data: { position: { increment: 1 } },
    });

    return this.prisma.dealStage.create({
      data: {
        name: data.name.trim(),
        category: 'OPEN',
        position: insertPosition,
        createdById: userId,
      },
    });
  }

  /** Rename a stage. WON and LOST can only have their name changed, not their category. */
  async update(userId: number, id: number, data: { name?: string }) {
    const stage = await this.prisma.dealStage.findFirst({ where: { id, createdById: userId } });
    if (!stage) throw new NotFoundException('Stage not found');

    const updateData: any = {};
    if (data.name !== undefined) {
      updateData.name = data.name.trim();
    }

    return this.prisma.dealStage.update({
      where: { id },
      data: updateData,
    });
  }

  /** Reorder stages. Accepts an ordered array of stage IDs. Preserves WON/LOST at end. */
  async reorder(userId: number, orderedIds: number[]) {
    const allStages = await this.prisma.dealStage.findMany({
      where: { createdById: userId },
      orderBy: { position: 'asc' },
    });

    const wonLostIds = allStages
      .filter((s) => LOCKED_CATEGORIES.includes(s.category as any))
      .map((s) => s.id);

    // Ensure WON/LOST are not in the middle of the reorder
    const openIds = orderedIds.filter((id) => !wonLostIds.includes(id));
    const finalOrder = [...openIds, ...wonLostIds];

    await Promise.all(
      finalOrder.map((stageId, index) =>
        this.prisma.dealStage.update({
          where: { id: stageId },
          data: { position: index },
        }),
      ),
    );

    return this.findAll(userId);
  }

  /**
   * Delete a stage.
   * - WON and LOST are locked and cannot be deleted.
   * - If the stage has active deals, they are migrated to the next stage (N+1 by position).
   * - Returns metadata so the frontend can show a confirmation dialog before calling this.
   */
  async remove(userId: number, id: number) {
    const stage = await this.prisma.dealStage.findFirst({
      where: { id, createdById: userId },
    });

    if (!stage) throw new NotFoundException('Stage not found');

    if (LOCKED_CATEGORIES.includes(stage.category as any)) {
      throw new BadRequestException(
        `The "${stage.name}" stage is locked and cannot be deleted.`,
      );
    }

    const activeCount = await this.prisma.deal.count({
      where: { stageId: id, archivedAt: null },
    });
    const archivedCount = await this.prisma.deal.count({
      where: { stageId: id, archivedAt: { not: null } },
    });
    const dealCount = activeCount + archivedCount;

    // Find next stage (N+1 by position, skip deleted stage)
    const nextStage = await this.prisma.dealStage.findFirst({
      where: { createdById: userId, position: { gt: stage.position } },
      orderBy: { position: 'asc' },
    });

    if (!nextStage) {
      throw new BadRequestException(
        'Cannot delete this stage: no next stage found to migrate deals to.',
      );
    }

    // Migrate all deals in this stage to the next stage
    if (dealCount > 0) {
      await this.prisma.deal.updateMany({
        where: { stageId: id },
        data: { stageId: nextStage.id },
      });
    }

    // Delete the stage
    await this.prisma.dealStage.delete({ where: { id } });

    // Compact positions
    const remaining = await this.prisma.dealStage.findMany({
      where: { createdById: userId },
      orderBy: { position: 'asc' },
    });
    await Promise.all(
      remaining.map((s, index) =>
        this.prisma.dealStage.update({
          where: { id: s.id },
          data: { position: index },
        }),
      ),
    );

    return {
      deleted: id,
      dealsMigrated: dealCount,
      activeMigrated: activeCount,
      archivedMigrated: archivedCount,
      migratedTo: nextStage.id,
      migratedToName: nextStage.name,
    };
  }

  /**
   * Preview what would happen if a stage were deleted.
   * Used by the frontend to show confirmation dialog BEFORE the user confirms.
   */
  async previewDelete(userId: number, id: number) {
    const stage = await this.prisma.dealStage.findFirst({
      where: { id, createdById: userId },
    });

    if (!stage) throw new NotFoundException('Stage not found');

    if (LOCKED_CATEGORIES.includes(stage.category as any)) {
      throw new BadRequestException(
        `The "${stage.name}" stage is locked and cannot be deleted.`,
      );
    }

    const activeCount = await this.prisma.deal.count({
      where: { stageId: id, archivedAt: null },
    });
    const archivedCount = await this.prisma.deal.count({
      where: { stageId: id, archivedAt: { not: null } },
    });
    const dealCount = activeCount + archivedCount;

    const nextStage = await this.prisma.dealStage.findFirst({
      where: { createdById: userId, position: { gt: stage.position } },
      orderBy: { position: 'asc' },
    });

    return {
      stageId: id,
      stageName: stage.name,
      dealCount,
      activeCount,
      archivedCount,
      nextStageId: nextStage?.id ?? null,
      nextStageName: nextStage?.name ?? null,
    };
  }
}
