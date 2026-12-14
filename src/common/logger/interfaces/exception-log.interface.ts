import { ILogInput } from './log-input.interface.js';

export interface IExceptionLog extends ILogInput {
  error: unknown;
  requestId?: string;
}
