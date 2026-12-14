import { HttpStatus } from '@nestjs/common';
import { ILogInput } from './log-input.interface.js';

export interface IRequestLog extends ILogInput {
  path: string;
  method: string;
  duration: number;
  requestId: string;
  statusCode: HttpStatus;

  userId?: string;
}
