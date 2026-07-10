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
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';

@Controller('client')
@UseGuards(JwtAuthGuard)
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Post()
  async create(@Req() req: any, @Body() body: CreateClientDto) {
    return this.clientService.create(req.user.id, body);
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('limit') limit?: string,
    @Query('skip') skip?: string,
  ) {
    if (limit === undefined && skip === undefined) {
      return this.clientService.findAll(req.user.id);
    }
    const limitNum = limit !== undefined ? Math.min(Number(limit), 200) : undefined;
    const skipNum = skip !== undefined ? Number(skip) : undefined;
    return this.clientService.findAll(req.user.id, limitNum, skipNum);
  }

  @Get('search')
  async search(
    @Req() req: any,
    @Query('q') query: string,
    @Query('limit') limit?: string,
    @Query('skip') skip?: string,
  ) {
    const limitNum = limit !== undefined ? Math.min(Number(limit), 200) : undefined;
    const skipNum = skip !== undefined ? Number(skip) : undefined;
    if (!query) {
      if (limit === undefined && skip === undefined) {
        return this.clientService.findAll(req.user.id);
      }
      return this.clientService.findAll(req.user.id, limitNum, skipNum);
    }
    if (limit === undefined && skip === undefined) {
      return this.clientService.search(req.user.id, query);
    }
    return this.clientService.search(req.user.id, query, limitNum, skipNum);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    return this.clientService.findOne(req.user.id, Number(id));
  }

  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: UpdateClientDto,
  ) {
    return this.clientService.update(req.user.id, Number(id), body);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    return this.clientService.remove(req.user.id, Number(id));
  }
}

