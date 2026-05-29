import { Module } from '@nestjs/common';
import { ActivityController } from './activity.controller';
import { ActivityService } from './activity.service';
import { S3Service } from './s3.service';
import { LoggingService } from './logging.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ActivityController],
  providers: [ActivityService, S3Service, LoggingService],
  exports: [ActivityService],
})
export class ActivityModule {}
