import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Logger } from '../../logger/logger.service.js';
import { IErrorResponse } from '../interfaces/error-response.interface.js';
import { randomUUID } from 'node:crypto';

@Catch()
export class GlobalExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    let statusCode = 500;
    let error = 'INTERNAL_SERVER_ERROR';
    let message =
      'Internal Server Error. We encountered an unexpected issue while processing your request. Please try again later.';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      message = exception.message;
      error = exception.errorCode ?? error;
    } else {
      Logger.error({
        error: exception,
        context: 'global',
        requestId: req.id ?? randomUUID(),
        message: 'Unhandled global exception',
      });
    }

    res.status(statusCode).json({
      error,
      message,
      statusCode,
      path: req.originalUrl,
      timestamp: new Date().toISOString(),
    } satisfies IErrorResponse);
  }
}
