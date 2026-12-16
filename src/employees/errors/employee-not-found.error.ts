export class EmployeeNotFoundError extends Error {
  readonly code = 'EMPLOYEE_NOT_FOUND';

  constructor(id: string) {
    super(`The employee with ID "${id}" was not found.`);
    this.name = 'EmployeeNotFoundError';
  }
}
