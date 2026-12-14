export class UserNotFoundError extends Error {
  readonly code = 'USER_NOT_FOUND';

  constructor(id: string) {
    super(`The user with ID "${id}" was not found.`);
    this.name = 'UserNotFoundError';
  }
}
