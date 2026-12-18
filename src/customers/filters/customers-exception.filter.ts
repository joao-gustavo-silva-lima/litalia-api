import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { CustomerNotFoundError } from '../errors/customer-not-found.error.js';

@Catch(CustomerNotFoundError)
export class CustomersExceptionFilter implements ExceptionFilter {
  private readonly mappedStatus = new Map<Function, number>([
    [CustomerNotFoundError, 404],
  ]);

  catch(exception: Error & { readonly code: string }, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse();

    const details = {
      error: exception.code,
      path: request.originalUrl,
      message: exception.message,
      timestamp: new Date().toISOString(),
    };
    const status = this.mappedStatus.get(exception.constructor);

    response.status(status).json({
      ...details,
      statusCode: status,
    });
  }
}
