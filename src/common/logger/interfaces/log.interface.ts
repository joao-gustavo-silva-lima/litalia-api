export interface ILog {
  timestamp: string;
  requestId: string;
  level: 'fatal' | 'error' | 'log' | 'warn' | 'debug' | 'verbose';
}
