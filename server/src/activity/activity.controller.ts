import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ActivityService } from './activity.service';
import { S3Service } from './s3.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('activities')
@UseGuards(JwtAuthGuard)
export class ActivityController {
  constructor(
    private readonly activityService: ActivityService,
    private readonly s3Service: S3Service,
  ) {}

  @Post()
  async create(
    @Req() req: any,
    @Body()
    body: {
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
    if (!body.entityType || !body.entityId) {
      throw new BadRequestException('entityType and entityId are required');
    }

    // Validation: Max 5 files per comment
    if (body.attachments && body.attachments.length > 5) {
      throw new BadRequestException('Maximum 5 files can be attached per comment');
    }

    // Validation: Max 50MB per file
    if (body.attachments) {
      for (const att of body.attachments) {
        if (att.meta?.size && att.meta.size > 50 * 1024 * 1024) {
          throw new BadRequestException(
            `File "${att.meta.fileName || 'Attachment'}" exceeds the 50MB size limit`,
          );
        }
      }
    }

    return this.activityService.create(req.user.id, body);
  }

  @Get(':entityType/:entityId')
  async findAll(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? Number(page) : 1;
    const limitNum = limit ? Number(limit) : 10;
    return this.activityService.findAll(entityType, entityId, pageNum, limitNum);
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    if (file.size > 50 * 1024 * 1024) {
      throw new BadRequestException('File size exceeds the 50MB limit');
    }
    return this.s3Service.uploadFile(file);
  }

  @Delete('attachments/:id')
  async deleteAttachment(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.activityService.deleteAttachment(req.user.id, id);
  }
}
