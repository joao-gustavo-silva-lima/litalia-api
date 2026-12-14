import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { finalize, Observable } from 'rxjs';
import { Logger } from '../logger/logger.service.js';

export class LoggerInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> | Promise<Observable<any>> {
    const requestTime = performance.now();
    const getResponseTime = () => Math.ceil(performance.now() - requestTime);

    const ctx = context.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    req.id = randomUUID();

    if (process.env.NODE_ENV !== 'test')
      res.once('finish', () => {
        const responseTime = getResponseTime();

        Logger.log({
          context: 'HTTP',
          method: req.method,
          requestId: req.id!,
          path: req.originalUrl,
          duration: responseTime,
          statusCode: res.statusCode,
          ...(req.userId ? { userId: req.userId } : {}),
          message: `${req.method} ${req.originalUrl} | ${responseTime}ms`,
        });
      });

    return next.handle().pipe(
      finalize(() => {
        res.setHeader('x-response-time', getResponseTime());
      }),
    );
  }
}
