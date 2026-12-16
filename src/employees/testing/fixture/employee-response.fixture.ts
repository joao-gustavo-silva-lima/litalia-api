import { employeeDtoFixture } from './employee-dto.fixture.js';

const { position, status } = employeeDtoFixture;

export const employeeResponseFixture = {
  id: expect.any(String),
  userId: expect.any(String),
  position,
  status,
  hireDate: expect.any(String),
  createdAt: expect.any(String),
  updatedAt: expect.any(String),
  user: expect.objectContaining({
    email: expect.any(String),
  }),
};
