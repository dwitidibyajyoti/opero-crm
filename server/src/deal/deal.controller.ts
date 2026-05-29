import {
  Controller,
  Post,
  Put,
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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('deal')
@UseGuards(JwtAuthGuard)
export class DealController {
  constructor(private readonly dealService: DealService) {}

  @Post()
  async create(@Req() req: any, @Body() body: any) {
    return this.dealService.create(req.user.id, body);
  }

  @Get()
  async findAll(@Req() req: any) {
    return this.dealService.findAll(req.user.id);
  }

  @Get('search')
  async search(@Req() req: any, @Query('q') query: string) {
    if (!query) {
      return this.dealService.findAll(req.user.id);
    }
    return this.dealService.search(req.user.id, query);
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
  async update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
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

