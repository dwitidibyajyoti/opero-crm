import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AdminService } from './admin.service';
import { AdminJwtGuard } from './admin-jwt.guard';
import { RequestOtpDto } from './dto/admin-auth.dto';
import { VerifyOtpDto } from './dto/admin-auth.dto';

@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  // ── Auth ──────────────────────────────────────────────────────────────────

  // 3 OTP requests per 15 minutes per IP
  @Throttle({ default: { ttl: 900_000, limit: 3 } })
  @Post('auth/request-otp')
  async requestOtp(@Body() body: RequestOtpDto) {
    return this.adminService.requestOtp(body.email);
  }

  // 5 OTP verify attempts per 15 minutes per IP
  @Throttle({ default: { ttl: 900_000, limit: 5 } })
  @Post('auth/verify-otp')
  async verifyOtp(@Body() body: VerifyOtpDto) {
    return this.adminService.verifyOtp(body.email, body.otp);
  }

  // ── Protected Stats ───────────────────────────────────────────────────────
  @UseGuards(AdminJwtGuard)
  @Get('stats/summary')
  async getSummaryStats() {
    return this.adminService.getSummaryStats();
  }

  @UseGuards(AdminJwtGuard)
  @Get('stats/user-growth')
  async getUserGrowth() {
    return this.adminService.getUserGrowth();
  }

  @UseGuards(AdminJwtGuard)
  @Get('users')
  async getAllUsers() {
    return this.adminService.getAllUsers();
  }

  @UseGuards(AdminJwtGuard)
  @Get('stats/referral-sources')
  async getReferralStats() {
    return this.adminService.getReferralStats();
  }
}
