import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { EmployeeNotFoundError } from '../errors/employee-not-found.error.js';

@Catch(EmployeeNotFoundError)
export class EmployeesExceptionFilter implements ExceptionFilter {
  private readonly mappedStatus = new Map<Function, number>([
    [EmployeeNotFoundError, 404],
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
