import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

interface OtpEntry {
  otp: string;
  expiresAt: number;
}

@Injectable()
export class AdminService {
  // In-memory OTP store: email -> OtpEntry
  private otpStore = new Map<string, OtpEntry>();

  private readonly ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'dwitidibyajyoti@gmail.com';
  private readonly ADMIN_JWT_SECRET =
    process.env.ADMIN_JWT_SECRET || 'admin-super-secret-jwt-key';
  private readonly OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // ─────────────────────────────────────────────
  // Step 1: Request OTP — validate email, generate + send OTP
  // ─────────────────────────────────────────────
  async requestOtp(email: string): Promise<{ message: string }> {
    if (email.toLowerCase() !== this.ADMIN_EMAIL.toLowerCase()) {
      // Generic response to avoid leaking the admin email
      throw new ForbiddenException('Access denied.');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + this.OTP_TTL_MS;
    this.otpStore.set(email.toLowerCase(), { otp, expiresAt });

    await this.sendOtpEmail(email, otp);
    return { message: 'OTP sent to your email.' };
  }

  // ─────────────────────────────────────────────
  // Step 2: Verify OTP — validate, clear, issue admin JWT
  // ─────────────────────────────────────────────
  async verifyOtp(email: string, otp: string): Promise<{ access_token: string }> {
    if (email.toLowerCase() !== this.ADMIN_EMAIL.toLowerCase()) {
      throw new ForbiddenException('Access denied.');
    }

    const entry = this.otpStore.get(email.toLowerCase());
    if (!entry) {
      throw new UnauthorizedException('No OTP requested for this email.');
    }

    if (Date.now() > entry.expiresAt) {
      this.otpStore.delete(email.toLowerCase());
      throw new UnauthorizedException('OTP has expired. Please request a new one.');
    }

    if (entry.otp !== otp.trim()) {
      throw new UnauthorizedException('Invalid OTP.');
    }

    // Clear OTP after successful use
    this.otpStore.delete(email.toLowerCase());

    const payload = { email, role: 'admin' };
    const token = this.jwtService.sign(payload, {
      secret: this.ADMIN_JWT_SECRET,
      expiresIn: '4h',
    });

    return { access_token: token };
  }

  // ─────────────────────────────────────────────
  // Verify admin JWT (used by guard)
  // ─────────────────────────────────────────────
  verifyAdminToken(token: string): { email: string; role: string } {
    try {
      const payload = this.jwtService.verify(token, { secret: this.ADMIN_JWT_SECRET });
      if (payload.role !== 'admin') throw new Error('Not admin');
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid or expired admin token.');
    }
  }

  // ─────────────────────────────────────────────
  // Stats: summary cards
  // ─────────────────────────────────────────────
  async getSummaryStats() {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      newToday,
      newThisWeek,
      newThisMonth,
      activeUsers,
      totalClients,
      totalDeals,
    ] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({
        where: { deletedAt: null, createdAt: { gte: startOfToday } },
      }),
      this.prisma.user.count({
        where: { deletedAt: null, createdAt: { gte: startOfWeek } },
      }),
      this.prisma.user.count({
        where: { deletedAt: null, createdAt: { gte: startOfMonth } },
      }),
      this.prisma.user.count({ where: { deletedAt: null } }), // all non-deleted = "active"
      this.prisma.client.count({ where: { deletedAt: null } }),
      this.prisma.deal.count({ where: { deletedAt: null } }),
    ]);

    return {
      totalUsers,
      newToday,
      newThisWeek,
      newThisMonth,
      activeUsers,
      totalClients,
      totalDeals,
    };
  }

  // ─────────────────────────────────────────────
  // Stats: monthly user growth (last 12 months)
  // ─────────────────────────────────────────────
  async getUserGrowth() {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const users = await this.prisma.user.findMany({
      where: { createdAt: { gte: twelveMonthsAgo } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const map = new Map<string, number>();
    for (const u of users) {
      const d = new Date(u.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, count }));
  }

  // ─────────────────────────────────────────────
  // Stats: full user list
  // ─────────────────────────────────────────────
  async getAllUsers() {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        company: true,
        phone: true,
        createdAt: true,
        deletedAt: true,
        referralSource: true,
        _count: {
          select: {
            clients: { where: { deletedAt: null } },
          },
        },
      },
    });

    return users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      company: u.company,
      phone: u.phone,
      joinedAt: u.createdAt,
      deletedAt: u.deletedAt,
      status: u.deletedAt ? 'deleted' : 'active',
      clientCount: u._count.clients,
      referralSource: u.referralSource,
    }));
  }

  async getReferralStats() {
    const rawStats = await this.prisma.user.groupBy({
      by: ['referralSource'],
      _count: {
        _all: true,
      },
      where: {
        deletedAt: null,
      },
    });

    return rawStats.map((stat) => ({
      source: stat.referralSource || 'Direct / Unknown',
      count: stat._count._all,
    }));
  }

  // ─────────────────────────────────────────────
  // Send OTP via Resend
  // ─────────────────────────────────────────────
  private async sendOtpEmail(email: string, otp: string) {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error('RESEND_API_KEY not set');
      throw new BadRequestException('Email service is not configured.');
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.NO_REPLY_EMAIL || 'ClientLane <noreply@clientlane.in>',
        to: [email],
        subject: 'Your Admin Panel OTP',
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 24px; background-color: #0a0f1e; color: #e2e8f0;">
            <div style="max-width: 480px; margin: 0 auto; background: linear-gradient(135deg, #0f172a, #1e293b); padding: 40px; border-radius: 20px; border: 1px solid rgba(99,102,241,0.3); box-shadow: 0 0 40px rgba(99,102,241,0.1);">
              <div style="text-align: center; margin-bottom: 32px;">
                <div style="display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 12px 20px; border-radius: 12px; font-size: 18px; font-weight: 700; color: white; letter-spacing: 0.05em;">
                  🔐 ADMIN ACCESS
                </div>
              </div>
              <h2 style="margin: 0 0 8px; font-size: 22px; font-weight: 700; color: #f1f5f9; text-align: center;">One-Time Password</h2>
              <p style="font-size: 14px; line-height: 22px; color: #94a3b8; margin: 0 0 32px; text-align: center;">Use the code below to access the ClientLane Admin Panel. This code expires in <strong style="color: #a78bfa;">5 minutes</strong>.</p>
              <div style="background: rgba(99,102,241,0.12); border: 2px solid rgba(99,102,241,0.4); border-radius: 16px; padding: 24px; text-align: center; margin-bottom: 32px;">
                <span style="font-size: 48px; font-weight: 800; letter-spacing: 12px; color: #a78bfa; font-family: monospace;">${otp}</span>
              </div>
              <p style="font-size: 12px; color: #64748b; text-align: center; margin: 0;">If you did not request this, please ignore this email.</p>
            </div>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Resend error:', err);
      throw new BadRequestException('Failed to send OTP email.');
    }
  }
}
