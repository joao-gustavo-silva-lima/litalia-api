import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { db } from './db.js';
import { Logger } from '../common/logger/logger.service.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  readonly db = db;

  async onModuleInit() {
    try {
      await db.connect();
    } catch (error) {
      Logger.error({
        context: 'PrismaService.onModuleInit',
        message: 'Database connection failed',
        error,
      });
    }
  }

  async onModuleDestroy() {
    await db.close();
  }
}
