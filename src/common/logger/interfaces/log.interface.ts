import { ILogInput } from './log-input.interface.js';

export interface ILog {
  timestamp: string;
  level: 'fatal' | 'error' | 'log' | 'warn' | 'debug' | 'verbose';
}
