import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { IExceptionLog } from './interfaces/exception-log.interface.js';
import { ILog } from './interfaces/log.interface.js';
import { IRequestLog } from './interfaces/request-log.interface.js';
import { ILogInput } from './interfaces/log-input.interface.js';

const consoleMethods: Record<ILog['level'], typeof console.log> = {
  fatal: console.error,
  error: console.error,
  log: console.log,
  warn: console.warn,
  debug: console.info,
  verbose: console.info,
};

@Injectable()
export class LoggerService {
  fatal(log: IExceptionLog): void {
    this.execute('fatal', log);
  }

  error(log: IExceptionLog): void {
    this.execute('error', log);
  }

  log(log: IRequestLog): void {
    this.execute('log', log);
  }

  warn(log: IRequestLog): void {
    this.execute('warn', log);
  }

  debug(log: IRequestLog): void {
    this.execute('debug', log);
  }

  verbose(log: IRequestLog): void {
    this.execute('verbose', log);
  }

  private execute(
    severity: ILog['level'],
    log: ILogInput,
  ): void {
    consoleMethods[severity]({
      ...log,
      level: severity,
      requestId: randomUUID(),
      timestamp: new Date().toISOString(),
    } satisfies ILog);
  }
}
