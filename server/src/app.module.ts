import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ClientModule } from './client/client.module';
import { DealModule } from './deal/deal.module';
import { DealStageModule } from './deal-stage/deal-stage.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ActivityModule } from './activity/activity.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // ── Rate Limiting ──────────────────────────────────────────────────────
    // Default: 100 requests per 60 seconds per IP (generous for normal usage).
    // Auth routes override this with stricter @Throttle() decorators.
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,   // 60 seconds window
        limit: 100,    // 100 requests per window
      },
    ]),
    PrismaModule,
    ClientModule,
    DealModule,
    DealStageModule,
    UsersModule,
    AuthModule,
    ActivityModule,
    DashboardModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // ── Apply ThrottlerGuard globally ──────────────────────────────────────
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}


