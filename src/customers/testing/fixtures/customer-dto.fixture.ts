import { userDtoFixture } from '../../../users/testing/fixtures/user-dto.fixture.js';
import { CustomerDto } from '../../dtos/customer.dto.js';

export const customerDtoFixture: CustomerDto = {
  id: '00000000-0000-4000-8000-000000000001',
  userId: '00000000-0000-4000-8000-000000000002',
  createdAt: expect.any(Date),
  updatedAt: expect.any(Date),
  user: userDtoFixture,
};

export const customerRecordFixture: CustomerDto = {
  ...customerDtoFixture,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  user: userDtoFixture,
};
