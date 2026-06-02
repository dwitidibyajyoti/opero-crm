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
} from '@nestjs/common';
import { DealStageService } from './deal-stage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('deal-stage')
@UseGuards(JwtAuthGuard)
export class DealStageController {
  constructor(private readonly dealStageService: DealStageService) {}

  /** GET /deal-stage — list all stages ordered by position */
  @Get()
  async findAll() {
    return this.dealStageService.findAll();
  }

  /** POST /deal-stage — create a new OPEN stage */
  @Post()
  async create(@Body() body: { name: string }) {
    if (!body.name?.trim()) {
      throw new BadRequestException('Stage name is required');
    }
    return this.dealStageService.create({ name: body.name });
  }

  /** PATCH /deal-stage/reorder — reorder open stages by providing an ordered array of IDs */
  @Patch('reorder')
  async reorder(@Body() body: { orderedIds: number[] }) {
    if (!Array.isArray(body.orderedIds)) {
      throw new BadRequestException('orderedIds must be an array');
    }
    return this.dealStageService.reorder(body.orderedIds);
  }

  /** GET /deal-stage/:id/preview-delete — preview what would happen on deletion */
  @Get(':id/preview-delete')
  async previewDelete(@Param('id') id: string) {
    const numericId = Number(id);
    if (isNaN(numericId)) throw new BadRequestException('Invalid stage ID');
    return this.dealStageService.previewDelete(numericId);
  }

  /** PATCH /deal-stage/:id — rename a stage */
  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: { name?: string }) {
    const numericId = Number(id);
    if (isNaN(numericId)) throw new BadRequestException('Invalid stage ID');
    return this.dealStageService.update(numericId, body);
  }

  /** DELETE /deal-stage/:id — delete a stage, migrating its deals to the next stage */
  @Delete(':id')
  async remove(@Param('id') id: string) {
    const numericId = Number(id);
    if (isNaN(numericId)) throw new BadRequestException('Invalid stage ID');
    return this.dealStageService.remove(numericId);
  }
}
