import { Module } from '@nestjs/common';
import { DealStageController } from './deal-stage.controller';
import { DealStageService } from './deal-stage.service';

@Module({
  controllers: [DealStageController],
  providers: [DealStageService],
  exports: [DealStageService],
})
export class DealStageModule {}
