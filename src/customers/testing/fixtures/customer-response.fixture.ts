import { UserStatus } from '../../../users/dtos/user.dto.js';
import { userDtoFixture } from '../../../users/testing/fixtures/user-dto.fixture.js';

export const customerResponseFixture = {
  id: expect.any(String),
  userId: expect.any(String),
  createdAt: expect.any(String),
  updatedAt: expect.any(String),
  user: {
    ...userDtoFixture,
    status: UserStatus.PENDING_ACTIVATION,
    createdAt: expect.any(String),
    updatedAt: expect.any(String),
  },
};
