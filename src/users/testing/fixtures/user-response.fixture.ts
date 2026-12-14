import { userDtoFixture } from './user-dto.fixture.js';

export const userResponseFixture = {
  ...userDtoFixture,
  createdAt: expect.any(String),
  updatedAt: expect.any(String),
};
