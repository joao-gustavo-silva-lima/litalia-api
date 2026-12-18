import { UserDto, UserStatus } from '../../../users/dtos/user.dto.js';
import { userDtoFixture } from '../../../users/testing/fixtures/user-dto.fixture.js';
import { EmployeePosition } from '../../dtos/create-employee.dto.js';
import { EmployeeDto, EmploymentStatus } from '../../dtos/employee.dto.js';

export const employeeDtoFixture: EmployeeDto = {
  id: '00000000-0000-4000-8000-000000000002',
  userId: '00000000-0000-4000-8000-000000000001',
  status: EmploymentStatus.ACTIVE,
  position: EmployeePosition.MANAGER,
  hireDate: expect.any(Date),
  createdAt: expect.any(Date),
  updatedAt: expect.any(Date),
  user: userDtoFixture,
};
