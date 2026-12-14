import { Injectable } from '@nestjs/common';
import { db } from './db.js';

@Injectable()
export class PrismaService {
  readonly db = db;

  isUniqueViolation(error: any, field?: string) {
    const { code, detail } = this.extractErrorData(error);

    return code === '23505' && field ? detail.includes(field) : true;
  }

  private extractErrorData(error: any) {
    const code = error?.code ?? error?.cause?.code;
    const detail = String(
      error?.detail ?? error?.cause?.detail ?? error?.message ?? '',
    );

    return { code, detail };
  }
}
