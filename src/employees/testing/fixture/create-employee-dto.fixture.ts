import { CreateEmployeeDto } from '../../dtos/create-employee.dto.js';
import { employeeDtoFixture } from './employee-dto.fixture.js';

const { position } = employeeDtoFixture;

export const createEmployeeDtoFixture: CreateEmployeeDto = {
  name: 'Testing Employee',
  email: 'employee@email.com',
  position,
};
