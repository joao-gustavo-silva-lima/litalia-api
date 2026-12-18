import { userDtoFixture } from '../../../users/testing/fixtures/user-dto.fixture.js';
import { CustomerDto } from '../../dtos/customer.dto.js';

export const customerDtoFixture: CustomerDto = {
  id: expect.any(String),
  userId: expect.any(String),
  createdAt: expect.any(Date),
  updatedAt: expect.any(Date),
  user: userDtoFixture,
};
