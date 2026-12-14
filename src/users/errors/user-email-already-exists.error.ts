export class UserEmailAlreadyExistsError extends Error {
  readonly code = 'USER_EMAIL_ALREADY_EXISTS';

  constructor(email: string) {
    super(`The email "${email}" already exists.`);
    this.name = 'EmailAlreadyExistsError';
  }
}
