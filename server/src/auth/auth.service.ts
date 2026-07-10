import { Injectable, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(email);
    if (user && await bcrypt.compare(pass, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
  
  async register(data: any) {
    const user = await this.usersService.create(data);
    if (user && user.email) {
      this.sendWelcomeEmail(user.email, user.name || undefined).catch(err => {
        console.error('Failed to send welcome email in register async workflow:', err);
      });
    }
    return user;
  }

  async completeOnboarding(userId: number, data: { referralSource: string; currency: string; dealStages: string[] }) {
    const { referralSource, currency, dealStages } = data;

    // Update user details
    await this.usersService.update(userId, {
      referralSource,
      currency,
      onboardingCompleted: true,
    });

    // Delete existing stages for this user just in case (optional, but good for idempotency)
    await this.prisma.dealStage.deleteMany({
      where: { createdById: userId },
    });

    // Create custom stages for this user
    const stagesToCreate: any[] = [];

    dealStages.forEach((name, index) => {
      stagesToCreate.push({
        name: name.trim(),
        category: 'OPEN',
        position: index,
        createdById: userId,
      });
    });

    // Add WON stage
    stagesToCreate.push({
      name: 'Won',
      category: 'WON',
      position: dealStages.length,
      createdById: userId,
    });

    // Add LOST stage
    stagesToCreate.push({
      name: 'Lost',
      category: 'LOST',
      position: dealStages.length + 1,
      createdById: userId,
    });

    // Bulk create
    await this.prisma.dealStage.createMany({
      data: stagesToCreate,
    });

    return { success: true };
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    const user = await this.usersService.findOne(email);
    if (!user) {
      // Return standard response for security, avoiding account enumeration
      return {
        success: true,
        message: 'If that email address is registered, a password reset link has been sent.',
      };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes from now

    await this.usersService.update(user.id, {
      resetToken: token,
      resetTokenExpires: expires,
    });

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');
    const resetLink = `${frontendUrl}/reset-password?token=${token}`;
    const resendApiKey = process.env.RESEND_API_KEY;

    if (!resendApiKey) {
      console.error('RESEND_API_KEY environment variable is not defined.');
      throw new BadRequestException('Email service is not configured');
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.NO_REPLY_EMAIL || 'ClientLane <noreply@clientlane.in>',
          to: [email],
          subject: 'Reset your ClientLane password',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 24px; background-color: #f8fafc; color: #1e293b;">
              <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; padding: 32px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
                <div style="margin-bottom: 24px; text-align: center;">
                  <img src="${frontendUrl}/fullLogo.svg" alt="ClientLane Logo" style="height: 40px; display: inline-block;" />
                </div>
                <h2 style="margin-top: 0; font-size: 24px; font-weight: 700; color: #0f172a;">Password Reset Request</h2>
                <p style="font-size: 16px; line-height: 24px; color: #475569; margin: 16px 0;">You requested a password reset for your ClientLane account. Click the button below to reset your password within the next 30 minutes:</p>
                <div style="margin: 24px 0; text-align: center;">
                  <a href="${resetLink}" style="display: inline-block; background-color: #0ea5e9; color: #ffffff; padding: 12px 24px; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 12px;">Reset Password</a>
                </div>
                <p style="font-size: 14px; line-height: 20px; color: #64748b; margin: 16px 0;">If the button above does not work, copy and paste this link into your browser:</p>
                <p style="font-size: 12px; color: #0ea5e9; word-break: break-all; margin: 8px 0;">${resetLink}</p>
                <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                <p style="font-size: 12px; line-height: 18px; color: #94a3b8; margin: 0;">If you did not request this, you can safely ignore this email. Your password will remain unchanged.</p>
              </div>
            </div>
          `,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to send email via Resend:', errorText);
        throw new Error('Resend service returned an error status');
      }
    } catch (err: any) {
      console.error('Failed to dispatch reset email:', err);
      throw new BadRequestException('Failed to send password reset email');
    }

    return {
      success: true,
      message: 'If that email address is registered, a password reset link has been sent.',
    };
  }

  async verifyResetToken(token: string): Promise<{ valid: boolean }> {
    const user = await this.usersService.findByResetToken(token);
    if (!user) {
      return { valid: false };
    }

    const isExpired = user.resetTokenExpires ? new Date() > user.resetTokenExpires : true;
    return { valid: !isExpired };
  }

  async resetPassword(token: string, pass: string): Promise<{ success: boolean; message: string }> {
    const user = await this.usersService.findByResetToken(token);
    if (!user) {
      throw new BadRequestException('Reset token is invalid');
    }

    const isExpired = user.resetTokenExpires ? new Date() > user.resetTokenExpires : true;
    if (isExpired) {
      throw new BadRequestException('Reset token has expired');
    }

    const saltOrRounds = 10;
    const hashedPassword = await bcrypt.hash(pass, saltOrRounds);

    await this.usersService.update(user.id, {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpires: null,
    });

    return {
      success: true,
      message: 'Password reset successfully.',
    };
  }

  async sendWelcomeEmail(email: string, name?: string) {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.warn('RESEND_API_KEY environment variable is not defined. Welcome email not sent.');
      return;
    }

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');

    try {
      const displayName = name || 'there';
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.ONBOARDING_EMAIL || 'ClientLane <onboarding@clientlane.in>',
          to: [email],
          subject: 'Welcome to ClientLane!',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 24px; background-color: #f8fafc; color: #1e293b;">
              <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; padding: 32px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
                <div style="margin-bottom: 24px; text-align: center;">
                  <img src="${frontendUrl}/fullLogo.svg" alt="ClientLane Logo" style="height: 40px; display: inline-block;" />
                </div>
                <h2 style="margin-top: 0; font-size: 24px; font-weight: 700; color: #0f172a;">Welcome to ClientLane, ${displayName}!</h2>
                <p style="font-size: 16px; line-height: 24px; color: #475569; margin: 16px 0;">We are thrilled to have you join ClientLane. Our premium CRM workspace is designed to help you manage your clients, track deals, and streamline your entire workflow with absolute clarity.</p>
                <p style="font-size: 16px; line-height: 24px; color: #475569; margin: 16px 0;">Here are a few things you can do to get started:</p>
                <ul style="font-size: 15px; line-height: 22px; color: #475569; padding-left: 20px; margin: 16px 0;">
                  <li style="margin-bottom: 8px;"><strong>Add your clients</strong>: Centralize all your client information in one organized directory.</li>
                  <li style="margin-bottom: 8px;"><strong>Create deals</strong>: Build your sales pipeline and track opportunities through different stages.</li>
                  <li style="margin-bottom: 8px;"><strong>Track activities</strong>: Log comments and upload files to keep standard records of all client interactions.</li>
                </ul>
                <div style="margin: 28px 0; text-align: center;">
                  <a href="${frontendUrl}/login" style="display: inline-block; background-color: #0ea5e9; color: #ffffff; padding: 12px 28px; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 12px;">Go to Dashboard</a>
                </div>
                <p style="font-size: 14px; line-height: 20px; color: #64748b; margin: 16px 0;">If you have any questions or feedback, feel free to reply to this email.</p>
                <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                <p style="font-size: 12px; line-height: 18px; color: #94a3b8; margin: 0;">You are receiving this email because you recently signed up for a ClientLane account.</p>
              </div>
            </div>
          `,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to send welcome email via Resend:', errorText);
      }
    } catch (err) {
      console.error('Failed to dispatch welcome email:', err);
    }
  }
}
