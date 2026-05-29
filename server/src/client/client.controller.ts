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
} from '@nestjs/common';
import { ClientService } from './client.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Prisma } from '@prisma/client';

@Controller('client')
@UseGuards(JwtAuthGuard)
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Post()
  async create(@Req() req: any, @Body() body: Prisma.ClientCreateInput) {
    return this.clientService.create(req.user.id, body);
  }

  @Get()
  async findAll(@Req() req: any) {
    return this.clientService.findAll(req.user.id);
  }

  @Get('search')
  async search(@Req() req: any, @Query('q') query: string) {
    if (!query) {
      return this.clientService.findAll(req.user.id);
    }
    return this.clientService.search(req.user.id, query);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    return this.clientService.findOne(req.user.id, Number(id));
  }

  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: Prisma.ClientUpdateInput,
  ) {
    return this.clientService.update(req.user.id, Number(id), body);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    return this.clientService.remove(req.user.id, Number(id));
  }
}
