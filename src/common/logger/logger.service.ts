import { Injectable } from '@nestjs/common';
import logger from 'jet-logger';
import { randomUUID } from 'node:crypto';
import { IExceptionLog } from './interfaces/exception-log.interface.js';
import { ILogInput } from './interfaces/log-input.interface.js';
import { ILog } from './interfaces/log.interface.js';
import { IRequestLog } from './interfaces/request-log.interface.js';

const consoleMethods: Record<ILog['level'], typeof logger.out> = {
  fatal: logger.err,
  error: logger.err,
  log: logger.out,
  warn: logger.warn,
  debug: logger.info,
  verbose: logger.info,
};

@Injectable()
export class Logger {
  static fatal(log: IExceptionLog): void {
    this.execute('fatal', log);
  }

  static error(log: IExceptionLog): void {
    this.execute('error', log);
  }

  static log(log: IRequestLog): void {
    this.execute('log', log);
  }

  static warn(log: IRequestLog): void {
    this.execute('warn', log);
  }

  static debug(log: IRequestLog): void {
    this.execute('debug', log);
  }

  static verbose(log: IRequestLog): void {
    this.execute('verbose', log);
  }

  private static execute(
    severity: ILog['level'],
    { message, ...log }: ILogInput,
  ): void {
    consoleMethods[severity](message, {
      ...log,
      level: severity,
      requestId: randomUUID(),
      timestamp: new Date().toISOString(),
    } satisfies ILog);
  }
}
