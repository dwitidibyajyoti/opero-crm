import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  Req,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateMeDto } from './dto/update-me.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getMe(@Req() req: any) {
    const userId = Number(req.user.id);
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const { password, ...result } = user;
    return result;
  }

  @Put('me')
  async updateMe(@Req() req: any, @Body() body: UpdateMeDto) {
    const userId = Number(req.user.id);
    const updatedUser = await this.usersService.update(userId, body);
    const { password, ...result } = updatedUser;
    return result;
  }
}

