import { UserDto } from '../../../users/dtos/user.dto.js';
import { EmployeePosition } from '../../dtos/create-employee.dto.js';
import { EmployeeDto, EmploymentStatus } from '../../dtos/employee.dto.js';

export const employeeDtoFixture: EmployeeDto = {
  id: expect.any(String),
  userId: expect.any(String),
  status: EmploymentStatus.ACTIVE,
  position: EmployeePosition.MANAGER,
  hireDate: expect.any(Date),
  createdAt: expect.any(Date),
  updatedAt: expect.any(Date),
  user: expect.any(UserDto),
};
