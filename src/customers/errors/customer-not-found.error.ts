export class CustomerNotFoundError extends Error {
  readonly code = 'CUSTOMER_NOT_FOUND';

  constructor(id: string) {
    super(`The customer with ID "${id}" was not found.`);
    this.name = 'CustomerNotFoundError';
  }
}
