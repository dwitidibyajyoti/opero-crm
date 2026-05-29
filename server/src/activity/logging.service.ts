import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LoggingService {
  private readonly logger = new Logger('CommentActivitySystem');

  logCommentCreation(userId: number, entityType: string, entityId: string, attachmentCount: number) {
    this.logger.log(
      `[ActivityCreated] User ID: ${userId} added a comment to entity "${entityType}" (ID: ${entityId}) with ${attachmentCount} attachments.`,
    );
  }

  logCommentFetch(entityType: string, entityId: string, page: number, limit: number) {
    this.logger.log(
      `[ActivityFetched] Retrieved comments for entity "${entityType}" (ID: ${entityId}) - Page: ${page}, Limit: ${limit}.`,
    );
  }

  logAttachmentDeletion(userId: number, attachmentId: string) {
    this.logger.warn(
      `[AttachmentDeleted] User ID: ${userId} deleted attachment with ID: "${attachmentId}".`,
    );
  }

  logError(action: string, error: any) {
    this.logger.error(`[Error] Action "${action}" failed:`, error.message || error);
  }
}
