import { Controller, Request, Post, UseGuards, Body, Get, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { OnboardingDto } from './dto/onboarding.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // ── 10 registrations per IP per hour ────────────────────────────────────
  @Throttle({ default: { ttl: 3_600_000, limit: 10 } })
  @Post('register')
  async register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('onboarding')
  async completeOnboarding(
    @Request() req: any,
    @Body() body: OnboardingDto,
  ) {
    return this.authService.completeOnboarding(req.user.id, body);
  }

  // ── 5 login attempts per IP per 15 minutes ───────────────────────────────
  @Throttle({ default: { ttl: 900_000, limit: 5 } })
  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req: any) {
    return this.authService.login(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req: any) {
    return req.user;
  }

  // ── 3 forgot-password requests per IP per hour ───────────────────────────
  @Throttle({ default: { ttl: 3_600_000, limit: 3 } })
  @Post('forgot-password')
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.authService.forgotPassword(body.email);
  }

  // ── 20 token verifications per IP per 15 minutes ────────────────────────
  @Throttle({ default: { ttl: 900_000, limit: 20 } })
  @Get('verify-token')
  async verifyResetToken(@Query('token') token: string) {
    return this.authService.verifyResetToken(token);
  }

  // ── 5 reset attempts per IP per 15 minutes ──────────────────────────────
  @Throttle({ default: { ttl: 900_000, limit: 5 } })
  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body.token, body.password);
  }
}

