import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LoggingService } from './logging.service';
import { S3Service } from './s3.service';

@Injectable()
export class ActivityService {
  constructor(
    private prisma: PrismaService,
    private logging: LoggingService,
    private s3: S3Service,
  ) {}

  async create(
    userId: number,
    data: {
      entityType: string;
      entityId: string;
      message?: string;
      attachments?: {
        type: string;
        value: string;
        meta?: {
          fileName?: string;
          mimeType?: string;
          size?: number;
        };
      }[];
    },
  ) {
    const { entityType, entityId, message, attachments } = data;

    try {
      // Use Prisma transaction to create activity and attachments atomically
      const activity = await this.prisma.$transaction(async (tx) => {
        const newActivity = await tx.activity.create({
          data: {
            entityType,
            entityId,
            message: message || null,
            createdBy: String(userId),
          },
        });

        if (attachments && attachments.length > 0) {
          await Promise.all(
            attachments.map((att) => {
              // Extract the clean S3 key so we avoid storing temporary signatures in the DB
              const s3Key = this.s3.extractS3Key(att.value);
              return tx.activityAttachment.create({
                data: {
                  activityId: newActivity.id,
                  type: att.type,
                  value: s3Key,
                  meta: att.meta || undefined,
                },
              });
            }),
          );
        }

        return newActivity;
      });

      this.logging.logCommentCreation(userId, entityType, entityId, attachments?.length || 0);

      // Retrieve activity with attachments and resolve creator details
      return this.findOne(activity.id);
    } catch (error) {
      this.logging.logError('CreateComment', error);
      throw error;
    }
  }

  async findOne(id: string) {
    const activity = await this.prisma.activity.findUnique({
      where: { id },
      include: {
        attachments: true,
      },
    });

    if (!activity) {
      throw new NotFoundException('Activity not found');
    }

    // Generate fresh presigned URLs for S3 key attachments dynamically
    if (activity.attachments && activity.attachments.length > 0) {
      activity.attachments = await Promise.all(
        activity.attachments.map(async (att) => ({
          ...att,
          value: await this.s3.generatePresignedUrl(att.value),
        })),
      );
    }

    const creatorId = Number(activity.createdBy);
    let creator: { id: number; name: string | null; email: string } | null = null;

    if (!isNaN(creatorId)) {
      creator = await this.prisma.user.findUnique({
        where: { id: creatorId },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });
    }

    return {
      ...activity,
      creator,
    };
  }

  async findAll(
    userId: number,
    entityType: string,
    entityId: string,
    page = 1,
    limit = 10,
  ) {
    try {
      // ── Ownership check ────────────────────────────────────────────────────
      // Verify the requesting user owns the entity before returning its activities.
      // This prevents any authenticated user from reading another user's data
      // by guessing or enumerating entity IDs.
      await this.verifyEntityOwnership(userId, entityType, entityId);

      const skip = (page - 1) * limit;

      const [activities, totalItems] = await Promise.all([
        this.prisma.activity.findMany({
          where: {
            entityType,
            entityId,
          },
          include: {
            attachments: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          skip,
          take: limit,
        }),
        this.prisma.activity.count({
          where: {
            entityType,
            entityId,
          },
        }),
      ]);

      // Resolve creator profiles and generate fresh presigned URLs in parallel
      const enrichedActivities = await Promise.all(
        activities.map(async (activity) => {
          // Dynamic presigned S3 URLs
          if (activity.attachments && activity.attachments.length > 0) {
            activity.attachments = await Promise.all(
              activity.attachments.map(async (att) => ({
                ...att,
                value: await this.s3.generatePresignedUrl(att.value),
              })),
            );
          }

          const creatorId = Number(activity.createdBy);
          let creator: { id: number; name: string | null; email: string } | null = null;

          if (!isNaN(creatorId)) {
            creator = await this.prisma.user.findUnique({
              where: { id: creatorId },
              select: {
                id: true,
                name: true,
                email: true,
              },
            });
          }

          return {
            ...activity,
            creator,
          };
        }),
      );

      const totalPages = Math.ceil(totalItems / limit);

      this.logging.logCommentFetch(entityType, entityId, page, limit);

      return {
        data: enrichedActivities,
        meta: {
          page,
          limit,
          totalItems,
          totalPages,
        },
      };
    } catch (error) {
      this.logging.logError('FetchComments', error);
      throw error;
    }
  }


  async deleteAttachment(userId: number, attachmentId: string) {
    try {
      const attachment = await this.prisma.activityAttachment.findUnique({
        where: { id: attachmentId },
        include: {
          activity: true,
        },
      });

      if (!attachment) {
        throw new NotFoundException('Attachment not found');
      }

      // Verify ownership: only the user who created the activity can delete its attachments
      if (attachment.activity.createdBy !== String(userId)) {
        throw new ForbiddenException('You do not have permission to delete this attachment');
      }

      const deleted = await this.prisma.activityAttachment.delete({
        where: { id: attachmentId },
      });

      this.logging.logAttachmentDeletion(userId, attachmentId);

      return deleted;
    } catch (error) {
      this.logging.logError('DeleteAttachment', error);
      throw error;
    }
  }

  // ─── Private Helpers ────────────────────────────────────────────────────────

  /**
   * Verifies that the entity identified by (entityType, entityId) belongs to
   * the given userId. Throws ForbiddenException if the entity does not exist or
   * belongs to a different user, preventing IDOR (Insecure Direct Object Reference)
   * attacks across activity endpoints.
   *
   * Supported entity types: 'deal', 'client'
   */
  private async verifyEntityOwnership(
    userId: number,
    entityType: string,
    entityId: string,
  ): Promise<void> {
    const id = Number(entityId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ForbiddenException('Invalid entity ID');
    }

    if (entityType === 'deal') {
      // A deal belongs to the user if its client was created by that user
      const deal = await this.prisma.deal.findFirst({
        where: {
          id,
          client: { createdById: userId },
        },
        select: { id: true },
      });
      if (!deal) {
        throw new ForbiddenException('You do not have access to this deal');
      }
    } else if (entityType === 'client' || entityType === 'client_notes') {
      const client = await this.prisma.client.findFirst({
        where: { id, createdById: userId },
        select: { id: true },
      });
      if (!client) {
        throw new ForbiddenException('You do not have access to this client');
      }
    } else {
      // Unknown entity type — reject to prevent bypassing via unknown types
      throw new ForbiddenException('Unknown entity type');
    }
  }
}

