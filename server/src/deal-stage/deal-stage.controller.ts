import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  BadRequestException,
  Req,
} from '@nestjs/common';
import { DealStageService } from './deal-stage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDealStageDto, UpdateDealStageDto, ReorderDealStagesDto } from './dto/deal-stage.dto';

@Controller('deal-stage')
@UseGuards(JwtAuthGuard)
export class DealStageController {
  constructor(private readonly dealStageService: DealStageService) {}

  /** GET /deal-stage — list all stages ordered by position */
  @Get()
  async findAll(@Req() req: any) {
    return this.dealStageService.findAll(req.user.id);
  }

  /** POST /deal-stage — create a new OPEN stage */
  @Post()
  async create(@Req() req: any, @Body() body: CreateDealStageDto) {
    return this.dealStageService.create(req.user.id, { name: body.name });
  }

  /** PATCH /deal-stage/reorder — reorder open stages by providing an ordered array of IDs */
  @Patch('reorder')
  async reorder(@Req() req: any, @Body() body: ReorderDealStagesDto) {
    return this.dealStageService.reorder(req.user.id, body.orderedIds);
  }

  /** GET /deal-stage/:id/preview-delete — preview what would happen on deletion */
  @Get(':id/preview-delete')
  async previewDelete(@Req() req: any, @Param('id') id: string) {
    const numericId = Number(id);
    if (isNaN(numericId)) throw new BadRequestException('Invalid stage ID');
    return this.dealStageService.previewDelete(req.user.id, numericId);
  }

  /** PATCH /deal-stage/:id — rename a stage */
  @Patch(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() body: UpdateDealStageDto) {
    const numericId = Number(id);
    if (isNaN(numericId)) throw new BadRequestException('Invalid stage ID');
    return this.dealStageService.update(req.user.id, numericId, body);
  }

  /** DELETE /deal-stage/:id — delete a stage, migrating its deals to the next stage */
  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const numericId = Number(id);
    if (isNaN(numericId)) throw new BadRequestException('Invalid stage ID');
    return this.dealStageService.remove(req.user.id, numericId);
  }
}
