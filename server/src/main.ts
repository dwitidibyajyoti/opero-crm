import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Trust proxy for rate limiting (Render.com uses a load balancer/reverse proxy)
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  // ── Global Input Validation ────────────────────────────────────────────────
  // whitelist: strips any properties not declared in a DTO (prevents mass assignment)
  // forbidNonWhitelisted: rejects the request if unknown properties are sent
  // transform: enables class-transformer coercion (@Transform, @Type decorators in DTOs)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false, // require explicit @Type() for coercion
      },
    }),
  );

  // ── CORS ──────────────────────────────────────────────────────────────────
  // Reads FRONTEND_URLS (consistent with .env variable name)
  const corsOrigins = (
    process.env.FRONTEND_URLS || process.env.CORS_ORIGINS || ''
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: corsOrigins.length > 0 ? corsOrigins : false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true,
  });

  await app.listen(Number(process.env.PORT) ?? 8080);
}
bootstrap();
