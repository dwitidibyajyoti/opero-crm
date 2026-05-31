import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('DatabaseConnection');

  async onModuleInit() {
    this.logger.log(
      `Database Provider: ${
        process.env.DATABASE_URL?.includes('neon.tech')
          ? 'Neon'
          : process.env.DATABASE_URL?.includes('supabase.co')
            ? 'Supabase'
            : 'Unknown'
      }`,
    );
    try {
      this.logger.log('Attempting to connect to PostgreSQL database...');
      await this.$connect();
      this.logger.log('Successfully connected to PostgreSQL database.');
    } catch (error: any) {
      this.logger.error('Failed to connect to PostgreSQL database:', error.message || error);
      throw error;
    }
  }

  async onModuleDestroy() {
    this.logger.log('Disconnecting from PostgreSQL database...');
    await this.$disconnect();
    this.logger.log('Successfully disconnected from PostgreSQL/Supabase database.');
  }
}
