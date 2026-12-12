import { HttpStatus } from '@nestjs/common';
import { ILogInput } from './log-input.interface.js';

export interface IRequestLog extends ILogInput {
  path: string;
  userId: string;
  duration: number;
  statusCode: HttpStatus;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
}
