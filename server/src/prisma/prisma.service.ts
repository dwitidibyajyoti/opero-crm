import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('DatabaseConnection');

  async onModuleInit() {
    try {
      this.logger.log('Attempting to connect to PostgreSQL/Supabase database...');
      await this.$connect();
      this.logger.log('Successfully connected to PostgreSQL/Supabase database.');
    } catch (error: any) {
      this.logger.error('Failed to connect to PostgreSQL/Supabase database:', error.message || error);
      throw error;
    }
  }

  async onModuleDestroy() {
    this.logger.log('Disconnecting from PostgreSQL/Supabase database...');
    await this.$disconnect();
    this.logger.log('Successfully disconnected from PostgreSQL/Supabase database.');
  }
}
