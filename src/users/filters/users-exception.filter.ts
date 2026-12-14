import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { UserEmailAlreadyExistsError } from '../errors/user-email-already-exists.error.js';
import { UserNotFoundError } from '../errors/user-not-found.error.js';

@Catch(UserNotFoundError, UserEmailAlreadyExistsError)
export class UsersExceptionFilter implements ExceptionFilter {
  private readonly mappedStatus = new Map<Function, number>([
    [UserNotFoundError, 404],
    [UserEmailAlreadyExistsError, 409],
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
