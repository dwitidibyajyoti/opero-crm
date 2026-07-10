import {
  Controller,
  Post,
  Put,
  Patch,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { DealService } from './deal.service';
import type { ReorderPayload } from './deal.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDealDto, UpdateDealDto } from './dto/deal.dto';

@Controller('deal')
@UseGuards(JwtAuthGuard)
export class DealController {
  constructor(private readonly dealService: DealService) {}

  @Post()
  async create(@Req() req: any, @Body() body: CreateDealDto) {
    return this.dealService.create(req.user.id, body);
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('archived') archived?: string,
    @Query('limit') limit?: string,
    @Query('skip') skip?: string,
  ) {
    const isArchived = archived === 'true';
    if (limit === undefined && skip === undefined) {
      const deals = await this.dealService.findAll(req.user.id, isArchived);
      return deals;
    }
    const limitNum = limit !== undefined ? Math.min(Number(limit), 200) : undefined;
    const skipNum = skip !== undefined ? Number(skip) : undefined;
    return this.dealService.findAll(req.user.id, isArchived, limitNum, skipNum);
  }

  @Get('search')
  async search(
    @Req() req: any,
    @Query('q') query: string,
    @Query('archived') archived?: string,
    @Query('limit') limit?: string,
    @Query('skip') skip?: string,
  ) {
    const isArchived = archived === 'true';
    const limitNum = limit !== undefined ? Math.min(Number(limit), 200) : undefined;
    const skipNum = skip !== undefined ? Number(skip) : undefined;
    if (!query) {
      if (limit === undefined && skip === undefined) {
        return this.dealService.findAll(req.user.id, isArchived);
      }
      return this.dealService.findAll(req.user.id, isArchived, limitNum, skipNum);
    }
    if (limit === undefined && skip === undefined) {
      return this.dealService.search(req.user.id, query, isArchived);
    }
    return this.dealService.search(req.user.id, query, isArchived, limitNum, skipNum);
  }

  /**
   * PATCH /deal/reorder
   * Reorder deals within a stage or across stages.
   *
   * Same-stage payload:
   *   { stageId: number; dealIds: number[] }
   *
   * Cross-stage payload:
   *   { sourceStageId: number; sourceDealIds: number[];
   *     destinationStageId: number; destinationDealIds: number[] }
   */
  @Patch('reorder')
  async reorder(@Req() req: any, @Body() body: ReorderPayload) {
    const isCross = 'sourceStageId' in body;

    if (isCross) {
      const { sourceStageId, sourceDealIds, destinationStageId, destinationDealIds } = body as any;
      if (
        sourceStageId === undefined ||
        destinationStageId === undefined ||
        !Array.isArray(sourceDealIds) ||
        !Array.isArray(destinationDealIds)
      ) {
        throw new BadRequestException(
          'Cross-stage reorder requires sourceStageId, sourceDealIds, destinationStageId, destinationDealIds',
        );
      }
    } else {
      const { stageId, dealIds } = body as any;
      if (stageId === undefined || !Array.isArray(dealIds)) {
        throw new BadRequestException('Same-stage reorder requires stageId and dealIds array');
      }
    }

    return this.dealService.reorderDeals(req.user.id, body);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    const numericId = Number(id);
    if (isNaN(numericId)) {
      throw new BadRequestException('Invalid deal ID');
    }
    return this.dealService.findOne(req.user.id, numericId);
  }

  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() body: UpdateDealDto) {
    const numericId = Number(id);
    if (isNaN(numericId)) {
      throw new BadRequestException('Invalid deal ID');
    }
    return this.dealService.update(req.user.id, numericId, body);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const numericId = Number(id);
    if (isNaN(numericId)) {
      throw new BadRequestException('Invalid deal ID');
    }
    return this.dealService.remove(req.user.id, numericId);
  }
}

